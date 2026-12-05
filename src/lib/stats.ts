import type { Verdict } from '../data/cases';

/**
 * 접속·풀이·정답률 집계 클라이언트.
 *
 * - Supabase(프로젝트 sbkfiappobdgjzbtbecb)의 `judge_game_*` RPC만 호출합니다.
 * - 공개 키(publishable)만 쓰며, 테이블 직접 접근은 서버에서 막혀 있습니다.
 * - 네트워크·서버 오류는 조용히 무시합니다. 통계 때문에 게임이 멈추면 안 되니까요.
 */

const FALLBACK_URL = 'https://sbkfiappobdgjzbtbecb.supabase.co';
const FALLBACK_KEY = 'sb_publishable_w0PdwePedcbg_tVU-2xFTQ_yC5w8859';

const SUPABASE_URL = String(import.meta.env.VITE_SUPABASE_URL ?? FALLBACK_URL).replace(/\/+$/, '');
const SUPABASE_KEY = String(import.meta.env.VITE_SUPABASE_ANON_KEY ?? FALLBACK_KEY);

const VISIT_KEY = 'judge-game:visit-v1';
const TIMEOUT_MS = 7000;

export type CaseStat = {
  caseId: number;
  attempts: number;
  correct: number;
  guilty: number;
  innocent: number;
  accuracy: number | null;
};

export type Stats = {
  totalVisits: number;
  todayVisits: number;
  completedRuns: number;
  avgScore: number | null;
  answersTotal: number;
  answersCorrect: number;
  avgAccuracy: number | null;
  cases: CaseStat[];
};

function asNumber(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

function asNumberOrNull(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

async function rpc(name: string, body?: Record<string, unknown>): Promise<unknown> {
  if (!SUPABASE_URL || !SUPABASE_KEY) return null;

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body ?? {}),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const text = await res.text();
    return text ? (JSON.parse(text) as unknown) : null;
  } catch {
    /* 집계 실패는 게임 진행에 영향을 주지 않습니다 */
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

function parseCase(raw: unknown): CaseStat | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  const caseId = asNumber(o.case_id);
  if (!caseId) return null;
  return {
    caseId,
    attempts: asNumber(o.attempts),
    correct: asNumber(o.correct),
    guilty: asNumber(o.guilty),
    innocent: asNumber(o.innocent),
    accuracy: asNumberOrNull(o.accuracy),
  };
}

export function parseStats(raw: unknown): Stats | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  const cases = Array.isArray(o.cases)
    ? o.cases.map(parseCase).filter((c): c is CaseStat => c !== null)
    : [];
  return {
    totalVisits: asNumber(o.total_visits),
    todayVisits: asNumber(o.today_visits),
    completedRuns: asNumber(o.completed_runs),
    avgScore: asNumberOrNull(o.avg_score),
    answersTotal: asNumber(o.answers_total),
    answersCorrect: asNumber(o.answers_correct),
    avgAccuracy: asNumberOrNull(o.avg_accuracy),
    cases,
  };
}

/* ── 공용 집계(모든 프로그램 공통 표)에서 이 게임의 PDF 내려받기 횟수만 읽어 옵니다.
   방문은 이 게임이 이미 judge_game_track_visit 으로 따로 세고 있습니다. */
const SITE_STATS_URL = 'https://emgsfdnnuzbyoknpthmi.supabase.co';
const SITE_STATS_KEY = 'sb_publishable_dz0a1MCu6fh5H7N1RyllEw_um8ZZuYh';

function siteStatOf(site: string, kind: string): Promise<number | null> {
  return fetch(`${SITE_STATS_URL}/rest/v1/rpc/site_stats`, {
    method: 'POST',
    headers: {
      apikey: SITE_STATS_KEY,
      Authorization: `Bearer ${SITE_STATS_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ p_site: site }),
  })
    .then((r) => (r.ok ? r.json() : null))
    .then((data: unknown) => {
      if (!data || typeof data !== 'object') return null;
      const total = (data as { total?: Record<string, unknown> }).total;
      const n = total ? Number(total[kind]) : 0;
      return Number.isFinite(n) ? n : 0;
    })
    .catch(() => null);
}

/** 이 게임 설명서(PDF)를 내려받은 횟수 — 공용 집계에서 가져옵니다. */
export async function fetchPdfDownloads(): Promise<number | null> {
  return siteStatOf('judge', 'pdf');
}

let visitSent = false;

/** 시작 화면이 열릴 때 브라우저 세션당 한 번만 접속을 셉니다. */
export function recordVisitOnce() {
  if (visitSent) return;
  visitSent = true;
  try {
    if (window.sessionStorage.getItem(VISIT_KEY)) return;
    window.sessionStorage.setItem(VISIT_KEY, '1');
  } catch {
    /* 저장이 막힌 환경에서는 이번 화면 한 번만 셉니다 */
  }
  void rpc('judge_game_track_visit');
}

/** 선고 한 건을 기록하고, 그 사건의 최신 집계를 돌려받습니다. */
export async function recordAnswer(caseId: number, picked: Verdict): Promise<CaseStat | null> {
  const raw = await rpc('judge_game_record_answer', { p_case_id: caseId, p_picked: picked });
  return parseCase(raw);
}

/** 5문제를 끝까지 푼 기록(0~5점)을 남깁니다. */
export async function recordRun(score: number): Promise<void> {
  await rpc('judge_game_record_run', { p_score: score });
}

/** 전체 통계(접속·완주·사건별 정답률). */
export async function fetchStats(): Promise<Stats | null> {
  return parseStats(await rpc('judge_game_stats'));
}

/** 0~100 정수 퍼센트 (표시용) */
export function pct(value: number | null | undefined): number {
  if (value === null || value === undefined || !Number.isFinite(value)) return 0;
  return Math.round(value);
}

/** 1,234 형태 (표시용) */
export function count(value: number): string {
  return Math.max(0, Math.round(value)).toLocaleString('ko-KR');
}
