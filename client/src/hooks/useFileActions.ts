import { toast } from "sonner";
import { copyText, shareUrl } from "@/lib/files";
import { useFiles } from "@/hooks/useFiles";

/** Shared copy-link / download behaviour with consistent user feedback. */
export function useFileActions() {
  const { downloadFile } = useFiles();

  const copyLink = async (file: { uniqueId: string }) => {
    const ok = await copyText(shareUrl(file.uniqueId));
    if (ok) toast.success("Link copied");
    else toast.error("Couldn't copy the link. Select it and copy manually.");
  };

  const download = async (file: { uniqueId: string; originalName: string }) => {
    const id = toast.loading(`Preparing ${file.originalName}`);
    try {
      await downloadFile(file.uniqueId);
      toast.success("Download started", { id });
    } catch {
      toast.error("Download failed. Try again in a moment.", { id });
    }
  };

  return { copyLink, download };
}
