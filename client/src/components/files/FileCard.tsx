import {
  Copy,
  Download,
  Info,
  MoreHorizontal,
  RotateCcw,
  Share2,
  Trash2,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Checkbox from "@/components/files/Checkbox";
import FileThumb from "@/components/files/FileThumb";
import { cn } from "@/lib/utils";
import { formatFileSize, formatRelative, getFileKind } from "@/lib/files";

export interface FileItem {
  uniqueId: string;
  originalName: string;
  size: number;
  mimeType: string;
  storageUrl?: string;
  uploadedAt?: string;
  downloadCount?: number;
  isNew?: boolean;
}

export interface FileActions {
  onOpen?: (file: FileItem) => void;
  onShare?: (file: FileItem) => void;
  onCopy?: (file: FileItem) => void;
  onDownload?: (file: FileItem) => void;
  onDelete?: (file: FileItem) => void;
  onRestore?: (file: FileItem) => void;
  onPermanentDelete?: (file: FileItem) => void;
}

export function NewBadge() {
  return (
    <span className="shrink-0 rounded-full bg-brand-sky/20 px-2 py-0.5 text-[11px] font-semibold text-brand-deep">
      New
    </span>
  );
}

export function FileMenu({
  file,
  actions,
  className,
}: {
  file: FileItem;
  actions: FileActions;
  className?: string;
}) {
  const hasDanger = actions.onDelete || actions.onPermanentDelete;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`More actions for ${file.originalName}`}
        className={cn(
          "inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-brand-navy focus-visible:ring-3 focus-visible:ring-ring/40 data-popup-open:bg-accent",
          className
        )}
      >
        <MoreHorizontal className="size-4" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-52">
        {actions.onOpen && (
          <DropdownMenuItem onClick={() => actions.onOpen?.(file)}>
            <Info /> Details
          </DropdownMenuItem>
        )}
        {actions.onShare && (
          <DropdownMenuItem onClick={() => actions.onShare?.(file)}>
            <Share2 /> Share
          </DropdownMenuItem>
        )}
        {actions.onCopy && (
          <DropdownMenuItem onClick={() => actions.onCopy?.(file)}>
            <Copy /> Copy link
          </DropdownMenuItem>
        )}
        {actions.onDownload && (
          <DropdownMenuItem onClick={() => actions.onDownload?.(file)}>
            <Download /> Download
          </DropdownMenuItem>
        )}
        {actions.onRestore && (
          <DropdownMenuItem onClick={() => actions.onRestore?.(file)}>
            <RotateCcw /> Restore
          </DropdownMenuItem>
        )}
        {hasDanger && <DropdownMenuSeparator />}
        {actions.onDelete && (
          <DropdownMenuItem
            variant="destructive"
            onClick={() => actions.onDelete?.(file)}
          >
            <Trash2 /> Move to trash
          </DropdownMenuItem>
        )}
        {actions.onPermanentDelete && (
          <DropdownMenuItem
            variant="destructive"
            onClick={() => actions.onPermanentDelete?.(file)}
          >
            <Trash2 /> Delete permanently
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

interface FileCardProps {
  file: FileItem;
  actions: FileActions;
  selected: boolean;
  onSelect: () => void;
}

const FileCard = ({ file, actions, selected, onSelect }: FileCardProps) => {
  const kind = getFileKind(file.mimeType, file.originalName);

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border bg-card shadow-card transition-shadow hover:shadow-pop",
        selected && "border-brand-sky ring-2 ring-brand-sky/40"
      )}
    >
      <button
        type="button"
        onClick={() => actions.onOpen?.(file)}
        aria-label={`Open details for ${file.originalName}`}
        className="block w-full outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
      >
        <FileThumb
          name={file.originalName}
          mimeType={file.mimeType}
          url={file.storageUrl}
          className="aspect-[16/10] w-full"
          iconClassName="size-10"
        />
      </button>

      <Checkbox
        checked={selected}
        onChange={onSelect}
        label={`Select ${file.originalName}`}
        className={cn(
          "absolute left-3 top-3 shadow-card",
          !selected && "opacity-0 focus-visible:opacity-100 group-hover:opacity-100 max-md:opacity-100"
        )}
      />

      <div className="absolute right-2 top-2 rounded-lg bg-white/90 shadow-card backdrop-blur">
        <FileMenu file={file} actions={actions} className="size-8" />
      </div>

      <div className="space-y-1 p-4">
        <div className="flex min-w-0 items-center gap-2">
          <p
            className="min-w-0 truncate text-sm font-semibold text-brand-navy"
            title={file.originalName}
          >
            {file.originalName}
          </p>
          {file.isNew && <NewBadge />}
        </div>
        <p className="text-xs text-muted-foreground">
          {kind.label} · {formatFileSize(file.size)}
        </p>
        <div className="flex items-center justify-between pt-2 text-xs text-muted-foreground">
          <span>{formatRelative(file.uploadedAt)}</span>
          <span className="tabular-nums">
            {file.downloadCount ?? 0}{" "}
            {file.downloadCount === 1 ? "download" : "downloads"}
          </span>
        </div>
      </div>
    </div>
  );
};

export default FileCard;
