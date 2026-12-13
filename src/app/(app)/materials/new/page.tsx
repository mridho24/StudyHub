import { redirect } from "next/navigation";

import { MaterialForm } from "@/components/materials/material-form";
import { requireOnboardedProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Tulis materi",
};

export default async function NewMaterialPage() {
  const profile = await requireOnboardedProfile();
  if (profile.role !== "mentor" && profile.role !== "admin") {
    redirect("/materials");
  }

  const supabase = await createClient();
  const { data: categories } = await supabase
    .from("categories")
    .select("id, name")
    .order("sort_order", { ascending: true });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold tracking-tight">
          Tulis materi baru
        </h1>
        <p className="text-sm text-muted-foreground">
          Bagikan pengetahuanmu. Materi akan langsung tampil di perpustakaan.
        </p>
      </div>
      <div className="rounded-3xl border bg-card p-6 shadow-soft sm:p-8">
        <MaterialForm categories={categories ?? []} />
      </div>
    </div>
  );
}
