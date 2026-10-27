// 작업대 도구 조합 유스케이스 (자석 + 끈 + 막대기)

import type { CraftingRecipe } from '../../01-domain/entities/CraftingRecipe';
import type { PlayerCharacter } from '../../01-domain/entities/PlayerCharacter';

export interface CraftResult {
  success: boolean;
  message: string;
  craftedToolName?: string;
}

export class CraftKeyToolUseCase {
  execute(params: {
    recipe: CraftingRecipe;
    player: PlayerCharacter;
  }): CraftResult {
    const { recipe, player } = params;

    if (recipe.isCrafted) {
      return {
        success: false,
        message: '이미 도구가 완성되어 있습니다.',
      };
    }

    // 플레이어 인벤토리에서 재료 3종 검사
    const hasMagnet = player.inventory.some((i) => i.itemId === recipe.materials.magnet.materialId);
    const hasCord = player.inventory.some((i) => i.itemId === recipe.materials.cord.materialId);
    const hasRod = player.inventory.some((i) => i.itemId === recipe.materials.rod.materialId);

    if (!hasMagnet || !hasCord || !hasRod) {
      const missing: string[] = [];
      if (!hasMagnet) missing.push(recipe.materials.magnet.name);
      if (!hasCord) missing.push(recipe.materials.cord.name);
      if (!hasRod) missing.push(recipe.materials.rod.name);

      return {
        success: false,
        message: `조합 재료가 부족합니다: ${missing.join(', ')}`,
      };
    }

    // 재료 소모
    player.inventory = player.inventory.filter(
      (i) =>
        i.itemId !== recipe.materials.magnet.materialId &&
        i.itemId !== recipe.materials.cord.materialId &&
        i.itemId !== recipe.materials.rod.materialId
    );

    // 조합 완성 도구 지급
    player.inventory.push({
      itemId: `CRAFTED_TOOL_${recipe.stageId}`,
      itemType: 'CRAFTED_TOOL',
      nameKo: recipe.craftedToolName,
      stageId: recipe.stageId,
    });

    recipe.isCrafted = true;

    return {
      success: true,
      message: `[${recipe.craftedToolName}] 제작 성공! 좁은 틈새의 열쇠를 인양할 수 있습니다.`,
      craftedToolName: recipe.craftedToolName,
    };
  }

  // 좁은 틈새에서 열쇠 인양 실행
  retrieveKey(params: {
    recipe: CraftingRecipe;
    player: PlayerCharacter;
  }): { success: boolean; message: string } {
    const { recipe, player } = params;

    if (recipe.isKeyRetrieved) {
      return { success: false, message: '이미 열쇠를 획득했습니다.' };
    }

    const hasTool = player.inventory.some((i) => i.itemType === 'CRAFTED_TOOL' && i.stageId === recipe.stageId);
    if (!hasTool) {
      return {
        success: false,
        message: `틈이 너무 좁고 깊어 손이 닿지 않습니다! 제작대에서 [${recipe.craftedToolName}]을 먼저 제작하세요.`,
      };
    }

    // 열쇠 지급
    player.inventory.push({
      itemId: `KEY_${recipe.stageId}`,
      itemType: 'KEY',
      nameKo: `${recipe.stageId} 탈출 열쇠`,
      stageId: recipe.stageId,
    });

    recipe.isKeyRetrieved = true;

    return {
      success: true,
      message: `인양 도구를 조심스럽게 밀어 넣어 [${recipe.stageId} 탈출 열쇠]를 성공적으로 건져올렸습니다!`,
    };
  }
}

export const craftKeyToolUseCase = new CraftKeyToolUseCase();
