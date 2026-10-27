// 전체 10개 스테이지 역사 오브젝트, 80초 퀴즈, 조합 레시피 통합 마스터 모듈
// 총 150개 오브젝트 (스테이지별 정답 10개 + 함정 5개), 150개 퀴즈 (80초 제한), 10개 제작대 조합 레시피

import type { HistoricalObject } from '../../01-domain/entities/HistoricalObject';
import type { Quiz } from '../../01-domain/entities/Quiz';
import type { CraftingRecipe } from '../../01-domain/entities/CraftingRecipe';

import { STAGE_01_OBJECTS, STAGE_01_QUIZZES, STAGE_01_CRAFTING } from './seeds/stage-01-stone';
import { STAGE_02_OBJECTS, STAGE_02_QUIZZES, STAGE_02_CRAFTING } from './seeds/stage-02-gojoseon';
import { STAGE_03_OBJECTS, STAGE_03_QUIZZES, STAGE_03_CRAFTING } from './seeds/stage-03-three-kingdoms';
import { STAGE_04_OBJECTS, STAGE_04_QUIZZES, STAGE_04_CRAFTING } from './seeds/stage-04-later-three';
import { STAGE_05_OBJECTS, STAGE_05_QUIZZES, STAGE_05_CRAFTING } from './seeds/stage-05-goryeo';
import { STAGE_06_OBJECTS, STAGE_06_QUIZZES, STAGE_06_CRAFTING } from './seeds/stage-06-joseon';
import { STAGE_07_OBJECTS, STAGE_07_QUIZZES, STAGE_07_CRAFTING } from './seeds/stage-07-korean-empire';
import { STAGE_08_OBJECTS, STAGE_08_QUIZZES, STAGE_08_CRAFTING } from './seeds/stage-08-japanese-occ';
import { STAGE_09_OBJECTS, STAGE_09_QUIZZES, STAGE_09_CRAFTING } from './seeds/stage-09-master-figures';
import { STAGE_10_OBJECTS, STAGE_10_QUIZZES, STAGE_10_CRAFTING } from './seeds/stage-10-master-artifacts';

// 개별 스테이지 re-export
export {
  STAGE_01_OBJECTS, STAGE_01_QUIZZES, STAGE_01_CRAFTING,
  STAGE_02_OBJECTS, STAGE_02_QUIZZES, STAGE_02_CRAFTING,
  STAGE_03_OBJECTS, STAGE_03_QUIZZES, STAGE_03_CRAFTING,
  STAGE_04_OBJECTS, STAGE_04_QUIZZES, STAGE_04_CRAFTING,
  STAGE_05_OBJECTS, STAGE_05_QUIZZES, STAGE_05_CRAFTING,
  STAGE_06_OBJECTS, STAGE_06_QUIZZES, STAGE_06_CRAFTING,
  STAGE_07_OBJECTS, STAGE_07_QUIZZES, STAGE_07_CRAFTING,
  STAGE_08_OBJECTS, STAGE_08_QUIZZES, STAGE_08_CRAFTING,
  STAGE_09_OBJECTS, STAGE_09_QUIZZES, STAGE_09_CRAFTING,
  STAGE_10_OBJECTS, STAGE_10_QUIZZES, STAGE_10_CRAFTING,
};

// 딕셔너리 매핑
export const ALL_STAGE_OBJECTS: Record<string, HistoricalObject[]> = {
  STAGE_01: STAGE_01_OBJECTS,
  STAGE_02: STAGE_02_OBJECTS,
  STAGE_03: STAGE_03_OBJECTS,
  STAGE_04: STAGE_04_OBJECTS,
  STAGE_05: STAGE_05_OBJECTS,
  STAGE_06: STAGE_06_OBJECTS,
  STAGE_07: STAGE_07_OBJECTS,
  STAGE_08: STAGE_08_OBJECTS,
  STAGE_09: STAGE_09_OBJECTS,
  STAGE_10: STAGE_10_OBJECTS,
};

export const ALL_STAGE_QUIZZES: Record<string, Quiz[]> = {
  STAGE_01: STAGE_01_QUIZZES,
  STAGE_02: STAGE_02_QUIZZES,
  STAGE_03: STAGE_03_QUIZZES,
  STAGE_04: STAGE_04_QUIZZES,
  STAGE_05: STAGE_05_QUIZZES,
  STAGE_06: STAGE_06_QUIZZES,
  STAGE_07: STAGE_07_QUIZZES,
  STAGE_08: STAGE_08_QUIZZES,
  STAGE_09: STAGE_09_QUIZZES,
  STAGE_10: STAGE_10_QUIZZES,
};

export const ALL_STAGE_CRAFTING: Record<string, CraftingRecipe> = {
  STAGE_01: STAGE_01_CRAFTING,
  STAGE_02: STAGE_02_CRAFTING,
  STAGE_03: STAGE_03_CRAFTING,
  STAGE_04: STAGE_04_CRAFTING,
  STAGE_05: STAGE_05_CRAFTING,
  STAGE_06: STAGE_06_CRAFTING,
  STAGE_07: STAGE_07_CRAFTING,
  STAGE_08: STAGE_08_CRAFTING,
  STAGE_09: STAGE_09_CRAFTING,
  STAGE_10: STAGE_10_CRAFTING,
};

// 플랫 배열
export const ALL_OBJECTS: HistoricalObject[] = Object.values(ALL_STAGE_OBJECTS).flat();
export const ALL_QUIZZES: Quiz[] = Object.values(ALL_STAGE_QUIZZES).flat();

// 도감용 유물 및 위인 조회 유틸
export function getObjectById(objectId: string): HistoricalObject | undefined {
  return ALL_OBJECTS.find(o => o.objectId === objectId);
}

export function getQuizByObjectId(objectId: string): Quiz | undefined {
  return ALL_QUIZZES.find(q => q.objectId === objectId);
}
