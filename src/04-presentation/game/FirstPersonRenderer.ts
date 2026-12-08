// 1인칭 3D 몰입형 황실 흑요석 수장고 렌더러
// - 다중 높이(Multi-Height) AABB 레이캐스팅 (화강암 벽체, 투시 철책, 20종 입체 가구 상판·측면, 5대 랜드마크, 봉인 광석 블록)
// - 심도 버퍼(Depth Buffer) 기반 3D 부유 유물 메달리온, 호실 현판, 은닉 성광(✦), 채굴 파편 파티클 투영
// - 1인칭 양손 뷰모델 모션 (왼손 황동 등불 관성 스웨이·점프·탈진 호흡 + 오른손 곡괭이 타격·수색 손 뻗기·질주 팔 스윙)

import type {
  BlockVariant,
  PlacedRoomObject,
  RoomLayout,
  SchoolFurniture,
} from '../../02-application/use-cases/SpawnStageObjectsUseCase';
import {
  distanceToRectMeters,
  getBlockDisplayName,
} from '../../02-application/use-cases/SpawnStageObjectsUseCase';
import type {
  CharacterGender,
} from '../../01-domain/entities/PlayerCharacter';
import type { CharacterOutfit } from '../../01-domain/entities/CharacterOutfit';
import {
  resolveCharacterOutfit,
  resolveTopColors,
} from '../../01-domain/entities/CharacterOutfit';
import { getMaskedHistoricalTitle } from '../../01-domain/entities/HistoricalObject';
import type {
  CoopPingData,
  InteractMotionKind,
  PlayerMotionState,
  RemotePartnerState,
  WalsunBallState,
} from '../../02-application/stores/useGameStore';
import type { GlitchMonsterState } from '../../02-application/use-cases/GlitchMonsterAI';
import type { Coordinate2D } from '../../01-domain/value-objects/Coordinate2D';

export interface FirstPersonMotionRig {
  walkPhase: number;
  crouchLerp: number;
  lanternRaiseLerp: number;
  fovDeg: number;
  swayX: number;
  swayY: number;
  prevYaw: number;
  prevPitch: number;
}

export function createInitialFpRig(initialYaw: number): FirstPersonMotionRig {
  return {
    walkPhase: 0,
    crouchLerp: 0,
    lanternRaiseLerp: 0,
    fovDeg: 66,
    swayX: 0,
    swayY: 0,
    prevYaw: initialYaw,
    prevPitch: 0,
  };
}

type BoxVisualKind =
  | 'WALL_MAIN'
  | 'WALL_INTERNAL'
  | 'BLOCKADE'
  | 'LOW_ARCH'
  | 'LOCKED_DOOR'
  | 'UNLOCKED_JAMB'
  | 'ALTAR'
  | 'WORKBENCH'
  | 'BOOK_PODIUM'
  | 'NARROW_GAP'
  | 'EXIT_GATE'
  | 'BLOCK_STONE'
  | 'BLOCK_GOLD'
  | 'BLOCK_OBSIDIAN'
  | 'BLOCK_WOOD'
  | 'BLOCK_TIMBER'
  | 'BLOCK_BIRCH'
  | 'BLOCK_JADE'
  | 'BLOCK_IRON'
  | 'BLOCK_AMBER'
  | 'BLOCK_URN'
  | 'BLOCK_BRICK'
  | 'BLOCK_CRYSTAL'
  | 'BRAZIER_STAND'
  | 'WARDROBE_BOX'
  | 'LANTERN_STAND'
  | 'FURN_BOOKSHELF'
  | 'FURN_LOCKER'
  | 'FURN_BOARD'
  | 'FURN_CASE'
  | 'FURN_WATER'
  | 'FURN_BED'
  | 'FURN_SAFE'
  | 'FURN_LAB'
  | 'FURN_WOOD'
  | 'FURN_STONE';

interface WorldBox3D {
  id: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  zBottom: number;
  zTop: number;
  isFullOpaqueWall: boolean;
  kind: BoxVisualKind;
  sideR: number;
  sideG: number;
  sideB: number;
  topR: number;
  topG: number;
  topB: number;
  trimHex: string;
  crackRatio?: number;
  isTargeted?: boolean;
  isHovered?: boolean;
}

interface RayBoxHit {
  box: WorldBox3D;
  tNear: number;
  tFar: number;
  faceAxis: 'X' | 'Y';
  uMeters: number;
  uNorm: number;
}

const CEIL_Z = 3.25;
const MAX_VIEW_DIST = 25.5;

function getFurnitureBoxStyle(furn: SchoolFurniture): {
  zBottom: number;
  zTop: number;
  kind: BoxVisualKind;
  side: [number, number, number];
  top: [number, number, number];
  trimHex: string;
} {
  switch (furn.type) {
    case 'BLACKBOARD':
      return {
        zBottom: 0.86,
        zTop: 2.22,
        kind: 'FURN_BOARD',
        side: [24, 46, 38],
        top: [98, 72, 46],
        trimHex: '#8C6843',
      };
    case 'NOTICE_BOARD':
      return {
        zBottom: 0.9,
        zTop: 2.12,
        kind: 'FURN_BOARD',
        side: [58, 42, 28],
        top: [142, 108, 64],
        trimHex: '#B99A5E',
      };
    case 'BOOKSHELF':
      return {
        zBottom: 0,
        zTop: 2.38,
        kind: 'FURN_BOOKSHELF',
        side: [56, 34, 22],
        top: [78, 48, 30],
        trimHex: '#8C5E3B',
      };
    case 'LOCKER':
      return {
        zBottom: 0,
        zTop: 2.08,
        kind: 'FURN_LOCKER',
        side: [38, 49, 64],
        top: [54, 68, 88],
        trimHex: '#68829E',
      };
    case 'CABINET':
      return {
        zBottom: 0,
        zTop: 1.86,
        kind: 'FURN_WOOD',
        side: [52, 36, 28],
        top: [74, 52, 38],
        trimHex: '#9E7747',
      };
    case 'DISPLAY_CASE':
    case 'RELIC_CASE':
      return {
        zBottom: 0,
        zTop: 1.88,
        kind: 'FURN_CASE',
        side: [28, 42, 56],
        top: [68, 32, 40],
        trimHex: '#C8A86B',
      };
    case 'MONUMENT':
      return {
        zBottom: 0,
        zTop: 2.16,
        kind: 'FURN_STONE',
        side: [44, 48, 58],
        top: [64, 68, 82],
        trimHex: '#A68B5B',
      };
    case 'EASEL':
      return {
        zBottom: 0,
        zTop: 1.56,
        kind: 'FURN_BOARD',
        side: [185, 176, 154],
        top: [112, 78, 48],
        trimHex: '#9E7747',
      };
    case 'WATER_COOLER':
      return {
        zBottom: 0,
        zTop: 1.38,
        kind: 'FURN_WATER',
        side: [42, 56, 70],
        top: [64, 86, 106],
        trimHex: '#7CC4FA',
      };
    case 'SAFE':
      return {
        zBottom: 0,
        zTop: 1.06,
        kind: 'FURN_SAFE',
        side: [30, 38, 50],
        top: [44, 54, 70],
        trimHex: '#DFB860',
      };
    case 'LAB_COUNTER':
      return {
        zBottom: 0,
        zTop: 0.94,
        kind: 'FURN_LAB',
        side: [32, 46, 46],
        top: [46, 68, 66],
        trimHex: '#5FD4C4',
      };
    case 'TEACHER_DESK':
      return {
        zBottom: 0,
        zTop: 0.9,
        kind: 'FURN_WOOD',
        side: [68, 42, 26],
        top: [44, 62, 52],
        trimHex: '#9E7747',
      };
    case 'STUDENT_DESK':
      return {
        zBottom: 0,
        zTop: 0.76,
        kind: 'FURN_WOOD',
        side: [58, 37, 23],
        top: [82, 54, 34],
        trimHex: '#7D5330',
      };
    case 'BED':
      return {
        zBottom: 0,
        zTop: 0.64,
        kind: 'FURN_BED',
        side: [48, 64, 68],
        top: [182, 194, 200],
        trimHex: '#68829E',
      };
    case 'BENCH':
      return {
        zBottom: 0,
        zTop: 0.52,
        kind: 'FURN_WOOD',
        side: [64, 42, 24],
        top: [96, 64, 38],
        trimHex: '#9C7147',
      };
    case 'ANVIL':
      return {
        zBottom: 0,
        zTop: 0.82,
        kind: 'FURN_STONE',
        side: [58, 64, 74],
        top: [88, 96, 110],
        trimHex: '#8C97A6',
      };
    case 'PLANT':
      return {
        zBottom: 0,
        zTop: 1.12,
        kind: 'FURN_WOOD',
        side: [62, 42, 28],
        top: [52, 118, 76],
        trimHex: '#4E9F6E',
      };
    case 'INSTRUMENT':
      return {
        zBottom: 0,
        zTop: 0.58,
        kind: 'FURN_WOOD',
        side: [72, 44, 25],
        top: [108, 70, 38],
        trimHex: '#E8C582',
      };
    default:
      return {
        zBottom: 0,
        zTop: 0.86,
        kind: 'FURN_WOOD',
        side: [64, 42, 25],
        top: [88, 58, 34],
        trimHex: '#8C6239',
      };
  }
}

function getBlockBoxStyle(variant: BlockVariant): {
  kind: BoxVisualKind;
  side: [number, number, number];
  top: [number, number, number];
  trimHex: string;
  zTop: number;
  halfSize: number;
} {
  switch (variant) {
    case 'GOLD_ORE':
      return {
        kind: 'BLOCK_GOLD',
        side: [78, 66, 36],
        top: [118, 96, 46],
        trimHex: '#F3DFA2',
        zTop: 0.94,
        halfSize: 0.42,
      };
    case 'OBSIDIAN_CRUST':
      return {
        kind: 'BLOCK_OBSIDIAN',
        side: [38, 30, 56],
        top: [58, 46, 82],
        trimHex: '#A682DB',
        zTop: 0.96,
        halfSize: 0.42,
      };
    case 'WOOD_CRATE':
      return {
        kind: 'BLOCK_WOOD',
        side: [84, 56, 32],
        top: [108, 74, 42],
        trimHex: '#DDA853',
        zTop: 0.88,
        halfSize: 0.42,
      };
    case 'ANCIENT_TIMBER':
      return {
        kind: 'BLOCK_TIMBER',
        side: [72, 46, 26],
        top: [148, 108, 66],
        trimHex: '#D8A262',
        zTop: 1.56,
        halfSize: 0.38,
      };
    case 'BIRCH_TIMBER':
      return {
        kind: 'BLOCK_BIRCH',
        side: [204, 196, 180],
        top: [192, 162, 112],
        trimHex: '#EDE6D6',
        zTop: 1.48,
        halfSize: 0.36,
      };
    case 'JADE_VEIN':
      return {
        kind: 'BLOCK_JADE',
        side: [34, 78, 64],
        top: [52, 118, 96],
        trimHex: '#68D391',
        zTop: 0.96,
        halfSize: 0.42,
      };
    case 'IRON_MAGNETITE':
      return {
        kind: 'BLOCK_IRON',
        side: [54, 62, 78],
        top: [76, 88, 108],
        trimHex: '#90CDF4',
        zTop: 0.94,
        halfSize: 0.42,
      };
    case 'AMBER_FOSSIL':
      return {
        kind: 'BLOCK_AMBER',
        side: [112, 62, 24],
        top: [164, 98, 36],
        trimHex: '#F6AD55',
        zTop: 0.94,
        halfSize: 0.42,
      };
    case 'SEALED_URN':
      return {
        kind: 'BLOCK_URN',
        side: [96, 54, 38],
        top: [128, 74, 50],
        trimHex: '#E8A87C',
        zTop: 0.74,
        halfSize: 0.3,
      };
    case 'CRACKED_BRICK':
      return {
        kind: 'BLOCK_BRICK',
        side: [76, 52, 48],
        top: [94, 66, 60],
        trimHex: '#E57368',
        zTop: 2.42,
        halfSize: 0.5,
      };
    case 'CRYSTAL_BEACON':
      return {
        kind: 'BLOCK_CRYSTAL',
        side: [38, 96, 128],
        top: [72, 168, 212],
        trimHex: '#76E4F7',
        zTop: 1.42,
        halfSize: 0.36,
      };
    default:
      return {
        kind: 'BLOCK_STONE',
        side: [62, 66, 76],
        top: [84, 88, 100],
        trimHex: '#9AA5B4',
        zTop: 0.88,
        halfSize: 0.4,
      };
  }
}

function intersectRayAABB2D(
  ox: number,
  oy: number,
  dx: number,
  dy: number,
  box: WorldBox3D,
  maxT: number
): RayBoxHit | null {
  let tMin = 0.04;
  let tMax = maxT;
  let hitAxis: 'X' | 'Y' = 'X';

  if (Math.abs(dx) < 1e-7) {
    if (ox < box.x0 || ox > box.x1) return null;
  } else {
    const invDx = 1 / dx;
    let t1 = (box.x0 - ox) * invDx;
    let t2 = (box.x1 - ox) * invDx;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    if (t1 > tMin) {
      tMin = t1;
      hitAxis = 'X';
    }
    if (t2 < tMax) {
      tMax = t2;
    }
    if (tMin > tMax) return null;
  }

  if (Math.abs(dy) < 1e-7) {
    if (oy < box.y0 || oy > box.y1) return null;
  } else {
    const invDy = 1 / dy;
    let t1 = (box.y0 - oy) * invDy;
    let t2 = (box.y1 - oy) * invDy;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    if (t1 > tMin) {
      tMin = t1;
      hitAxis = 'Y';
    }
    if (t2 < tMax) {
      tMax = t2;
    }
    if (tMin > tMax) return null;
  }

  const hx = ox + dx * tMin;
  const hy = oy + dy * tMin;
  const uMeters = hitAxis === 'X' ? hy - box.y0 : hx - box.x0;
  const span = Math.max(0.01, hitAxis === 'X' ? box.y1 - box.y0 : box.x1 - box.x0);
  const uNorm = Math.max(0, Math.min(1, uMeters / span));

  return {
    box,
    tNear: tMin,
    tFar: tMax,
    faceAxis: hitAxis,
    uMeters,
    uNorm,
  };
}

/**
 * 1인칭 화면 상의 정규화 좌표 (ndcX, ndcY in [-1, 1]) 방향으로 3D 광선을 쏴서
 * 벽에 가려지지 않은 가장 가까운 상호작용 오브젝트를 반환합니다.
 */
export function pickFirstPersonObject(
  ndcX: number,
  ndcY: number,
  roomLayout: RoomLayout,
  playerPos: Coordinate2D,
  playerYaw: number,
  playerPitch: number,
  eyeZ: number,
  fovDeg: number,
  aspect: number,
  isExitRoomUnlocked: boolean,
  maxPickDist = 9.0
): PlacedRoomObject | null {
  const fwdX = Math.cos(playerYaw);
  const fwdY = Math.sin(playerYaw);
  const rightX = -Math.sin(playerYaw);
  const rightY = Math.cos(playerYaw);

  const halfTanX = Math.tan(((fovDeg * Math.PI) / 180) * 0.5);
  const halfTanY = halfTanX / Math.max(0.2, aspect);

  // 수평 투영 광선 벡터 (perpDist 기준)
  const rdx = fwdX + rightX * (ndcX * halfTanX);
  const rdy = fwdY + rightY * (ndcX * halfTanX);
  // pitchOffset 반영: ndcY = -1 상단(+z), ndcY = +1 하단(-z)
  const rdz = Math.tan(playerPitch) - ndcY * halfTanY;

  // 1) 불투명 벽까지의 최대 도달 거리 산출
  let wallLimitT = maxPickDist;
  for (const w of roomLayout.walls) {
    if (w.kind === 'BLOCKADE' || w.kind === 'LOW_ARCH') continue;
    const dummyBox: WorldBox3D = {
      id: 'W',
      x0: w.x,
      y0: w.y,
      x1: w.x + w.w,
      y1: w.y + w.h,
      zBottom: 0,
      zTop: CEIL_Z,
      isFullOpaqueWall: true,
      kind: 'WALL_MAIN',
      sideR: 0,
      sideG: 0,
      sideB: 0,
      topR: 0,
      topG: 0,
      topB: 0,
      trimHex: '',
    };
    const hit = intersectRayAABB2D(playerPos.x, playerPos.y, rdx, rdy, dummyBox, wallLimitT);
    if (hit && hit.tNear < wallLimitT) {
      wallLimitT = hit.tNear;
    }
  }

  let bestObj: PlacedRoomObject | null = null;
  let bestT = wallLimitT + 0.05;

  for (const obj of roomLayout.placedObjects) {
    if (obj.isCollected) continue;
    if (obj.type === 'LOCKED_DOOR' && isExitRoomUnlocked) continue;
    if (obj.type === 'EXIT_GATE' && !isExitRoomUnlocked) continue;

    // 미발견 원거리 은닉물 스포일러 방지
    if (
      (obj.type === 'HISTORICAL_OBJECT' ||
        obj.type === 'CRAFTING_MATERIAL' ||
        obj.type === 'CRAFTING_RECIPE') &&
      !obj.isDiscovered &&
      !obj.blockEncased
    ) {
      if (playerPos.distanceTo(obj.position) > 5.2) continue;
    }

    let x0: number;
    let y0: number;
    let x1: number;
    let y1: number;
    let z0 = 0;
    let z1 = 1.1;

    if (obj.blockEncased && obj.blockEncased.hp > 0) {
      const bs = getBlockBoxStyle(obj.blockEncased.variant);
      if (obj.bounds) {
        x0 = obj.bounds.x - 0.08;
        y0 = obj.bounds.y - 0.08;
        x1 = obj.bounds.x + obj.bounds.w + 0.08;
        y1 = obj.bounds.y + obj.bounds.h + 0.08;
      } else {
        const hs = bs.halfSize + 0.04;
        x0 = obj.position.x - hs;
        y0 = obj.position.y - hs;
        x1 = obj.position.x + hs;
        y1 = obj.position.y + hs;
      }
      z0 = 0;
      z1 = bs.zTop + 0.06;
    } else if (obj.type === 'BRAZIER') {
      x0 = obj.position.x - 0.46;
      y0 = obj.position.y - 0.46;
      x1 = obj.position.x + 0.46;
      y1 = obj.position.y + 0.46;
      z0 = 0;
      z1 = 1.18;
    } else if (obj.type === 'AIRBORNE_CACHE') {
      x0 = obj.position.x - 0.48;
      y0 = obj.position.y - 0.48;
      x1 = obj.position.x + 0.48;
      y1 = obj.position.y + 0.48;
      z0 = 1.35;
      z1 = 2.25;
    } else if (obj.type === 'CEILING_RUNE') {
      x0 = obj.position.x - 0.48;
      y0 = obj.position.y - 0.48;
      x1 = obj.position.x + 0.48;
      y1 = obj.position.y + 0.48;
      z0 = 2.0;
      z1 = 2.8;
    } else if (obj.type === 'GROUND_SPIKE') {
      x0 = obj.position.x - 0.45;
      y0 = obj.position.y - 0.45;
      x1 = obj.position.x + 0.45;
      y1 = obj.position.y + 0.45;
      z0 = 0;
      z1 = 0.42;
    } else if (obj.type === 'FURNITURE') {
      const furn = roomLayout.allFurniture.find((f) => f.id === obj.id);
      if (!furn) continue;
      const st = getFurnitureBoxStyle(furn);
      x0 = furn.x - 0.08;
      y0 = furn.y - 0.08;
      x1 = furn.x + furn.w + 0.08;
      y1 = furn.y + furn.h + 0.08;
      z0 = Math.max(0, st.zBottom - 0.08);
      z1 = st.zTop + 0.12;
    } else if (obj.bounds) {
      x0 = obj.bounds.x - 0.12;
      y0 = obj.bounds.y - 0.12;
      x1 = obj.bounds.x + obj.bounds.w + 0.12;
      y1 = obj.bounds.y + obj.bounds.h + 0.12;
      z0 = 0;
      z1 = obj.type === 'LOCKED_DOOR' || obj.type === 'EXIT_GATE' ? CEIL_Z : 1.35;
    } else {
      x0 = obj.position.x - 0.46;
      y0 = obj.position.y - 0.46;
      x1 = obj.position.x + 0.46;
      y1 = obj.position.y + 0.46;
      z0 = 0.15;
      z1 = 1.15;
    }

    const testBox: WorldBox3D = {
      id: obj.id,
      x0,
      y0,
      x1,
      y1,
      zBottom: z0,
      zTop: z1,
      isFullOpaqueWall: false,
      kind: 'FURN_WOOD',
      sideR: 0,
      sideG: 0,
      sideB: 0,
      topR: 0,
      topG: 0,
      topB: 0,
      trimHex: '',
    };

    const hit2D = intersectRayAABB2D(playerPos.x, playerPos.y, rdx, rdy, testBox, bestT);
    if (!hit2D) continue;

    // 수직 Z 범위가 광선 구간 [tNear, tFar] 내에서 교차하는지 검증
    const zAtNear = eyeZ + rdz * hit2D.tNear;
    const zAtFar = eyeZ + rdz * hit2D.tFar;
    const minRayZ = Math.min(zAtNear, zAtFar);
    const maxRayZ = Math.max(zAtNear, zAtFar);

    if (maxRayZ >= z0 && minRayZ <= z1) {
      if (hit2D.tNear < bestT) {
        bestT = hit2D.tNear;
        bestObj = obj;
      }
    }
  }

  return bestObj;
}

