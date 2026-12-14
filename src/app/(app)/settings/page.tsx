import {
  CalendarDays,
  Flame,
  LogOut,
  Mail,
  ShieldCheck,
  Trophy,
} from "lucide-react";

import { ThemeToggle } from "@/components/theme-toggle";
import { UserAvatar } from "@/components/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Card } from "@/components/ui/card";
import { requireOnboardedProfile } from "@/lib/auth";
import { signOutAction } from "@/lib/actions/auth";
import { formatDate, formatNumber, levelProgress } from "@/lib/format";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { Progress } from "@/components/ui/progress";

import { SettingsForm } from "./settings-form";

export const metadata = {
  title: "Pengaturan",
};

const roleLabels = {
  student: "Pelajar",
  mentor: "Mentor",
  admin: "Admin",
} as const;

export default async function SettingsPage() {
  const profile = await requireOnboardedProfile();
  const supabase = await createClient();

  const { data: categories } = await supabase
    .from("categories")
    .select("slug, name")
    .order("sort_order", { ascending: true });

  const admin = createAdminClient();
  const { data: authUser } = await admin.auth.admin.getUserById(profile.id);
  const level = levelProgress(profile.xp);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Pengaturan
        </h1>
        <p className="text-sm text-muted-foreground">
          Kelola profil, minat belajar, dan preferensi tampilanmu.
        </p>
      </div>

      <Card className="rounded-3xl p-6">
        <div className="flex flex-wrap items-center gap-4">
          <UserAvatar
            name={profile.full_name}
            src={profile.avatar_url}
            size="lg"
            className="size-14"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-lg font-bold">{profile.full_name}</p>
              <Badge variant="secondary" className="rounded-full">
                {roleLabels[profile.role]}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">@{profile.username}</p>
          </div>
          <div className="grid grid-cols-3 gap-4 text-center text-xs text-muted-foreground">
            <div>
              <p className="flex items-center justify-center gap-1 text-base font-extrabold text-foreground">
                <Trophy className="size-4 text-amber-500" />
                {formatNumber(profile.xp)}
              </p>
              XP
            </div>
            <div>
              <p className="text-base font-extrabold text-foreground">
                {profile.level}
              </p>
              Level
            </div>
            <div>
              <p className="flex items-center justify-center gap-1 text-base font-extrabold text-foreground">
                <Flame className="size-4 text-orange-500" />
                {profile.streak_days}
              </p>
              Streak
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-1.5">
          <Progress value={level.progress} className="h-1.5" />
          <p className="text-xs text-muted-foreground">
            {profile.xp} / {level.nextLevelXp} XP menuju level{" "}
            {profile.level + 1}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Mail className="size-3.5" />
            {authUser?.user?.email ?? "—"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="size-3.5" />
            Bergabung {formatDate(profile.created_at)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="size-3.5" />
            Akun terverifikasi
          </span>
        </div>
      </Card>

      <Card className="rounded-3xl p-6">
        <h2 className="font-bold">Profil publik</h2>
        <p className="mb-5 mt-1 text-sm text-muted-foreground">
          Informasi ini tampil di diskusi, kelompok, dan materi.
        </p>
        <SettingsForm profile={profile} categories={categories ?? []} />
      </Card>

      <Card className="flex flex-wrap items-center justify-between gap-3 rounded-3xl p-6">
        <div>
          <h2 className="font-bold">Tampilan</h2>
          <p className="text-sm text-muted-foreground">
            Pilih mode terang atau gelap.
          </p>
        </div>
        <ThemeToggle />
      </Card>

      {profile.role === "admin" ? (
        <Card className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-primary/25 bg-primary/[0.03] p-6">
          <div>
            <h2 className="font-bold">Panel admin</h2>
            <p className="text-sm text-muted-foreground">
              Kelola pengguna, materi, dan laporan komunitas.
            </p>
          </div>
          <ButtonLink href="/admin">Buka panel admin</ButtonLink>
        </Card>
      ) : null}

      <Card className="flex flex-wrap items-center justify-between gap-3 rounded-3xl p-6">
        <div>
          <h2 className="font-bold">Keluar akun</h2>
          <p className="text-sm text-muted-foreground">
            Kamu bisa masuk kembali kapan saja.
          </p>
        </div>
        <form action={signOutAction}>
          <Button type="submit" variant="outline" className="text-rose-600 dark:text-rose-400">
            <LogOut className="size-4" />
            Keluar
          </Button>
        </form>
      </Card>
    </div>
  );
}
