import { ChevronsUpDown, FolderOpen, LogOut, Trash2, UserCircle, Upload } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Logo from "@/components/brand/Logo";
import { UserAvatar } from "@/components/brand/Packets";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

interface DashboardSidebarProps {
  onNavigate?: () => void;
  onUpload: () => void;
}

const NAV = [
  { to: "/dashboard", label: "My files", icon: FolderOpen, end: true },
  { to: "/dashboard/trash", label: "Trash", icon: Trash2, end: false },
  { to: "/dashboard/profile", label: "Profile", icon: UserCircle, end: false },
];

const DashboardSidebar = ({ onNavigate, onUpload }: DashboardSidebarProps) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex h-full flex-col gap-6 p-4">
      <Link
        to="/dashboard"
        onClick={onNavigate}
        className="rounded-lg px-2 pt-2 outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
      >
        <Logo className="h-14" />
      </Link>

      <Button
        size="lg"
        className="w-full"
        onClick={() => {
          onNavigate?.();
          onUpload();
        }}
      >
        <Upload /> Upload files
      </Button>

      <nav aria-label="Dashboard" className="flex-1 space-y-1">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/40",
                isActive
                  ? "bg-accent text-brand-navy before:absolute before:inset-y-2 before:-left-4 before:w-1 before:rounded-r-full before:bg-brand-sky"
                  : "text-muted-foreground hover:bg-secondary hover:text-brand-navy"
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={cn(
                    "size-[18px]",
                    isActive ? "text-brand-bright" : "text-muted-foreground group-hover:text-brand-navy"
                  )}
                />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {user && (
        <DropdownMenu>
          <DropdownMenuTrigger
            className="flex w-full items-center gap-3 rounded-xl border bg-white p-2.5 text-left shadow-card outline-none transition-colors hover:border-brand-sky/60 focus-visible:ring-3 focus-visible:ring-ring/40 data-popup-open:border-brand-sky/60"
          >
            <UserAvatar name={user.name} src={user.picture} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-brand-navy">
                {user.name}
              </span>
              <span className="block truncate text-xs text-muted-foreground">
                {user.email}
              </span>
            </span>
            <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />
          </DropdownMenuTrigger>

          <DropdownMenuContent side="top" align="start" className="w-60">
            <DropdownMenuItem
              onClick={() => {
                onNavigate?.();
                navigate("/dashboard/profile");
              }}
            >
              <UserCircle /> Profile
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={() => {
                logout();
                onNavigate?.();
              }}
            >
              <LogOut /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
};

export default DashboardSidebar;
