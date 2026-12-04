# Secure File Sharing API

A secure and simple REST API for uploading and sharing files through unique download links.

## Features

* Upload files through a REST API
* Store files in Cloudflare R2 (browser uploads straight to R2 via presigned URLs)
* Generate a unique identifier for each file
* Generate a unique download URL
* Download the original file without quality loss
* Optional download count tracking

## Tech Stack

* Node.js
* Express.js
* TypeScript
* MongoDB
* Mongoose
* Cloudflare R2 (AWS SDK v3, S3 API)

## Upload flow

1. `POST /api/v1/files/upload/url` returns a presigned PUT URL and a storage key
2. The browser `PUT`s the file directly to R2
3. `POST /api/v1/files` verifies the object in R2 and saves its metadata

Downloads use short-lived presigned GET URLs: `GET /api/v1/files/:uniqueId/download`.

## Current Scope

The current phase focuses on the core functionality:

**Upload → Store → Generate Link → Download**

Authentication, cloud storage, and additional features will be introduced in future phases.