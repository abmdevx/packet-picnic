import { ChevronRight, LogOut, Trash2 } from "lucide-react";

interface ProfileSettingsProps {
  onSignOut: () => void;
  onDeleteAccount: () => void;
}

const ProfileSettings = ({
  onSignOut,
  onDeleteAccount,
}: ProfileSettingsProps) => {
  return (
    <section aria-labelledby="account-title" className="space-y-3">
      <div>
        <h2 id="account-title" className="text-lg font-bold text-brand-navy">
          Account
        </h2>
        <p className="text-sm text-muted-foreground">
          Sign out on this device or remove your account.
        </p>
      </div>

      <div className="divide-y overflow-hidden rounded-2xl border bg-card shadow-card">
        <button
          type="button"
          onClick={onSignOut}
          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left outline-none transition-colors hover:bg-accent/50 focus-visible:bg-accent/50"
        >
          <span className="flex items-center gap-3">
            <LogOut className="size-4 text-muted-foreground" />
            <span className="text-sm font-semibold text-brand-navy">Sign out</span>
          </span>
          <ChevronRight className="size-4 text-muted-foreground" />
        </button>

        <button
          type="button"
          onClick={onDeleteAccount}
          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left outline-none transition-colors hover:bg-destructive/5 focus-visible:bg-destructive/5"
        >
          <span className="flex items-center gap-3">
            <Trash2 className="size-4 text-destructive" />
            <span>
              <span className="block text-sm font-semibold text-destructive">
                Delete account
              </span>
              <span className="block text-xs text-muted-foreground">
                Permanently remove your account and data.
              </span>
            </span>
          </span>
          <ChevronRight className="size-4 text-muted-foreground" />
        </button>
      </div>
    </section>
  );
};

export default ProfileSettings;
