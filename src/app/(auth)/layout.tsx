import Link from "next/link";
import { ArrowLeft, Flame, Trophy, Users } from "lucide-react";

import { Logo } from "@/components/logo";

const highlights = [
  {
    icon: Users,
    title: "Belajar bareng kelompok",
    body: "Gabung atau buat kelompok sesuai topik yang sedang kamu pelajari.",
  },
  {
    icon: Flame,
    title: "Jaga streak harian",
    body: "Aktivitas kecil setiap hari membentuk kebiasaan belajar yang kuat.",
  },
  {
    icon: Trophy,
    title: "Kumpulkan poin & badge",
    body: "Rayakan progresmu dan bandingkan dengan teman lewat leaderboard.",
  },
];

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-primary p-10 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 bg-dots opacity-20" />
        <div className="absolute -top-32 -right-24 size-96 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute bottom-0 -left-20 size-80 rounded-full bg-black/10 blur-3xl" />

        <Link
          href="/"
          className="relative z-10 flex items-center gap-2.5 text-lg font-extrabold tracking-tight"
        >
          <span className="grid size-9 place-items-center rounded-2xl bg-white/15 backdrop-blur">
            <span className="text-base font-black">S</span>
          </span>
          StudyHub
        </Link>

        <div className="relative z-10 max-w-md space-y-8">
          <div className="space-y-3">
            <h1 className="text-3xl font-extrabold leading-tight text-balance">
              Belajar tidak harus sendirian.
            </h1>
            <p className="text-primary-foreground/80">
              Materi, kelompok, diskusi, dan kuis dalam satu ruang yang dibuat
              untuk belajar bersama.
            </p>
          </div>

          <ul className="space-y-4">
            {highlights.map((item) => (
              <li key={item.title} className="flex gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/15">
                  <item.icon className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="text-sm text-primary-foreground/75">
                    {item.body}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-primary-foreground/60">
          © {new Date().getFullYear()} StudyHub. Dibuat untuk pelajar.
        </p>
      </aside>

      <main className="flex flex-col">
        <div className="flex items-center justify-between p-6 lg:justify-end">
          <div className="lg:hidden">
            <Logo />
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Kembali ke beranda
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-6 pb-12">
          <div className="w-full max-w-sm">{children}</div>
        </div>
      </main>
    </div>
  );
}
