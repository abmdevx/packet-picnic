import { cn } from "@/lib/utils";
import Logo from "./Logo";

/**
 * The "packets" are the small squares trailing the logo mark.
 * They are the visual language for progress, loading and empty states.
 */

interface PacketProgressProps {
  value: number;
  segments?: number;
  className?: string;
  label?: string;
}

export function PacketProgress({
  value,
  segments = 24,
  className,
  label = "Upload progress",
}: PacketProgressProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const filled = Math.round((clamped / 100) * segments);

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      className={cn("flex items-center gap-[3px]", className)}
    >
      {Array.from({ length: segments }, (_, i) => {
        const on = i < filled;
        const head = on && i === filled - 1 && clamped < 100;
        const t = Math.round((i / Math.max(1, segments - 1)) * 100);
        return (
          <span
            key={i}
            className={cn(
              "h-2 min-w-0 flex-1 rounded-[3px] bg-brand-sky/15 transition-colors duration-200",
              head && "animate-packet-head"
            )}
            style={
              on
                ? {
                    background: `color-mix(in oklab, #1649d8 ${t}%, #38bdf8)`,
                  }
                : undefined
            }
          />
        );
      })}
    </div>
  );
}

/** Four squares stepping up in size, like the trail in the logo. */
export function PacketTrail({
  className,
  animated = false,
}: {
  className?: string;
  animated?: boolean;
}) {
  const sizes = ["size-1.5", "size-2", "size-2.5", "size-3"];
  const shades = ["#38bdf8", "#0ea5e9", "#1d78e0", "#1649d8"];
  return (
    <div
      aria-hidden="true"
      className={cn("flex w-fit items-end gap-1.5", className)}
    >
      {sizes.map((s, i) => (
        <span
          key={s}
          className={cn(
            "rounded-[3px]",
            s,
            animated && "animate-packet-pulse"
          )}
          style={{
            background: shades[i],
            animationDelay: animated ? `${i * 160}ms` : undefined,
          }}
        />
      ))}
    </div>
  );
}

export function FullScreenLoader({ label = "Loading" }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-background"
    >
      <Logo variant="mark" className="h-16" />
      <PacketTrail animated />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function UserAvatar({
  name,
  src,
  className,
}: {
  name: string;
  src?: string | null;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-gradient text-sm font-bold text-white",
        className
      )}
    >
      {name.charAt(0).toUpperCase() || "?"}
      {src && (
        <img
          src={src}
          alt=""
          referrerPolicy="no-referrer"
          className="absolute inset-0 size-full object-cover"
          onError={(e) => (e.currentTarget.style.display = "none")}
        />
      )}
    </span>
  );
}
