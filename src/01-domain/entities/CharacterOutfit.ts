// 캐릭터 커스터마이징(머리·옷·바지·악세사리) 도메인 엔티티 및 카탈로그
// 마인크래프트 블록 탐험복·갑옷 스타일 + 한국사 황실·전통 복식 통합 구성

import type { CharacterGender } from './PlayerCharacter';

export type HeadCosmeticId =
  | 'EXPLORER_CAP'
  | 'IKSEONGWAN'
  | 'GAT'
  | 'DIAMOND_HELMET'
  | 'GOLD_CROWN'
  | 'MINER_HARDHAT';

export type TopCosmeticId =
  | 'EXPLORER_COAT'
  | 'GONRYONGPO'
  | 'SEONBI_DOPO'
  | 'DIAMOND_CHESTPLATE'
  | 'NETHERITE_TUNIC'
  | 'AMHAENG_VEST';

export type BottomCosmeticId =
  | 'EXPLORER_SLACKS'
  | 'SILK_BAJI'
  | 'DIAMOND_LEGGINGS'
  | 'NETHERITE_GREAVES'
  | 'ROYAL_GOLD_PANTS'
  | 'RANGER_CARGO';

export type AccessoryCosmeticId =
  | 'SATCHEL_BAG'
  | 'IMPERIAL_CAPE'
  | 'MAPAE_NORIGAE'
  | 'REDSTONE_GOGGLES'
  | 'ENCHANTED_SCROLL'
  | 'TORCH_BACKPACK';

export type OutfitCategory = 'HEAD' | 'TOP' | 'BOTTOM' | 'ACCESSORY';

export interface CharacterOutfit {
  headId: HeadCosmeticId;
  topId: TopCosmeticId;
  bottomId: BottomCosmeticId;
  accessoryId: AccessoryCosmeticId;
}

export interface CosmeticItemMeta<T extends string = string> {
  id: T;
  category: OutfitCategory;
  nameKo: string;
  badge: '마인크래프트' | '한국사 전통' | '수장고 기본';
  shortDesc: string;
  primaryColor: string;
  accentColor: string;
  trimColor: string;
}

export const DEFAULT_CHARACTER_OUTFIT: CharacterOutfit = {
  headId: 'EXPLORER_CAP',
  topId: 'EXPLORER_COAT',
  bottomId: 'EXPLORER_SLACKS',
  accessoryId: 'SATCHEL_BAG',
};

export function resolveCharacterOutfit(outfit?: Partial<CharacterOutfit> | null): CharacterOutfit {
  return {
    headId: outfit?.headId ?? DEFAULT_CHARACTER_OUTFIT.headId,
    topId: outfit?.topId ?? DEFAULT_CHARACTER_OUTFIT.topId,
    bottomId: outfit?.bottomId ?? DEFAULT_CHARACTER_OUTFIT.bottomId,
    accessoryId: outfit?.accessoryId ?? DEFAULT_CHARACTER_OUTFIT.accessoryId,
  };
}

export const HEAD_COSMETICS: CosmeticItemMeta<HeadCosmeticId>[] = [
  {
    id: 'EXPLORER_CAP',
    category: 'HEAD',
    nameKo: '기록관 금장 탐험모',
    badge: '수장고 기본',
    shortDesc: '황동 챙이 달린 수장고 정식 기록관 사각 모자',
    primaryColor: '#3B2F26',
    accentColor: '#ECC94B',
    trimColor: '#C8A86B',
  },
  {
    id: 'IKSEONGWAN',
    category: 'HEAD',
    nameKo: '황실 익선관',
    badge: '한국사 전통',
    shortDesc: '매미 날개 뿔이 솟은 조선 국왕의 정무용 흑색 관모',
    primaryColor: '#1A1822',
    accentColor: '#F6E05E',
    trimColor: '#B794F4',
  },
  {
    id: 'GAT',
    category: 'HEAD',
    nameKo: '선비 흑립(갓) & 갓끈',
    badge: '한국사 전통',
    shortDesc: '넓은 대나무 양태와 호박 구슬 갓끈이 멋스러운 전통 갓',
    primaryColor: '#14141B',
    accentColor: '#ED8936',
    trimColor: '#CBD5E0',
  },
  {
    id: 'DIAMOND_HELMET',
    category: 'HEAD',
    nameKo: '다이아몬드 투구',
    badge: '마인크래프트',
    shortDesc: '청록빛 다이아몬드 블록을 제련해 만든 각진 수호 투구',
    primaryColor: '#38B2AC',
    accentColor: '#81E6D9',
    trimColor: '#234E52',
  },
  {
    id: 'GOLD_CROWN',
    category: 'HEAD',
    nameKo: '신라 천마 금관',
    badge: '한국사 전통',
    shortDesc: '출(出)자형 황금 입식과 초록 비취 곡옥이 빛나는 고대 금관',
    primaryColor: '#ECC94B',
    accentColor: '#48BB78',
    trimColor: '#B7791F',
  },
  {
    id: 'MINER_HARDHAT',
    category: 'HEAD',
    nameKo: '발광석 광부 헬멧',
    badge: '마인크래프트',
    shortDesc: '이마에 사각 발광석 램프가 장착된 심층암 채굴 안전모',
    primaryColor: '#D69E2E',
    accentColor: '#FFFBEB',
    trimColor: '#744210',
  },
];

