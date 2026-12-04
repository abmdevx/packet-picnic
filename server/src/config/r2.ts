import { S3Client } from "@aws-sdk/client-s3";
import { env } from "./env.js";

export const r2 = new S3Client({
  region: "auto",
  endpoint: env.R2_ENDPOINT,
  credentials: {
    accessKeyId: env.R2_ACCESS_KEY_ID,
    secretAccessKey: env.R2_SECRET_ACCESS_KEY,
  },
  // Newer AWS SDK versions add a CRC32 checksum to presigned PUT URLs,
  // which a browser can't match, so R2 rejects the upload. These two lines fix that.
  requestChecksumCalculation: "WHEN_REQUIRED",
  responseChecksumValidation: "WHEN_REQUIRED",
});