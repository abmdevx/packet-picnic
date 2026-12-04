import {
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  DeleteObjectsCommand,
  HeadObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { r2 } from "../config/r2.js";
import { env } from "../config/env.js";
import ApiError from "./apiError.js";

const generateUploadUrl = async (
  storageKey: string,
  mimeType: string,
  size: number
) => {
  if (!storageKey || !mimeType || !size) {
    throw new ApiError(400, "Invalid upload parameters");
  }

  const command = new PutObjectCommand({
    Bucket: env.R2_BUCKET_NAME,
    Key: storageKey,
    ContentType: mimeType,
    // Content-Length is part of the signature, so the browser can only
    // upload exactly the number of bytes it declared (and we validated).
    ContentLength: size,
  });

  return getSignedUrl(r2, command, {
    expiresIn: 600,
  });
};

const generateDownloadUrl = async (
  storageKey: string,
  originalName: string,
  mimeType: string
) => {
  if (!storageKey) {
    throw new ApiError(400, "Invalid storage key");
  }

  const command = new GetObjectCommand({
    Bucket: env.R2_BUCKET_NAME,
    Key: storageKey,
    ResponseContentDisposition: `attachment; filename*=UTF-8''${encodeURIComponent(originalName)}`,
    ResponseContentType: mimeType,
  });

  return getSignedUrl(r2, command, {
    expiresIn: 300,
  });
};

const deleteFromR2 = async (storageKey: string) => {
  if (!storageKey) {
    throw new ApiError(400, "Invalid storage key");
  }

  await r2.send(
    new DeleteObjectCommand({
      Bucket: env.R2_BUCKET_NAME,
      Key: storageKey,
    })
  );
};

/** Delete many objects at once (R2 allows up to 1000 keys per request). */
const deleteManyFromR2 = async (storageKeys: string[]) => {
  for (let i = 0; i < storageKeys.length; i += 1000) {
    const batch = storageKeys.slice(i, i + 1000);

    const result = await r2.send(
      new DeleteObjectsCommand({
        Bucket: env.R2_BUCKET_NAME,
        Delete: {
          Objects: batch.map((Key) => ({ Key })),
          Quiet: true,
        },
      })
    );

    if (result.Errors && result.Errors.length > 0) {
      throw new ApiError(500, "Failed to delete some files from storage");
    }
  }
};

const getR2ObjectMetadata = async (storageKey: string) => {
  if (!storageKey) {
    throw new ApiError(400, "Invalid storage key");
  }

  try {
    return await r2.send(
      new HeadObjectCommand({
        Bucket: env.R2_BUCKET_NAME,
        Key: storageKey,
      })
    );
  } catch (error) {
    // The client claims it finished uploading, but nothing is in the bucket.
    if (
      error instanceof Error &&
      (error.name === "NotFound" || error.name === "NoSuchKey")
    ) {
      throw new ApiError(400, "Uploaded file was not found in storage");
    }
    throw error;
  }
};

export {
  generateUploadUrl,
  generateDownloadUrl,
  deleteFromR2,
  deleteManyFromR2,
  getR2ObjectMetadata,
};