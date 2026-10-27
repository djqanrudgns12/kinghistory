// 스테이지 레포지토리 구현체

import type { IStageRepository } from '../../01-domain/repositories/IStageRepository';
import type { Stage, StageId } from '../../01-domain/entities/Stage';
import type { HistoricalObject } from '../../01-domain/entities/HistoricalObject';
import type { CraftingRecipe } from '../../01-domain/entities/CraftingRecipe';
import { STAGES_SEED } from '../storage/seed-stages';
import { ALL_STAGE_OBJECTS, ALL_STAGE_CRAFTING } from '../storage/seed-objects';

export class LocalStageRepository implements IStageRepository {
  async getStageById(stageId: StageId): Promise<Stage | null> {
    const stage = STAGES_SEED.find((s) => s.stageId === stageId);
    return stage ?? null;
  }

  async getAllStages(): Promise<Stage[]> {
    return [...STAGES_SEED];
  }

  async getStageObjects(stageId: StageId): Promise<HistoricalObject[]> {
    return ALL_STAGE_OBJECTS[stageId] ? [...ALL_STAGE_OBJECTS[stageId]] : [];
  }

  async getCraftingRecipe(stageId: StageId): Promise<CraftingRecipe | null> {
    const recipe = ALL_STAGE_CRAFTING[stageId];
    return recipe ? JSON.parse(JSON.stringify(recipe)) : null;
  }
}

export const stageRepository = new LocalStageRepository();
