import type { ReactNode } from 'react';
import type { Verdict } from '../data/cases';

export function Shell({
  children,
  bottomBar = false,
  wide = false,
}: {
  children: ReactNode;
  bottomBar?: boolean;
  wide?: boolean;
}) {
  return (
    <div className="relative min-h-dvh bg-navy-950">
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-[440px] w-[440px] -translate-x-1/2 rounded-full bg-gold-500/[0.13] blur-[110px]" />
        <div className="absolute -bottom-32 -right-24 h-[320px] w-[320px] rounded-full bg-innocent-500/25 blur-[100px]" />
        <div
          className="absolute inset-x-0 top-0 h-[420px] opacity-[0.35]"
          style={{
            backgroundImage:
              'radial-gradient(rgba(233,223,202,0.16) 1px, transparent 1px)',
            backgroundSize: '22px 22px',
            maskImage: 'linear-gradient(to bottom, black, transparent)',
            WebkitMaskImage: 'linear-gradient(to bottom, black, transparent)',
          }}
        />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-500/40 to-transparent" />
      </div>
      <main
        className={[
          'relative mx-auto flex min-h-dvh w-full flex-col px-4 pt-5 sm:px-7 sm:pt-6',
          wide ? 'max-w-md sm:max-w-2xl lg:max-w-4xl' : 'max-w-md sm:max-w-lg',
          bottomBar
            ? 'pb-[calc(7.5rem+env(safe-area-inset-bottom))] sm:pb-7'
            : 'pb-[calc(1.75rem+env(safe-area-inset-bottom))]',
        ].join(' ')}
      >
        {children}
      </main>
    </div>
  );
}

export function Kicker({ children }: { children: ReactNode }) {
  return (
    <p className="text-[10.5px] font-medium tracking-[0.22em] text-gold-400/75 uppercase">
      {children}
    </p>
  );
}

export function VerdictChip({
  verdict,
  size = 'md',
}: {
  verdict: Verdict;
  size?: 'sm' | 'md';
}) {
  const guilty = verdict === 'guilty';
  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap',
        size === 'sm'
          ? 'px-2.5 py-1 text-[11px]'
          : 'px-3 py-1.5 text-[13px] sm:px-4 sm:py-2 sm:text-sm',
        guilty
          ? 'border-guilty-500/35 bg-guilty-50 text-guilty-600'
          : 'border-innocent-500/30 bg-innocent-50 text-innocent-600',
      ].join(' ')}
    >
      <span aria-hidden>{guilty ? '⚖️' : '🕊️'}</span>
      {guilty ? '유죄' : '무죄'}
    </span>
  );
}

/** 정답(gold)–오답(rose) 두 칸 막대. correct 는 0~100. */
export function SplitBar({ correct, className = '' }: { correct: number; className?: string }) {
  const safe = Math.min(100, Math.max(0, correct));
  return (
    <div
      className={['flex h-2 w-full overflow-hidden rounded-full bg-white/10', className].join(' ')}
      role="img"
      aria-label={`정답률 ${Math.round(safe)}%, 오답률 ${Math.round(100 - safe)}%`}
    >
      <span
        className="block h-full rounded-full bg-gradient-to-r from-gold-500 to-gold-300 transition-[width] duration-700 ease-out"
        style={{ width: `${safe}%` }}
      />
      <span className="block h-full flex-1 bg-guilty-500/45" />
    </div>
  );
}

/** 유죄(rose)–무죄(blue) 비율 막대. guilty 는 0~100. */
export function VerdictBar({ guilty, className = '' }: { guilty: number; className?: string }) {
  const safe = Math.min(100, Math.max(0, guilty));
  return (
    <div className={['flex h-1.5 w-full overflow-hidden rounded-full bg-white/10', className].join(' ')}>
      <span className="block h-full bg-guilty-500/85" style={{ width: `${safe}%` }} />
      <span className="block h-full flex-1 bg-innocent-500/85" />
    </div>
  );
}

export function PrimaryButton({
  children,
  onClick,
  type = 'button',
}: {
  children: ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-b from-gold-300 to-gold-500 px-6 py-4 text-[15.5px] font-bold text-navy-950 shadow-[0_14px_34px_-14px_rgba(201,162,39,0.85)] transition active:translate-y-[1px] active:shadow-[0_6px_18px_-10px_rgba(201,162,39,0.8)]"
    >
      <span className="relative inline-flex items-center gap-2">{children}</span>
      <span
        aria-hidden
        className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/45 to-transparent transition-transform duration-700 group-hover:translate-x-full"
      />
    </button>
  );
}

export function GhostButton({
  children,
  onClick,
}: {
  children: ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/[0.04] px-6 py-3.5 text-[14.5px] font-semibold text-cream-100/90 transition hover:border-white/25 hover:bg-white/[0.07] active:translate-y-[1px]"
    >
      {children}
    </button>
  );
}
