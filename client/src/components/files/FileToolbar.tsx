import { ChevronDown, LayoutGrid, List, Search, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { FILE_GROUPS } from "@/lib/files";
import type { FilterKey, SortKey, ViewMode } from "@/hooks/useFileBrowser";

interface FileToolbarProps {
  search: string;
  onSearchChange: (v: string) => void;
  sort: SortKey;
  onSortChange: (v: SortKey) => void;
  view: ViewMode;
  onViewChange: (v: ViewMode) => void;
  filter: FilterKey;
  onFilterChange: (v: FilterKey) => void;
  counts: Record<FilterKey, number>;
}

const FileToolbar = ({
  search,
  onSearchChange,
  sort,
  onSortChange,
  view,
  onViewChange,
  filter,
  onFilterChange,
  counts,
}: FileToolbarProps) => {
  return (
    <div className="space-y-3 border-b p-4 sm:px-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by file name"
            aria-label="Search files"
            className="pl-9 pr-9"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-brand-navy"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 sm:ml-auto">
          <div className="relative">
            <select
              value={sort}
              onChange={(e) => onSortChange(e.target.value as SortKey)}
              aria-label="Sort files"
              className="h-10 appearance-none rounded-lg border border-input bg-white pl-3 pr-9 text-sm font-medium text-brand-navy outline-none focus-visible:border-brand-sky focus-visible:ring-3 focus-visible:ring-ring/30"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="name">Name A–Z</option>
              <option value="size">Largest first</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          </div>

          <div
            role="group"
            aria-label="View"
            className="flex h-10 items-center rounded-lg border border-input bg-white p-1"
          >
            {(
              [
                ["list", List, "List view"],
                ["grid", LayoutGrid, "Grid view"],
              ] as const
            ).map(([value, Icon, label]) => (
              <button
                key={value}
                type="button"
                aria-label={label}
                aria-pressed={view === value}
                title={label}
                onClick={() => onViewChange(value)}
                className={cn(
                  "flex size-8 items-center justify-center rounded-md transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                  view === value
                    ? "bg-accent text-brand-deep"
                    : "text-muted-foreground hover:text-brand-navy"
                )}
              >
                <Icon className="size-4" />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div
        role="group"
        aria-label="Filter by type"
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-0.5 sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {FILE_GROUPS.filter((g) => g.value === "all" || counts[g.value] > 0).map(
          (g) => {
            const active = filter === g.value;
            return (
              <button
                key={g.value}
                type="button"
                aria-pressed={active}
                onClick={() => onFilterChange(g.value)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                  active
                    ? "border-brand-sky bg-accent text-brand-deep"
                    : "border-border bg-white text-muted-foreground hover:border-brand-sky/50 hover:text-brand-navy"
                )}
              >
                {g.label}
                <span className="tabular-nums opacity-70">{counts[g.value]}</span>
              </button>
            );
          }
        )}
      </div>
    </div>
  );
};

export default FileToolbar;