export const TOP_COSMETICS: CosmeticItemMeta<TopCosmeticId>[] = [
  {
    id: 'EXPLORER_COAT',
    category: 'TOP',
    nameKo: '수장고 기록관 외투',
    badge: '수장고 기본',
    shortDesc: '황동 단추와 가죽 견장이 달린 클래식 수장고 탐험 코트',
    primaryColor: '#2B4365',
    accentColor: '#426594',
    trimColor: '#ECC94B',
  },
  {
    id: 'GONRYONGPO',
    category: 'TOP',
    nameKo: '황실 곤룡포',
    badge: '한국사 전통',
    shortDesc: '가슴에 금빛 오조룡보(龍補)와 옥대를 두른 진홍색 어의',
    primaryColor: '#9B1C26',
    accentColor: '#ECC94B',
    trimColor: '#68D391',
  },
  {
    id: 'SEONBI_DOPO',
    category: 'TOP',
    nameKo: '청옥 학자 도포·당의',
    badge: '한국사 전통',
    shortDesc: '하얀 동정 깃과 자색 고름이 단아한 전통 학자 예복',
    primaryColor: '#2C7A7B',
    accentColor: '#F7FAFC',
    trimColor: '#805AD5',
  },
  {
    id: 'DIAMOND_CHESTPLATE',
    category: 'TOP',
    nameKo: '다이아몬드 흉갑',
    badge: '마인크래프트',
    shortDesc: '견고한 각진 어깨 보호대와 광택을 지닌 다이아몬드 갑옷',
    primaryColor: '#319795',
    accentColor: '#81E6D9',
    trimColor: '#1D4044',
  },
  {
    id: 'NETHERITE_TUNIC',
    category: 'TOP',
    nameKo: '흑요석 네더라이트 갑주',
    badge: '마인크래프트',
    shortDesc: '심층 흑요석 판금 위에 황금 룬 문양을 새긴 최상급 갑주',
    primaryColor: '#2D2638',
    accentColor: '#D69E2E',
    trimColor: '#553C9A',
  },
  {
    id: 'AMHAENG_VEST',
    category: 'TOP',
    nameKo: '암행어사 남색 전복',
    badge: '한국사 전통',
    shortDesc: '흰 속저고리 위에 진남색 쾌자와 붉은 전대 띠를 맨 잠행복',
    primaryColor: '#1E3A5F',
    accentColor: '#E53E3E',
    trimColor: '#EDF2F7',
  },
];

export const BOTTOM_COSMETICS: CosmeticItemMeta<BottomCosmeticId>[] = [
  {
    id: 'EXPLORER_SLACKS',
    category: 'BOTTOM',
    nameKo: '탐험 가죽 바지 & 워커',
    badge: '수장고 기본',
    shortDesc: '거친 석재 미궁에서도 튼튼한 다크브라운 바지와 가죽 부츠',
    primaryColor: '#3A2E28',
    accentColor: '#1F1A17',
    trimColor: '#8C6239',
  },
  {
    id: 'SILK_BAJI',
    category: 'BOTTOM',
    nameKo: '백옥 비단 바지 & 목화',
    badge: '한국사 전통',
    shortDesc: '단정한 대님 매듭 비단 한복 바지와 관복용 검은 목화(木靴)',
    primaryColor: '#E2E8F0',
    accentColor: '#1A202C',
    trimColor: '#A0AEC0',
  },
  {
    id: 'DIAMOND_LEGGINGS',
    category: 'BOTTOM',
    nameKo: '다이아몬드 각반 & 부츠',
    badge: '마인크래프트',
    shortDesc: '무릎과 정강이를 감싸는 청록빛 다이아몬드 레깅스와 부츠',
    primaryColor: '#2C7A7B',
    accentColor: '#4FD1C5',
    trimColor: '#1A365D',
  },
  {
    id: 'NETHERITE_GREAVES',
    category: 'BOTTOM',
    nameKo: '흑요석 네더라이트 각반',
    badge: '마인크래프트',
    shortDesc: '금빛 리벳이 박힌 묵직한 암흑 네더라이트 중장갑 하의',
    primaryColor: '#231E2E',
    accentColor: '#ECC94B',
    trimColor: '#44337A',
  },
  {
    id: 'ROYAL_GOLD_PANTS',
    category: 'BOTTOM',
    nameKo: '황실 금사 하의 & 태사혜',
    badge: '한국사 전통',
    shortDesc: '자주빛 비단에 금실 문양을 수놓은 황실 하의와 전통 태사혜',
    primaryColor: '#55253A',
    accentColor: '#D69E2E',
    trimColor: '#F6E05E',
  },
  {
    id: 'RANGER_CARGO',
    category: 'BOTTOM',
    nameKo: '유적 발굴단 카고 바지',
    badge: '마인크래프트',
    shortDesc: '도구 주머니가 달린 사막 카키색 발굴 바지와 철징 등산화',
    primaryColor: '#68593C',
    accentColor: '#2D2418',
    trimColor: '#B7955B',
  },
];

