-- =============================================================
-- StudyHub — Skema Inti
-- Jalankan sekali di Supabase SQL Editor pada project yang masih kosong.
-- Seluruh file dibungkus transaksi: jika ada error, semua dibatalkan.
-- =============================================================

begin;

create extension if not exists pgcrypto;
create extension if not exists pg_trgm;

-- -------------------------------------------------------------
-- ENUM
-- -------------------------------------------------------------
create type public.user_role as enum ('student', 'mentor', 'admin');
create type public.difficulty_level as enum ('beginner', 'intermediate', 'advanced');
create type public.content_status as enum ('draft', 'pending', 'published', 'rejected');
create type public.progress_status as enum ('in_progress', 'completed');
create type public.group_visibility as enum ('public', 'private');
create type public.group_role as enum ('owner', 'moderator', 'member');
create type public.member_status as enum ('pending', 'active');
create type public.question_type as enum ('multiple_choice', 'true_false', 'short_answer');
create type public.event_type as enum (
  'material_completed',
  'material_published',
  'quiz_completed',
  'quiz_perfect',
  'answer_posted',
  'thread_created',
  'group_joined',
  'streak_bonus'
);
create type public.report_status as enum ('open', 'reviewing', 'resolved', 'dismissed');
create type public.target_period as enum ('daily', 'weekly', 'monthly');
create type public.target_metric as enum ('materials', 'quizzes', 'minutes', 'points');

