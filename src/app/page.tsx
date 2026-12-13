import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Flame,
  GraduationCap,
  ListChecks,
  MessageSquare,
  Sparkles,
  Star,
  Trophy,
  Users,
} from "lucide-react";

import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth";

const features = [
  {
    icon: BookOpen,
    title: "Perpustakaan materi",
    body: "Materi terstruktur dengan kategori, tingkat kesulitan, dan estimasi waktu belajar.",
    className: "bg-violet-500/12 text-violet-600 dark:text-violet-400",
  },
  {
    icon: Users,
    title: "Kelompok belajar",
    body: "Buat atau gabung kelompok publik maupun privat, lalu belajar bersama anggota lain.",
    className: "bg-sky-500/12 text-sky-600 dark:text-sky-400",
  },
  {
    icon: MessageSquare,
    title: "Forum diskusi",
    body: "Tanya, jawab, dan tandai jawaban terbaik. Tidak ada pertanyaan yang terlalu dasar.",
    className: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
  },
  {
    icon: ListChecks,
    title: "Kuis & latihan",
    body: "Uji pemahaman dengan timer, penilaian otomatis, dan pembahasan tiap soal.",
    className: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  },
  {
    icon: Flame,
    title: "Progres & streak",
    body: "Lihat aktivitas harian, materi selesai, rata-rata nilai, dan target belajarmu.",
    className: "bg-orange-500/12 text-orange-600 dark:text-orange-400",
  },
  {
    icon: Trophy,
    title: "Poin & peringkat",
    body: "Kumpulkan XP dari aktivitas belajar dan raih badge pencapaian.",
    className: "bg-rose-500/12 text-rose-600 dark:text-rose-400",
  },
];

const steps = [
  {
    no: "01",
    title: "Buat akun & pilih minat",
    body: "Daftar gratis, lengkapi profil, dan tentukan topik yang ingin kamu pelajari.",
  },
  {
    no: "02",
    title: "Belajar & berdiskusi",
    body: "Baca materi, gabung kelompok, tanyakan hal yang belum kamu pahami.",
  },
  {
    no: "03",
    title: "Ukur & rayakan progres",
    body: "Kerjakan kuis, pantau statistik, jaga streak, dan naikkan levelmu.",
  },
];

const highlights = [
  "Materi dan diskusi ada di satu tempat",
  "Kelompok publik & privat sesuai kebutuhan",
  "Kuis dengan pembahasan, bukan hanya nilai",
  "Progres belajar yang terlihat jelas",
];

