export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = "student" | "mentor" | "admin";
export type DifficultyLevel = "beginner" | "intermediate" | "advanced";
export type ContentStatus = "draft" | "pending" | "published" | "rejected";
export type ProgressStatus = "in_progress" | "completed";
export type GroupVisibility = "public" | "private";
export type GroupRole = "owner" | "moderator" | "member";
export type MemberStatus = "pending" | "active";
export type QuestionType = "multiple_choice" | "true_false" | "short_answer";
export type EventType =
  | "material_completed"
  | "material_published"
  | "quiz_completed"
  | "quiz_perfect"
  | "answer_posted"
  | "thread_created"
  | "group_joined"
  | "streak_bonus";
export type ReportStatus = "open" | "reviewing" | "resolved" | "dismissed";
export type TargetPeriod = "daily" | "weekly" | "monthly";
export type TargetMetric = "materials" | "quizzes" | "minutes" | "points";

type InsertOf<Row, Required extends keyof Row> = Pick<Row, Required> &
  Partial<Omit<Row, Required>>;

type Table<Row, Required extends keyof Row> = {
  Row: Row;
  Insert: InsertOf<Row, Required>;
  Update: Partial<Row>;
  Relationships: [];
};

export type ProfileRow = {
  id: string;
  username: string;
  full_name: string;
  avatar_url: string | null;
  bio: string | null;
  education_level: string | null;
  interests: string[];
  role: UserRole;
  xp: number;
  level: number;
  streak_days: number;
  longest_streak: number;
  last_active_date: string | null;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export type CategoryRow = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  icon: string | null;
  color: string | null;
  sort_order: number;
  created_at: string;
}

