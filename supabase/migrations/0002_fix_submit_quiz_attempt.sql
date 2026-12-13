-- Perbaikan: variabel OUT pada submit_quiz_attempt bertabrakan dengan kolom
-- quiz_answers.question_id sehingga Postgres menolak dengan error 42702
-- ("column reference question_id is ambiguous"). Fungsi dibuat ulang dengan
-- arahan #variable_conflict use_column agar nama yang sama selalu merujuk ke kolom.
--
-- Jalankan file ini sekali di Supabase SQL Editor setelah 0001_init.sql.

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
#variable_conflict use_column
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

  insert into public.quiz_answers as qa (attempt_id, question_id, answer)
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
