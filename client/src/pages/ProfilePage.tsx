import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import ProfileHeader from "@/components/profile/ProfileHeader";
import ProfileStats from "@/components/profile/ProfileStats";
import ProfileInformation from "@/components/profile/ProfileInformation";
import ProfileSettings from "@/components/profile/ProfileSettings";
import { useAuth } from "@/hooks/useAuth";
import { useFiles } from "@/hooks/useFiles";
import { formatFileSize } from "@/lib/files";

const ProfilePage = () => {
  const { user: authUser, updateProfile, logout, deleteAccount } = useAuth();
  const { allFiles, getAllFiles } = useFiles();
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    void getAllFiles().catch(() => {
      toast.error("Unable to load your file statistics");
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!authUser) return null;

  const joinedDate = new Date(authUser.createdAt).toLocaleDateString(
    undefined,
    { month: "long", year: "numeric" }
  );

  const totalDownloads = allFiles.reduce((t, f) => t + f.downloadCount, 0);
  const totalSize = allFiles.reduce((t, f) => t + f.size, 0);

  const openEdit = () => {
    setName(authUser.name);
    setIsEditing(true);
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    try {
      await updateProfile({ name: name.trim() });
      setIsEditing(false);
      toast.success("Profile updated");
    } catch {
      toast.error("Unable to update your profile");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteAccount();
      navigate("/", { replace: true });
    } catch {
      toast.error("Couldn't delete your account. Try again.");
      setDeleting(false);
    }
  };

  return (
    <section className="mx-auto w-full max-w-4xl space-y-8 p-4 sm:p-6 lg:p-8">
      <header>
        <h1 className="text-2xl font-extrabold text-brand-navy sm:text-3xl">
          Profile
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your account details and file activity.
        </p>
      </header>

      <ProfileHeader
        name={authUser.name}
        email={authUser.email}
        avatar={authUser.picture ?? undefined}
        joinedDate={joinedDate}
        onEdit={openEdit}
      />

      <ProfileStats
        totalFiles={allFiles.length}
        totalSize={formatFileSize(totalSize)}
        totalDownloads={totalDownloads}
      />

      <ProfileInformation
        name={authUser.name}
        email={authUser.email}
        joinedDate={joinedDate}
      />

      <ProfileSettings
        onSignOut={logout}
        onDeleteAccount={() => setConfirmDelete(true)}
      />

      {/* Edit profile */}
      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-brand-navy">
              Edit profile
            </DialogTitle>
            <DialogDescription>Update how your name appears.</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-semibold text-brand-navy">
                Full name
              </label>
              <Input
                id="name"
                name="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving || !name.trim()}>
                <Save /> {saving ? "Saving" : "Save changes"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete account */}
      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete your account?</AlertDialogTitle>
            <AlertDialogDescription>
              Your account and data will be permanently removed. This can't be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {deleting ? "Deleting" : "Delete account"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
};

export default ProfilePage;
