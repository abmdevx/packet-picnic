import { Pencil } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PacketTrail, UserAvatar } from "@/components/brand/Packets";

interface ProfileHeaderProps {
  name: string;
  email: string;
  avatar?: string;
  joinedDate: string;
  onEdit: () => void;
}

const ProfileHeader = ({
  name,
  email,
  avatar,
  joinedDate,
  onEdit,
}: ProfileHeaderProps) => {
  return (
    <section className="overflow-hidden rounded-2xl border bg-card shadow-card">
      <div className="relative h-24 bg-brand-navy-gradient sm:h-28">
        <PacketTrail className="absolute right-6 top-6 scale-125 opacity-80" />
      </div>

      <div className="flex flex-col gap-5 px-5 pb-5 sm:flex-row sm:items-end sm:justify-between sm:px-8 sm:pb-7">
        <div className="-mt-10 flex flex-col gap-4 sm:-mt-12 sm:flex-row sm:items-end">
          <UserAvatar
            name={name}
            src={avatar}
            className="size-20 border-4 border-white text-3xl shadow-card sm:size-24"
          />
          <div className="min-w-0 pb-1">
            <h2 className="truncate text-2xl font-extrabold text-brand-navy">
              {name}
            </h2>
            <p className="truncate text-sm text-muted-foreground">{email}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Member since {joinedDate}
            </p>
          </div>
        </div>

        <Button onClick={onEdit}>
          <Pencil /> Edit profile
        </Button>
      </div>
    </section>
  );
};

export default ProfileHeader;
