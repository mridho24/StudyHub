import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { Logo } from "@/components/logo";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

import { OnboardingForm } from "./onboarding-form";

export const metadata: Metadata = {
  title: "Lengkapi profil",
};

export default async function OnboardingPage() {
  const profile = await requireProfile();
  if (profile.onboarding_completed) redirect("/dashboard");

  const supabase = await createClient();
  const { data: categories } = await supabase
    .from("categories")
    .select("slug, name")
    .order("sort_order", { ascending: true });

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="flex items-center justify-between p-6">
        <Logo />
        <span className="text-sm text-muted-foreground">
          Langkah terakhir sebelum mulai
        </span>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 px-6 pb-16">
        <div className="space-y-1.5 pb-8">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Kenalan dulu, yuk 👋
          </h1>
          <p className="text-sm text-muted-foreground">
            Lengkapi profilmu agar StudyHub bisa menyarankan materi dan kelompok
            yang paling cocok.
          </p>
        </div>

        <div className="rounded-3xl border bg-card p-6 shadow-soft sm:p-8">
          <OnboardingForm profile={profile} categories={categories ?? []} />
        </div>
      </main>
    </div>
  );
}
