"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  Flame,
  LogOut,
  Menu,
  Search,
  Settings,
  TrendingUp,
  UserRound,
} from "lucide-react";

import {
  SidebarContent,
  type ShellProfile,
} from "@/components/app-shell/sidebar-content";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserAvatar } from "@/components/user-avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { signOutAction } from "@/lib/actions/auth";

export function Topbar({
  profile,
  unreadCount,
}: {
  profile: ShellProfile;
  unreadCount: number;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  return (
    <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-2 px-4 sm:gap-3 sm:px-6 lg:px-8">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                aria-label="Buka menu"
              >
                <Menu className="size-5" />
              </Button>
            }
          />
          <SheetContent side="left" className="w-72 p-0">
            <SheetTitle className="sr-only">Menu navigasi</SheetTitle>
            <SheetDescription className="sr-only">
              Navigasi utama StudyHub
            </SheetDescription>
            <SidebarContent
              profile={profile}
              onNavigate={() => setOpen(false)}
            />
          </SheetContent>
        </Sheet>

        <form
          role="search"
          className="relative hidden max-w-sm flex-1 sm:block"
          onSubmit={(event) => {
            event.preventDefault();
            router.push(
              query.trim()
                ? `/materials?q=${encodeURIComponent(query.trim())}`
                : "/materials",
            );
          }}
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari materi, topik, atau kelompok..."
            className="h-9 w-full rounded-xl bg-muted/60 pl-9"
            aria-label="Cari"
          />
        </form>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <span className="hidden items-center gap-1.5 rounded-full bg-orange-500/10 px-2.5 py-1 text-xs font-semibold text-orange-600 sm:inline-flex dark:text-orange-400">
            <Flame className="size-3.5" />
            {profile.streak_days} hari
          </span>

          <ThemeToggle />

          <Link
            href="/notifications"
            aria-label="Notifikasi"
            className="relative inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Bell className="size-4.5" />
            {unreadCount > 0 ? (
              <span className="absolute -right-0.5 -top-0.5 grid min-w-4 place-items-center rounded-full bg-primary px-1 text-[0.6rem] font-bold leading-4 text-primary-foreground">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            ) : null}
          </Link>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <button
                  type="button"
                  className="rounded-full outline-none ring-offset-2 transition focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label="Menu akun"
                >
                  <UserAvatar
                    name={profile.full_name}
                    src={profile.avatar_url}
                  />
                </button>
              }
            />
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="flex flex-col py-2">
                <span className="text-sm font-semibold text-foreground">
                  {profile.full_name}
                </span>
                <span className="text-xs font-normal text-muted-foreground">
                  @{profile.username}
                </span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem render={<Link href="/progress" />}>
                <TrendingUp className="size-4" />
                Progres belajar
              </DropdownMenuItem>
              <DropdownMenuItem render={<Link href="/settings" />}>
                <UserRound className="size-4" />
                Profil saya
              </DropdownMenuItem>
              <DropdownMenuItem render={<Link href="/settings" />}>
                <Settings className="size-4" />
                Pengaturan
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onClick={() => {
                  void signOutAction();
                }}
              >
                <LogOut className="size-4" />
                Keluar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
