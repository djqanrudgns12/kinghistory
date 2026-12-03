// 26번방(비밀의 방) 비밀 문제 및 특별 보상 정의

export const SECRET_ROOM_26_REWARD_ID = 'SECRET_ROOM_26_REWARD';
export const SECRET_ROOM_26_REWARD_IMAGE = './rewards/secret-room-26-badge.png';
export const SECRET_ROOM_26_REWARD_NAME = '26번방 비밀의 수호 배지';

export interface SecretRoom26QuizOption {
  key: 'A' | 'B' | 'C' | 'D';
  label: string;
}

export const SECRET_ROOM_26_QUIZ: {
  title: string;
  question: string;
  hint: string;
  options: SecretRoom26QuizOption[];
  correctKey: 'A' | 'B' | 'C' | 'D';
  explanation: string;
} = {
  title: '26번 비밀의 방 · 황실 비보 금고 해제 문제',
  question:
    '조선 세종대왕이 백성을 위해 창제한 훈민정음의 창제 원리와 용례를 상세히 풀이한 해설서로, 국보이자 유네스코 세계기록유산으로 등재된 문화유산은 무엇인가?',
  hint: '힌트: 조선시대관(제06관)에서 만날 수 있는 세종대왕의 대표 기록유산입니다.',
  options: [
    { key: 'A', label: '훈민정음 해례본' },
    { key: 'B', label: '팔만대장경판' },
    { key: 'C', label: '직지심체요절' },
    { key: 'D', label: '삼국사기' },
  ],
  correctKey: 'A',
  explanation:
    '정답은 [훈민정음 해례본]입니다! 1446년 반포된 훈민정음의 제자 원리와 용례를 담은 해설서로, 1997년 유네스코 세계기록유산에 등재되었습니다.',
};
