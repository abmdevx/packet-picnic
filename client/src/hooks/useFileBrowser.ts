import { useCallback, useMemo, useState } from "react";
import type { FileItem } from "@/components/files/FileCard";
import { getFileKind, type FileGroup } from "@/lib/files";

export type SortKey = "newest" | "oldest" | "name" | "size";
export type ViewMode = "list" | "grid";
export type FilterKey = "all" | FileGroup;

const VIEW_KEY = "pp-view";

const readView = (): ViewMode => {
  try {
    return localStorage.getItem(VIEW_KEY) === "grid" ? "grid" : "list";
  } catch {
    return "list";
  }
};

/** Search, filter, sort, view mode and multi-select for a list of files. */
export function useFileBrowser(files: FileItem[]) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortKey>("newest");
  const [filter, setFilter] = useState<FilterKey>("all");
  const [view, setViewState] = useState<ViewMode>(readView);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const setView = useCallback((v: ViewMode) => {
    setViewState(v);
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {
      /* preference just won't persist */
    }
  }, []);

  const counts = useMemo(() => {
    const c: Record<FilterKey, number> = {
      all: files.length,
      image: 0,
      document: 0,
      media: 0,
      archive: 0,
      other: 0,
    };
    files.forEach((f) => {
      c[getFileKind(f.mimeType, f.originalName).group]++;
    });
    return c;
  }, [files]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const result = files.filter(
      (f) =>
        (!q || f.originalName.toLowerCase().includes(q)) &&
        (filter === "all" ||
          getFileKind(f.mimeType, f.originalName).group === filter)
    );
    const time = (f: FileItem) => new Date(f.uploadedAt ?? 0).getTime();
    return [...result].sort((a, b) => {
      switch (sort) {
        case "oldest":
          return time(a) - time(b);
        case "name":
          return a.originalName.localeCompare(b.originalName);
        case "size":
          return b.size - a.size;
        default:
          return time(b) - time(a);
      }
    });
  }, [files, search, sort, filter]);

  // Only keep selections that still exist
  const selectedIds = useMemo(
    () => files.filter((f) => selected.has(f.uniqueId)).map((f) => f.uniqueId),
    [files, selected]
  );

  const toggle = useCallback((id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleAll = useCallback(() => {
    setSelected((prev) => {
      const ids = filtered.map((f) => f.uniqueId);
      const all = ids.length > 0 && ids.every((id) => prev.has(id));
      return all ? new Set() : new Set(ids);
    });
  }, [filtered]);

  const clearSelection = useCallback(() => setSelected(new Set()), []);

  const clearFilters = useCallback(() => {
    setSearch("");
    setFilter("all");
  }, []);

  return {
    search,
    setSearch,
    sort,
    setSort,
    filter,
    setFilter,
    view,
    setView,
    counts,
    filtered,
    selected,
    selectedIds,
    toggle,
    toggleAll,
    clearSelection,
    clearFilters,
    hasActiveFilters: search.trim() !== "" || filter !== "all",
  };
}
