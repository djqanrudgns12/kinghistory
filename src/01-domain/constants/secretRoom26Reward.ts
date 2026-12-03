// 26번방(비밀의 방) 비밀 문제 및 특별 보상 공 [왈순] + 9번방·14번방 사이 복도 축구 골대 정의

export const SECRET_ROOM_26_REWARD_ID = 'SECRET_ROOM_26_REWARD';
export const SECRET_ROOM_26_REWARD_IMAGE = './rewards/secret-room-26-badge.png';
export const SECRET_ROOM_26_REWARD_NAME = '왈순';

export interface SoccerGoalSpec {
  id: string;
  label: string;
  // 골대 내부 득점 영역 (서쪽 입구 개방, 동쪽 그물망)
  x: number;
  y: number;
  w: number;
  h: number;
  // 잔디 피치 구역 (9번방 남쪽 벽 y=99 ~ 14번방 북쪽 벽 y=112 사이 복도)
  pitchX: number;
  pitchY: number;
  pitchW: number;
  pitchH: number;
  penaltySpotX: number;
  penaltySpotY: number;
}

export const SOCCER_GOAL_9_14: SoccerGoalSpec = {
  id: 'SOCCER_GOAL_9_14',
  label: '9번방·14번방 사이 복도 왈순 골대',
  x: 232.0,
  y: 102.2,
  w: 4.0,
  h: 6.6,
  pitchX: 213.0,
  pitchY: 100.2,
  pitchW: 23.0,
  pitchH: 10.6,
  penaltySpotX: 223.5,
  penaltySpotY: 105.5,
};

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
    '정답은 [훈민정음 해례본]입니다! 이제 특별 보상 공 [왈순]을 맵에서 굴리고 찰 수 있으며, 9번방과 14번방 사이 복도의 골대에 골을 넣으면 폭죽이 터집니다!',
};
