// 역사 오브젝트 (위인/유물) 엔티티
// 스테이지당 15개: 정답 10개 + 함정 5개

import type { EraId } from './Era';
import type { StageId } from './Stage';

export type ObjectCategory = 'ARTIFACT' | 'FIGURE';
export type ObjectState = 'HIDDEN' | 'DISCOVERED' | 'QUIZ_ACTIVE' | 'COLLECTED' | 'COOLDOWN';

export interface HistoricalObject {
  objectId: string;
  stageId: StageId;
  actualEraId: EraId | 'ERA_MASTER_FIGURES' | 'ERA_MASTER_ARTIFACTS';
  category: ObjectCategory;
  nameKo: string;
  isStageAnswer: boolean;        // true: 정답(10개), false: 함정(5개)
  altarSlotIndex: number | null; // 정답일 경우 1~10
  altarSlotHint: string | null;  // 제단 칸 힌트
  hidingSpotLabel: string;       // 숨겨진 장소 설명
  historicalDesc: string;        // 상세 역사 해설
  spriteAssetKey: string;
}

export interface HistoricalObjectInstance extends HistoricalObject {
  state: ObjectState;
  spawnX: number; // px
  spawnY: number; // px
  cooldownUntil?: number; // performance.now() timestamp
}

/**
 * 퀴즈 정답을 맞히기 전 보물/인물의 실제 이름(정답 스포일러)을 가리는 마스킹 명칭 반환
 */
export function getMaskedHistoricalTitle(category?: ObjectCategory | string): string {
  return category === 'FIGURE' ? '정체불명의 인물 사료' : '정체불명의 보물';
}

export function getMaskedHistoricalBadge(category?: ObjectCategory | string): string {
  return category === 'FIGURE' ? '미감정 인물' : '미감정 유물';
}
