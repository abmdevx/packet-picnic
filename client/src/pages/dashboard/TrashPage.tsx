import { useEffect, useMemo, useState } from "react";
import {
  RefreshCw,
  RotateCcw,
  SearchX,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import FileList from "@/components/files/FileList";
import FileToolbar from "@/components/files/FileToolbar";
import FileDetailsSheet from "@/components/files/FileDetailsSheet";
import SelectionBar from "@/components/files/SelectionBar";
import EmptyState, { FileListSkeleton } from "@/components/files/EmptyState";
import type { FileActions, FileItem } from "@/components/files/FileCard";
import { useFiles } from "@/hooks/useFiles";
import { useFileBrowser } from "@/hooks/useFileBrowser";

const TrashPage = () => {
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [detail, setDetail] = useState<FileItem | null>(null);
  const [confirm, setConfirm] = useState<FileItem[] | null>(null);

  const { getTrashFiles, updateTrashStatus, permanentlyDeleteFiles, trashFiles } =
    useFiles();
  const files: FileItem[] = useMemo(
    () =>
      trashFiles
        .filter((file) => !removedIds.includes(file.uniqueId))
        .map((file) => ({
          uniqueId: file.uniqueId,
          originalName: file.originalName,
          size: file.size,
          mimeType: file.mimeType,
          uploadedAt: file.createdAt,
          downloadCount: file.downloadCount,
          storageUrl: file.storageUrl,
        })),
    [trashFiles, removedIds]
  );

  const browser = useFileBrowser(files);

  const load = async () => {
    try {
      await getTrashFiles();
      setLoadError(null);
      setRemovedIds([]);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : "Couldn't load your trash"
      );
    } finally {
      setHasLoaded(true);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const removeLocal = (ids: string[]) => {
    setRemovedIds((cur) => [...cur, ...ids]);
    browser.clearSelection();
    setDetail(null);
  };

  const restore = async (targets: FileItem[]) => {
    const ids = targets.map((f) => f.uniqueId);
    try {
      await updateTrashStatus(ids, false);
      removeLocal(ids);
      toast.success(
        targets.length === 1
          ? `${targets[0].originalName} restored`
          : `${targets.length} files restored`
      );
    } catch {
      toast.error(
        targets.length === 1
          ? `Couldn't restore ${targets[0].originalName}`
          : "Couldn't restore the selected files"
      );
    }
  };

  const deleteForever = async () => {
    if (!confirm) return;
    const targets = confirm;
    const ids = targets.map((f) => f.uniqueId);
    try {
      await permanentlyDeleteFiles(ids);
      removeLocal(ids);
      toast.success(
        targets.length === 1
          ? `${targets[0].originalName} deleted permanently`
          : `${targets.length} files deleted permanently`
      );
      setConfirm(null);
    } catch {
      toast.error("Couldn't delete the files. Try again.");
    }
  };

  const actions: FileActions = {
    onOpen: setDetail,
    onRestore: (f) => restore([f]),
    onPermanentDelete: (f) => setConfirm([f]),
  };

  const selectedFiles = files.filter((f) => browser.selected.has(f.uniqueId));

  return (
    <section className="mx-auto w-full max-w-[1400px] space-y-6 p-4 sm:p-6 lg:p-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-navy sm:text-3xl">
            Trash
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Restore files to bring them back, or delete them permanently.
          </p>
        </div>
        {files.length > 0 && (
          <Button variant="outline" onClick={() => setConfirm(files)}>
            <Trash2 className="text-destructive" /> Empty trash
          </Button>
        )}
      </header>

      <div className="overflow-hidden rounded-2xl border bg-card shadow-card">
        {files.length > 0 && (
          <FileToolbar
            search={browser.search}
            onSearchChange={browser.setSearch}
            sort={browser.sort}
            onSortChange={browser.setSort}
            view={browser.view}
            onViewChange={browser.setView}
            filter={browser.filter}
            onFilterChange={browser.setFilter}
            counts={browser.counts}
          />
        )}

        {!hasLoaded && files.length === 0 ? (
          <FileListSkeleton />
        ) : loadError && files.length === 0 ? (
          <EmptyState
            icon={<TriangleAlert className="size-7 text-destructive" />}
            title="Couldn't load your trash"
            description={`${loadError}. Check your connection and try again.`}
            action={
              <Button onClick={() => void load()}>
                <RefreshCw /> Try again
              </Button>
            }
          />
        ) : files.length === 0 ? (
          <EmptyState
            icon={<Trash2 className="size-7" />}
            title="Trash is empty"
            description="Files you move to trash will appear here."
          />
        ) : browser.filtered.length === 0 ? (
          <EmptyState
            icon={<SearchX className="size-7" />}
            title="No files match"
            description="Try a different name, or clear the filters."
            action={
              <Button variant="outline" onClick={browser.clearFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <FileList
            files={browser.filtered}
            view={browser.view}
            actions={actions}
            selected={browser.selected}
            onToggle={browser.toggle}
            onToggleAll={browser.toggleAll}
          />
        )}
      </div>

      <SelectionBar
        count={browser.selectedIds.length}
        onClear={browser.clearSelection}
      >
        <Button
          size="sm"
          variant="ghost"
          className="text-white hover:bg-white/10 hover:text-white"
          onClick={() => void restore(selectedFiles)}
        >
          <RotateCcw /> Restore
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="text-red-300 hover:bg-white/10 hover:text-red-200"
          onClick={() => setConfirm(selectedFiles)}
        >
          <Trash2 /> Delete permanently
        </Button>
      </SelectionBar>

      <FileDetailsSheet
        file={detail}
        onOpenChange={(open) => !open && setDetail(null)}
        actions={actions}
      />

      <AlertDialog
        open={!!confirm}
        onOpenChange={(open) => {
          if (!open) setConfirm(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirm && confirm.length > 1
                ? `Delete ${confirm.length} files permanently?`
                : "Delete this file permanently?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirm && confirm.length === 1 && (
                <span className="font-semibold text-foreground">
                  {confirm[0].originalName}{" "}
                </span>
              )}
              {confirm && confirm.length > 1
                ? "These files will be removed from your account and from storage. "
                : "will be removed from your account and from storage. "}
              This can't be undone, and any share links will stop working.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={deleteForever}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              Delete permanently
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
};

export default TrashPage;
