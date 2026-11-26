// 나무+물건 조합 도구 및 도구 활용 아이템 다단계 제작 엔티티 (조합법 도면 탐색 포함)

import type { StageId } from './Stage';
import type { InventoryItem } from './PlayerCharacter';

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
    rod: CraftingMaterial; // 지지대 / 나무 / 장대 재료
  };
  recipeScrollName?: string; // 맵에서 찾아야 하는 조합법 도면 이름
  recipeScrollHint?: string; // 조합법 도면 은닉 힌트
  intermediateToolName?: string; // 1단계: 지지대(나무) + 결속재(끈)로 만든 도구 이름
  intermediateToolDesc?: string;
  craftedToolName: string; // 2단계: 1단계 도구 + 자성체(자석)로 만든 최종 완성 아이템 이름
  narrowGapKeyDesc: string;
  isRecipeDiscovered?: boolean; // 조합법 도면 발견(해독) 완료 여부
  isToolCrafted?: boolean; // 1단계 도구 제작 완료 여부
  isCrafted: boolean; // 2단계 최종 아이템 제작 완료 여부
  isKeyRetrieved: boolean;
}

export type MaterialType = 'MAGNET' | 'CORD' | 'ROD';

export type CraftingItemRole =
  | 'ROD'
  | 'CORD'
  | 'MAGNET'
  | 'INTERMEDIATE_TOOL'
  | 'FINAL_ITEM'
  | 'RECIPE'
  | 'OTHER';

export function getRecipeScrollName(recipe: CraftingRecipe): string {
  return recipe.recipeScrollName || `[조합법 도면] ${recipe.craftedToolName} 제작 비전서`;
}

export function getIntermediateToolName(recipe: CraftingRecipe): string {
  return recipe.intermediateToolName || `${recipe.materials.rod.name} 결속 연장대`;
}

/**
 * 스테이지별 다양한 명칭의 재료와 도구를 정확히 분류하는 도메인 헬퍼
 */
export function classifyCraftingItemRole(
  item: InventoryItem | undefined | null,
  recipe?: CraftingRecipe | null
): CraftingItemRole {
  if (!item) return 'OTHER';

  if (
    item.itemType === 'CRAFTING_RECIPE' ||
    (recipe && item.itemId === `RECIPE_${recipe.stageId}`)
  ) {
    return 'RECIPE';
  }

  if (
    (recipe && item.itemId === `CRAFTED_TOOL_${recipe.stageId}`) ||
    item.itemType === 'FINAL_ITEM' ||
    item.itemType === 'CRAFTED_TOOL'
  ) {
    return 'FINAL_ITEM';
  }

  if (
    (recipe && item.itemId === `INTERMEDIATE_TOOL_${recipe.stageId}`) ||
    item.itemType === 'INTERMEDIATE_TOOL'
  ) {
    return 'INTERMEDIATE_TOOL';
  }

  if (item.materialRole === 'ROD' || (recipe && item.itemId === recipe.materials.rod.materialId)) {
    return 'ROD';
  }
  if (item.materialRole === 'CORD' || (recipe && item.itemId === recipe.materials.cord.materialId)) {
    return 'CORD';
  }
  if (item.materialRole === 'MAGNET' || (recipe && item.itemId === recipe.materials.magnet.materialId)) {
    return 'MAGNET';
  }

  // 하위 호환 폴백 (기존 저장 데이터용)
  const n = item.nameKo;
  if (
    item.itemId.includes('EXTRA_WOOD') ||
    n.includes('나무') ||
    n.includes('가지') ||
    n.includes('목재') ||
    n.includes('장작') ||
    n.includes('창대') ||
    n.includes('자루') ||
    n.includes('깃대') ||
    n.includes('황동대') ||
    n.includes('측정봉') ||
    n.includes('롤러 축') ||
    n.includes('지휘봉') ||
    n.includes('장대')
  ) {
    return 'ROD';
  }
  if (
    n.includes('끈') ||
    n.includes('줄') ||
    n.includes('넝쿨') ||
    n.includes('삼베') ||
    n.includes('밧줄') ||
    n.includes('꼰사')
  ) {
    return 'CORD';
  }
  if (
    n.includes('자석') ||
    n.includes('자철석') ||
    n.includes('원석') ||
    n.includes('보주') ||
    n.includes('전자석')
  ) {
    return 'MAGNET';
  }

  return 'OTHER';
}
