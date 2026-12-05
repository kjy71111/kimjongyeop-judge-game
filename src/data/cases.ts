export type Verdict = 'guilty' | 'innocent';

export type CourtStep = {
  court: string;
  ruling: string;
  tone: 'guilty' | 'innocent' | 'mixed';
};

export type CaseSource = {
  caseNo: string;
  decidedAt: string;
  court: string;
  label: string;
  url: string;
};

export type CaseRecord = {
  id: number;
  tag: string;
  title: string;
  short: string;
  story: string[];
  prosecution: string;
  defense: string;
  answer: Verdict;
  answerLabel: string;
  issue: string;
  steps: CourtStep[];
  commentary: string[];
  note?: string;
  source: CaseSource;
};

export const CASES: CaseRecord[] = [
  {
    id: 1,
    tag: '재산범죄 · 사기',
    title: '빌린 폰을 “내 폰”이라며 120만 원에 판 남자',
    short: '빌린 폰을 내 것처럼 판매',
    story: [
      'A씨는 지인에게 잠시 빌린 최신형 스마트폰을 돌려주지 않았고, 지인은 결국 분실·도난 신고를 했습니다.',
      'A씨는 그 폰을 들고 중고 휴대폰 매장에 가서 “새 폰을 선물받아 기존 폰을 판다”고 말했습니다.',
      '매장 주인은 도난 신고 이력이 없는지 확인한 뒤 시세대로 120만 원을 A씨 계좌로 보냈습니다.',
      '그런데 곧 그 사이 도난 신고가 들어와 폰을 되팔 수 없게 되었고, 매장 주인이 A씨를 사기죄로 고소했습니다.',
    ],
    prosecution:
      '자기 소유가 아닌 폰을 자기 것처럼 속여 120만 원을 받았습니다. 매장은 되팔 수 없는 폰을 떠안았으니 사기죄가 성립합니다.',
    defense:
      '매장은 민법상 선의취득으로 소유권을 얻었고 폰도 매장에 그대로 있습니다. 재산상 손해가 없으니 사기죄가 아닙니다.',
    answer: 'guilty',
    answerLabel: '유죄 (사기)',
    issue: '되팔 수 없게 된 폰을 시세대로 샀다면, 매장에 재산상 손해가 있는 걸까?',
    steps: [
      { court: '1심', ruling: '유죄', tone: 'guilty' },
      { court: '2심', ruling: '무죄 (선의취득 가능, 손해 없음)', tone: 'innocent' },
      { court: '대법원', ruling: '유죄 취지 파기환송', tone: 'guilty' },
    ],
    commentary: [
      '2심은 “매장이 선의취득으로 소유권을 얻을 수 있으니 재산상 손해가 없다”며 무죄를 선고했습니다.',
      '대법원은 “매장은 되팔기 위해 산 것인데 도난 신고로 되팔 수 없게 됐다”며, 선의취득 가능성만으로 손해가 없다고 할 수는 없다고 봤습니다.',
      '사기죄는 속여서 재물을 받으면 그 자체로 성립합니다. “값을 제대로 치렀다”거나 “전체 재산이 줄지 않았다”는 사정은 성립을 막지 못합니다.',
      '처분권한이 있다는 점은 매수 판단의 기초가 되는 사실입니다. 그걸 숨기고 판 것이 기망행위가 됩니다.',
    ],
    source: {
      caseNo: '2023도18024',
      decidedAt: '2024. 2. 29.',
      court: '대법원',
      label: '국가법령정보센터',
      url: 'https://www.law.go.kr/LSW/precInfoP.do?precSeq=241565',
    },
  },
  {
    id: 2,
    tag: '폭력범죄 · 협박',
    title: '회칼 두 자루를 들고 “죽어버리겠다”던 남자',
    short: '회칼을 든 자해 시늉',
    story: [
      'A씨와 B씨는 횟집에서 술을 마시다 모래 채취 문제로 다퉜고, B씨가 항의하자 A씨는 화가 났습니다.',
      'A씨는 주방에 있던 회칼 두 자루를 들고 나와 “죽어버리겠다”며 자기 몸을 찌르는 시늉을 했습니다.',
      'B씨는 그 자리에서 크게 겁먹지는 않았다고 했고, A씨가 B씨를 실제로 다치게 하지도 않았습니다.',
      '검사는 협박죄로 기소했습니다. 쟁점은 상대가 아니라 “자신을 해치겠다”는 시늉도 협박이 되는지입니다.',
    ],
    prosecution:
      '칼 두 자루를 들고 나와, 요구에 응하지 않으면 무슨 일이 생길 듯한 위세를 보였습니다. 상대가 실제로 무서워했는지와 상관없이 협박죄가 성립합니다.',
    defense:
      '상대를 해치겠다는 말이 아니라 자해 시늉이었습니다. 피해자도 무섭지 않았다고 했으니 협박이 아닙니다.',
    answer: 'guilty',
    answerLabel: '유죄 (협박)',
    issue: '자해 시늉일 뿐인데, 상대를 향한 협박이 될 수 있을까?',
    steps: [
      { court: '2심 (원심)', ruling: '무죄 (자해 시늉에 불과)', tone: 'innocent' },
      { court: '대법원', ruling: '유죄 취지 파기환송', tone: 'guilty' },
    ],
    commentary: [
      '원심은 “상대를 해치겠다는 것이 아니라 자해 시늉일 뿐”이라며 무죄를 선고했습니다.',
      '대법원은 “자기 요구에 응하지 않으면 상대에게 어떤 해악을 가할 듯한 위세를 보인 행위”라며 협박에 해당할 수 있다고 봤습니다.',
      '협박죄는 상대가 실제로 공포심을 느낄 것까지 요구하지 않습니다. 해악의 고지임을 상대가 알아차리면 그때 성립합니다.',
      '해악의 고지는 말로만 하는 것이 아니라, 거동으로도 할 수 있습니다.',
    ],
    note: '이 사건에서 함께 기소된 절도 부분은 무죄가 확정되었습니다(대법원, 나머지 상고 기각).',
    source: {
      caseNo: '2010도14316',
      decidedAt: '2011. 1. 27.',
      court: '대법원',
      label: '국가법령정보센터',
      url: 'https://www.law.go.kr/LSW/precInfoP.do?precSeq=157219',
    },
  },
  {
    id: 3,
    tag: '폭력범죄 · 폭행',
    title: '몸수색을 뿌리치다 머리를 잡아당긴 사람',
    short: '몸수색을 뿌리치다 머리 잡아당김',
    story: [
      '재건축 조합 사이의 갈등으로 상가에서 몸싸움이 벌어졌고, 그 와중에 B씨가 아이폰을 바닥에 떨어뜨렸습니다.',
      'B씨는 A씨가 그 폰을 주워 갔다고 의심해 “내 폰 내놔”라며 따라와, A씨의 몸과 소지품을 뒤지기 시작했습니다.',
      'A씨는 그를 벗어나려고 B씨의 머리를 손으로 잡아당겼고, B씨는 A씨를 폭행(과 절도)으로 고소했습니다.',
      '쟁점은 이것입니다. 수색을 뿌리치려고 한 행동도 폭행죄가 될까요?',
    ],
    prosecution:
      '의심만으로 사람의 머리를 잡아당겨 폭행했습니다. 이유가 어떻든 유형력을 행사한 이상 폭행죄입니다.',
    defense:
      '수색할 권한이 없는 사람이 내 몸을 뒤지려 했습니다. 벗어나려는 본능적 방어였고, 폰을 가져가지도 않았습니다.',
    answer: 'innocent',
    answerLabel: '무죄',
    issue: '위법한 몸수색을 막으려고 한 행동은 폭행죄가 될까?',
    steps: [
      { court: '1심', ruling: '유죄 (벌금 300만 원, 절도·폭행 모두)', tone: 'guilty' },
      { court: '2심', ruling: '무죄 (정당방위, 위법성 조각)', tone: 'innocent' },
      { court: '대법원', ruling: '상고기각 — 무죄 확정', tone: 'innocent' },
    ],
    commentary: [
      '1심은 목격자 진술 등을 근거로 절도와 폭행을 모두 유죄로 보고 벌금 300만 원을 선고했습니다.',
      '2심은 목격자의 영상과 진술이 어긋난다며 절도는 무죄로 봤고, 폭행도 “적법한 수색 권한이 없는 사람에게서 벗어나려는 본능적 방어”로 판단했습니다.',
      '대법원은 2심의 판단에 위법성 조각사유에 관한 법리 오해가 없다며 무죄를 확정했습니다.',
      '핵심: 타인의 위법한 수색을 막는 행동이라도, 사회관념상 용인될 정도면 위법성이 조각됩니다.',
    ],
    source: {
      caseNo: '2020도16556',
      decidedAt: '2021. 1. 28.',
      court: '대법원',
      label: 'LBOX 판례',
      url: 'https://lbox.kr/case/%EB%8C%80%EB%B2%95%EC%9B%90/2020%EB%8F%8416556',
    },
  },
  {
    id: 4,
    tag: '성폭력범죄 · 강제추행',
    title: '“운전 못한다”며 수강생 허벅지를 때린 강사',
    short: '운전연수 중 허벅지를 때림',
    story: [
      '운전강사 A씨는 연수 중 수강생 B씨가 지시대로 운전하지 못하자 화가 나, B씨의 오른쪽 허벅지를 주먹으로 한 번 세게 때렸습니다.',
      'B씨는 “화가 나서 때린 느낌이었지, 만진 느낌인지까지는 모르겠다”고 진술했습니다.',
      '같은 시기 다른 수강생도 “지시를 못 따르면 팔뚝이나 다리를 툭 치며 주의를 주곤 했다”고 말했습니다.',
      '검사는 강제추행으로 기소했고 1·2심은 유죄로 봤습니다. 쟁점은 ‘추행의 고의’가 증명됐는지입니다.',
    ],
    prosecution:
      '허벅지는 성적 부위입니다. 때린 행위 자체가 성적 수치심을 일으키는 추행이고, 강사는 그 부위를 골라 때렸습니다.',
    defense:
      '지시를 못 따라 화가 나서 때린 것입니다. 손이 닿은 곳이 허벅지였을 뿐 성적 의도는 없었습니다. 폭행이라면 몰라도 추행은 아닙니다.',
    answer: 'innocent',
    answerLabel: '무죄 (강제추행 무죄 취지)',
    issue: '허벅지를 때린 건 맞는데, ‘추행할 의도’가 증명됐다고 볼 수 있을까?',
    steps: [
      { court: '1심', ruling: '유죄 (벌금 200만 원)', tone: 'guilty' },
      { court: '2심', ruling: '항소기각 — 유죄 유지', tone: 'guilty' },
      { court: '대법원', ruling: '무죄 취지 파기환송', tone: 'innocent' },
    ],
    commentary: [
      '2심은 “허벅지를 때린 행위가 성적 수치심을 일으켜 강제추행에 해당한다”며 유죄를 유지했습니다.',
      '대법원은 강제추행죄도 행위마다 ‘추행의 고의’가 증명되어야 한다며, 폭행의 고의 가능성을 배제하지 않은 채 곧바로 추행의 고의를 추단할 수는 없다고 봤습니다.',
      '피해자 스스로 “만진 느낌인지까지는 모르겠다”고 한 점, 다른 수강생에게도 같은 방식으로 주의를 준 점이 결정적이었습니다.',
      '죄가 되지 않는다는 뜻이 아니라, ‘강제추행’으로는 증명이 부족하다는 판단입니다. 폭행죄는 별도로 문제 될 수 있습니다.',
    ],
    note: '이 사건에는 다른 강제추행 공소사실도 함께 있었고, 그 부분의 유죄 판단은 대법원에서도 유지되었습니다. 형이 하나였기 때문에 파기 범위가 판결 전부에 미쳤습니다.',
    source: {
      caseNo: '2024도3061',
      decidedAt: '2024. 8. 1.',
      court: '대법원',
      label: '국가법령정보센터',
      url: 'https://www.law.go.kr/LSW/precInfoP.do?precSeq=241379',
    },
  },
  {
    id: 5,
    tag: '재산범죄 · 공갈',
    title: '성폭력 고소 전 5,000만 원을 요구한 사람',
    short: '고소 전 합의금 5천만 원 요구',
    story: [
      'A씨는 B씨와 모텔에 투숙한 뒤 그를 준강간상해로 고소할 생각이었고, 고소 전에 B씨를 만나 합의금 5,000만 원을 요구했습니다.',
      '그 자리에서 “합의금을 안 주면 남자친구가 너를 어떻게 할지 모른다. 칼을 품고 다닌다”는 말도 했습니다.',
      'B씨가 응하지 않자 A씨는 실제로 고소했지만, 경찰은 증거 불충분으로 불송치(혐의없음) 결정을 했습니다.',
      '그 뒤 B씨가 A씨를 공갈미수로 고소했고 1·2심은 유죄로 봤습니다. 쟁점은 합의금 요구가 ‘정당한 권리 행사’였는지입니다.',
    ],
    prosecution:
      '합의금을 주지 않으면 불이익을 주겠다고 협박해 재물을 뜯어내려 했습니다. 고소 사건이 혐의없음으로 끝났으니 허위였습니다.',
    defense:
      '실제로 성폭력 피해를 입었다고 생각했고, 고소권을 행사하는 과정에서 합의금을 요구한 것입니다. 불송치됐다고 허위라고 단정할 수 없습니다.',
    answer: 'innocent',
    answerLabel: '무죄',
    issue: '고소가 불송치로 끝났다면, 합의금 요구는 곧바로 공갈이 될까?',
    steps: [
      { court: '1심', ruling: '유죄', tone: 'guilty' },
      { court: '2심', ruling: '유죄 (항소기각)', tone: 'guilty' },
      { court: '대법원', ruling: '무죄 취지 파기환송', tone: 'innocent' },
    ],
    commentary: [
      '1·2심은 B씨 진술의 신빙성을 인정해, 사회통념상 허용되는 범위를 넘는 해악의 고지라며 유죄로 판단했습니다.',
      '대법원은 “성폭력 신고가 불송치됐다고 해서 신고 내용이 허위라고 단정할 수 없다”는 무고죄 법리가 공갈죄에도 그대로 적용된다고 봤습니다.',
      'A씨는 사건 직후부터 피해를 주장했고, 고소 전 합의금 요구는 고소권 행사와 무관하다고 보기 어렵다고 했습니다.',
      '핵심: 합리적 의심이 조금이라도 남으면 피고인에게 유리하게 판단합니다. 유죄의 증명책임은 검사에게 있습니다.',
    ],
    source: {
      caseNo: '2024도3794',
      decidedAt: '2024. 11. 14.',
      court: '대법원',
      label: '국가법령정보센터',
      url: 'https://www.law.go.kr/LSW/precInfoP.do?precSeq=606511',
    },
  },
];

