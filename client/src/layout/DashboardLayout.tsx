import { useCallback, useEffect, useRef, useState } from "react";
import { Menu, Upload } from "lucide-react";
import { Link, Outlet } from "react-router-dom";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import UploadDialog from "@/components/upload/UploadDialog";
import Logo from "@/components/brand/Logo";
import { PacketTrail } from "@/components/brand/Packets";
import { useFiles } from "@/hooks/useFiles";
import type { DashboardOutletContext } from "./dashboardContext";

const DashboardLayout = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [uploadSession, setUploadSession] = useState(0);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);
  const uploadOpenRef = useRef(false);

  const { getAllFiles } = useFiles();

  useEffect(() => {
    uploadOpenRef.current = uploadOpen;
  }, [uploadOpen]);

  const openUpload = useCallback((files: File[] = []) => {
    setPendingFiles(files);
    setUploadSession((s) => s + 1);
    setUploadOpen(true);
  }, []);

  const handleUploaded = async (uniqueId: string) => {
    setRecentIds((cur) => [...cur, uniqueId]);
    setTimeout(
      () => setRecentIds((cur) => cur.filter((id) => id !== uniqueId)),
      6000
    );
    try {
      await getAllFiles();
    } catch {
      /* the list will refresh next time it loads */
    }
  };

  // Drop files anywhere in the dashboard to start an upload
  useEffect(() => {
    let depth = 0;
    const hasFiles = (e: DragEvent) =>
      Array.from(e.dataTransfer?.types ?? []).includes("Files");

    const enter = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      depth++;
      if (!uploadOpenRef.current) setDragging(true);
    };
    const leave = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      depth = Math.max(0, depth - 1);
      if (depth === 0) setDragging(false);
    };
    const over = (e: DragEvent) => {
      if (hasFiles(e)) e.preventDefault();
    };
    const drop = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      depth = 0;
      setDragging(false);
      if (uploadOpenRef.current) return;
      const files = Array.from(e.dataTransfer?.files ?? []);
      if (files.length) openUpload(files);
    };

    window.addEventListener("dragenter", enter);
    window.addEventListener("dragleave", leave);
    window.addEventListener("dragover", over);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("dragenter", enter);
      window.removeEventListener("dragleave", leave);
      window.removeEventListener("dragover", over);
      window.removeEventListener("drop", drop);
    };
  }, [openUpload]);

  const context: DashboardOutletContext = { openUpload, recentIds };

  return (
    <div className="min-h-dvh bg-background">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-68 border-r bg-sidebar lg:block">
        <DashboardSidebar onUpload={() => openUpload()} />
      </aside>

      {/* Mobile / tablet header */}
      <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b bg-white/85 px-3 backdrop-blur-lg lg:hidden">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Open navigation"
          onClick={() => setMenuOpen(true)}
        >
          <Menu />
        </Button>
        <Link to="/dashboard" aria-label="Packet Picnic home" className="mr-auto">
          <Logo className="h-8" />
        </Link>
        <Button size="sm" onClick={() => openUpload()}>
          <Upload /> Upload
        </Button>
      </header>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" showCloseButton={false} className="w-72 gap-0 p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SheetDescription className="sr-only">
            Move between your files, trash and profile.
          </SheetDescription>
          <DashboardSidebar
            onNavigate={() => setMenuOpen(false)}
            onUpload={() => openUpload()}
          />
        </SheetContent>
      </Sheet>

      <main className="min-h-[calc(100dvh-3.5rem)] lg:ml-68 lg:min-h-dvh">
        <Outlet context={context} />
      </main>

      <UploadDialog
        key={uploadSession}
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        initialFiles={pendingFiles}
        onUploaded={handleUploaded}
      />

      {/* Page-wide drop target */}
      {dragging && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center bg-brand-navy/45 p-6 backdrop-blur-[3px]"
        >
          <div className="flex animate-rise flex-col items-center rounded-3xl border-2 border-dashed border-brand-sky bg-white px-12 py-10 text-center shadow-pop">
            <PacketTrail animated className="mb-4" />
            <p className="text-lg font-bold text-brand-navy">Drop to upload</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Release your files to add them to Packet Picnic.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardLayout;
