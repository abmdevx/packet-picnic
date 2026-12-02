import { useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import FileUploader from "@/components/FileUploader";

interface UploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialFiles: File[];
  onUploaded: (uniqueId: string) => void;
}

export default function UploadDialog({
  open,
  onOpenChange,
  initialFiles,
  onUploaded,
}: UploadDialogProps) {
  const [busy, setBusy] = useState(false);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        // Keep the dialog open while files are still travelling
        if (!next && busy) return;
        onOpenChange(next);
      }}
    >
      <DialogContent className="sm:max-w-xl" showCloseButton={!busy}>
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-brand-navy">
            Upload files
          </DialogTitle>
          <DialogDescription>
            Add one or more files. You'll get a share link for each.
          </DialogDescription>
        </DialogHeader>

        <FileUploader
          initialFiles={initialFiles}
          onUploadComplete={onUploaded}
          onBusyChange={setBusy}
          onDone={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
