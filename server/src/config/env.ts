import "dotenv/config";
import type { SignOptions } from "jsonwebtoken";

const R2_ACCOUNT_ID = process.env.CLOUDFLARE_R2_ACCOUNT_ID || "";

export const env = {
  PORT: Number(process.env.PORT) || 5000,
  MONGO_URI: process.env.MONGO_URI || "",
  DB_NAME: process.env.DB_NAME || "testdb",
  CLIENT_URL: process.env.CLIENT_URL || "http://localhost:5173",

  // Cloudflare R2 (S3-compatible object storage)
  R2_ACCOUNT_ID,
  R2_ACCESS_KEY_ID: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID || "",
  R2_SECRET_ACCESS_KEY: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY || "",
  R2_BUCKET_NAME: process.env.CLOUDFLARE_R2_BUCKET_NAME || "",
  // Use the explicit endpoint if given, otherwise derive it from the account id.
  R2_ENDPOINT:
    process.env.CLOUDFLARE_R2_ENDPOINT ||
    (R2_ACCOUNT_ID ? `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com` : ""),

  // Hard upper bound for a single upload, in bytes (default 100 MB).
  MAX_FILE_SIZE: Number(process.env.MAX_FILE_SIZE) || 100 * 1024 * 1024,

  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || "",
  JWT_SECRET: process.env.JWT_SECRET_TOKEN || "",
  JWT_SECRET_EXPIRY: (
    process.env.JWT_SECRET_TOKEN_EXPIRY || "1d"
  ) as NonNullable<SignOptions["expiresIn"]>,
};

// Fail fast at startup instead of on the first upload.
const missing = (
  [
    ["CLOUDFLARE_R2_ACCESS_KEY_ID", env.R2_ACCESS_KEY_ID],
    ["CLOUDFLARE_R2_SECRET_ACCESS_KEY", env.R2_SECRET_ACCESS_KEY],
    ["CLOUDFLARE_R2_BUCKET_NAME", env.R2_BUCKET_NAME],
    ["CLOUDFLARE_R2_ACCOUNT_ID or CLOUDFLARE_R2_ENDPOINT", env.R2_ENDPOINT],
  ] as const
)
  .filter(([, value]) => !value)
  .map(([name]) => name);

if (missing.length > 0) {
  throw new Error(`Missing R2 environment variables: ${missing.join(", ")}`);
}