"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Check,
  CirclePlus,
  GripVertical,
  Loader2,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  saveQuizAction,
  type QuizBuilderState,
} from "@/lib/actions/quiz-builder";
import { cn } from "@/lib/utils";
import type { DifficultyLevel, QuestionType } from "@/types/database";

export type BuilderOption = { id: string; text: string };

export type BuilderQuestionSeed = {
  type: QuestionType;
  prompt: string;
  options: BuilderOption[];
  correctOptionId?: string;
  correctValue?: "true" | "false";
  accepted?: string[];
  explanation?: string;
  points?: number;
};

export type QuizBuilderInitial = {
  id?: string;
  title: string;
  description: string;
  categoryId: string;
  difficulty: DifficultyLevel;
  timerMinutes: number;
  isPublished: boolean;
  hasAttempts?: boolean;
  questions: BuilderQuestionSeed[];
};

type BuilderQuestion = {
  key: string;
  type: QuestionType;
  prompt: string;
  options: BuilderOption[];
  correctOptionId: string;
  correctValue: "true" | "false";
  acceptedText: string;
  explanation: string;
  points: number;
};

const optionIds = ["A", "B", "C", "D", "E", "F"];

const typeLabels: Record<QuestionType, string> = {
  multiple_choice: "Pilihan ganda",
  true_false: "Benar / salah",
  short_answer: "Isian singkat",
};

function newKey() {
  return Math.random().toString(36).slice(2, 10);
}

function makeQuestion(seed?: BuilderQuestionSeed): BuilderQuestion {
  const type = seed?.type ?? "multiple_choice";
  const options =
    seed?.options && seed.options.length > 0
      ? seed.options
      : optionIds.slice(0, 4).map((id) => ({ id, text: "" }));

  return {
    key: newKey(),
    type,
    prompt: seed?.prompt ?? "",
    options,
    correctOptionId: seed?.correctOptionId ?? options[0]?.id ?? "A",
    correctValue: seed?.correctValue ?? "true",
    acceptedText: (seed?.accepted ?? []).join(", "),
    explanation: seed?.explanation ?? "",
    points: seed?.points ?? 1,
  };
}

function serializeQuestions(questions: BuilderQuestion[]) {
  return JSON.stringify(
    questions.map((question) => {
      if (question.type === "multiple_choice") {
        return {
          type: question.type,
          prompt: question.prompt,
          options: question.options
            .filter((option) => option.text.trim())
            .map((option) => ({ id: option.id, text: option.text.trim() })),
          correct_answer: { optionId: question.correctOptionId },
          explanation: question.explanation,
          points: question.points,
        };
      }
      if (question.type === "true_false") {
        return {
          type: question.type,
          prompt: question.prompt,
          options: [],
          correct_answer: { value: question.correctValue },
          explanation: question.explanation,
          points: question.points,
        };
      }
      return {
        type: question.type,
        prompt: question.prompt,
        options: [],
        correct_answer: {
          accepted: question.acceptedText
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean),
        },
        explanation: question.explanation,
        points: question.points,
      };
    }),
  );
}

