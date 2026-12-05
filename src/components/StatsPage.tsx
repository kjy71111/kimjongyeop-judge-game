import { useCallback, useEffect, useState } from 'react';
import { CASES } from '../data/cases';
import { count, fetchPdfDownloads, fetchStats, pct, type Stats } from '../lib/stats';
import { Kicker, Shell, SplitBar, VerdictBar } from './ui';

const REFRESH_MS = 30_000;

function clockText(date: Date | null): string {
  if (!date) return '—';
  return date.toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function Kpi({
  label,
  value,
  unit,
  hint,
  accent = false,
}: {
  label: string;
  value: string;
  unit?: string;
  hint?: string;
  accent?: boolean;
}) {
  return (
    <div
      className={[
        'rounded-2xl border px-3.5 py-3.5',
        accent
          ? 'border-gold-500/30 bg-gradient-to-b from-gold-500/[0.14] to-transparent'
          : 'border-white/10 bg-white/[0.04]',
      ].join(' ')}
    >
      <p className="text-[10.5px] font-medium tracking-wide text-cream-200/55">{label}</p>
      <p className="mt-1.5 flex items-baseline gap-1">
        <span
          className={[
            'font-serif text-[26px] leading-none font-bold tabular-nums',
            accent ? 'text-gold-300' : 'text-cream-50',
          ].join(' ')}
        >
          {value}
        </span>
        {unit && <span className="text-[11px] font-medium text-cream-200/50">{unit}</span>}
      </p>
      {hint && <p className="mt-1.5 text-[10.5px] leading-snug text-cream-200/40">{hint}</p>}
    </div>
  );
}

export function StatsPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [pdfDownloads, setPdfDownloads] = useState<number | null>(null);

  const load = useCallback(async () => {
    const s = await fetchStats();
    setStats(s);
    setUpdatedAt(new Date());
    setLoading(false);
  }, []);

  useEffect(() => {
    let alive = true;
    void fetchPdfDownloads().then((n) => {
      if (alive) setPdfDownloads(n);
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    /* 첫 조회는 다음 틱에 (효과 안에서 곧바로 상태를 바꾸지 않도록) */
    const kick = window.setTimeout(() => void load(), 0);
    const timer = window.setInterval(() => void load(), REFRESH_MS);
    return () => {
      window.clearTimeout(kick);
      window.clearInterval(timer);
    };
  }, [load]);

  const refresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const overallRate = stats?.avgAccuracy ?? null;
  const totalCaseAttempts = stats?.answersTotal ?? 0;

  return (
    <Shell wide>
      <header className="flex items-center justify-between gap-2">
        <Kicker>Live Stats</Kicker>
        <button
          type="button"
          onClick={() => void refresh()}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-3 py-1.5 text-[11px] font-medium text-cream-100/80 transition hover:border-gold-500/35 hover:text-gold-200"
        >
          <span aria-hidden className={refreshing ? 'inline-block animate-spin' : 'inline-block'}>
            ↻
          </span>
          새로고침
        </button>
      </header>

      <div className="animate-rise mt-4">
        <h1 className="font-serif text-[25px] leading-tight font-bold text-cream-50 sm:text-[27px]">
          판사 게임 통계
        </h1>
        <p className="mt-2 text-[12px] leading-relaxed text-cream-200/55">
          지금까지의 접속 · 풀이 · 사건별 정답률입니다.
          <br />
          <span className="text-cream-200/35">
            {clockText(updatedAt)} 기준 · 30초마다 자동 갱신
          </span>
        </p>
      </div>

      {!stats && loading && (
        <p className="mt-8 text-center text-[12px] text-cream-200/40">통계를 불러오는 중…</p>
      )}

      {!stats && !loading && (
        <div className="mt-6 rounded-2xl border border-guilty-500/30 bg-guilty-500/[0.08] p-5 text-center">
          <p className="text-[12.5px] leading-relaxed text-cream-100/80">
            통계를 불러오지 못했습니다.
            <br />
            잠시 뒤 <strong className="font-semibold text-gold-300">새로고침</strong>을 눌러 주세요.
          </p>
        </div>
      )}

      {stats && (
        <>
          <section className="animate-rise mt-5 grid grid-cols-2 gap-2.5 lg:grid-cols-4" aria-label="요약 지표">
            <Kpi label="총 접속" value={count(stats.totalVisits)} unit="회" hint="시작 화면이 열린 횟수" accent />
            <Kpi label="오늘 접속" value={count(stats.todayVisits)} unit="회" hint="한국 시간 기준 오늘" />
            <Kpi label="끝까지 푼 사람" value={count(stats.completedRuns)} unit="명" hint={`총 풀이 ${count(totalCaseAttempts)}건`} />
            <Kpi
              label="PDF 설명서 내려받기"
              value={pdfDownloads === null ? '—' : count(pdfDownloads)}
              unit="회"
              hint="설명서(PDF) 단추를 누른 횟수"
            />
            <Kpi
              label="전체 평균 정답률"
              value={String(pct(overallRate))}
              unit="%"
              hint={stats.avgScore !== null ? `평균 ${stats.avgScore}건 일치 (5건 중)` : '아직 기록 없음'}
              accent
            />
          </section>

          <section className="animate-rise mt-6" style={{ animationDelay: '80ms' }}>
            <h2 className="mb-2.5 flex items-end justify-between">
              <span className="text-[11.5px] font-semibold tracking-[0.14em] text-cream-200/50 uppercase">
                사건별 집계
              </span>
              <span className="text-[10.5px] text-cream-200/35">정답률 · 유죄/무죄 선택</span>
            </h2>

            <ul className="grid gap-2.5 lg:grid-cols-2 lg:items-start">
              {CASES.map((c) => {
                const s = stats.cases.find((x) => x.caseId === c.id) ?? null;
                const attempts = s?.attempts ?? 0;
                const rate = s && s.attempts > 0 ? pct(s.accuracy) : null;
                const guiltyShare = s && s.attempts > 0 ? pct((s.guilty / s.attempts) * 100) : null;

                return (
                  <li
                    key={c.id}
                    className="rounded-2xl border border-white/10 bg-white/[0.035] px-3.5 py-3.5"
                  >
                    <div className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-gold-500/25 bg-gold-500/10 font-serif text-[11px] font-bold text-gold-300">
                        {c.id}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[12.5px] leading-snug font-semibold text-cream-100">
                          {c.short}
                        </p>
                        <p className="mt-0.5 truncate text-[10px] text-cream-200/35">
                          {c.tag} · 대법원 {c.answer === 'guilty' ? '유죄' : '무죄'}
                        </p>
                      </div>
                      <span className="shrink-0 text-right">
                        <span className="block font-serif text-[18px] leading-none font-bold tabular-nums text-gold-300">
                          {rate === null ? '—' : `${rate}%`}
                        </span>
                        <span className="mt-1 block text-[10px] text-cream-200/40">
                          {count(attempts)}명
                        </span>
                      </span>
                    </div>

                    {rate === null ? (
                      <p className="mt-2.5 rounded-lg border border-dashed border-white/10 py-1.5 text-center text-[10.5px] text-cream-200/35">
                        아직 풀이 기록이 없습니다
                      </p>
                    ) : (
                      <>
                        <SplitBar correct={rate} className="mt-2.5 h-1.5" />
                        <div className="mt-1.5 flex items-center justify-between text-[10px] text-cream-200/50">
                          <span>
                            정답 <strong className="font-semibold text-gold-300">{rate}%</strong> ·
                            오답 <span className="text-[#e79aa8]">{100 - rate}%</span>
                          </span>
                          <span>{count(attempts - (s?.correct ?? 0))}건 오답</span>
                        </div>
                        <VerdictBar guilty={guiltyShare ?? 0} className="mt-2.5" />
                        <p className="mt-1 flex items-center justify-between text-[10px] text-cream-200/40">
                          <span>
                            유죄 <strong className="font-semibold text-[#e79aa8]">{guiltyShare}%</strong>
                          </span>
                          <span>
                            무죄 <strong className="font-semibold text-[#8fc3d4]">{100 - (guiltyShare ?? 0)}%</strong>
                          </span>
                        </p>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          <p className="mt-5 rounded-xl border border-white/8 bg-white/[0.025] px-3.5 py-3 text-[10.5px] leading-[1.7] text-cream-200/40">
            이름·전화번호·IP·쿠키 같은 개인정보는 저장하지 않습니다. 접속 횟수와 선택한 판결만 숫자로
            셉니다. 접속은 브라우저를 새로 열 때 1회로 셉니다.
          </p>
        </>
      )}

      <div className="mt-auto pt-6">
        <a
          href="#/"
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-white/12 bg-white/[0.04] px-6 py-3.5 text-[13.5px] font-semibold text-cream-100/85 transition hover:border-gold-500/30 hover:text-gold-200"
        >
          <span aria-hidden>⚖️</span> 게임으로 돌아가기
        </a>
        <p className="mt-3 text-center text-[10.5px] text-cream-200/30">
          만든 사람 · 김종엽 변호사
        </p>
      </div>
    </Shell>
  );
}