export default async function LandingPage() {
  const user = await getCurrentUser();

  return (
    <div className="flex min-h-svh flex-col">
      <header className="sticky top-0 z-40 border-b bg-background/70 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4 sm:px-6 lg:px-8">
          <Logo />
          <nav className="ml-6 hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex">
            <Link href="#fitur" className="transition-colors hover:text-foreground">
              Fitur
            </Link>
            <Link
              href="#cara-kerja"
              className="transition-colors hover:text-foreground"
            >
              Cara kerja
            </Link>
            <Link
              href="#untuk-siapa"
              className="transition-colors hover:text-foreground"
            >
              Untuk siapa
            </Link>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            {user ? (
              <Button render={<Link href="/dashboard" />}>Ke dashboard</Button>
            ) : (
              <>
                <Button
                  variant="ghost"
                  render={<Link href="/login" />}
                  className="hidden sm:inline-flex"
                >
                  Masuk
                </Button>
                <Button render={<Link href="/register" />}>Daftar gratis</Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden bg-hero-glow">
          <div className="absolute inset-0 bg-dots opacity-[0.35] dark:opacity-20" />
          <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-2 lg:items-center lg:gap-8 lg:px-8 lg:pb-28 lg:pt-20">
            <div className="space-y-7">
              <Badge
                variant="secondary"
                className="gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
              >
                <Sparkles className="size-3.5 text-primary" />
                Belajar bareng, 100% gratis
              </Badge>

              <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight text-balance sm:text-5xl lg:text-6xl">
                Belajar bareng jadi{" "}
                <span className="text-gradient">lebih seru</span> dan terarah.
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                StudyHub menggabungkan materi, kelompok belajar, forum diskusi,
                dan kuis dalam satu ruang. Belajar tidak lagi terasa sendirian.
              </p>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  size="lg"
                  className="h-12 gap-2 rounded-xl px-6 text-base"
                  render={<Link href={user ? "/dashboard" : "/register"} />}
                >
                  {user ? "Lanjutkan belajar" : "Mulai belajar sekarang"}
                  <ArrowRight className="size-4" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="h-12 rounded-xl px-6 text-base"
                  render={<Link href="#fitur" />}
                >
                  Lihat fitur
                </Button>
              </div>

              <div className="flex items-center gap-4 pt-2">
                <div className="flex -space-x-2">
                  {["AP", "RK", "BS", "DN"].map((initial, index) => (
                    <span
                      key={initial}
                      className="grid size-9 place-items-center rounded-full border-2 border-background bg-primary/15 text-[0.7rem] font-bold text-primary"
                      style={{ zIndex: 10 - index }}
                    >
                      {initial}
                    </span>
                  ))}
                </div>
                <div className="text-sm">
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star key={index} className="size-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="text-muted-foreground">
                    Dibuat untuk pelajar & mahasiswa
                  </p>
                </div>
              </div>
            </div>

            {/* Visual mock */}
            <div className="relative mx-auto w-full max-w-md lg:max-w-none">
              <div className="absolute -inset-6 rounded-[2.5rem] bg-primary/10 blur-2xl" />
              <Card className="relative rotate-[-2deg] rounded-3xl border-border/70 p-5 shadow-soft">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-2xl bg-primary/12 text-primary">
                      <GraduationCap className="size-5" />
                    </span>
                    <div>
                      <p className="text-sm font-bold">Lanjutkan belajar</p>
                      <p className="text-xs text-muted-foreground">
                        JavaScript Async/Await
                      </p>
                    </div>
                  </div>
                  <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    65%
                  </Badge>
                </div>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full w-[65%] rounded-full bg-primary" />
                </div>
                <div className="mt-5 grid grid-cols-3 gap-2">
                  {[
                    { label: "Materi", value: "12" },
                    { label: "Kuis", value: "8" },
                    { label: "Streak", value: "7🔥" },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-xl bg-muted/60 p-2.5 text-center"
                    >
                      <p className="text-sm font-bold">{stat.value}</p>
                      <p className="text-[0.65rem] text-muted-foreground">
                        {stat.label}
                      </p>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="relative ml-auto mt-4 w-[88%] rotate-[1.5deg] rounded-3xl border-border/70 p-4 shadow-soft">
                <div className="flex items-start gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-sky-500/12 text-sky-600 dark:text-sky-400">
                    <Users className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">
                      Web Developer Beginners
                    </p>
                    <p className="text-xs text-muted-foreground">
                      24 anggota · 3 diskusi baru
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-2 rounded-xl bg-muted/60 p-2.5">
                  <MessageSquare className="size-4 text-muted-foreground" />
                  <p className="truncate text-xs text-muted-foreground">
                    Rina: coba pakai Promise.all untuk request paralel...
                  </p>
                </div>
              </Card>

              <div className="absolute -right-3 -top-4 rotate-6 rounded-2xl border bg-card px-3 py-2 shadow-soft">
                <p className="flex items-center gap-1.5 text-xs font-bold">
                  <Flame className="size-4 text-orange-500" />
                  +30 XP
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="fitur" className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl space-y-3 text-center">
            <Badge variant="secondary" className="rounded-full">
              Fitur utama
            </Badge>
            <h2 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
              Semua yang kamu butuhkan untuk belajar
            </h2>
            <p className="text-muted-foreground">
              Dari membaca materi sampai mengukur pemahaman, semuanya saling
              terhubung.
            </p>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <Card
                key={feature.title}
                className="group rounded-2xl p-6 transition-all hover:-translate-y-0.5 hover:shadow-soft"
              >
                <span
                  className={`grid size-11 place-items-center rounded-2xl ${feature.className}`}
                >
                  <feature.icon className="size-5" />
                </span>
                <h3 className="mt-4 font-bold">{feature.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {feature.body}
                </p>
              </Card>
            ))}
          </div>
        </section>

        {/* Split */}
        <section className="border-y bg-muted/40">
          <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8">
            <div className="space-y-6">
              <Badge variant="secondary" className="rounded-full">
                Satu ruang belajar
              </Badge>
              <h2 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
                Berhenti berpindah-pindah aplikasi
              </h2>
              <p className="text-muted-foreground">
                Materi di satu drive, diskusi di grup chat, kuis di aplikasi
                lain, catatan di mana-mana. StudyHub merapikannya jadi satu alur
                belajar.
              </p>
              <ul className="space-y-3">
                {highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm">
                    <CheckCircle2 className="mt-0.5 size-4.5 shrink-0 text-emerald-500" />
                    {item}
                  </li>
                ))}
              </ul>
              <Button
                className="gap-2 rounded-xl"
                render={<Link href="/register" />}
              >
                Coba sekarang
                <ArrowRight className="size-4" />
              </Button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                {
                  icon: Trophy,
                  label: "Peringkat mingguan",
                  value: "#3",
                  tone: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
                },
                {
                  icon: ListChecks,
                  label: "Kuis selesai",
                  value: "18",
                  tone: "bg-violet-500/12 text-violet-600 dark:text-violet-400",
                },
                {
                  icon: Flame,
                  label: "Streak terpanjang",
                  value: "21 hari",
                  tone: "bg-orange-500/12 text-orange-600 dark:text-orange-400",
                },
                {
                  icon: BookOpen,
                  label: "Materi dibaca",
                  value: "34",
                  tone: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
                },
              ].map((stat) => (
                <Card key={stat.label} className="rounded-2xl p-5">
                  <span
                    className={`grid size-10 place-items-center rounded-xl ${stat.tone}`}
                  >
                    <stat.icon className="size-5" />
                  </span>
                  <p className="mt-3 text-2xl font-extrabold">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Steps */}
        <section id="cara-kerja" className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl space-y-3 text-center">
            <Badge variant="secondary" className="rounded-full">
              Cara kerja
            </Badge>
            <h2 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
              Mulai dalam tiga langkah
            </h2>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {steps.map((step) => (
              <Card key={step.no} className="relative rounded-2xl p-6">
                <span className="text-4xl font-black text-primary/15">
                  {step.no}
                </span>
                <h3 className="mt-2 font-bold">{step.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {step.body}
                </p>
              </Card>
            ))}
          </div>
        </section>

        {/* Roles */}
        <section id="untuk-siapa" className="border-t bg-muted/40">
          <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl space-y-3 text-center">
              <Badge variant="secondary" className="rounded-full">
                Untuk siapa
              </Badge>
              <h2 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
                Pelajar, mentor, dan pengelola
              </h2>
            </div>
            <div className="mt-12 grid gap-4 md:grid-cols-3">
              {[
                {
                  title: "Pelajar & mahasiswa",
                  body: "Belajar, bertanya, ikut kuis, dan pantau perkembangan.",
                  emoji: "🎓",
                },
                {
                  title: "Mentor & pengajar",
                  body: "Bagikan materi, buat kuis, dan bimbing kelompok belajar.",
                  emoji: "🧑‍🏫",
                },
                {
                  title: "Admin platform",
                  body: "Kelola pengguna, verifikasi materi, dan moderasi diskusi.",
                  emoji: "🛡️",
                },
              ].map((role) => (
                <Card key={role.title} className="rounded-2xl p-6">
                  <span className="text-3xl">{role.emoji}</span>
                  <h3 className="mt-3 font-bold">{role.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {role.body}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[2rem] bg-primary px-6 py-14 text-center text-primary-foreground shadow-soft sm:px-12">
            <div className="absolute inset-0 bg-dots opacity-20" />
            <div className="relative mx-auto max-w-2xl space-y-5">
              <h2 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
                Siap belajar lebih terarah?
              </h2>
              <p className="text-primary-foreground/80">
                Gratis, tanpa kartu kredit. Buat akun dan temukan kelompok
                belajarmu hari ini.
              </p>
              <Button
                size="lg"
                variant="secondary"
                className="h-12 gap-2 rounded-xl px-6 text-base"
                render={<Link href={user ? "/dashboard" : "/register"} />}
              >
                {user ? "Buka dashboard" : "Buat akun gratis"}
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <Logo />
          <p>© {new Date().getFullYear()} StudyHub. Dibuat untuk belajar bersama.</p>
        </div>
      </footer>
    </div>
  );
}
