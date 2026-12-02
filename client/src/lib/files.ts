import {
  File,
  FileArchive,
  FileAudio,
  FileCode,
  FileImage,
  FileSpreadsheet,
  FileText,
  FileVideo,
  type LucideIcon,
} from "lucide-react";

export type FileGroup = "image" | "document" | "media" | "archive" | "other";

export interface FileKind {
  group: FileGroup;
  label: string;
  icon: LucideIcon;
  /** Tailwind classes for the icon tile (palette-based tints) */
  tile: string;
}

export const FILE_GROUPS: { value: "all" | FileGroup; label: string }[] = [
  { value: "all", label: "All" },
  { value: "image", label: "Images" },
  { value: "document", label: "Documents" },
  { value: "media", label: "Audio & video" },
  { value: "archive", label: "Archives" },
  { value: "other", label: "Other" },
];

const TILE = {
  sky: "bg-brand-sky/15 text-brand-bright",
  deep: "bg-brand-deep/10 text-brand-deep",
  navy: "bg-brand-navy/10 text-brand-navy",
  slate: "bg-secondary text-muted-foreground",
};

export function getFileKind(mimeType = "", name = ""): FileKind {
  const mime = mimeType.toLowerCase();
  const ext = name.split(".").pop()?.toLowerCase() ?? "";

  if (mime.startsWith("image/"))
    return { group: "image", label: "Image", icon: FileImage, tile: TILE.sky };
  if (mime.startsWith("video/"))
    return { group: "media", label: "Video", icon: FileVideo, tile: TILE.deep };
  if (mime.startsWith("audio/"))
    return { group: "media", label: "Audio", icon: FileAudio, tile: TILE.deep };
  if (mime === "application/pdf" || ext === "pdf")
    return { group: "document", label: "PDF", icon: FileText, tile: TILE.deep };
  if (
    mime.includes("spreadsheet") ||
    mime.includes("excel") ||
    ["xls", "xlsx", "csv", "ods"].includes(ext)
  )
    return {
      group: "document",
      label: "Spreadsheet",
      icon: FileSpreadsheet,
      tile: TILE.deep,
    };
  if (
    mime.includes("zip") ||
    mime.includes("compressed") ||
    mime.includes("tar") ||
    ["zip", "rar", "7z", "tar", "gz"].includes(ext)
  )
    return {
      group: "archive",
      label: "Archive",
      icon: FileArchive,
      tile: TILE.navy,
    };
  if (
    mime.startsWith("text/") ||
    mime.includes("word") ||
    mime.includes("presentation") ||
    mime.includes("officedocument") ||
    ["doc", "docx", "ppt", "pptx", "txt", "md", "rtf"].includes(ext)
  ) {
    const code = ["js", "ts", "tsx", "jsx", "json", "html", "css", "py"].includes(
      ext
    );
    return code
      ? { group: "document", label: "Code", icon: FileCode, tile: TILE.navy }
      : {
          group: "document",
          label: "Document",
          icon: FileText,
          tile: TILE.deep,
        };
  }
  if (["js", "ts", "tsx", "jsx", "json", "html", "css", "py"].includes(ext))
    return { group: "document", label: "Code", icon: FileCode, tile: TILE.navy };

  return { group: "other", label: "File", icon: File, tile: TILE.slate };
}

export function formatFileSize(bytes: number) {
  if (!Number.isFinite(bytes) || bytes < 0) return "—";
  if (bytes < 1000) return `${bytes} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let value = bytes;
  let i = -1;
  do {
    value /= 1000;
    i++;
  } while (value >= 1000 && i < units.length - 1);
  return `${value >= 100 ? value.toFixed(0) : value.toFixed(1)} ${units[i]}`;
}

export function formatDate(iso?: string) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatRelative(iso?: string) {
  if (!iso) return "Just now";
  const d = new Date(iso).getTime();
  if (Number.isNaN(d)) return "—";
  const diff = Date.now() - d;
  const min = 60_000;
  const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });
  if (diff < min) return "Just now";
  if (diff < 60 * min) return rtf.format(-Math.round(diff / min), "minute");
  if (diff < 24 * 60 * min)
    return rtf.format(-Math.round(diff / (60 * min)), "hour");
  if (diff < 7 * 24 * 60 * min)
    return rtf.format(-Math.round(diff / (24 * 60 * min)), "day");
  return formatDate(iso);
}

export const shareUrl = (uniqueId: string) =>
  `${window.location.origin}/files/${uniqueId}`;

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to legacy path */
  }
  try {
    const el = document.createElement("textarea");
    el.value = text;
    el.setAttribute("readonly", "");
    el.style.position = "fixed";
    el.style.opacity = "0";
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}
