import { notFound, redirect } from "next/navigation";

import { MaterialForm } from "@/components/materials/material-form";
import { requireOnboardedProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Edit materi",
};

export default async function EditMaterialPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const profile = await requireOnboardedProfile();

  if (profile.role !== "mentor" && profile.role !== "admin") {
    redirect("/materials");
  }

  const supabase = await createClient();
  const [{ data: material }, { data: categories }] = await Promise.all([
    supabase.from("materials").select("*").eq("slug", slug).maybeSingle(),
    supabase
      .from("categories")
      .select("id, name")
      .order("sort_order", { ascending: true }),
  ]);

  if (!material) notFound();
  if (material.author_id !== profile.id && profile.role !== "admin") {
    redirect(`/materials/${slug}`);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold tracking-tight">Edit materi</h1>
        <p className="text-sm text-muted-foreground">
          Perbarui isi materi. Perubahan langsung tampil bagi pembaca.
        </p>
      </div>
      <div className="rounded-3xl border bg-card p-6 shadow-soft sm:p-8">
        <MaterialForm categories={categories ?? []} material={material} />
      </div>
    </div>
  );
}
