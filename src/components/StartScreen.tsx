import { ClueBoardCard, CreatorCredit, GuideButton, SiteNav } from './SiteLinks';
import { Kicker, PrimaryButton, Shell } from './ui';
import { SITE, TOTAL } from '../data/cases';

type Props = {
  onStart: () => void;
  best: number | null;
  onGuide: () => void;
};

const STEPS = [
  { n: '01', title: '사건 읽기', body: '실제 대법원 판결을 쉬운 말로 각색한 5개 사건' },
  { n: '02', title: '선고하기', body: '검사와 피고인의 주장을 보고 유죄·무죄 선택' },
  { n: '03', title: '판결 공개', body: '1·2심과 대법원의 결론, 그리고 이유까지' },
];

export function StartScreen({ onStart, best, onGuide }: Props) {
  return (
    <Shell>
      <div className="my-auto flex flex-col gap-6 py-2 sm:gap-9 sm:py-6">
        <header className="flex items-center justify-between gap-2">
          <Kicker>Supreme Court Simulator</Kicker>
          <span className="shrink-0 rounded-full border border-white/10 px-2.5 py-1 text-[10.5px] text-cream-200/55">
            3분 · {TOTAL}개 사건
          </span>
        </header>

        <div className="animate-rise">
          <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-gold-500/30 bg-gold-500/10 text-[26px] shadow-[0_0_40px_-12px_rgba(201,162,39,0.7)]">
            <span aria-hidden>⚖️</span>
          </div>

          <h1 className="font-serif text-[34px] leading-[1.22] font-bold tracking-[-0.02em] text-cream-50">
            당신이{' '}
            <span className="relative text-gold-400">
              판사
              <span
                aria-hidden
                className="absolute inset-x-0 -bottom-1 h-[3px] rounded-full bg-gold-500/45"
              />
            </span>
            라면?
          </h1>

          <p className="mt-4 text-[14.5px] leading-relaxed text-cream-200/80">
            실제 대법원 반전 판례 {TOTAL}선 · 3분 법정 체험
          </p>

          <div className="mt-3.5 flex items-center gap-2">
            <GuideButton onClick={onGuide} />
            <a
              href={SITE.guidePdfUrl}
              download="당신이판사라면_게임설명서.pdf"
              data-stats-hit="pdf"
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/12 bg-white/[0.05] px-2.5 py-1 text-[10.5px] font-medium text-cream-200/65 transition hover:border-gold-500/40 hover:bg-white/[0.08] hover:text-gold-200"
            >
              <span aria-hidden>📄</span> 2쪽 설명서(PDF)
            </a>
          </div>
        </div>

        <div
          className="animate-rise rounded-3xl border border-white/10 bg-white/[0.045] p-5 backdrop-blur-sm sm:p-6"
          style={{ animationDelay: '80ms' }}
        >
          <p className="text-[14.5px] leading-[1.75] text-cream-100">
            {TOTAL}개의 사건을 읽고 유죄·무죄를 선고해 보세요.
            <br />
            실제 대법원 판결과 얼마나 일치할까요?
          </p>

          <ol className="mt-5 space-y-3 border-t border-white/10 pt-4">
            {STEPS.map((s) => (
              <li key={s.n} className="flex gap-3.5">
                <span className="mt-0.5 font-serif text-[12px] font-bold text-gold-500/90">
                  {s.n}
                </span>
                <span>
                  <span className="block text-[13.5px] font-semibold text-cream-50">
                    {s.title}
                  </span>
                  <span className="mt-0.5 block text-[12.5px] leading-relaxed text-cream-200/60">
                    {s.body}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </div>

        <div className="animate-fade space-y-3" style={{ animationDelay: '160ms' }}>
          {best !== null && (
            <p className="text-center text-[12px] text-gold-300/80">
              내 최고 기록 · {TOTAL}건 중{' '}
              <strong className="font-semibold text-gold-300">{best}건</strong> 일치
            </p>
          )}
          <PrimaryButton onClick={onStart}>
            개정하기 <span className="text-[12.5px] font-medium opacity-70">(게임 시작)</span>
          </PrimaryButton>
          <p className="text-center text-[11.5px] leading-relaxed text-cream-200/40">
            정답을 맞히는 게임이 아닙니다. 지금 드는 생각대로 판결해 보세요.
          </p>
        </div>

        <div className="animate-fade space-y-2.5" style={{ animationDelay: '220ms' }}>
          <ClueBoardCard />
          <SiteNav />
          <CreatorCredit className="pt-1" />
        </div>
      </div>
    </Shell>
  );
}