export const ACCESSORY_COSMETICS: CosmeticItemMeta<AccessoryCosmeticId>[] = [
  {
    id: 'SATCHEL_BAG',
    category: 'ACCESSORY',
    nameKo: '기록관 가죽 사첼백',
    badge: '수장고 기본',
    shortDesc: '사선 가죽 스트랩과 황동 버클이 달린 고문서 수납 가방',
    primaryColor: '#744210',
    accentColor: '#ECC94B',
    trimColor: '#4A2B0A',
  },
  {
    id: 'IMPERIAL_CAPE',
    category: 'ACCESSORY',
    nameKo: '황실 진홍 금장 망토',
    badge: '마인크래프트',
    shortDesc: '이동과 질주 시 등 뒤로 웅장하게 펄럭이는 금테 블록 망토',
    primaryColor: '#9B1C26',
    accentColor: '#ECC94B',
    trimColor: '#63171B',
  },
  {
    id: 'MAPAE_NORIGAE',
    category: 'ACCESSORY',
    nameKo: '오마패 & 삼작노리개',
    badge: '한국사 전통',
    shortDesc: '다섯 필의 말이 새겨진 황동 마패와 오방색 비단 술 장식',
    primaryColor: '#D69E2E',
    accentColor: '#E53E3E',
    trimColor: '#38B2AC',
  },
  {
    id: 'REDSTONE_GOGGLES',
    category: 'ACCESSORY',
    nameKo: '레드스톤 감정 고글',
    badge: '마인크래프트',
    shortDesc: '루비와 에메랄드 복셀 렌즈가 빛나는 유물 정밀 감정용 고글',
    primaryColor: '#E53E3E',
    accentColor: '#48BB78',
    trimColor: '#B7791F',
  },
  {
    id: 'ENCHANTED_SCROLL',
    category: 'ACCESSORY',
    nameKo: '인챈트 황금 어보·성광',
    badge: '한국사 전통',
    shortDesc: '등 뒤의 황금 두루마리 통과 주변을 맴도는 보랏빛 마법 입자',
    primaryColor: '#9F7AEA',
    accentColor: '#F6E05E',
    trimColor: '#553C9A',
  },
  {
    id: 'TORCH_BACKPACK',
    category: 'ACCESSORY',
    nameKo: '탐험가 횃불 배낭',
    badge: '마인크래프트',
    shortDesc: '여분 횃불과 밧줄이 꽂혀 있어 어두운 미궁 탐험에 든든한 배낭',
    primaryColor: '#6B4423',
    accentColor: '#F6AD55',
    trimColor: '#C8A86B',
  },
];

export interface OutfitPreset {
  id: string;
  label: string;
  outfit: CharacterOutfit;
}

