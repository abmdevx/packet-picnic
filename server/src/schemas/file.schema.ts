import { z } from "zod";

export const uploadRequestSchema = z.object({
  originalName: z.string().min(1, "Original name is required"),

  mimeType: z.string().min(1, "MIME type is required"),

  size: z.number().positive("File size must be greater than 0"),
});

export const fileSchema = z.object({
  originalName: z.string().min(1, "Original name is required"),

  mimeType: z.string().min(1, "MIME type is required"),

  size: z.number().positive("File size must be greater than 0"),

  storageKey: z.string().min(1, "Storage key is required"),
});

export const fileTrashSchema = z.object({
  fileIds: z
    .array(z.string().min(1))
    .min(1, "At least one file ID is required"),

  isTrashed: z.boolean(),
});

export const fileIdsSchema = z.object({
  fileIds: z
    .array(z.string().min(1))
    .min(1, "At least one file ID is required"),
});