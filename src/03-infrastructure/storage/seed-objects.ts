// 전체 10대 시대 역사 오브젝트(150종), 80초 퀴즈(150문항), 통합 대미궁 제작 레시피 마스터 모듈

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

// 10개 시대 구역별 오브젝트 배열 (구역 번호 1~10 매핑용)
export const ERA_ZONE_OBJECTS: Record<number, HistoricalObject[]> = {
  1: STAGE_01_OBJECTS,
  2: STAGE_02_OBJECTS,
  3: STAGE_03_OBJECTS,
  4: STAGE_04_OBJECTS,
  5: STAGE_05_OBJECTS,
  6: STAGE_06_OBJECTS,
  7: STAGE_07_OBJECTS,
  8: STAGE_08_OBJECTS,
  9: STAGE_09_OBJECTS,
  10: STAGE_10_OBJECTS,
};

// 도감 및 통합 스테이지용 전체 150종 플랫 배열 (중복 없음)
export const ALL_OBJECTS: HistoricalObject[] = [
  ...STAGE_01_OBJECTS,
  ...STAGE_02_OBJECTS,
  ...STAGE_03_OBJECTS,
  ...STAGE_04_OBJECTS,
  ...STAGE_05_OBJECTS,
  ...STAGE_06_OBJECTS,
  ...STAGE_07_OBJECTS,
  ...STAGE_08_OBJECTS,
  ...STAGE_09_OBJECTS,
  ...STAGE_10_OBJECTS,
];

export const ALL_QUIZZES: Quiz[] = [
  ...STAGE_01_QUIZZES,
  ...STAGE_02_QUIZZES,
  ...STAGE_03_QUIZZES,
  ...STAGE_04_QUIZZES,
  ...STAGE_05_QUIZZES,
  ...STAGE_06_QUIZZES,
  ...STAGE_07_QUIZZES,
  ...STAGE_08_QUIZZES,
  ...STAGE_09_QUIZZES,
  ...STAGE_10_QUIZZES,
];

// 통합 대미궁 대표 제작 레시피 (모든 시대 공작 재료와 호환)
export const UNIFIED_STAGE_CRAFTING: CraftingRecipe = {
  gimmickId: 'GIMMICK_UNIFIED_MASTER',
  stageId: 'STAGE_01',
  materials: {
    magnet: {
      materialId: 'STAGE_01_MAT_MASTER_MAGNET',
      name: '황실 천문 자철석 코어',
      crypticHint: '중앙 과학 공작소나 시대별 전시관 보관함에 봉인된 강력한 자성 광물',
      type: 'MAGNET',
      collected: false,
    },
    cord: {
      materialId: 'STAGE_01_MAT_MASTER_CORD',
      name: '장경각 명주 결속 꼰사',
      crypticHint: '심층 도서관 서가나 전통 공예 전시관 수납장에 보관된 질긴 결속 끈',
      type: 'CORD',
      collected: false,
    },
    rod: {
      materialId: 'STAGE_01_MAT_MASTER_ROD',
      name: '수장고 참나무 연장 장대',
      crypticHint: '공작소 적재함이나 대미궁 회랑 암석 블록 속에서 얻을 수 있는 곧은 지지대',
      type: 'ROD',
      collected: false,
    },
  },
  recipeScrollName: '[조합법 도면] 황실 만능 자력 인양기 비전서',
  recipeScrollHint:
    '중앙 서고(황실 심층 도서관)의 비전서 독서대[B]를 열람하거나, 공작소·교실 서랍에 숨겨진 도면을 찾으면 해독할 수 있습니다.',
  intermediateToolName: '명주 결속 연장 탐색봉',
  intermediateToolDesc: '단단한 나무·금속 지지대에 질긴 끈을 단단히 감아 깊은 틈새까지 닿게 만든 1차 도구',
  craftedToolName: '황실 만능 자력 인양기',
  narrowGapKeyDesc: '통합 황실 봉인 출구실 마스터 열쇠',
  isRecipeDiscovered: false,
  isToolCrafted: false,
  isCrafted: false,
  isKeyRetrieved: false,
};

// 하위 호환 및 통합 스테이지 딕셔너리 매핑 (통합 스테이지 STAGE_01은 전체 150종 오브젝트·퀴즈 포함)
export const ALL_STAGE_OBJECTS: Record<string, HistoricalObject[]> = {
  STAGE_01: ALL_OBJECTS,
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
  STAGE_01: ALL_QUIZZES,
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
  STAGE_01: UNIFIED_STAGE_CRAFTING,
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

// 도감용 유물 및 위인 조회 유틸
export function getObjectById(objectId: string): HistoricalObject | undefined {
  return ALL_OBJECTS.find((o) => o.objectId === objectId);
}

export function getQuizByObjectId(objectId: string): Quiz | undefined {
  return ALL_QUIZZES.find((q) => q.objectId === objectId);
}
