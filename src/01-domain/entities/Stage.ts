// 10개 스테이지 엔티티 정의
// Q1-C: Stage 1~8은 8대 시대, Stage 9는 위인 종합, Stage 10은 유물 종합

import type { EraId } from './Era';

export interface Stage {
  stageId: string;
  stageNumber: number; // 1 ~ 10
  eraId: EraId | 'ERA_MASTER_FIGURES' | 'ERA_MASTER_ARTIFACTS';
  stageTitle: string;
  mapWidthMeters: number;  // default 24.00
  mapHeightMeters: number; // default 18.00
  narrowGapType: string;   // 'IRON_BARS', 'UNDER_CABINET', etc.
  keyMinDistanceMeters: number; // default 5.00
  briefingLore: string;
  bgmConcept: string;
  spatialBackground: string;
  isMasterStage: boolean;  // Stage 9, 10 마스터 관문 여부
}

export const STAGE_IDS = {
  STAGE_01: 'STAGE_01',
  STAGE_02: 'STAGE_02',
  STAGE_03: 'STAGE_03',
  STAGE_04: 'STAGE_04',
  STAGE_05: 'STAGE_05',
  STAGE_06: 'STAGE_06',
  STAGE_07: 'STAGE_07',
  STAGE_08: 'STAGE_08',
  STAGE_09: 'STAGE_09',
  STAGE_10: 'STAGE_10',
} as const;

export type StageId = typeof STAGE_IDS[keyof typeof STAGE_IDS];

export const DEFAULT_MAP_WIDTH = 240.00;
export const DEFAULT_MAP_HEIGHT = 170.00;
export const DEFAULT_MIN_DISTANCE = 15.00;
