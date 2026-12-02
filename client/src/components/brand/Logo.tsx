import lockup from "@/assets/brand/logo.png";
import full from "@/assets/brand/logo-full.png";
import mark from "@/assets/brand/logo-mark.png";
import { cn } from "@/lib/utils";

/** Ratios of the supplied artwork, so height-only sizing never distorts it. */
const VARIANTS = {
  lockup: { src: lockup, width: 1363, height: 438 },
  full: { src: full, width: 1363, height: 544 },
  mark: { src: mark, width: 550, height: 438 },
} as const;

interface LogoProps {
  variant?: keyof typeof VARIANTS;
  className?: string;
}

/** The official Packet Picnic logo. Size it with a height class (e.g. h-9). */
export default function Logo({ variant = "lockup", className }: LogoProps) {
  const v = VARIANTS[variant];
  return (
    <img
      src={v.src}
      width={v.width}
      height={v.height}
      alt="Packet Picnic"
      draggable={false}
      className={cn("h-9 w-auto select-none", className)}
    />
  );
}
