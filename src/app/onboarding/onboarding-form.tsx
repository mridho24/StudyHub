"use client";

import { useActionState } from "react";
import { AlertCircle, Loader2, Sparkles } from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  completeOnboardingAction,
  type ProfileActionState,
} from "@/lib/actions/profile";
import { cn } from "@/lib/utils";
import type { CategoryRow } from "@/types/database";

const educationOptions = [
  "SMP",
  "SMA/SMK",
  "Mahasiswa",
  "Guru/Dosen",
  "Umum",
];

export function OnboardingForm({
  profile,
  categories,
}: {
  profile: { username: string; full_name: string; education_level: string | null; interests: string[] };
  categories: Pick<CategoryRow, "slug" | "name">[];
}) {
  const [state, formAction, pending] = useActionState<
    ProfileActionState,
    FormData
  >(completeOnboardingAction, undefined);

  return (
    <form action={formAction} className="space-y-6">
      {state?.error ? (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="full_name">Nama lengkap</Label>
          <Input
            id="full_name"
            name="full_name"
            defaultValue={profile.full_name}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="username">Username</Label>
          <Input
            id="username"
            name="username"
            defaultValue={profile.username}
            pattern="[a-zA-Z0-9_]{3,24}"
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="education_level">Jenjang pendidikan</Label>
        <select
          id="education_level"
          name="education_level"
          defaultValue={profile.education_level ?? ""}
          className="flex h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm shadow-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <option value="">Pilih jenjang</option>
          {educationOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-3">
        <div className="space-y-1">
          <Label>Minat belajar</Label>
          <p className="text-xs text-muted-foreground">
            Pilih topik yang ingin kamu pelajari. Kami akan menyusun rekomendasi
            materimu.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <label
              key={category.slug}
              className="cursor-pointer select-none"
            >
              <input
                type="checkbox"
                name="interests"
                value={category.slug}
                defaultChecked={profile.interests.includes(category.slug)}
                className="peer sr-only"
              />
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors",
                  "peer-checked:border-primary peer-checked:bg-primary/10 peer-checked:text-primary",
                  "peer-focus-visible:ring-2 peer-focus-visible:ring-ring/60",
                  "hover:bg-muted",
                )}
              >
                <Sparkles className="size-3.5" />
                {category.name}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="bio">Bio singkat (opsional)</Label>
        <Textarea
          id="bio"
          name="bio"
          rows={3}
          maxLength={280}
          placeholder="Ceritakan apa yang sedang kamu pelajari..."
        />
      </div>

      <Button type="submit" className="h-10 w-full sm:w-auto" disabled={pending}>
        {pending ? <Loader2 className="size-4 animate-spin" /> : null}
        Simpan & mulai belajar
      </Button>
    </form>
  );
}
