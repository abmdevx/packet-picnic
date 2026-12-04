import { Router } from "express";

import {
  getFile,
  downloadFile,
  getUploadUrl,
  saveUploadedFile,
  getAllFiles,
  updateTrashStatus,
  getTrashFiles,
  permanentlyDeleteFiles,
} from "../controllers/file.controller.js";

import { validate } from "../middlewares/validate.js";
import {
  fileIdsSchema,
  fileSchema,
  fileTrashSchema,
  uploadRequestSchema
} from "../schemas/file.schema.js";

import { authMiddleware } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/get-all-files").get(authMiddleware, getAllFiles);

router.route("/get-trash-files").get(authMiddleware, getTrashFiles);

router.route("/upload/url").post(
  authMiddleware,
  validate(uploadRequestSchema),
  getUploadUrl
);

router.route("/").post(
  authMiddleware,
  validate(fileSchema),
  saveUploadedFile
);

router.route("/update-trash-status").patch(
  authMiddleware,
  validate(fileTrashSchema),
  updateTrashStatus
);

router.route("/permanent").delete(
  authMiddleware,
  validate(fileIdsSchema),
  permanentlyDeleteFiles
);

router.route("/:uniqueId/download").get(downloadFile);

router.route("/:uniqueId").get(getFile);

export default router;