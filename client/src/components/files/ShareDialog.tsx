import { useState } from "react";
import { Check, Copy, ExternalLink, Share2 } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { FileItem } from "@/components/files/FileCard";
import { cn } from "@/lib/utils";
import { copyText, formatFileSize, getFileKind, shareUrl } from "@/lib/files";
import { toast } from "sonner";

interface ShareDialogProps {
  file: FileItem | null;
  onOpenChange: (open: boolean) => void;
}

export default function ShareDialog({ file, onOpenChange }: ShareDialogProps) {
  const [copied, setCopied] = useState(false);
  const url = file ? shareUrl(file.uniqueId) : "";
  const kind = file ? getFileKind(file.mimeType, file.originalName) : null;
  const Icon = kind?.icon;
  const canNativeShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function";

  const handleCopy = async () => {
    if (await copyText(url)) {
      setCopied(true);
      toast.success("Link copied");
      setTimeout(() => setCopied(false), 2000);
    } else {
      toast.error("Couldn't copy the link. Select it and copy manually.");
    }
  };

  return (
    <Dialog open={!!file} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-brand-navy">
            Share this file
          </DialogTitle>
          <DialogDescription>
            Anyone with the link can view and download it.
          </DialogDescription>
        </DialogHeader>

        {file && Icon && kind && (
          <>
            <div className="flex items-center gap-3 rounded-xl border bg-secondary/40 p-3">
              <span
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-xl",
                  kind.tile
                )}
              >
                <Icon className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-brand-navy">
                  {file.originalName}
                </p>
                <p className="text-xs text-muted-foreground">
                  {kind.label} · {formatFileSize(file.size)}
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <Input
                readOnly
                value={url}
                aria-label="Share link"
                onFocus={(e) => e.currentTarget.select()}
                className="font-medium"
              />
              <Button onClick={handleCopy} className="shrink-0">
                {copied ? <Check /> : <Copy />}
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-white px-4 text-sm font-semibold text-brand-navy shadow-card transition-colors hover:border-brand-sky/60 hover:bg-accent"
              >
                <ExternalLink className="size-4" /> Preview page
              </a>
              {canNativeShare && (
                <Button
                  variant="outline"
                  onClick={() =>
                    navigator
                      .share({ title: file.originalName, url })
                      .catch(() => undefined)
                  }
                >
                  <Share2 /> Share via…
                </Button>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
