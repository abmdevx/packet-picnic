import { Copy, Download, RotateCcw, Share2, Trash2 } from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import FileThumb from "@/components/files/FileThumb";
import type { FileActions, FileItem } from "@/components/files/FileCard";
import { formatDate, formatFileSize, getFileKind, shareUrl } from "@/lib/files";

interface FileDetailsSheetProps {
  file: FileItem | null;
  onOpenChange: (open: boolean) => void;
  actions: FileActions;
}

export default function FileDetailsSheet({
  file,
  onOpenChange,
  actions,
}: FileDetailsSheetProps) {
  const kind = file ? getFileKind(file.mimeType, file.originalName) : null;
  const inTrash = !!actions.onRestore;

  const rows = file
    ? [
        ["Type", file.mimeType || kind?.label || "Unknown"],
        ["Size", formatFileSize(file.size)],
        ["Uploaded", formatDate(file.uploadedAt)],
        ["Downloads", String(file.downloadCount ?? 0)],
      ]
    : [];

  return (
    <Sheet open={!!file} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 p-0 sm:max-w-md">
        {file && kind && (
          <>
            <SheetHeader className="space-y-1 border-b p-5 pr-14">
              <SheetTitle className="break-words text-lg font-bold leading-snug text-brand-navy">
                {file.originalName}
              </SheetTitle>
              <SheetDescription>{kind.label}</SheetDescription>
            </SheetHeader>

            <div className="flex-1 space-y-6 overflow-y-auto p-5">
              <FileThumb
                name={file.originalName}
                mimeType={file.mimeType}
                url={file.storageUrl}
                className="aspect-[16/10] w-full rounded-xl border"
                iconClassName="size-14"
              />

              <dl className="divide-y rounded-xl border">
                {rows.map(([label, value]) => (
                  <div
                    key={label}
                    className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
                  >
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="min-w-0 truncate text-right font-semibold text-brand-navy tabular-nums">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>

              {!inTrash && (
                <div className="rounded-xl bg-accent/70 p-4">
                  <p className="text-xs font-semibold text-brand-navy">
                    Share link
                  </p>
                  <p className="mt-1 break-all text-sm text-brand-deep">
                    {shareUrl(file.uniqueId)}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => actions.onCopy?.(file)}
                    >
                      <Copy /> Copy link
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => actions.onShare?.(file)}
                    >
                      <Share2 /> Share
                    </Button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-2 border-t p-4">
              {inTrash ? (
                <>
                  <Button
                    className="flex-1"
                    onClick={() => actions.onRestore?.(file)}
                  >
                    <RotateCcw /> Restore
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => actions.onPermanentDelete?.(file)}
                  >
                    <Trash2 /> Delete permanently
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    className="flex-1"
                    onClick={() => actions.onDownload?.(file)}
                  >
                    <Download /> Download
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => actions.onDelete?.(file)}
                  >
                    <Trash2 /> Trash
                  </Button>
                </>
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
