import { api } from "./client";
import axios, { type AxiosProgressEvent } from "axios";

export const files = {
  getInfo: async (uniqueId: string) => {
    const response = await api.get(`/files/${uniqueId}`);
    return response.data;
  },

  download: async (uniqueId: string) => {
    const response = await api.get(
      `/files/${uniqueId}/download`
    );

    const { downloadUrl, originalName } = response.data.data;

    const link = document.createElement("a");

    link.href = downloadUrl;
    link.download = originalName;
    // link.target = "_blank";
    link.rel = "noopener noreferrer";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    return response.data;
  },

  getAllFiles: async () => {
    const response = await api.get("/files/get-all-files");
    return response.data;
  },

  /**
   * Direct-to-R2 upload in three steps:
   *  1. ask our API for a short-lived presigned PUT URL
   *  2. PUT the file straight to R2 (never through our server)
   *  3. tell our API the upload finished so it can verify and save metadata
   */
  post: async (
    file: File,
    onProgress?: (progress: number) => void
  ) => {
    // Browsers report "" for unknown types; the server requires a value.
    const mimeType = file.type || "application/octet-stream";

    // 1. Presigned URL
    const { data: upload } = await files.getUploadUrl({
      originalName: file.name,
      mimeType,
      size: file.size,
    });

    // 2. Upload to R2. Use bare axios: our `api` instance would attach the
    //    Authorization header, which must NOT be sent to R2.
    await axios.put(upload.uploadUrl, file, {
      headers: { "Content-Type": mimeType },
      onUploadProgress: (event: AxiosProgressEvent) => {
        if (event.total) {
          // Keep 100% for after the server has confirmed the file.
          onProgress?.(
            Math.min(99, Math.round((event.loaded * 100) / event.total))
          );
        }
      },
    });

    // 3. Confirm + save metadata
    const metadataResponse = await api.post("/files", {
      originalName: file.name,
      mimeType,
      size: file.size,
      storageKey: upload.storageKey,
    });

    return metadataResponse.data;
  },

  getUploadUrl: async (payload: {
    originalName: string;
    mimeType: string;
    size: number;
  }) => {
    const response = await api.post("/files/upload/url", payload);
    return response.data;
  },

  updateTrashStatus: async (
    fileIds: string[],
    isTrashed: boolean
  ) => {
    const response = await api.patch("/files/update-trash-status", {
      fileIds,
      isTrashed,
    });

    return response.data;
  },

  getTrashFiles: async () => {
    const response = await api.get("/files/get-trash-files");
    return response.data;
  },

  permanentlyDelete: async (fileIds: string[]) => {
    const response = await api.delete("/files/permanent", {
      data: { fileIds },
    });

    return response.data;
  },
};