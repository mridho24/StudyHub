import Link from "next/link";
import { ArrowLeft, Lightbulb } from "lucide-react";

import { Card } from "@/components/ui/card";
import { requireOnboardedProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

import { NewThreadForm } from "./new-thread-form";

export const metadata = {
  title: "Buat diskusi",
};

const tips = [
  "Tulis judul yang spesifik dan singkat.",
  "Jelaskan apa yang sudah kamu coba sebelumnya.",
  "Sertakan pesan error atau potongan kode bila relevan.",
  "Sebutkan hasil yang kamu harapkan.",
];

export default async function NewThreadPage({
  searchParams,
}: {
  searchParams: Promise<{ group?: string; category?: string }>;
}) {
  const profile = await requireOnboardedProfile();
  const params = await searchParams;
  const supabase = await createClient();

  const [{ data: categories }, { data: memberships }] = await Promise.all([
    supabase
      .from("categories")
      .select("id, name, slug")
      .order("sort_order", { ascending: true }),
    supabase
      .from("group_members")
      .select("group_id")
      .eq("user_id", profile.id)
      .eq("status", "active"),
  ]);

  const groupIds = (memberships ?? []).map((membership) => membership.group_id);
  const { data: groups } =
    groupIds.length > 0
      ? await supabase
          .from("study_groups")
          .select("id, name, slug")
          .in("id", groupIds)
          .order("name", { ascending: true })
      : { data: [] };

  const defaultGroup = params.group
    ? groups?.find((group) => group.slug === params.group)
    : undefined;
  const defaultCategory = params.category
    ? categories?.find((category) => category.slug === params.category)
    : undefined;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/forum"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Kembali ke forum
      </Link>

      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold tracking-tight">
          Buat diskusi baru
        </h1>
        <p className="text-sm text-muted-foreground">
          Tanyakan hal yang membuatmu bingung. Komunitas siap membantu.
        </p>
      </div>

      <div className="rounded-3xl border bg-card p-6 shadow-soft sm:p-8">
        <NewThreadForm
          categories={(categories ?? []).map((category) => ({
            id: category.id,
            name: category.name,
          }))}
          groups={(groups ?? []).map((group) => ({
            id: group.id,
            name: group.name,
          }))}
          defaultCategoryId={defaultCategory?.id}
          defaultGroupId={defaultGroup?.id}
        />
      </div>

      <Card className="rounded-2xl border-amber-500/25 bg-amber-500/5 p-5">
        <h2 className="flex items-center gap-1.5 font-semibold">
          <Lightbulb className="size-4 text-amber-500" />
          Tips agar cepat dijawab
        </h2>
        <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
          {tips.map((tip) => (
            <li key={tip} className="flex gap-2">
              <span className="text-amber-500">•</span>
              {tip}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