export interface RenderFirstPersonParams {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  nowMs: number;
  dtSec: number;
  roomLayout: RoomLayout;
  playerPos: Coordinate2D;
  playerYaw: number;
  playerPitch: number;
  motionState: PlayerMotionState;
  isCrouching: boolean;
  isExhausted: boolean;
  stamina: number;
  maxStamina: number;
  staminaBuffUntil: number;
  jumpOffsetZ: number;
  landingDip: number;
  nearbyInteractive: PlacedRoomObject | null;
  hoveredObjectId: string | null;
  altarSlots: (unknown | null)[];
  isExitRoomUnlocked: boolean;
  isSecretRoom26Unlocked?: boolean;
  puzzlePieceCount?: number;
  characterGender: CharacterGender;
  characterOutfit?: Partial<CharacterOutfit> | null;
  hasStageKey: boolean;
  lastPickaxeSwingAt: number;
  lastInteractAnimAt: number;
  lastInteractKind: InteractMotionKind;
  lastBlockEffect: {
    id: number;
    x: number;
    y: number;
    variant: BlockVariant;
    broken: boolean;
  } | null;
  isPointerLocked: boolean;
  pickaxeTier?: 1 | 2 | 3;
  lanternTier?: 1 | 2 | 3;
  isHoldingLantern?: boolean;
  dominantHand?: 'RIGHT' | 'LEFT';
  radarActiveUntil?: number;
  litBrazierIds?: string[];
  isBrightMap?: boolean;
  monster?: GlitchMonsterState | null;
  remotePartner?: RemotePartnerState | null;
  coopPings?: CoopPingData[];
  walsunBall?: WalsunBallState | null;
  walsunImage?: HTMLImageElement | null;
  hidingWardrobeId?: string | null;
  lastDamagedAt?: number;
  isNearSafeLantern?: boolean;
  rig: FirstPersonMotionRig;
  drawMedallionEmblem: (
    ctx: CanvasRenderingContext2D,
    name: string,
    categoryHint: string | undefined,
    cx: number,
    cy: number,
    scale: number,
    isNearby: boolean,
    hidingSpotName?: string
  ) => void;
}