export const TOTAL = CASES.length;

export const SITE = {
  /** 앱 전체에 표기하는 제작자 명의(소속 표기는 넣지 않습니다) */
  maker: '제작: 김종엽 변호사',
  lawyerSiteLabel: '김종엽 변호사 홈페이지 / 법률상담',
  lawyerSiteUrl: 'https://kimjongyeop-law.vercel.app/',
  youtubeLabel: '유튜브 · 로툰 | 판례를 그리다',
  youtubeUrl: 'https://www.youtube.com/channel/UCt6xTVYvavZEbFdxDLAVP_Q',
  clueBoardLabel: '이의 있음! 법정 추리 보드',
  clueBoardTagline: '법정 단서를 모아 범인을 찾는 새 게임 · 무료',
  clueBoardUrl: 'https://kimjongyeop-courtroom-clue.vercel.app/',
  noteLabel: '김사부 노트 · 새로 나온 개인 메모장',
  noteUrl: 'https://kimsabu-note.vercel.app/',
  programsLabel: '전체 프로그램 11가지',
  programsUrl: 'https://kimjongyeop-law.vercel.app/programs',
  guidePdfUrl: '/guide.pdf',
  disclaimer:
    '※ 본 콘텐츠는 실제 대법원 판례를 일반인이 이해하기 쉽게 각색한 체험용 게임이며, 개별 사건의 법률적 판단과는 다를 수 있습니다.',
};
