import { useEffect, useState } from "react";
import { Check, Copy, Download, FileQuestion, Loader2 } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import Logo from "@/components/brand/Logo";
import { PacketTrail } from "@/components/brand/Packets";
import { useFiles } from "@/hooks/useFiles";
import { cn } from "@/lib/utils";
import {
  copyText,
  formatDate,
  formatFileSize,
  getFileKind,
} from "@/lib/files";

const Shell = ({ children }: { children: React.ReactNode }) => (
  <main className="pp-dots relative flex min-h-dvh flex-col items-center bg-background px-4 pb-10 pt-10 sm:pt-16">
    <Link to="/" aria-label="Packet Picnic home" className="mb-8">
      <Logo className="h-12 sm:h-14" />
    </Link>
    <div className="w-full max-w-md">{children}</div>
    <footer className="mt-10 text-center text-xs text-muted-foreground">
      Shared with Packet Picnic ·{" "}
      <Link to="/login" className="font-semibold text-brand-deep hover:underline">
        Share your own files
      </Link>
    </footer>
  </main>
);

const SharedFilesPage = () => {
  const { uniqueId } = useParams();
  const { file, getFile, downloadFile } = useFiles();
  const [failed, setFailed] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!uniqueId) return;
    getFile(uniqueId)
      .then(() => setFailed(false))
      .catch(() => setFailed(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uniqueId]);

  const handleCopyLink = async () => {
    if (await copyText(window.location.href)) {
      setCopied(true);
      toast.success("Link copied");
      setTimeout(() => setCopied(false), 2000);
    } else {
      toast.error("Couldn't copy the link");
    }
  };

  const handleDownload = async () => {
    if (!uniqueId) return;
    setDownloading(true);
    try {
      await downloadFile(uniqueId);
      toast.success("Download started");
    } catch {
      toast.error("Download failed. Try again in a moment.");
    } finally {
      setDownloading(false);
    }
  };

  // Avoid flashing a previously loaded file while the new one is fetched
  const current = file && file.uniqueId === uniqueId ? file : null;

  if (failed) {
    return (
      <Shell>
        <div className="rounded-2xl border bg-card p-8 text-center shadow-pop">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-secondary text-muted-foreground">
            <FileQuestion className="size-7" />
          </div>
          <h1 className="text-lg font-bold text-brand-navy">
            This file isn't available
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            The link may be wrong, or the owner may have removed the file. Ask
            the sender for a new link.
          </p>
          <Link to="/" className="mt-6 inline-block">
            <Button variant="outline">Go to Packet Picnic</Button>
          </Link>
        </div>
      </Shell>
    );
  }

  if (!current) {
    return (
      <Shell>
        <div
          role="status"
          className="rounded-2xl border bg-card p-6 shadow-pop"
        >
          <div className="flex items-center gap-4">
            <div className="size-14 animate-pulse rounded-2xl bg-secondary" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-2/3 animate-pulse rounded bg-secondary" />
              <div className="h-3 w-1/3 animate-pulse rounded bg-secondary" />
            </div>
          </div>
          <div className="mt-6 flex items-center justify-center gap-3 text-sm text-muted-foreground">
            <PacketTrail animated /> Loading file
          </div>
        </div>
      </Shell>
    );
  }

  const kind = getFileKind(current.mimeType, current.originalName);
  const Icon = kind.icon;

  return (
    <Shell>
      <div className="overflow-hidden rounded-2xl border bg-card shadow-pop">
        <div className="flex items-center gap-4 p-6">
          <span
            className={cn(
              "flex size-14 shrink-0 items-center justify-center rounded-2xl",
              kind.tile
            )}
          >
            <Icon className="size-7" strokeWidth={1.75} />
          </span>
          <div className="min-w-0">
            <h1
              className="break-words text-lg font-bold leading-snug text-brand-navy"
              title={current.originalName}
            >
              {current.originalName}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {kind.label} · {formatFileSize(current.size)}
              {current.createdAt && ` · ${formatDate(current.createdAt)}`}
            </p>
          </div>
        </div>

        <div className="flex gap-2 border-t bg-secondary/40 p-4">
          <Button
            size="lg"
            className="flex-1"
            onClick={handleDownload}
            disabled={downloading}
          >
            {downloading ? <Loader2 className="animate-spin" /> : <Download />}
            {downloading ? "Preparing download" : "Download"}
          </Button>
          <Button
            size="lg"
            variant="outline"
            onClick={handleCopyLink}
            aria-label="Copy link"
          >
            {copied ? <Check /> : <Copy />}
            <span className="hidden sm:inline">{copied ? "Copied" : "Copy link"}</span>
          </Button>
        </div>
      </div>
    </Shell>
  );
};

export default SharedFilesPage;