export function renderFirstPersonScene(params: RenderFirstPersonParams): void {
  const {
    ctx,
    width,
    height,
    nowMs,
    dtSec,
    roomLayout,
    playerPos,
    playerYaw,
    playerPitch,
    motionState,
    isCrouching,
    isExhausted,
    stamina,
    maxStamina,
    staminaBuffUntil,
    jumpOffsetZ,
    landingDip,
    nearbyInteractive,
    hoveredObjectId,
    altarSlots,
    isExitRoomUnlocked,
    isSecretRoom26Unlocked = false,
    puzzlePieceCount = 0,
    characterGender,
    characterOutfit,
    hasStageKey,
    lastPickaxeSwingAt,
    lastInteractAnimAt,
    lastInteractKind,
    lastBlockEffect,
    isPointerLocked,
    pickaxeTier = 1,
    lanternTier = 1,
    isHoldingLantern = false,
    dominantHand = 'RIGHT',
    radarActiveUntil = 0,
    litBrazierIds = [],
    isBrightMap = false,
    monster = null,
    remotePartner = null,
    coopPings = [],
    walsunBall = null,
    walsunImage = null,
    hidingWardrobeId = null,
    lastDamagedAt = 0,
    isNearSafeLantern = false,
    rig,
    drawMedallionEmblem,
  } = params;

  const clampedDt = Math.min(0.05, Math.max(0.004, dtSec));

  // 1. 모션 리그(FOV, 숙이기 높이, 등불 들어올리기, 헤드밥, 회전 관성 스웨이) 업데이트
  const targetCrouch = isCrouching ? 1 : 0;
  rig.crouchLerp += (targetCrouch - rig.crouchLerp) * Math.min(1, clampedDt * 12);
  const targetLanternLift = isHoldingLantern ? 1 : 0;
  rig.lanternRaiseLerp +=
    (targetLanternLift - (rig.lanternRaiseLerp ?? 0)) * Math.min(1, clampedDt * 9.5);
  const lanternLift = Math.max(0, Math.min(1, rig.lanternRaiseLerp));
  const tierBrightnessBonus =
    (lanternTier === 3 ? 0.24 : lanternTier === 2 ? 0.12 : 0) + (isBrightMap ? 0.95 : 0);
  const effectiveViewDist = MAX_VIEW_DIST + lanternLift * 6.5 + (isBrightMap ? 12.0 : 0);

  let targetFov = 66;
  if (motionState === 'DASH') targetFov = 81;
  else if (motionState === 'SPRINT') targetFov = 74.5;
  else if (isCrouching) targetFov = 61;
  rig.fovDeg += (targetFov - rig.fovDeg) * Math.min(1, clampedDt * 9);

  if (motionState === 'SPRINT') {
    rig.walkPhase += clampedDt * 13.5;
  } else if (motionState === 'DASH') {
    rig.walkPhase += clampedDt * 18.0;
  } else if (motionState === 'WALK') {
    rig.walkPhase += clampedDt * (isExhausted ? 6.8 : 9.2);
  } else if (motionState === 'CROUCH') {
    rig.walkPhase += clampedDt * 5.2;
  } else {
    rig.walkPhase += clampedDt * (isExhausted ? 4.2 : 1.7);
  }

  // 마우스/키보드 회전 각속도에 따른 양손 관성 스웨이(Weapon/Lantern Sway)
  let yawDiff = playerYaw - rig.prevYaw;
  while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
  while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
  const pitchDiff = playerPitch - rig.prevPitch;
  rig.prevYaw = playerYaw;
  rig.prevPitch = playerPitch;

  rig.swayX += (-yawDiff * 95 - rig.swayX) * Math.min(1, clampedDt * 11);
  rig.swayY += (-pitchDiff * 80 - rig.swayY) * Math.min(1, clampedDt * 11);
  rig.swayX = Math.max(-28, Math.min(28, rig.swayX));
  rig.swayY = Math.max(-22, Math.min(22, rig.swayY));

  const isMovingState =
    motionState === 'WALK' || motionState === 'SPRINT' || motionState === 'DASH';
  const bobAmpY =
    motionState === 'SPRINT'
      ? 0.068
      : motionState === 'WALK'
      ? 0.038
      : isExhausted
      ? 0.026
      : 0.009;
  const bobY = Math.sin(rig.walkPhase * 2) * bobAmpY;
  const bobX = isMovingState ? Math.cos(rig.walkPhase) * (motionState === 'SPRINT' ? 0.035 : 0.018) : 0;

  // 채굴 타격 순간 미세 카메라 임팩트 쉐이크
  const swingAgeMs = nowMs - lastPickaxeSwingAt;
  const hitAgeMs = lastBlockEffect ? nowMs - lastBlockEffect.id : 9999;
  const impactShake =
    hitAgeMs < 160 ? Math.sin(nowMs * 0.09) * (1 - hitAgeMs / 160) * 4.5 : 0;

  const baseEyeZ = 1.62 - rig.crouchLerp * 0.66;
  const eyeZ = Math.max(
    0.45,
    Math.min(CEIL_Z - 0.25, baseEyeZ + jumpOffsetZ - landingDip * 0.19 + bobY)
  );

  const fwdX = Math.cos(playerYaw);
  const fwdY = Math.sin(playerYaw);
  const rightX = -Math.sin(playerYaw);
  const rightY = Math.cos(playerYaw);

  const camX = playerPos.x + rightX * bobX;
  const camY = playerPos.y + rightY * bobX;

  const fovRad = (rig.fovDeg * Math.PI) / 180;
  const halfTan = Math.tan(fovRad * 0.5);
  const focalLen = (width * 0.5) / halfTan;
  const horizonY = height * 0.5 + Math.tan(playerPitch) * focalLen + impactShake;

  // 2. 천장 & 바닥 원근 등불 그라데이션 렌더링 (쉬움 모드 또는 등불 점등 시 천장·바닥 전체가 환하게 밝아짐!)
  const flicker = Math.sin(nowMs * 0.008) * 0.015 + Math.cos(nowMs * 0.019) * 0.008;
  const lightGain = isBrightMap ? 1.35 : lanternLift * (1 + tierBrightnessBonus);
  const lerpCh = (base: number, lit: number) =>
    Math.min(255, Math.round(base + (lit - base) * Math.min(1.45, lightGain)));

  // 천장 (흑요석 아치 석조 톤 + 등불 반사광)
  const ceilTopY = Math.max(0, Math.min(height, horizonY));
  if (ceilTopY > 0) {
    const ceilGrad = ctx.createLinearGradient(0, 0, 0, ceilTopY);
    ceilGrad.addColorStop(0, `rgb(${lerpCh(20, 62)},${lerpCh(19, 54)},${lerpCh(28, 52)})`);
    ceilGrad.addColorStop(0.55, `rgb(${lerpCh(13, 40)},${lerpCh(13, 36)},${lerpCh(20, 38)})`);
    ceilGrad.addColorStop(1, `rgb(${lerpCh(5, 22)},${lerpCh(5, 20)},${lerpCh(8, 24)})`);
    ctx.fillStyle = ceilGrad;
    ctx.fillRect(0, 0, width, ceilTopY + 1);
  }

  // 바닥 (현재 위치한 방/회랑 석재 톤 + 황동 등불 난반사)
  if (horizonY < height) {
    const floorStart = Math.max(0, horizonY);
    const floorGrad = ctx.createLinearGradient(0, floorStart, 0, height);
    floorGrad.addColorStop(0, `rgb(${lerpCh(5, 24)},${lerpCh(5, 22)},${lerpCh(8, 24)})`);
    floorGrad.addColorStop(0.28, `rgb(${lerpCh(16, 48)},${lerpCh(16, 42)},${lerpCh(24, 38)})`);
    floorGrad.addColorStop(0.68, `rgb(${lerpCh(27, 78)},${lerpCh(25, 66)},${lerpCh(34, 52)})`);
    floorGrad.addColorStop(
      1,
      `rgba(${lerpCh(44, 118)}, ${lerpCh(37, 94)}, ${lerpCh(29, 64)}, ${(0.96 + flicker).toFixed(2)})`
    );
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floorStart, width, height - floorStart);

    // 등불을 들었을 때 전방 바닥을 환하게 비추는 원형 광원 풀
    if (lanternLift > 0.02) {
      const poolX = width * (dominantHand === 'LEFT' ? 0.54 : 0.46);
      const poolY = floorStart + (height - floorStart) * 0.56;
      const poolR = Math.max(width, height) * (0.48 + lanternLift * 0.24);
      const poolGrad = ctx.createRadialGradient(
        poolX,
        poolY,
        10,
        poolX,
        poolY,
        poolR
      );
      if (lanternTier === 3) {
        poolGrad.addColorStop(0, `rgba(255, 244, 178, ${(0.34 * lanternLift).toFixed(3)})`);
        poolGrad.addColorStop(0.55, `rgba(246, 202, 92, ${(0.14 * lanternLift).toFixed(3)})`);
      } else if (lanternTier === 2) {
        poolGrad.addColorStop(0, `rgba(176, 246, 208, ${(0.3 * lanternLift).toFixed(3)})`);
        poolGrad.addColorStop(0.55, `rgba(96, 204, 148, ${(0.12 * lanternLift).toFixed(3)})`);
      } else {
        poolGrad.addColorStop(0, `rgba(255, 222, 148, ${(0.28 * lanternLift).toFixed(3)})`);
        poolGrad.addColorStop(0.55, `rgba(232, 174, 86, ${(0.11 * lanternLift).toFixed(3)})`);
      }
      poolGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = poolGrad;
      ctx.fillRect(0, floorStart, width, height - floorStart);
    }

    // 바닥 원근 거리감 수평 석판 줄눈 라인 (공간 이동 속도 체감 극대화)
    ctx.save();
    ctx.lineWidth = 1;
    const gridMaxDist = 14.0 + lanternLift * 8.0;
    const gridMoveOffset = ((camX * fwdX + camY * fwdY) % 2.0 + 2.0) % 2.0;
    for (let distM = 1.6 + (2.0 - gridMoveOffset) * 0.5; distM <= gridMaxDist; distM += 1.5) {
      const py = horizonY + (eyeZ * focalLen) / distM;
      if (py > floorStart + 2 && py < height) {
        const alpha = Math.max(
          0.02,
          (1 - distM / (gridMaxDist + 0.5)) * (0.09 + lanternLift * 0.14)
        );
        ctx.strokeStyle = `rgba(235, 202, 134, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(0, py);
        ctx.lineTo(width, py);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // 3. 시야 반경 내 3D 월드 박스 수집 (벽, 봉쇄 철책, 낮은 숙이기 아치, 잠금문, 20종 가구, 5대 랜드마크, 봉인 광석 블록)
  const visibleBoxes: WorldBox3D[] = [];
  const targetId = nearbyInteractive?.id ?? null;

  const pushIfVisible = (box: WorldBox3D) => {
    const cx = (box.x0 + box.x1) * 0.5;
    const cy = (box.y0 + box.y1) * 0.5;
    const halfDiag = Math.hypot(box.x1 - box.x0, box.y1 - box.y0) * 0.5;
    const dx = cx - camX;
    const dy = cy - camY;
    const dist = Math.hypot(dx, dy) - halfDiag;
    if (dist > effectiveViewDist) return;

    // 카메라 뒤쪽 완전 이탈 박스 컬링
    const forwardProj = dx * fwdX + dy * fwdY;
    if (forwardProj + halfDiag < 0.05) return;

    visibleBoxes.push(box);
  };

  for (let i = 0; i < roomLayout.walls.length; i++) {
    const w = roomLayout.walls[i];
    if (w.kind === 'BLOCKADE') {
      pushIfVisible({
        id: `WALL_BLK_${i}`,
        x0: w.x,
        y0: w.y,
        x1: w.x + w.w,
        y1: w.y + w.h,
        zBottom: 0,
        zTop: CEIL_Z,
        isFullOpaqueWall: false,
        kind: 'BLOCKADE',
        sideR: 138,
        sideG: 48,
        sideB: 46,
        topR: 72,
        topG: 24,
        topB: 24,
        trimHex: '#E05A52',
      });
    } else if (w.kind === 'LOW_ARCH') {
      // 숙이기 전용 낮은 석조 아치 상인방 (바닥 0~1.18m 구간이 비어 있어 숙여서 통과 + 아래쪽 시야 투시!)
      pushIfVisible({
        id: `WALL_ARCH_${i}`,
        x0: w.x,
        y0: w.y,
        x1: w.x + w.w,
        y1: w.y + w.h,
        zBottom: 1.18,
        zTop: CEIL_Z,
        isFullOpaqueWall: false,
        kind: 'LOW_ARCH',
        sideR: 58,
        sideG: 84,
        sideB: 76,
        topR: 42,
        topG: 62,
        topB: 56,
        trimHex: '#68D391',
      });
    } else if (w.kind === 'INTERNAL') {
      pushIfVisible({
        id: `WALL_INT_${i}`,
        x0: w.x,
        y0: w.y,
        x1: w.x + w.w,
        y1: w.y + w.h,
        zBottom: 0,
        zTop: CEIL_Z,
        isFullOpaqueWall: true,
        kind: 'WALL_INTERNAL',
        sideR: 42,
        sideG: 43,
        sideB: 58,
        topR: 30,
        topG: 31,
        topB: 42,
        trimHex: '#8F7649',
      });
    } else {
      pushIfVisible({
        id: `WALL_${i}`,
        x0: w.x,
        y0: w.y,
        x1: w.x + w.w,
        y1: w.y + w.h,
        zBottom: 0,
        zTop: CEIL_Z,
        isFullOpaqueWall: true,
        kind: 'WALL_MAIN',
        sideR: 34,
        sideG: 36,
        sideB: 48,
        topR: 24,
        topG: 26,
        topB: 36,
        trimHex: '#A68953',
      });
    }
  }

  // 제12밀실 잠금문
  if (roomLayout.exitDoorBounds) {
    const db = roomLayout.exitDoorBounds;
    if (!isExitRoomUnlocked) {
      pushIfVisible({
        id: 'EXIT_ROOM_DOOR',
        x0: db.x,
        y0: db.y,
        x1: db.x + db.w,
        y1: db.y + db.h,
        zBottom: 0,
        zTop: CEIL_Z,
        isFullOpaqueWall: true,
        kind: 'LOCKED_DOOR',
        sideR: 84,
        sideG: 28,
        sideB: 32,
        topR: 54,
        topG: 20,
        topB: 22,
        trimHex: '#E05A52',
        isTargeted: targetId === 'EXIT_ROOM_DOOR',
        isHovered: hoveredObjectId === 'EXIT_ROOM_DOOR',
      });
    } else {
      pushIfVisible({
        id: 'EXIT_JAMB_L',
        x0: db.x - 0.25,
        y0: db.y,
        x1: db.x + 0.15,
        y1: db.y + db.h,
        zBottom: 0,
        zTop: CEIL_Z,
        isFullOpaqueWall: false,
        kind: 'UNLOCKED_JAMB',
        sideR: 40,
        sideG: 82,
        sideB: 60,
        topR: 30,
        topG: 62,
        topB: 46,
        trimHex: '#7FD8A2',
      });
      pushIfVisible({
        id: 'EXIT_JAMB_R',
        x0: db.x + db.w - 0.15,
        y0: db.y,
        x1: db.x + db.w + 0.25,
        y1: db.y + db.h,
        zBottom: 0,
        zTop: CEIL_Z,
        isFullOpaqueWall: false,
        kind: 'UNLOCKED_JAMB',
        sideR: 40,
        sideG: 82,
        sideB: 60,
        topR: 30,
        topG: 62,
        topB: 46,
        trimHex: '#7FD8A2',
      });
    }
  }

  // 26번 비밀의 방 봉인문 (퍼즐 4조각 해금 전에는 자수정 금장 봉인문, 해금 후에는 개방된 문틀)
  if (roomLayout.secretRoomDoorBounds) {
    const sb = roomLayout.secretRoomDoorBounds;
    if (!isSecretRoom26Unlocked) {
      pushIfVisible({
        id: 'SECRET_ROOM_26_DOOR',
        x0: sb.x,
        y0: sb.y,
        x1: sb.x + sb.w,
        y1: sb.y + sb.h,
        zBottom: 0,
        zTop: CEIL_Z,
        isFullOpaqueWall: true,
        kind: 'LOCKED_DOOR',
        sideR: 92,
        sideG: 48,
        sideB: 138,
        topR: 62,
        topG: 32,
        topB: 96,
        trimHex: '#D6BCFA',
        isTargeted: targetId === 'SECRET_ROOM_26_DOOR',
        isHovered: hoveredObjectId === 'SECRET_ROOM_26_DOOR',
      });
    } else {
      pushIfVisible({
        id: 'SECRET26_JAMB_L',
        x0: sb.x - 0.25,
        y0: sb.y,
        x1: sb.x + 0.15,
        y1: sb.y + sb.h,
        zBottom: 0,
        zTop: CEIL_Z,
        isFullOpaqueWall: false,
        kind: 'UNLOCKED_JAMB',
        sideR: 96,
        sideG: 64,
        sideB: 148,
        topR: 66,
        topG: 44,
        topB: 108,
        trimHex: '#D6BCFA',
      });
      pushIfVisible({
        id: 'SECRET26_JAMB_R',
        x0: sb.x + sb.w - 0.15,
        y0: sb.y,
        x1: sb.x + sb.w + 0.25,
        y1: sb.y + sb.h,
        zBottom: 0,
        zTop: CEIL_Z,
        isFullOpaqueWall: false,
        kind: 'UNLOCKED_JAMB',
        sideR: 96,
        sideG: 64,
        sideB: 148,
        topR: 66,
        topG: 44,
        topB: 108,
        trimHex: '#D6BCFA',
      });
    }
  }

  // 배치 가구 3D 박스
  for (const furn of roomLayout.allFurniture) {
    const st = getFurnitureBoxStyle(furn);
    pushIfVisible({
      id: furn.id,
      x0: furn.x,
      y0: furn.y,
      x1: furn.x + furn.w,
      y1: furn.y + furn.h,
      zBottom: st.zBottom,
      zTop: st.zTop,
      isFullOpaqueWall: false,
      kind: st.kind,
      sideR: st.side[0],
      sideG: st.side[1],
      sideB: st.side[2],
      topR: st.top[0],
      topG: st.top[1],
      topB: st.top[2],
      trimHex: st.trimHex,
      isTargeted: targetId === furn.id,
      isHovered: hoveredObjectId === furn.id,
    });
  }

  // 5대 랜드마크 입체 구조물
  pushIfVisible({
    id: 'ALTAR',
    x0: roomLayout.altarPos.x - 2.45,
    y0: roomLayout.altarPos.y - 0.78,
    x1: roomLayout.altarPos.x + 2.45,
    y1: roomLayout.altarPos.y + 0.78,
    zBottom: 0,
    zTop: 0.94,
    isFullOpaqueWall: false,
    kind: 'ALTAR',
    sideR: 42,
    sideG: 38,
    sideB: 54,
    topR: 68,
    topG: 58,
    topB: 42,
    trimHex: '#DFB860',
    isTargeted: targetId === 'ALTAR',
    isHovered: hoveredObjectId === 'ALTAR',
  });

  pushIfVisible({
    id: 'WORKBENCH',
    x0: roomLayout.workbenchPos.x - 1.4,
    y0: roomLayout.workbenchPos.y - 0.75,
    x1: roomLayout.workbenchPos.x + 1.4,
    y1: roomLayout.workbenchPos.y + 0.75,
    zBottom: 0,
    zTop: 0.92,
    isFullOpaqueWall: false,
    kind: 'WORKBENCH',
    sideR: 74,
    sideG: 48,
    sideB: 30,
    topR: 34,
    topG: 72,
    topB: 96,
    trimHex: '#68D391',
    isTargeted: targetId === 'WORKBENCH',
    isHovered: hoveredObjectId === 'WORKBENCH',
  });

  if (roomLayout.bookshelfPos) {
    pushIfVisible({
      id: 'LIBRARY_BOOKSHELF',
      x0: roomLayout.bookshelfPos.x - 0.95,
      y0: roomLayout.bookshelfPos.y - 0.62,
      x1: roomLayout.bookshelfPos.x + 0.95,
      y1: roomLayout.bookshelfPos.y + 0.62,
      zBottom: 0,
      zTop: 1.16,
      isFullOpaqueWall: false,
      kind: 'BOOK_PODIUM',
      sideR: 64,
      sideG: 42,
      sideB: 28,
      topR: 214,
      topG: 198,
      topB: 164,
      trimHex: '#DFB860',
      isTargeted: targetId === 'LIBRARY_BOOKSHELF',
      isHovered: hoveredObjectId === 'LIBRARY_BOOKSHELF',
    });
  }

  pushIfVisible({
    id: 'NARROW_GAP',
    x0: roomLayout.narrowGapPos.x - 1.05,
    y0: roomLayout.narrowGapPos.y - 0.55,
    x1: roomLayout.narrowGapPos.x + 1.05,
    y1: roomLayout.narrowGapPos.y + 0.55,
    zBottom: 0,
    zTop: 1.72,
    isFullOpaqueWall: false,
    kind: 'NARROW_GAP',
    sideR: 38,
    sideG: 28,
    sideB: 28,
    topR: 52,
    topG: 38,
    topB: 36,
    trimHex: '#E57368',
    isTargeted: targetId === 'NARROW_GAP',
    isHovered: hoveredObjectId === 'NARROW_GAP',
  });

  pushIfVisible({
    id: 'EXIT_GATE',
    x0: roomLayout.exitGatePos.x - 1.75,
    y0: roomLayout.exitGatePos.y - 0.65,
    x1: roomLayout.exitGatePos.x + 1.75,
    y1: roomLayout.exitGatePos.y + 0.65,
    zBottom: 0,
    zTop: 2.95,
    isFullOpaqueWall: false,
    kind: 'EXIT_GATE',
    sideR: 68,
    sideG: 52,
    sideB: 32,
    topR: 92,
    topG: 72,
    topB: 42,
    trimHex: '#F3DFA2',
    isTargeted: targetId === 'EXIT_GATE',
    isHovered: hoveredObjectId === 'EXIT_GATE',
  });

  // 고대 청동 봉화대 (BRAZIER) & 봉인 광맥·벌목 원목·균열 벽돌 블록 입체 등록
  const litBrazierPositions: Array<{ x: number; y: number }> = [];
  for (const pObj of roomLayout.placedObjects) {
    if (pObj.isCollected) continue;

    if (pObj.type === 'WARDROBE') {
      const wb = pObj.bounds ?? {
        x: pObj.position.x - 0.58,
        y: pObj.position.y - 0.45,
        w: 1.16,
        h: 0.9,
      };
      pushIfVisible({
        id: pObj.id,
        x0: wb.x,
        y0: wb.y,
        x1: wb.x + wb.w,
        y1: wb.y + wb.h,
        zBottom: 0,
        zTop: 2.28,
        isFullOpaqueWall: false,
        kind: 'WARDROBE_BOX',
        sideR: 64,
        sideG: 38,
        sideB: 28,
        topR: 82,
        topG: 50,
        topB: 36,
        trimHex: '#B794F4',
        isTargeted: targetId === pObj.id,
        isHovered: hoveredObjectId === pObj.id,
      });
      continue;
    }

    if (pObj.type === 'LANTERN_POST') {
      litBrazierPositions.push({ x: pObj.position.x, y: pObj.position.y });
      pushIfVisible({
        id: pObj.id,
        x0: pObj.position.x - 0.24,
        y0: pObj.position.y - 0.24,
        x1: pObj.position.x + 0.24,
        y1: pObj.position.y + 0.24,
        zBottom: 0,
        zTop: 1.72,
        isFullOpaqueWall: false,
        kind: 'LANTERN_STAND',
        sideR: 132,
        sideG: 102,
        sideB: 46,
        topR: 252,
        topG: 232,
        topB: 132,
        trimHex: '#FAF089',
        isTargeted: targetId === pObj.id,
        isHovered: hoveredObjectId === pObj.id,
      });
      continue;
    }

    if (pObj.type === 'BRAZIER') {
      const isLit = litBrazierIds.includes(pObj.id);
      if (isLit) {
        litBrazierPositions.push({ x: pObj.position.x, y: pObj.position.y });
      }
      pushIfVisible({
        id: pObj.id,
        x0: pObj.position.x - 0.38,
        y0: pObj.position.y - 0.38,
        x1: pObj.position.x + 0.38,
        y1: pObj.position.y + 0.38,
        zBottom: 0,
        zTop: 0.96,
        isFullOpaqueWall: false,
        kind: 'BRAZIER_STAND',
        sideR: isLit ? 88 : 56,
        sideG: isLit ? 62 : 46,
        sideB: isLit ? 34 : 38,
        topR: isLit ? 204 : 68,
        topG: isLit ? 128 : 54,
        topB: isLit ? 46 : 42,
        trimHex: isLit ? '#F6AD55' : '#A68953',
        isTargeted: targetId === pObj.id,
        isHovered: hoveredObjectId === pObj.id,
      });
      continue;
    }

    if (!pObj.blockEncased || pObj.blockEncased.hp <= 0) continue;
    const bs = getBlockBoxStyle(pObj.blockEncased.variant);
    const crackRatio =
      (pObj.blockEncased.maxHp - pObj.blockEncased.hp) / Math.max(1, pObj.blockEncased.maxHp);
    const x0 = pObj.bounds ? pObj.bounds.x : pObj.position.x - bs.halfSize;
    const y0 = pObj.bounds ? pObj.bounds.y : pObj.position.y - bs.halfSize;
    const x1 = pObj.bounds ? pObj.bounds.x + pObj.bounds.w : pObj.position.x + bs.halfSize;
    const y1 = pObj.bounds ? pObj.bounds.y + pObj.bounds.h : pObj.position.y + bs.halfSize;

    pushIfVisible({
      id: pObj.id,
      x0,
      y0,
      x1,
      y1,
      zBottom: 0,
      zTop: bs.zTop,
      isFullOpaqueWall: false,
      kind: bs.kind,
      sideR: bs.side[0],
      sideG: bs.side[1],
      sideB: bs.side[2],
      topR: bs.top[0],
      topG: bs.top[1],
      topB: bs.top[2],
      trimHex: bs.trimHex,
      crackRatio,
      isTargeted: targetId === pObj.id,
      isHovered: hoveredObjectId === pObj.id,
    });
  }

  const effectiveTorchRange =
    (isBrightMap ? 44.0 : 16.5) *
    (lanternTier === 3 ? 1.56 : lanternTier === 2 ? 1.28 : 1.0) *
    (1 + lanternLift * 0.78);
  const lanternTintR =
    1 + lanternLift * (lanternTier === 3 ? 0.24 : lanternTier === 2 ? 0.08 : 0.19);
  const lanternTintG =
    1 + lanternLift * (lanternTier === 3 ? 0.19 : lanternTier === 2 ? 0.22 : 0.12);
  const lanternTintB =
    1 + lanternLift * (lanternTier === 3 ? 0.06 : lanternTier === 2 ? 0.14 : 0.02);

  // 4. 컬럼별 다중 높이 레이캐스팅 렌더링
  const stripWidth = Math.max(2, Math.min(4, Math.round(width / 380)));
  const numRays = Math.ceil(width / stripWidth);
  const fullWallDepth = new Float32Array(numRays);
  fullWallDepth.fill(effectiveViewDist);

  const bookSpineColors: Array<[number, number, number]> = [
    [138, 52, 52],
    [48, 88, 74],
    [156, 118, 58],
    [52, 72, 108],
    [108, 66, 44],
    [122, 102, 68],
  ];

  const colHits: RayBoxHit[] = [];

  for (let col = 0; col < numRays; col++) {
    const ndcX = ((col + 0.5) / numRays) * 2 - 1;
    const rdx = fwdX + rightX * (ndcX * halfTan);
    const rdy = fwdY + rightY * (ndcX * halfTan);

    colHits.length = 0;
    for (let bIdx = 0; bIdx < visibleBoxes.length; bIdx++) {
      const hit = intersectRayAABB2D(camX, camY, rdx, rdy, visibleBoxes[bIdx], effectiveViewDist);
      if (hit) {
        colHits.push(hit);
      }
    }

    if (colHits.length === 0) continue;
    colHits.sort((a, b) => a.tNear - b.tNear);

    // 첫 번째 완전 불투명 벽까지만 슬라이스 유지
    let stopIdx = colHits.length - 1;
    for (let i = 0; i < colHits.length; i++) {
      if (colHits[i].box.isFullOpaqueWall) {
        stopIdx = i;
        fullWallDepth[col] = colHits[i].tNear;
        break;
      }
    }

    const sx = col * stripWidth;
    const sw = stripWidth + 0.4;

    // 원거리 → 근거리 순서(Painter's Algorithm)로 각 입체 박스의 상판/측면 렌더링
    for (let i = stopIdx; i >= 0; i--) {
      const h = colHits[i];
      const box = h.box;
      const perpNear = Math.max(0.08, h.tNear);
      const perpFar = Math.max(perpNear + 0.02, h.tFar);

      // 철책(BLOCKADE)은 창살 간격 외에는 투명 통과!
      if (box.kind === 'BLOCKADE') {
        const barPhase = ((h.uMeters % 0.34) + 0.34) % 0.34;
        const isCenterSeal = h.uNorm > 0.42 && h.uNorm < 0.58;
        if (barPhase > 0.075 && !isCenterSeal) {
          continue;
        }
      }

      // 등불 거리 감쇠 + 점화된 봉화대 보조 광원 & 법선 방향 음영
      const torchBoost = Math.max(0, 1 - perpNear / effectiveTorchRange);
      let brazierLight = 0;
      if (litBrazierPositions.length > 0) {
        const hitX = camX + rdx * perpNear;
        const hitY = camY + rdy * perpNear;
        for (let bi = 0; bi < litBrazierPositions.length; bi++) {
          const bp = litBrazierPositions[bi];
          const bdx = hitX - bp.x;
          const bdy = hitY - bp.y;
          const bDistSq = bdx * bdx + bdy * bdy;
          if (bDistSq < 196) {
            const bBoost = 1 - Math.sqrt(bDistSq) / 14;
            if (bBoost > brazierLight) brazierLight = bBoost;
          }
        }
      }
      const torchCurve =
        lanternLift > 0.01
          ? Math.pow(torchBoost, 2.0 - lanternLift * 0.85)
          : torchBoost * torchBoost;
      const ambient =
        (isBrightMap ? 0.74 : 0.16) +
        lanternLift * (0.28 + tierBrightnessBonus * 0.35) +
        torchCurve * (0.92 + lanternLift * (0.86 + tierBrightnessBonus * 0.5)) +
        brazierLight * brazierLight * 0.62 +
        flicker * 0.4;
      const axisShade = h.faceAxis === 'Y' ? 1.0 : 0.84;
      const maxLightCap =
        (isBrightMap ? 1.85 : 1.36) + lanternLift * (0.64 + tierBrightnessBonus * 0.4);
      const light = Math.min(maxLightCap, ambient * axisShade);

      const yTopNear = horizonY + ((eyeZ - box.zTop) * focalLen) / perpNear;
      const yBotNear = horizonY + ((eyeZ - box.zBottom) * focalLen) / perpNear;

      // (A) 눈높이보다 낮은 가구·제단·블록의 3D 상판(Top Surface) 렌더링
      if (!box.isFullOpaqueWall && eyeZ > box.zTop + 0.01) {
        const yTopFar = horizonY + ((eyeZ - box.zTop) * focalLen) / perpFar;
        const topY0 = Math.max(0, yTopFar);
        const topY1 = Math.min(height, yTopNear + 0.8);
        if (topY1 > topY0 + 0.5) {
          const topLight = Math.min(maxLightCap + 0.08, (ambient + 0.12) * 1.06);
          const tr = Math.min(255, Math.round(box.topR * topLight * lanternTintR));
          const tg = Math.min(255, Math.round(box.topG * topLight * lanternTintG));
          const tb = Math.min(255, Math.round(box.topB * topLight * lanternTintB));
          ctx.fillStyle = `rgb(${tr},${tg},${tb})`;
          ctx.fillRect(sx, topY0, sw, topY1 - topY0);
        }
      }

      // (A-2) 눈높이보다 위에 떠 있는 낮은 숙이기 아치(LOW_ARCH)의 3D 밑면 천장(Underside Soffit) 렌더링
      if (!box.isFullOpaqueWall && box.zBottom > 0.05 && eyeZ < box.zBottom - 0.01) {
        const yBotFar = horizonY + ((eyeZ - box.zBottom) * focalLen) / perpFar;
        const botY0 = Math.max(0, yBotNear - 0.8);
        const botY1 = Math.min(height, yBotFar);
        if (botY1 > botY0 + 0.5) {
          const underLight = Math.min(maxLightCap, ambient * 0.72);
          const ur = Math.min(255, Math.round(box.topR * underLight * lanternTintR));
          const ug = Math.min(255, Math.round(box.topG * underLight * lanternTintG));
          const ub = Math.min(255, Math.round(box.topB * underLight * lanternTintB));
          ctx.fillStyle = `rgb(${ur},${ug},${ub})`;
          ctx.fillRect(sx, botY0, sw, botY1 - botY0);
        }
      }

      // (B) 수직 전면/측면 슬라이스 렌더링
      const clampedTop = Math.max(0, yTopNear);
      const clampedBot = Math.min(height, yBotNear);
      const drawH = clampedBot - clampedTop;
      if (drawH <= 0.5) continue;

      let r = box.sideR;
      let g = box.sideG;
      let b = box.sideB;

      // 재질별 절차적 세로 패턴 디테일
      if (box.kind === 'WALL_MAIN' || box.kind === 'WALL_INTERNAL') {
        const mortarX = ((h.uMeters % 1.2) + 1.2) % 1.2;
        if (mortarX < 0.045) {
          r = Math.round(r * 0.68);
          g = Math.round(g * 0.68);
          b = Math.round(b * 0.72);
        }
      } else if (box.kind === 'LOW_ARCH') {
        // 낮은 석조 아치 상인방 블록 줄눈 및 좌우 석주 테두리
        const archSeam = ((h.uMeters % 0.65) + 0.65) % 0.65;
        if (h.uNorm < 0.07 || h.uNorm > 0.93) {
          r = 104;
          g = 176;
          b = 142;
        } else if (archSeam < 0.045) {
          r = Math.round(r * 0.64);
          g = Math.round(g * 0.68);
          b = Math.round(b * 0.68);
        }
      } else if (box.kind === 'FURN_BOOKSHELF') {
        const spineIdx = Math.floor(Math.abs(h.uMeters * 9.5));
        const sc = bookSpineColors[spineIdx % bookSpineColors.length];
        if (h.uNorm > 0.06 && h.uNorm < 0.94) {
          r = sc[0];
          g = sc[1];
          b = sc[2];
        }
      } else if (box.kind === 'WARDROBE_BOX') {
        if (Math.abs(h.uNorm - 0.5) < 0.035) {
          // 양문 중앙 문틈
          r = 16;
          g = 10;
          b = 8;
        } else if (Math.abs(h.uNorm - 0.42) < 0.03 || Math.abs(h.uNorm - 0.58) < 0.03) {
          // 황동 손잡이 라인
          r = 212;
          g = 175;
          b = 88;
        } else if (h.uNorm < 0.08 || h.uNorm > 0.92) {
          r = 132;
          g = 96;
          b = 188;
        }
      } else if (box.kind === 'LANTERN_STAND') {
        if (h.uNorm > 0.24 && h.uNorm < 0.76) {
          r = 250;
          g = 228;
          b = 128;
        }
      } else if (box.kind === 'FURN_LOCKER') {
        const seam = ((h.uMeters % 0.45) + 0.45) % 0.45;
        if (seam < 0.035) {
          r = Math.round(r * 0.6);
          g = Math.round(g * 0.6);
          b = Math.round(b * 0.65);
        }
      } else if (box.kind === 'LOCKED_DOOR' || box.kind === 'EXIT_GATE') {
        if (Math.abs(h.uNorm - 0.5) < 0.03) {
          r = 22;
          g = 12;
          b = 14;
        } else if (h.uNorm < 0.06 || h.uNorm > 0.94) {
          r = 185;
          g = 148;
          b = 82;
        }
      } else if (box.kind === 'BLOCK_GOLD') {
        const vein = Math.sin(h.uMeters * 22) * Math.cos(h.uNorm * 17);
        if (vein > 0.45) {
          r = 228;
          g = 188;
          b = 84;
        }
      } else if (box.kind === 'BLOCK_OBSIDIAN') {
        const vein = Math.sin(h.uMeters * 19);
        if (vein > 0.52) {
          r = 146;
          g = 104;
          b = 212;
        }
      } else if (box.kind === 'BLOCK_JADE') {
        const vein = Math.sin(h.uMeters * 20 + 1.1) * Math.cos(h.uNorm * 15);
        if (vein > 0.38) {
          r = 96;
          g = 216;
          b = 158;
        }
      } else if (box.kind === 'BLOCK_IRON') {
        const fleck = Math.sin(h.uMeters * 25) * Math.sin(h.uNorm * 19);
        if (fleck > 0.42) {
          r = 164;
          g = 198;
          b = 236;
        } else if (fleck < -0.52) {
          r = 188;
          g = 94;
          b = 76;
        }
      } else if (box.kind === 'BLOCK_AMBER') {
        const amberGlow = Math.sin(h.uMeters * 18) * Math.cos(h.uNorm * 14);
        if (amberGlow > 0.35) {
          r = 244;
          g = 178;
          b = 72;
        }
      } else if (box.kind === 'BLOCK_TIMBER') {
        const barkGroove = ((h.uMeters % 0.14) + 0.14) % 0.14;
        if (barkGroove < 0.032) {
          r = 46;
          g = 28;
          b = 15;
        }
      } else if (box.kind === 'BLOCK_BIRCH') {
        const birchLenticel = Math.sin(h.uMeters * 31) * Math.cos(h.uNorm * 23);
        if (birchLenticel > 0.58) {
          r = 44;
          g = 42;
          b = 38;
        }
      } else if (box.kind === 'BLOCK_CRYSTAL') {
        const facet = Math.sin(h.uNorm * Math.PI * 4);
        if (facet > 0.3) {
          r = 126;
          g = 232;
          b = 252;
        }
      } else if (box.kind === 'BLOCK_BRICK') {
        const brickSeam = ((h.uMeters % 0.52) + 0.52) % 0.52;
        if (brickSeam < 0.055) {
          r = 32;
          g = 22;
          b = 22;
        } else if (Math.sin(h.uMeters * 9.5) > 0.55) {
          r = 112;
          g = 64;
          b = 56;
        }
      } else if (box.kind === 'BLOCK_URN') {
        if (h.uNorm > 0.38 && h.uNorm < 0.62) {
          r = 156;
          g = 96;
          b = 62;
        }
      } else if (box.kind === 'BRAZIER_STAND') {
        if (h.uNorm > 0.35 && h.uNorm < 0.65) {
          r = Math.min(255, r + 36);
          g = Math.min(255, g + 26);
          b = Math.min(255, b + 12);
        }
      }

      // 타겟/호버 밝기 부스트 + 등불 색온도 반영
      const highlightBoost = box.isTargeted ? 1.28 : box.isHovered ? 1.15 : 1.0;
      const fr = Math.min(255, Math.round(r * light * highlightBoost * lanternTintR));
      const fg = Math.min(255, Math.round(g * light * highlightBoost * lanternTintG));
      const fb = Math.min(255, Math.round(b * light * highlightBoost * lanternTintB));

      ctx.fillStyle = `rgb(${fr},${fg},${fb})`;
      ctx.fillRect(sx, clampedTop, sw, drawH);

      // 낮은 숙이기 아치(LOW_ARCH) 하단 에메랄드 경계 발광선 (낮은 개구멍 시인성 극대화!)
      if (box.kind === 'LOW_ARCH' && yBotNear >= 0 && yBotNear <= height) {
        const glowA = Math.max(0.35, Math.min(0.95, torchBoost + lanternLift * 0.45));
        ctx.fillStyle = isCrouching
          ? `rgba(127, 216, 162, ${glowA.toFixed(2)})`
          : `rgba(246, 224, 94, ${glowA.toFixed(2)})`;
        ctx.fillRect(sx, Math.max(0, yBotNear - 3.5), sw, 3.5);
      }

      // 벽체 허리 몰딩(Dado Rail) & 걸레받이 청동 라인
      if ((box.kind === 'WALL_MAIN' || box.kind === 'WALL_INTERNAL') && perpNear < 15.5) {
        const dadoY = horizonY + ((eyeZ - 1.12) * focalLen) / perpNear;
        if (dadoY > clampedTop && dadoY < clampedBot - 2) {
          ctx.fillStyle = `rgba(185, 154, 94, ${(0.28 * torchBoost).toFixed(2)})`;
          ctx.fillRect(sx, dadoY, sw, 2.2);
        }
        const corniceY = clampedTop + 2;
        if (corniceY < clampedBot) {
          ctx.fillStyle = `rgba(200, 168, 107, ${(0.24 * torchBoost).toFixed(2)})`;
          ctx.fillRect(sx, corniceY, sw, 2);
        }
      }

      // 봉인 철책 붉은 봉인 인장 포인트
      if (box.kind === 'BLOCKADE' && h.uNorm > 0.42 && h.uNorm < 0.58) {
        const sealTop = horizonY + ((eyeZ - 1.85) * focalLen) / perpNear;
        const sealBot = horizonY + ((eyeZ - 1.35) * focalLen) / perpNear;
        ctx.fillStyle = `rgba(229, 115, 104, ${(0.7 * Math.max(0.25, torchBoost)).toFixed(2)})`;
        ctx.fillRect(sx, Math.max(0, sealTop), sw, Math.max(2, sealBot - sealTop));
      }

      // 음수대 냉온 코크 포인트
      if (box.kind === 'FURN_WATER' && perpNear < 12) {
        const tapY = horizonY + ((eyeZ - 0.92) * focalLen) / perpNear;
        if (tapY > clampedTop && tapY < clampedBot) {
          if (h.uNorm > 0.28 && h.uNorm < 0.42) {
            ctx.fillStyle = '#63B3ED';
            ctx.fillRect(sx, tapY, sw, 4);
          } else if (h.uNorm > 0.58 && h.uNorm < 0.72) {
            ctx.fillStyle = '#E57368';
            ctx.fillRect(sx, tapY, sw, 4);
          }
        }
      }

      // 채굴 블록 균열(Crack) 표시
      if (box.crackRatio && box.crackRatio > 0 && perpNear < 10) {
        const crackBand = Math.sin(h.uNorm * 18 + box.crackRatio * 7);
        if (crackBand > 1 - box.crackRatio * 0.85) {
          const cyMid = (clampedTop + clampedBot) * 0.5 + Math.cos(h.uNorm * 12) * drawH * 0.2;
          ctx.fillStyle = 'rgba(8, 8, 12, 0.85)';
          ctx.fillRect(sx, cyMid, sw, Math.max(2, drawH * 0.14 * box.crackRatio));
        }
      }

      // 근접 조준 중인 가구·설비 상하단 골드 하이라이트 림(Rim)
      if (box.isTargeted || box.isHovered) {
        ctx.fillStyle = box.isTargeted ? '#F3DFA2' : 'rgba(232, 197, 130, 0.78)';
        if (yTopNear >= 0 && yTopNear <= height) {
          ctx.fillRect(sx, yTopNear, sw, box.isTargeted ? 2.6 : 1.6);
        }
        if (yBotNear >= 0 && yBotNear <= height) {
          ctx.fillRect(sx, yBotNear - 2, sw, 2);
        }
        if (h.uNorm < 0.045 || h.uNorm > 0.955) {
          ctx.fillRect(sx, clampedTop, sw, drawH);
        }
      } else if (!box.isFullOpaqueWall && perpNear < 12) {
        // 일반 가구 상단 베벨 엣지
        if (yTopNear >= 0 && yTopNear <= height) {
          ctx.fillStyle = `rgba(212, 180, 117, ${(0.22 * torchBoost).toFixed(2)})`;
          ctx.fillRect(sx, yTopNear, sw, 1.3);
        }
      }
    }
  }

  // 5. 3D 월드 좌표 → 스크린 투영 유틸리티 (벽 차폐 검사 포함)
  const projectPoint3D = (wx: number, wy: number, wz: number) => {
    const dx = wx - camX;
    const dy = wy - camY;
    const depthZ = dx * fwdX + dy * fwdY;
    if (depthZ < 0.18 || depthZ > effectiveViewDist) return null;

    const sideX = dx * rightX + dy * rightY;
    const sx = width * 0.5 + (sideX / depthZ) * focalLen;
    if (sx < -120 || sx > width + 120) return null;

    const sy = horizonY + ((eyeZ - wz) / depthZ) * focalLen;
    const colIdx = Math.max(0, Math.min(numRays - 1, Math.floor(sx / stripWidth)));
    const occludedByWall = depthZ > fullWallDepth[colIdx] + 0.14;

    return { sx, sy, depthZ, scale: focalLen / depthZ, occludedByWall };
  };

  // 5-A. 밀실 출입문 상단 호실 현판 (1인칭 길찾기 시인성 보장)
  if (roomLayout.rooms) {
    ctx.save();
    for (const room of roomLayout.rooms) {
      const cleanTitle = room.shortLabel.replace(/^[①-⑳]\s*/, '');
      const doors = room.doors && room.doors.length > 0 ? room.doors : [room.door];
      for (const d of doors) {
        if (d.crouchOnly) continue;
        const dcx = d.x + d.w * 0.5;
        const dcy = d.y + d.h * 0.5;
        const p = projectPoint3D(dcx, dcy, 2.58);
        if (!p || p.occludedByWall || p.depthZ > 15.5) continue;

        const alpha = Math.max(0.2, Math.min(0.95, 1 - p.depthZ / 16));
        const badgeText = `${String(room.roomNumber).padStart(2, '0')} · ${cleanTitle} (${room.w}×${room.h}m)`;
        const fontSize = Math.max(9, Math.min(14, Math.round(p.scale * 0.16)));
        ctx.font = `700 ${fontSize}px "Pretendard Variable", sans-serif`;
        const tw = ctx.measureText(badgeText).width;
        const pw = tw + 16;
        const ph = fontSize + 10;

        ctx.fillStyle = `rgba(14, 14, 20, ${(0.88 * alpha).toFixed(2)})`;
        ctx.strokeStyle = `rgba(200, 168, 107, ${(0.62 * alpha).toFixed(2)})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.roundRect(p.sx - pw * 0.5, p.sy - ph * 0.5, pw, ph, 4);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = `rgba(243, 223, 162, ${alpha.toFixed(2)})`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(badgeText, p.sx, p.sy + 0.5);
      }
    }
    ctx.restore();
  }

  // 5-B. 배치 가구 은닉 성광(✦) & 수색 완료 배지 (1인칭 3D 부유 표시)
  ctx.save();
  for (const furn of roomLayout.allFurniture) {
    const dist = distanceToRectMeters(playerPos.x, playerPos.y, furn.x, furn.y, furn.w, furn.h);
    if (dist > 8.2) continue;

    const st = getFurnitureBoxStyle(furn);
    const fcx = furn.x + furn.w * 0.5;
    const fcy = furn.y + furn.h * 0.5;
    const p = projectPoint3D(fcx, fcy, st.zTop + 0.24);
    if (!p || p.occludedByWall) continue;

    const hasUncollected = Boolean(furn.hiddenPayload && !furn.hiddenPayload.isCollected);

    if (furn.isContainer && !furn.isSearched && hasUncollected && dist <= 6.8) {
      const glintR = Math.max(4, Math.min(11, p.scale * 0.08));
      const glintAlpha = 0.38 + 0.52 * Math.abs(Math.sin(nowMs * 0.0045 + furn.x * 1.7));
      ctx.fillStyle = `rgba(246, 226, 164, ${glintAlpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.moveTo(p.sx, p.sy - glintR);
      ctx.lineTo(p.sx + glintR * 0.34, p.sy - glintR * 0.34);
      ctx.lineTo(p.sx + glintR, p.sy);
      ctx.lineTo(p.sx + glintR * 0.34, p.sy + glintR * 0.34);
      ctx.lineTo(p.sx, p.sy + glintR);
      ctx.lineTo(p.sx - glintR * 0.34, p.sy + glintR * 0.34);
      ctx.lineTo(p.sx - glintR, p.sy);
      ctx.lineTo(p.sx - glintR * 0.34, p.sy - glintR * 0.34);
      ctx.closePath();
      ctx.fill();
    } else if (furn.type === 'WATER_COOLER' && dist <= 7.5) {
      // 음수대 활력 회복 마크
      const bob = Math.sin(nowMs * 0.004) * 3;
      ctx.font = '700 10px "Pretendard Variable", sans-serif';
      ctx.fillStyle = 'rgba(124, 196, 250, 0.92)';
      ctx.textAlign = 'center';
      ctx.fillText('✦ 활력 냉수', p.sx, p.sy + bob);
    } else if (furn.isSearched) {
      const r = Math.max(6, Math.min(10, p.scale * 0.065));
      if (hasUncollected) {
        ctx.fillStyle = '#D49B35';
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0D0D0F';
        ctx.font = `800 ${Math.round(r * 1.3)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('!', p.sx, p.sy + 0.5);
      } else if (furn.isContainer) {
        ctx.fillStyle = 'rgba(20, 48, 34, 0.9)';
        ctx.strokeStyle = '#7FD8A2';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
  }
  ctx.restore();

  // 5-C. 5대 핵심 지물 3D 부유 라벨 & 화롯불/열쇠 반짝임
  {
    const occupiedCount = altarSlots.filter((s) => s !== null).length;
    const pulse = 0.5 + 0.5 * Math.sin(nowMs * 0.0045);

    const drawLandmarkTag = (
      wx: number,
      wy: number,
      wz: number,
      label: string,
      accent: string
    ) => {
      const p = projectPoint3D(wx, wy, wz);
      if (!p || p.occludedByWall || p.depthZ > 15) return;
      ctx.save();
      ctx.font = '700 11px "Noto Serif KR", serif';
      const tw = ctx.measureText(label).width;
      ctx.fillStyle = 'rgba(12, 12, 17, 0.9)';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(p.sx - tw * 0.5 - 10, p.sy - 12, tw + 20, 24, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, p.sx, p.sy);
      ctx.restore();
    };

    drawLandmarkTag(
      roomLayout.altarPos.x,
      roomLayout.altarPos.y,
      1.45,
      `시대 복원 대제단 (${occupiedCount}/10) [V]`,
      '#F3DFA2'
    );

    // 대제단 좌우 화로 불꽃 3D 광원
    for (const offset of [-1.85, 1.85]) {
      const fp = projectPoint3D(roomLayout.altarPos.x + offset, roomLayout.altarPos.y, 1.18);
      if (fp && !fp.occludedByWall && fp.depthZ < 18) {
        const fr = Math.max(5, Math.min(24, fp.scale * (0.18 + pulse * 0.04)));
        const fg = ctx.createRadialGradient(fp.sx, fp.sy, 1, fp.sx, fp.sy, fr);
        fg.addColorStop(0, 'rgba(255, 236, 170, 0.95)');
        fg.addColorStop(0.5, 'rgba(245, 166, 66, 0.55)');
        fg.addColorStop(1, 'rgba(245, 166, 66, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(fp.sx, fp.sy, fr, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    drawLandmarkTag(
      roomLayout.workbenchPos.x,
      roomLayout.workbenchPos.y,
      1.42,
      '도구 제작대 [V]',
      '#7FD8A2'
    );

    if (roomLayout.bookshelfPos) {
      drawLandmarkTag(
        roomLayout.bookshelfPos.x,
        roomLayout.bookshelfPos.y,
        1.58,
        '비전서 서가 [B]',
        '#E8C582'
      );
    }

    drawLandmarkTag(
      roomLayout.narrowGapPos.x,
      roomLayout.narrowGapPos.y,
      2.02,
      hasStageKey ? '협소한 틈새 (인양 완료)' : '협소한 석벽 틈새 · 열쇠 반짝임',
      '#F29B96'
    );

    if (!hasStageKey) {
      const kp = projectPoint3D(roomLayout.narrowGapPos.x, roomLayout.narrowGapPos.y, 0.95);
      if (kp && !kp.occludedByWall && kp.depthZ < 12) {
        const kr = Math.max(4, Math.min(16, kp.scale * 0.14));
        const kg = ctx.createRadialGradient(kp.sx, kp.sy, 1, kp.sx, kp.sy, kr);
        kg.addColorStop(0, '#FFF5C0');
        kg.addColorStop(1, 'rgba(243, 212, 120, 0)');
        ctx.fillStyle = kg;
        ctx.beginPath();
        ctx.arc(kp.sx, kp.sy, kr, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    drawLandmarkTag(
      roomLayout.exitGatePos.x,
      roomLayout.exitGatePos.y,
      2.5,
      '최종 시공간 탈출 출구 [V]',
      '#F3DFA2'
    );

    if (roomLayout.exitDoorPos) {
      drawLandmarkTag(
        roomLayout.exitDoorPos.x,
        roomLayout.exitDoorPos.y,
        2.15,
        isExitRoomUnlocked
          ? '🔓 ⑫ 출구실 개방됨 · 내부 출구 진입'
          : '🔒 ⑫ 봉인 출구실 문 · 열쇠로 개방 [V]',
        isExitRoomUnlocked ? '#7FD8A2' : '#ECC94B'
      );
    }

    // 12개 고대 청동 봉화대(BRAZIER) 성화 3D 불꽃 & 점화 안내
    for (const bObj of roomLayout.placedObjects) {
      if (bObj.type !== 'BRAZIER') continue;
      const isLit = litBrazierIds.includes(bObj.id);
      const distB = playerPos.distanceTo(bObj.position);
      if (isLit && distB < 20) {
        const fp = projectPoint3D(bObj.position.x, bObj.position.y, 1.32);
        if (fp && !fp.occludedByWall) {
          const fr = Math.max(6, Math.min(30, fp.scale * (0.22 + pulse * 0.05)));
          const fg = ctx.createRadialGradient(fp.sx, fp.sy, 1, fp.sx, fp.sy, fr);
          fg.addColorStop(0, 'rgba(255, 246, 196, 0.96)');
          fg.addColorStop(0.45, 'rgba(246, 173, 85, 0.65)');
          fg.addColorStop(1, 'rgba(235, 110, 35, 0)');
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(fp.sx, fp.sy, fr, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (distB <= 7.5) {
        drawLandmarkTag(
          bObj.position.x,
          bObj.position.y,
          1.52,
          isLit ? '🔥 성화 봉화대 (점화됨)' : '🔥 고대 봉화대 [V] 점화 (+3💎)',
          isLit ? '#F6AD55' : '#E8C582'
        );
      }
    }

    // 숙이기 전용 낮은 비밀 통로(LOW_ARCH) 3D 표지판
    for (const w of roomLayout.walls) {
      if (w.kind !== 'LOW_ARCH') continue;
      const acx = w.x + w.w * 0.5;
      const acy = w.y + w.h * 0.5;
      const distA = Math.hypot(acx - playerPos.x, acy - playerPos.y);
      if (distA <= 13.5 && distA >= 0.7) {
        drawLandmarkTag(
          acx,
          acy,
          1.52,
          isCrouching
            ? `⬇ ${w.label ?? '낮은 비밀 통로'} · 통과 가능`
            : `⬇ ${w.label ?? '낮은 비밀 통로 [X/Ctrl]'}`,
          isCrouching ? '#7FD8A2' : '#F6E05E'
        );
      }
    }

    // 26번 비밀의 방 봉인문 3D 표지판
    if (roomLayout.secretRoomDoorPos) {
      drawLandmarkTag(
        roomLayout.secretRoomDoorPos.x,
        roomLayout.secretRoomDoorPos.y,
        2.15,
        isSecretRoom26Unlocked
          ? '🔓 26번방 · 비밀의 방 개방됨'
          : puzzlePieceCount >= 4
          ? '🧩 26번방 · 비밀의 방 개방 가능 [V] (4/4)'
          : `🔒 26번방 · 비밀의 방 (퍼즐 조각 ${puzzlePieceCount}/4)`,
        isSecretRoom26Unlocked ? '#7FD8A2' : puzzlePieceCount >= 4 ? '#F6E05E' : '#D6BCFA'
      );
    }

    // 맵 곳곳에 배치된 미수집 퍼즐 조각 4개 3D 발광 비컨 + 부유 퍼즐 엠블럼
    for (const pObj of roomLayout.placedObjects) {
      if (pObj.type !== 'PUZZLE_PIECE' || pObj.isCollected) continue;
      const distP = playerPos.distanceTo(pObj.position);
      if (distP > 24) continue;
      const hoverZ = 0.85 + Math.sin(nowMs * 0.005 + pObj.position.x) * 0.14;
      const pBot = projectPoint3D(pObj.position.x, pObj.position.y, 0.05);
      const pTop = projectPoint3D(pObj.position.x, pObj.position.y, 2.55);
      const pMid = projectPoint3D(pObj.position.x, pObj.position.y, hoverZ);
      if (!pMid || pMid.occludedByWall) continue;

      ctx.save();
      if (pBot && pTop) {
        const beamW = Math.max(4, Math.min(24, pMid.scale * 0.18));
        const bGrad = ctx.createLinearGradient(pMid.sx, pTop.sy, pMid.sx, pBot.sy);
        bGrad.addColorStop(0, 'rgba(183, 148, 244, 0)');
        bGrad.addColorStop(0.5, 'rgba(183, 148, 244, 0.34)');
        bGrad.addColorStop(1, 'rgba(246, 224, 94, 0.45)');
        ctx.fillStyle = bGrad;
        ctx.fillRect(pMid.sx - beamW * 0.5, pTop.sy, beamW, Math.max(4, pBot.sy - pTop.sy));
      }
      const r = Math.max(10, Math.min(30, pMid.scale * 0.24));
      const pGlow = ctx.createRadialGradient(pMid.sx, pMid.sy, 2, pMid.sx, pMid.sy, r * 2.1);
      pGlow.addColorStop(0, 'rgba(255, 245, 196, 0.95)');
      pGlow.addColorStop(0.45, 'rgba(183, 148, 244, 0.72)');
      pGlow.addColorStop(1, 'rgba(183, 148, 244, 0)');
      ctx.fillStyle = pGlow;
      ctx.beginPath();
      ctx.arc(pMid.sx, pMid.sy, r * 2.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#2B1B42';
      ctx.strokeStyle = '#F6E05E';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(pMid.sx - r * 0.72, pMid.sy - r * 0.72, r * 1.44, r * 1.44, 5);
      ctx.fill();
      ctx.stroke();

      ctx.font = `700 ${Math.max(12, Math.round(r * 0.95))}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🧩', pMid.sx, pMid.sy + 1);
      ctx.restore();

      if (distP <= 11.5) {
        drawLandmarkTag(
          pObj.position.x,
          pObj.position.y,
          1.45,
          `🧩 ${pObj.name} [V]`,
          '#D6BCFA'
        );
      }
    }
  }

  // 5-D. 바닥 유물·조합 재료·도면 3D 빌보드 메달리온 (원거리 → 근거리 정렬 후 렌더링)
  const spriteItems: Array<{
    obj: PlacedRoomObject;
    sx: number;
    sy: number;
    depthZ: number;
    scale: number;
    dist: number;
  }> = [];

  for (const obj of roomLayout.placedObjects) {
    if (obj.isCollected) continue;
    if (obj.type === 'FURNITURE' || obj.type === 'BRAZIER' || obj.type === 'PUZZLE_PIECE') continue;
    if (
      [
        'WORKBENCH',
        'ALTAR',
        'NARROW_GAP',
        'EXIT_GATE',
        'EXIT_ROOM_DOOR',
        'SECRET_ROOM_26_DOOR',
        'LIBRARY_BOOKSHELF',
      ].includes(obj.id)
    ) {
      continue;
    }

    // 공명 레이더 활성 시 미수집 역사 유물의 3D 공명 방위 마커 투영 (벽 투과 약식 표시)
    if (
      nowMs < radarActiveUntil &&
      obj.type === 'HISTORICAL_OBJECT' &&
      !obj.isCollected
    ) {
      const distRadar = playerPos.distanceTo(obj.position);
      if (distRadar > 4.0 && distRadar <= 28.0) {
        const rp = projectPoint3D(obj.position.x, obj.position.y, 1.35);
        if (rp) {
          ctx.save();
          const pulseA = rp.occludedByWall ? 0.42 : 0.85;
          ctx.strokeStyle = `rgba(246, 224, 94, ${pulseA})`;
          ctx.fillStyle = 'rgba(14, 14, 22, 0.72)';
          ctx.lineWidth = 1.4;
          const rSz = 7 + Math.sin(nowMs * 0.008) * 2;
          ctx.beginPath();
          ctx.moveTo(rp.sx, rp.sy - rSz);
          ctx.lineTo(rp.sx + rSz, rp.sy);
          ctx.lineTo(rp.sx, rp.sy + rSz);
          ctx.lineTo(rp.sx - rSz, rp.sy);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.font = '700 9.5px "Pretendard Variable", sans-serif';
          ctx.fillStyle = `rgba(254, 240, 138, ${pulseA})`;
          ctx.textAlign = 'center';
          ctx.fillText(`${Math.round(distRadar)}m`, rp.sx, rp.sy + rSz + 10);
          ctx.restore();
        }
      }
    }

    // 아직 부서지지 않은 블록 내부에 봉인된 아이템은 블록 상단 라벨만 은은히 표시 (보물 이름 비공개!)
    if (obj.blockEncased && obj.blockEncased.hp > 0) {
      const distB = obj.bounds
        ? distanceToRectMeters(
            playerPos.x,
            playerPos.y,
            obj.bounds.x,
            obj.bounds.y,
            obj.bounds.w,
            obj.bounds.h
          )
        : playerPos.distanceTo(obj.position);
      if (distB <= 5.2) {
        const bs = getBlockBoxStyle(obj.blockEncased.variant);
        const bp = projectPoint3D(obj.position.x, obj.position.y, Math.min(2.15, bs.zTop + 0.24));
        if (bp && !bp.occludedByWall) {
          ctx.save();
          ctx.font = '700 10.5px "Pretendard Variable", sans-serif';
          const maskedBlockTitle =
            obj.type === 'HISTORICAL_OBJECT'
              ? getBlockDisplayName(obj.blockEncased.variant)
              : obj.name;
          const actionIcon =
            obj.blockEncased.variant === 'ANCIENT_TIMBER' ||
            obj.blockEncased.variant === 'BIRCH_TIMBER'
              ? '🪓'
              : '⛏';
          const label = `${actionIcon} ${maskedBlockTitle} (${obj.blockEncased.hp}/${obj.blockEncased.maxHp})`;
          const tw = ctx.measureText(label).width;
          ctx.fillStyle = 'rgba(12, 12, 18, 0.9)';
          ctx.strokeStyle = bs.trimHex;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.roundRect(bp.sx - tw * 0.5 - 8, bp.sy - 11, tw + 16, 22, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = bs.trimHex;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, bp.sx, bp.sy);
          ctx.restore();
        }
      }
      continue;
    }

    if (obj.type === 'WARDROBE') {
      const distW = playerPos.distanceTo(obj.position);
      if (distW <= 14.0) {
        const wp = projectPoint3D(obj.position.x, obj.position.y, 2.48);
        if (wp && !wp.occludedByWall) {
          ctx.save();
          ctx.font = '700 11px "Pretendard Variable", sans-serif';
          const label = `🚪 ${obj.name.replace(/ #\d+/, '')} [숨기 V]`;
          const tw = ctx.measureText(label).width;
          ctx.fillStyle = 'rgba(20, 14, 34, 0.9)';
          ctx.strokeStyle = '#B794F4';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.roundRect(wp.sx - tw * 0.5 - 8, wp.sy - 11, tw + 16, 22, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#E9D8FD';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, wp.sx, wp.sy);
          ctx.restore();
        }
      }
      continue;
    }

    if (obj.type === 'LANTERN_POST') {
      const lp = projectPoint3D(obj.position.x, obj.position.y, 1.92);
      if (lp && !lp.occludedByWall && lp.depthZ < 24) {
        ctx.save();
        const orbR = Math.max(8, Math.min(44, lp.scale * (0.34 + Math.sin(nowMs * 0.008 + obj.position.x) * 0.03)));
        const lg = ctx.createRadialGradient(lp.sx, lp.sy, 2, lp.sx, lp.sy, orbR * 2.2);
        lg.addColorStop(0, '#FFFFFF');
        lg.addColorStop(0.28, 'rgba(255, 240, 145, 0.92)');
        lg.addColorStop(0.65, 'rgba(246, 173, 85, 0.35)');
        lg.addColorStop(1, 'rgba(246, 173, 85, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(lp.sx, lp.sy, orbR * 2.2, 0, Math.PI * 2);
        ctx.fill();

        if (lp.depthZ <= 14) {
          ctx.font = '700 10.5px "Pretendard Variable", sans-serif';
          const label = '🏮 안전 등불 (괴물 도주)';
          const tw = ctx.measureText(label).width;
          ctx.fillStyle = 'rgba(22, 18, 10, 0.88)';
          ctx.strokeStyle = '#FAF089';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.roundRect(lp.sx - tw * 0.5 - 7, lp.sy - orbR - 18, tw + 14, 20, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#FEFCBF';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, lp.sx, lp.sy - orbR - 8);
        }
        ctx.restore();
      }
      continue;
    }

    if (obj.type === 'MINEABLE_RUBBLE') continue;

    const dist = playerPos.distanceTo(obj.position);
    if (dist > 12.0 && !obj.isDiscovered) continue;

    const baseWz = obj.elevationZ ?? 0.56;
    const hoverWz =
      obj.type === 'GROUND_SPIKE'
        ? 0.08
        : baseWz + Math.sin(nowMs * 0.004 + obj.position.x) * 0.06;
    const p = projectPoint3D(obj.position.x, obj.position.y, hoverWz);
    if (!p || p.occludedByWall) continue;

    spriteItems.push({
      obj,
      sx: p.sx,
      sy: p.sy,
      depthZ: p.depthZ,
      scale: p.scale,
      dist,
    });
  }

  spriteItems.sort((a, b) => b.depthZ - a.depthZ);
  for (const sp of spriteItems) {
    const isNearby = sp.dist <= sp.obj.interactionDistanceMeters + 0.45;
    const spriteScale = Math.max(0.42, Math.min(2.1, (sp.scale / 36) * 0.95));

    // 점프 기믹 3D 특화 렌더링
    if (sp.obj.type === 'GROUND_SPIKE') {
      ctx.save();
      const sSz = 16 * spriteScale;
      // 흑요석 바닥 좌대
      ctx.fillStyle = 'rgba(18, 16, 22, 0.9)';
      ctx.strokeStyle = isNearby ? '#FC8181' : '#742A2A';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(sp.sx, sp.sy, sSz * 1.5, sSz * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 날카로운 가시 3개 솟구침
      ctx.fillStyle = '#C53030';
      [-1, 0, 1].forEach((dir) => {
        const spikeH = sSz * (dir === 0 ? 1.6 : 1.2);
        const bx = sp.sx + dir * sSz * 0.7;
        ctx.beginPath();
        ctx.moveTo(bx - sSz * 0.35, sp.sy);
        ctx.lineTo(bx, sp.sy - spikeH);
        ctx.lineTo(bx + sSz * 0.35, sp.sy);
        ctx.closePath();
        ctx.fill();
      });

      if (isNearby) {
        ctx.font = '700 10.5px "Pretendard Variable", sans-serif';
        const label = '⚠️ 흑요석 가시 [Space 뛰어넘기]';
        const tw = ctx.measureText(label).width;
        ctx.fillStyle = 'rgba(18, 12, 12, 0.92)';
        ctx.strokeStyle = '#E53E3E';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(sp.sx - tw * 0.5 - 6, sp.sy - sSz * 1.8 - 18, tw + 12, 20, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FEB2B2';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, sp.sx, sp.sy - sSz * 1.8 - 8);
      }
      ctx.restore();
      continue;
    }

    if (sp.obj.type === 'AIRBORNE_CACHE') {
      ctx.save();
      const cSz = 18 * spriteScale;
      // 황금 후광 펄스
      const pulse = 1 + Math.sin(nowMs * 0.006) * 0.12;
      const glowGrad = ctx.createRadialGradient(sp.sx, sp.sy, 2, sp.sx, sp.sy, cSz * 2.2 * pulse);
      glowGrad.addColorStop(0, 'rgba(246, 224, 94, 0.45)');
      glowGrad.addColorStop(1, 'rgba(237, 137, 54, 0)');
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(sp.sx, sp.sy, cSz * 2.2 * pulse, 0, Math.PI * 2);
      ctx.fill();

      // 공중 보관함 본체
      ctx.fillStyle = '#B7791F';
      ctx.fillRect(sp.sx - cSz, sp.sy - cSz * 0.7, cSz * 2, cSz * 1.4);
      ctx.fillStyle = '#ECC94B';
      ctx.fillRect(sp.sx - cSz * 0.85, sp.sy - cSz * 0.55, cSz * 1.7, cSz * 1.1);
      ctx.strokeStyle = '#FFFFF0';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(sp.sx - cSz, sp.sy - cSz * 0.7, cSz * 2, cSz * 1.4);

      if (isNearby) {
        ctx.font = '700 11px "Pretendard Variable", sans-serif';
        const label = '✨ 공중 비전함 [Space 점프 도약 중 V/E]';
        const tw = ctx.measureText(label).width;
        ctx.fillStyle = 'rgba(24, 20, 14, 0.92)';
        ctx.strokeStyle = '#F6E05E';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(sp.sx - tw * 0.5 - 6, sp.sy - cSz - 22, tw + 12, 20, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FEFCBF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, sp.sx, sp.sy - cSz - 12);
      }
      ctx.restore();
      continue;
    }

    if (sp.obj.type === 'CEILING_RUNE') {
      ctx.save();
      const rSz = 16 * spriteScale;
      // 천장에서 내려오는 황금 체인 줄
      ctx.strokeStyle = 'rgba(200, 168, 107, 0.7)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(sp.sx, 0);
      ctx.lineTo(sp.sx, sp.sy);
      ctx.stroke();

      // 공명 룬 방울/풍경
      ctx.fillStyle = '#D69E2E';
      ctx.beginPath();
      ctx.arc(sp.sx, sp.sy, rSz, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FAF089';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      if (isNearby) {
        ctx.font = '700 11px "Pretendard Variable", sans-serif';
        const label = '🔔 천장 공명 풍경 [Space 점프 타격]';
        const tw = ctx.measureText(label).width;
        ctx.fillStyle = 'rgba(20, 18, 28, 0.92)';
        ctx.strokeStyle = '#90CDF4';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(sp.sx - tw * 0.5 - 6, sp.sy + rSz + 4, tw + 12, 20, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#EBF8FF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, sp.sx, sp.sy + rSz + 14);
      }
      ctx.restore();
      continue;
    }

    const categoryHint = (sp.obj.data as { category?: string } | undefined)?.category;
    const displayEmblemName =
      sp.obj.type === 'HISTORICAL_OBJECT'
        ? getMaskedHistoricalTitle(categoryHint)
        : sp.obj.name;
    drawMedallionEmblem(
      ctx,
      displayEmblemName,
      categoryHint,
      sp.sx,
      sp.sy,
      spriteScale,
      isNearby,
      sp.obj.hidingSpotName
    );
  }

  // 5-E. 블록 타격·파쇄 3D 파편 스파크 이펙트
  if (lastBlockEffect && nowMs - lastBlockEffect.id < 520) {
    const age = (nowMs - lastBlockEffect.id) / 520;
    const count = lastBlockEffect.broken ? 14 : 7;
    ctx.save();
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + lastBlockEffect.id * 0.01;
      const spd = (lastBlockEffect.broken ? 1.35 : 0.75) * (0.6 + (i % 3) * 0.25);
      const px = lastBlockEffect.x + Math.cos(ang) * spd * age;
      const py = lastBlockEffect.y + Math.sin(ang) * spd * age;
      const pz = Math.max(0.05, 0.58 + (1.4 * age - 3.2 * age * age));
      const p = projectPoint3D(px, py, pz);
      if (!p || p.occludedByWall) continue;

      const sz = Math.max(3, Math.min(11, p.scale * 0.06 * (1 - age * 0.5)));
      ctx.fillStyle =
        lastBlockEffect.variant === 'GOLD_ORE'
          ? '#F3DFA2'
          : lastBlockEffect.variant === 'OBSIDIAN_CRUST'
          ? '#B794F4'
          : lastBlockEffect.variant === 'JADE_VEIN'
          ? '#68D391'
          : lastBlockEffect.variant === 'IRON_MAGNETITE'
          ? '#90CDF4'
          : lastBlockEffect.variant === 'AMBER_FOSSIL'
          ? '#F6AD55'
          : lastBlockEffect.variant === 'CRYSTAL_BEACON'
          ? '#76E4F7'
          : lastBlockEffect.variant === 'BIRCH_TIMBER'
          ? '#EDE6D6'
          : lastBlockEffect.variant === 'ANCIENT_TIMBER' || lastBlockEffect.variant === 'WOOD_CRATE'
          ? '#DDA853'
          : lastBlockEffect.variant === 'SEALED_URN' || lastBlockEffect.variant === 'CRACKED_BRICK'
          ? '#E57368'
          : '#A0AEC0';
      ctx.fillRect(p.sx - sz * 0.5, p.sy - sz * 0.5, sz, sz);
    }
    ctx.restore();
  }

  // 5-F. 공기 중 금빛 먼지 입자 (3D 공간 부유)
  ctx.save();
  for (let i = 0; i < 18; i++) {
    const mx = playerPos.x + Math.sin(i * 4.1 + nowMs * 0.0003) * 4.5;
    const my = playerPos.y + Math.cos(i * 2.7 + nowMs * 0.00025) * 4.5;
    const mz = 0.5 + ((i * 0.37 + Math.sin(nowMs * 0.001 + i) * 0.25) % 2.2);
    const mp = projectPoint3D(mx, my, mz);
    if (mp && !mp.occludedByWall && mp.depthZ < 7.5) {
      const a = (1 - mp.depthZ / 7.5) * 0.32;
      ctx.fillStyle = `rgba(245, 222, 165, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mp.sx, mp.sy, Math.max(1, 3.2 - mp.depthZ * 0.3), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // 6. 질주·도약 속도선(Speed Lines), 등불 전방 광원 스크린 조명 및 탈진·버프 비네팅 오버레이
  // 5-F. 2인 협동 동료 탐험가 3D 복셀 아바타 & 위치 핑 비콘 렌더링
  if (remotePartner && !remotePartner.hidingWardrobeId) {
    const crouchDrop = remotePartner.isCrouching ? 0.42 : 0;
    const pJump = remotePartner.jumpOffsetZ || 0;
    const pFoot = projectPoint3D(remotePartner.x, remotePartner.y, 0.04 + pJump);
    const pHead = projectPoint3D(
      remotePartner.x,
      remotePartner.y,
      Math.max(0.95, 1.78 - crouchDrop) + pJump
    );
    const pMid = projectPoint3D(remotePartner.x, remotePartner.y, 0.92 - crouchDrop * 0.4 + pJump);
    if (pFoot && pHead && pMid && !pMid.occludedByWall && pMid.depthZ < 36) {
      ctx.save();
      const bodyH = Math.max(22, Math.min(height * 0.95, pFoot.sy - pHead.sy));
      const bodyW = bodyH * 0.42;
      const cx = pMid.sx;
      const topY = pHead.sy;
      const partnerTop = resolveTopColors(remotePartner.outfit.topId, remotePartner.gender);

      // 동료 하늘빛 협동 오라
      const pAura = ctx.createRadialGradient(cx, pMid.sy, bodyW * 0.1, cx, pMid.sy, bodyH * 0.56);
      pAura.addColorStop(0, 'rgba(99, 179, 237, 0.28)');
      pAura.addColorStop(1, 'rgba(99, 179, 237, 0)');
      ctx.fillStyle = pAura;
      ctx.beginPath();
      ctx.arc(cx, pMid.sy, bodyH * 0.56, 0, Math.PI * 2);
      ctx.fill();

      // 다리
      ctx.fillStyle = '#2B3448';
      ctx.fillRect(cx - bodyW * 0.34, topY + bodyH * 0.62, bodyW * 0.28, bodyH * 0.38);
      ctx.fillRect(cx + bodyW * 0.06, topY + bodyH * 0.62, bodyW * 0.28, bodyH * 0.38);

      // 상의(외투)
      ctx.fillStyle = partnerTop.main;
      ctx.strokeStyle = '#90CDF4';
      ctx.lineWidth = 1.5;
      ctx.fillRect(cx - bodyW * 0.42, topY + bodyH * 0.26, bodyW * 0.84, bodyH * 0.39);
      ctx.strokeRect(cx - bodyW * 0.42, topY + bodyH * 0.26, bodyW * 0.84, bodyH * 0.39);

      // 머리 & 얼굴
      const headSz = bodyW * 0.68;
      ctx.fillStyle = '#E6B89C';
      ctx.fillRect(cx - headSz * 0.5, topY, headSz, headSz * 0.88);
      ctx.fillStyle = remotePartner.gender === 'FEMALE' ? '#5C3324' : '#3B2F26';
      ctx.fillRect(cx - headSz * 0.52, topY - headSz * 0.08, headSz * 1.04, headSz * 0.3);

      // 등불 보유 시 따뜻한 광구 표시
      if (remotePartner.isHoldingLantern) {
        ctx.fillStyle = '#FAF089';
        ctx.beginPath();
        ctx.arc(cx + bodyW * 0.54, topY + bodyH * 0.42, Math.max(3, bodyW * 0.14), 0, Math.PI * 2);
        ctx.fill();
      }

      // 머리 위 2P 네임태그
      const distM = Math.round(Math.hypot(remotePartner.x - playerPos.x, remotePartner.y - playerPos.y));
      const tagText = `🤝 ${remotePartner.name} (${distM}m)`;
      ctx.font = 'bold 12px "Pretendard", sans-serif';
      const tw = ctx.measureText(tagText).width + 14;
      const tagY = topY - 22;
      ctx.fillStyle = 'rgba(12, 20, 34, 0.86)';
      ctx.strokeStyle = '#63B3ED';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(cx - tw / 2, tagY - 11, tw, 20, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#EBF8FF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tagText, cx, tagY - 1);
      ctx.restore();
    }
  }

  // 협동 위치 핑 3D 광선 기둥 (벽 너머에서도 동료 위치 파악 가능)
  for (const ping of coopPings) {
    const age = nowMs - ping.at;
    if (age < 0 || age > 7500) continue;
    const pBase = projectPoint3D(ping.x, ping.y, 0.1);
    const pTop = projectPoint3D(ping.x, ping.y, 3.2);
    if (pBase && pTop && pBase.depthZ < 90) {
      const alpha = Math.max(0.15, 1 - age / 7500);
      ctx.save();
      ctx.strokeStyle = `rgba(99, 179, 237, ${(alpha * 0.78).toFixed(2)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(pBase.sx, pBase.sy);
      ctx.lineTo(pTop.sx, pTop.sy);
      ctx.stroke();
      ctx.font = 'bold 11px "Pretendard", sans-serif';
      ctx.fillStyle = `rgba(235, 248, 255, ${alpha.toFixed(2)})`;
      ctx.textAlign = 'center';
      ctx.fillText(`📍 ${ping.senderName} (${Math.round(pBase.depthZ)}m)`, pTop.sx, pTop.sy - 8);
      ctx.restore();
    }
  }

  // 5-G. 지옥·멸망 난이도 3D 글리치 괴물 렌더링 (심도 버퍼로 벽 뒤 완벽 차폐!)
  if (monster) {
    const mpCenter = projectPoint3D(monster.x, monster.y, 1.18);
    const mpFoot = projectPoint3D(monster.x, monster.y, 0.05);
    const mpHead = projectPoint3D(monster.x, monster.y, 2.38);
    if (mpCenter && mpFoot && mpHead && !mpCenter.occludedByWall && mpCenter.depthZ < 30) {
      ctx.save();
      const bodyH = Math.max(26, Math.min(height * 1.15, mpFoot.sy - mpHead.sy));
      const bodyW = bodyH * 0.48;
      const cx = mpCenter.sx;
      const topY = mpHead.sy;
      const isFleeing = monster.state === 'FLEE';

      // 글리치 지터
      const tick = Math.floor(nowMs / 55);
      const jitterX = Math.sin(tick * 12.7) * (isFleeing ? 7 : 4.5);
      const rgbShift = Math.max(3, bodyW * 0.09);

      // 기괴한 글리치 오라
      const aura = ctx.createRadialGradient(cx, mpCenter.sy, bodyW * 0.1, cx, mpCenter.sy, bodyH * 0.72);
      aura.addColorStop(
        0,
        isFleeing ? 'rgba(0, 245, 255, 0.34)' : 'rgba(255, 0, 110, 0.36)'
      );
      aura.addColorStop(0.55, 'rgba(18, 0, 28, 0.25)');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, mpCenter.sy, bodyH * 0.72, 0, Math.PI * 2);
      ctx.fill();

      // 수평 글리치 슬라이스로 찢어지는 어두운 괴물 실루엣 (RGB 색수차 시안/마젠타 + 코어 흑체)
      const sliceCount = 14;
      const sliceH = bodyH / sliceCount;
      for (let s = 0; s < sliceCount; s++) {
        const ratio = s / sliceCount;
        // 머리(상단 22%) · 넓은 어깨(25~55%) · 가늘어지는 촉수 하체(55~100%)
        const profileW =
          ratio < 0.22
            ? bodyW * 0.56
            : ratio < 0.55
            ? bodyW * (0.98 + Math.sin(ratio * 10 + tick) * 0.14)
            : bodyW * (0.72 - (ratio - 0.55) * 0.85);
        const tear =
          ((tick * 31 + s * 17) % 7 === 0 ? Math.sin(tick * 3.1 + s) * bodyW * 0.36 : 0) +
          Math.sin(s * 2.3 + tick * 1.9) * 3.5;
        const sy = topY + s * sliceH;
        const sx = cx - profileW * 0.5 + jitterX + tear;

        // 시안 좌측 색수차 잔상
        ctx.fillStyle = 'rgba(0, 245, 255, 0.58)';
        ctx.fillRect(sx - rgbShift, sy, profileW, sliceH + 0.8);
        // 마젠타/적색 우측 색수차 잔상
        ctx.fillStyle = isFleeing ? 'rgba(120, 180, 255, 0.55)' : 'rgba(255, 0, 110, 0.62)';
        ctx.fillRect(sx + rgbShift, sy, profileW, sliceH + 0.8);
        // 심연 글리치 본체
        ctx.fillStyle = '#07040B';
        ctx.fillRect(sx, sy, profileW, sliceH + 0.8);

        // 간헐적 네온 스캔라인 깨짐 바
        if ((tick + s * 5) % 4 === 0) {
          ctx.fillStyle = (tick + s) % 2 === 0 ? '#00F5FF' : '#FF006E';
          ctx.fillRect(sx - 6, sy + sliceH * 0.35, profileW + 12, Math.max(1.5, sliceH * 0.22));
        }
      }

      // 뻗어 나온 찢어진 팔/발톱 조각
      for (const side of [-1, 1]) {
        const armY = topY + bodyH * 0.32 + Math.sin(nowMs * 0.015 + side) * 6;
        const armW = bodyW * 0.38;
        const armH = bodyH * 0.42;
        const ax = cx + side * (bodyW * 0.52) + jitterX - (side < 0 ? armW : 0);
        ctx.fillStyle = 'rgba(255, 0, 110, 0.42)';
        ctx.fillRect(ax + side * 3, armY, armW * 0.45, armH);
        ctx.fillStyle = '#09050E';
        ctx.fillRect(ax, armY, armW * 0.42, armH);
      }

      // 번뜩이는 다중 글리치 눈동자 (추격: 선혈빛 적색 / 도주: 불안정한 시안)
      const eyeY = topY + bodyH * 0.14;
      const eyeSz = Math.max(3, bodyW * 0.11);
      const eyeColor = isFleeing ? '#00F5FF' : '#FF2A4B';
      ctx.fillStyle = eyeColor;
      ctx.fillRect(cx - bodyW * 0.18 + jitterX, eyeY, eyeSz * 1.4, eyeSz * 0.85);
      ctx.fillRect(cx + bodyW * 0.06 + jitterX, eyeY - 1, eyeSz * 1.4, eyeSz * 0.85);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(cx - bodyW * 0.14 + jitterX, eyeY + 1, Math.max(2, eyeSz * 0.5), Math.max(2, eyeSz * 0.4));
      ctx.fillRect(cx + bodyW * 0.1 + jitterX, eyeY, Math.max(2, eyeSz * 0.5), Math.max(2, eyeSz * 0.4));
      if (tick % 3 !== 0) {
        ctx.fillStyle = '#FF006E';
        ctx.fillRect(cx - eyeSz * 0.4 + jitterX, eyeY + eyeSz * 1.6, eyeSz * 1.1, Math.max(2, eyeSz * 0.45));
      }

      // 주위를 튀는 무작위 글리치 픽셀 파편
      for (let g = 0; g < 8; g++) {
        const gx = cx + Math.sin(tick * 2.1 + g * 4.3) * bodyW * 0.95;
        const gy = topY + ((g * 0.13 + (tick % 5) * 0.04) % 1) * bodyH;
        const gw = Math.max(4, bodyW * (0.1 + (g % 3) * 0.08));
        const gh = Math.max(2, sliceH * 0.35);
        ctx.fillStyle = g % 3 === 0 ? '#00F5FF' : g % 3 === 1 ? '#FF006E' : '#FFFFFF';
        ctx.fillRect(gx, gy, gw, gh);
      }

      // 괴물 상단 지능 상태 글리치 텍스트
      if (mpCenter.depthZ < 22) {
        ctx.font = '700 11px Silkscreen, DungGeunMo, monospace';
        const tag = monster.thoughtLabel || (isFleeing ? '⚡ 등불 빛에 도주 중!' : '⚠ ERR_0xGLITCH · 추격 괴물');
        const tw = ctx.measureText(tag).width;
        ctx.fillStyle = 'rgba(10, 4, 14, 0.88)';
        ctx.strokeStyle = isFleeing ? '#00F5FF' : '#FF006E';
        ctx.lineWidth = 1.2;
        ctx.fillRect(cx - tw * 0.5 - 8, topY - 26, tw + 16, 20);
        ctx.strokeRect(cx - tw * 0.5 - 8, topY - 26, tw + 16, 20);
        ctx.fillStyle = isFleeing ? '#7CE8FF' : '#FF5C8A';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(tag, cx, topY - 16);
      }
      ctx.restore();
    }
  }

  // 5-F. 9번방·14번방 사이 복도 3D 축구 골대 & 왈순 공 렌더링
  if (roomLayout.soccerGoal) {
    const g = roomLayout.soccerGoal;
    const gCenterX = g.x + g.w * 0.5;
    const gCenterY = g.y + g.h * 0.5;
    const gDist = Math.hypot(playerPos.x - gCenterX, playerPos.y - gCenterY);
    if (gDist < 42) {
      ctx.save();
      const postH = 2.45;
      const drawSeg3D = (
        ax: number,
        ay: number,
        az: number,
        bx: number,
        by: number,
        bz: number,
        strokeStyle: string,
        lineWidth: number
      ) => {
        const p1 = projectPoint3D(ax, ay, az);
        const p2 = projectPoint3D(bx, by, bz);
        if (!p1 || !p2) return;
        if (p1.occludedByWall && p2.occludedByWall) return;
        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = lineWidth;
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
        ctx.stroke();
      };

      // 잔디 바닥 경계선 (페널티 박스)
      drawSeg3D(g.pitchX, g.pitchY, 0.02, g.pitchX + g.pitchW, g.pitchY, 0.02, 'rgba(104, 211, 145, 0.72)', 2.4);
      drawSeg3D(g.pitchX, g.pitchY + g.pitchH, 0.02, g.pitchX + g.pitchW, g.pitchY + g.pitchH, 0.02, 'rgba(104, 211, 145, 0.72)', 2.4);
      drawSeg3D(g.x, g.y, 0.03, g.x, g.y + g.h, 0.03, 'rgba(255, 255, 255, 0.9)', 3);

      // 그물망 격자 (뒷면 + 양측면)
      const netColor = 'rgba(226, 232, 240, 0.45)';
      for (let i = 1; i <= 5; i++) {
        const ny = g.y + (g.h * i) / 6;
        drawSeg3D(g.x + g.w, ny, 0, g.x + g.w, ny, postH, netColor, 1.1);
        drawSeg3D(g.x, ny, postH, g.x + g.w, ny, postH, netColor, 1.0);
      }
      for (let j = 1; j <= 3; j++) {
        const nz = (postH * j) / 4;
        drawSeg3D(g.x + g.w, g.y, nz, g.x + g.w, g.y + g.h, nz, netColor, 1.1);
        drawSeg3D(g.x, g.y, nz, g.x + g.w, g.y, nz, netColor, 1.0);
        drawSeg3D(g.x, g.y + g.h, nz, g.x + g.w, g.y + g.h, nz, netColor, 1.0);
      }

      // 굵은 흰색 골포스트 & 크로스바 & 지지대 프레임
      const postW = Math.max(3, Math.min(9, 60 / Math.max(4, gDist)));
      drawSeg3D(g.x, g.y, 0, g.x, g.y, postH, '#FFFFFF', postW);
      drawSeg3D(g.x, g.y + g.h, 0, g.x, g.y + g.h, postH, '#FFFFFF', postW);
      drawSeg3D(g.x, g.y, postH, g.x, g.y + g.h, postH, '#FFFFFF', postW);
      drawSeg3D(g.x, g.y, postH, g.x + g.w, g.y, postH, '#E2E8F0', postW * 0.65);
      drawSeg3D(g.x, g.y + g.h, postH, g.x + g.w, g.y + g.h, postH, '#E2E8F0', postW * 0.65);
      drawSeg3D(g.x + g.w, g.y, 0, g.x + g.w, g.y, postH, '#CBD5E0', postW * 0.65);
      drawSeg3D(g.x + g.w, g.y + g.h, 0, g.x + g.w, g.y + g.h, postH, '#CBD5E0', postW * 0.65);
      drawSeg3D(g.x + g.w, g.y, postH, g.x + g.w, g.y + g.h, postH, '#CBD5E0', postW * 0.65);

      // 골대 상단 현판
      const signP = projectPoint3D(g.x + 0.4, gCenterY, postH + 0.5);
      if (signP && !signP.occludedByWall && signP.depthZ < 28) {
        const label = '⚽ 왈순 골대 (골 시 폭죽!)';
        ctx.font = '700 12px DungGeunMo, sans-serif';
        const tw = ctx.measureText(label).width;
        ctx.fillStyle = 'rgba(10, 26, 20, 0.9)';
        ctx.strokeStyle = '#68D391';
        ctx.lineWidth = 1.4;
        ctx.fillRect(signP.sx - tw * 0.5 - 8, signP.sy - 11, tw + 16, 22);
        ctx.strokeRect(signP.sx - tw * 0.5 - 8, signP.sy - 11, tw + 16, 22);
        ctx.fillStyle = '#FAF089';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, signP.sx, signP.sy);
      }
      ctx.restore();
    }
  }

  if (walsunBall && walsunBall.isOnMap) {
    const bp = projectPoint3D(walsunBall.x, walsunBall.y, 0.34 + walsunBall.z);
    const bs = projectPoint3D(walsunBall.x, walsunBall.y, 0.02);
    if (bp && !bp.occludedByWall && bp.depthZ < 32) {
      ctx.save();
      const radiusPx = Math.max(8, Math.min(82, 0.36 * bp.scale));

      // 바닥 타원 그림자
      if (bs) {
        const shadowScale = Math.max(0.35, 1 - walsunBall.z * 0.22);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
        ctx.beginPath();
        ctx.ellipse(bs.sx, bs.sy, radiusPx * shadowScale, radiusPx * 0.34 * shadowScale, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 왈순 공 본체 (스핀 회전)
      ctx.save();
      ctx.translate(bp.sx, bp.sy);
      ctx.rotate(walsunBall.spinAngle);
      ctx.beginPath();
      ctx.arc(0, 0, radiusPx, 0, Math.PI * 2);
      ctx.closePath();
      ctx.fillStyle = '#FFF9F0';
      ctx.fill();
      ctx.clip();

      if (walsunImage && walsunImage.complete && walsunImage.naturalWidth > 0) {
        ctx.drawImage(walsunImage, -radiusPx, -radiusPx, radiusPx * 2, radiusPx * 2);
      } else {
        ctx.fillStyle = '#E53E3E';
        ctx.beginPath();
        ctx.arc(0, 0, radiusPx * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 외곽 입체 테두리
      ctx.strokeStyle = '#F6E05E';
      ctx.lineWidth = Math.max(1.4, radiusPx * 0.08);
      ctx.beginPath();
      ctx.arc(bp.sx, bp.sy, radiusPx, 0, Math.PI * 2);
      ctx.stroke();

      // 근접 이름표 & 차기 안내
      const bDist = Math.hypot(walsunBall.x - playerPos.x, walsunBall.y - playerPos.y);
      if (bDist < 12) {
        const bTag = bDist <= 2.85 ? '⚽ 왈순 · [Z] 강하게 차기!' : '⚽ 왈순';
        ctx.font = '700 11px DungGeunMo, sans-serif';
        const tw = ctx.measureText(bTag).width;
        ctx.fillStyle = 'rgba(16, 12, 24, 0.88)';
        ctx.strokeStyle = bDist <= 2.85 ? '#F6E05E' : '#FC8181';
        ctx.lineWidth = 1.2;
        ctx.fillRect(bp.sx - tw * 0.5 - 7, bp.sy - radiusPx - 24, tw + 14, 18);
        ctx.strokeRect(bp.sx - tw * 0.5 - 7, bp.sy - radiusPx - 24, tw + 14, 18);
        ctx.fillStyle = '#FFF3C4';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(bTag, bp.sx, bp.sy - radiusPx - 15);
      }
      ctx.restore();
    }
  }

  // 6. 질주·도약 속도선(Speed Lines), 괴물 근접 글리치 공포 노이즈, 피격 플래시 및 비네팅 오버레이
  ctx.save();
  if (lanternLift > 0.02) {
    // 등불을 높이 들었을 때 화면 전방 전체를 따뜻하고 환하게 감싸는 스크린 광원 부스트!
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const beamCx = width * (0.44 + rig.swayX * 0.002);
    const beamCy = height * (0.54 + rig.swayY * 0.002);
    const beamR = Math.hypot(width, height) * (0.68 + lanternLift * 0.22);
    const beamGrad = ctx.createRadialGradient(beamCx, beamCy, 18, beamCx, beamCy, beamR);
    const beamPower = lanternLift * (1 + tierBrightnessBonus * 0.55);
    if (lanternTier === 3) {
      beamGrad.addColorStop(0, `rgba(255, 248, 200, ${(0.24 * beamPower).toFixed(3)})`);
      beamGrad.addColorStop(0.45, `rgba(246, 206, 108, ${(0.14 * beamPower).toFixed(3)})`);
      beamGrad.addColorStop(1, `rgba(180, 130, 48, ${(0.04 * beamPower).toFixed(3)})`);
    } else if (lanternTier === 2) {
      beamGrad.addColorStop(0, `rgba(198, 252, 224, ${(0.22 * beamPower).toFixed(3)})`);
      beamGrad.addColorStop(0.45, `rgba(104, 214, 158, ${(0.12 * beamPower).toFixed(3)})`);
      beamGrad.addColorStop(1, `rgba(48, 128, 92, ${(0.04 * beamPower).toFixed(3)})`);
    } else {
      beamGrad.addColorStop(0, `rgba(255, 232, 168, ${(0.21 * beamPower).toFixed(3)})`);
      beamGrad.addColorStop(0.45, `rgba(235, 182, 92, ${(0.11 * beamPower).toFixed(3)})`);
      beamGrad.addColorStop(1, `rgba(155, 108, 42, ${(0.03 * beamPower).toFixed(3)})`);
    }
    ctx.fillStyle = beamGrad;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  const vigGrad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.5,
    Math.min(width, height) * (0.28 + lanternLift * 0.16 + (isBrightMap ? 0.22 : 0)),
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * (0.72 + lanternLift * 0.16 + (isBrightMap ? 0.25 : 0))
  );
  vigGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
  if (isBrightMap) {
    vigGrad.addColorStop(0.85, 'rgba(255, 244, 212, 0.04)');
    vigGrad.addColorStop(1, 'rgba(18, 16, 12, 0.18)');
  } else if (isExhausted) {
    const pulseRed = 0.24 + 0.12 * Math.sin(nowMs * 0.008);
    vigGrad.addColorStop(0.75, `rgba(48, 12, 14, ${(pulseRed * 0.6).toFixed(2)})`);
    vigGrad.addColorStop(1, `rgba(20, 4, 6, ${(0.72 + pulseRed * 0.2).toFixed(2)})`);
  } else if (isNearSafeLantern && monster) {
    vigGrad.addColorStop(0.82, 'rgba(246, 210, 96, 0.12)');
    vigGrad.addColorStop(1, 'rgba(42, 30, 10, 0.35)');
  } else if (nowMs < staminaBuffUntil) {
    vigGrad.addColorStop(0.82, `rgba(18, 48, 42, ${(0.14 * (1 - lanternLift * 0.55)).toFixed(2)})`);
    vigGrad.addColorStop(1, `rgba(6, 10, 14, ${(0.64 * (1 - lanternLift * 0.62)).toFixed(2)})`);
  } else {
    vigGrad.addColorStop(0.8, `rgba(6, 6, 10, ${(0.32 * (1 - lanternLift * 0.65)).toFixed(2)})`);
    vigGrad.addColorStop(1, `rgba(3, 3, 6, ${(0.68 * (1 - lanternLift * 0.62)).toFixed(2)})`);
  }
  ctx.fillStyle = vigGrad;
  ctx.fillRect(0, 0, width, height);

  // 글리치 괴물 근접 시 화면 가장자리 정전기 글리치 공포 효과
  if (monster && monster.state !== 'FLEE' && hidingWardrobeId === null) {
    const mDist = Math.hypot(monster.x - playerPos.x, monster.y - playerPos.y);
    if (mDist < 16) {
      const fear = Math.max(0, Math.min(1, 1 - mDist / 16));
      const gTick = Math.floor(nowMs / 65);
      const barCount = Math.ceil(fear * 9);
      for (let i = 0; i < barCount; i++) {
        const gy = ((gTick * 73 + i * 197) % Math.max(10, Math.floor(height)));
        const gh = 2 + ((gTick + i) % 4);
        ctx.fillStyle =
          i % 2 === 0
            ? `rgba(255, 0, 110, ${(fear * 0.26).toFixed(2)})`
            : `rgba(0, 245, 255, ${(fear * 0.2).toFixed(2)})`;
        ctx.fillRect(0, gy, width, gh);
      }
      ctx.strokeStyle = `rgba(255, 26, 78, ${(fear * 0.42).toFixed(2)})`;
      ctx.lineWidth = Math.max(4, fear * 18);
      ctx.strokeRect(0, 0, width, height);
    }
  }

  // 괴물 피격 직후 강렬한 적색 글리치 충격 플래시
  const dmgAge = nowMs - lastDamagedAt;
  if (lastDamagedAt > 0 && dmgAge >= 0 && dmgAge < 520) {
    const alpha = (1 - dmgAge / 520) * 0.55;
    ctx.fillStyle = `rgba(220, 20, 60, ${alpha.toFixed(2)})`;
    ctx.fillRect(0, 0, width, height);
  }

  if (motionState === 'SPRINT' || motionState === 'DASH') {
    const lineCount = motionState === 'DASH' ? 22 : 12;
    const alphaBase = motionState === 'DASH' ? 0.26 : 0.11;
    ctx.strokeStyle = `rgba(243, 223, 162, ${alphaBase})`;
    ctx.lineWidth = motionState === 'DASH' ? 2 : 1.2;
    const cx = width * 0.5;
    const cy = height * 0.5;
    const outerR = Math.hypot(width, height) * 0.52;
    for (let i = 0; i < lineCount; i++) {
      const a = (i / lineCount) * Math.PI * 2 + ((nowMs * 0.003) % 0.5);
      const innerR = outerR * (0.64 + ((i * 17 + Math.floor(nowMs * 0.03)) % 18) * 0.012);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * innerR, cy + Math.sin(a) * innerR);
      ctx.lineTo(cx + Math.cos(a) * outerR, cy + Math.sin(a) * outerR);
      ctx.stroke();
    }
  }
  ctx.restore();

  // 7. 1인칭 정중앙 크로스헤어 조준점 (상호작용 가능 시 다이아몬드 확장)
  {
    const cx = width * 0.5;
    const cy = height * 0.5;
    const hasTarget = Boolean(nearbyInteractive);
    ctx.save();
    if (hasTarget) {
      const r = 8 + Math.sin(nowMs * 0.008) * 1.5;
      ctx.strokeStyle = '#F3DFA2';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r, cy);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - r, cy);
      ctx.closePath();
      ctx.stroke();

      ctx.fillStyle = '#FFF3C4';
      ctx.beginPath();
      ctx.arc(cx, cy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(244, 240, 232, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx - 6, cy);
      ctx.lineTo(cx - 2.5, cy);
      ctx.moveTo(cx + 2.5, cy);
      ctx.lineTo(cx + 6, cy);
      ctx.moveTo(cx, cy - 6);
      ctx.lineTo(cx, cy - 2.5);
      ctx.moveTo(cx, cy + 2.5);
      ctx.lineTo(cx, cy + 6);
      ctx.stroke();
    }

    // 상단 시점 조작 안내 미니 칩
    const hintText = isPointerLocked
      ? '1인칭 마우스 시점 활성 · 좌클릭 조사/채굴 · [ESC] 커서 표시 · [F] 2.5D 전환'
      : '1인칭 모드 · 화면 클릭 시 마우스 시점 고정 (또는 드래그 회전) · [F] 2.5D 전환';
    ctx.font = '500 10.5px "Pretendard Variable", sans-serif';
    const hw = ctx.measureText(hintText).width;
    const hx = width * 0.5 - hw * 0.5 - 12;
    const hy = 20;
    ctx.fillStyle = 'rgba(10, 10, 15, 0.78)';
    ctx.strokeStyle = isPointerLocked ? 'rgba(127, 216, 162, 0.42)' : 'rgba(185, 154, 94, 0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(hx, hy, hw + 24, 22, 11);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isPointerLocked ? '#A7F3C6' : '#C8C0B0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(hintText, width * 0.5, hy + 11);
    ctx.restore();
  }

  // 8. 1인칭 양손 뷰모델 & 모션 렌더링 (옷장 숨기 중에는 양손 숨김 + 문틈 슬릿 시점 오버레이!)
  if (hidingWardrobeId === null) {
    drawFirstPersonHands(ctx, {
      width,
      height,
      nowMs,
      motionState,
      isCrouching,
      isExhausted,
      staminaRatio: stamina / Math.max(1, maxStamina),
      jumpOffsetZ,
      landingDip,
      characterGender,
      outfit: resolveCharacterOutfit(characterOutfit),
      pickaxeTier,
      lanternTier,
      dominantHand,
      swingAgeMs,
      interactAgeMs: nowMs - lastInteractAnimAt,
      interactKind: lastInteractKind,
      rig,
    });
  } else {
    // 옷장 내부 은신 시점: 양옆 묵직한 고목 문짝 + 중앙 루버 슬릿 문틈으로 바깥을 엿보는 연출
    ctx.save();
    const slitW = Math.max(110, width * 0.22);
    const leftPanelW = (width - slitW) * 0.5;
    ctx.fillStyle = '#120A07';
    ctx.fillRect(0, 0, leftPanelW, height);
    ctx.fillRect(width - leftPanelW, 0, leftPanelW, height);

    // 고목 세로 결 & 황동 테두리
    ctx.strokeStyle = '#3B2316';
    ctx.lineWidth = 4;
    ctx.strokeRect(leftPanelW - 3, 0, 3, height);
    ctx.strokeRect(width - leftPanelW, 0, 3, height);

    // 중앙 문틈 루버 가로 살대 (반투명하게 밖이 보이도록)
    ctx.fillStyle = 'rgba(18, 10, 7, 0.72)';
    const slatStep = 44;
    for (let y = 0; y < height; y += slatStep) {
      ctx.fillRect(leftPanelW, y, slitW, 13);
    }

    // 옷장 내부 암막 가장자리
    ctx.fillStyle = 'rgba(6, 4, 8, 0.34)';
    ctx.fillRect(leftPanelW, 0, slitW, height);
    ctx.restore();
  }
}

function drawFirstPersonHands(
  ctx: CanvasRenderingContext2D,
  opts: {
    width: number;
    height: number;
    nowMs: number;
    motionState: PlayerMotionState;
    isCrouching: boolean;
    isExhausted: boolean;
    staminaRatio: number;
    jumpOffsetZ: number;
    landingDip: number;
    characterGender: CharacterGender;
    outfit: CharacterOutfit;
    pickaxeTier: 1 | 2 | 3;
    lanternTier: 1 | 2 | 3;
    dominantHand: 'RIGHT' | 'LEFT';
    swingAgeMs: number;
    interactAgeMs: number;
    interactKind: InteractMotionKind;
    rig: FirstPersonMotionRig;
  }
) {
  const {
    width,
    height,
    nowMs,
    motionState,
    isCrouching,
    isExhausted,
    jumpOffsetZ,
    landingDip,
    characterGender,
    outfit,
    pickaxeTier,
    lanternTier,
    dominantHand,
    swingAgeMs,
    interactAgeMs,
    interactKind,
    rig,
  } = opts;

  const scale = Math.max(0.76, Math.min(1.18, Math.min(width / 1280, height / 760)));
  const topPalette = resolveTopColors(outfit.topId, characterGender);
  const sleeveMain = outfit.topId === 'AMHAENG_VEST' ? '#DCE3EC' : topPalette.main;
  const sleeveEdge = outfit.topId === 'AMHAENG_VEST' ? '#94A3B8' : topPalette.highlight;
  const cuffAccent = outfit.topId === 'AMHAENG_VEST' ? '#E53E3E' : topPalette.cuff;

  // 장착 머리·악세사리 1인칭 시야 가장자리 연출 (갓 양태 / 레드스톤 고글 / 인챈트 성광)
  if (outfit.headId === 'GAT') {
    ctx.save();
    ctx.fillStyle = 'rgba(8, 8, 12, 0.42)';
    ctx.fillRect(0, 0, width, 10);
    ctx.strokeStyle = 'rgba(200, 168, 107, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.lineTo(width, 10);
    ctx.stroke();
    ctx.restore();
  }
  if (outfit.accessoryId === 'REDSTONE_GOGGLES') {
    ctx.save();
    ctx.strokeStyle = 'rgba(229, 62, 62, 0.28)';
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, 34, 18);
    ctx.strokeStyle = 'rgba(72, 187, 120, 0.28)';
    ctx.strokeRect(width - 44, 10, 34, 18);
    ctx.restore();
  }
  if (outfit.accessoryId === 'ENCHANTED_SCROLL') {
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const rx = width * (0.12 + ((i * 0.16 + nowMs * 0.00004) % 0.76));
      const ry = height * (0.68 + Math.sin(nowMs * 0.002 + i * 1.7) * 0.12);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(183, 148, 244, 0.55)' : 'rgba(246, 224, 94, 0.55)';
      ctx.fillRect(Math.round(rx), Math.round(ry), 4, 4);
    }
    ctx.restore();
  }

  const isMoving =
    motionState === 'WALK' || motionState === 'SPRINT' || motionState === 'DASH';
  const sprintFactor = motionState === 'SPRINT' ? 1.65 : motionState === 'DASH' ? 2.1 : 1.0;

  const stepSin = Math.sin(rig.walkPhase);
  const stepCos = Math.cos(rig.walkPhase * 2);

  const jumpHandOffset = -jumpOffsetZ * 38 + landingDip * 24;
  const crouchHandOffset = isCrouching ? 18 : 0;
  const exhaustTremor = isExhausted ? Math.sin(nowMs * 0.025) * 2.5 : 0;
  const exhaustDrop = isExhausted ? 18 + Math.sin(nowMs * 0.007) * 7 : 0;
  const isLeftHanded = dominantHand === 'LEFT';
  const handSwayX = isLeftHanded ? -rig.swayX : rig.swayX;

  // 왼손잡이 모드일 때는 양손 뷰모델 전체를 수평 반전 (왼손 곡괭이/상호작용, 오른손 등불)
  if (isLeftHanded) {
    ctx.save();
    ctx.translate(width, 0);
    ctx.scale(-1, 1);
  }

  // ──────────────────────────────────────────────────────────────
  // [보조손: 오른손잡이=왼손 / 왼손잡이=오른손] 황실 황동 등불 (Brass Lantern + 흔들리는 불꽃 + 소매)
  // ──────────────────────────────────────────────────────────────
  ctx.save();
  const lanternLift = Math.max(0, Math.min(1, rig.lanternRaiseLerp ?? 0));
  const leftBaseX =
    width * (0.16 + lanternLift * 0.075) +
    handSwayX * 0.85 +
    (isMoving ? stepSin * 14 * sprintFactor : 0);
  const leftBaseY =
    height * (0.83 - lanternLift * 0.14) +
    rig.swayY * 0.75 +
    (isMoving ? Math.abs(stepCos) * 11 * sprintFactor : Math.sin(nowMs * 0.0024) * 4) +
    jumpHandOffset +
    crouchHandOffset +
    exhaustDrop +
    exhaustTremor;

  ctx.translate(leftBaseX, leftBaseY);
  const lanternScale = scale * (1 + lanternLift * 0.16);
  ctx.scale(lanternScale, lanternScale);
  const lanternTilt =
    (isMoving ? stepSin * 0.07 * sprintFactor : Math.sin(nowMs * 0.002) * 0.02) +
    handSwayX * 0.004 +
    (motionState === 'SPRINT' ? 0.08 : 0) -
    lanternLift * 0.06;
  ctx.rotate(lanternTilt);

  // 등불 주변 따뜻한 1인칭 화면 조명 후광 (등불 강화 등급 + [2] 등불 들기 상태 반영)
  const haloRadius =
    (lanternTier === 3 ? 250 : lanternTier === 2 ? 230 : 210) * (1 + lanternLift * 0.85);
  const halo = ctx.createRadialGradient(18, -86, 6, 18, -86, haloRadius);
  if (lanternTier === 3) {
    halo.addColorStop(0, `rgba(255, 250, 208, ${(0.46 + lanternLift * 0.34).toFixed(2)})`);
    halo.addColorStop(0.45, `rgba(246, 198, 82, ${(0.16 + lanternLift * 0.22).toFixed(2)})`);
  } else if (lanternTier === 2) {
    halo.addColorStop(0, `rgba(182, 248, 214, ${(0.38 + lanternLift * 0.32).toFixed(2)})`);
    halo.addColorStop(0.45, `rgba(72, 187, 120, ${(0.14 + lanternLift * 0.2).toFixed(2)})`);
  } else {
    halo.addColorStop(0, `rgba(255, 236, 172, ${(0.34 + lanternLift * 0.34).toFixed(2)})`);
    halo.addColorStop(0.45, `rgba(235, 182, 92, ${(0.11 + lanternLift * 0.2).toFixed(2)})`);
  }
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(18, -86, haloRadius, 0, Math.PI * 2);
  ctx.fill();

  // 왼팔 탐험 외투 소매
  ctx.fillStyle = sleeveMain;
  ctx.strokeStyle = sleeveEdge;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-115, 145);
  ctx.lineTo(-26, -12);
  ctx.lineTo(28, 12);
  ctx.lineTo(-42, 165);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 소매 끝 커프스·갑옷 토시 장식줄 (선택 상의 테마 반영)
  ctx.strokeStyle = cuffAccent;
  ctx.lineWidth = outfit.topId === 'GONRYONGPO' || outfit.topId === 'DIAMOND_CHESTPLATE' ? 4 : 2.4;
  ctx.beginPath();
  ctx.moveTo(-22, -3);
  ctx.lineTo(22, 18);
  ctx.stroke();

  // 가죽 장갑 왼손 손등 & 손가락
  ctx.fillStyle = '#3A281C';
  ctx.strokeStyle = '#6E4E36';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-16, -34, 46, 36, 10);
  ctx.fill();
  ctx.stroke();

  // 황동 등불 손잡이 고리 (Bail Ring)
  ctx.strokeStyle = '#D8B56C';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(16, -38, 16, Math.PI * 0.85, Math.PI * 0.15, false);
  ctx.stroke();

  // 등불 본체 (진자 스윙 미세 진동 추가)
  ctx.save();
  ctx.translate(18, -42);
  ctx.rotate(stepSin * 0.055 * sprintFactor - handSwayX * 0.005);

  // 상단 황동 갓(Cap)
  ctx.fillStyle = '#8F6F38';
  ctx.strokeStyle = '#E8C582';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-16, -68);
  ctx.lineTo(0, -84);
  ctx.lineTo(16, -68);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 유리 화구 챔버
  const glassGrad = ctx.createLinearGradient(-22, -68, 22, -16);
  glassGrad.addColorStop(0, `rgba(255, 242, 188, ${(0.35 + lanternLift * 0.32).toFixed(2)})`);
  glassGrad.addColorStop(1, `rgba(205, 145, 58, ${(0.22 + lanternLift * 0.24).toFixed(2)})`);
  ctx.fillStyle = glassGrad;
  ctx.strokeStyle = '#C8A86B';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-21, -68, 42, 52, 5);
  ctx.fill();
  ctx.stroke();

  // 살아 움직이는 등불 심지 불꽃 (강화 단계 + [2] 등불 들기 부스트 반영)
  const flameH =
    (lanternTier === 3 ? 28 : lanternTier === 2 ? 25 : 22) +
    lanternLift * 10 +
    Math.sin(nowMs * 0.022) * 3.5;
  const flameLean = stepSin * 3.2;
  const flameGrad = ctx.createRadialGradient(0, -34, 2, 0, -40, 22 + lanternLift * 10);
  flameGrad.addColorStop(0, '#FFFFFF');
  flameGrad.addColorStop(
    0.45,
    lanternTier === 3 ? '#FFF089' : lanternTier === 2 ? '#9AE6B4' : '#FFE082'
  );
  flameGrad.addColorStop(
    1,
    lanternTier === 3
      ? 'rgba(246, 173, 85, 0)'
      : lanternTier === 2
      ? 'rgba(56, 161, 105, 0)'
      : 'rgba(235, 125, 35, 0)'
  );
  ctx.fillStyle = flameGrad;
  ctx.beginPath();
  ctx.moveTo(-9, -24);
  ctx.quadraticCurveTo(-11, -38, flameLean, -24 - flameH);
  ctx.quadraticCurveTo(11, -38, 9, -24);
  ctx.closePath();
  ctx.fill();

  // 보호용 수직 황동 창살
  ctx.strokeStyle = '#B99A5E';
  ctx.lineWidth = 1.5;
  for (const gx of [-11, 0, 11]) {
    ctx.beginPath();
    ctx.moveTo(gx, -68);
    ctx.lineTo(gx, -16);
    ctx.stroke();
  }

  // 하단 기름통 좌대
  ctx.fillStyle = '#6E5326';
  ctx.strokeStyle = '#E8C582';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-24, -18, 48, 14, 4);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
  ctx.restore();

  // ──────────────────────────────────────────────────────────────
  // [오른손] 수색·습득 손 뻗기 모션 OR 황실 탐험 곡괭이 타격·질주 모션
  // ──────────────────────────────────────────────────────────────
  ctx.save();

  const isInteracting = interactAgeMs >= 0 && interactAgeMs < 420 && interactKind !== null;
  const isSwinging = swingAgeMs >= 0 && swingAgeMs < 340;

  if (isInteracting && !isSwinging) {
    // 수색·유물 습득·자물쇠 해제 시 정면으로 뻗는 오른손 모션
    const t = interactAgeMs / 420;
    const reachCurve = Math.sin(t * Math.PI); // 0 -> 1 -> 0
    const rx = width * 0.76 - reachCurve * (width * 0.19) + handSwayX * 0.5;
    const ry = height * 0.88 - reachCurve * (height * 0.24) + rig.swayY * 0.5;
    const rot = -0.35 - reachCurve * 0.28 + (interactKind === 'UNLOCK' ? Math.sin(t * Math.PI * 3) * 0.18 : 0);

    ctx.translate(rx, ry);
    ctx.scale(scale, scale);
    ctx.rotate(rot);

    // 소매
    ctx.fillStyle = sleeveMain;
    ctx.strokeStyle = sleeveEdge;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(95, 165);
    ctx.lineTo(24, 6);
    ctx.lineTo(-28, 26);
    ctx.lineTo(30, 180);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 가죽 장갑 손바닥 & 뻗은 손가락
    ctx.fillStyle = '#3E2B1E';
    ctx.strokeStyle = '#7D583C';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-26, -36, 52, 46, 12);
    ctx.fill();
    ctx.stroke();

    for (let f = 0; f < 4; f++) {
      const fx = -20 + f * 12;
      const curl = interactKind === 'PICKUP' && t > 0.45 ? 10 : 0;
      ctx.beginPath();
      ctx.roundRect(fx, -60 + curl, 9.5, 28 - curl * 0.5, 4);
      ctx.fill();
      ctx.stroke();
    }

    // 습득/수색 금빛 교감 이펙트
    const aura = ctx.createRadialGradient(0, -52, 2, 0, -52, 36 * reachCurve + 4);
    aura.addColorStop(0, 'rgba(243, 223, 162, 0.65)');
    aura.addColorStop(1, 'rgba(243, 223, 162, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -52, 36 * reachCurve + 4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // 기본 대기 / 보행 / 질주 팔 스윙 / 곡괭이 채굴 타격 모션
    let swingX = 0;
    let swingY = 0;
    let swingRot = 0;

    if (isSwinging) {
      const p = swingAgeMs / 340;
      if (p < 0.26) {
        // 1단계: 백스윙 들어올리기
        const k = p / 0.26;
        swingX = k * 28;
        swingY = -k * 42;
        swingRot = k * 0.48;
      } else if (p < 0.58) {
        // 2단계: 정면 사선 강타!
        const k = (p - 0.26) / 0.32;
        swingX = 28 - k * 145;
        swingY = -42 + k * 96;
        swingRot = 0.48 - k * 1.42;

        // 검광/타격 궤적 아크 (단조 등급별 궤적 색상)
        ctx.save();
        const slashRgb =
          pickaxeTier === 3
            ? '118, 228, 247'
            : pickaxeTier === 2
            ? '104, 211, 145'
            : '243, 223, 162';
        ctx.strokeStyle = `rgba(${slashRgb}, ${(0.62 * (1 - k)).toFixed(2)})`;
        ctx.lineWidth = pickaxeTier === 3 ? 8 : pickaxeTier === 2 ? 7 : 6;
        ctx.beginPath();
        ctx.arc(width * 0.62, height * 0.66, 130 * scale, -Math.PI * 0.78, -Math.PI * 0.25);
        ctx.stroke();
        ctx.restore();
      } else {
        // 3단계: 타격 반동 복귀
        const k = (p - 0.58) / 0.42;
        const ease = 1 - k;
        swingX = -117 * ease;
        swingY = 54 * ease;
        swingRot = -0.94 * ease;
      }
    }

    const rightWalkX = isMoving ? -stepSin * 15 * sprintFactor : 0;
    const rightWalkY = isMoving
      ? Math.abs(Math.sin(rig.walkPhase + Math.PI * 0.5)) * 13 * sprintFactor
      : Math.sin(nowMs * 0.0024 + 1.2) * 3.5;

    const rightBaseX = width * 0.83 + handSwayX + rightWalkX + swingX * scale;
    const rightBaseY =
      height * 0.86 +
      rig.swayY +
      rightWalkY +
      swingY * scale +
      jumpHandOffset +
      crouchHandOffset +
      exhaustDrop -
      exhaustTremor;

    ctx.translate(rightBaseX, rightBaseY);
    ctx.scale(scale, scale);

    const basePoseRot =
      motionState === 'SPRINT'
        ? -0.42 + stepSin * 0.14
        : motionState === 'DASH'
        ? -0.62
        : -0.22 - stepSin * 0.05;
    ctx.rotate(basePoseRot + swingRot);

    // 곡괭이 참나무 자루 (Shaft)
    const shaftGrad = ctx.createLinearGradient(-16, -155, 8, 45);
    shaftGrad.addColorStop(0, '#8C5E38');
    shaftGrad.addColorStop(0.5, '#6B4426');
    shaftGrad.addColorStop(1, '#432915');
    ctx.fillStyle = shaftGrad;
    ctx.strokeStyle = '#2B180B';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-11, -158, 17, 195, 5);
    ctx.fill();
    ctx.stroke();

    // 자루 가죽 그립 랩핑
    ctx.strokeStyle = '#C8A86B';
    ctx.lineWidth = 1.6;
    for (let gy = -42; gy <= 2; gy += 11) {
      ctx.beginPath();
      ctx.moveTo(-11, gy);
      ctx.lineTo(6, gy + 4);
      ctx.stroke();
    }

    // 곡괭이 단조 등급별 헤드 (Lv.1 강철 · Lv.2 청동비취 · Lv.3 황실 금강석)
    ctx.fillStyle =
      pickaxeTier === 3 ? '#D69E2E' : pickaxeTier === 2 ? '#2C7A7B' : '#4A5568';
    ctx.strokeStyle =
      pickaxeTier === 3 ? '#76E4F7' : pickaxeTier === 2 ? '#9AE6B4' : '#CBD5E0';
    ctx.lineWidth = pickaxeTier === 3 ? 2.4 : 1.8;
    ctx.beginPath();
    ctx.moveTo(-74, -124);
    ctx.quadraticCurveTo(-22, -168, -2, -162);
    ctx.quadraticCurveTo(22, -168, 66, -130);
    ctx.lineTo(54, -120);
    ctx.quadraticCurveTo(16, -146, -2, -142);
    ctx.quadraticCurveTo(-20, -146, -62, -114);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 헤드 중앙 황동/보석 결속 칼라
    ctx.fillStyle = pickaxeTier === 3 ? '#38B2AC' : pickaxeTier === 2 ? '#38A169' : '#C8A86B';
    ctx.strokeStyle = pickaxeTier === 3 ? '#E6FFFA' : '#FFF3C4';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-15, -166, 25, 28, 4);
    ctx.fill();
    ctx.stroke();

    // 오른손 가죽 장갑 그립
    ctx.fillStyle = '#3A281C';
    ctx.strokeStyle = '#6E4E36';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-24, -26, 46, 38, 10);
    ctx.fill();
    ctx.stroke();

    // 오른팔 탐험 외투 소매
    ctx.fillStyle = sleeveMain;
    ctx.strokeStyle = sleeveEdge;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(22, -2);
    ctx.lineTo(108, 148);
    ctx.lineTo(36, 168);
    ctx.lineTo(-22, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = cuffAccent;
    ctx.lineWidth = outfit.topId === 'GONRYONGPO' || outfit.topId === 'DIAMOND_CHESTPLATE' ? 4 : 2.4;
    ctx.beginPath();
    ctx.moveTo(-18, 10);
    ctx.lineTo(18, -4);
    ctx.stroke();

    // 오마패·노리개 장착 시 손목 그립 아래 흔들리는 황동 마패 & 삼색 술 장식
    if (outfit.accessoryId === 'MAPAE_NORIGAE') {
      ctx.fillStyle = '#ECC94B';
      ctx.strokeStyle = '#744210';
      ctx.lineWidth = 1.4;
      ctx.fillRect(-10, 14, 14, 14);
      ctx.strokeRect(-10, 14, 14, 14);
      ctx.fillStyle = '#E53E3E';
      ctx.fillRect(-8, 28, 3, 12);
      ctx.fillStyle = '#38B2AC';
      ctx.fillRect(-4, 28, 3, 12);
      ctx.fillStyle = '#FAF089';
      ctx.fillRect(0, 28, 3, 12);
    }
  }

  ctx.restore();
  if (isLeftHanded) {
    ctx.restore();
  }
}
