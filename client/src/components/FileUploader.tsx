import { useEffect, useRef, useState } from "react";
import { isAxiosError } from "axios";
import {
  AlertCircle,
  Check,
  Copy,
  RotateCcw,
  UploadCloud,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { PacketProgress, PacketTrail } from "@/components/brand/Packets";
import { useFiles } from "@/hooks/useFiles";
import { cn } from "@/lib/utils";
import { copyText, formatFileSize, getFileKind, shareUrl } from "@/lib/files";
import { toast } from "sonner";

interface FileUploaderProps {
  /** Called once per file as soon as it has uploaded. */
  onUploadComplete?: (uniqueId: string) => void;
  /** Files handed over from a page-level drop. They start uploading right away. */
  initialFiles?: File[];
  /** Lets the parent block closing while uploads are running. */
  onBusyChange?: (busy: boolean) => void;
  onDone?: () => void;
}

type Item = {
  id: string;
  file: File;
  status: "queued" | "uploading" | "done" | "error";
  uniqueId?: string;
  error?: string;
};

const errorMessage = (err: unknown) => {
  if (isAxiosError(err)) {
    const msg = (err.response?.data as { message?: string } | undefined)
      ?.message;
    if (msg) return msg;
    if (err.code === "ERR_NETWORK") return "Network error. Check your connection.";
  }
  return err instanceof Error ? err.message : "Upload failed";
};

let counter = 0;
const makeItems = (files: File[]): Item[] =>
  files.map((file) => ({
    id: `${Date.now()}-${counter++}`,
    file,
    status: "queued",
  }));

export default function FileUploader({
  onUploadComplete,
  initialFiles,
  onBusyChange,
  onDone,
}: FileUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const started = useRef(new Set<string>());
  const [items, setItems] = useState<Item[]>(() =>
    initialFiles?.length ? makeItems(initialFiles) : []
  );
  const [activeId, setActiveId] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const { upload, progress } = useFiles();

  const patch = (id: string, change: Partial<Item>) =>
    setItems((cur) => cur.map((i) => (i.id === id ? { ...i, ...change } : i)));

  // One file at a time: the shared upload progress belongs to the active file.
  useEffect(() => {
    if (activeId) return;
    const next = items.find(
      (i) => i.status === "queued" && !started.current.has(i.id)
    );
    if (!next) return;

    started.current.add(next.id);
    setActiveId(next.id);
    patch(next.id, { status: "uploading" });

    upload(next.file)
      .then((res) => {
        patch(next.id, { status: "done", uniqueId: res.data.uniqueId });
        onUploadComplete?.(res.data.uniqueId);
      })
      .catch((err) => patch(next.id, { status: "error", error: errorMessage(err) }))
      .finally(() => setActiveId(null));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, activeId]);

  const busy = items.some(
    (i) => i.status === "queued" || i.status === "uploading"
  );
  useEffect(() => {
    onBusyChange?.(busy);
  }, [busy, onBusyChange]);

  const addFiles = (list: FileList | File[] | null) => {
    const files = Array.from(list ?? []);
    if (files.length) setItems((cur) => [...cur, ...makeItems(files)]);
  };

  const retry = (id: string) => {
    started.current.delete(id);
    patch(id, { status: "queued", error: undefined });
  };

  const copy = async (uniqueId: string) => {
    if (await copyText(shareUrl(uniqueId))) toast.success("Link copied");
    else toast.error("Couldn't copy the link");
  };

  const doneCount = items.filter((i) => i.status === "done").length;
  const failedCount = items.filter((i) => i.status === "error").length;

  return (
    <div className="space-y-5">
      <input
        ref={inputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => {
          addFiles(e.target.files);
          e.target.value = "";
        }}
      />

      {/* Drop zone */}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setDragOver(false);
          addFiles(e.dataTransfer.files);
        }}
        className={cn(
          "group flex w-full flex-col items-center rounded-2xl border-2 border-dashed px-6 text-center outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/40",
          items.length === 0 ? "py-12" : "py-6",
          dragOver
            ? "border-brand-bright bg-accent"
            : "border-input bg-secondary/40 hover:border-brand-sky hover:bg-accent/60"
        )}
      >
        <span className="relative mb-3 flex size-12 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-glow">
          <UploadCloud className="size-6" />
          <PacketTrail
            animated={dragOver}
            className="absolute bottom-1 right-full mr-3"
          />
        </span>
        <span className="text-sm font-bold text-brand-navy">
          {dragOver ? "Release to upload" : "Drag files here, or browse"}
        </span>
        <span className="mt-1 text-xs text-muted-foreground">
          Any file type. Each file gets its own share link.
        </span>
      </button>

      {/* Queue */}
      {items.length > 0 && (
        <ul className="max-h-72 space-y-2 overflow-y-auto pr-1">
          {items.map((item) => {
            const kind = getFileKind(item.file.type, item.file.name);
            const Icon = kind.icon;
            const active = item.status === "uploading";
            return (
              <li
                key={item.id}
                className="rounded-xl border bg-card p-3 shadow-card"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-xl",
                      kind.tile
                    )}
                  >
                    <Icon className="size-5" />
                  </span>

                  <div className="min-w-0 flex-1">
                    <p
                      className="truncate text-sm font-semibold text-brand-navy"
                      title={item.file.name}
                    >
                      {item.file.name}
                    </p>
                    <p
                      className={cn(
                        "text-xs",
                        item.status === "error"
                          ? "text-destructive"
                          : "text-muted-foreground"
                      )}
                    >
                      {formatFileSize(item.file.size)}
                      {item.status === "queued" && " · Waiting"}
                      {active && ` · Uploading ${progress}%`}
                      {item.status === "done" && " · Uploaded"}
                      {item.status === "error" && ` · ${item.error}`}
                    </p>
                  </div>

                  {item.status === "done" && item.uniqueId && (
                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="flex size-6 items-center justify-center rounded-full bg-brand-sky/20 text-brand-deep">
                        <Check className="size-3.5" strokeWidth={3} />
                      </span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => copy(item.uniqueId!)}
                      >
                        <Copy /> Copy link
                      </Button>
                    </div>
                  )}
                  {item.status === "error" && (
                    <div className="flex shrink-0 items-center gap-1.5">
                      <AlertCircle className="size-4 text-destructive" />
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => retry(item.id)}
                      >
                        <RotateCcw /> Retry
                      </Button>
                    </div>
                  )}
                </div>

                {active && (
                  <PacketProgress value={progress} className="mt-3" />
                )}
              </li>
            );
          })}
        </ul>
      )}

      {items.length > 0 && !busy && (
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            {doneCount > 0 &&
              `${doneCount} ${doneCount === 1 ? "file" : "files"} uploaded`}
            {failedCount > 0 && `${doneCount > 0 ? ", " : ""}${failedCount} failed`}
          </p>
          <Button onClick={onDone}>Done</Button>
        </div>
      )}
    </div>
  );
}
