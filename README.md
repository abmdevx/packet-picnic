<p align="center">
  <img src="./client/public/logo.png" alt="Packet Picnic" width="500">
</p>

<h1 align="center">Packet Picnic</h1>

<p align="center">
  A modern, full-stack file sharing platform built for fast and simple file uploads.
</p>

<p align="center">
  Upload files, store them securely, manage them from your dashboard, and share them instantly with unique links.
</p>

---

## ✨ Features

* 📤 **Direct Uploads** — Files upload straight from the browser to cloud storage.
* ☁️ **Cloudflare R2 Storage** — Files are stored in a private R2 bucket.
* 🔗 **Shareable Links** — Generate a unique link for every uploaded file.
* 📥 **File Downloads** — Download shared files through short-lived presigned URLs.
* 🔐 **Authentication** — Google authentication with protected user-specific resources.
* 📊 **File Dashboard** — View, search, sort, and manage uploaded files.
* 🗑️ **Trash Management** — Move files to trash and restore them when needed.
* ❌ **Permanent Deletion** — Permanently remove files from R2 and MongoDB.
* 📱 **Responsive UI** — Clean interface designed for desktop and mobile screens.
* ⚡ **Fast Frontend** — Built with React, Vite, TypeScript, and Tailwind CSS.
* 🔒 **Server-Side Secrets** — R2 credentials never leave the backend.

---

## 🛠️ Tech Stack

### Frontend

* React
* TypeScript
* Vite
* Tailwind CSS
* shadcn/ui
* React Router
* Axios
* Lucide React
* Sonner

### Backend

* Node.js
* Express
* TypeScript
* MongoDB
* Mongoose
* Cloudflare R2 (AWS SDK v3, S3-compatible API)
* JWT
* Zod
* Nanoid

---

## 🏗️ Architecture

```text
┌─────────────────────────┐
│       React Client      │
│   Vite + TypeScript     │
└───────┬─────────┬───────┘
        │         │
        │ REST    │ Direct upload / download
        │ API     │ (presigned URLs)
        ▼         │
┌───────────────┐ │
│ Express       │ │
│ Backend       │ │
└──┬─────────┬──┘ │
   │         │    │
   ▼         ▼    ▼
┌──────────┐ ┌────────────────┐
│ MongoDB  │ │ Cloudflare R2  │
│ Metadata │ │     Files      │
└──────────┘ └────────────────┘
```

The frontend handles the user interface and file-management experience. The backend manages authentication, authorization, file metadata, and presigned URLs. File bytes never pass through the backend.

---

## 📂 Project Structure

```text
packet-picnic/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layout/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── utils/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── package.json
│   └── tsconfig.json
│
└── README.md
```

> The structure above highlights the main application directories rather than listing every individual file.

---

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/abmdevx/packet-picnic.git
cd packet-picnic
```

### 2. Install dependencies

```bash
cd client
npm install

cd ../server
npm install
```

### 3. Set up Cloudflare R2

1. In the Cloudflare dashboard, create an R2 bucket. Keep it **private**.
2. Create an R2 API token with **Object Read & Write** access to that bucket.
3. Add a **CORS policy** to the bucket so the browser can upload to it:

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

> Add your production domain to `AllowedOrigins` when you deploy.

### 4. Configure environment variables

Create a `.env` file inside both `client` and `server`.

#### Client

```env
VITE_API_URL=http://localhost:8000
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

#### Server

```env
PORT=8000
CLIENT_URL=http://localhost:5173

MONGO_URI=your_mongodb_connection_string
DB_NAME=packet_picnic

JWT_SECRET_TOKEN=your_jwt_secret
JWT_SECRET_TOKEN_EXPIRY=1d
GOOGLE_CLIENT_ID=your_google_client_id

CLOUDFLARE_R2_ACCOUNT_ID=your_account_id
CLOUDFLARE_R2_ACCESS_KEY_ID=your_access_key_id
CLOUDFLARE_R2_SECRET_ACCESS_KEY=your_secret_access_key
CLOUDFLARE_R2_BUCKET_NAME=your_bucket_name

# Optional
# CLOUDFLARE_R2_ENDPOINT=https://your_account_id.r2.cloudflarestorage.com
# MAX_FILE_SIZE=104857600
```

> **Important:** Never expose `CLOUDFLARE_R2_SECRET_ACCESS_KEY`, `JWT_SECRET_TOKEN`, or other server-side secrets in the frontend.

---

## ▶️ Running the Project

### Start the backend

```bash
cd server
npm run dev
```

The API will run at `http://localhost:8000`.

### Start the frontend

Open another terminal:

```bash
cd client
npm run dev
```

The frontend will be available at `http://localhost:5173`.

---

## 🔄 How File Upload Works

