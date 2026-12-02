import { CalendarDays, Mail, User } from "lucide-react";

interface ProfileInformationProps {
  name: string;
  email: string;
  joinedDate: string;
}

const ProfileInformation = ({
  name,
  email,
  joinedDate,
}: ProfileInformationProps) => {
  const information = [
    { label: "Full name", value: name, icon: User },
    { label: "Email address", value: email, icon: Mail },
    { label: "Joined", value: joinedDate, icon: CalendarDays },
  ];

  return (
    <section aria-labelledby="info-title" className="space-y-3">
      <div>
        <h2 id="info-title" className="text-lg font-bold text-brand-navy">
          Personal information
        </h2>
        <p className="text-sm text-muted-foreground">
          Your email comes from your Google account.
        </p>
      </div>

      <dl className="divide-y rounded-2xl border bg-card shadow-card">
        {information.map(({ label, value, icon: Icon }) => (
          <div key={label} className="flex items-center gap-4 px-5 py-4">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
              <Icon className="size-4" />
            </span>
            <dt className="w-32 shrink-0 text-sm text-muted-foreground">{label}</dt>
            <dd className="min-w-0 break-words text-sm font-semibold text-brand-navy">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
};

export default ProfileInformation;
