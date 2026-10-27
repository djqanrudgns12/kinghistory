// 자석+끈+막대기 제작 조합 엔티티

import type { StageId } from './Stage';

export interface CraftingMaterial {
  materialId: string;
  name: string;
  crypticHint: string;
  type: 'MAGNET' | 'CORD' | 'ROD';
  collected: boolean;
}

export interface CraftingRecipe {
  gimmickId: string;
  stageId: StageId;
  materials: {
    magnet: CraftingMaterial;
    cord: CraftingMaterial;
    rod: CraftingMaterial;
  };
  craftedToolName: string;
  narrowGapKeyDesc: string;
  isCrafted: boolean;
  isKeyRetrieved: boolean;
}

export type MaterialType = 'MAGNET' | 'CORD' | 'ROD';
