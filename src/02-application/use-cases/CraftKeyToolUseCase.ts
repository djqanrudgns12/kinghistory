// 작업대 다단계 조합 유스케이스 (조합법 도면 탐색 필수 + 조합법 위치 순서 검증):
// 0단계: 맵(교실·복도 또는 도서관 비전서 서가)에서 [조합법 도면] 발견
// 1단계: 조합법대로 [좌측 ① 지지대 축(나무/장대)] + [우측 ② 결속부(끈/줄)] 드래그 배치 ➔ 1차 결합 도구 제작
// 2단계: 조합법대로 [좌측 ① 연장 몸체(1차 도구)] + [우측 ② 자성 흡착부(자석/원석)] 드래그 배치 ➔ 최종 인양 아이템 완성
// 3단계: 완성된 인양 아이템을 드래그 조작하여 협소한 틈새의 열쇠 인양

import type { CraftingRecipe } from '../../01-domain/entities/CraftingRecipe';
import {
  classifyCraftingItemRole,
  getIntermediateToolName,
  getRecipeScrollName,
} from '../../01-domain/entities/CraftingRecipe';
import type { PlayerCharacter } from '../../01-domain/entities/PlayerCharacter';

export interface CraftResult {
  success: boolean;
  message: string;
  craftedToolName?: string;
  craftedItemId?: string;
  stageStep?: 1 | 2;
}

export class CraftKeyToolUseCase {
  private hasDiscoveredRecipe(recipe: CraftingRecipe, player: PlayerCharacter): boolean {
    if (recipe.isRecipeDiscovered) return true;
    return player.inventory.some(
      (i) => i.itemType === 'CRAFTING_RECIPE' || i.itemId === `RECIPE_${recipe.stageId}`
    );
  }

  /**
   * 1단계: 지지대(rod)와 결속재(cord)를 조합하여 [1차 도구] 제작
   */
  craftIntermediateTool(params: {
    recipe: CraftingRecipe;
    player: PlayerCharacter;
    specificRodId?: string;
    specificCordId?: string;
  }): CraftResult {
    const { recipe, player, specificRodId, specificCordId } = params;

    if (!this.hasDiscoveredRecipe(recipe, player)) {
      return {
        success: false,
        message: `🔒 아직 조합법을 모릅니다! 교실·복도에 숨겨진 [📜 ${getRecipeScrollName(recipe)}] 또는 도서관 비전서 서가를 먼저 찾아 조합법을 해독하세요.`,
      };
    }

    const toolName = getIntermediateToolName(recipe);
    const intermediateToolId = `INTERMEDIATE_TOOL_${recipe.stageId}`;

    const hasTool = player.inventory.some((i) => i.itemId === intermediateToolId);
    if (recipe.isToolCrafted || hasTool) {
      return {
        success: false,
        message: `이미 [${toolName}]이(가) 제작되어 있습니다. 2단계 조합법대로 도구와 자석 원석을 배치하세요.`,
      };
    }

    const rodItem = specificRodId
      ? player.inventory.find((i) => i.itemId === specificRodId)
      : player.inventory.find((i) => classifyCraftingItemRole(i, recipe) === 'ROD');

    const cordItem = specificCordId
      ? player.inventory.find((i) => i.itemId === specificCordId)
      : player.inventory.find((i) => classifyCraftingItemRole(i, recipe) === 'CORD');

    if (!rodItem || !cordItem) {
      const missing: string[] = [];
      if (!rodItem) missing.push(`[지지대: ${recipe.materials.rod.name} 등]`);
      if (!cordItem) missing.push(`[결속재: ${recipe.materials.cord.name}]`);
      return {
        success: false,
        message: `1단계 조합 재료가 부족합니다: ${missing.join(', ')}`,
      };
    }

    // 선택한 지지대와 결속재 각 1개 소모
    let rodConsumed = false;
    let cordConsumed = false;
    player.inventory = player.inventory.filter((i) => {
      if (!rodConsumed && i.itemId === rodItem.itemId) {
        rodConsumed = true;
        return false;
      }
      if (!cordConsumed && i.itemId === cordItem.itemId) {
        cordConsumed = true;
        return false;
      }
      return true;
    });

    player.inventory.push({
      itemId: intermediateToolId,
      itemType: 'INTERMEDIATE_TOOL',
      nameKo: toolName,
      stageId: recipe.stageId,
    });

    recipe.isToolCrafted = true;
    recipe.isRecipeDiscovered = true;

    return {
      success: true,
      message: `[1단계 조립 완성] 🪵 [${rodItem.nameKo}]와(과) 🪢 [${cordItem.nameKo}]을(를) 조합법대로 결속하여 🛠️ [${toolName}]을(를) 제작했습니다! 이제 2단계 조합법대로 자석 원석을 결합하세요.`,
      craftedToolName: toolName,
      craftedItemId: intermediateToolId,
      stageStep: 1,
    };
  }

