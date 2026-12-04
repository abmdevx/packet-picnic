import type { Request, Response } from "express";
import { nanoid } from "nanoid";

import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/apiResponse.js";
import {
  generateUploadUrl,
  generateDownloadUrl,
  deleteFromR2,
  getR2ObjectMetadata,
} from "../utils/r2.js";
import { File } from "../models/file.model.js";
import { env } from "../config/env.js";

export const getFile = asyncHandler(
  async (
    req: Request<{ uniqueId: string }>,
    res: Response
  ) => {
    const { uniqueId } = req.params;

    const file = await File.findOne({ uniqueId });

    if (!file) {
      throw new ApiError(404, "File not found");
    }

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          originalName: file.originalName,
          mimeType: file.mimeType,
          size: file.size,
          uniqueId: file.uniqueId,
          downloadCount: file.downloadCount,
        },
        "File found successfully"
      )
    );
  }
);

export const downloadFile = asyncHandler(
  async (
    req: Request<{ uniqueId: string }>,
    res: Response
  ) => {
    const { uniqueId } = req.params;

    const file = await File.findOne({ uniqueId });

    if (!file) {
      throw new ApiError(404, "File not found");
    }

    const downloadUrl = await generateDownloadUrl(
      file.storageKey,
      file.originalName,
      file.mimeType
    );

    await File.findOneAndUpdate(
      { uniqueId },
      { $inc: { downloadCount: 1 } }
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          downloadUrl,
          originalName: file.originalName,
        },
        "Download URL generated successfully"
      )
    );
  }
);

export const getUploadUrl = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw new ApiError(401, "Unauthorized");
    }

    const { originalName, mimeType, size } = req.body;

    if (!originalName || !mimeType || !size || size <= 0) {
      throw new ApiError(400, "Invalid upload details");
    }

    if (size > env.MAX_FILE_SIZE) {
      throw new ApiError(
        413,
        `File is too large (max ${Math.floor(env.MAX_FILE_SIZE / (1024 * 1024))} MB)`
      );
    }

    const safeName = originalName.replace(/[^a-zA-Z0-9._-]/g, "_");
    const storedName = `${nanoid()}-${safeName}`;
    const storageKey = `${req.user._id}/${storedName}`;

    const uploadUrl = await generateUploadUrl(
      storageKey,
      mimeType,
      size
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          uploadUrl,
          storageKey,
          storedName,
        },
        "Upload URL generated successfully"
      )
    );
  }
);

export const saveUploadedFile = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw new ApiError(401, "Unauthorized");
    }

    const {
      originalName,
      mimeType,
      size,
      storageKey,
    } = req.body;

    if (!storageKey.startsWith(`${req.user._id}/`)) {
      throw new ApiError(403, "Invalid storage key");
    }

    const objectMetadata = await getR2ObjectMetadata(storageKey);

    if (
      objectMetadata.ContentLength !== size ||
      objectMetadata.ContentType !== mimeType
    ) {
      throw new ApiError(400, "Uploaded file metadata does not match");
    }

    const storedName = storageKey.split("/").pop()!;

    const uniqueId = nanoid(10);

    const file = await File.create({
      owner: req.user._id,
      originalName,
      storedName,
      mimeType,
      size,
      storageKey,
      uniqueId,
    });

    const shareUrl = `${env.CLIENT_URL}/files/${file.uniqueId}`;

    return res.status(201).json(
      new ApiResponse(
        201,
        {
          uniqueId: file.uniqueId,
          shareUrl,
        },
        "File metadata saved successfully"
      )
    );
  }
);

export const getAllFiles = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw new ApiError(401, "Unauthorized");
    }

    const files = await File.find({
      owner: req.user._id,
      isTrashed: false,
    })
      .sort({ createdAt: -1 })
      .select(
        "originalName mimeType size uniqueId downloadCount createdAt"
      );

    return res.status(200).json(
      new ApiResponse(
        200,
        files,
        "Files fetched successfully"
      )
    );
  }
);

export const updateTrashStatus = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw new ApiError(401, "Unauthorized");
    }

    const { fileIds, isTrashed } = req.body;

    const result = await File.updateMany(
      {
        uniqueId: { $in: fileIds },
        owner: req.user._id,
      },
      {
        $set: {
          isTrashed,
          trashedAt: isTrashed ? new Date() : null,
        },
      }
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          modifiedCount: result.modifiedCount,
        },
        isTrashed
          ? "File(s) moved to trash successfully"
          : "File(s) restored successfully"
      )
    );
  }
);

export const getTrashFiles = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw new ApiError(401, "Unauthorized");
    }

    const files = await File.find({
      owner: req.user._id,
      isTrashed: true,
    })
      .sort({ trashedAt: -1 })
      .select(
        "originalName mimeType size uniqueId downloadCount createdAt trashedAt"
      );

    return res.status(200).json(
      new ApiResponse(
        200,
        files,
        "Trash files fetched successfully"
      )
    );
  }
);

export const permanentlyDeleteFiles = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw new ApiError(401, "Unauthorized");
    }

    const { fileIds } = req.body;

    const files = await File.find({
      uniqueId: { $in: fileIds },
      owner: req.user._id,
      isTrashed: true,
    });

    if (files.length === 0) {
      throw new ApiError(404, "No files found in trash");
    }

    for (const file of files) {
      await deleteFromR2(file.storageKey);
    }

    const result = await File.deleteMany({
      uniqueId: { $in: fileIds },
      owner: req.user._id,
      isTrashed: true,
    });

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          deletedCount: result.deletedCount,
        },
        "File(s) permanently deleted successfully"
      )
    );
  }
);