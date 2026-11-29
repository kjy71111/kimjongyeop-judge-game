import type { CaseRecord, Verdict } from '../data/cases';
import { TOTAL } from '../data/cases';
import { Kicker, Shell } from './ui';

type Props = {
  data: CaseRecord;
  index: number;
  onVerdict: (v: Verdict) => void;
};

export function RoundScreen({ data, index, onVerdict }: Props) {
  const progress = ((index + 1) / TOTAL) * 100;

  return (
    <Shell>
      <header>
        <div className="flex items-end justify-between">
          <Kicker>
            사건 {index + 1} / {TOTAL}
          </Kicker>
          <span className="rounded-full border border-gold-500/25 bg-gold-500/10 px-2.5 py-1 text-[10.5px] font-medium text-gold-300">
            {data.tag}
          </span>
        </div>
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-gold-500 to-gold-300 transition-[width] duration-500 ease-out"
            style={{ width: `${progress}%` }}
            role="progressbar"
            aria-valuenow={index + 1}
            aria-valuemin={1}
            aria-valuemax={TOTAL}
            aria-label={`사건 ${index + 1} / ${TOTAL}`}
          />
        </div>
      </header>

      <div key={data.id} className="animate-rise mt-6">
        <h1 className="font-serif text-[23px] leading-[1.42] font-bold tracking-[-0.01em] text-cream-50">
          {data.title}
        </h1>
      </div>

      <section
        aria-label="사건 개요"
        className="animate-rise mt-4 rounded-2xl bg-cream-100 p-4.5 text-ink-900 shadow-[0_22px_50px_-28px_rgba(0,0,0,0.9)] ring-1 ring-black/5 sm:p-5"
        style={{ animationDelay: '60ms' }}
      >
        <div className="mb-3 flex items-center justify-between border-b border-ink-900/10 pb-2.5">
          <span className="text-[10.5px] font-semibold tracking-[0.16em] text-ink-400 uppercase">
            Case File
          </span>
          <span className="text-[10.5px] font-medium text-ink-400">사건 기록 제{index + 1}호</span>
        </div>
        <div className="space-y-2">
          {data.story.map((line, i) => (
            <p key={i} className="text-[13.5px] leading-[1.68] text-ink-700">
              {line}
            </p>
          ))}
        </div>
      </section>

      <div
        className="animate-rise mt-3.5 grid gap-2.5 sm:grid-cols-2"
        style={{ animationDelay: '120ms' }}
      >
        <section className="rounded-2xl border border-guilty-500/30 bg-guilty-500/[0.09] p-3.5">
          <h2 className="mb-1.5 flex items-center gap-1.5 text-[11.5px] font-bold tracking-wide text-[#e79aa8]">
            <span
              aria-hidden
              className="flex h-4.5 w-4.5 items-center justify-center rounded bg-guilty-500/25 text-[9px] text-[#ffd9df]"
            >
              검
            </span>
            검사 측 주장
          </h2>
          <p className="text-[12.8px] leading-[1.68] text-cream-100/85">{data.prosecution}</p>
        </section>

        <section className="rounded-2xl border border-innocent-500/40 bg-innocent-500/[0.12] p-3.5">
          <h2 className="mb-1.5 flex items-center gap-1.5 text-[11.5px] font-bold tracking-wide text-[#8fc3d4]">
            <span
              aria-hidden
              className="flex h-4.5 w-4.5 items-center justify-center rounded bg-innocent-500/30 text-[9px] text-[#d5edf5]"
            >
              피
            </span>
            피고인 측 주장
          </h2>
          <p className="text-[12.8px] leading-[1.68] text-cream-100/85">{data.defense}</p>
        </section>
      </div>

      <p
        className="animate-rise mt-3.5 flex gap-2 rounded-xl border border-dashed border-gold-500/25 bg-gold-500/[0.06] px-3.5 py-2.5 text-[12.5px] leading-relaxed text-gold-200/85"
        style={{ animationDelay: '160ms' }}
      >
        <span aria-hidden className="shrink-0">
          ?
        </span>
        <span>
          <strong className="font-semibold text-gold-300">쟁점</strong> {data.issue}
        </span>
      </p>

      <div className="mt-auto pt-5">
        <div className="animate-rise grid gap-2.5" style={{ animationDelay: '200ms' }}>
          <button
            type="button"
            onClick={() => onVerdict('guilty')}
            className="group flex w-full items-center gap-3.5 rounded-2xl border border-guilty-500/40 bg-gradient-to-b from-guilty-500 to-guilty-600 px-5 py-4 text-left shadow-[0_16px_34px_-18px_rgba(168,50,72,0.9)] transition active:translate-y-[1px]"
          >
            <span aria-hidden className="text-[22px]">
              ⚖️
            </span>
            <span className="flex-1">
              <span className="block text-[17px] font-bold text-cream-50">유죄</span>
              <span className="block text-[11.5px] text-cream-100/65">죄가 인정된다</span>
            </span>
            <span
              aria-hidden
              className="text-cream-100/50 transition group-hover:translate-x-0.5"
            >
              →
            </span>
          </button>

          <button
            type="button"
            onClick={() => onVerdict('innocent')}
            className="group flex w-full items-center gap-3.5 rounded-2xl border border-innocent-500/50 bg-gradient-to-b from-innocent-500 to-innocent-600 px-5 py-4 text-left shadow-[0_16px_34px_-18px_rgba(30,95,116,0.9)] transition active:translate-y-[1px]"
          >
            <span aria-hidden className="text-[22px]">
              🕊️
            </span>
            <span className="flex-1">
              <span className="block text-[17px] font-bold text-cream-50">무죄</span>
              <span className="block text-[11.5px] text-cream-100/65">죄가 증명되지 않았다</span>
            </span>
            <span
              aria-hidden
              className="text-cream-100/50 transition group-hover:translate-x-0.5"
            >
              →
            </span>
          </button>
        </div>

        <p className="mt-3 text-center text-[11px] text-cream-200/40">
          선고하면 실제 대법원 판결이 공개됩니다 ·{' '}
          <span className="hidden sm:inline">키보드 1 · 2</span>
          <span className="sm:hidden">정답은 없습니다</span>
        </p>
      </div>
    </Shell>
  );
}
