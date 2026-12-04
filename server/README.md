# Packet Picnic — Server

Express + TypeScript REST API for Packet Picnic. It handles authentication, file metadata, and presigned URLs for Cloudflare R2.

## Tech Stack

* Node.js, Express 5, TypeScript
* MongoDB with Mongoose
* Cloudflare R2 through AWS SDK v3 (`@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`)
* Google Auth Library and JWT
* Zod for request validation
* Nanoid for unique IDs

## Setup

```bash
npm install
cp .env.example .env   # then fill in the values
npm run dev
```

The server runs at `http://localhost:8000` when `PORT=8000`.

### Scripts

| Script          | Description                      |
| --------------- | -------------------------------- |
| `npm run dev`   | Start with hot reload (`tsx`)    |
| `npm run build` | Compile TypeScript to `dist/`    |
| `npm start`     | Run the compiled build           |

### Environment variables

| Variable                          | Required | Description                                          |
| --------------------------------- | -------- | ---------------------------------------------------- |
| `PORT`                            | No       | Server port (default `5000`)                         |
| `CLIENT_URL`                      | No       | Frontend URL, used to build share links              |
| `MONGO_URI`                       | Yes      | MongoDB connection string                            |
| `DB_NAME`                         | No       | Database name                                        |
| `JWT_SECRET_TOKEN`                | Yes      | Secret used to sign JWTs                             |
| `JWT_SECRET_TOKEN_EXPIRY`         | No       | Token lifetime (default `1d`)                        |
| `GOOGLE_CLIENT_ID`                | Yes      | Google OAuth client ID                               |
| `CLOUDFLARE_R2_ACCOUNT_ID`        | Yes*     | R2 account ID (*or set the endpoint)                 |
| `CLOUDFLARE_R2_ACCESS_KEY_ID`     | Yes      | R2 API token access key                              |
| `CLOUDFLARE_R2_SECRET_ACCESS_KEY` | Yes      | R2 API token secret                                  |
| `CLOUDFLARE_R2_BUCKET_NAME`       | Yes      | R2 bucket name                                       |
| `CLOUDFLARE_R2_ENDPOINT`          | No       | Overrides the endpoint derived from the account ID   |
| `MAX_FILE_SIZE`                   | No       | Max upload size in bytes (default 100 MB)            |

The server stops at startup if a required R2 variable is missing.

## Cloudflare R2 setup

1. Create a **private** bucket.
2. Create an API token with Object Read & Write access to the bucket.
3. Add a CORS policy so browsers can upload with presigned URLs:

```json
[
  {
    "AllowedOrigins": ["http://localhost:5173"],
    "AllowedMethods": ["GET", "PUT", "HEAD"],
    "AllowedHeaders": ["*"],
    "MaxAgeSeconds": 3600
  }
]
```

## Upload flow

1. `POST /api/v1/files/upload/url` validates the request and returns a presigned PUT URL (valid for 10 minutes) and a storage key.
2. The browser `PUT`s the file directly to R2.
3. `POST /api/v1/files` checks the object in R2 (size and type), then saves its metadata.

Downloads use short-lived presigned GET URLs from `GET /api/v1/files/:uniqueId/download`.

## API

All routes are prefixed with `/api/v1`.

| Method   | Endpoint                     | Auth | Description                          |
| -------- | ---------------------------- | ---- | ------------------------------------ |
| `GET`    | `/health`                    | No   | Health check                         |
| `POST`   | `/users/google`              | No   | Log in with a Google credential      |
| `GET`    | `/users/me`                  | Yes  | Get the current user                 |
| `PATCH`  | `/users/me`                  | Yes  | Update the current user              |
| `DELETE` | `/users/me`                  | Yes  | Delete the account and its R2 files  |
| `POST`   | `/files/upload/url`          | Yes  | Get a presigned upload URL           |
| `POST`   | `/files`                     | Yes  | Verify the upload and save metadata  |
| `GET`    | `/files/get-all-files`       | Yes  | List active files                    |
| `GET`    | `/files/get-trash-files`     | Yes  | List trashed files                   |
| `PATCH`  | `/files/update-trash-status` | Yes  | Trash or restore files               |
| `DELETE` | `/files/permanent`           | Yes  | Permanently delete trashed files     |
| `GET`    | `/files/:uniqueId`           | No   | Get shared file info                 |
| `GET`    | `/files/:uniqueId/download`  | No   | Get a presigned download URL         |

Protected routes expect `Authorization: Bearer <token>`.

## Project structure

```text
src/
├── config/        env, database, Google client, R2 client
├── controllers/   file, user and health handlers
├── middlewares/   auth and Zod validation
├── models/        Mongoose models
├── routes/        route definitions
├── schemas/       Zod schemas
├── utils/         R2 helpers, errors, responses, tokens
├── app.ts
└── server.ts
```