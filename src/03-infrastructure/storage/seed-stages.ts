// 시드 데이터: 10대 시대 구역이 하나로 통합된 초대형 황실 수장고 대미궁 (240m x 170m = 40,800㎡)

import type { Stage } from '../../01-domain/entities/Stage';

export interface EraZoneMeta {
  zoneNumber: number; // 1 ~ 10
  legacyStageId: string;
  eraId: Stage['eraId'];
  zoneCode: string;
  zoneTitle: string;
  shortName: string;
  wingPositionLabel: string;
  summary: string;
  accentColor: string;
}

export const ERA_ZONES_META: EraZoneMeta[] = [
  {
    zoneNumber: 1,
    legacyStageId: 'STAGE_01',
    eraId: 'ERA_01_STONE',
    zoneCode: 'ZONE 01',
    zoneTitle: '제01관 · 석기시대 선사 유적관',
    shortName: '석기시대관',
    wingPositionLabel: '북서 1구역',
    summary: '연천 전곡리 주먹도끼와 암사동 빗살무늬 토기가 보존된 선사 연구실',
    accentColor: '#7B8FA8',
  },
  {
    zoneNumber: 2,
    legacyStageId: 'STAGE_02',
    eraId: 'ERA_02_GOJOSEON',
    zoneCode: 'ZONE 02',
    zoneTitle: '제02관 · 고조선 청동 제천관',
    shortName: '고조선관',
    wingPositionLabel: '북서 2구역',
    summary: '단군왕검의 개천 신화와 비파형 동검·고인돌 유물이 깃든 제천 홀',
    accentColor: '#A88B56',
  },
  {
    zoneNumber: 3,
    legacyStageId: 'STAGE_03',
    eraId: 'ERA_03_THREE_KINGDOMS',
    zoneCode: 'ZONE 03',
    zoneTitle: '제03관 · 삼국·가야 황금 고분관',
    shortName: '삼국·가야관',
    wingPositionLabel: '북동 1구역',
    summary: '고구려의 기상, 백제 금동대향로, 신라 천마총 금관과 가야 철기 전시관',
    accentColor: '#D4A84F',
  },
  {
    zoneNumber: 4,
    legacyStageId: 'STAGE_04',
    eraId: 'ERA_04_LATER_THREE',
    zoneCode: 'ZONE 04',
    zoneTitle: '제04관 · 후삼국 작전 지휘소',
    shortName: '후삼국관',
    wingPositionLabel: '북동 2구역',
    summary: '견훤·궁예·왕건의 치열한 삼한 일통 전략과 전투 기록이 모인 작전실',
    accentColor: '#BA6D58',
  },
  {
    zoneNumber: 5,
    legacyStageId: 'STAGE_05',
    eraId: 'ERA_05_GORYEO',
    zoneCode: 'ZONE 05',
    zoneTitle: '제05관 · 고려 장경판전 & 청자관',
    shortName: '고려시대관',
    wingPositionLabel: '서측 중앙구역',
    summary: '팔만대장경 판가와 비색 상감청자, 직지심체요절이 보존된 고려 유산관',
    accentColor: '#5BA392',
  },
  {
    zoneNumber: 6,
    legacyStageId: 'STAGE_06',
    eraId: 'ERA_06_JOSEON',
    zoneCode: 'ZONE 06',
    zoneTitle: '제06관 · 조선 집현전 & 과학관',
    shortName: '조선시대관',
    wingPositionLabel: '동측 중앙구역',
    summary: '훈민정음 해례본과 자격루·측우기·거북선이 살아 숨 쉬는 문예과학관',
    accentColor: '#6D88C4',
  },
  {
    zoneNumber: 7,
    legacyStageId: 'STAGE_07',
    eraId: 'ERA_07_KOREAN_EMPIRE',
    zoneCode: 'ZONE 07',
    zoneTitle: '제07관 · 대한제국 석조전 근대관',
    shortName: '대한제국관',
    wingPositionLabel: '남서 1구역',
    summary: '덕수궁 석조전 집무실과 대한국새, 광무개혁의 자주독립 외교 기록관',
    accentColor: '#9A78B8',
  },
  {
    zoneNumber: 8,
    legacyStageId: 'STAGE_08',
    eraId: 'ERA_08_JAPANESE_OCC',
    zoneCode: 'ZONE 08',
    zoneTitle: '제08관 · 일제강점기 독립운동 비밀본부',
    shortName: '독립운동관',
    wingPositionLabel: '남서 2구역',
    summary: '기미독립선언서와 대한민국 임시정부, 순국선열의 암호망이 숨겨진 지하 본부',
    accentColor: '#C86460',
  },
  {
    zoneNumber: 9,
    legacyStageId: 'STAGE_09',
    eraId: 'ERA_MASTER_FIGURES',
    zoneCode: 'ZONE 09',
    zoneTitle: '제09관 · 만고의 위인 명예의 전당',
    shortName: '위인 전당',
    wingPositionLabel: '남동 1구역',
    summary: '반만년 역사를 수호한 위대한 영웅들과 역사의 진위를 가리는 인물 성전',
    accentColor: '#8B9CF6',
  },
  {
    zoneNumber: 10,
    legacyStageId: 'STAGE_10',
    eraId: 'ERA_MASTER_ARTIFACTS',
    zoneCode: 'ZONE 10',
    zoneTitle: '제10관 · 황실 국보 최심부 수장고',
    shortName: '국보 수장고',
    wingPositionLabel: '남동 2구역',
    summary: '전 시대를 대표하는 불멸의 국보 유물과 정밀 감정이 요구되는 최종 비고',
    accentColor: '#E0B860',
  },
];

// 전 스테이지를 하나로 합친 단일 통합 대미궁 스테이지
export const UNIFIED_STAGE: Stage = {
  stageId: 'STAGE_01',
  stageNumber: 1,
  eraId: 'ERA_MASTER_ARTIFACTS',
  stageTitle: '황실 수장고의 비밀 — 단일 통합 대미궁',
  mapWidthMeters: 240,
  mapHeightMeters: 170,
  narrowGapType: 'IMPERIAL_CHRONICLE_FISSURE',
  keyMinDistanceMeters: 15,
  briefingLore:
    '12개 밀실과 중앙 대제단, 도구 제작대, 비전서 서가가 연결된 단 하나의 거대한 황실 수장고 대미궁(240m×170m). 150종의 유적을 발굴하고 균열 비밀벽을 개척하며 10슬롯 대제단을 복원하고 열쇠를 인양하여 탈출하라.',
  bgmConcept: '황실 연대기 멀티 트랙 오케스트레이션 (실시간 곡 전환 지원)',
  spatialBackground: '황실 단일 통합 대미궁 (12개 밀실 + 중앙 성소 구역 · 40,800㎡)',
  isMasterStage: true,
};

export const STAGES_SEED: Stage[] = [UNIFIED_STAGE];