export function QuizBuilder({
  initial,
  categories,
}: {
  initial: QuizBuilderInitial;
  categories: { id: string; name: string }[];
}) {
  const [state, formAction, pending] = useActionState<
    QuizBuilderState,
    FormData
  >(saveQuizAction, undefined);
  const [questions, setQuestions] = useState<BuilderQuestion[]>(() =>
    initial.questions.length > 0
      ? initial.questions.map(makeQuestion)
      : [makeQuestion()],
  );
  const router = useRouter();

  useEffect(() => {
    if (state?.error) toast.error(state.error);
  }, [state]);

  function updateQuestion(key: string, patch: Partial<BuilderQuestion>) {
    setQuestions((current) =>
      current.map((question) =>
        question.key === key ? { ...question, ...patch } : question,
      ),
    );
  }

  function changeType(key: string, type: QuestionType) {
    setQuestions((current) =>
      current.map((question) => {
        if (question.key !== key) return question;
        if (type === "multiple_choice" && question.options.length < 2) {
          return {
            ...question,
            type,
            options: optionIds.slice(0, 4).map((id) => ({ id, text: "" })),
            correctOptionId: "A",
          };
        }
        return { ...question, type };
      }),
    );
  }

  function addOption(key: string) {
    setQuestions((current) =>
      current.map((question) => {
        if (question.key !== key || question.options.length >= 6) {
          return question;
        }
        const nextId = optionIds[question.options.length];
        return {
          ...question,
          options: [...question.options, { id: nextId, text: "" }],
        };
      }),
    );
  }

  function removeOption(key: string, optionId: string) {
    setQuestions((current) =>
      current.map((question) => {
        if (question.key !== key || question.options.length <= 2) {
          return question;
        }
        const options = question.options.filter(
          (option) => option.id !== optionId,
        );
        return {
          ...question,
          options,
          correctOptionId:
            question.correctOptionId === optionId
              ? options[0]?.id ?? ""
              : question.correctOptionId,
        };
      }),
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      {initial.id ? <input type="hidden" name="id" value={initial.id} /> : null}
      <input
        type="hidden"
        name="questions"
        value={serializeQuestions(questions)}
      />

      {state?.error ? (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}

      {initial.hasAttempts ? (
        <Alert>
          <AlertCircle />
          <AlertDescription>
            Kuis ini sudah pernah dikerjakan. Perubahan soal akan mempengaruhi
            pembahasan pada percobaan sebelumnya.
          </AlertDescription>
        </Alert>
      ) : null}

      <Card className="space-y-4 rounded-2xl p-5">
        <h2 className="font-bold">Informasi kuis</h2>

        <div className="space-y-2">
          <Label htmlFor="quiz-title">Judul kuis</Label>
          <Input
            id="quiz-title"
            name="title"
            defaultValue={initial.title}
            placeholder="Contoh: Latihan Dasar JavaScript"
            maxLength={140}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="quiz-description">Deskripsi</Label>
          <Textarea
            id="quiz-description"
            name="description"
            defaultValue={initial.description}
            placeholder="Jelaskan singkat isi kuis ini..."
            rows={3}
            maxLength={500}
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="quiz-category">Kategori</Label>
            <select
              id="quiz-category"
              name="category_id"
              defaultValue={initial.categoryId}
              className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <option value="">Tanpa kategori</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="quiz-difficulty">Tingkat</Label>
            <select
              id="quiz-difficulty"
              name="difficulty"
              defaultValue={initial.difficulty}
              className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <option value="beginner">Pemula</option>
              <option value="intermediate">Menengah</option>
              <option value="advanced">Lanjutan</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="quiz-timer">Batas waktu (menit)</Label>
            <Input
              id="quiz-timer"
              name="timer_minutes"
              type="number"
              min={0}
              max={180}
              defaultValue={initial.timerMinutes}
            />
            <p className="text-xs text-muted-foreground">
              0 = tanpa batas waktu.
            </p>
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="is_published"
            defaultChecked={initial.isPublished}
            className="size-4 accent-[var(--primary)]"
          />
          Terbitkan kuis ini agar bisa dikerjakan pelajar
        </label>
      </Card>

      <div className="flex items-center justify-between">
        <h2 className="font-bold">Daftar soal ({questions.length})</h2>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setQuestions((current) => [...current, makeQuestion()])}
        >
          <Plus className="size-4" />
          Tambah soal
        </Button>
      </div>

      <div className="space-y-4">
        {questions.map((question, index) => (
          <Card key={question.key} className="space-y-4 rounded-2xl p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-sm font-bold text-primary">
                {index + 1}
              </span>
              <select
                value={question.type}
                onChange={(event) =>
                  changeType(question.key, event.target.value as QuestionType)
                }
                aria-label={`Tipe soal ${index + 1}`}
                className="h-8 rounded-lg border border-input bg-transparent px-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {(
                  Object.keys(typeLabels) as QuestionType[]
                ).map((type) => (
                  <option key={type} value={type}>
                    {typeLabels[type]}
                  </option>
                ))}
              </select>
              <div className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground">
                <GripVertical className="size-3.5" />
                <span>Poin</span>
                <Input
                  type="number"
                  min={1}
                  max={100}
                  value={question.points}
                  onChange={(event) =>
                    updateQuestion(question.key, {
                      points: Math.max(1, Number(event.target.value) || 1),
                    })
                  }
                  className="h-8 w-16"
                  aria-label={`Poin soal ${index + 1}`}
                />
              </div>
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                className="text-rose-600 dark:text-rose-400"
                disabled={questions.length === 1}
                aria-label={`Hapus soal ${index + 1}`}
                onClick={() =>
                  setQuestions((current) =>
                    current.filter((item) => item.key !== question.key),
                  )
                }
              >
                <Trash2 className="size-4" />
              </Button>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`prompt-${question.key}`}>Pertanyaan</Label>
              <Textarea
                id={`prompt-${question.key}`}
                value={question.prompt}
                onChange={(event) =>
                  updateQuestion(question.key, { prompt: event.target.value })
                }
                placeholder="Tulis pertanyaan..."
                rows={2}
                required
              />
            </div>

            {question.type === "multiple_choice" ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Pilihan jawaban</Label>
                  {question.options.length < 6 ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => addOption(question.key)}
                    >
                      <CirclePlus className="size-3.5" />
                      Tambah opsi
                    </Button>
                  ) : null}
                </div>
                <div className="space-y-2">
                  {question.options.map((option) => {
                    const isCorrect = question.correctOptionId === option.id;
                    return (
                      <div key={option.id} className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuestion(question.key, {
                              correctOptionId: option.id,
                            })
                          }
                          aria-label={`Tandai opsi ${option.id} sebagai jawaban benar`}
                          className={cn(
                            "grid size-7 shrink-0 place-items-center rounded-lg border text-xs font-bold transition-colors",
                            isCorrect
                              ? "border-emerald-500 bg-emerald-500 text-white"
                              : "text-muted-foreground hover:bg-muted",
                          )}
                        >
                          {isCorrect ? <Check className="size-3.5" /> : option.id}
                        </button>
                        <Input
                          value={option.text}
                          onChange={(event) =>
                            updateQuestion(question.key, {
                              options: question.options.map((item) =>
                                item.id === option.id
                                  ? { ...item, text: event.target.value }
                                  : item,
                              ),
                            })
                          }
                          placeholder={`Opsi ${option.id}`}
                        />
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="ghost"
                          disabled={question.options.length <= 2}
                          aria-label={`Hapus opsi ${option.id}`}
                          onClick={() => removeOption(question.key, option.id)}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    );
                  })}
                </div>
                <p className="text-xs text-muted-foreground">
                  Klik huruf di kiri untuk menandai jawaban yang benar.
                </p>
              </div>
            ) : null}

            {question.type === "true_false" ? (
              <div className="space-y-2">
                <Label>Jawaban benar</Label>
                <div className="flex gap-2">
                  {(
                    [
                      { value: "true", label: "Benar" },
                      { value: "false", label: "Salah" },
                    ] as const
                  ).map((choice) => (
                    <button
                      key={choice.value}
                      type="button"
                      onClick={() =>
                        updateQuestion(question.key, {
                          correctValue: choice.value,
                        })
                      }
                      className={cn(
                        "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                        question.correctValue === choice.value
                          ? "border-primary bg-primary/10 text-primary"
                          : "text-muted-foreground hover:bg-muted",
                      )}
                    >
                      {choice.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {question.type === "short_answer" ? (
              <div className="space-y-2">
                <Label htmlFor={`accepted-${question.key}`}>
                  Jawaban yang diterima
                </Label>
                <Input
                  id={`accepted-${question.key}`}
                  value={question.acceptedText}
                  onChange={(event) =>
                    updateQuestion(question.key, {
                      acceptedText: event.target.value,
                    })
                  }
                  placeholder="Pisahkan dengan koma, misal: variabel, variable"
                />
                <p className="text-xs text-muted-foreground">
                  Tidak peka huruf besar/kecil. Tambahkan beberapa variasi
                  penulisan yang benar.
                </p>
              </div>
            ) : null}

            <div className="space-y-2">
              <Label htmlFor={`explanation-${question.key}`}>
                Pembahasan (opsional)
              </Label>
              <Textarea
                id={`explanation-${question.key}`}
                value={question.explanation}
                onChange={(event) =>
                  updateQuestion(question.key, {
                    explanation: event.target.value,
                  })
                }
                placeholder="Jelaskan mengapa jawaban tersebut benar..."
                rows={2}
              />
            </div>
          </Card>
        ))}
      </div>

      <div className="flex flex-wrap justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={() => router.push("/quiz")}
        >
          Batal
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          {initial.id ? "Simpan perubahan" : "Simpan kuis"}
        </Button>
      </div>
    </form>
  );
}