```text
User selects a file
        │
        ▼
React Client ── 1. Request upload URL ──▶ Express Backend
        │                                      │
        │◀──── presigned PUT URL + key ────────┘
        │
        ├── 2. PUT file directly ──▶ Cloudflare R2
        │
        └── 3. Confirm upload ─────▶ Express Backend
                                         │
                                         ├─ Verify object in R2 (size and type)
                                         └─ Save metadata ──▶ MongoDB
                                                                 │
                                                                 ▼
                                                          Unique Share Link
```

Each uploaded file receives a unique identifier generated with `nanoid`:

```text
http://localhost:5173/files/abc123xyz
```

Uploads are limited to `MAX_FILE_SIZE` (100 MB by default). The presigned URL is signed for the exact declared size.

---

## 🗑️ Trash & File Lifecycle

Packet Picnic uses a soft-delete approach for normal deletion.

```text
Active File
    │
    │ Delete
    ▼
  Trash
    │
    ├───────────────┐
    │               │
    │ Restore       │ Permanent Delete
    ▼               ▼
Active File        R2 object
                      │
                      ▼
                  MongoDB record
```

When a file is moved to trash, the R2 object and MongoDB record remain, `isTrashed` is set to `true`, and the file is hidden from the dashboard.

When a file is restored, `isTrashed` is set back to `false`.

When a file is permanently deleted, the R2 object and the MongoDB record are both deleted. This cannot be undone.

Deleting an account removes all of the user's files from R2 and MongoDB.

---

## 🔐 Authentication & Security

* Google authentication.
* JWT-based authentication.
* Protected dashboard APIs.
* Private R2 bucket. Files are only reachable through short-lived presigned URLs.
* Presigned upload URLs expire after 10 minutes. Download URLs expire after 5 minutes.
* Storage keys are namespaced by user, and the server verifies the key prefix when saving.
* The server checks the uploaded object's size and type in R2 before saving metadata.
* Server-side R2 credentials. They are never sent to the browser.
* Zod request validation.
* Unique file identifiers using `nanoid`.
* User ownership checks before modifying or permanently deleting files.

---

## 📡 API Overview

All routes are prefixed with `/api/v1`.

### Users

| Method   | Endpoint        | Description                       |
| -------- | --------------- | --------------------------------- |
| `POST`   | `/users/google` | Authenticate with Google          |
| `GET`    | `/users/me`     | Get the authenticated user        |
| `PATCH`  | `/users/me`     | Update the authenticated user     |
| `DELETE` | `/users/me`     | Delete the account and its files  |

### File Upload & Sharing

| Method | Endpoint                    | Description                           |
| ------ | --------------------------- | ------------------------------------- |
| `POST` | `/files/upload/url`         | Generate a presigned R2 upload URL    |
| `POST` | `/files`                    | Verify the upload and save metadata   |
| `GET`  | `/files/:uniqueId`          | Get shared file information           |
| `GET`  | `/files/:uniqueId/download` | Generate a presigned download URL     |

### File Management

| Method   | Endpoint                     | Description                           |
| -------- | ---------------------------- | ------------------------------------- |
| `GET`    | `/files/get-all-files`       | Get authenticated user's active files |
| `GET`    | `/files/get-trash-files`     | Get authenticated user's trash files  |
| `PATCH`  | `/files/update-trash-status` | Move files to trash or restore them   |
| `DELETE` | `/files/permanent`           | Permanently delete files              |

### Health

| Method | Endpoint  | Description  |
| ------ | --------- | ------------ |
| `GET`  | `/health` | Health check |

> Upload, management and user endpoints require authentication.

---

## 🎨 User Interface

### Main areas

* 🏠 Landing page
* 🔐 Authentication
* 📊 Dashboard
* 📁 My Files
* 🔗 Shared File Page
* 🗑️ Trash
* 👤 Profile
* 📤 Upload Dialog
* 📱 Responsive navigation

The dashboard supports list and grid views, file search and sorting, uploading, downloading, share-link copying, trash management, restoration and permanent deletion.

---

## ☁️ Cloudflare R2 Integration

Packet Picnic stores files in Cloudflare R2 through its S3-compatible API.

Objects are stored under `<userId>/<nanoid>-<safe-file-name>`. MongoDB stores the metadata:

```text
originalName
storedName
mimeType
size
storageKey
uniqueId
downloadCount
owner
isTrashed
trashedAt
```

---

## 📌 Project Status

**In Development**

Packet Picnic is an actively developed full-stack project built for learning, experimentation, and portfolio development.

Current functionality includes authentication, direct-to-R2 uploads, file sharing and downloads, a dashboard with search, sorting and list/grid views, trash management, restoration, permanent deletion and a responsive UI.

---

## 📄 License

This project is currently developed for educational and portfolio purposes.