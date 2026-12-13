"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Save } from "lucide-react";
import { toast } from "sonner";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  updateProfileAction,
  type ProfileActionState,
} from "@/lib/actions/profile";
import { cn } from "@/lib/utils";
import type { CategoryRow, ProfileRow } from "@/types/database";

const educationOptions = ["SMP", "SMA/SMK", "Mahasiswa", "Guru/Dosen", "Umum"];

export function SettingsForm({
  profile,
  categories,
}: {
  profile: Pick<
    ProfileRow,
    "full_name" | "bio" | "education_level" | "interests"
  >;
  categories: Pick<CategoryRow, "slug" | "name">[];
}) {
  const [state, formAction, pending] = useActionState<
    ProfileActionState,
    FormData
  >(updateProfileAction, undefined);
  const router = useRouter();

  useEffect(() => {
    if (state?.message) {
      toast.success(state.message);
      router.refresh();
    }
    if (state?.error) toast.error(state.error);
  }, [state, router]);

  return (
    <form action={formAction} className="space-y-5">
      {state?.error ? (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}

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
        <Label htmlFor="education_level">Jenjang pendidikan</Label>
        <select
          id="education_level"
          name="education_level"
          defaultValue={profile.education_level ?? ""}
          className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <option value="">Pilih jenjang</option>
          {educationOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="bio">Bio</Label>
        <Textarea
          id="bio"
          name="bio"
          rows={3}
          maxLength={280}
          defaultValue={profile.bio ?? ""}
          placeholder="Ceritakan apa yang sedang kamu pelajari..."
        />
      </div>

      <div className="space-y-3">
        <Label>Minat belajar</Label>
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <label key={category.slug} className="cursor-pointer select-none">
              <input
                type="checkbox"
                name="interests"
                value={category.slug}
                defaultChecked={profile.interests.includes(category.slug)}
                className="peer sr-only"
              />
              <span
                className={cn(
                  "inline-flex items-center rounded-full border px-3 py-1.5 text-sm transition-colors",
                  "peer-checked:border-primary peer-checked:bg-primary/10 peer-checked:text-primary",
                  "peer-focus-visible:ring-2 peer-focus-visible:ring-ring/60",
                  "hover:bg-muted",
                )}
              >
                {category.name}
              </span>
            </label>
          ))}
        </div>
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Save className="size-4" />
        )}
        Simpan perubahan
      </Button>
    </form>
  );
}