  /**
   * 2단계: 1단계 [도구]와 자성체(magnet)를 결합하여 [최종 인양 아이템] 제작
   */
  craftFinalItemWithTool(params: {
    recipe: CraftingRecipe;
    player: PlayerCharacter;
    specificToolId?: string;
    specificMagnetId?: string;
  }): CraftResult {
    const { recipe, player, specificToolId, specificMagnetId } = params;

    if (!this.hasDiscoveredRecipe(recipe, player)) {
      return {
        success: false,
        message: `🔒 아직 조합법을 모릅니다! 먼저 방 안에서 [📜 ${getRecipeScrollName(recipe)}]을(를) 찾아오세요.`,
      };
    }

    if (recipe.isCrafted) {
      return {
        success: false,
        message: '이미 최종 인양 도구가 완성되어 있습니다.',
      };
    }

    const toolItem = specificToolId
      ? player.inventory.find((i) => i.itemId === specificToolId)
      : player.inventory.find(
          (i) => classifyCraftingItemRole(i, recipe) === 'INTERMEDIATE_TOOL'
        );

    const magnetItem = specificMagnetId
      ? player.inventory.find((i) => i.itemId === specificMagnetId)
      : player.inventory.find((i) => classifyCraftingItemRole(i, recipe) === 'MAGNET');

    if (!toolItem) {
      return {
        success: false,
        message: `먼저 1단계 조합법대로 [${getIntermediateToolName(recipe)}]을(를) 제작해야 합니다!`,
      };
    }

    if (!magnetItem) {
      return {
        success: false,
        message: `2단계 자성 흡착 재료 [${recipe.materials.magnet.name}]이(가) 부족합니다. 방 안을 탐색해 획득하세요.`,
      };
    }

    let toolConsumed = false;
    let magnetConsumed = false;
    player.inventory = player.inventory.filter((i) => {
      if (!toolConsumed && i.itemId === toolItem.itemId) {
        toolConsumed = true;
        return false;
      }
      if (!magnetConsumed && i.itemId === magnetItem.itemId) {
        magnetConsumed = true;
        return false;
      }
      return true;
    });

    const finalItemId = `CRAFTED_TOOL_${recipe.stageId}`;
    player.inventory.push({
      itemId: finalItemId,
      itemType: 'FINAL_ITEM',
      nameKo: recipe.craftedToolName,
      stageId: recipe.stageId,
    });

    recipe.isCrafted = true;
    recipe.isRecipeDiscovered = true;

    return {
      success: true,
      message: `[2단계 최종 완성] 🛠️ [${toolItem.nameKo}] 끝에 🧲 [${magnetItem.nameKo}]을(를) 장착하여 🗝️ [${recipe.craftedToolName}]을(를) 완성했습니다! 이제 도서관 협소한 틈새에서 열쇠를 드래그해 인양할 수 있습니다.`,
      craftedToolName: recipe.craftedToolName,
      craftedItemId: finalItemId,
      stageStep: 2,
    };
  }

