import { useEffect, useMemo, useState } from "react";
import {
  CalendarPlus,
  Download,
  FolderOpen,
  HardDrive,
  RefreshCw,
  SearchX,
  Trash2,
  TriangleAlert,
  UploadCloud,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import FileList from "@/components/files/FileList";
import FileToolbar from "@/components/files/FileToolbar";
import FileDetailsSheet from "@/components/files/FileDetailsSheet";
import ShareDialog from "@/components/files/ShareDialog";
import SelectionBar from "@/components/files/SelectionBar";
import EmptyState, { FileListSkeleton } from "@/components/files/EmptyState";
import type { FileActions, FileItem } from "@/components/files/FileCard";

import { useFiles } from "@/hooks/useFiles";
import { useFileActions } from "@/hooks/useFileActions";
import { useFileBrowser } from "@/hooks/useFileBrowser";
import { useDashboard } from "@/layout/dashboardContext";
import { formatFileSize } from "@/lib/files";

const WEEK = 7 * 24 * 60 * 60 * 1000;

const DashboardPage = () => {
  const { openUpload, recentIds } = useDashboard();
  const { getAllFiles, updateTrashStatus, allFiles } = useFiles();
  const { copyLink, download } = useFileActions();

  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const [now] = useState(() => Date.now());
  const [hasLoaded, setHasLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [detail, setDetail] = useState<FileItem | null>(null);
  const [share, setShare] = useState<FileItem | null>(null);

  // Convert API files into the shape the file components use
  const files: FileItem[] = useMemo(
    () =>
      allFiles
        .filter((file) => !removedIds.includes(file.uniqueId))
        .map((file) => ({
          uniqueId: file.uniqueId,
          originalName: file.originalName,
          size: file.size,
          mimeType: file.mimeType,
          uploadedAt: file.createdAt,
          downloadCount: file.downloadCount,
          storageUrl: file.storageUrl,
          isNew: recentIds.includes(file.uniqueId),
        })),
    [allFiles, removedIds, recentIds]
  );

  const browser = useFileBrowser(files);

  const load = async () => {
    try {
      await getAllFiles();
      setLoadError(null);
      setRemovedIds([]);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : "Couldn't load your files"
      );
    } finally {
      setHasLoaded(true);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stats = useMemo(() => {
    return {
      count: files.length,
      size: files.reduce((t, f) => t + f.size, 0),
      downloads: files.reduce((t, f) => t + (f.downloadCount ?? 0), 0),
      week: files.filter(
        (f) => f.uploadedAt && now - new Date(f.uploadedAt).getTime() < WEEK
      ).length,
    };
  }, [files, now]);

  const moveToTrash = async (targets: FileItem[]) => {
    const ids = targets.map((f) => f.uniqueId);
    try {
      await updateTrashStatus(ids, true);
      setRemovedIds((cur) => [...cur, ...ids]);
      browser.clearSelection();
      setDetail(null);

      toast.success(
        targets.length === 1
          ? `${targets[0].originalName} moved to trash`
          : `${targets.length} files moved to trash`,
        {
          action: {
            label: "Undo",
            onClick: async () => {
              try {
                await updateTrashStatus(ids, false);
                await load();
              } catch {
                toast.error("Couldn't undo. Restore from Trash instead.");
              }
            },
          },
        }
      );
    } catch {
      toast.error(
        targets.length === 1
          ? `Couldn't move ${targets[0].originalName} to trash`
          : "Couldn't move the selected files to trash"
      );
    }
  };

  const actions: FileActions = {
    onOpen: setDetail,
    onShare: setShare,
    onCopy: copyLink,
    onDownload: download,
    onDelete: (f) => moveToTrash([f]),
  };

  const selectedFiles = files.filter((f) => browser.selected.has(f.uniqueId));
  const showSkeleton = !hasLoaded && files.length === 0;

  const statCells = [
    { label: "Files", value: stats.count.toLocaleString(), icon: FolderOpen },
    { label: "Stored", value: formatFileSize(stats.size), icon: HardDrive },
    { label: "Downloads", value: stats.downloads.toLocaleString(), icon: Download },
    { label: "This week", value: stats.week.toLocaleString(), icon: CalendarPlus },
  ];

  return (
    <section className="mx-auto w-full max-w-[1400px] space-y-6 p-4 sm:p-6 lg:p-8">
      <header>
        <h1 className="text-2xl font-extrabold text-brand-navy sm:text-3xl">
          My files
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Upload, organize and share. Drop files anywhere on this page to add
          them.
        </p>
      </header>

      {files.length > 0 && (
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-border shadow-card lg:grid-cols-4">
          {statCells.map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex items-center gap-3 bg-card p-4 sm:p-5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-brand-bright">
                <Icon className="size-5" />
              </span>
              <div className="min-w-0">
                <dt className="truncate text-xs font-medium text-muted-foreground">
                  {label}
                </dt>
                <dd className="text-xl font-extrabold tabular-nums text-brand-navy">
                  {value}
                </dd>
              </div>
            </div>
          ))}
        </dl>
      )}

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

        {showSkeleton ? (
          <FileListSkeleton />
        ) : loadError && files.length === 0 ? (
          <EmptyState
            icon={<TriangleAlert className="size-7 text-destructive" />}
            title="Couldn't load your files"
            description={`${loadError}. Check your connection and try again.`}
            action={
              <Button onClick={() => void load()}>
                <RefreshCw /> Try again
              </Button>
            }
          />
        ) : files.length === 0 ? (
          <EmptyState
            icon={<UploadCloud className="size-7" />}
            title="Upload your first file"
            description="Drop a file anywhere on this page, or pick one from your device. You'll get a link to share right away."
            action={
              <Button size="lg" onClick={() => openUpload()}>
                <UploadCloud /> Upload files
              </Button>
            }
          />
        ) : browser.filtered.length === 0 ? (
          <EmptyState
            icon={<SearchX className="size-7" />}
            title="No files match"
            description="Try a different name, or clear the filters to see everything."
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
          onClick={() => void moveToTrash(selectedFiles)}
        >
          <Trash2 /> Move to trash
        </Button>
      </SelectionBar>

      <FileDetailsSheet
        file={detail}
        onOpenChange={(open) => !open && setDetail(null)}
        actions={{
          ...actions,
          onShare: (f) => {
            setDetail(null);
            setShare(f);
          },
        }}
      />
      <ShareDialog file={share} onOpenChange={(open) => !open && setShare(null)} />
    </section>
  );
};

export default DashboardPage;
