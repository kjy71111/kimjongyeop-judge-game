import { TOTAL } from './cases';

export type JudgeType = {
  key: 'intuition' | 'reversal' | 'strict' | 'presumption';
  icon: string;
  name: string;
  headline: string;
  description: string;
};

export const JUDGE_TYPES: Record<JudgeType['key'], JudgeType> = {
  intuition: {
    key: 'intuition',
    icon: '🏛️',
    name: '대법관급 법적 직관',
    headline: '다섯 사건, 모두 대법원과 같은 결론',
    description:
      '1·2심을 뒤집은 반전 논리까지 정확히 짚어냈습니다. 판례가 “무엇을 증명해야 하는지”를 보는 눈이 이미 대법관급입니다.',
  },
  reversal: {
    key: 'reversal',
    icon: '🔍',
    name: '반전 판례 정복자',
    headline: '한 건만 어긋난 거의 완벽한 판결',
    description:
      '대법원이 원심을 뒤집은 이유를 거의 다 읽어냈습니다. 어긋난 한 건만 다시 보면, 다음엔 싱크로율 100%입니다.',
  },
  strict: {
    key: 'strict',
    icon: '⚔️',
    name: '엄격한 법치주의자',
    headline: '행위와 결과를 무겁게 보는 판사',
    description:
      '잘못된 행동에는 책임이 따른다고 보는 쪽입니다. 다만 대법원은 “고의”와 “증명”이 부족하면 결과가 무거워도 무죄를 택합니다.',
  },
  presumption: {
    key: 'presumption',
    icon: '🕊️',
    name: '무죄추정의 수호자',
    headline: '의심이 남으면 피고인의 손을 드는 판사',
    description:
      '증명이 부족할 때 함부로 죄를 단정하지 않는 쪽입니다. 이 다섯 사건 중 셋을 대법원도 무죄로 봤습니다.',
  },
};

export function matchRate(correct: number): number {
  return Math.round((correct / TOTAL) * 100);
}

export function pickJudgeType(correct: number, guiltyCount: number): JudgeType {
  if (correct >= TOTAL) return JUDGE_TYPES.intuition;
  if (correct === TOTAL - 1) return JUDGE_TYPES.reversal;
  if (guiltyCount >= 3) return JUDGE_TYPES.strict;
  return JUDGE_TYPES.presumption;
}
