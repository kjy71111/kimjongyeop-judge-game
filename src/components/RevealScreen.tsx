import type { CaseRecord, Verdict } from '../data/cases';
import { TOTAL } from '../data/cases';
import { Kicker, PrimaryButton, Shell, VerdictChip } from './ui';

type Props = {
  data: CaseRecord;
  index: number;
  choice: Verdict;
  onNext: () => void;
};

const toneText = {
  guilty: 'text-[#e79aa8]',
  innocent: 'text-[#8fc3d4]',
  mixed: 'text-gold-300',
} as const;

const toneDot = {
  guilty: 'bg-guilty-500 ring-guilty-500/25',
  innocent: 'bg-innocent-500 ring-innocent-500/25',
  mixed: 'bg-gold-500 ring-gold-500/25',
} as const;

export function RevealScreen({ data, index, choice, onNext }: Props) {
  const matched = choice === data.answer;
  const isLast = index === TOTAL - 1;

  return (
    <Shell>
      <header className="flex items-center justify-between">
        <Kicker>
          사건 {index + 1} / {TOTAL} · 판결 공개
        </Kicker>
        <span
          className={[
            'animate-pop inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold',
            matched
              ? 'border-gold-400/60 bg-gold-400/15 text-gold-300'
              : 'border-guilty-500/50 bg-guilty-500/15 text-[#f0aab6]',
          ].join(' ')}
        >
          <span aria-hidden>{matched ? '✓' : '↺'}</span>
          {matched ? '일치' : '반전'}
        </span>
      </header>

      <div className="animate-rise mt-5">
        <p className="text-[11.5px] text-cream-200/50">
          {matched
            ? '대법원과 같은 결론을 내렸습니다.'
            : '대법원은 반대 결론을 내렸습니다. 왜일까요?'}
        </p>
        <h1 className="mt-1.5 font-serif text-[21px] leading-[1.45] font-bold text-cream-50">
          {data.title}
        </h1>
      </div>

      <section
        className="animate-rise mt-5 grid grid-cols-[1fr_auto_1fr] items-start gap-2 rounded-2xl bg-cream-50 px-4 py-5 text-ink-900 shadow-[0_22px_50px_-28px_rgba(0,0,0,0.9)]"
        style={{ animationDelay: '60ms' }}
      >
        <div>
          <p className="text-[10.5px] font-semibold tracking-[0.14em] text-ink-400 uppercase">
            내 판결
          </p>
          <div className="mt-2">
            <VerdictChip verdict={choice} />
          </div>
        </div>

        <span aria-hidden className="self-center pt-5 text-[11px] font-semibold text-ink-400/60">
          vs
        </span>

        <div className="text-right">
          <p className="text-[10.5px] font-semibold tracking-[0.14em] text-ink-400 uppercase">
            실제 대법원 판결
          </p>
          <div className="mt-2 flex flex-col items-end gap-1">
            <VerdictChip verdict={data.answer} />
            <span className="text-[10.5px] leading-tight text-ink-500">{data.answerLabel}</span>
          </div>
        </div>
      </section>

      <section className="animate-rise mt-6" style={{ animationDelay: '110ms' }}>
        <h2 className="mb-3 flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-cream-200/45 uppercase">
          심급별 판단
        </h2>
        <ol className="relative ml-1.5 space-y-3.5 border-l border-white/12 pl-5">
          {data.steps.map((step, i) => {
            const last = i === data.steps.length - 1;
            return (
              <li key={step.court} className="relative">
                <span
                  aria-hidden
                  className={[
                    'absolute top-1.5 -left-[26px] h-2.5 w-2.5 rounded-full ring-4',
                    toneDot[step.tone],
                  ].join(' ')}
                />
                <p
                  className={[
                    'text-[11.5px] font-semibold',
                    last ? 'text-gold-300' : 'text-cream-200/55',
                  ].join(' ')}
                >
                  {step.court}
                  {last && <span className="ml-1.5 text-[10px] font-normal">최종</span>}
                </p>
                <p
                  className={[
                    'mt-0.5 text-[13px] leading-snug',
                    last ? 'font-semibold text-cream-50' : toneText[step.tone],
                  ].join(' ')}
                >
                  {step.ruling}
                </p>
              </li>
            );
          })}
        </ol>
      </section>

      <section
        className="animate-rise mt-6 rounded-2xl border border-gold-500/20 bg-gold-500/[0.055] p-5"
        style={{ animationDelay: '150ms' }}
      >
        <h2 className="mb-3 flex items-center gap-2 text-[12px] font-bold text-gold-300">
          <span aria-hidden>📖</span> 왜 이렇게 판단했을까
        </h2>
        <ul className="space-y-2.5">
          {data.commentary.map((line, i) => (
            <li key={i} className="flex gap-2.5 text-[12.8px] leading-[1.72] text-cream-100/85">
              <span aria-hidden className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-gold-500/70" />
              <span>{line}</span>
            </li>
          ))}
        </ul>
        {data.note && (
          <p className="mt-3.5 border-t border-gold-500/15 pt-3 text-[11.5px] leading-relaxed text-cream-200/50">
            {data.note}
          </p>
        )}
      </section>

      <section
        className="animate-rise mt-4 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.035] px-4 py-3.5"
        style={{ animationDelay: '180ms' }}
      >
        <div className="min-w-0">
          <p className="text-[10px] font-semibold tracking-[0.14em] text-cream-200/40 uppercase">
            판례 출처
          </p>
          <p className="mt-0.5 truncate text-[12px] font-medium text-cream-100">
            {data.source.court} {data.source.decidedAt} 선고 {data.source.caseNo}
          </p>
        </div>
        <a
          href={data.source.url}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 rounded-lg border border-gold-500/35 bg-gold-500/10 px-3 py-2 text-[11.5px] font-semibold text-gold-300 transition hover:bg-gold-500/20"
        >
          판결문 보기 ↗
        </a>
      </section>

      <div className="mt-auto pt-6">
        <PrimaryButton onClick={onNext}>
          {isLast ? (
            <>
              최종 판사 성향표 보기 <span aria-hidden>→</span>
            </>
          ) : (
            <>
              다음 사건 보기 <span aria-hidden>→</span>
            </>
          )}
        </PrimaryButton>
      </div>
    </Shell>
  );
}
