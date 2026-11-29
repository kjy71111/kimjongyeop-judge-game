-- ============================================================================
-- ⚖️ 판사 게임 통계 — 검증용 테스트 기록 지우기 (선택)
--
--   개발·화면 점검 과정에서 쌓인 기록만 지워 0에서 다시 시작하고 싶을 때 실행합니다.
--   테이블 구조와 함수는 그대로 두고 '기록'만 비웁니다. 되돌릴 수 없으니
--   실제 참여자가 생기기 전(공개 직전)에만 실행하세요.
-- ============================================================================

truncate table judge_game_case_answers restart identity;
truncate table judge_game_runs restart identity;
truncate table judge_game_daily_visits;

update judge_game_counters set count = 0 where key = 'visits';
insert into judge_game_counters (key, count) values ('visits', 0)
on conflict (key) do nothing;

-- 실행 확인: 모두 0 이 나오면 정상입니다.
select judge_game_stats();
