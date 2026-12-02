import { Download, Files, HardDrive } from "lucide-react";

interface ProfileStatsProps {
  totalFiles: number;
  totalSize: string;
  totalDownloads: number;
}

const ProfileStats = ({
  totalFiles,
  totalSize,
  totalDownloads,
}: ProfileStatsProps) => {
  const stats = [
    { label: "Files", value: totalFiles.toLocaleString(), icon: Files, hint: "In your account" },
    { label: "Stored", value: totalSize, icon: HardDrive, hint: "Across all files" },
    { label: "Downloads", value: totalDownloads.toLocaleString(), icon: Download, hint: "Of your shared files" },
  ];

  return (
    <section aria-labelledby="overview-title" className="space-y-3">
      <h2 id="overview-title" className="text-lg font-bold text-brand-navy">
        Activity
      </h2>

      <dl className="grid gap-px overflow-hidden rounded-2xl border bg-border shadow-card sm:grid-cols-3">
        {stats.map(({ label, value, icon: Icon, hint }) => (
          <div key={label} className="flex items-center gap-4 bg-card p-5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-brand-bright">
              <Icon className="size-5" />
            </span>
            <div>
              <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
              <dd className="text-2xl font-extrabold tabular-nums text-brand-navy">
                {value}
              </dd>
              <p className="text-xs text-muted-foreground">{hint}</p>
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
};

export default ProfileStats;
