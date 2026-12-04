# Packet Picnic — Client

React + TypeScript frontend for Packet Picnic.

## Tech Stack

* React 19, TypeScript, Vite
* Tailwind CSS 4 and shadcn/ui
* React Router
* Axios
* Lucide React and Sonner

## Setup

```bash
npm install
cp .env.example .env   # then fill in the values
npm run dev
```

The app runs at `http://localhost:5173`. Start the server as well.

### Scripts

| Script            | Description                  |
| ----------------- | ---------------------------- |
| `npm run dev`     | Start the dev server         |
| `npm run build`   | Type-check and build         |
| `npm run preview` | Preview the production build |
| `npm run lint`    | Run ESLint                   |

### Environment variables

| Variable                | Description                                                      |
| ----------------------- | ---------------------------------------------------------------- |
| `VITE_API_URL`          | Backend origin, e.g. `http://localhost:8000` (no `/api/v1`)      |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth client ID                                           |

The Vite dev server proxies `/api` to `VITE_API_URL`, and the API client calls `/api/v1`. Restart the dev server after changing `.env`.

## How uploads work

`src/api/files.ts` uploads straight to Cloudflare R2:

1. Ask the API for a presigned URL (`POST /files/upload/url`).
2. `PUT` the file to that URL with plain `axios`, so the auth header is never sent to R2.
3. Confirm with the API (`POST /files`) so it can verify the file and save its metadata.

The R2 bucket needs a CORS policy that allows this origin and the `PUT` method. See the root README.

## Project structure

```text
src/
├── api/          API calls (auth, files, health)
├── components/   UI, brand, files, profile, upload, dashboard
├── context/      Auth and file state
├── hooks/        useAuth, useFiles, useFileBrowser, useFileActions
├── layout/       Dashboard layout
├── lib/          Helpers and file-type utilities
├── pages/        Home, login, dashboard, trash, profile, shared file
├── App.tsx       Routes
└── main.tsx
```

## Routes

| Path                 | Access    | Description         |
| -------------------- | --------- | ------------------- |
| `/`                  | Public    | Landing page        |
| `/login`             | Public    | Google sign-in      |
| `/files/:uniqueId`   | Public    | Shared file page    |
| `/dashboard`         | Protected | My files            |
| `/dashboard/trash`   | Protected | Trash               |
| `/dashboard/profile` | Protected | Profile and account |

Sign out is in the sidebar user card.