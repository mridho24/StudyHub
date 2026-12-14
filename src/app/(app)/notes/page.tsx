import { NotebookPen, Search } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { requireOnboardedProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

import { CreateNoteButton, EditNoteButton } from "./note-editor";
import { NoteCard } from "./note-card";

export const metadata = {
  title: "Catatan saya",
};

export default async function NotesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const profile = await requireOnboardedProfile();
  const params = await searchParams;
  const q = params.q?.trim() ?? "";

  const supabase = await createClient();

  let query = supabase
    .from("notes")
    .select("*")
    .eq("user_id", profile.id)
    .order("is_pinned", { ascending: false })
    .order("updated_at", { ascending: false });

  if (q) {
    query = query.or(`title.ilike.%${q}%,content.ilike.%${q}%`);
  }

  const [{ data: notes }, { data: categories }, { data: materials }] =
    await Promise.all([
      query,
      supabase
        .from("categories")
        .select("id, name")
        .order("sort_order", { ascending: true }),
      supabase
        .from("materials")
        .select("id, title")
        .eq("status", "published")
        .order("title", { ascending: true })
        .limit(100),
    ]);

  const noteMaterialIds = [
    ...new Set(
      (notes ?? [])
        .map((note) => note.material_id)
        .filter((id): id is string => Boolean(id)),
    ),
  ];
  const { data: noteMaterials } =
    noteMaterialIds.length > 0
      ? await supabase
          .from("materials")
          .select("id, title, slug")
          .in("id", noteMaterialIds)
      : { data: [] };

  const materialById = new Map(
    (noteMaterials ?? []).map((material) => [material.id, material]),
  );
  const categoryById = new Map(
    (categories ?? []).map((category) => [category.id, category]),
  );

  const pinned = (notes ?? []).filter((note) => note.is_pinned);
  const others = (notes ?? []).filter((note) => !note.is_pinned);

  const editorCategories = (categories ?? []).map((category) => ({
    id: category.id,
    name: category.name,
  }));
  const editorMaterials = (materials ?? []).map((material) => ({
    id: material.id,
    title: material.title,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Catatan saya
          </h1>
          <p className="text-sm text-muted-foreground">
            Ruang pribadimu untuk merangkum materi dan ide.
          </p>
        </div>
        <CreateNoteButton
          categories={editorCategories}
          materials={editorMaterials}
        />
      </div>

      <form action="/notes" className="flex max-w-md gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            name="q"
            defaultValue={q}
            placeholder="Cari catatan..."
            className="pl-9"
          />
        </div>
        <Button type="submit" variant="secondary">
          Cari
        </Button>
      </form>

      {notes && notes.length > 0 ? (
        <div className="space-y-6">
          {pinned.length > 0 ? (
            <section className="space-y-3">
              <h2 className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide text-muted-foreground">
                Disematkan
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {pinned.map((note) => (
                  <NoteCard
                    key={note.id}
                    note={note}
                    category={
                      note.category_id
                        ? categoryById.get(note.category_id)
                        : null
                    }
                    material={
                      note.material_id
                        ? materialById.get(note.material_id)
                        : null
                    }
                  >
                    <EditNoteButton
                      note={note}
                      categories={editorCategories}
                      materials={editorMaterials}
                    />
                  </NoteCard>
                ))}
              </div>
            </section>
          ) : null}

          {others.length > 0 ? (
            <section className="space-y-3">
              {pinned.length > 0 ? (
                <h2 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
                  Semua catatan
                </h2>
              ) : null}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {others.map((note) => (
                  <NoteCard
                    key={note.id}
                    note={note}
                    category={
                      note.category_id
                        ? categoryById.get(note.category_id)
                        : null
                    }
                    material={
                      note.material_id
                        ? materialById.get(note.material_id)
                        : null
                    }
                  >
                    <EditNoteButton
                      note={note}
                      categories={editorCategories}
                      materials={editorMaterials}
                    />
                  </NoteCard>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      ) : (
        <EmptyState
          icon={NotebookPen}
          title={q ? "Catatan tidak ditemukan" : "Belum ada catatan"}
          description={
            q
              ? "Coba kata kunci lain."
              : "Mulai catat hal penting dari materi yang kamu pelajari."
          }
          action={
            q ? (
              <ButtonLink variant="outline" href="/notes">
                Reset pencarian
              </ButtonLink>
            ) : undefined
          }
        />
      )}
    </div>
  );
}