-- -------------------------------------------------------------
-- UTIL: updated_at
-- -------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -------------------------------------------------------------
-- PROFIL
-- -------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,24}$'),
  full_name text not null,
  avatar_url text,
  bio text,
  education_level text,
  interests text[] not null default '{}',
  role public.user_role not null default 'student',
  xp integer not null default 0 check (xp >= 0),
  level integer not null default 1 check (level >= 1),
  streak_days integer not null default 0 check (streak_days >= 0),
  longest_streak integer not null default 0 check (longest_streak >= 0),
  last_active_date date,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Buat profil otomatis saat user mendaftar
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username, full_name)
  values (
    new.id,
    coalesce(
      nullif(lower(new.raw_user_meta_data ->> 'username'), ''),
      'user_' || substr(replace(new.id::text, '-', ''), 1, 12)
    ),
    coalesce(
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'Pelajar StudyHub'
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- -------------------------------------------------------------
-- KATEGORI
-- -------------------------------------------------------------
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  icon text,
  color text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- -------------------------------------------------------------
-- MATERI
-- -------------------------------------------------------------
create table public.materials (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references public.profiles (id) on delete set null,
  category_id uuid references public.categories (id) on delete set null,
  title text not null,
  slug text not null unique,
  summary text not null default '',
  content text not null default '',
  thumbnail_url text,
  difficulty public.difficulty_level not null default 'beginner',
  estimated_minutes integer not null default 10 check (estimated_minutes > 0),
  status public.content_status not null default 'draft',
  tags text[] not null default '{}',
  is_official boolean not null default false,
  view_count integer not null default 0,
  rating_avg numeric(3, 2) not null default 0 check (rating_avg >= 0 and rating_avg <= 5),
  rating_count integer not null default 0,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index materials_status_published_idx on public.materials (status, published_at desc);
create index materials_category_idx on public.materials (category_id);
create index materials_author_idx on public.materials (author_id);
create index materials_title_trgm_idx on public.materials using gin (title gin_trgm_ops);

create trigger materials_set_updated_at
  before update on public.materials
  for each row execute function public.set_updated_at();

create table public.material_progress (
  user_id uuid not null references public.profiles (id) on delete cascade,
  material_id uuid not null references public.materials (id) on delete cascade,
  status public.progress_status not null default 'in_progress',
  seconds_spent integer not null default 0,
  completed_at timestamptz,
  last_read_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  primary key (user_id, material_id)
);

create table public.material_bookmarks (
  user_id uuid not null references public.profiles (id) on delete cascade,
  material_id uuid not null references public.materials (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, material_id)
);

create table public.material_ratings (
  user_id uuid not null references public.profiles (id) on delete cascade,
  material_id uuid not null references public.materials (id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, material_id)
);

create trigger material_ratings_set_updated_at
  before update on public.material_ratings
  for each row execute function public.set_updated_at();

-- -------------------------------------------------------------
-- KELOMPOK BELAJAR
-- -------------------------------------------------------------
create table public.study_groups (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  category_id uuid references public.categories (id) on delete set null,
  name text not null,
  slug text not null unique,
  description text not null default '',
  cover_url text,
  visibility public.group_visibility not null default 'public',
  member_count integer not null default 0,
  max_members integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index study_groups_visibility_idx on public.study_groups (visibility);
create index study_groups_category_idx on public.study_groups (category_id);

create trigger study_groups_set_updated_at
  before update on public.study_groups
  for each row execute function public.set_updated_at();

create table public.group_members (
  group_id uuid not null references public.study_groups (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role public.group_role not null default 'member',
  status public.member_status not null default 'active',
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

create index group_members_user_idx on public.group_members (user_id, status);

create table public.group_agendas (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.study_groups (id) on delete cascade,
  created_by uuid references public.profiles (id) on delete set null,
  title text not null,
  description text,
  starts_at timestamptz not null,
  duration_minutes integer not null default 60 check (duration_minutes > 0),
  location text,
  created_at timestamptz not null default now()
);

create index group_agendas_group_idx on public.group_agendas (group_id, starts_at);

create table public.group_materials (
  group_id uuid not null references public.study_groups (id) on delete cascade,
  material_id uuid not null references public.materials (id) on delete cascade,
  shared_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (group_id, material_id)
);

-- -------------------------------------------------------------
-- FORUM DISKUSI
-- -------------------------------------------------------------
create table public.forum_threads (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles (id) on delete cascade,
  group_id uuid references public.study_groups (id) on delete cascade,
  category_id uuid references public.categories (id) on delete set null,
  title text not null,
  body text not null default '',
  is_solved boolean not null default false,
  is_pinned boolean not null default false,
  best_answer_id uuid,
  view_count integer not null default 0,
  answer_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index forum_threads_group_idx on public.forum_threads (group_id, created_at desc);
create index forum_threads_global_idx on public.forum_threads (created_at desc) where group_id is null;
create index forum_threads_title_trgm_idx on public.forum_threads using gin (title gin_trgm_ops);

create trigger forum_threads_set_updated_at
  before update on public.forum_threads
  for each row execute function public.set_updated_at();

create table public.forum_answers (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.forum_threads (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  body text not null,
  is_best boolean not null default false,
  upvote_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index forum_answers_thread_idx on public.forum_answers (thread_id, created_at);

create trigger forum_answers_set_updated_at
  before update on public.forum_answers
  for each row execute function public.set_updated_at();

alter table public.forum_threads
  add constraint forum_threads_best_answer_fk
  foreign key (best_answer_id) references public.forum_answers (id) on delete set null;

create table public.forum_answer_votes (
  answer_id uuid not null references public.forum_answers (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (answer_id, user_id)
);

create table public.forum_comments (
  id uuid primary key default gen_random_uuid(),
  answer_id uuid not null references public.forum_answers (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

create index forum_comments_answer_idx on public.forum_comments (answer_id, created_at);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  target_type text not null check (target_type in ('material', 'thread', 'answer', 'comment', 'user')),
  target_id uuid not null,
  reason text not null,
  details text,
  status public.report_status not null default 'open',
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

-- -------------------------------------------------------------
-- KUIS
-- -------------------------------------------------------------
create table public.quizzes (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references public.profiles (id) on delete set null,
  category_id uuid references public.categories (id) on delete set null,
  material_id uuid references public.materials (id) on delete set null,
  title text not null,
  slug text not null unique,
  description text not null default '',
  difficulty public.difficulty_level not null default 'beginner',
  timer_seconds integer not null default 600 check (timer_seconds >= 0),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger quizzes_set_updated_at
  before update on public.quizzes
  for each row execute function public.set_updated_at();

create table public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes (id) on delete cascade,
  type public.question_type not null default 'multiple_choice',
  prompt text not null,
  options jsonb not null default '[]'::jsonb,
  correct_answer jsonb not null default '{}'::jsonb,
  explanation text,
  points integer not null default 1 check (points > 0),
  order_index integer not null default 0,
  created_at timestamptz not null default now()
);

create index quiz_questions_quiz_idx on public.quiz_questions (quiz_id, order_index);

create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  score numeric(5, 2) not null default 0,
  correct_count integer not null default 0,
  total_count integer not null default 0,
  time_spent_seconds integer not null default 0,
  created_at timestamptz not null default now()
);

create index quiz_attempts_user_idx on public.quiz_attempts (user_id, created_at desc);
create index quiz_attempts_quiz_idx on public.quiz_attempts (quiz_id);

create table public.quiz_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.quiz_attempts (id) on delete cascade,
  question_id uuid not null references public.quiz_questions (id) on delete cascade,
  answer jsonb not null default '{}'::jsonb,
  is_correct boolean not null default false,
  points_earned integer not null default 0,
  unique (attempt_id, question_id)
);

-- -------------------------------------------------------------
-- CATATAN
-- -------------------------------------------------------------
create table public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  category_id uuid references public.categories (id) on delete set null,
  material_id uuid references public.materials (id) on delete set null,
  title text not null default 'Catatan tanpa judul',
  content text not null default '',
  is_pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index notes_user_idx on public.notes (user_id, updated_at desc);

create trigger notes_set_updated_at
  before update on public.notes
  for each row execute function public.set_updated_at();

create table public.study_targets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  metric public.target_metric not null default 'materials',
  target_value integer not null check (target_value > 0),
  period public.target_period not null default 'weekly',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- -------------------------------------------------------------
-- AKTIVITAS, POIN, BADGE, NOTIFIKASI
-- -------------------------------------------------------------
create table public.learning_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  type public.event_type not null,
  entity_type text,
  entity_id uuid,
  points integer not null default 0,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index learning_events_user_idx on public.learning_events (user_id, created_at desc);
create index learning_events_created_idx on public.learning_events (created_at desc);

create table public.badges (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  description text,
  icon text,
  points integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.user_badges (
  user_id uuid not null references public.profiles (id) on delete cascade,
  badge_id uuid not null references public.badges (id) on delete cascade,
  awarded_at timestamptz not null default now(),
  primary key (user_id, badge_id)
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  type text not null,
  title text not null,
  body text,
  link text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index notifications_user_idx on public.notifications (user_id, is_read, created_at desc);

-- -------------------------------------------------------------
-- FUNGSI BANTU (digunakan oleh RLS)
-- -------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.is_group_public(p_group_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.study_groups
    where id = p_group_id and visibility = 'public'
  );
$$;

create or replace function public.is_group_member(p_group_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.group_members
    where group_id = p_group_id
      and user_id = auth.uid()
      and status = 'active'
  );
$$;

create or replace function public.is_group_participant(p_group_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.group_members
    where group_id = p_group_id
      and user_id = auth.uid()
  );
$$;

create or replace function public.is_group_manager(p_group_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.study_groups
    where id = p_group_id and owner_id = auth.uid()
  ) or exists (
    select 1 from public.group_members
    where group_id = p_group_id
      and user_id = auth.uid()
      and status = 'active'
      and role in ('owner', 'moderator')
  );
$$;

create or replace function public.can_view_group(p_group_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_group_public(p_group_id)
      or public.is_group_member(p_group_id)
      or public.is_group_manager(p_group_id)
      or public.is_admin();
$$;

create or replace function public.can_view_thread(p_thread_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.forum_threads t
    where t.id = p_thread_id
      and (t.group_id is null or public.can_view_group(t.group_id))
  );
$$;

-- -------------------------------------------------------------
-- TRIGGER: hitungan & agregasi
-- -------------------------------------------------------------
create or replace function public.sync_group_member_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_group_id uuid := coalesce(new.group_id, old.group_id);
begin
  update public.study_groups g
  set member_count = (
    select count(*) from public.group_members m
    where m.group_id = v_group_id and m.status = 'active'
  )
  where g.id = v_group_id;
  return null;
end;
$$;

create trigger group_members_sync_count
  after insert or update of status or delete on public.group_members
  for each row execute function public.sync_group_member_count();

create or replace function public.sync_thread_answer_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_thread_id uuid := coalesce(new.thread_id, old.thread_id);
begin
  update public.forum_threads t
  set answer_count = (
    select count(*) from public.forum_answers a where a.thread_id = v_thread_id
  )
  where t.id = v_thread_id;
  return null;
end;
$$;

create trigger forum_answers_sync_count
  after insert or delete on public.forum_answers
  for each row execute function public.sync_thread_answer_count();

create or replace function public.sync_answer_upvotes()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_answer_id uuid := coalesce(new.answer_id, old.answer_id);
begin
  update public.forum_answers a
  set upvote_count = (select count(*) from public.forum_answer_votes v where v.answer_id = v_answer_id)
  where a.id = v_answer_id;
  return null;
end;
$$;

create trigger forum_answer_votes_sync
  after insert or delete on public.forum_answer_votes
  for each row execute function public.sync_answer_upvotes();

create or replace function public.sync_material_rating()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_material_id uuid := coalesce(new.material_id, old.material_id);
begin
  update public.materials m
  set rating_count = (select count(*) from public.material_ratings r where r.material_id = v_material_id),
      rating_avg = coalesce(
        (select round(avg(r.rating)::numeric, 2) from public.material_ratings r where r.material_id = v_material_id),
        0
      )
  where m.id = v_material_id;
  return null;
end;
$$;

create trigger material_ratings_sync
  after insert or update of rating or delete on public.material_ratings
  for each row execute function public.sync_material_rating();

-- Poin, level, dan streak dari learning_events
create or replace function public.apply_learning_event()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profile public.profiles;
  v_today date;
  v_streak integer;
begin
  v_today := (coalesce(new.created_at, now()) at time zone 'Asia/Jakarta')::date;

  select * into v_profile from public.profiles where id = new.user_id for update;
  if not found then
    return new;
  end if;

  v_streak := v_profile.streak_days;
  if v_profile.last_active_date is null or v_profile.last_active_date < v_today then
    if v_profile.last_active_date = v_today - 1 then
      v_streak := v_profile.streak_days + 1;
    else
      v_streak := 1;
    end if;
  end if;

  update public.profiles p
  set xp = p.xp + greatest(new.points, 0),
      level = 1 + floor(sqrt((p.xp + greatest(new.points, 0)) / 100.0))::integer,
      streak_days = v_streak,
      longest_streak = greatest(p.longest_streak, v_streak),
      last_active_date = v_today,
      updated_at = now()
  where p.id = new.user_id;

  return new;
end;
$$;

create trigger learning_events_apply
  after insert on public.learning_events
  for each row execute function public.apply_learning_event();

-- -------------------------------------------------------------
-- ROW LEVEL SECURITY
-- -------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.materials enable row level security;
alter table public.material_progress enable row level security;
alter table public.material_bookmarks enable row level security;
alter table public.material_ratings enable row level security;
alter table public.study_groups enable row level security;
alter table public.group_members enable row level security;
alter table public.group_agendas enable row level security;
alter table public.group_materials enable row level security;
alter table public.forum_threads enable row level security;
alter table public.forum_answers enable row level security;
alter table public.forum_answer_votes enable row level security;
alter table public.forum_comments enable row level security;
alter table public.reports enable row level security;
alter table public.quizzes enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.quiz_answers enable row level security;
alter table public.notes enable row level security;
alter table public.study_targets enable row level security;
alter table public.learning_events enable row level security;
alter table public.badges enable row level security;
alter table public.user_badges enable row level security;
alter table public.notifications enable row level security;

-- profiles
create policy "profiles_read_all" on public.profiles
  for select using (true);
create policy "profiles_insert_self" on public.profiles
  for insert with check (id = auth.uid());
create policy "profiles_update_self" on public.profiles
  for update using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());
create policy "profiles_delete_admin" on public.profiles
  for delete using (public.is_admin());

-- categories
create policy "categories_read_all" on public.categories
  for select using (true);
create policy "categories_admin_write" on public.categories
  for all using (public.is_admin()) with check (public.is_admin());

-- materials
create policy "materials_read" on public.materials
  for select using (
    status = 'published' or author_id = auth.uid() or public.is_admin()
  );
create policy "materials_insert_own" on public.materials
  for insert with check (author_id = auth.uid());
create policy "materials_update_own" on public.materials
  for update using (author_id = auth.uid() or public.is_admin())
  with check (author_id = auth.uid() or public.is_admin());
create policy "materials_delete_own" on public.materials
  for delete using (author_id = auth.uid() or public.is_admin());

-- material_progress
create policy "progress_read_own" on public.material_progress
  for select using (user_id = auth.uid() or public.is_admin());
create policy "progress_write_own" on public.material_progress
  for insert with check (user_id = auth.uid());
create policy "progress_update_own" on public.material_progress
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "progress_delete_own" on public.material_progress
  for delete using (user_id = auth.uid());

-- material_bookmarks
create policy "bookmarks_read_own" on public.material_bookmarks
  for select using (user_id = auth.uid());
create policy "bookmarks_insert_own" on public.material_bookmarks
  for insert with check (user_id = auth.uid());
create policy "bookmarks_delete_own" on public.material_bookmarks
  for delete using (user_id = auth.uid());

-- material_ratings
create policy "ratings_read_all" on public.material_ratings
  for select using (true);
create policy "ratings_insert_own" on public.material_ratings
  for insert with check (user_id = auth.uid());
create policy "ratings_update_own" on public.material_ratings
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "ratings_delete_own" on public.material_ratings
  for delete using (user_id = auth.uid() or public.is_admin());

-- study_groups
create policy "groups_read_visible" on public.study_groups
  for select using (
    visibility = 'public'
    or owner_id = auth.uid()
    or public.is_group_participant(id)
    or public.is_admin()
  );
create policy "groups_insert_own" on public.study_groups
  for insert with check (owner_id = auth.uid());
create policy "groups_update_manager" on public.study_groups
  for update using (owner_id = auth.uid() or public.is_group_manager(id) or public.is_admin())
  with check (owner_id = auth.uid() or public.is_group_manager(id) or public.is_admin());
create policy "groups_delete_owner" on public.study_groups
  for delete using (owner_id = auth.uid() or public.is_admin());

-- group_members
create policy "group_members_read" on public.group_members
  for select using (
    user_id = auth.uid()
    or public.is_group_participant(group_id)
    or public.is_admin()
  );
create policy "group_members_insert" on public.group_members
  for insert with check (
    user_id = auth.uid()
    and (
      (public.is_group_public(group_id) and status = 'active' and role = 'member')
      or (not public.is_group_public(group_id) and status = 'pending' and role = 'member')
    )
  );
create policy "group_members_manager_insert" on public.group_members
  for insert with check (public.is_group_manager(group_id) or public.is_admin());
create policy "group_members_update_manager" on public.group_members
  for update using (
    public.is_group_manager(group_id) or public.is_admin() or user_id = auth.uid()
  )
  with check (public.is_group_manager(group_id) or public.is_admin() or user_id = auth.uid());
create policy "group_members_delete" on public.group_members
  for delete using (
    user_id = auth.uid() or public.is_group_manager(group_id) or public.is_admin()
  );

-- group_agendas
create policy "agendas_read" on public.group_agendas
  for select using (public.can_view_group(group_id) or public.is_admin());
create policy "agendas_manager_write" on public.group_agendas
  for all using (public.is_group_manager(group_id) or public.is_admin())
  with check (public.is_group_manager(group_id) or public.is_admin());

-- group_materials
create policy "group_materials_read" on public.group_materials
  for select using (public.can_view_group(group_id) or public.is_admin());
create policy "group_materials_insert" on public.group_materials
  for insert with check (public.is_group_member(group_id) or public.is_group_manager(group_id));
create policy "group_materials_delete" on public.group_materials
  for delete using (
    shared_by = auth.uid() or public.is_group_manager(group_id) or public.is_admin()
  );

-- forum_threads
create policy "threads_read" on public.forum_threads
  for select using (group_id is null or public.can_view_group(group_id) or public.is_admin());
create policy "threads_insert" on public.forum_threads
  for insert with check (
    author_id = auth.uid() and (group_id is null or public.can_view_group(group_id))
  );
create policy "threads_update" on public.forum_threads
  for update using (
    author_id = auth.uid() or public.is_admin() or (group_id is not null and public.is_group_manager(group_id))
  )
  with check (
    author_id = auth.uid() or public.is_admin() or (group_id is not null and public.is_group_manager(group_id))
  );
create policy "threads_delete" on public.forum_threads
  for delete using (author_id = auth.uid() or public.is_admin());

-- forum_answers
create policy "answers_read" on public.forum_answers
  for select using (public.can_view_thread(thread_id));
create policy "answers_insert" on public.forum_answers
  for insert with check (author_id = auth.uid() and public.can_view_thread(thread_id));
create policy "answers_update" on public.forum_answers
  for update using (author_id = auth.uid() or public.is_admin())
  with check (author_id = auth.uid() or public.is_admin());
create policy "answers_delete" on public.forum_answers
  for delete using (author_id = auth.uid() or public.is_admin());

-- forum_answer_votes
create policy "votes_read_all" on public.forum_answer_votes
  for select using (true);
create policy "votes_insert_own" on public.forum_answer_votes
  for insert with check (user_id = auth.uid());
create policy "votes_delete_own" on public.forum_answer_votes
  for delete using (user_id = auth.uid());

-- forum_comments
create policy "comments_read" on public.forum_comments
  for select using (
    exists (
      select 1 from public.forum_answers a
      where a.id = answer_id and public.can_view_thread(a.thread_id)
    )
  );
create policy "comments_insert" on public.forum_comments
  for insert with check (
    author_id = auth.uid()
    and exists (
      select 1 from public.forum_answers a
      where a.id = answer_id and public.can_view_thread(a.thread_id)
    )
  );
create policy "comments_delete" on public.forum_comments
  for delete using (author_id = auth.uid() or public.is_admin());

-- reports
create policy "reports_insert_own" on public.reports
  for insert with check (reporter_id = auth.uid());
create policy "reports_read_own_or_admin" on public.reports
  for select using (reporter_id = auth.uid() or public.is_admin());
create policy "reports_update_admin" on public.reports
  for update using (public.is_admin()) with check (public.is_admin());

-- quizzes
create policy "quizzes_read" on public.quizzes
  for select using (is_published or author_id = auth.uid() or public.is_admin());
create policy "quizzes_insert_own" on public.quizzes
  for insert with check (author_id = auth.uid());
create policy "quizzes_update_own" on public.quizzes
  for update using (author_id = auth.uid() or public.is_admin())
  with check (author_id = auth.uid() or public.is_admin());
create policy "quizzes_delete_own" on public.quizzes
  for delete using (author_id = auth.uid() or public.is_admin());

-- quiz_questions: kunci jawaban hanya untuk pembuat/admin (peserta lewat RPC)
create policy "questions_read_author" on public.quiz_questions
  for select using (
    exists (
      select 1 from public.quizzes q
      where q.id = quiz_id and (q.author_id = auth.uid() or public.is_admin())
    )
  );
create policy "questions_write_author" on public.quiz_questions
  for all using (
    exists (
      select 1 from public.quizzes q
      where q.id = quiz_id and (q.author_id = auth.uid() or public.is_admin())
    )
  )
  with check (
    exists (
      select 1 from public.quizzes q
      where q.id = quiz_id and (q.author_id = auth.uid() or public.is_admin())
    )
  );

-- quiz_attempts
create policy "attempts_read_own" on public.quiz_attempts
  for select using (user_id = auth.uid() or public.is_admin());
create policy "attempts_insert_own" on public.quiz_attempts
  for insert with check (user_id = auth.uid());
create policy "attempts_update_own" on public.quiz_attempts
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "attempts_delete_own" on public.quiz_attempts
  for delete using (user_id = auth.uid());

-- quiz_answers
create policy "quiz_answers_read_own" on public.quiz_answers
  for select using (
    exists (
      select 1 from public.quiz_attempts a
      where a.id = attempt_id and (a.user_id = auth.uid() or public.is_admin())
    )
  );
create policy "quiz_answers_write_own" on public.quiz_answers
  for all using (
    exists (
      select 1 from public.quiz_attempts a
      where a.id = attempt_id and a.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.quiz_attempts a
      where a.id = attempt_id and a.user_id = auth.uid()
    )
  );

-- notes
create policy "notes_read_own" on public.notes
  for select using (user_id = auth.uid());
create policy "notes_insert_own" on public.notes
  for insert with check (user_id = auth.uid());
create policy "notes_update_own" on public.notes
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "notes_delete_own" on public.notes
  for delete using (user_id = auth.uid());

-- study_targets
create policy "targets_read_own" on public.study_targets
  for select using (user_id = auth.uid());
create policy "targets_write_own" on public.study_targets
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- learning_events: hanya baca milik sendiri; penulisan lewat server (service role)
create policy "events_read_own" on public.learning_events
  for select using (user_id = auth.uid() or public.is_admin());

-- badges
create policy "badges_read_all" on public.badges
  for select using (true);
create policy "badges_admin_write" on public.badges
  for all using (public.is_admin()) with check (public.is_admin());

create policy "user_badges_read_all" on public.user_badges
  for select using (true);

-- notifications
create policy "notifications_read_own" on public.notifications
  for select using (user_id = auth.uid());
create policy "notifications_update_own" on public.notifications
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "notifications_delete_own" on public.notifications
  for delete using (user_id = auth.uid());

-- -------------------------------------------------------------
-- RPC
-- -------------------------------------------------------------
create or replace function public.get_leaderboard(
  p_period text default 'all',
  p_limit integer default 20
)
returns table (
  rank_no bigint,
  user_id uuid,
  username text,
  full_name text,
  avatar_url text,
  level integer,
  total_points bigint
)
language sql
stable
security definer
set search_path = public
as $$
  with aggregated as (
    select
      le.user_id as uid,
      sum(le.points)::bigint as points
    from public.learning_events le
    where case
      when p_period = 'week' then le.created_at >= date_trunc('week', now())
      when p_period = 'month' then le.created_at >= date_trunc('month', now())
      else true
    end
    group by le.user_id
  )
  select
    row_number() over (order by a.points desc, p.xp desc) as rank_no,
    p.id,
    p.username,
    p.full_name,
    p.avatar_url,
    p.level,
    a.points
  from aggregated a
  join public.profiles p on p.id = a.uid
  order by a.points desc, p.xp desc
  limit greatest(1, least(coalesce(p_limit, 20), 100));
$$;

-- Soal kuis tanpa kunci jawaban, untuk peserta
create or replace function public.get_quiz_questions(p_quiz_id uuid)
returns table (
  question_id uuid,
  type public.question_type,
  prompt text,
  options jsonb,
  points integer,
  order_index integer
)
language sql
stable
security definer
set search_path = public
as $$
  select q.id, q.type, q.prompt, q.options, q.points, q.order_index
  from public.quiz_questions q
  join public.quizzes z on z.id = q.quiz_id
  where q.quiz_id = p_quiz_id
    and z.is_published = true
  order by q.order_index asc;
$$;

grant execute on function public.get_leaderboard(text, integer) to anon, authenticated;
grant execute on function public.get_quiz_questions(uuid) to authenticated;

-- Menambah jumlah pembaca materi (dipanggil dari server)
create or replace function public.increment_material_view(p_material_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.materials
  set view_count = view_count + 1
  where id = p_material_id and status = 'published';
$$;

grant execute on function public.increment_material_view(uuid) to anon, authenticated;

-- Menandai jawaban terbaik (hanya penulis diskusi / admin)
create or replace function public.mark_best_answer(p_thread_id uuid, p_answer_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_author_id uuid;
begin
  if not exists (
    select 1 from public.forum_threads
    where id = p_thread_id
      and (author_id = auth.uid() or public.is_admin())
  ) then
    raise exception 'Tidak berhak menandai jawaban terbaik';
  end if;

  if not exists (
    select 1 from public.forum_answers
    where id = p_answer_id and thread_id = p_thread_id
  ) then
    raise exception 'Jawaban tidak ditemukan';
  end if;

  update public.forum_answers
  set is_best = false
  where thread_id = p_thread_id;

  update public.forum_answers
  set is_best = true
  where id = p_answer_id;

  update public.forum_threads
  set best_answer_id = p_answer_id, is_solved = true
  where id = p_thread_id;

  select author_id into v_author_id
  from public.forum_answers
  where id = p_answer_id;

  insert into public.learning_events (user_id, type, entity_type, entity_id, points, metadata)
  values (
    v_author_id,
    'answer_posted',
    'answer',
    p_answer_id,
    15,
    jsonb_build_object('best_answer', true)
  );
end;
$$;

grant execute on function public.mark_best_answer(uuid, uuid) to authenticated;

-- Ringkasan jumlah soal per kuis (tanpa membocorkan kunci jawaban)
create or replace view public.quiz_stats as
select quiz_id, count(*)::integer as question_count
from public.quiz_questions
group by quiz_id;

grant select on public.quiz_stats to anon, authenticated;

-- Mengirim jawaban kuis, menilai, dan menyimpan hasil
create or replace function public.submit_quiz_attempt(
  p_attempt_id uuid,
  p_answers jsonb,
  p_time_spent_seconds integer
)
returns table (
  question_id uuid,
  prompt text,
  type public.question_type,
  options jsonb,
  correct_answer jsonb,
  explanation text,
  answer jsonb,
  is_correct boolean,
  points_earned integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid;
  v_quiz uuid;
  v_submitted timestamptz;
  v_total integer;
  v_correct integer;
  v_points integer;
  v_score numeric;
begin
  select a.user_id, a.quiz_id, a.submitted_at
  into v_user, v_quiz, v_submitted
  from public.quiz_attempts a
  where a.id = p_attempt_id;

  if v_user is null or v_user <> auth.uid() then
    raise exception 'Attempt tidak valid';
  end if;

  if v_submitted is not null then
    raise exception 'Kuis sudah dikirim';
  end if;

  insert into public.quiz_answers (attempt_id, question_id, answer)
  select p_attempt_id, q.id, coalesce(p_answers -> q.id::text, '{}'::jsonb)
  from public.quiz_questions q
  where q.quiz_id = v_quiz
  on conflict (attempt_id, question_id) do update
    set answer = excluded.answer;

  update public.quiz_answers a
  set is_correct = case
        when q.type = 'multiple_choice' then
          lower(coalesce(a.answer ->> 'optionId', '')) = lower(coalesce(q.correct_answer ->> 'optionId', ''))
        when q.type = 'true_false' then
          lower(coalesce(a.answer ->> 'value', '')) = lower(coalesce(q.correct_answer ->> 'value', ''))
        when q.type = 'short_answer' then
          exists (
            select 1
            from jsonb_array_elements_text(coalesce(q.correct_answer -> 'accepted', '[]'::jsonb)) as accepted(value)
            where lower(trim(accepted.value)) = lower(trim(coalesce(a.answer ->> 'value', '')))
          )
        else false
      end,
      points_earned = case
        when q.type = 'multiple_choice' then
          case when lower(coalesce(a.answer ->> 'optionId', '')) = lower(coalesce(q.correct_answer ->> 'optionId', '')) then q.points else 0 end
        when q.type = 'true_false' then
          case when lower(coalesce(a.answer ->> 'value', '')) = lower(coalesce(q.correct_answer ->> 'value', '')) then q.points else 0 end
        when q.type = 'short_answer' then
          case when exists (
            select 1
            from jsonb_array_elements_text(coalesce(q.correct_answer -> 'accepted', '[]'::jsonb)) as accepted(value)
            where lower(trim(accepted.value)) = lower(trim(coalesce(a.answer ->> 'value', '')))
          ) then q.points else 0 end
        else 0
      end
  from public.quiz_questions q
  where a.question_id = q.id
    and a.attempt_id = p_attempt_id;

  select count(*)::integer,
         count(*) filter (where a.is_correct)::integer,
         coalesce(sum(a.points_earned), 0)::integer
  into v_total, v_correct, v_points
  from public.quiz_answers a
  where a.attempt_id = p_attempt_id;

  v_score := round((v_correct::numeric / greatest(v_total, 1)) * 100, 2);

  update public.quiz_attempts
  set submitted_at = now(),
      score = v_score,
      correct_count = v_correct,
      total_count = v_total,
      time_spent_seconds = greatest(coalesce(p_time_spent_seconds, 0), 0)
  where id = p_attempt_id;

  insert into public.learning_events (user_id, type, entity_type, entity_id, points, metadata)
  values (
    v_user,
    'quiz_completed',
    'quiz',
    v_quiz,
    20,
    jsonb_build_object('score', v_score, 'correct', v_correct, 'total', v_total)
  );

  if v_total > 0 and v_correct = v_total then
    insert into public.learning_events (user_id, type, entity_type, entity_id, points, metadata)
    values (
      v_user,
      'quiz_perfect',
      'quiz',
      v_quiz,
      25,
      jsonb_build_object('score', v_score)
    );
  end if;

  return query
  select q.id,
         q.prompt,
         q.type,
         q.options,
         q.correct_answer,
         q.explanation,
         a.answer,
         a.is_correct,
         a.points_earned
  from public.quiz_answers a
  join public.quiz_questions q on q.id = a.question_id
  where a.attempt_id = p_attempt_id
  order by q.order_index asc;
end;
$$;

grant execute on function public.submit_quiz_attempt(uuid, jsonb, integer) to authenticated;

-- -------------------------------------------------------------
-- STORAGE
-- -------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars', 'avatars', true, 2097152, array['image/png', 'image/jpeg', 'image/webp']),
  ('covers', 'covers', true, 5242880, array['image/png', 'image/jpeg', 'image/webp']),
  ('attachments', 'attachments', true, 10485760, array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'application/pdf'])
on conflict (id) do nothing;

create policy "storage_public_read" on storage.objects
  for select using (bucket_id in ('avatars', 'covers', 'attachments'));

create policy "storage_own_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id in ('avatars', 'covers', 'attachments')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "storage_own_update" on storage.objects
  for update to authenticated
  using (
    bucket_id in ('avatars', 'covers', 'attachments')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "storage_own_delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id in ('avatars', 'covers', 'attachments')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

commit;
