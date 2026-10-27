// 스테이지 레포지토리 인터페이스

import type { Stage, StageId } from '../entities/Stage';
import type { HistoricalObject } from '../entities/HistoricalObject';
import type { CraftingRecipe } from '../entities/CraftingRecipe';

export interface IStageRepository {
  getStageById(stageId: StageId): Promise<Stage | null>;
  getAllStages(): Promise<Stage[]>;
  getStageObjects(stageId: StageId): Promise<HistoricalObject[]>;
  getCraftingRecipe(stageId: StageId): Promise<CraftingRecipe | null>;
}
