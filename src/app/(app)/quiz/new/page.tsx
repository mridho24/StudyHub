import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Sparkles } from "lucide-react";

import { QuizBuilder } from "@/components/quiz/quiz-builder";
import { requireOnboardedProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Buat kuis",
};

export default async function NewQuizPage() {
  const profile = await requireOnboardedProfile();
  if (profile.role !== "mentor" && profile.role !== "admin") {
    redirect("/quiz");
  }

  const supabase = await createClient();
  const { data: categories } = await supabase
    .from("categories")
    .select("id, name")
    .order("sort_order", { ascending: true });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/quiz"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Kembali ke daftar kuis
      </Link>

      <div className="space-y-1">
        <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
          <Sparkles className="size-6 text-amber-500" />
          Buat kuis baru
        </h1>
        <p className="text-sm text-muted-foreground">
          Susun soal, tentukan jawaban benar, dan tambahkan pembahasan.
        </p>
      </div>

      <QuizBuilder
        categories={categories ?? []}
        initial={{
          title: "",
          description: "",
          categoryId: "",
          difficulty: "beginner",
          timerMinutes: 0,
          isPublished: true,
          questions: [],
        }}
      />
    </div>
  );
}
