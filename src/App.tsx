import { useEffect, useState } from 'react';
import { StartScreen } from './components/StartScreen';
import { RoundScreen } from './components/RoundScreen';
import { RevealScreen } from './components/RevealScreen';
import { ResultScreen } from './components/ResultScreen';
import { StatsPage } from './components/StatsPage';
import { CASES, type Verdict } from './data/cases';
import { recordAnswer, recordRun, recordVisitOnce, type CaseStat } from './lib/stats';

type Phase = 'start' | 'round' | 'reveal' | 'result';

const BEST_KEY = 'judge-game:best-v1';

function loadBest(): number | null {
  try {
    const raw = window.localStorage.getItem(BEST_KEY);
    if (raw === null) return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

function saveBest(value: number) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    /* 저장이 막힌 환경에서는 조용히 넘어갑니다 */
  }
}

function useHashRoute(): string {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const onChange = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return hash;
}

export default function App() {
  const [phase, setPhase] = useState<Phase>('start');
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<(Verdict | undefined)[]>([]);
  const [best, setBest] = useState<number | null>(() => loadBest());
  const [caseStats, setCaseStats] = useState<Record<number, CaseStat>>({});
  const [pendingRun, setPendingRun] = useState<Promise<void> | null>(null);

  const hash = useHashRoute();
  const isStats = /^#\/?stats\b/.test(hash);

  useEffect(() => {
    if (!isStats) recordVisitOnce();
  }, [isStats]);

  const scrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const start = () => {
    setAnswers([]);
    setIndex(0);
    setCaseStats({});
    setPhase('round');
    scrollTop();
  };

  const verdict = (choice: Verdict) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[index] = choice;
      return next;
    });
    /* 집계 실패는 게임 진행에 영향이 없습니다 */
    void recordAnswer(CASES[index].id, choice).then((stat) => {
      if (stat) setCaseStats((prev) => ({ ...prev, [stat.caseId]: stat }));
    });
    setPhase('reveal');
    scrollTop();
  };

  const next = () => {
    if (index >= CASES.length - 1) {
      const correct = answers.filter((a, i) => a === CASES[i].answer).length;
      if (best === null || correct > best) {
        saveBest(correct);
        setBest(correct);
      }
      setPendingRun(recordRun(correct));
      setPhase('result');
    } else {
      setIndex(index + 1);
      setPhase('round');
    }
    scrollTop();
  };

  const restart = () => {
    setAnswers([]);
    setIndex(0);
    setCaseStats({});
    setPhase('start');
    scrollTop();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'BUTTON' || el.tagName === 'A' || el.tagName === 'INPUT')) return;
      if (phase === 'start' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        start();
        return;
      }
      if (phase === 'round' && (e.key === '1' || e.key === '2')) {
        e.preventDefault();
        verdict(e.key === '1' ? 'guilty' : 'innocent');
        return;
      }
      if (phase === 'reveal' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (isStats) return <StatsPage />;

  if (phase === 'start') return <StartScreen onStart={start} best={best} />;

  if (phase === 'result') {
    const finalAnswers = answers.filter((a): a is Verdict => a !== undefined);
    return <ResultScreen answers={finalAnswers} onRestart={restart} ready={pendingRun} />;
  }

  const current = CASES[index];

  if (phase === 'round') {
    return <RoundScreen key={current.id} data={current} index={index} onVerdict={verdict} />;
  }

  const choice = answers[index];
  if (!choice) return <RoundScreen key={current.id} data={current} index={index} onVerdict={verdict} />;

  return (
    <RevealScreen
      data={current}
      index={index}
      choice={choice}
      stat={caseStats[current.id]}
      onNext={next}
    />
  );
}
