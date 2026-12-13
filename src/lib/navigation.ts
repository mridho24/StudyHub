import {
  BookOpen,
  LayoutDashboard,
  MessageSquare,
  NotebookPen,
  Settings,
  ShieldCheck,
  TrendingUp,
  Trophy,
  Users,
  ListChecks,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
};

export const mainNav: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/materials", label: "Materi", icon: BookOpen },
  { href: "/groups", label: "Kelompok Belajar", icon: Users },
  { href: "/forum", label: "Forum Diskusi", icon: MessageSquare },
  { href: "/quiz", label: "Kuis & Latihan", icon: ListChecks },
];

export const personalNav: NavItem[] = [
  { href: "/notes", label: "Catatan Saya", icon: NotebookPen },
  { href: "/progress", label: "Progres Belajar", icon: TrendingUp },
  { href: "/leaderboard", label: "Peringkat", icon: Trophy },
];

export const bottomNav: NavItem[] = [
  { href: "/settings", label: "Pengaturan", icon: Settings },
];

export const adminNav: NavItem = {
  href: "/admin",
  label: "Panel Admin",
  icon: ShieldCheck,
};
