import { Download, Share2, RotateCcw, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import Checkbox from "@/components/files/Checkbox";
import {
  FileMenu,
  NewBadge,
  type FileActions,
  type FileItem,
} from "@/components/files/FileCard";
import { cn } from "@/lib/utils";
import { formatFileSize, formatRelative, getFileKind } from "@/lib/files";

/** Shared by the header and rows so columns always line up. */
export const ROW_GRID =
  "grid items-center gap-3 grid-cols-[auto_minmax(0,1fr)_auto] sm:grid-cols-[auto_minmax(0,1fr)_84px_auto] lg:grid-cols-[auto_minmax(0,1fr)_88px_124px_72px_auto]";

interface FileRowProps {
  file: FileItem;
  actions: FileActions;
  selected: boolean;
  onSelect: () => void;
}

const FileRow = ({ file, actions, selected, onSelect }: FileRowProps) => {
  const kind = getFileKind(file.mimeType, file.originalName);
  const Icon = kind.icon;
  const inTrash = !!actions.onRestore;

  return (
    <div
      className={cn(
        ROW_GRID,
        "group border-b px-4 py-2.5 transition-colors last:border-b-0 hover:bg-accent/40 sm:px-5",
        selected && "bg-accent/70 hover:bg-accent/70"
      )}
    >
      <Checkbox
        checked={selected}
        onChange={onSelect}
        label={`Select ${file.originalName}`}
      />

      <button
        type="button"
        onClick={() => actions.onOpen?.(file)}
        className="flex min-w-0 items-center gap-3 rounded-lg text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
      >
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-xl",
            kind.tile
          )}
        >
          <Icon className="size-5" strokeWidth={1.9} />
        </span>
        <span className="min-w-0">
          <span className="flex min-w-0 items-center gap-2">
            <span
              className="truncate text-sm font-semibold text-brand-navy"
              title={file.originalName}
            >
              {file.originalName}
            </span>
            {file.isNew && <NewBadge />}
          </span>
          <span className="mt-0.5 block text-xs text-muted-foreground">
            {kind.label}
            <span className="sm:hidden"> · {formatFileSize(file.size)}</span>
            <span className="lg:hidden"> · {formatRelative(file.uploadedAt)}</span>
          </span>
        </span>
      </button>

      <span className="hidden text-right text-sm tabular-nums text-muted-foreground sm:block">
        {formatFileSize(file.size)}
      </span>
      <span className="hidden text-right text-sm text-muted-foreground lg:block">
        {formatRelative(file.uploadedAt)}
      </span>
      <span className="hidden text-right text-sm tabular-nums text-muted-foreground lg:block">
        {file.downloadCount ?? 0}
      </span>

      <div className="flex w-9 items-center justify-end gap-0.5 sm:w-28">
        {inTrash ? (
          <>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Restore ${file.originalName}`}
              title="Restore"
              className="hidden sm:inline-flex"
              onClick={() => actions.onRestore?.(file)}
            >
              <RotateCcw />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Delete ${file.originalName} permanently`}
              title="Delete permanently"
              className="hidden text-destructive hover:bg-destructive/10 hover:text-destructive sm:inline-flex"
              onClick={() => actions.onPermanentDelete?.(file)}
            >
              <Trash2 />
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Share ${file.originalName}`}
              title="Share"
              className="hidden lg:inline-flex"
              onClick={() => actions.onShare?.(file)}
            >
              <Share2 />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Download ${file.originalName}`}
              title="Download"
              className="hidden sm:inline-flex"
              onClick={() => actions.onDownload?.(file)}
            >
              <Download />
            </Button>
          </>
        )}
        <FileMenu file={file} actions={actions} />
      </div>
    </div>
  );
};

export default FileRow;
