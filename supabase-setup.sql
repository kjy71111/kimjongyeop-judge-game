-- ============================================================================
-- ⚖️ 당신이 판사라면? — 접속·풀이·사건별 정답률 집계 (Supabase)
--   프로젝트: sbkfiappobdgjzbtbecb (김사부 투자비서와 같은 프로젝트)
--   테이블 이름은 모두 judge_game_ 접두사로 분리해 기존 투자비서 테이블과 섞이지 않습니다.
--
--   설계 원칙
--   - 개인을 알아볼 수 있는 값(IP·쿠키·브라우저 지문·회원 정보)은 저장하지 않습니다.
--     남는 것은 '몇 번 열렸나', '어느 사건에 무엇을 골랐나'뿐입니다.
--   - 테이블은 RLS 켜고 정책 없음 = 공개 키(anon)로 직접 읽기·쓰기 불가.
--     쓰기·읽기는 아래 security definer 함수로만 (값 검증 후 처리).
--   - 정답 여부(is_correct)는 서버가 judge_game_case_keys 의 정답표로 계산합니다.
--     (브라우저가 보낸 is_correct 를 믿지 않음)
--   - 실행은 Supabase 대시보드 → SQL Editor 에 통째로 붙여 넣고 Run. 여러 번 실행해도 안전합니다.
-- ============================================================================

-- ── 1. 사건 정답표 (서버 기준) ──────────────────────────────────────────────
create table if not exists judge_game_case_keys (
  case_id smallint primary key check (case_id between 1 and 5),
  answer  text not null check (answer in ('guilty', 'innocent'))
);

insert into judge_game_case_keys (case_id, answer) values
  (1, 'guilty'),    -- 빌린 폰을 내 것처럼 판매 (2023도18024)
  (2, 'guilty'),    -- 회칼을 든 자해 시늉 (2010도14316)
  (3, 'innocent'),  -- 몸수색을 뿌리치다 머리를 잡아당김 (2020도16556)
  (4, 'innocent'),  -- 운전연수 중 수강생 허벅지를 때림 (2024도3061)
  (5, 'innocent')   -- 성폭력 고소 전 합의금 5천만 원 요구 (2024도3794)
on conflict (case_id) do update set answer = excluded.answer;

alter table judge_game_case_keys enable row level security;

-- ── 2. 사건별 풀이 기록 (한 사건 선고 = 한 행) ──────────────────────────────
create table if not exists judge_game_case_answers (
  id         bigserial primary key,
  case_id    smallint not null references judge_game_case_keys (case_id),
  picked     text not null check (picked in ('guilty', 'innocent')),
  is_correct boolean not null,
  created_at timestamptz not null default now()
);
create index if not exists judge_game_case_answers_case_idx
  on judge_game_case_answers (case_id);

alter table judge_game_case_answers enable row level security;

-- ── 3. 5문제 끝까지 완주한 판 (점수 0~5) ────────────────────────────────────
create table if not exists judge_game_runs (
  id         bigserial primary key,
  score      smallint not null check (score between 0 and 5),
  created_at timestamptz not null default now()
);

alter table judge_game_runs enable row level security;

-- ── 4. 접속 집계 (전체 합계 + 한국 날짜별) ──────────────────────────────────
create table if not exists judge_game_counters (
  key   text primary key,
  count bigint not null default 0
);
insert into judge_game_counters (key, count) values ('visits', 0)
on conflict (key) do nothing;

create table if not exists judge_game_daily_visits (
  day   date primary key,
  count bigint not null default 0
);

alter table judge_game_counters enable row level security;
alter table judge_game_daily_visits enable row level security;

-- ── 5. 접속 1회 기록 (시작 화면 열릴 때 브라우저가 세션당 1회 호출) ─────────
create or replace function judge_game_track_visit()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update judge_game_counters set count = count + 1 where key = 'visits';

  insert into judge_game_daily_visits (day, count)
  values ((now() at time zone 'Asia/Seoul')::date, 1)
  on conflict (day) do update set count = judge_game_daily_visits.count + 1;
end;
$$;

