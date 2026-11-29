import type { ReactNode } from 'react';
import type { Verdict } from '../data/cases';

export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-dvh bg-navy-950">
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-[440px] w-[440px] -translate-x-1/2 rounded-full bg-gold-500/[0.13] blur-[110px]" />
        <div className="absolute -bottom-32 -right-24 h-[320px] w-[320px] rounded-full bg-innocent-500/25 blur-[100px]" />
        <svg
          viewBox="0 0 200 200"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          className="absolute left-1/2 top-[36%] h-[600px] w-[600px] -translate-x-1/2 text-gold-200 opacity-[0.045]"
        >
          <path d="M100 26v146" />
          <path d="M66 172h68" />
          <path d="M38 54h124" />
          <circle cx="100" cy="26" r="6" />
          <path d="M38 54 22 92M38 54 54 92M22 92q16 17 32 0" />
          <path d="M162 54 146 92M162 54 178 92M146 92q16 17 32 0" />
        </svg>
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-500/40 to-transparent" />
      </div>
      <main className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pb-9 pt-6 sm:max-w-lg sm:px-7">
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
        'inline-flex items-center gap-1.5 rounded-full border font-semibold',
        size === 'sm' ? 'px-2.5 py-1 text-[11px]' : 'px-4 py-2 text-sm',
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
      <span className="relative">{children}</span>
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
