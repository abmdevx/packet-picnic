import "dotenv/config";
import type { SignOptions } from "jsonwebtoken";

export const env = {
  PORT: Number(process.env.PORT) || 5000,
  MONGO_URI: process.env.MONGO_URI || "",
  DB_NAME: process.env.DB_NAME || "testdb",
  CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || "",
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || "",
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || "",
  R2_ACCESS_KEY_ID: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID || "",
  R2_SECRET_ACCESS_KEY: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY || "",
  R2_BUCKET_NAME: process.env.CLOUDFLARE_R2_BUCKET_NAME || "",
  R2_ENDPOINT: process.env.CLOUDFLARE_R2_ENDPOINT || "",
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || "",
  JWT_SECRET: process.env.JWT_SECRET_TOKEN || "",
  JWT_SECRET_EXPIRY: (
    process.env.JWT_SECRET_TOKEN_EXPIRY || "1d"
  ) as NonNullable<SignOptions["expiresIn"]>,
};