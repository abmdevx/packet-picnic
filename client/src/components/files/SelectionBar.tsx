import type { ReactNode } from "react";
import { X } from "lucide-react";

interface SelectionBarProps {
  count: number;
  onClear: () => void;
  children: ReactNode;
}

/** Floating bulk-action bar that appears when files are selected. */
export default function SelectionBar({
  count,
  onClear,
  children,
}: SelectionBarProps) {
  if (count === 0) return null;
  return (
    <div className="pointer-events-none sticky bottom-4 z-30 flex justify-center px-4">
      <div
        role="region"
        aria-label="Bulk actions"
        className="pointer-events-auto flex animate-rise items-center gap-2 rounded-2xl bg-brand-navy px-3 py-2 text-white shadow-pop"
      >
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear selection"
          className="flex size-8 items-center justify-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white"
        >
          <X className="size-4" />
        </button>
        <span className="pr-1 text-sm font-semibold tabular-nums">
          {count} selected
        </span>
        <div className="flex items-center gap-1">{children}</div>
      </div>
    </div>
  );
}
