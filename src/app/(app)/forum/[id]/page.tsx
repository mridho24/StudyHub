import Link from "next/link";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Eye,
  MessageSquare,
  Users,
} from "lucide-react";

import { UserAvatar } from "@/components/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { requireOnboardedProfile } from "@/lib/auth";
import { relativeTime } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

import {
  AnswerForm,
  CommentForm,
  DeleteThreadButton,
  MarkBestButton,
  VoteButton,
} from "./thread-interactions";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("forum_threads")
    .select("title, body")
    .eq("id", id)
    .maybeSingle();

  return {
    title: data?.title ?? "Diskusi",
    description: data?.body?.slice(0, 150),
  };
}

export default async function ThreadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await requireOnboardedProfile();
  const supabase = await createClient();

  const { data: thread } = await supabase
    .from("forum_threads")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!thread) notFound();

  const [authorResult, categoryResult, groupResult, answersResult] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("id, username, full_name, avatar_url, role, level")
        .eq("id", thread.author_id)
        .maybeSingle(),
      thread.category_id
        ? supabase
            .from("categories")
            .select("id, name, slug")
            .eq("id", thread.category_id)
            .maybeSingle()
        : Promise.resolve({ data: null }),
      thread.group_id
        ? supabase
            .from("study_groups")
            .select("id, name, slug")
            .eq("id", thread.group_id)
            .maybeSingle()
        : Promise.resolve({ data: null }),
      supabase
        .from("forum_answers")
        .select("*")
        .eq("thread_id", thread.id)
        .order("is_best", { ascending: false })
        .order("upvote_count", { ascending: false })
        .order("created_at", { ascending: true }),
    ]);

  const author = authorResult.data;
  const category = categoryResult.data;
  const group = groupResult.data;
  const answers = answersResult.data ?? [];

  const answerIds = answers.map((answer) => answer.id);
  const answerAuthorIds = [...new Set(answers.map((answer) => answer.author_id))];

  const [votesResult, answerAuthorsResult, commentsResult] = await Promise.all([
    answerIds.length > 0
      ? supabase
          .from("forum_answer_votes")
          .select("answer_id")
          .eq("user_id", profile.id)
          .in("answer_id", answerIds)
      : Promise.resolve({ data: [] }),
    answerAuthorIds.length > 0
      ? supabase
          .from("profiles")
          .select("id, username, full_name, avatar_url, level")
          .in("id", answerAuthorIds)
      : Promise.resolve({ data: [] }),
    answerIds.length > 0
      ? supabase
          .from("forum_comments")
          .select("*")
          .in("answer_id", answerIds)
          .order("created_at", { ascending: true })
      : Promise.resolve({ data: [] }),
  ]);

  const votedIds = new Set(
    (votesResult.data ?? []).map((vote) => vote.answer_id),
  );
  const answerAuthorById = new Map(
    (answerAuthorsResult.data ?? []).map((user) => [user.id, user]),
  );
  const comments = commentsResult.data ?? [];
  const commentAuthorIds = [...new Set(comments.map((comment) => comment.author_id))];
  const { data: commentAuthors } =
    commentAuthorIds.length > 0
      ? await supabase
          .from("profiles")
          .select("id, full_name, avatar_url")
          .in("id", commentAuthorIds)
      : { data: [] };
  const commentAuthorById = new Map(
    (commentAuthors ?? []).map((user) => [user.id, user]),
  );

  const canManage =
    thread.author_id === profile.id || profile.role === "admin";

  return (
    <div className="space-y-6">
      <Link
        href="/forum"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Kembali ke forum
      </Link>

      <Card className="rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-1.5">
          {thread.is_solved ? (
            <Badge className="gap-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="size-3" />
              Terjawab
            </Badge>
          ) : (
            <Badge variant="secondary" className="rounded-full">
              <MessageSquare className="size-3" />
              Menunggu jawaban
            </Badge>
          )}
          {category ? (
            <Badge variant="outline" className="rounded-full">
              {category.name}
            </Badge>
          ) : null}
          {group ? (
            <Badge variant="outline" className="gap-1 rounded-full">
              <Users className="size-3" />
              {group.name}
            </Badge>
          ) : null}
        </div>

        <h1 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-balance sm:text-3xl">
          {thread.title}
        </h1>

        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <span className="flex items-center gap-2">
            <UserAvatar
              name={author?.full_name ?? "Pengguna"}
              src={author?.avatar_url}
              size="sm"
            />
            <span className="font-medium text-foreground">
              {author?.full_name ?? "Pengguna"}
            </span>
            {author?.role !== "student" ? (
              <Badge variant="secondary" className="rounded-full text-[0.65rem]">
                {author?.role === "mentor" ? "Mentor" : "Admin"}
              </Badge>
            ) : null}
          </span>
          <span>{relativeTime(thread.created_at)}</span>
          <span className="inline-flex items-center gap-1">
            <Eye className="size-3.5" />
            {thread.view_count} dilihat
          </span>
        </div>

        <div className="markdown mt-5 border-t pt-5">
          <Markdown remarkPlugins={[remarkGfm]}>{thread.body}</Markdown>
        </div>

        {canManage ? (
          <div className="mt-5 flex justify-end border-t pt-4">
            <DeleteThreadButton threadId={thread.id} />
          </div>
        ) : null}
      </Card>

      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <h2 className="font-bold">{answers.length} jawaban</h2>
          {answers.some((answer) => answer.is_best) ? (
            <Badge variant="secondary" className="gap-1 rounded-full">
              <Award className="size-3" />
              Ada jawaban terbaik
            </Badge>
          ) : null}
        </div>

        {answers.length > 0 ? (
          <ul className="space-y-4">
            {answers.map((answer) => {
              const answerAuthor = answerAuthorById.get(answer.author_id);
              const answerComments = comments.filter(
                (comment) => comment.answer_id === answer.id,
              );

              return (
                <li key={answer.id}>
                  <Card
                    className={cn(
                      "rounded-2xl p-5",
                      answer.is_best && "border-emerald-500/40 bg-emerald-500/5",
                    )}
                  >
                    <div className="flex gap-4">
                      <div className="flex flex-col items-center gap-2">
                        <VoteButton
                          answerId={answer.id}
                          threadId={thread.id}
                          initialCount={answer.upvote_count}
                          initialVoted={votedIds.has(answer.id)}
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <UserAvatar
                            name={answerAuthor?.full_name ?? "Pengguna"}
                            src={answerAuthor?.avatar_url}
                            size="sm"
                          />
                          <span className="text-sm font-semibold">
                            {answerAuthor?.full_name ?? "Pengguna"}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            Level {answerAuthor?.level ?? 1} ·{" "}
                            {relativeTime(answer.created_at)}
                          </span>
                          {answer.is_best ? (
                            <Badge className="gap-1 rounded-full bg-emerald-500/15 text-[0.65rem] text-emerald-700 dark:text-emerald-400">
                              <Award className="size-3" />
                              Terbaik
                            </Badge>
                          ) : null}
                        </div>

                        <div className="markdown mt-3">
                          <Markdown remarkPlugins={[remarkGfm]}>
                            {answer.body}
                          </Markdown>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-3 border-t pt-3">
                          <CommentForm
                            answerId={answer.id}
                            threadId={thread.id}
                            count={answerComments.length}
                          />
                          {canManage && !answer.is_best ? (
                            <MarkBestButton
                              threadId={thread.id}
                              answerId={answer.id}
                              isBest={false}
                            />
                          ) : null}
                        </div>

                        {answerComments.length > 0 ? (
                          <ul className="mt-3 space-y-2 border-l-2 pl-3">
                            {answerComments.map((comment) => {
                              const commentAuthor = commentAuthorById.get(
                                comment.author_id,
                              );
                              return (
                                <li key={comment.id} className="text-sm">
                                  <span className="font-medium">
                                    {commentAuthor?.full_name ?? "Pengguna"}
                                  </span>
                                  <span className="text-muted-foreground">
                                    {" "}
                                    · {relativeTime(comment.created_at)}
                                  </span>
                                  <p className="text-muted-foreground">
                                    {comment.body}
                                  </p>
                                </li>
                              );
                            })}
                          </ul>
                        ) : null}
                      </div>
                    </div>
                  </Card>
                </li>
              );
            })}
          </ul>
        ) : (
          <Card className="rounded-2xl border-dashed bg-muted/30 p-6 text-center text-sm text-muted-foreground">
            Belum ada jawaban. Bantu jawab jika kamu tahu!
          </Card>
        )}

        <Card className="rounded-2xl p-5 sm:p-6">
          <h2 className="font-bold">Tulis jawabanmu</h2>
          <p className="mb-4 mt-1 text-sm text-muted-foreground">
            Jelaskan dengan jelas dan sopan. Setiap jawaban mendapat +8 XP.
          </p>
          <AnswerForm threadId={thread.id} />
        </Card>
      </div>
    </div>
  );
}
