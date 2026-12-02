import { useState } from "react";
import { cn } from "@/lib/utils";
import { getFileKind } from "@/lib/files";

interface FileThumbProps {
  name: string;
  mimeType: string;
  url?: string;
  className?: string;
  iconClassName?: string;
}

/** Image thumbnail when possible, otherwise a tinted icon tile by file type. */
export default function FileThumb({
  name,
  mimeType,
  url,
  className,
  iconClassName,
}: FileThumbProps) {
  const [failed, setFailed] = useState(false);
  const kind = getFileKind(mimeType, name);
  const Icon = kind.icon;

  if (kind.group === "image" && url && !failed) {
    return (
      <img
        src={url}
        alt={name}
        loading="lazy"
        onError={() => setFailed(true)}
        className={cn("object-cover", className)}
      />
    );
  }

  return (
    <div
      className={cn(
        "flex items-center justify-center",
        kind.tile,
        className
      )}
    >
      <Icon className={cn("size-8", iconClassName)} strokeWidth={1.75} />
    </div>
  );
}
