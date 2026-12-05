import { SITE } from '../data/cases';

/** 게임 밖으로 나가는 링크 묶음 — 시작·결과 화면에서 함께 씁니다. */

const rowClass =
  'flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-[12.5px] text-cream-100/85 transition hover:border-gold-500/30 hover:bg-white/[0.06]';

/** 오늘 새로 만든 「법정 추리 보드」로 넘어가는 카드(가장 눈에 띄게) */
export function ClueBoardCard({ className = '' }: { className?: string }) {
  return (
    <a
      href={SITE.clueBoardUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={[
        'group flex items-center gap-3 rounded-2xl border border-gold-500/35 bg-gradient-to-r from-gold-500/[0.15] via-gold-500/[0.07] to-transparent px-4 py-3.5 transition hover:border-gold-400/60 hover:from-gold-500/[0.22]',
        className,
      ].join(' ')}
    >
      <span
        aria-hidden
        className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-gold-500/30 bg-navy-950/50 text-[19px]"
      >
        🔎
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className="shrink-0 rounded-full bg-gold-300 px-1.5 py-[1.5px] text-[9px] font-bold tracking-wide text-navy-950">
            NEW
          </span>
          <span className="truncate text-[13px] font-bold text-cream-50 sm:text-[13.5px]">
            {SITE.clueBoardLabel}
          </span>
        </span>
        <span className="mt-1 block text-[11px] leading-relaxed text-gold-200/70 sm:text-[11.5px]">
          {SITE.clueBoardTagline}
        </span>
      </span>
      <span
        aria-hidden
        className="shrink-0 text-[13px] text-gold-300/70 transition group-hover:translate-x-0.5 group-hover:text-gold-200"
      >
        ↗
      </span>
    </a>
  );
}

/** 홈페이지·유튜브(로툰) 링크 */
export function SiteNav({ className = '' }: { className?: string }) {
  return (
    <nav aria-label="더 알아보기" className={['space-y-2', className].join(' ')}>
      <a href={SITE.lawyerSiteUrl} target="_blank" rel="noopener noreferrer" className={rowClass}>
        <span className="flex items-center gap-2">
          <span aria-hidden>🏛️</span>
          {SITE.lawyerSiteLabel}
        </span>
        <span aria-hidden className="text-cream-200/35">
          ↗
        </span>
      </a>
      <a href={SITE.youtubeUrl} target="_blank" rel="noopener noreferrer" className={rowClass}>
        <span className="flex items-center gap-2">
          <span aria-hidden>▶️</span>
          {SITE.youtubeLabel}
        </span>
        <span aria-hidden className="text-cream-200/35">
          ↗
        </span>
      </a>
      <a href={SITE.noteUrl} target="_blank" rel="noopener noreferrer" className={rowClass}>
        <span className="flex items-center gap-2">
          <span aria-hidden>📝</span>
          {SITE.noteLabel}
        </span>
        <span aria-hidden className="text-cream-200/35">
          ↗
        </span>
      </a>
    </nav>
  );
}

/** 「제작: 김종엽 변호사」 표기 */
export function CreatorCredit({ className = '' }: { className?: string }) {
  return (
    <p
      className={[
        'text-center text-[11.5px] font-semibold tracking-[0.05em] text-gold-300/80',
        className,
      ].join(' ')}
    >
      {SITE.maker}
      <a
        href={SITE.programsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="ml-2 font-normal tracking-normal text-cream-300/45 underline decoration-dotted underline-offset-2 transition hover:text-gold-200"
      >
        {SITE.programsLabel}
      </a>
    </p>
  );
}

/** 화면 머리말의 「1분 안내」 버튼 */
export function GuideButton({
  onClick,
  label = '1분 안내',
  className = '',
}: {
  onClick: () => void;
  label?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="dialog"
      className={[
        'inline-flex shrink-0 items-center gap-1 rounded-full border border-white/12 bg-white/[0.05] px-2.5 py-1 text-[10.5px] font-medium text-cream-200/65 transition hover:border-gold-500/40 hover:bg-white/[0.08] hover:text-gold-200',
        className,
      ].join(' ')}
    >
      <span aria-hidden className="text-[11px] leading-none font-bold">
        ?
      </span>
      {label}
    </button>
  );
}