export type MaterialRow = {
  id: string;
  author_id: string | null;
  category_id: string | null;
  title: string;
  slug: string;
  summary: string;
  content: string;
  thumbnail_url: string | null;
  difficulty: DifficultyLevel;
  estimated_minutes: number;
  status: ContentStatus;
  tags: string[];
  is_official: boolean;
  view_count: number;
  rating_avg: number;
  rating_count: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export type MaterialProgressRow = {
  user_id: string;
  material_id: string;
  status: ProgressStatus;
  seconds_spent: number;
  completed_at: string | null;
  last_read_at: string;
  created_at: string;
}

export type MaterialBookmarkRow = {
  user_id: string;
  material_id: string;
  created_at: string;
}

export type MaterialRatingRow = {
  user_id: string;
  material_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  updated_at: string;
}

export type StudyGroupRow = {
  id: string;
  owner_id: string;
  category_id: string | null;
  name: string;
  slug: string;
  description: string;
  cover_url: string | null;
  visibility: GroupVisibility;
  member_count: number;
  max_members: number | null;
  created_at: string;
  updated_at: string;
}

export type GroupMemberRow = {
  group_id: string;
  user_id: string;
  role: GroupRole;
  status: MemberStatus;
  joined_at: string;
}

export type GroupAgendaRow = {
  id: string;
  group_id: string;
  created_by: string | null;
  title: string;
  description: string | null;
  starts_at: string;
  duration_minutes: number;
  location: string | null;
  created_at: string;
}

export type GroupMaterialRow = {
  group_id: string;
  material_id: string;
  shared_by: string | null;
  created_at: string;
}

export type ForumThreadRow = {
  id: string;
  author_id: string;
  group_id: string | null;
  category_id: string | null;
  title: string;
  body: string;
  is_solved: boolean;
  is_pinned: boolean;
  best_answer_id: string | null;
  view_count: number;
  answer_count: number;
  created_at: string;
  updated_at: string;
}

export type ForumAnswerRow = {
  id: string;
  thread_id: string;
  author_id: string;
  body: string;
  is_best: boolean;
  upvote_count: number;
  created_at: string;
  updated_at: string;
}

export type ForumAnswerVoteRow = {
  answer_id: string;
  user_id: string;
  created_at: string;
}

export type ForumCommentRow = {
  id: string;
  answer_id: string;
  author_id: string;
  body: string;
  created_at: string;
}

export type ReportRow = {
  id: string;
  reporter_id: string;
  target_type: string;
  target_id: string;
  reason: string;
  details: string | null;
  status: ReportStatus;
  created_at: string;
  resolved_at: string | null;
}

export type QuizRow = {
  id: string;
  author_id: string | null;
  category_id: string | null;
  material_id: string | null;
  title: string;
  slug: string;
  description: string;
  difficulty: DifficultyLevel;
  timer_seconds: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export type QuizQuestionRow = {
  id: string;
  quiz_id: string;
  type: QuestionType;
  prompt: string;
  options: Json;
  correct_answer: Json;
  explanation: string | null;
  points: number;
  order_index: number;
  created_at: string;
}

export type QuizAttemptRow = {
  id: string;
  quiz_id: string;
  user_id: string;
  started_at: string;
  submitted_at: string | null;
  score: number;
  correct_count: number;
  total_count: number;
  time_spent_seconds: number;
  created_at: string;
}

export type QuizAnswerRow = {
  id: string;
  attempt_id: string;
  question_id: string;
  answer: Json;
  is_correct: boolean;
  points_earned: number;
}

export type NoteRow = {
  id: string;
  user_id: string;
  category_id: string | null;
  material_id: string | null;
  title: string;
  content: string;
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
}

export type StudyTargetRow = {
  id: string;
  user_id: string;
  title: string;
  metric: TargetMetric;
  target_value: number;
  period: TargetPeriod;
  is_active: boolean;
  created_at: string;
}

export type LearningEventRow = {
  id: string;
  user_id: string;
  type: EventType;
  entity_type: string | null;
  entity_id: string | null;
  points: number;
  metadata: Json;
  created_at: string;
}

export type BadgeRow = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  icon: string | null;
  points: number;
  created_at: string;
}

export type UserBadgeRow = {
  user_id: string;
  badge_id: string;
  awarded_at: string;
}

export type NotificationRow = {
  id: string;
  user_id: string;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  is_read: boolean;
  created_at: string;
}

export type LeaderboardRow = {
  rank_no: number;
  user_id: string;
  username: string;
  full_name: string;
  avatar_url: string | null;
  level: number;
  total_points: number;
}

export type PublicQuizQuestion = {
  question_id: string;
  type: QuestionType;
  prompt: string;
  options: Json;
  points: number;
  order_index: number;
}

export type QuizResultRow = {
  question_id: string;
  prompt: string;
  type: QuestionType;
  options: Json;
  correct_answer: Json;
  explanation: string | null;
  answer: Json;
  is_correct: boolean;
  points_earned: number;
};

export type Database = {
  public: {
    Tables: {
      profiles: Table<ProfileRow, "id" | "username" | "full_name">;
      categories: Table<CategoryRow, "slug" | "name">;
      materials: Table<MaterialRow, "title" | "slug">;
      material_progress: Table<MaterialProgressRow, "user_id" | "material_id">;
      material_bookmarks: Table<MaterialBookmarkRow, "user_id" | "material_id">;
      material_ratings: Table<
        MaterialRatingRow,
        "user_id" | "material_id" | "rating"
      >;
      study_groups: Table<StudyGroupRow, "owner_id" | "name" | "slug">;
      group_members: Table<GroupMemberRow, "group_id" | "user_id">;
      group_agendas: Table<GroupAgendaRow, "group_id" | "title" | "starts_at">;
      group_materials: Table<GroupMaterialRow, "group_id" | "material_id">;
      forum_threads: Table<ForumThreadRow, "author_id" | "title">;
      forum_answers: Table<ForumAnswerRow, "thread_id" | "author_id" | "body">;
      forum_answer_votes: Table<ForumAnswerVoteRow, "answer_id" | "user_id">;
      forum_comments: Table<
        ForumCommentRow,
        "answer_id" | "author_id" | "body"
      >;
      reports: Table<
        ReportRow,
        "reporter_id" | "target_type" | "target_id" | "reason"
      >;
      quizzes: Table<QuizRow, "title" | "slug">;
      quiz_questions: Table<QuizQuestionRow, "quiz_id" | "prompt">;
      quiz_attempts: Table<QuizAttemptRow, "quiz_id" | "user_id">;
      quiz_answers: Table<QuizAnswerRow, "attempt_id" | "question_id">;
      notes: Table<NoteRow, "user_id">;
      study_targets: Table<StudyTargetRow, "user_id" | "title" | "target_value">;
      learning_events: Table<LearningEventRow, "user_id" | "type">;
      badges: Table<BadgeRow, "code" | "name">;
      user_badges: Table<UserBadgeRow, "user_id" | "badge_id">;
      notifications: Table<NotificationRow, "user_id" | "type" | "title">;
    };
    Views: {
      quiz_stats: {
        Row: { quiz_id: string; question_count: number };
        Relationships: [];
      };
    };
    Functions: {
      get_leaderboard: {
        Args: { p_period?: string; p_limit?: number };
        Returns: LeaderboardRow[];
      };
      get_quiz_questions: {
        Args: { p_quiz_id: string };
        Returns: PublicQuizQuestion[];
      };
      increment_material_view: {
        Args: { p_material_id: string };
        Returns: undefined;
      };
      mark_best_answer: {
        Args: { p_thread_id: string; p_answer_id: string };
        Returns: undefined;
      };
      submit_quiz_attempt: {
        Args: {
          p_attempt_id: string;
          p_answers: Json;
          p_time_spent_seconds: number;
        };
        Returns: QuizResultRow[];
      };
    };
    Enums: {
      user_role: UserRole;
      difficulty_level: DifficultyLevel;
      content_status: ContentStatus;
      progress_status: ProgressStatus;
      group_visibility: GroupVisibility;
      group_role: GroupRole;
      member_status: MemberStatus;
      question_type: QuestionType;
      event_type: EventType;
      report_status: ReportStatus;
      target_period: TargetPeriod;
      target_metric: TargetMetric;
    };
    CompositeTypes: { [_ in never]: never };
  };
};
