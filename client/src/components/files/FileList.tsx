import FileRow, { ROW_GRID } from "@/components/files/FileRow";
import FileCard, {
  type FileActions,
  type FileItem,
} from "@/components/files/FileCard";
import Checkbox from "@/components/files/Checkbox";
import { cn } from "@/lib/utils";

interface FileListProps {
  files: FileItem[];
  view: "list" | "grid";
  actions: FileActions;
  selected: Set<string>;
  onToggle: (id: string) => void;
  onToggleAll: () => void;
}

const FileList = ({
  files,
  view,
  actions,
  selected,
  onToggle,
  onToggleAll,
}: FileListProps) => {
  const selectedCount = files.filter((f) => selected.has(f.uniqueId)).length;
  const all = files.length > 0 && selectedCount === files.length;

  if (view === "grid") {
    return (
      <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-3 2xl:grid-cols-4">
        {files.map((file) => (
          <FileCard
            key={file.uniqueId}
            file={file}
            actions={actions}
            selected={selected.has(file.uniqueId)}
            onSelect={() => onToggle(file.uniqueId)}
          />
        ))}
      </div>
    );
  }

  return (
    <div>
      <div
        className={cn(
          ROW_GRID,
          "border-b bg-secondary/50 px-4 py-2 text-xs font-semibold text-muted-foreground sm:px-5"
        )}
      >
        <Checkbox
          checked={all}
          indeterminate={!all && selectedCount > 0}
          onChange={onToggleAll}
          label="Select all files"
        />
        <span>Name</span>
        <span className="hidden text-right sm:block">Size</span>
        <span className="hidden text-right lg:block">Uploaded</span>
        <span className="hidden text-right lg:block">Downloads</span>
        <span className="w-9 sm:w-28" />
      </div>

      {files.map((file) => (
        <FileRow
          key={file.uniqueId}
          file={file}
          actions={actions}
          selected={selected.has(file.uniqueId)}
          onSelect={() => onToggle(file.uniqueId)}
        />
      ))}
    </div>
  );
};

export default FileList;
