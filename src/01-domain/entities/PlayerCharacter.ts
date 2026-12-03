// 플레이어 캐릭터 및 세션 엔티티

import type { CharacterOutfit } from './CharacterOutfit';
import { DEFAULT_CHARACTER_OUTFIT, resolveCharacterOutfit } from './CharacterOutfit';

export type CharacterGender = 'MALE' | 'FEMALE';
export type GameDifficulty = 'EASY' | 'NORMAL' | 'HARD' | 'HELL' | 'APOCALYPSE';

export interface DifficultyConfig {
  id: GameDifficulty;
  label: string;
  badge: string;
  color: string;
  borderColor: string;
  description: string;
  isBrightMap: boolean;
  staminaRegenMultiplier: number;
  staminaDelayBonusMs: number;
  miningRequiredClicks: number | null; // null이면 기본(변형별 2~5), 10이면 모든 채굴 10클릭 고정
  hasMonster: boolean;
  monsterSpeed: number;
  monsterFleeSpeed: number;
  maxPlayerHp: number;
  isOneHitKill: boolean;
  wipeAllOnAltarFail: boolean;
}

export const DIFFICULTY_CONFIGS: Record<GameDifficulty, DifficultyConfig> = {
  EASY: {
    id: 'EASY',
    label: '쉬움',
    badge: 'BRIGHT',
    color: '#7FD8A2',
    borderColor: 'rgba(127, 216, 162, 0.65)',
    description: '수장고 전체가 환하게 밝혀져 어둠 걱정 없이 편안하게 탐험하고 유물을 수집할 수 있습니다.',
    isBrightMap: true,
    staminaRegenMultiplier: 1.0,
    staminaDelayBonusMs: 0,
    miningRequiredClicks: null,
    hasMonster: false,
    monsterSpeed: 0,
    monsterFleeSpeed: 0,
    maxPlayerHp: 3,
    isOneHitKill: false,
    wipeAllOnAltarFail: false,
  },
  NORMAL: {
    id: 'NORMAL',
    label: '보통',
    badge: 'STANDARD',
    color: '#E8C582',
    borderColor: 'rgba(200, 168, 107, 0.72)',
    description: '기본 황실 수장고 조명과 표준 스태미나·채굴 밸런스로 정통 역사 방탈출을 즐깁니다.',
    isBrightMap: false,
    staminaRegenMultiplier: 1.0,
    staminaDelayBonusMs: 0,
    miningRequiredClicks: null,
    hasMonster: false,
    monsterSpeed: 0,
    monsterFleeSpeed: 0,
    maxPlayerHp: 3,
    isOneHitKill: false,
    wipeAllOnAltarFail: false,
  },
  HARD: {
    id: 'HARD',
    label: '어려움',
    badge: 'HARD',
    color: '#F6AD55',
    borderColor: 'rgba(246, 173, 85, 0.72)',
    description: '스태미나가 훨씬 느리게 회복되며, 모든 광맥·블록을 부수려면 정확히 10번 클릭해 채굴해야 합니다.',
    isBrightMap: false,
    staminaRegenMultiplier: 0.36,
    staminaDelayBonusMs: 650,
    miningRequiredClicks: 10,
    hasMonster: false,
    monsterSpeed: 0,
    monsterFleeSpeed: 0,
    maxPlayerHp: 3,
    isOneHitKill: false,
    wipeAllOnAltarFail: false,
  },
  HELL: {
    id: 'HELL',
    label: '지옥',
    badge: 'HELL',
    color: '#F56565',
    borderColor: 'rgba(245, 101, 101, 0.78)',
    description:
      '어려움 규칙 + 글리치 괴물 출현! 3회 피격 시 사망합니다. 등불 근처로 도망치거나 맵 곳곳의 옷장 9개에 숨어 피하세요.',
    isBrightMap: false,
    staminaRegenMultiplier: 0.36,
    staminaDelayBonusMs: 650,
    miningRequiredClicks: 10,
    hasMonster: true,
    monsterSpeed: 8.6,
    monsterFleeSpeed: 13.5,
    maxPlayerHp: 3,
    isOneHitKill: false,
    wipeAllOnAltarFail: false,
  },
  APOCALYPSE: {
    id: 'APOCALYPSE',
    label: '멸망',
    badge: 'APOCALYPSE',
    color: '#FF2A6D',
    borderColor: 'rgba(255, 42, 109, 0.88)',
    description:
      '극한의 공포! 글리치 괴물이 훨씬 빠르며 단 한 방에 즉사합니다. 등불과 9개 옷장, 스태미나 관리만이 생존의 열쇠입니다.',
    isBrightMap: false,
    staminaRegenMultiplier: 0.34,
    staminaDelayBonusMs: 750,
    miningRequiredClicks: 10,
    hasMonster: true,
    monsterSpeed: 12.2,
    monsterFleeSpeed: 15.5,
    maxPlayerHp: 1,
    isOneHitKill: true,
    wipeAllOnAltarFail: true,
  },
};

export const DIFFICULTY_LIST: GameDifficulty[] = ['EASY', 'NORMAL', 'HARD', 'HELL', 'APOCALYPSE'];

export function normalizeDifficulty(raw?: string | null): GameDifficulty {
  if (raw === 'EASY' || raw === 'NORMAL' || raw === 'HARD' || raw === 'HELL' || raw === 'APOCALYPSE') {
    return raw;
  }
  if (raw === 'CHALLENGE') return 'HARD';
  return 'NORMAL';
}

export function getDifficultyConfig(raw?: string | null): DifficultyConfig {
  return DIFFICULTY_CONFIGS[normalizeDifficulty(raw)];
}

export interface PlayerCharacter {
  sessionId: string;
  learnerName: string;
  characterGender: CharacterGender;
  outfit?: CharacterOutfit;
  currentStageNumber: number;
  unlockedStageMax: number;
  resetCount: number;
  difficulty: GameDifficulty; // Q2-C: 일반(스테이지 리셋) / 도전(Stage 1 리셋) 선택
  inventory: InventoryItem[];
  quizLogs: QuizLog[];
  collectedObjectIds: string[];  // 도감에 등록된 유물/위인
  updatedAt: number;
}

export interface InventoryItem {
  itemId: string;
  itemType:
    | 'HISTORICAL_OBJECT'
    | 'CRAFTING_MATERIAL'
    | 'CRAFTING_RECIPE'
    | 'CRAFTED_TOOL'
    | 'INTERMEDIATE_TOOL'
    | 'FINAL_ITEM'
    | 'KEY'
    | 'PUZZLE_PIECE'
    | 'SECRET_REWARD';
  nameKo: string;
  stageId: string;
  materialRole?: 'ROD' | 'CORD' | 'MAGNET';
  imageUrl?: string;
}

export interface QuizLog {
  quizId: string;
  objectId: string;
  stageId: string;
  isCorrect: boolean;
  timeTakenSeconds: number;  // 80초 대비 소요 시간
  timestamp: number;
}

export function createNewSession(
  learnerName: string,
  gender: CharacterGender,
  difficulty: GameDifficulty,
  outfit: Partial<CharacterOutfit> = DEFAULT_CHARACTER_OUTFIT
): PlayerCharacter {
  return {
    sessionId: crypto.randomUUID(),
    learnerName,
    characterGender: gender,
    outfit: resolveCharacterOutfit(outfit),
    currentStageNumber: 1,
    unlockedStageMax: 1,
    resetCount: 0,
    difficulty: normalizeDifficulty(difficulty),
    inventory: [],
    quizLogs: [],
    collectedObjectIds: [],
    updatedAt: Date.now(),
  };
}
