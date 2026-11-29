import { useEffect, useMemo, useState } from 'react';
import { CASES, SITE, TOTAL, type Verdict } from '../data/cases';
import { matchRate, pickJudgeType } from '../data/judges';
import { GhostButton, Kicker, PrimaryButton, Shell } from './ui';

type Props = {
  answers: Verdict[];
  onRestart: () => void;
};

export function ResultScreen({ answers, onRestart }: Props) {
  const correct = useMemo(
    () => answers.filter((a, i) => a === CASES[i].answer).length,
    [answers],
  );
  const guiltyCount = answers.filter((a) => a === 'guilty').length;
  const rate = matchRate(correct);
  const judge = pickJudgeType(correct, guiltyCount);
  const [shown, setShown] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 900);
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(Math.round(rate * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [rate]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  async function share() {
    const url = window.location.origin + window.location.pathname;
    const text = `⚖️ 당신이 판사라면?\n대법원 판결 ${TOTAL}건 중 ${correct}건과 같은 판결을 했습니다 (${rate}%).\n나의 판사 유형: ${judge.name}\n${url}`;

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: '⚖️ 당신이 판사라면?',
          text,
        });
        return;
      } catch {
        /* 사용자가 공유를 닫은 경우 등 — 클립보드로 넘어갑니다 */
      }
    }

    try {
      await navigator.clipboard.writeText(text);
      setToast('결과를 복사했어요. 붙여넣기 해 보세요.');
    } catch {
      setToast('복사가 막혀 있어요. 주소창의 링크를 공유해 주세요.');
    }
  }

  return (
    <Shell>
      <header className="flex items-center justify-between">
        <Kicker>Final Verdict</Kicker>
        <span className="rounded-full border border-white/10 px-2.5 py-1 text-[10.5px] text-cream-200/55">
          {TOTAL}개 사건 완료
        </span>
      </header>

      <div className="animate-rise mt-6 text-center">
        <p className="text-[12px] tracking-wide text-cream-200/55">대법원 싱크로율</p>
        <div
          className="relative mx-auto mt-4 grid h-[172px] w-[172px] place-items-center rounded-full"
          style={{
            background: `conic-gradient(var(--color-gold-400) ${shown * 3.6}deg, rgba(255,255,255,0.09) 0deg)`,
          }}
        >
          <div className="grid h-[142px] w-[142px] place-items-center rounded-full bg-navy-950">
            <div>
              <div className="font-serif text-[42px] leading-none font-bold text-gold-300">
                {shown}
                <span className="text-[19px]">%</span>
              </div>
              <div className="mt-2 text-[11px] text-cream-200/55">
                {TOTAL}건 중 <strong className="font-semibold text-cream-100">{correct}건</strong> 일치
              </div>
            </div>
          </div>
        </div>
      </div>

      <section
        className="animate-rise mt-7 rounded-3xl border border-gold-500/30 bg-gradient-to-b from-gold-500/[0.13] to-transparent p-6 text-center"
        style={{ animationDelay: '60ms' }}
      >
        <div aria-hidden className="text-[30px]">
          {judge.icon}
        </div>
        <p className="mt-2 text-[10.5px] font-semibold tracking-[0.2em] text-gold-400/70 uppercase">
          당신의 판사 유형
        </p>
        <h2 className="mt-2 font-serif text-[24px] leading-snug font-bold text-cream-50">
          {judge.name}
        </h2>
        <p className="mt-1.5 text-[12.5px] font-medium text-gold-200/80">{judge.headline}</p>
        <p className="mt-3 text-[12.8px] leading-[1.72] text-cream-100/75">{judge.description}</p>
      </section>

      <section className="animate-rise mt-6" style={{ animationDelay: '110ms' }}>
        <h3 className="mb-2.5 flex items-center justify-between text-[11px] font-semibold tracking-[0.16em] text-cream-200/45 uppercase">
          사건별 판결
          <span className="tracking-normal normal-case text-cream-200/35">나 · 대법원</span>
        </h3>
        <ul className="space-y-2">
          {CASES.map((c, i) => {
            const mine = answers[i];
            const matched = mine === c.answer;
            return (
              <li
                key={c.id}
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.032] px-3.5 py-3"
              >
                <span className="w-4 shrink-0 text-center font-serif text-[11px] font-bold text-cream-200/35">
                  {c.id}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12.5px] font-medium text-cream-100">
                    {c.short}
                  </span>
                  <span className="mt-1 flex items-center gap-1.5 text-[10.5px]">
                    <span className={mine === 'guilty' ? 'text-[#e79aa8]' : 'text-[#8fc3d4]'}>
                      나 {mine === 'guilty' ? '유죄' : '무죄'}
                    </span>
                    <span aria-hidden className="text-cream-200/20">
                      ·
                    </span>
                    <span
                      className={
                        c.answer === 'guilty'
                          ? 'font-semibold text-[#e79aa8]'
                          : 'font-semibold text-[#8fc3d4]'
                      }
                    >
                      대법원 {c.answer === 'guilty' ? '유죄' : '무죄'}
                    </span>
                  </span>
                </span>
                <span
                  className={[
                    'shrink-0 text-[13px] font-bold',
                    matched ? 'text-gold-400' : 'text-[#c9718a]',
                  ].join(' ')}
                  aria-label={matched ? '일치' : '반전'}
                >
                  {matched ? '✓' : '✕'}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="animate-fade mt-6 space-y-2.5" style={{ animationDelay: '160ms' }}>
        <PrimaryButton onClick={share}>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            className="h-[15px] w-[15px]"
            aria-hidden
          >
            <path d="M10.5 13.5a4.5 4.5 0 0 0 6.36 0l2.12-2.12a4.5 4.5 0 0 0-6.36-6.36l-1.1 1.1" />
            <path d="M13.5 10.5a4.5 4.5 0 0 0-6.36 0L5.02 12.6a4.5 4.5 0 0 0 6.36 6.36l1.1-1.1" />
          </svg>{' '}
          내 결과 공유하기
        </PrimaryButton>
        <GhostButton onClick={onRestart}>
          <span aria-hidden className="text-[16px] leading-none">
            ↻
          </span>{' '}
          다시 판결하기
        </GhostButton>
      </div>

      <nav aria-label="더 알아보기" className="mt-7 space-y-2">
        <a
          href={SITE.lawyerSiteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-[12.5px] text-cream-100/85 transition hover:border-gold-500/30 hover:bg-white/[0.06]"
        >
          <span className="flex items-center gap-2">
            <span aria-hidden>🏛️</span>
            {SITE.lawyerSiteLabel}
          </span>
          <span aria-hidden className="text-cream-200/35">
            ↗
          </span>
        </a>
        <a
          href={SITE.youtubeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-[12.5px] text-cream-100/85 transition hover:border-gold-500/30 hover:bg-white/[0.06]"
        >
          <span className="flex items-center gap-2">
            <span aria-hidden>▶️</span>
            {SITE.youtubeLabel}
          </span>
          <span aria-hidden className="text-cream-200/35">
            ↗
          </span>
        </a>
      </nav>

      <p className="mt-6 border-t border-white/8 pt-4 text-[10.5px] leading-[1.7] text-cream-200/40">
        {SITE.disclaimer}
      </p>

      {toast && (
        <div
          role="status"
          className="animate-pop fixed inset-x-0 bottom-6 z-20 mx-auto w-fit max-w-[86%] rounded-full border border-gold-500/40 bg-navy-800/95 px-4 py-2.5 text-[12px] font-medium text-gold-200 shadow-lg backdrop-blur"
        >
          {toast}
        </div>
      )}
    </Shell>
  );
}