-- ── 6. 사건 하나 선고 기록 → 그 사건의 최신 집계를 바로 돌려줌 ──────────────
--    반환: { case_id, attempts, correct, guilty, innocent, accuracy }
create or replace function judge_game_record_answer(p_case_id int, p_picked text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_answer  text;
  v_correct boolean;
  v_stats   jsonb;
begin
  if p_case_id is null or p_case_id < 1 or p_case_id > 5 then
    raise exception 'invalid case_id: %', p_case_id;
  end if;
  if p_picked is null or p_picked not in ('guilty', 'innocent') then
    raise exception 'invalid picked: %', p_picked;
  end if;

  select answer into v_answer from judge_game_case_keys where case_id = p_case_id;
  if v_answer is null then
    raise exception 'unknown case_id: %', p_case_id;
  end if;

  v_correct := (p_picked = v_answer);

  insert into judge_game_case_answers (case_id, picked, is_correct)
  values (p_case_id, p_picked, v_correct);

  select jsonb_build_object(
           'case_id',  p_case_id,
           'attempts', count(*),
           'correct',  count(*) filter (where is_correct),
           'guilty',   count(*) filter (where picked = 'guilty'),
           'innocent', count(*) filter (where picked = 'innocent'),
           'accuracy', round(100.0 * count(*) filter (where is_correct) / count(*), 1)
         )
    into v_stats
    from judge_game_case_answers
   where case_id = p_case_id;

  return v_stats;
end;
$$;

-- ── 7. 5문제 완주 기록 ─────────────────────────────────────────────────────
create or replace function judge_game_record_run(p_score int)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_score is null or p_score < 0 or p_score > 5 then
    raise exception 'invalid score: %', p_score;
  end if;
  insert into judge_game_runs (score) values (p_score);
end;
$$;

-- ── 8. 전체 통계 한 번에 (통계 페이지·결과 화면) ────────────────────────────
create or replace function judge_game_stats()
returns jsonb
language sql
security definer
set search_path = public
stable
as $$
  select jsonb_build_object(
    'total_visits',   coalesce((select count from judge_game_counters where key = 'visits'), 0),
    'today_visits',   coalesce((select count from judge_game_daily_visits
                                 where day = (now() at time zone 'Asia/Seoul')::date), 0),
    'completed_runs', (select count(*) from judge_game_runs),
    'avg_score',      (select round(avg(score), 2) from judge_game_runs),
    'answers_total',  (select count(*) from judge_game_case_answers),
    'answers_correct',(select count(*) from judge_game_case_answers where is_correct),
    'avg_accuracy',   (select case when count(*) = 0 then null
                                   else round(100.0 * count(*) filter (where is_correct) / count(*), 1) end
                         from judge_game_case_answers),
    'cases', coalesce((
      select jsonb_agg(jsonb_build_object(
               'case_id',  k.case_id,
               'answer',   k.answer,
               'attempts', coalesce(a.attempts, 0),
               'correct',  coalesce(a.correct, 0),
               'guilty',   coalesce(a.guilty, 0),
               'innocent', coalesce(a.innocent, 0),
               'accuracy', case when coalesce(a.attempts, 0) = 0 then null
                                else round(100.0 * a.correct / a.attempts, 1) end
             ) order by k.case_id)
        from judge_game_case_keys k
        left join (
          select case_id,
                 count(*) as attempts,
                 count(*) filter (where is_correct) as correct,
                 count(*) filter (where picked = 'guilty') as guilty,
                 count(*) filter (where picked = 'innocent') as innocent
            from judge_game_case_answers
           group by case_id
        ) a on a.case_id = k.case_id
    ), '[]'::jsonb)
  );
$$;

-- ── 9. 권한: 테이블 직접 접근은 막고, 위 함수만 공개 키에 허용 ──────────────
revoke all on judge_game_case_keys, judge_game_case_answers, judge_game_runs,
              judge_game_counters, judge_game_daily_visits from anon, authenticated;

revoke all on function judge_game_track_visit() from public;
revoke all on function judge_game_record_answer(int, text) from public;
revoke all on function judge_game_record_run(int) from public;
revoke all on function judge_game_stats() from public;

grant execute on function judge_game_track_visit() to anon, authenticated;
grant execute on function judge_game_record_answer(int, text) to anon, authenticated;
grant execute on function judge_game_record_run(int) to anon, authenticated;
grant execute on function judge_game_stats() to anon, authenticated;

-- ── 확인용 (실행 후 아래 두 줄 결과가 보이면 정상) ──────────────────────────
-- select judge_game_stats();
