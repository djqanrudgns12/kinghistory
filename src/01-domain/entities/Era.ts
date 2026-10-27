// 8대 시대 엔티티 정의

export interface Era {
  eraId: string;
  eraNameKo: string;
  eraNameEn: string;
  chronologicalOrder: number; // 1 ~ 8
  descriptionSummary: string;
  bgmTrackKey: string;
  ambientThemeToken: string;
}

export const ERA_IDS = {
  STONE_AGE: 'ERA_01_STONE',
  GOJOSEON: 'ERA_02_GOJOSEON',
  THREE_KINGDOMS: 'ERA_03_THREE_KINGDOMS',
  LATER_THREE_KINGDOMS: 'ERA_04_LATER_THREE',
  GORYEO: 'ERA_05_GORYEO',
  JOSEON: 'ERA_06_JOSEON',
  KOREAN_EMPIRE: 'ERA_07_KOREAN_EMPIRE',
  JAPANESE_OCCUPATION: 'ERA_08_JAPANESE_OCC',
} as const;

export type EraId = typeof ERA_IDS[keyof typeof ERA_IDS];