export const OUTFIT_PRESETS: OutfitPreset[] = [
  {
    id: 'DEFAULT_ARCHIVIST',
    label: '수장고 기록관',
    outfit: {
      headId: 'EXPLORER_CAP',
      topId: 'EXPLORER_COAT',
      bottomId: 'EXPLORER_SLACKS',
      accessoryId: 'SATCHEL_BAG',
    },
  },
  {
    id: 'JOSEON_MONARCH',
    label: '조선 국왕 정복',
    outfit: {
      headId: 'IKSEONGWAN',
      topId: 'GONRYONGPO',
      bottomId: 'ROYAL_GOLD_PANTS',
      accessoryId: 'IMPERIAL_CAPE',
    },
  },
  {
    id: 'DIAMOND_MINER',
    label: '다이아 풀셋 광부',
    outfit: {
      headId: 'DIAMOND_HELMET',
      topId: 'DIAMOND_CHESTPLATE',
      bottomId: 'DIAMOND_LEGGINGS',
      accessoryId: 'TORCH_BACKPACK',
    },
  },
  {
    id: 'SECRET_INSPECTOR',
    label: '조선 암행어사',
    outfit: {
      headId: 'GAT',
      topId: 'AMHAENG_VEST',
      bottomId: 'SILK_BAJI',
      accessoryId: 'MAPAE_NORIGAE',
    },
  },
  {
    id: 'SILLA_GUARDIAN',
    label: '신라 금관 수호자',
    outfit: {
      headId: 'GOLD_CROWN',
      topId: 'NETHERITE_TUNIC',
      bottomId: 'NETHERITE_GREAVES',
      accessoryId: 'ENCHANTED_SCROLL',
    },
  },
];

export function getRandomCharacterOutfit(): CharacterOutfit {
  const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
  return {
    headId: pick(HEAD_COSMETICS).id,
    topId: pick(TOP_COSMETICS).id,
    bottomId: pick(BOTTOM_COSMETICS).id,
    accessoryId: pick(ACCESSORY_COSMETICS).id,
  };
}

/**
 * 상의 종류 및 성별에 따른 대표 컬러 팔레트 반환 (2.5D & 1인칭 소매 공통 사용)
 */
export function resolveTopColors(
  topId: TopCosmeticId,
  gender: CharacterGender
): { main: string; highlight: string; cuff: string; sleeveShadow: string } {
  switch (topId) {
    case 'GONRYONGPO':
      return {
        main: '#9B1C26',
        highlight: '#C53030',
        cuff: '#ECC94B',
        sleeveShadow: '#63171B',
      };
    case 'SEONBI_DOPO':
      return {
        main: gender === 'FEMALE' ? '#319795' : '#2C7A7B',
        highlight: '#4FD1C5',
        cuff: '#F7FAFC',
        sleeveShadow: '#1D4044',
      };
    case 'DIAMOND_CHESTPLATE':
      return {
        main: '#319795',
        highlight: '#81E6D9',
        cuff: '#B2F5EA',
        sleeveShadow: '#234E52',
      };
    case 'NETHERITE_TUNIC':
      return {
        main: '#2D2638',
        highlight: '#443954',
        cuff: '#ECC94B',
        sleeveShadow: '#1A1622',
      };
    case 'AMHAENG_VEST':
      return {
        main: '#1E3A5F',
        highlight: '#2B5282',
        cuff: '#E53E3E',
        sleeveShadow: '#152842',
      };
    case 'EXPLORER_COAT':
    default:
      return gender === 'FEMALE'
        ? {
            main: '#7A2E34',
            highlight: '#9B4249',
            cuff: '#C8A86B',
            sleeveShadow: '#521E22',
          }
        : {
            main: '#2B4365',
            highlight: '#426594',
            cuff: '#C8A86B',
            sleeveShadow: '#1D2E47',
          };
  }
}

export function resolveBottomColors(bottomId: BottomCosmeticId): {
  pants: string;
  pantsHighlight: string;
  boots: string;
  bootTrim: string;
} {
  switch (bottomId) {
    case 'SILK_BAJI':
      return {
        pants: '#E2E8F0',
        pantsHighlight: '#F7FAFC',
        boots: '#1A202C',
        bootTrim: '#CBD5E0',
      };
    case 'DIAMOND_LEGGINGS':
      return {
        pants: '#2C7A7B',
        pantsHighlight: '#4FD1C5',
        boots: '#38B2AC',
        bootTrim: '#81E6D9',
      };
    case 'NETHERITE_GREAVES':
      return {
        pants: '#231E2E',
        pantsHighlight: '#3B334D',
        boots: '#17141F',
        bootTrim: '#ECC94B',
      };
    case 'ROYAL_GOLD_PANTS':
      return {
        pants: '#55253A',
        pantsHighlight: '#70324D',
        boots: '#2D1622',
        bootTrim: '#F6E05E',
      };
    case 'RANGER_CARGO':
      return {
        pants: '#68593C',
        pantsHighlight: '#85734E',
        boots: '#2D2418',
        bootTrim: '#B7955B',
      };
    case 'EXPLORER_SLACKS':
    default:
      return {
        pants: '#3A2E28',
        pantsHighlight: '#524139',
        boots: '#1F1A17',
        bootTrim: '#8C6239',
      };
  }
}
