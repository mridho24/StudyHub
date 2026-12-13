"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Flame } from "lucide-react";

import { Logo } from "@/components/logo";
import { UserAvatar } from "@/components/user-avatar";
import { Progress } from "@/components/ui/progress";
import {
  adminNav,
  bottomNav,
  mainNav,
  personalNav,
  type NavItem,
} from "@/lib/navigation";
import { levelProgress } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ProfileRow } from "@/types/database";

export type ShellProfile = Pick<
  ProfileRow,
  | "id"
  | "username"
  | "full_name"
  | "avatar_url"
  | "role"
  | "level"
  | "xp"
  | "streak_days"
>;

function isActive(pathname: string, item: NavItem) {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function NavGroup({
  label,
  items,
  pathname,
  onNavigate,
}: {
  label?: string;
  items: NavItem[];
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <div className="space-y-1">
      {label ? (
        <p className="px-3 pb-1 pt-4 text-[0.68rem] font-semibold uppercase tracking-widest text-muted-foreground/70">
          {label}
        </p>
      ) : null}
      {items.map((item) => {
        const active = isActive(pathname, item);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-primary/12 text-primary"
                : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
            )}
          >
            <item.icon
              className={cn(
                "size-4.5 transition-transform group-hover:scale-105",
                active ? "text-primary" : "text-muted-foreground/80",
              )}
              strokeWidth={2.1}
            />
            {item.label}
          </Link>
        );
      })}
    </div>
  );
}

export function SidebarContent({
  profile,
  onNavigate,
}: {
  profile: ShellProfile;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const { progress, nextLevelXp } = levelProgress(profile.xp);

  return (
    <div className="flex h-full flex-col gap-2 overflow-y-auto p-4">
      <div className="flex items-center justify-between px-1 py-1">
        <Logo href="/dashboard" />
      </div>

      <nav className="flex-1">
        <NavGroup items={mainNav} pathname={pathname} onNavigate={onNavigate} />
        <NavGroup
          label="Ruang pribadi"
          items={personalNav}
          pathname={pathname}
          onNavigate={onNavigate}
        />
        {profile.role === "admin" ? (
          <NavGroup
            label="Pengelola"
            items={[adminNav]}
            pathname={pathname}
            onNavigate={onNavigate}
          />
        ) : null}
        <NavGroup
          label="Lainnya"
          items={bottomNav}
          pathname={pathname}
          onNavigate={onNavigate}
        />
      </nav>

      <div className="mt-2 space-y-3 rounded-2xl border bg-card p-3.5 shadow-soft">
        <div className="flex items-center gap-3">
          <UserAvatar
            name={profile.full_name}
            src={profile.avatar_url}
            size="lg"
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{profile.full_name}</p>
            <p className="truncate text-xs text-muted-foreground">
              @{profile.username}
            </p>
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium">Level {profile.level}</span>
            <span className="text-muted-foreground">
              {profile.xp} / {nextLevelXp} XP
            </span>
          </div>
          <Progress value={progress} className="h-1.5" />
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Flame className="size-3.5 text-orange-500" />
          {profile.streak_days} hari beruntun
        </div>
      </div>
    </div>
  );
}
