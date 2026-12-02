import type { ReactNode } from "react";
import { PacketTrail } from "@/components/brand/Packets";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export default function EmptyState({
  title,
  description,
  icon,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex min-h-80 flex-col items-center justify-center px-6 py-12 text-center",
        className
      )}
    >
      <div className="relative mb-5 flex size-16 items-center justify-center rounded-2xl bg-accent text-brand-deep">
        {icon}
        <PacketTrail className="absolute bottom-1 right-full mr-3" />
      </div>
      <h3 className="text-base font-bold text-brand-navy">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm leading-6 text-muted-foreground">
        {description}
      </p>
      {action && <div className="mt-5 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  );
}

export function FileListSkeleton() {
  return (
    <div aria-hidden="true" className="divide-y">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="flex items-center gap-3 px-5 py-3">
          <div className="size-5 rounded-md bg-secondary" />
          <div className="size-10 animate-pulse rounded-xl bg-secondary" />
          <div className="flex-1 space-y-2">
            <div className="h-3.5 w-1/3 animate-pulse rounded bg-secondary" />
            <div className="h-3 w-1/5 animate-pulse rounded bg-secondary/70" />
          </div>
          <div className="hidden h-3.5 w-16 animate-pulse rounded bg-secondary sm:block" />
        </div>
      ))}
    </div>
  );
}