  /**
   * 조합법 도면의 위치(좌측 Zone A + 우측 Zone B)에 드래그하여 올린 아이템 검증 및 조립 실행
   */
  craftWithSlots(params: {
    item1Id: string; // 좌측 Zone A (지지대 축 / 연장 몸체 자리)
    item2Id: string; // 우측 Zone B (결속 매듭 / 자성 흡착부 자리)
    recipe: CraftingRecipe;
    player: PlayerCharacter;
  }): CraftResult {
    const { item1Id, item2Id, recipe, player } = params;

    if (!this.hasDiscoveredRecipe(recipe, player)) {
      return {
        success: false,
        message: `🔒 아직 조합법 도면을 찾지 못했습니다! 방 안이나 도서관에서 [📜 조합법 설계도]를 먼저 찾아야 정확한 조합법대로 만들 수 있습니다.`,
      };
    }

    const item1 = player.inventory.find((i) => i.itemId === item1Id);
    const item2 = player.inventory.find((i) => i.itemId === item2Id);

    if (!item1 || !item2) {
      return {
        success: false,
        message: '조립판에 놓인 재료를 소지품에서 확인할 수 없습니다.',
      };
    }

    const role1 = classifyCraftingItemRole(item1, recipe);
    const role2 = classifyCraftingItemRole(item2, recipe);

    // 1단계 정위치 조합 검사: [좌측 ① 지지대(ROD)] + [우측 ② 결속재(CORD)]
    if (role1 === 'ROD' && role2 === 'CORD') {
      return this.craftIntermediateTool({
        recipe,
        player,
        specificRodId: item1.itemId,
        specificCordId: item2.itemId,
      });
    }

    // 1단계 역위치 경고 (조합법대로 놓도록 안내)
    if (role1 === 'CORD' && role2 === 'ROD') {
      return {
        success: false,
        message:
          '⚠️ 조합법 설계도와 좌우 위치가 반대입니다! 좌측 [① 지지대 축 자리]에 나무/장대를, 우측 [② 결속 매듭 자리]에 끈/줄을 드래그하여 옮겨 주세요.',
      };
    }

    // 2단계 정위치 조합 검사: [좌측 ① 연장 몸체(INTERMEDIATE_TOOL)] + [우측 ② 자성 코어(MAGNET)]
    if (role1 === 'INTERMEDIATE_TOOL' && role2 === 'MAGNET') {
      return this.craftFinalItemWithTool({
        recipe,
        player,
        specificToolId: item1.itemId,
        specificMagnetId: item2.itemId,
      });
    }

    // 2단계 역위치 경고
    if (role1 === 'MAGNET' && role2 === 'INTERMEDIATE_TOOL') {
      return {
        success: false,
        message:
          '⚠️ 조합법 설계도와 좌우 위치가 반대입니다! 좌측 [① 연장 몸체 자리]에 1차 도구를, 우측 [② 자성 코어 자리]에 자석 원석을 드래그하여 옮겨 주세요.',
      };
    }

    // 나무 + 자석 바로 합치려 한 경우 안내
    if (
      (role1 === 'ROD' && role2 === 'MAGNET') ||
      (role1 === 'MAGNET' && role2 === 'ROD')
    ) {
      return {
        success: false,
        message:
          '⚠️ 끈 없이 나무에 자석을 바로 붙일 수 없습니다! 조합법 1단계대로 [지지대 + 끈]을 먼저 조립하여 1차 도구를 만드세요.',
      };
    }

    return {
      success: false,
      message:
        '조합법 설계도와 일치하지 않는 재료 배치입니다. 상단 조합법 도면을 확인하고 알맞은 재료를 드래그하여 옮기세요.',
    };
  }

  /**
   * 단계별 실행 (호환용)
   */
  execute(params: {
    recipe: CraftingRecipe;
    player: PlayerCharacter;
  }): CraftResult {
    const { recipe } = params;

    if (!recipe.isToolCrafted) {
      return this.craftIntermediateTool(params);
    }

    if (!recipe.isCrafted) {
      return this.craftFinalItemWithTool(params);
    }

    return {
      success: false,
      message: '이미 모든 도구와 아이템 제작이 완료되었습니다.',
    };
  }

  /**
   * 좁은 틈새에서 완성된 도구/아이템을 써서 열쇠 인양 실행
   */
  retrieveKey(params: {
    recipe: CraftingRecipe;
    player: PlayerCharacter;
  }): { success: boolean; message: string } {
    const { recipe, player } = params;

    if (recipe.isKeyRetrieved) {
      return { success: false, message: '이미 열쇠를 획득했습니다.' };
    }

    const hasFinalItem = player.inventory.some(
      (i) =>
        classifyCraftingItemRole(i, recipe) === 'FINAL_ITEM' &&
        i.stageId === recipe.stageId
    );

    if (!hasFinalItem && !recipe.isCrafted) {
      return {
        success: false,
        message: `틈이 너무 좁고 깊어 손이 닿지 않습니다! 조합법과 재료를 찾아 제작 조작창에서 [${recipe.craftedToolName}]을(를) 먼저 완성해야 합니다.`,
      };
    }

    player.inventory.push({
      itemId: `KEY_${recipe.stageId}`,
      itemType: 'KEY',
      nameKo: `${recipe.stageId} 탈출 열쇠`,
      stageId: recipe.stageId,
    });

    recipe.isKeyRetrieved = true;

    return {
      success: true,
      message: `🗝️ 완성된 [${recipe.craftedToolName}]을(를) 협소한 틈새로 조심스럽게 밀어 넣어 [${recipe.stageId} 탈출 열쇠]를 성공적으로 건져올렸습니다!`,
    };
  }
}

export const craftKeyToolUseCase = new CraftKeyToolUseCase();
