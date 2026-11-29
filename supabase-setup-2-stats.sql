-- ============================================================================
-- ⚖️ 판사 게임 통계 — 2단계: 조회 함수만 따로 만들기
--   1단계(supabase-setup.sql)를 실행했더니 judge_game_stats() 만 빠져 있을 때
--   이 파일 하나만 실행하면 됩니다. (여러 번 실행해도 안전)
-- ============================================================================

create or replace function judge_game_stats()
returns jsonb
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_total_visits  bigint;
  v_today_visits  bigint;
  v_runs          bigint;
  v_avg_score     numeric;
  v_answers       bigint;
  v_correct       bigint;
  v_accuracy      numeric;
  v_cases         jsonb;
begin
  select coalesce(max(count), 0) into v_total_visits
    from judge_game_counters where key = 'visits';

  select coalesce(max(count), 0) into v_today_visits
    from judge_game_daily_visits
   where day = (now() at time zone 'Asia/Seoul')::date;

  select count(*), round(avg(score), 2)
    into v_runs, v_avg_score
    from judge_game_runs;

  select count(*), count(*) filter (where is_correct)
    into v_answers, v_correct
    from judge_game_case_answers;

  if v_answers = 0 then
    v_accuracy := null;
  else
    v_accuracy := round(100.0 * v_correct / v_answers, 1);
  end if;

  select coalesce(jsonb_agg(row_data order by case_id), '[]'::jsonb)
    into v_cases
    from (
      select k.case_id,
             jsonb_build_object(
               'case_id',  k.case_id,
               'answer',   k.answer,
               'attempts', coalesce(a.attempts, 0),
               'correct',  coalesce(a.correct, 0),
               'guilty',   coalesce(a.guilty, 0),
               'innocent', coalesce(a.innocent, 0),
               'accuracy', case when coalesce(a.attempts, 0) = 0 then null
                                else round(100.0 * a.correct / a.attempts, 1) end
             ) as row_data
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
    ) s;

  return jsonb_build_object(
    'total_visits',    coalesce(v_total_visits, 0),
    'today_visits',    coalesce(v_today_visits, 0),
    'completed_runs',  coalesce(v_runs, 0),
    'avg_score',       v_avg_score,
    'answers_total',   coalesce(v_answers, 0),
    'answers_correct', coalesce(v_correct, 0),
    'avg_accuracy',    v_accuracy,
    'cases',           v_cases
  );
end;
$$;

revoke all on function judge_game_stats() from public;
grant execute on function judge_game_stats() to anon, authenticated;

-- 기록 함수도 공개 키로만 부를 수 있게 정리 (이미 되어 있으면 그대로)
revoke all on function judge_game_track_visit() from public;
revoke all on function judge_game_record_answer(int, text) from public;
revoke all on function judge_game_record_run(int) from public;
grant execute on function judge_game_track_visit() to anon, authenticated;
grant execute on function judge_game_record_answer(int, text) to anon, authenticated;
grant execute on function judge_game_record_run(int) to anon, authenticated;

revoke all on judge_game_case_keys, judge_game_case_answers, judge_game_runs,
              judge_game_counters, judge_game_daily_visits from anon, authenticated;

-- 실행 확인: 아래 결과가 JSON 한 덩어리로 나오면 정상입니다.
select judge_game_stats();
