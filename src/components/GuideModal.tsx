import { useEffect, useRef } from 'react';
import { CASES, SITE, TOTAL } from '../data/cases';
import { JUDGE_TYPES } from '../data/judges';
import { Kicker } from './ui';

const STEPS = [
  { n: '01', title: '사건 읽기', body: '실제 대법원 판결을 쉬운 말로 각색한 5개 사건을 읽습니다.' },
  { n: '02', title: '유죄·무죄 선고', body: '검사와 피고인의 주장을 보고 직접 판결을 고릅니다.' },
  { n: '03', title: '대법원 실제 판결 확인', body: '1·2심과 대법원의 결론, 그리고 그 이유를 확인합니다.' },
];

const JUDGE_LIST = Object.values(JUDGE_TYPES);

/** 「1분 안내」 모달 — 시작 화면과 게임 화면 어디서든 열 수 있습니다. */
export function GuideModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    document.addEventListener('keydown', onKey, true);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panelRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey, true);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-navy-950/85 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="guide-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="animate-rise max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-white/12 bg-navy-900 px-5 pt-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-[0_-20px_60px_-20px_rgba(0,0,0,0.9)] outline-none sm:max-h-[86dvh] sm:rounded-3xl sm:px-6 sm:pb-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <Kicker>1분 안내</Kicker>
            <h2
              id="guide-title"
              className="mt-2 font-serif text-[21px] leading-snug font-bold text-cream-50"
            >
              당신이 판사라면?
            </h2>
            <p className="mt-1 text-[12px] leading-relaxed text-cream-200/65">
              실제 대법원 반전 판례 {TOTAL}건 · 3분 법정 체험
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="안내 닫기"
            className="-mr-1 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/12 bg-white/[0.05] text-[15px] text-cream-200/70 transition hover:border-white/25 hover:text-cream-50"
          >
            <span aria-hidden>✕</span>
          </button>
        </div>

        <section className="mt-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
          <h3 className="text-[10.5px] font-semibold tracking-[0.16em] text-cream-200/45 uppercase">
            게임 방법 3단계
          </h3>
          <ol className="mt-3 space-y-3">
            {STEPS.map((s) => (
              <li key={s.n} className="flex gap-3">
                <span className="mt-0.5 font-serif text-[12px] font-bold text-gold-500/90">{s.n}</span>
                <span>
                  <span className="block text-[13px] font-semibold text-cream-50">{s.title}</span>
                  <span className="mt-0.5 block text-[11.5px] leading-relaxed text-cream-200/60">
                    {s.body}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-3 rounded-2xl border border-gold-500/25 bg-gold-500/[0.07] p-4">
          <h3 className="text-[10.5px] font-semibold tracking-[0.16em] text-gold-300/70 uppercase">
            실제 대법원 판례 {TOTAL}건 기반
          </h3>
          <ul className="mt-2.5 flex flex-wrap gap-1.5">
            {CASES.map((c) => (
              <li
                key={c.id}
                className="rounded-full border border-white/10 bg-navy-950/40 px-2.5 py-1 text-[10.5px] font-medium text-cream-100/80"
              >
                {c.source.caseNo}
              </li>
            ))}
          </ul>
          <p className="mt-2.5 text-[11px] leading-relaxed text-cream-200/55">
            국가법령정보센터 판결문과 원문 대조했습니다. 각 사건의 정답(유죄·무죄)은 게임에서 직접
            확인합니다.
          </p>
        </section>

        <section className="mt-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
          <h3 className="text-[10.5px] font-semibold tracking-[0.16em] text-cream-200/45 uppercase">
            판사 유형 4종
          </h3>
          <ul className="mt-2.5 grid grid-cols-2 gap-2">
            {JUDGE_LIST.map((j) => (
              <li
                key={j.key}
                className="rounded-xl border border-white/10 bg-navy-950/35 px-2.5 py-2"
              >
                <span aria-hidden className="text-[14px]">
                  {j.icon}
                </span>
                <span className="mt-1 block text-[11.5px] leading-snug font-semibold text-cream-100">
                  {j.name}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-2.5 text-[11px] leading-relaxed text-cream-200/55">
            정답을 다 맞히는 게임이 아닙니다. 지금 드는 생각대로 판결해 보세요.
          </p>
        </section>

        <div className="sticky bottom-0 -mx-5 mt-4 space-y-2.5 border-t border-white/10 bg-navy-900 px-5 pt-3 pb-1 sm:-mx-6 sm:px-6">
          <a
            href={SITE.guidePdfUrl}
            download="당신이판사라면_게임설명서.pdf"
            data-stats-hit="pdf"
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-gold-400/45 bg-gold-500/[0.14] px-5 py-3.5 text-[14px] font-bold text-gold-200 transition hover:border-gold-300/70 hover:bg-gold-500/[0.2] active:translate-y-[1px]"
          >
            <span aria-hidden>📄</span> PDF 설명서 받기
            <span className="text-[11.5px] font-medium text-gold-200/60">(A4 2쪽)</span>
          </a>
          <p className="text-center text-[11.5px] font-semibold tracking-[0.05em] text-gold-300/80">
            {SITE.maker}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl py-2 text-[12px] font-medium text-cream-200/50 transition hover:text-cream-100"
          >
            닫고 계속하기
          </button>
        </div>
      </div>
    </div>
  );
}
