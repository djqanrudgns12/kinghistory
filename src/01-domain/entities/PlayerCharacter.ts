// 플레이어 캐릭터 및 세션 엔티티

export type CharacterGender = 'MALE' | 'FEMALE';
export type GameDifficulty = 'NORMAL' | 'CHALLENGE';

export interface PlayerCharacter {
  sessionId: string;
  learnerName: string;
  characterGender: CharacterGender;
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
  itemType: 'HISTORICAL_OBJECT' | 'CRAFTING_MATERIAL' | 'CRAFTED_TOOL' | 'KEY';
  nameKo: string;
  stageId: string;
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
  difficulty: GameDifficulty
): PlayerCharacter {
  return {
    sessionId: crypto.randomUUID(),
    learnerName,
    characterGender: gender,
    currentStageNumber: 1,
    unlockedStageMax: 1,
    resetCount: 0,
    difficulty,
    inventory: [],
    quizLogs: [],
    collectedObjectIds: [],
    updatedAt: Date.now(),
  };
}
