// 10대 시대 전시관 + 4대 중앙 성소 + 중앙 대광장이 하나로 연결된 초대형 통합 대미궁 생성 유스케이스 (240m x 170m = 40,800㎡)

import type { HistoricalObject } from '../../01-domain/entities/HistoricalObject';
import type { CraftingMaterial } from '../../01-domain/entities/CraftingRecipe';
import {
  getDifficultyConfig,
  type GameDifficulty,
} from '../../01-domain/entities/PlayerCharacter';
import {
  SOCCER_GOAL_9_14,
  type SoccerGoalSpec,
} from '../../01-domain/constants/secretRoom26Reward';
import { Coordinate2D } from '../../01-domain/value-objects/Coordinate2D';
import { ERA_ZONE_OBJECTS } from '../../03-infrastructure/storage/seed-objects';

export type DoorSide = 'NORTH' | 'SOUTH' | 'EAST' | 'WEST';

export interface SchoolDoorway {
  x: number;
  y: number;
  w: number;
  h: number;
  side?: DoorSide;
  crouchOnly?: boolean;
}

export type FurnitureType =
  | 'BLACKBOARD'
  | 'NOTICE_BOARD'
  | 'TEACHER_DESK'
  | 'STUDENT_DESK'
  | 'LOCKER'
  | 'BOOKSHELF'
  | 'LAB_COUNTER'
  | 'CABINET'
  | 'DISPLAY_CASE'
  | 'RELIC_CASE'
  | 'SAFE'
  | 'EASEL'
  | 'BED'
  | 'ANVIL'
  | 'INSTRUMENT'
  | 'PLANT'
  | 'CRATE'
  | 'WATER_COOLER'
  | 'BENCH'
  | 'MONUMENT';

export interface RecipeScrollData {
  recipeId: string;
  name: string;
  scrollName: string;
  stageId: string;
  hint: string;
  craftedToolName: string;
}

export type CraftingRecipeScrollPayload = RecipeScrollData;

export interface HiddenContainerPayload {
  id: string;
  payloadType: 'HISTORICAL_OBJECT' | 'CRAFTING_MATERIAL' | 'CRAFTING_RECIPE';
  name: string;
  data: HistoricalObject | CraftingMaterial | RecipeScrollData;
  isCollected: boolean;
}

export interface SchoolFurniture {
  id: string;
  type: FurnitureType;
  name: string;
  roomId: string;
  roomName: string;
  x: number;
  y: number;
  w: number;
  h: number;
  icon: string;
  inspectSubtitle: string;
  inspectDescription: string;
  isContainer: boolean;
  isSearched: boolean;
  hiddenPayload?: HiddenContainerPayload | null;
}

export interface SchoolRoom {
  id: string;
  roomNumber: number;
  eraZoneNumber?: number; // 1 ~ 10 (10대 시대 전시관 번호)
  name: string;
  shortLabel: string;
  x: number;
  y: number;
  w: number;
  h: number;
  door: SchoolDoorway;
  doors: SchoolDoorway[];
  roomType:
    | 'CLASSROOM_1'
    | 'SCIENCE_LAB'
    | 'ALTAR_HALL'
    | 'SECRET_VAULT'
    | 'WORKSHOP'
    | 'CLASSROOM_2'
    | 'FACULTY_OFFICE'
    | 'MUSIC_ROOM'
    | 'ART_ROOM'
    | 'LIBRARY'
    | 'INFIRMARY'
    | 'EXIT_CHAMBER'
    | 'CORRIDOR'
    | 'LOBBY';
  isLockedExitRoom?: boolean;
  isLockedSecretRoom?: boolean;
  bgTileColor: string;
  borderColor: string;
  furniture: SchoolFurniture[];
}

export interface WallSegment {
  x: number;
  y: number;
  w: number;
  h: number;
  kind?: 'OUTER' | 'ROOM' | 'INTERNAL' | 'BLOCKADE' | 'LOW_ARCH';
  label?: string;
}

export interface CorridorZone {
  id: string;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  isLobby?: boolean;
}

export type BlockVariant =
  | 'STONE'
  | 'GOLD_ORE'
  | 'OBSIDIAN_CRUST'
  | 'WOOD_CRATE'
  | 'ANCIENT_TIMBER'
  | 'BIRCH_TIMBER'
  | 'JADE_VEIN'
  | 'IRON_MAGNETITE'
  | 'AMBER_FOSSIL'
  | 'SEALED_URN'
  | 'CRACKED_BRICK'
  | 'CRYSTAL_BEACON';

export function getBlockDisplayName(variant: BlockVariant): string {
  switch (variant) {
    case 'GOLD_ORE':
      return '봉인된 황금 광맥석';
    case 'OBSIDIAN_CRUST':
      return '심층 흑요석 결정암';
    case 'WOOD_CRATE':
      return '황실 보급 목상자';
    case 'ANCIENT_TIMBER':
      return '고목 참나무 원목 기둥';
    case 'BIRCH_TIMBER':
      return '자작나무·향나무 원목';
    case 'JADE_VEIN':
      return '비취·청자 옥광맥';
    case 'IRON_MAGNETITE':
      return '적철·자철 금속 광맥';
    case 'AMBER_FOSSIL':
      return '호박 화석 송진암';
    case 'SEALED_URN':
      return '봉인된 고대 발굴 토기';
    case 'CRACKED_BRICK':
      return '균열된 비밀 단축 벽돌';
    case 'CRYSTAL_BEACON':
      return '수장고 공명 수정 기둥';
    case 'STONE':
    default:
      return '균열된 화강암 석재';
  }
}

export function getBlockShardReward(variant: BlockVariant): number {
  switch (variant) {
    case 'CRYSTAL_BEACON':
      return 5;
    case 'OBSIDIAN_CRUST':
    case 'JADE_VEIN':
      return 4;
    case 'GOLD_ORE':
    case 'IRON_MAGNETITE':
    case 'AMBER_FOSSIL':
    case 'CRACKED_BRICK':
      return 3;
    case 'WOOD_CRATE':
    case 'ANCIENT_TIMBER':
    case 'BIRCH_TIMBER':
    case 'SEALED_URN':
      return 2;
    case 'STONE':
    default:
      return 1;
  }
}

export interface BlockEncasedSpec {
  hp: number;
  maxHp: number;
  variant: BlockVariant;
}

export interface PlacedRoomObject {
  id: string;
  type:
    | 'HISTORICAL_OBJECT'
    | 'CRAFTING_MATERIAL'
    | 'CRAFTING_RECIPE'
    | 'MINEABLE_RUBBLE'
    | 'BRAZIER'
    | 'WORKBENCH'
    | 'ALTAR'
    | 'NARROW_GAP'
    | 'LOCKED_DOOR'
    | 'SECRET_ROOM_DOOR'
    | 'PUZZLE_PIECE'
    | 'EXIT_GATE'
    | 'BOOKSHELF'
    | 'FURNITURE'
    | 'WARDROBE'
    | 'LANTERN_POST'
    | 'AIRBORNE_CACHE'
    | 'CEILING_RUNE'
    | 'GROUND_SPIKE';
  name: string;
  position: Coordinate2D;
  bounds?: WallSegment;
  data?: HistoricalObject | CraftingMaterial | SchoolFurniture | RecipeScrollData | { [key: string]: unknown };
  isCollected: boolean;
  interactionDistanceMeters: number;
  roomId: string;
  roomName: string;
  hidingSpotName: string;
  isDiscovered: boolean;
  blockEncased?: BlockEncasedSpec;
  elevationZ?: number;
  requiresJump?: boolean;
}

export interface RoomLayout {
  layoutSeed: number;
  mapWidthMeters: number;
  mapHeightMeters: number;
  playerSpawn: Coordinate2D;
  workbenchPos: Coordinate2D;
  altarPos: Coordinate2D;
  narrowGapPos: Coordinate2D;
  bookshelfPos: Coordinate2D;
  exitDoorPos: Coordinate2D;
  exitDoorBounds: WallSegment;
  secretRoomDoorPos?: Coordinate2D;
  secretRoomDoorBounds?: WallSegment;
  exitGatePos: Coordinate2D;
  exitGateBounds: WallSegment;
  soccerGoal: SoccerGoalSpec;
  placedObjects: PlacedRoomObject[];
  rooms: SchoolRoom[];
  corridors: CorridorZone[];
  corridorFurniture: SchoolFurniture[];
  allFurniture: SchoolFurniture[];
  walls: WallSegment[];
  obstacles: WallSegment[];
}

/**
 * 점 (px, py)에서 사각형 [rx, rx+rw] x [ry, ry+rh] 가장자리까지의 최소 거리(m) 계산
 * (WallSegment 객체 전달 및 개별 좌표 인자 전달 모두 호환)
 */
export function distanceToRectMeters(
  px: number,
  py: number,
  rect: { x: number; y: number; w: number; h: number }
): number;
export function distanceToRectMeters(
  px: number,
  py: number,
  rx: number,
  ry: number,
  rw: number,
  rh: number
): number;
export function distanceToRectMeters(
  px: number,
  py: number,
  rxOrRect: number | { x: number; y: number; w: number; h: number },
  ry?: number,
  rw?: number,
  rh?: number
): number {
  const rx = typeof rxOrRect === 'object' ? rxOrRect.x : rxOrRect;
  const rectY = typeof rxOrRect === 'object' ? rxOrRect.y : (ry ?? 0);
  const rectW = typeof rxOrRect === 'object' ? rxOrRect.w : (rw ?? 0);
  const rectH = typeof rxOrRect === 'object' ? rxOrRect.h : (rh ?? 0);
  const closestX = Math.max(rx, Math.min(px, rx + rectW));
  const closestY = Math.max(rectY, Math.min(py, rectY + rectH));
  const dx = px - closestX;
  const dy = py - closestY;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * 플레이어가 물리적 제작대(공작대) 상호작용 반경 안에 있는지 판정
 */
export function isPlayerNearWorkbench(
  playerPos: Coordinate2D,
  roomLayout: RoomLayout | null
): boolean {
  if (!roomLayout) return false;
  const wb = roomLayout.placedObjects.find((p) => p.id === 'WORKBENCH');
  if (wb?.bounds) {
    return (
      distanceToRectMeters(
        playerPos.x,
        playerPos.y,
        wb.bounds.x,
        wb.bounds.y,
        wb.bounds.w,
        wb.bounds.h
      ) <= Math.max(wb.interactionDistanceMeters + 1.2, 4.2)
    );
  }
  return playerPos.distanceTo(roomLayout.workbenchPos) <= 4.6;
}

/**
 * 플레이어가 물리적 유물 봉안 제단 상호작용 반경 안에 있는지 판정
 */
export function isPlayerNearAltar(
  playerPos: Coordinate2D,
  roomLayout: RoomLayout | null
): boolean {
  if (!roomLayout) return false;
  const altar = roomLayout.placedObjects.find((p) => p.id === 'ALTAR');
  if (altar?.bounds) {
    return (
      distanceToRectMeters(
        playerPos.x,
        playerPos.y,
        altar.bounds.x,
        altar.bounds.y,
        altar.bounds.w,
        altar.bounds.h
      ) <= Math.max(altar.interactionDistanceMeters + 1.2, 4.5)
    );
  }
  return playerPos.distanceTo(roomLayout.altarPos) <= 4.8;
}

/**
 * 플레이어가 과학 실험대(LAB_COUNTER) 상호작용 반경 안에 있을 때 가장 가까운 실험대 반환
 */
export function findNearbyLabCounter(
  playerPos: Coordinate2D,
  roomLayout: RoomLayout | null
): SchoolFurniture | null {
  if (!roomLayout) return null;
  let nearest: SchoolFurniture | null = null;
  let bestDist = 9999;

  for (const furn of roomLayout.allFurniture) {
    if (furn.type !== 'LAB_COUNTER') continue;
    const d = distanceToRectMeters(playerPos.x, playerPos.y, furn.x, furn.y, furn.w, furn.h);
    if (d <= 2.9 && d < bestDist) {
      bestDist = d;
      nearest = furn;
    }
  }
  return nearest;
}

export function isPlayerNearLabCounter(
  playerPos: Coordinate2D,
  roomLayout: RoomLayout | null
): boolean {
  return findNearbyLabCounter(playerPos, roomLayout) !== null;
}

/**
 * 가구 유형별 효과음 카테고리 반환
 */
export function getFurnitureSoundKind(
  type: FurnitureType
): 'WOOD' | 'METAL' | 'BOARD' | 'SOFT' {
  if (type === 'LOCKER' || type === 'SAFE' || type === 'WATER_COOLER' || type === 'ANVIL') {
    return 'METAL';
  }
  if (type === 'BLACKBOARD' || type === 'NOTICE_BOARD' || type === 'MONUMENT') {
    return 'BOARD';
  }
  if (type === 'BED' || type === 'PLANT') {
    return 'SOFT';
  }
  return 'WOOD';
}

function makeFurniture(
  spec: Omit<SchoolFurniture, 'isSearched' | 'hiddenPayload'>
): SchoolFurniture {
  return {
    ...spec,
    isSearched: false,
    hiddenPayload: null,
  };
}

export function generateRandomLayoutSeed(previousSeed?: number | null): number {
  let next = ((Date.now() & 0xffffffff) ^ Math.floor(Math.random() * 0x100000000)) >>> 0;
  if (next === 0) next = 0x9e3779b9;
  if (previousSeed !== undefined && previousSeed !== null && next === (previousSeed >>> 0)) {
    next = ((next + 0x9e3779b9) >>> 0) || 1;
  }
  return next;
}

function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleArray<T>(arr: T[], rng: () => number = Math.random): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface DynamicRoomSlot {
  slotId: string;
  row: 0 | 1 | 2;
  col: number;
  x: number;
  y: number;
  w: number;
  h: number;
  alignX: 'LEFT' | 'CENTER' | 'RIGHT';
  alignY: 'TOP' | 'CENTER' | 'BOTTOM';
  openSides: DoorSide[];
  mainCorridorSide: 'NORTH' | 'SOUTH';
  regionLabel: string;
}

// 중앙 대광장(GRAND_LOBBY: x 98..144, y 58..104)과 동남 축구 피치(x 213..236, y 100.2..110.8)를 제외한
// 15개 완전 독립 대형 슬롯 — 15개 모든 방이 게임 시작마다 무작위로 자리를 바꿈!
const DYNAMIC_ROOM_SLOTS: DynamicRoomSlot[] = [
  // 1행 (북측, y=3..49, 남쪽 북측 대통로 y=49..58)
  { slotId: 'S01', row: 0, col: 0, x: 3, y: 3, w: 38, h: 46, alignX: 'LEFT', alignY: 'TOP', openSides: ['SOUTH', 'EAST'], mainCorridorSide: 'SOUTH', regionLabel: '북서 외곽' },
  { slotId: 'S02', row: 0, col: 1, x: 50, y: 3, w: 39, h: 46, alignX: 'CENTER', alignY: 'TOP', openSides: ['WEST', 'SOUTH', 'EAST'], mainCorridorSide: 'SOUTH', regionLabel: '북서 내곽' },
  { slotId: 'S03', row: 0, col: 2, x: 98, y: 3, w: 46, h: 46, alignX: 'CENTER', alignY: 'TOP', openSides: ['WEST', 'SOUTH', 'EAST'], mainCorridorSide: 'SOUTH', regionLabel: '북중앙' },
  { slotId: 'S04', row: 0, col: 3, x: 152, y: 3, w: 40, h: 46, alignX: 'CENTER', alignY: 'TOP', openSides: ['WEST', 'SOUTH', 'EAST'], mainCorridorSide: 'SOUTH', regionLabel: '북동 내곽' },
  { slotId: 'S05', row: 0, col: 4, x: 200, y: 3, w: 37, h: 46, alignX: 'RIGHT', alignY: 'TOP', openSides: ['WEST', 'SOUTH'], mainCorridorSide: 'SOUTH', regionLabel: '북동 외곽' },

  // 2행 (중앙 좌우, y=58..104, S09는 축구장 여백을 위해 y=58..99)
  { slotId: 'S06', row: 1, col: 0, x: 3, y: 58, w: 38, h: 46, alignX: 'LEFT', alignY: 'CENTER', openSides: ['NORTH', 'EAST', 'SOUTH'], mainCorridorSide: 'NORTH', regionLabel: '서측 외곽' },
  { slotId: 'S07', row: 1, col: 1, x: 50, y: 58, w: 39, h: 46, alignX: 'CENTER', alignY: 'CENTER', openSides: ['NORTH', 'WEST', 'EAST', 'SOUTH'], mainCorridorSide: 'NORTH', regionLabel: '서측 내곽' },
  { slotId: 'S08', row: 1, col: 3, x: 152, y: 58, w: 40, h: 46, alignX: 'CENTER', alignY: 'CENTER', openSides: ['NORTH', 'WEST', 'EAST', 'SOUTH'], mainCorridorSide: 'NORTH', regionLabel: '동측 내곽' },
  { slotId: 'S09', row: 1, col: 4, x: 200, y: 58, w: 37, h: 41, alignX: 'RIGHT', alignY: 'TOP', openSides: ['NORTH', 'WEST', 'SOUTH'], mainCorridorSide: 'NORTH', regionLabel: '동측 외곽' },

  // 3행 (남측, y=113..167, 북쪽 남측 대통로 y=104..113) — 6개 슬롯으로 총 15개 방 전원 수용!
  { slotId: 'S10', row: 2, col: 0, x: 3, y: 113, w: 34, h: 54, alignX: 'LEFT', alignY: 'BOTTOM', openSides: ['NORTH', 'EAST'], mainCorridorSide: 'NORTH', regionLabel: '남서 외곽' },
  { slotId: 'S11', row: 2, col: 1, x: 43, y: 113, w: 34, h: 54, alignX: 'CENTER', alignY: 'BOTTOM', openSides: ['NORTH', 'WEST', 'EAST'], mainCorridorSide: 'NORTH', regionLabel: '남서 중곽' },
  { slotId: 'S12', row: 2, col: 2, x: 83, y: 113, w: 34, h: 54, alignX: 'CENTER', alignY: 'BOTTOM', openSides: ['NORTH', 'WEST', 'EAST'], mainCorridorSide: 'NORTH', regionLabel: '남중앙 서편' },
  { slotId: 'S13', row: 2, col: 3, x: 123, y: 113, w: 34, h: 54, alignX: 'CENTER', alignY: 'BOTTOM', openSides: ['NORTH', 'WEST', 'EAST'], mainCorridorSide: 'NORTH', regionLabel: '남중앙 동편' },
  { slotId: 'S14', row: 2, col: 4, x: 163, y: 113, w: 34, h: 54, alignX: 'CENTER', alignY: 'BOTTOM', openSides: ['NORTH', 'WEST', 'EAST'], mainCorridorSide: 'NORTH', regionLabel: '남동 중곽' },
  { slotId: 'S15', row: 2, col: 5, x: 203, y: 113, w: 34, h: 54, alignX: 'RIGHT', alignY: 'BOTTOM', openSides: ['NORTH', 'WEST'], mainCorridorSide: 'NORTH', regionLabel: '남동 외곽' },
];

function computeRoomRectInSlot(
  slot: DynamicRoomSlot,
  preferredW: number,
  preferredH: number
): { x: number; y: number; w: number; h: number } {
  const w = Math.min(preferredW, slot.w);
  const h = Math.min(preferredH, slot.h);

  let x = slot.x + (slot.w - w) / 2;
  if (slot.alignX === 'LEFT') x = slot.x;
  else if (slot.alignX === 'RIGHT') x = slot.x + slot.w - w;

  let y = slot.y + (slot.h - h) / 2;
  if (slot.alignY === 'TOP') y = slot.y;
  else if (slot.alignY === 'BOTTOM') y = slot.y + slot.h - h;

  return {
    x: Math.round(x * 10) / 10,
    y: Math.round(y * 10) / 10,
    w: Math.round(w * 10) / 10,
    h: Math.round(h * 10) / 10,
  };
}

function buildDoorsForSlot(
  rx: number,
  ry: number,
  rw: number,
  rh: number,
  sides: DoorSide[],
  options?: {
    mainWidth?: number;
    mainSide?: DoorSide;
    addSideCrouchDoors?: boolean;
  }
): SchoolDoorway[] {
  const doors: SchoolDoorway[] = [];
  const cx = Math.round((rx + rw / 2) * 10) / 10;
  const cy = Math.round((ry + rh / 2) * 10) / 10;

  for (const side of sides) {
    const dw = side === options?.mainSide && options.mainWidth ? options.mainWidth : 4.4;
    if (side === 'NORTH') {
      doors.push({
        x: Math.round((cx - dw / 2) * 10) / 10,
        y: Math.round((ry - 0.6) * 10) / 10,
        w: dw,
        h: 1.2,
        side: 'NORTH',
      });
    } else if (side === 'SOUTH') {
      doors.push({
        x: Math.round((cx - dw / 2) * 10) / 10,
        y: Math.round((ry + rh - 0.6) * 10) / 10,
        w: dw,
        h: 1.2,
        side: 'SOUTH',
      });
    } else if (side === 'WEST') {
      doors.push({
        x: Math.round((rx - 0.6) * 10) / 10,
        y: Math.round((cy - dw / 2) * 10) / 10,
        w: 1.2,
        h: dw,
        side: 'WEST',
      });
      if (options?.addSideCrouchDoors && rh >= 40) {
        doors.push({
          x: Math.round((rx - 0.6) * 10) / 10,
          y: Math.round((cy + 7.5) * 10) / 10,
          w: 1.2,
          h: 2.8,
          side: 'WEST',
          crouchOnly: true,
        });
      }
    } else if (side === 'EAST') {
      doors.push({
        x: Math.round((rx + rw - 0.6) * 10) / 10,
        y: Math.round((cy - dw / 2) * 10) / 10,
        w: 1.2,
        h: dw,
        side: 'EAST',
      });
      if (options?.addSideCrouchDoors && rh >= 40) {
        doors.push({
          x: Math.round((rx + rw - 0.6) * 10) / 10,
          y: Math.round((cy + 7.5) * 10) / 10,
          w: 1.2,
          h: 2.8,
          side: 'EAST',
          crouchOnly: true,
        });
      }
    }
  }

  return doors;
}

function shuffleSlotsWithDerangement(
  slots: DynamicRoomSlot[],
  rng: () => number
): DynamicRoomSlot[] {
  let best = shuffleArray(slots, rng);
  let bestFixed = best.reduce((acc, s, idx) => acc + (s.slotId === slots[idx].slotId ? 1 : 0), 0);

  for (let attempt = 0; attempt < 12 && bestFixed > 0; attempt++) {
    const candidate = shuffleArray(slots, rng);
    const fixed = candidate.reduce(
      (acc, s, idx) => acc + (s.slotId === slots[idx].slotId ? 1 : 0),
      0
    );
    if (fixed < bestFixed) {
      best = candidate;
      bestFixed = fixed;
    }
  }
  return best;
}

function buildRoomPerimeterWalls(r: SchoolRoom, mapW: number, mapH: number): WallSegment[] {
  const result: WallSegment[] = [];
  const wallThick = 0.8;
  const half = wallThick / 2;

  // 북측 벽
  if (r.y > 3.2) {
    const northDoors = r.doors
      .filter((d) => d.side === 'NORTH')
      .sort((a, b) => a.x - b.x);
    let cursor = r.x;
    for (const d of northDoors) {
      if (d.x - cursor > 0.25) {
        result.push({ x: cursor, y: r.y - half, w: d.x - cursor, h: wallThick, kind: 'ROOM' });
      }
      if (d.crouchOnly) {
        result.push({
          x: d.x,
          y: r.y - half,
          w: d.w,
          h: wallThick,
          kind: 'LOW_ARCH',
          label: '낮은 비밀 개구멍 [X/Ctrl]',
        });
      }
      cursor = Math.max(cursor, d.x + d.w);
    }
    if (r.x + r.w - cursor > 0.25) {
      result.push({ x: cursor, y: r.y - half, w: r.x + r.w - cursor, h: wallThick, kind: 'ROOM' });
    }
  }

  // 남측 벽
  if (r.y + r.h < mapH - 3.2) {
    const southDoors = r.doors
      .filter((d) => d.side === 'SOUTH')
      .sort((a, b) => a.x - b.x);
    let cursor = r.x;
    for (const d of southDoors) {
      if (d.x - cursor > 0.25) {
        result.push({
          x: cursor,
          y: r.y + r.h - half,
          w: d.x - cursor,
          h: wallThick,
          kind: 'ROOM',
        });
      }
      if (d.crouchOnly) {
        result.push({
          x: d.x,
          y: r.y + r.h - half,
          w: d.w,
          h: wallThick,
          kind: 'LOW_ARCH',
          label: '낮은 비밀 개구멍 [X/Ctrl]',
        });
      }
      cursor = Math.max(cursor, d.x + d.w);
    }
    if (r.x + r.w - cursor > 0.25) {
      result.push({
        x: cursor,
        y: r.y + r.h - half,
        w: r.x + r.w - cursor,
        h: wallThick,
        kind: 'ROOM',
      });
    }
  }

  // 서측 벽
  if (r.x > 3.2) {
    const westDoors = r.doors
      .filter((d) => d.side === 'WEST')
      .sort((a, b) => a.y - b.y);
    let cursor = r.y;
    for (const d of westDoors) {
      if (d.y - cursor > 0.25) {
        result.push({ x: r.x - half, y: cursor, w: wallThick, h: d.y - cursor, kind: 'ROOM' });
      }
      if (d.crouchOnly) {
        result.push({
          x: r.x - half,
          y: d.y,
          w: wallThick,
          h: d.h,
          kind: 'LOW_ARCH',
          label: '낮은 비밀 개구멍 [X/Ctrl]',
        });
      }
      cursor = Math.max(cursor, d.y + d.h);
    }
    if (r.y + r.h - cursor > 0.25) {
      result.push({ x: r.x - half, y: cursor, w: wallThick, h: r.y + r.h - cursor, kind: 'ROOM' });
    }
  }

  // 동측 벽
  if (r.x + r.w < mapW - 3.2) {
    const eastDoors = r.doors
      .filter((d) => d.side === 'EAST')
      .sort((a, b) => a.y - b.y);
    let cursor = r.y;
    for (const d of eastDoors) {
      if (d.y - cursor > 0.25) {
        result.push({
          x: r.x + r.w - half,
          y: cursor,
          w: wallThick,
          h: d.y - cursor,
          kind: 'ROOM',
        });
      }
      if (d.crouchOnly) {
        result.push({
          x: r.x + r.w - half,
          y: d.y,
          w: wallThick,
          h: d.h,
          kind: 'LOW_ARCH',
          label: '낮은 비밀 개구멍 [X/Ctrl]',
        });
      }
      cursor = Math.max(cursor, d.y + d.h);
    }
    if (r.y + r.h - cursor > 0.25) {
      result.push({
        x: r.x + r.w - half,
        y: cursor,
        w: wallThick,
        h: r.y + r.h - cursor,
        kind: 'ROOM',
      });
    }
  }

  return result;
}

interface EraHallBlueprint {
  id: string;
  roomNumber: number;
  eraZoneNumber: number;
  name: string;
  shortLabel: string;
  eraThemeLabel: string;
  boardHint: string;
  x: number;
  y: number;
  w: number;
  h: number;
  doors: SchoolDoorway[];
  roomType: SchoolRoom['roomType'];
  bgTileColor: string;
  borderColor: string;
  specialMiddleType: FurnitureType;
  specialMiddleName: string;
}

interface HidingSpotSpec {
  roomId: string;
  roomName: string;
  hidingSpotName: string;
  x: number;
  y: number;
}

function createEraHallRoom(bp: EraHallBlueprint): {
  room: SchoolRoom;
  internalWalls: WallSegment[];
  floorSpots: HidingSpotSpec[];
  excavationSpots: HidingSpotSpec[];
} {
  const { x: rx, y: ry, w: rw, h: rh, id, name } = bp;
  const pfx = `fz${String(bp.eraZoneNumber).padStart(2, '0')}`;

  // 방마다 가로(rw: 31~43m)·세로(rh: 38~55m) 크기가 모두 다르므로 비율·여백 기반으로 안전 배치
  const boardW = Math.min(7.8, Math.max(6.2, Math.round((rw - 24.4) * 10) / 10));
  const boardX = Math.round((rx + rw - boardW - 3.0) * 10) / 10;
  const midX = Math.round((rx + Math.max(14.2, rw * 0.45)) * 10) / 10;
  const midY = Math.round((ry + Math.max(14.2, rh * 0.36)) * 10) / 10;
  const shelfX = Math.round((rx + Math.max(12.2, (rw - 11.5) * 0.62)) * 10) / 10;

  const furniture: SchoolFurniture[] = [
    makeFurniture({
      id: `${pfx}_board`,
      type: 'BLACKBOARD',
      name: `${bp.eraThemeLabel} 연대기 석판`,
      roomId: id,
      roomName: name,
      x: boardX,
      y: ry + 3.4,
      w: boardW,
      h: 1.0,
      icon: '◆',
      inspectSubtitle: `${bp.eraThemeLabel} 핵심 감식 지침 및 연표`,
      inspectDescription: bp.boardHint,
      isContainer: false,
    }),
    makeFurniture({
      id: `${pfx}_desk1`,
      type: 'TEACHER_DESK',
      name: `${bp.eraThemeLabel} 수석 학예관 책상`,
      roomId: id,
      roomName: name,
      x: rx + 3.8,
      y: ry + 4.8,
      w: 3.2,
      h: 1.6,
      icon: '◆',
      inspectSubtitle: '북서쪽 연구 구획의 원목 학예관 서랍',
      inspectDescription: `${bp.eraThemeLabel} 발굴 일지가 놓인 책상 서랍 안쪽을 세밀하게 조사했다.`,
      isContainer: true,
    }),
    makeFurniture({
      id: `${pfx}_rc1`,
      type: 'RELIC_CASE',
      name: `${bp.eraThemeLabel} 제1유물 유리 진열장`,
      roomId: id,
      roomName: name,
      x: rx + 3.8,
      y: ry + 11.2,
      w: 3.0,
      h: 1.7,
      icon: '◆',
      inspectSubtitle: '항습 처리된 강화유리 진열장 하단 보관함',
      inspectDescription: '벨벳 좌대 아래쪽의 수장고 점검 서랍을 조심스럽게 열어 확인했다.',
      isContainer: true,
    }),
    makeFurniture({
      id: `${pfx}_dc1`,
      type: 'DISPLAY_CASE',
      name: `${bp.eraThemeLabel} 동벽 특별 쇼케이스`,
      roomId: id,
      roomName: name,
      x: rx + rw - 5.8,
      y: ry + 7.8,
      w: 1.9,
      h: 4.4,
      icon: '◆',
      inspectSubtitle: '동북쪽 벽면의 세로형 박물 쇼케이스',
      inspectDescription: '전시 조명 아래 숨겨진 하부 보조 수납칸을 당겨 내부를 살폈다.',
      isContainer: true,
    }),
    makeFurniture({
      id: `${pfx}_mid`,
      type: bp.specialMiddleType,
      name: bp.specialMiddleName,
      roomId: id,
      roomName: name,
      x: midX,
      y: midY,
      w: 3.6,
      h: 1.6,
      icon: bp.specialMiddleType === 'LAB_COUNTER' ? '⚗️' : '◆',
      inspectSubtitle:
        bp.specialMiddleType === 'LAB_COUNTER'
          ? `${bp.eraThemeLabel} 과학 실험 & 고증 연구 설비`
          : `${bp.eraThemeLabel} 중앙 고증 연구 설비`,
      inspectDescription:
        bp.specialMiddleType === 'LAB_COUNTER'
          ? '시약 플라스크와 관측 기구가 갖춰진 과학 실험대다. 하단 보관함을 수색하거나 상판에서 시료를 배합해 과학 실험을 수행할 수 있다.'
          : '전시관 중앙 설비의 받침대와 숨은 수납 틈새를 꼼꼼히 탐색했다.',
      isContainer: true,
    }),
    makeFurniture({
      id: `${pfx}_shelf`,
      type: 'BOOKSHELF',
      name: `${bp.eraThemeLabel} 사료 문헌 서가`,
      roomId: id,
      roomName: name,
      x: shelfX,
      y: ry + rh - 12.2,
      w: 4.0,
      h: 1.5,
      icon: '◆',
      inspectSubtitle: '고문서와 탁본첩이 꽂힌 목판 서가',
      inspectDescription: '오래된 사료집 뒤편의 이중 공간과 서가 하단 서랍을 확인했다.',
      isContainer: true,
    }),
    makeFurniture({
      id: `${pfx}_locker`,
      type: 'LOCKER',
      name: `${bp.eraThemeLabel} 보존 철제 사물함`,
      roomId: id,
      roomName: name,
      x: rx + 3.8,
      y: ry + rh - 13.8,
      w: 1.4,
      h: 4.6,
      icon: '◆',
      inspectSubtitle: '황동 번호표가 부착된 수장 사물함',
      inspectDescription: '사물함 문을 차례로 열고 선반 안쪽에 은닉된 유물 유무를 수색했다.',
      isContainer: true,
    }),
    makeFurniture({
      id: `${pfx}_safe`,
      type: 'SAFE',
      name: `${bp.eraThemeLabel} 보안 금고`,
      roomId: id,
      roomName: name,
      x: rx + 4.2,
      y: ry + rh - 5.8,
      w: 2.4,
      h: 1.9,
      icon: '◆',
      inspectSubtitle: '남서쪽 모서리의 중장갑 보관 금고',
      inspectDescription: '묵직한 다이얼 금고 문을 당겨 내부 벨벳 트레이 위를 확인했다.',
      isContainer: true,
    }),
    makeFurniture({
      id: `${pfx}_rc2`,
      type: 'RELIC_CASE',
      name: `${bp.eraThemeLabel} 심층 성물 보관장`,
      roomId: id,
      roomName: name,
      x: rx + rw - 7.4,
      y: ry + rh - 12.8,
      w: 3.2,
      h: 1.7,
      icon: '◆',
      inspectSubtitle: '석조 격벽 너머 심층 구획의 유물함',
      inspectDescription: '격벽 안쪽에 자리한 성물 보관장 하단 비밀 서랍을 열어 조사했다.',
      isContainer: true,
    }),
    makeFurniture({
      id: `${pfx}_crate`,
      type: 'CRATE',
      name: `${bp.eraThemeLabel} 발굴품 오동나무 상자`,
      roomId: id,
      roomName: name,
      x: rx + rw - 7.4,
      y: ry + rh - 5.8,
      w: 3.4,
      h: 1.9,
      icon: '◆',
      inspectSubtitle: '완충 짚단이 채워진 미개봉 유물 목상자',
      inspectDescription: '오동나무 상자 뚜껑을 들어 올리고 짚단 속 깊이 손을 넣어 수색했다.',
      isContainer: true,
    }),
  ];

  const internalWalls: WallSegment[] = [
    { x: rx + 11.0, y: ry + 4.2, w: 0.7, h: 10.6, kind: 'INTERNAL' },
    { x: rx + rw - 11.5, y: ry + rh - 15.0, w: 0.7, h: 10.8, kind: 'INTERNAL' },
  ];

  const floorSpots: HidingSpotSpec[] = [
    {
      roomId: id,
      roomName: name,
      hidingSpotName: `${bp.shortLabel} 북서 격벽 안쪽 석판`,
      x: rx + 8.8,
      y: ry + 8.8,
    },
    {
      roomId: id,
      roomName: name,
      hidingSpotName: `${bp.shortLabel} 북동 전시 홀 바닥`,
      x: Math.round((rx + rw - 10.5) * 10) / 10,
      y: ry + 9.6,
    },
    {
      roomId: id,
      roomName: name,
      hidingSpotName: `${bp.shortLabel} 서측 중앙 회랑석`,
      x: rx + 9.2,
      y: Math.round((ry + rh * 0.52) * 10) / 10,
    },
    {
      roomId: id,
      roomName: name,
      hidingSpotName: `${bp.shortLabel} 동측 중앙 열주 옆`,
      x: Math.round((rx + rw - 9.2) * 10) / 10,
      y: Math.round((ry + rh * 0.5) * 10) / 10,
    },
    {
      roomId: id,
      roomName: name,
      hidingSpotName: `${bp.shortLabel} 남서 금고 앞 석재 틈`,
      x: rx + 9.2,
      y: Math.round((ry + rh - 7.5) * 10) / 10,
    },
    {
      roomId: id,
      roomName: name,
      hidingSpotName: `${bp.shortLabel} 남중앙 사료 서가 뒤편`,
      x: Math.round((shelfX + 2.0) * 10) / 10,
      y: Math.round((ry + rh - 6.2) * 10) / 10,
    },
    {
      roomId: id,
      roomName: name,
      hidingSpotName: `${bp.shortLabel} 남동 격벽 심층 모서리`,
      x: Math.round((rx + rw - 3.0) * 10) / 10,
      y: Math.round((ry + rh - 8.6) * 10) / 10,
    },
  ];

  const excavationSpots: HidingSpotSpec[] = [
    {
      roomId: id,
      roomName: name,
      hidingSpotName: `${bp.shortLabel} 북중앙 발굴 구획`,
      x: Math.round((rx + rw * 0.44) * 10) / 10,
      y: Math.round((ry + 8.4) * 10) / 10,
    },
    {
      roomId: id,
      roomName: name,
      hidingSpotName: `${bp.shortLabel} 중앙 동편 암반층`,
      x: Math.round((rx + rw * 0.66) * 10) / 10,
      y: Math.round((ry + rh * 0.36) * 10) / 10,
    },
    {
      roomId: id,
      roomName: name,
      hidingSpotName: `${bp.shortLabel} 서북 원목 기둥터`,
      x: Math.round((rx + 5.6) * 10) / 10,
      y: Math.round((ry + rh * 0.44) * 10) / 10,
    },
    {
      roomId: id,
      roomName: name,
      hidingSpotName: `${bp.shortLabel} 중앙 홀 남서 기단`,
      x: Math.round((rx + rw * 0.36) * 10) / 10,
      y: Math.round((ry + rh * 0.64) * 10) / 10,
    },
    {
      roomId: id,
      roomName: name,
      hidingSpotName: `${bp.shortLabel} 동남 고대 토기 구획`,
      x: Math.round((rx + rw - 14.2) * 10) / 10,
      y: Math.round((ry + rh - 10.6) * 10) / 10,
    },
    {
      roomId: id,
      roomName: name,
      hidingSpotName: `${bp.shortLabel} 북서 모서리 보존터`,
      x: Math.round((rx + 3.4) * 10) / 10,
      y: Math.round((ry + 10.4) * 10) / 10,
    },
  ];

  return {
    room: {
      id,
      roomNumber: bp.roomNumber,
      eraZoneNumber: bp.eraZoneNumber,
      name,
      shortLabel: bp.shortLabel,
      x: rx,
      y: ry,
      w: rw,
      h: rh,
      door: bp.doors[0],
      doors: bp.doors,
      roomType: bp.roomType,
      bgTileColor: bp.bgTileColor,
      borderColor: bp.borderColor,
      furniture,
    },
    internalWalls,
    floorSpots,
    excavationSpots,
  };
}

export class SpawnStageObjectsUseCase {
  execute(params: {
    stageId: string;
    mapWidthMeters?: number;
    mapHeightMeters?: number;
    objects: HistoricalObject[];
    materials: { magnet: CraftingMaterial; cord: CraftingMaterial; rod: CraftingMaterial };
    recipeScrollName?: string;
    recipeScrollHint?: string;
    craftedToolName?: string;
    minDistanceMeters?: number;
    difficulty?: GameDifficulty;
    layoutSeed?: number;
  }): RoomLayout {
    const {
      stageId,
      materials,
      recipeScrollName = '[조합법 도면] 황실 만능 자력 인양기 비전서',
      recipeScrollHint = '심층 도서관의 비전서 서가[B] 또는 공작소·전시관 서랍에 보관된 2단계 인양기 설계 비록입니다.',
      craftedToolName = '황실 만능 자력 인양기',
      difficulty = 'NORMAL',
    } = params;

    const layoutSeed =
      params.layoutSeed !== undefined ? params.layoutSeed >>> 0 : generateRandomLayoutSeed();
    const rng = createSeededRng(layoutSeed);

    // 초대형 통합 대미궁 규격 (240m x 170m = 40,800㎡)
    const mapWidthMeters = 240;
    const mapHeightMeters = 170;

    // 0. 게임 시작마다 15개 모든 방(10대 시대관 + 대제단 + 공작소 + 도서관 + 출구실 + 26번 비밀의 방)의 위치를 완전 무작위로 재배치!
    const shuffledSlots = shuffleSlotsWithDerangement(DYNAMIC_ROOM_SLOTS, rng);
    const eraSlots: DynamicRoomSlot[] = [
      shuffledSlots[0],
      shuffledSlots[1],
      shuffledSlots[3],
      shuffledSlots[4],
      shuffledSlots[5],
      shuffledSlots[8],
      shuffledSlots[9],
      shuffledSlots[10],
      shuffledSlots[13],
      shuffledSlots[14],
    ];
    const altarSlot = shuffledSlots[2];
    const workshopSlot = shuffledSlots[6];
    const librarySlot = shuffledSlots[7];
    const exitSlot = shuffledSlots[11];
    const secret26Slot = shuffledSlots[12];

    const slotById = new Map<string, { slot: DynamicRoomSlot; room: SchoolRoom }>();

    // 1. 10대 시대 전시관 블루프린트 정의 — 매 게임마다 무작위 슬롯에 고유 크기·문 방향으로 동적 배치!
    const eraSpecs: Array<
      Omit<EraHallBlueprint, 'x' | 'y' | 'w' | 'h' | 'doors'> & {
        preferredW: number;
        preferredH: number;
      }
    > = [
      {
        id: 'ROOM_ERA_01',
        roomNumber: 1,
        eraZoneNumber: 1,
        name: '제01관 · 석기시대 선사 유적관',
        shortLabel: '① 석기시대관',
        eraThemeLabel: '석기시대',
        boardHint:
          '구석기(주먹도끼·슴베찌르개·동굴벽화)와 신석기(빗살무늬 토기·간석기·가락바퀴) 진품 사료를 찾아 통합 제단 I번 좌대에 봉안하라. 청동기·철기 이후 유물은 다른 시대 사료다.',
        preferredW: 33,
        preferredH: 41,
        roomType: 'CLASSROOM_1',
        bgTileColor: '#161922',
        borderColor: '#5B6E88',
        specialMiddleType: 'MONUMENT',
        specialMiddleName: '전곡리 구석기 지층 표본대',
      },
      {
        id: 'ROOM_ERA_02',
        roomNumber: 2,
        eraZoneNumber: 2,
        name: '제02관 · 고조선 청동 제천관',
        shortLabel: '② 고조선관',
        eraThemeLabel: '고조선',
        boardHint:
          '단군왕검의 건국, 비파형 동검, 탁자식 고인돌, 반달돌칼, 팔조법 등 고조선·청동기 진품 사료를 찾아 통합 제단 II번 좌대에 봉안하라.',
        preferredW: 37,
        preferredH: 43,
        roomType: 'SECRET_VAULT',
        bgTileColor: '#1E1A14',
        borderColor: '#9E7F47',
        specialMiddleType: 'ANVIL',
        specialMiddleName: '청동 거푸집 주조 연구대',
      },
      {
        id: 'ROOM_ERA_03',
        roomNumber: 4,
        eraZoneNumber: 3,
        name: '제03관 · 삼국·가야 황금 고분관',
        shortLabel: '④ 삼국·가야관',
        eraThemeLabel: '삼국·가야',
        boardHint:
          '광개토대왕릉비, 백제 금동대향로, 무령왕릉, 신라 천마총 금관, 가야 철제 갑옷 등 삼국·가야 진품 사료를 찾아 통합 제단 III번 좌대에 봉안하라.',
        preferredW: 40,
        preferredH: 45,
        roomType: 'ART_ROOM',
        bgTileColor: '#211A15',
        borderColor: '#C49A45',
        specialMiddleType: 'INSTRUMENT',
        specialMiddleName: '우륵 가야금 12현 공명대',
      },
      {
        id: 'ROOM_ERA_04',
        roomNumber: 5,
        eraZoneNumber: 4,
        name: '제04관 · 후삼국 작전 지휘소',
        shortLabel: '⑤ 후삼국관',
        eraThemeLabel: '후삼국시대',
        boardHint:
          '견훤의 후백제, 궁예의 태봉(마진), 왕건의 고려 건국과 공산·고창·일리천 전투 등 후삼국 통일기 사료를 찾아 통합 제단 IV번 좌대에 봉안하라.',
        preferredW: 32,
        preferredH: 39,
        roomType: 'FACULTY_OFFICE',
        bgTileColor: '#201618',
        borderColor: '#A85E4C',
        specialMiddleType: 'STUDENT_DESK',
        specialMiddleName: '삼한 일통 군사 작전 사판',
      },
      {
        id: 'ROOM_ERA_05',
        roomNumber: 6,
        eraZoneNumber: 5,
        name: '제05관 · 고려 장경판전 & 청자관',
        shortLabel: '⑥ 고려시대관',
        eraThemeLabel: '고려시대',
        boardHint:
          '팔만대장경판, 상감청자, 직지심체요절, 강감찬의 귀주대첩, 벽란도 무역 등 고려시대 진품 사료를 찾아 통합 제단 V번 좌대에 봉안하라.',
        preferredW: 36,
        preferredH: 42,
        roomType: 'MUSIC_ROOM',
        bgTileColor: '#15211E',
        borderColor: '#4E9484',
        specialMiddleType: 'EASEL',
        specialMiddleName: '비색 상감청자 유약 복원대',
      },
      {
        id: 'ROOM_ERA_06',
        roomNumber: 9,
        eraZoneNumber: 6,
        name: '제06관 · 조선 집현전 & 과학관',
        shortLabel: '⑨ 조선시대관',
        eraThemeLabel: '조선시대',
        boardHint:
          '세종대왕의 훈민정음, 장영실의 자격루·측우기, 이순신의 거북선, 정약용의 거중기·목민심서 등 조선 진품 사료를 찾아 통합 제단 VI번 좌대에 봉안하라.',
        preferredW: 33,
        preferredH: 40,
        roomType: 'CLASSROOM_2',
        bgTileColor: '#161B26',
        borderColor: '#5B76B3',
        specialMiddleType: 'LAB_COUNTER',
        specialMiddleName: '간의대 천문·기상 관측 실험상',
      },
      {
        id: 'ROOM_ERA_07',
        roomNumber: 10,
        eraZoneNumber: 7,
        name: '제07관 · 대한제국 석조전 근대관',
        shortLabel: '⑩ 대한제국관',
        eraThemeLabel: '대한제국',
        boardHint:
          '환구단과 대한국새, 광무개혁, 독립문, 헤이그 특사 등 자주독립 근대 국가를 지향한 대한제국 진품 사료를 찾아 통합 제단 VII번 좌대에 봉안하라.',
        preferredW: 38,
        preferredH: 49,
        roomType: 'FACULTY_OFFICE',
        bgTileColor: '#1C1725',
        borderColor: '#8665A6',
        specialMiddleType: 'STUDENT_DESK',
        specialMiddleName: '석조전 황실 외교 국서 집무상',
      },
      {
        id: 'ROOM_ERA_08',
        roomNumber: 11,
        eraZoneNumber: 8,
        name: '제08관 · 일제강점기 독립운동 비밀본부',
        shortLabel: '⑪ 독립운동관',
        eraThemeLabel: '일제강점기',
        boardHint:
          '3·1 기미독립선언서, 대한민국 임시정부, 안중근·유관순·윤봉길·김구·청산리 대첩 등 항일 독립운동 진품 사료를 찾아 통합 제단 VIII번 좌대에 봉안하라.',
        preferredW: 35,
        preferredH: 47,
        roomType: 'INFIRMARY',
        bgTileColor: '#211517',
        borderColor: '#B85550',
        specialMiddleType: 'BED',
        specialMiddleName: '독립군 구호 침상 & 암호 등사대',
      },
      {
        id: 'ROOM_ERA_09',
        roomNumber: 13,
        eraZoneNumber: 9,
        name: '제09관 · 만고의 위인 명예의 전당',
        shortLabel: '⑬ 위인 전당',
        eraThemeLabel: '만고의 위인',
        boardHint:
          '단군왕검·을지문덕·김유신·왕건·서희·세종대왕·이순신·정약용·안중근·김구 등 역사를 수호한 진정한 위인을 감정하여 제단 IX번 좌대에 봉안하라. 매국노·폭군 함정에 주의하라!',
        preferredW: 38,
        preferredH: 50,
        roomType: 'CLASSROOM_2',
        bgTileColor: '#181928',
        borderColor: '#7A8CE0',
        specialMiddleType: 'MONUMENT',
        specialMiddleName: '호국 영웅 흉상 기념 좌대',
      },
      {
        id: 'ROOM_ERA_10',
        roomNumber: 14,
        eraZoneNumber: 10,
        name: '제10관 · 황실 국보 최심부 수장고',
        shortLabel: '⑭ 국보 수장고',
        eraThemeLabel: '황실 국보',
        boardHint:
          '아슐리안 주먹도끼부터 금동대향로·천마총 금관·상감청자·팔만대장경·훈민정음 해례본·기미독립선언서까지 진품 국보 유물을 감정해 제단 X번 좌대에 봉안하라. 위조·모조품 함정을 피하라!',
        preferredW: 34,
        preferredH: 52,
        roomType: 'SECRET_VAULT',
        bgTileColor: '#231C14',
        borderColor: '#D4AF37',
        specialMiddleType: 'EASEL',
        specialMiddleName: '국보 진위 정밀 감정 현미경대',
      },
    ];

    const eraBlueprints: EraHallBlueprint[] = eraSpecs.map((spec, idx) => {
      const slot = eraSlots[idx];
      const rect = computeRoomRectInSlot(slot, spec.preferredW, spec.preferredH);
      const doors = buildDoorsForSlot(rect.x, rect.y, rect.w, rect.h, slot.openSides, {
        mainSide: slot.mainCorridorSide,
      });
      return {
        ...spec,
        x: rect.x,
        y: rect.y,
        w: rect.w,
        h: rect.h,
        doors,
      };
    });

    const builtEraHalls = eraBlueprints.map((bp) => createEraHallRoom(bp));
    builtEraHalls.forEach((eh, idx) => {
      slotById.set(eraSlots[idx].slotId, { slot: eraSlots[idx], room: eh.room });
    });

    // 2. 4대 중앙 코어 성소 + 26번 비밀의 방 — 모두 매 게임마다 무작위 슬롯에 동적 배치!
    const altarRect = computeRoomRectInSlot(altarSlot, 44, 46);
    const altarDoors = buildDoorsForSlot(
      altarRect.x,
      altarRect.y,
      altarRect.w,
      altarRect.h,
      altarSlot.openSides,
      { mainSide: altarSlot.mainCorridorSide, mainWidth: 5.0, addSideCrouchDoors: true }
    );
    const coreAltarRoom: SchoolRoom = {
      id: 'ROOM_CORE_ALTAR',
      roomNumber: 3,
      name: '제03관 · 중앙 성소 10시대 통합 대제단홀',
      shortLabel: '③ 통합 대제단홀',
      x: altarRect.x,
      y: altarRect.y,
      w: altarRect.w,
      h: altarRect.h,
      door: altarDoors.find((d) => d.side === altarSlot.mainCorridorSide) ?? altarDoors[0],
      doors: altarDoors,
      roomType: 'ALTAR_HALL',
      bgTileColor: '#221C15',
      borderColor: '#C8A86B',
      furniture: [
        makeFurniture({
          id: 'fc_altar_rc1',
          type: 'RELIC_CASE',
          name: '황실 의궤 성궤 (서편)',
          roomId: 'ROOM_CORE_ALTAR',
          roomName: '제03관 · 중앙 성소 10시대 통합 대제단홀',
          x: Math.round((altarRect.x + 3.5) * 10) / 10,
          y: Math.round((altarRect.y + 5.5) * 10) / 10,
          w: 3.4,
          h: 2.2,
          icon: '◆',
          inspectSubtitle: '통합 대제단 서편 봉안 진열함',
          inspectDescription: '붉은 비단이 깔린 서편 성궤 아래쪽 수납함을 열어 비품을 확인했다.',
          isContainer: true,
        }),
        makeFurniture({
          id: 'fc_altar_rc2',
          type: 'RELIC_CASE',
          name: '황실 어보 성궤 (동편)',
          roomId: 'ROOM_CORE_ALTAR',
          roomName: '제03관 · 중앙 성소 10시대 통합 대제단홀',
          x: Math.round((altarRect.x + altarRect.w - 6.9) * 10) / 10,
          y: Math.round((altarRect.y + 5.5) * 10) / 10,
          w: 3.4,
          h: 2.2,
          icon: '◆',
          inspectSubtitle: '통합 대제단 동편 봉안 진열함',
          inspectDescription: '금박 문양이 새겨진 동편 성궤 하단 보관 서랍을 당겨 살폈다.',
          isContainer: true,
        }),
        makeFurniture({
          id: 'fc_altar_cb1',
          type: 'CABINET',
          name: '종묘 제례 비단 수장장',
          roomId: 'ROOM_CORE_ALTAR',
          roomName: '제03관 · 중앙 성소 10시대 통합 대제단홀',
          x: Math.round((altarRect.x + 3.5) * 10) / 10,
          y: Math.round((altarRect.y + altarRect.h - 6.5) * 10) / 10,
          w: 4.2,
          h: 1.8,
          icon: '◆',
          inspectSubtitle: '백동 경첩이 달린 제례 복식 보관장',
          inspectDescription: '향나무 향이 배어 있는 제례 수장장 내부의 결속 끈과 비단 함을 살폈다.',
          isContainer: true,
        }),
        makeFurniture({
          id: 'fc_altar_mn',
          type: 'MONUMENT',
          name: '10대 시대 연대기 봉안 수칙비',
          roomId: 'ROOM_CORE_ALTAR',
          roomName: '제03관 · 중앙 성소 10시대 통합 대제단홀',
          x: Math.round((altarRect.x + altarRect.w - 7.5) * 10) / 10,
          y: Math.round((altarRect.y + altarRect.h - 6.5) * 10) / 10,
          w: 4.0,
          h: 2.2,
          icon: '◆',
          inspectSubtitle: '제단 좌대 I ~ X 봉안 기준 각인석',
          inspectDescription:
            '좌대 I~VIII에는 석기시대부터 일제강점기까지 각 시대의 진품 사료를, 좌대 IX에는 진정한 역사 위인을, 좌대 X에는 진품 국보 유물을 각 1점씩 봉안하라고 새겨져 있다.',
          isContainer: false,
        }),
      ],
    };
    slotById.set(altarSlot.slotId, { slot: altarSlot, room: coreAltarRoom });

    const wsRect = computeRoomRectInSlot(workshopSlot, 39, 40);
    const wsDoors = buildDoorsForSlot(
      wsRect.x,
      wsRect.y,
      wsRect.w,
      wsRect.h,
      workshopSlot.openSides,
      { mainSide: workshopSlot.mainCorridorSide, addSideCrouchDoors: true }
    );
    const coreWorkshopRoom: SchoolRoom = {
      id: 'ROOM_CORE_WORKSHOP',
      roomNumber: 7,
      name: '제07관 · 중앙 과학 실험 & 도구 공작소',
      shortLabel: '⑦ 과학·공작소',
      x: wsRect.x,
      y: wsRect.y,
      w: wsRect.w,
      h: wsRect.h,
      door: wsDoors.find((d) => d.side === workshopSlot.mainCorridorSide) ?? wsDoors[0],
      doors: wsDoors,
      roomType: 'WORKSHOP',
      bgTileColor: '#16201C',
      borderColor: '#52826B',
      furniture: [
        makeFurniture({
          id: 'fc_ws_lc1',
          type: 'LAB_COUNTER',
          name: '자성 광물 계측 실험대',
          roomId: 'ROOM_CORE_WORKSHOP',
          roomName: '제07관 · 중앙 과학 실험 & 도구 공작소',
          x: Math.round((wsRect.x + 3.4) * 10) / 10,
          y: Math.round((wsRect.y + 4.4) * 10) / 10,
          w: 4.8,
          h: 1.8,
          icon: '⚗️',
          inspectSubtitle: '천연 자철석 및 전자기·시약 반응 실험대',
          inspectDescription:
            '자력 반응 계측기와 시약 플라스크가 놓인 실험대다. 하단 보관함을 수색하고 상판에서 5종 과학 시료를 배합해 직접 실험할 수 있다.',
          isContainer: true,
        }),
        makeFurniture({
          id: 'fc_ws_lc2',
          type: 'LAB_COUNTER',
          name: '집현전 시약·광물 반응 실험대',
          roomId: 'ROOM_CORE_WORKSHOP',
          roomName: '제07관 · 중앙 과학 실험 & 도구 공작소',
          x: Math.round((wsRect.x + wsRect.w * 0.5 - 2.4) * 10) / 10,
          y: Math.round((wsRect.y + 14.8) * 10) / 10,
          w: 4.8,
          h: 1.8,
          icon: '⚗️',
          inspectSubtitle: '전통·근대 과학 시료 합성 및 분광 분석대',
          inspectDescription:
            '가열 버너와 비취 유약·염초·기전 소자가 정돈된 중앙 실험대다. 하단 서랍 수색과 함께 다채로운 화학·물리 실험이 가능하다.',
          isContainer: true,
        }),
        makeFurniture({
          id: 'fc_ws_av1',
          type: 'ANVIL',
          name: '황실 대장간 무쇠 모루',
          roomId: 'ROOM_CORE_WORKSHOP',
          roomName: '제07관 · 중앙 과학 실험 & 도구 공작소',
          x: Math.round((wsRect.x + wsRect.w - 6.8) * 10) / 10,
          y: Math.round((wsRect.y + 4.6) * 10) / 10,
          w: 3.0,
          h: 2.0,
          icon: '◆',
          inspectSubtitle: '단조 망치와 쇠집게가 놓인 작업 모루',
          inspectDescription: '모루 받침목 아래 공구 상자와 금속 부속함을 샅샅이 확인했다.',
          isContainer: true,
        }),
        makeFurniture({
          id: 'fc_ws_cr1',
          type: 'CRATE',
          name: '건조 참나무·장대 적재함',
          roomId: 'ROOM_CORE_WORKSHOP',
          roomName: '제07관 · 중앙 과학 실험 & 도구 공작소',
          x: Math.round((wsRect.x + 3.4) * 10) / 10,
          y: Math.round((wsRect.y + wsRect.h - 6.6) * 10) / 10,
          w: 4.2,
          h: 2.4,
          icon: '◆',
          inspectSubtitle: '인양 도구 제작용 고급 원목 보관 상자',
          inspectDescription: '결이 곧고 단단한 나무 장대들이 쌓인 적재함 내부를 들추어 살폈다.',
          isContainer: true,
        }),
        makeFurniture({
          id: 'fc_ws_cb1',
          type: 'CABINET',
          name: '결속 로프 & 도면 공구장',
          roomId: 'ROOM_CORE_WORKSHOP',
          roomName: '제07관 · 중앙 과학 실험 & 도구 공작소',
          x: Math.round((wsRect.x + wsRect.w - 8.2) * 10) / 10,
          y: Math.round((wsRect.y + wsRect.h - 6.2) * 10) / 10,
          w: 4.8,
          h: 1.8,
          icon: '◆',
          inspectSubtitle: '명주 꼰사와 조립 도면이 수납된 공구 벽장',
          inspectDescription: '여닫이 공구장 문을 열고 선반 구석에 말려 있는 도면과 끈을 조사했다.',
          isContainer: true,
        }),
      ],
    };
    slotById.set(workshopSlot.slotId, { slot: workshopSlot, room: coreWorkshopRoom });

    const libRect = computeRoomRectInSlot(librarySlot, 40, 45);
    const libDoors = buildDoorsForSlot(
      libRect.x,
      libRect.y,
      libRect.w,
      libRect.h,
      librarySlot.openSides,
      { mainSide: librarySlot.mainCorridorSide, addSideCrouchDoors: true }
    );
    const coreLibraryRoom: SchoolRoom = {
      id: 'ROOM_CORE_LIBRARY',
      roomNumber: 8,
      name: '제08관 · 중앙 서고 황실 심층 도서관',
      shortLabel: '⑧ 심층 도서관',
      x: libRect.x,
      y: libRect.y,
      w: libRect.w,
      h: libRect.h,
      door: libDoors.find((d) => d.side === librarySlot.mainCorridorSide) ?? libDoors[0],
      doors: libDoors,
      roomType: 'LIBRARY',
      bgTileColor: '#221B15',
      borderColor: '#9C7A4C',
      furniture: [
        makeFurniture({
          id: 'fc_lib_bs1',
          type: 'BOOKSHELF',
          name: '왕조실록 목판 장서각 (제1열)',
          roomId: 'ROOM_CORE_LIBRARY',
          roomName: '제08관 · 중앙 서고 황실 심층 도서관',
          x: Math.round((libRect.x + libRect.w - 9.8) * 10) / 10,
          y: Math.round((libRect.y + 5.5) * 10) / 10,
          w: 6.2,
          h: 1.6,
          icon: '◆',
          inspectSubtitle: '역대 실록과 의궤가 보관된 대형 서가',
          inspectDescription: '고서들 뒤편의 빈 공간과 서가 하단 받침목 서랍을 열어 확인했다.',
          isContainer: true,
        }),
        makeFurniture({
          id: 'fc_lib_bs2',
          type: 'BOOKSHELF',
          name: '고문서·비문 탁본 서가 (제2열)',
          roomId: 'ROOM_CORE_LIBRARY',
          roomName: '제08관 · 중앙 서고 황실 심층 도서관',
          x: Math.round((libRect.x + 3.6) * 10) / 10,
          y: Math.round((libRect.y + libRect.h - 13.2) * 10) / 10,
          w: 6.2,
          h: 1.6,
          icon: '◆',
          inspectSubtitle: '심층 서고 서남쪽의 금석문 탁본 책장',
          inspectDescription: '제본용 명주실과 탁본첩이 꽂힌 서가 구석을 면밀히 탐색했다.',
          isContainer: true,
        }),
        makeFurniture({
          id: 'fc_lib_dk1',
          type: 'TEACHER_DESK',
          name: '수석 사서 열람 기록대',
          roomId: 'ROOM_CORE_LIBRARY',
          roomName: '제08관 · 중앙 서고 황실 심층 도서관',
          x: Math.round((libRect.x + 3.8) * 10) / 10,
          y: Math.round((libRect.y + libRect.h - 6.0) * 10) / 10,
          w: 4.0,
          h: 1.8,
          icon: '◆',
          inspectSubtitle: '황동 등불이 켜진 사서 색인 책상',
          inspectDescription: '수장고 도서 대출 장부와 열쇠 관리 기록이 담긴 서랍을 조사했다.',
          isContainer: true,
        }),
      ],
    };
    slotById.set(librarySlot.slotId, { slot: librarySlot, room: coreLibraryRoom });

    const exitRect = computeRoomRectInSlot(exitSlot, 24, 22);
    const exitDoorSide: 'NORTH' | 'SOUTH' = exitSlot.mainCorridorSide;
    const exitDoors = buildDoorsForSlot(
      exitRect.x,
      exitRect.y,
      exitRect.w,
      exitRect.h,
      [exitDoorSide]
    );
    const coreExitRoom: SchoolRoom = {
      id: 'ROOM_CORE_EXIT',
      roomNumber: 12,
      name: '제12관 · 황실 봉인 출구실 (열쇠 잠금 출구)',
      shortLabel: '⑫ 봉인 출구실',
      x: exitRect.x,
      y: exitRect.y,
      w: exitRect.w,
      h: exitRect.h,
      door: exitDoors[0],
      doors: exitDoors,
      roomType: 'EXIT_CHAMBER',
      isLockedExitRoom: true,
      bgTileColor: '#261815',
      borderColor: '#D4AF37',
      furniture: [],
    };
    slotById.set(exitSlot.slotId, { slot: exitSlot, room: coreExitRoom });

    // 퍼즐 조각 4개를 모두 모아야 입장할 수 있는 [비밀의 방 26번방] (매 게임마다 무작위 위치로 이동!)
    const s26Rect = computeRoomRectInSlot(secret26Slot, 18, 22);
    const s26DoorSide: 'NORTH' | 'SOUTH' = secret26Slot.mainCorridorSide;
    const s26Doors = buildDoorsForSlot(
      s26Rect.x,
      s26Rect.y,
      s26Rect.w,
      s26Rect.h,
      [s26DoorSide]
    );
    const s26CenterX = Math.round((s26Rect.x + s26Rect.w * 0.5) * 10) / 10;
    const s26MonumentY =
      s26DoorSide === 'NORTH'
        ? Math.round((s26Rect.y + s26Rect.h - 3.8) * 10) / 10
        : Math.round((s26Rect.y + 2.0) * 10) / 10;
    const s26SafeY =
      s26DoorSide === 'NORTH'
        ? Math.round((s26Rect.y + 5.6) * 10) / 10
        : Math.round((s26Rect.y + s26Rect.h - 7.0) * 10) / 10;

    const secretRoom26: SchoolRoom = {
      id: 'ROOM_SECRET_26',
      roomNumber: 26,
      name: '제26관 · 비밀의 방 (26번방 · 퍼즐 4조각 봉인실)',
      shortLabel: '26 비밀의 방',
      x: s26Rect.x,
      y: s26Rect.y,
      w: s26Rect.w,
      h: s26Rect.h,
      door: s26Doors[0],
      doors: s26Doors,
      roomType: 'SECRET_VAULT',
      isLockedSecretRoom: true,
      bgTileColor: '#1E142B',
      borderColor: '#B794F4',
      furniture: [
        makeFurniture({
          id: 'fc_secret26_monument',
          type: 'MONUMENT',
          name: '26번 비밀의 방 · 황실 비록 각인석',
          roomId: 'ROOM_SECRET_26',
          roomName: '제26관 · 비밀의 방 (26번방)',
          x: Math.round((s26CenterX - 1.7) * 10) / 10,
          y: s26MonumentY,
          w: 3.4,
          h: 1.8,
          icon: '◆',
          inspectSubtitle: '4조각 퍼즐을 모두 모은 탐험가만 열람할 수 있는 비밀 비석',
          inspectDescription:
            '“청룡·백호·주작·현무의 네 조각을 하나로 맞춘 자, 숨겨진 26번 비밀의 방의 주인이 되리라. 중앙의 [26번방 황실 비보 금고]에 봉인된 비밀 문제를 풀면 특별한 수호 배지를 하사받으리라.”',
          isContainer: false,
        }),
        makeFurniture({
          id: 'fc_secret26_safe',
          type: 'SAFE',
          name: '26번방 황실 비보 금고 (비밀 문제 보상)',
          roomId: 'ROOM_SECRET_26',
          roomName: '제26관 · 비밀의 방 (26번방)',
          x: Math.round((s26CenterX - 1.2) * 10) / 10,
          y: s26SafeY,
          w: 2.4,
          h: 1.4,
          icon: '🏆',
          inspectSubtitle: '비밀 문제를 풀면 특별 수호 배지를 획득하는 보랏빛 자수정 금고',
          inspectDescription:
            '퍼즐 4조각의 공명으로 열린 26번방 전용 황실 비보 금고다. 금고에 걸린 역사 비밀 문제를 맞히면 26번방만의 특별한 수호 배지 보상을 손에 넣을 수 있다!',
          isContainer: true,
        }),
      ],
    };
    slotById.set(secret26Slot.slotId, { slot: secret26Slot, room: secretRoom26 });

    const rooms: SchoolRoom[] = [
      builtEraHalls[0].room,
      builtEraHalls[1].room,
      coreAltarRoom,
      builtEraHalls[2].room,
      builtEraHalls[3].room,
      builtEraHalls[4].room,
      coreWorkshopRoom,
      coreLibraryRoom,
      builtEraHalls[5].room,
      builtEraHalls[6].room,
      builtEraHalls[7].room,
      coreExitRoom,
      builtEraHalls[8].room,
      builtEraHalls[9].room,
      secretRoom26,
    ];

    // 3. 비대칭 밀실 외곽을 빈틈없이 감싸는 대회랑(Corridors) 및 중앙 대광장 로비 영역 정의
    const corridors: CorridorZone[] = [
      {
        id: 'GRAND_LOBBY',
        name: '황실 수장고 중앙 대광장 (통합 허브)',
        x: 98,
        y: 58,
        w: 46,
        h: 46,
        isLobby: true,
      },
      { id: 'AVE_NORTH_GRAND', name: '북측 시대 통합 대회랑', x: 3, y: 3, w: 234, h: 55 },
      { id: 'GAL_WEST_WING', name: '서측 공작·시대 종단 회랑', x: 3, y: 58, w: 95, h: 46 },
      { id: 'GAL_EAST_WING', name: '동측 서고·시대 종단 회랑', x: 144, y: 58, w: 93, h: 46 },
      { id: 'FORECOURT_EXIT', name: '봉인 출구실 북측 전정 광장', x: 98, y: 104, w: 46, h: 63 },
      { id: 'AVE_SOUTHWEST', name: '남서측 시대 통합 대회랑', x: 3, y: 104, w: 95, h: 63 },
      { id: 'AVE_SOUTHEAST', name: '남동측 시대 통합 대회랑', x: 144, y: 104, w: 93, h: 63 },
    ];

    // 3-2. 중앙 대광장 및 회랑 배치 사물 (어느 15개 방 슬롯 배치와도 충돌하지 않는 안전 구역)
    const corridorFurniture: SchoolFurniture[] = [
      makeFurniture({
        id: 'fl_grand_nb',
        type: 'NOTICE_BOARD',
        name: '10대 시대 통합 대미궁 총람 안내판',
        roomId: 'GRAND_LOBBY',
        roomName: '황실 수장고 중앙 대광장',
        x: 103.5,
        y: 76.0,
        w: 1.6,
        h: 4.2,
        icon: '◆',
        inspectSubtitle: '240m×170m 동적 미궁 15관 구역도 및 열쇠 출구실 안내',
        inspectDescription:
          '게임이 시작될 때마다 15개 모든 방과 아이템의 위치가 새롭게 재배치된다! [⑫ 황실 봉인 출구실]은 심층 도서관 틈새에서 인양한 열쇠로 문을 열어야 내부 탈출 출구로 진입할 수 있으며, [26번 비밀의 방]은 퍼즐 4조각이 필요하다. [M] 키로 전체 도면을 확인하라.',
        isContainer: false,
      }),
      makeFurniture({
        id: 'fl_grand_mn',
        type: 'MONUMENT',
        name: '황실 연대기 수호 서약 대비석',
        roomId: 'GRAND_LOBBY',
        roomName: '황실 수장고 중앙 대광장',
        x: 136.9,
        y: 76.0,
        w: 1.6,
        h: 4.2,
        icon: '◆',
        inspectSubtitle: '흑요석 대좌 위에 세워진 황실 수호 비석',
        inspectDescription:
          '“열 개의 시대를 잇고 만능 인양기로 열쇠를 건져 봉인 출구실을 여는 자, 영원한 역사의 수호자로 기록되리라.” 비석 대좌 하단 보관 틈새를 확인했다.',
        isContainer: true,
      }),
      makeFurniture({
        id: 'fl_grand_pt1',
        type: 'PLANT',
        name: '대광장 북서 청자 분재 화분',
        roomId: 'GRAND_LOBBY',
        roomName: '황실 수장고 중앙 대광장',
        x: 103.5,
        y: 62.5,
        w: 1.8,
        h: 1.8,
        icon: '◆',
        inspectSubtitle: '황실 대광장을 장식하는 대형 청자 화분',
        inspectDescription: '청자 화분 받침목 아래와 자갈 표층 사이를 조심스럽게 살펴보았다.',
        isContainer: true,
      }),
      makeFurniture({
        id: 'fl_grand_pt2',
        type: 'PLANT',
        name: '대광장 북동 백자 매화 화분',
        roomId: 'GRAND_LOBBY',
        roomName: '황실 수장고 중앙 대광장',
        x: 136.7,
        y: 62.5,
        w: 1.8,
        h: 1.8,
        icon: '◆',
        inspectSubtitle: '은은한 향기가 감도는 백자 화분 받침대',
        inspectDescription: '백자 화분 아래 원목 받침대 틈새를 손을 넣어 확인했다.',
        isContainer: true,
      }),
      makeFurniture({
        id: 'fc_corr_bn1',
        type: 'BENCH',
        name: '북서 대회랑 느티나무 장의자',
        roomId: 'CORRIDOR',
        roomName: '북측 시대 통합 대회랑',
        x: 56.0,
        y: 52.8,
        w: 3.8,
        h: 1.2,
        icon: '◆',
        inspectSubtitle: '시대 전시관 사이 휴식용 원목 벤치',
        inspectDescription: '느티나무 장의자 상판 아래 숨겨진 물건이 있는지 조사했다.',
        isContainer: true,
      }),
      makeFurniture({
        id: 'fc_corr_bn2',
        type: 'BENCH',
        name: '북동 대회랑 느티나무 장의자',
        roomId: 'CORRIDOR',
        roomName: '북측 시대 통합 대회랑',
        x: 181.0,
        y: 52.8,
        w: 3.8,
        h: 1.2,
        icon: '◆',
        inspectSubtitle: '북동 회랑 벽면의 고재 벤치',
        inspectDescription: '장의자 다리 이음새와 하단 받침목 사이를 살폈다.',
        isContainer: true,
      }),
      makeFurniture({
        id: 'fc_corr_wc1',
        type: 'WATER_COOLER',
        name: '남서 대회랑 청동 급수대',
        roomId: 'CORRIDOR',
        roomName: '남서측 시대 통합 대회랑',
        x: 39.2,
        y: 107.2,
        w: 1.4,
        h: 2.2,
        icon: '◆',
        inspectSubtitle: '회랑 교차로의 청동 음수 설비',
        inspectDescription: '청동 급수대 하단 배관 점검함을 열어 내부를 확인했다.',
        isContainer: true,
      }),
      makeFurniture({
        id: 'fc_corr_dp1',
        type: 'DISPLAY_CASE',
        name: '남측 대회랑 특별 보관함',
        roomId: 'CORRIDOR',
        roomName: '남측 시대 통합 대회랑',
        x: 108.0,
        y: 107.0,
        w: 2.4,
        h: 2.2,
        icon: '◆',
        inspectSubtitle: '남측 대통로의 황동 장식 진열장',
        inspectDescription: '남측 대통로 진열장 하단의 예비 보관 서랍을 열어 수색했다.',
        isContainer: true,
      }),
      makeFurniture({
        id: 'fc_lobby_crouch_safe',
        type: 'SAFE',
        name: '비밀 숙이기 금고 (황실 어보함)',
        roomId: 'GRAND_LOBBY',
        roomName: '황실 수장고 중앙 대광장 · 비밀 숙이기 보물고',
        x: 120.2,
        y: 62.35,
        w: 1.6,
        h: 1.0,
        icon: '◆',
        inspectSubtitle: '낮은 석조 개구멍을 숙여 통과해야 닿을 수 있는 비밀 금고',
        inspectDescription:
          '낮은 천장 아래 몸을 숙여 기어 들어온 탐험가만이 열 수 있는 황실 비밀 예비 금고다. 내부 보관함을 꼼꼼히 조사했다.',
        isContainer: true,
      }),
    ];

    const allFurniture: SchoolFurniture[] = [
      ...rooms.flatMap((r) => r.furniture),
      ...corridorFurniture,
    ];

    // 4. 핵심 7대 랜드마크 지물 위치 및 충돌 경계 — 모두 랜덤 배치된 방 좌표 기준 동적 계산!
    const altarCenterX = Math.round((altarRect.x + altarRect.w * 0.5) * 10) / 10;
    const altarCenterY = Math.round((altarRect.y + 10.2) * 10) / 10;
    const altarPos = new Coordinate2D(altarCenterX, altarCenterY);
    const altarBounds: WallSegment = {
      x: Math.round((altarCenterX - 3.2) * 10) / 10,
      y: Math.round((altarCenterY - 0.9) * 10) / 10,
      w: 6.4,
      h: 1.8,
    };

    const wbCenterX = Math.round((wsRect.x + wsRect.w * 0.5) * 10) / 10;
    const wbCenterY = Math.round((wsRect.y + 9.2) * 10) / 10;
    const workbenchPos = new Coordinate2D(wbCenterX, wbCenterY);
    const workbenchBounds: WallSegment = {
      x: Math.round((wbCenterX - 1.7) * 10) / 10,
      y: Math.round((wbCenterY - 1.1) * 10) / 10,
      w: 3.4,
      h: 2.2,
    };

    const bsCenterX = Math.round((libRect.x + libRect.w * 0.3) * 10) / 10;
    const bsCenterY = Math.round((libRect.y + 8.5) * 10) / 10;
    const bookshelfPos = new Coordinate2D(bsCenterX, bsCenterY);
    const bookshelfBounds: WallSegment = {
      x: Math.round((bsCenterX - 1.9) * 10) / 10,
      y: Math.round((bsCenterY - 0.9) * 10) / 10,
      w: 3.8,
      h: 1.8,
    };

    const gapCenterX = Math.round((libRect.x + libRect.w - 6.0) * 10) / 10;
    const gapCenterY = Math.round((libRect.y + libRect.h - 5.5) * 10) / 10;
    const narrowGapPos = new Coordinate2D(gapCenterX, gapCenterY);
    const narrowGapBounds: WallSegment = {
      x: Math.round((gapCenterX - 1.7) * 10) / 10,
      y: Math.round((gapCenterY - 1.0) * 10) / 10,
      w: 3.4,
      h: 2.0,
    };

    const exitCenterX = Math.round((exitRect.x + exitRect.w * 0.5) * 10) / 10;
    const exitDoorY =
      exitDoorSide === 'NORTH' ? exitRect.y : Math.round((exitRect.y + exitRect.h) * 10) / 10;
    const exitDoorPos = new Coordinate2D(exitCenterX, exitDoorY);
    const exitDoorBounds: WallSegment = {
      x: Math.round((exitCenterX - 2.2) * 10) / 10,
      y: Math.round((exitDoorY - 0.4) * 10) / 10,
      w: 4.4,
      h: 0.8,
    };

    const exitGateY =
      exitDoorSide === 'NORTH'
        ? Math.round((exitRect.y + exitRect.h - 6.5) * 10) / 10
        : Math.round((exitRect.y + 6.5) * 10) / 10;
    const exitGatePos = new Coordinate2D(exitCenterX, exitGateY);
    const exitGateBounds: WallSegment = {
      x: Math.round((exitCenterX - 2.4) * 10) / 10,
      y: Math.round((exitGateY - 1.2) * 10) / 10,
      w: 4.8,
      h: 2.4,
    };

    const s26DoorY =
      s26DoorSide === 'NORTH' ? s26Rect.y : Math.round((s26Rect.y + s26Rect.h) * 10) / 10;
    const secretRoomDoorPos = new Coordinate2D(s26CenterX, s26DoorY);
    const secretRoomDoorBounds: WallSegment = {
      x: Math.round((s26CenterX - 2.2) * 10) / 10,
      y: Math.round((s26DoorY - 0.4) * 10) / 10,
      w: 4.4,
      h: 0.8,
    };

    // 플레이어 시작 위치: 중앙 대광장 정중앙
    const playerSpawn = new Coordinate2D(121.0, 81.0);

    // 5. 외벽 + 15개 밀실 경계벽 + 밀실 내부 미로 격벽
    const walls: WallSegment[] = [
      { x: 2.6, y: 2.6, w: 234.8, h: 0.8, kind: 'OUTER' },
      { x: 2.6, y: 166.6, w: 234.8, h: 0.8, kind: 'OUTER' },
      { x: 2.6, y: 2.6, w: 0.8, h: 164.8, kind: 'OUTER' },
      { x: 236.6, y: 2.6, w: 0.8, h: 164.8, kind: 'OUTER' },
    ];

    for (const r of rooms) {
      walls.push(...buildRoomPerimeterWalls(r, mapWidthMeters, mapHeightMeters));
    }

    for (const eh of builtEraHalls) {
      walls.push(...eh.internalWalls);
    }

    // 코어 3개 성소 내부 장식 열주·미로 격벽 + 중앙 2.6m 채굴 단축 벽돌 (동적 방 좌표 기준)
    const altarColL = Math.round((altarRect.x + altarRect.w * 0.24) * 10) / 10;
    const altarColR = Math.round((altarRect.x + altarRect.w * 0.76 - 0.8) * 10) / 10;
    const altarMidY = Math.round((altarRect.y + altarRect.h * 0.56) * 10) / 10;

    const wsColL = Math.round((wsRect.x + wsRect.w * 0.26) * 10) / 10;
    const wsColR = Math.round((wsRect.x + wsRect.w * 0.74 - 0.7) * 10) / 10;
    const wsMidY = Math.round((wsRect.y + wsRect.h * 0.56) * 10) / 10;

    const libWallNY = Math.round((libRect.y + libRect.h * 0.33) * 10) / 10;
    const libWallNX0 = Math.round((libRect.x + 1.0) * 10) / 10;
    const libWallNSpan = Math.max(8.0, Math.round((libRect.w * 0.44) * 10) / 10);
    const libWallNSeg = Math.round(((libWallNSpan - 2.6) / 2) * 10) / 10;
    const libBrickNX = Math.round((libWallNX0 + libWallNSeg) * 10) / 10;

    const libWallSY = Math.round((libRect.y + libRect.h * 0.72) * 10) / 10;
    const libWallSSpan = Math.max(8.0, Math.round((libRect.w * 0.44) * 10) / 10);
    const libWallSX0 = Math.round((libRect.x + libRect.w - 1.0 - libWallSSpan) * 10) / 10;
    const libWallSSeg = Math.round(((libWallSSpan - 2.6) / 2) * 10) / 10;
    const libBrickSX = Math.round((libWallSX0 + libWallSSeg) * 10) / 10;

    const coreInternalWalls: WallSegment[] = [
      // 통합 대제단홀 좌우 성소 열주벽
      { x: altarColL, y: Math.round((altarMidY - 7.5) * 10) / 10, w: 0.8, h: 6.2, kind: 'INTERNAL' },
      { x: altarColL, y: Math.round((altarMidY + 1.3) * 10) / 10, w: 0.8, h: 6.2, kind: 'INTERNAL' },
      { x: altarColR, y: Math.round((altarMidY - 7.5) * 10) / 10, w: 0.8, h: 6.2, kind: 'INTERNAL' },
      { x: altarColR, y: Math.round((altarMidY + 1.3) * 10) / 10, w: 0.8, h: 6.2, kind: 'INTERNAL' },
      // 과학·공작소 작업 구획 격벽
      { x: wsColL, y: Math.round((wsMidY - 6.2) * 10) / 10, w: 0.7, h: 4.9, kind: 'INTERNAL' },
      { x: wsColL, y: Math.round((wsMidY + 1.3) * 10) / 10, w: 0.7, h: 4.9, kind: 'INTERNAL' },
      { x: wsColR, y: Math.round((wsMidY - 6.2) * 10) / 10, w: 0.7, h: 4.9, kind: 'INTERNAL' },
      { x: wsColR, y: Math.round((wsMidY + 1.3) * 10) / 10, w: 0.7, h: 4.9, kind: 'INTERNAL' },
      // 심층 도서관 서고 미로 격벽
      { x: libWallNX0, y: libWallNY, w: libWallNSeg, h: 0.7, kind: 'INTERNAL' },
      { x: Math.round((libBrickNX + 2.6) * 10) / 10, y: libWallNY, w: libWallNSeg, h: 0.7, kind: 'INTERNAL' },
      { x: libWallSX0, y: libWallSY, w: libWallSSeg, h: 0.7, kind: 'INTERNAL' },
      { x: Math.round((libBrickSX + 2.6) * 10) / 10, y: libWallSY, w: libWallSSeg, h: 0.7, kind: 'INTERNAL' },
      // 중앙 대광장 북측 [비밀 숙이기 보물고] (시작 지점 정면 12m · [X/Ctrl] 숙여 진입!)
      { x: 117.5, y: 61.5, w: 7.0, h: 0.7, kind: 'INTERNAL' },
      { x: 117.5, y: 61.5, w: 0.7, h: 6.5, kind: 'INTERNAL' },
      { x: 123.8, y: 61.5, w: 0.7, h: 6.5, kind: 'INTERNAL' },
      { x: 117.5, y: 67.3, w: 2.0, h: 0.7, kind: 'INTERNAL' },
      {
        x: 119.5,
        y: 67.3,
        w: 3.0,
        h: 0.85,
        kind: 'LOW_ARCH',
        label: '비밀 보물고 · 숙이기 통로 [X/Ctrl]',
      },
      { x: 122.5, y: 67.3, w: 2.0, h: 0.7, kind: 'INTERNAL' },
      // 중앙 대광장 남측 [비밀 숙이기 발굴실] (시작 지점 후면 11m · [X/Ctrl] 숙여 진입!)
      { x: 117.5, y: 98.3, w: 7.0, h: 0.7, kind: 'INTERNAL' },
      { x: 117.5, y: 92.5, w: 0.7, h: 6.5, kind: 'INTERNAL' },
      { x: 123.8, y: 92.5, w: 0.7, h: 6.5, kind: 'INTERNAL' },
      { x: 117.5, y: 92.5, w: 2.0, h: 0.7, kind: 'INTERNAL' },
      {
        x: 119.5,
        y: 92.4,
        w: 3.0,
        h: 0.85,
        kind: 'LOW_ARCH',
        label: '비밀 발굴실 · 숙이기 통로 [X/Ctrl]',
      },
      { x: 122.5, y: 92.5, w: 2.0, h: 0.7, kind: 'INTERNAL' },
    ];

    // 곡괭이로 파괴하면 실제 물리 충돌(obstacles)이 사라져 지름길이 열리는 비밀 단축 통로 벽돌
    const shortcutBrickSpecs: Array<{
      id: string;
      name: string;
      roomId: string;
      roomName: string;
      hidingSpotName: string;
      x: number;
      y: number;
      bounds: WallSegment;
    }> = [
      {
        id: `${stageId}_SHORTCUT_ALTAR_W`,
        name: '대제단 서측 열주 비밀 단축 벽돌',
        roomId: 'ROOM_CORE_ALTAR',
        roomName: '제03관 · 중앙 성소 10시대 통합 대제단홀',
        hidingSpotName: '통합 대제단홀 서측 열주 중앙 균열벽',
        x: Math.round((altarColL + 0.4) * 10) / 10,
        y: altarMidY,
        bounds: { x: Math.round((altarColL - 0.2) * 10) / 10, y: Math.round((altarMidY - 1.3) * 10) / 10, w: 1.2, h: 2.6 },
      },
      {
        id: `${stageId}_SHORTCUT_ALTAR_E`,
        name: '대제단 동측 열주 비밀 단축 벽돌',
        roomId: 'ROOM_CORE_ALTAR',
        roomName: '제03관 · 중앙 성소 10시대 통합 대제단홀',
        hidingSpotName: '통합 대제단홀 동측 열주 중앙 균열벽',
        x: Math.round((altarColR + 0.4) * 10) / 10,
        y: altarMidY,
        bounds: { x: Math.round((altarColR - 0.2) * 10) / 10, y: Math.round((altarMidY - 1.3) * 10) / 10, w: 1.2, h: 2.6 },
      },
      {
        id: `${stageId}_SHORTCUT_WORKSHOP_W`,
        name: '과학·공작소 서편 격벽 단축 벽돌',
        roomId: 'ROOM_CORE_WORKSHOP',
        roomName: '제07관 · 중앙 과학 실험 & 도구 공작소',
        hidingSpotName: '공작소 서측 격벽 지름길 통로',
        x: Math.round((wsColL + 0.35) * 10) / 10,
        y: wsMidY,
        bounds: { x: Math.round((wsColL - 0.25) * 10) / 10, y: Math.round((wsMidY - 1.3) * 10) / 10, w: 1.2, h: 2.6 },
      },
      {
        id: `${stageId}_SHORTCUT_WORKSHOP_E`,
        name: '과학·공작소 동편 격벽 단축 벽돌',
        roomId: 'ROOM_CORE_WORKSHOP',
        roomName: '제07관 · 중앙 과학 실험 & 도구 공작소',
        hidingSpotName: '공작소 동측 격벽 지름길 통로',
        x: Math.round((wsColR + 0.35) * 10) / 10,
        y: wsMidY,
        bounds: { x: Math.round((wsColR - 0.25) * 10) / 10, y: Math.round((wsMidY - 1.3) * 10) / 10, w: 1.2, h: 2.6 },
      },
      {
        id: `${stageId}_SHORTCUT_LIBRARY_N`,
        name: '심층 도서관 북서 서가 단축 벽돌',
        roomId: 'ROOM_CORE_LIBRARY',
        roomName: '제08관 · 중앙 서고 황실 심층 도서관',
        hidingSpotName: '심층 도서관 제1격벽 중앙 균열 통로',
        x: Math.round((libBrickNX + 1.3) * 10) / 10,
        y: Math.round((libWallNY + 0.35) * 10) / 10,
        bounds: { x: libBrickNX, y: Math.round((libWallNY - 0.25) * 10) / 10, w: 2.6, h: 1.2 },
      },
      {
        id: `${stageId}_SHORTCUT_LIBRARY_S`,
        name: '심층 도서관 틈새 직통 단축 벽돌',
        roomId: 'ROOM_CORE_LIBRARY',
        roomName: '제08관 · 중앙 서고 황실 심층 도서관',
        hidingSpotName: '심층 도서관 제2격벽 협소한 틈새 직통로',
        x: Math.round((libBrickSX + 1.3) * 10) / 10,
        y: Math.round((libWallSY + 0.35) * 10) / 10,
        bounds: { x: libBrickSX, y: Math.round((libWallSY - 0.25) * 10) / 10, w: 2.6, h: 1.2 },
      },
    ];

    // 외곽 종단 갤러리 바리케이드 2곳 (인접 두 방의 실제 벽 경계 사이에 자동 정렬)
    const addCorridorBlockadeIfSafe = (
      leftSlotId: string,
      rightSlotId: string,
      brickId: string,
      brickName: string,
      corrName: string,
      spotName: string,
      preferNearBottom: boolean
    ) => {
      const leftEntry = slotById.get(leftSlotId);
      const rightEntry = slotById.get(rightSlotId);
      if (!leftEntry || !rightEntry) return;
      const rL = leftEntry.room;
      const rR = rightEntry.room;
      const gapX0 = Math.round((rL.x + rL.w + 0.4) * 10) / 10;
      const gapX1 = Math.round((rR.x - 0.4) * 10) / 10;
      const gapW = gapX1 - gapX0;
      if (gapW < 4.6 || gapW > 16.0) return;

      const overlapY0 = Math.max(rL.y, rR.y) + 4.5;
      const overlapY1 = Math.min(rL.y + rL.h, rR.y + rR.h) - 4.5;
      if (overlapY1 - overlapY0 < 6.0) return;

      const candidateY = preferNearBottom ? overlapY1 - 2.0 : overlapY0 + 2.0;
      // 인접 방의 EAST/WEST 문과 최소 4.5m 이상 떨어져 있는지 검증
      for (const d of [...rL.doors, ...rR.doors]) {
        if (d.side === 'EAST' || d.side === 'WEST') {
          if (Math.abs(candidateY - (d.y + d.h * 0.5)) < 4.8) return;
        }
      }

      const sideW = Math.round(((gapW - 2.6) / 2) * 10) / 10;
      if (sideW < 0.8) return;
      const brickX = Math.round((gapX0 + sideW) * 10) / 10;
      const y = Math.round(candidateY * 10) / 10;

      coreInternalWalls.push(
        { x: gapX0, y, w: sideW, h: 0.8, kind: 'BLOCKADE' },
        { x: Math.round((brickX + 2.6) * 10) / 10, y, w: sideW, h: 0.8, kind: 'BLOCKADE' }
      );
      shortcutBrickSpecs.push({
        id: brickId,
        name: brickName,
        roomId: 'CORRIDOR',
        roomName: corrName,
        hidingSpotName: spotName,
        x: Math.round((brickX + 1.3) * 10) / 10,
        y: Math.round((y + 0.4) * 10) / 10,
        bounds: { x: brickX, y: Math.round((y - 0.2) * 10) / 10, w: 2.6, h: 1.2 },
      });
    };

    addCorridorBlockadeIfSafe(
      'S01',
      'S02',
      `${stageId}_SHORTCUT_GAL_NW`,
      '북서 종단 갤러리 개통 벽돌문',
      '북측 시대 통합 대회랑',
      '서측 외곽 종단 갤러리 봉쇄 중앙 벽돌',
      true
    );
    addCorridorBlockadeIfSafe(
      'S14',
      'S15',
      `${stageId}_SHORTCUT_GAL_SE`,
      '남동 종단 갤러리 개통 벽돌문',
      '남동측 시대 통합 대회랑',
      '동측 외곽 종단 갤러리 봉쇄 중앙 벽돌',
      false
    );

    walls.push(...coreInternalWalls);

    const obstacles: WallSegment[] = [
      ...allFurniture.map((f) => ({ x: f.x, y: f.y, w: f.w, h: f.h })),
      altarBounds,
      workbenchBounds,
      narrowGapBounds,
      bookshelfBounds,
      exitGateBounds,
      ...shortcutBrickSpecs.map((sb) => sb.bounds),
    ];

    const allRoomDoorCenters = rooms.flatMap((r) =>
      r.doors.map((d) => ({ x: d.x + d.w * 0.5, y: d.y + d.h * 0.5 }))
    );

    const collidesWithSolids = (cx: number, cy: number, margin: number): boolean => {
      for (const rect of [...walls, ...obstacles, exitDoorBounds, secretRoomDoorBounds]) {
        const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
        const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
        const dx = cx - closestX;
        const dy = cy - closestY;
        if (dx * dx + dy * dy < margin * margin) return true;
      }
      return false;
    };

    const isInsideSoccerPitch = (cx: number, cy: number, pad = 1.0): boolean => {
      const g = SOCCER_GOAL_9_14;
      return (
        cx >= g.pitchX - pad &&
        cx <= g.pitchX + g.pitchW + pad &&
        cy >= g.pitchY - pad &&
        cy <= g.pitchY + g.pitchH + pad
      );
    };

    const isNearAnyDoor = (cx: number, cy: number, doorMargin = 3.5): boolean => {
      for (const dc of allRoomDoorCenters) {
        if (Math.hypot(cx - dc.x, cy - dc.y) < doorMargin) return true;
      }
      return false;
    };

    // 6. 핵심 7대 고정 지물 등록 (동적 방 위치 연동)
    const placedObjects: PlacedRoomObject[] = [
      {
        id: 'WORKBENCH',
        type: 'WORKBENCH',
        name: '황실 만능 도구 공작대',
        position: workbenchPos,
        bounds: workbenchBounds,
        isCollected: false,
        interactionDistanceMeters: 3.2,
        roomId: 'ROOM_CORE_WORKSHOP',
        roomName: '제07관 · 중앙 과학 실험 & 도구 공작소',
        hidingSpotName: `${workshopSlot.regionLabel} · 과학·공작소 작업 구역`,
        isDiscovered: false,
      },
      {
        id: 'ALTAR',
        type: 'ALTAR',
        name: '10대 시대 통합 복원 대제단',
        position: altarPos,
        bounds: altarBounds,
        isCollected: false,
        interactionDistanceMeters: 3.4,
        roomId: 'ROOM_CORE_ALTAR',
        roomName: '제03관 · 중앙 성소 10시대 통합 대제단홀',
        hidingSpotName: `${altarSlot.regionLabel} · 통합 대제단 성소`,
        isDiscovered: false,
      },
      {
        id: 'NARROW_GAP',
        type: 'NARROW_GAP',
        name: '심층 서고 협소한 석벽 틈새 (마스터 열쇠 은닉처)',
        position: narrowGapPos,
        bounds: narrowGapBounds,
        isCollected: false,
        interactionDistanceMeters: 3.0,
        roomId: 'ROOM_CORE_LIBRARY',
        roomName: '제08관 · 중앙 서고 황실 심층 도서관',
        hidingSpotName: `${librarySlot.regionLabel} · 심층 도서관 서가 격벽 뒤 균열`,
        isDiscovered: false,
      },
      {
        id: 'LIBRARY_BOOKSHELF',
        type: 'BOOKSHELF',
        name: '황실 공작 비전서 독서대',
        position: bookshelfPos,
        bounds: bookshelfBounds,
        isCollected: false,
        interactionDistanceMeters: 2.9,
        roomId: 'ROOM_CORE_LIBRARY',
        roomName: '제08관 · 중앙 서고 황실 심층 도서관',
        hidingSpotName: `${librarySlot.regionLabel} · 심층 도서관 열람석`,
        isDiscovered: true,
      },
      {
        id: 'EXIT_ROOM_DOOR',
        type: 'LOCKED_DOOR',
        name: '황실 봉인 출구실 잠금 철문 (마스터 열쇠 필요)',
        position: exitDoorPos,
        bounds: exitDoorBounds,
        isCollected: false,
        interactionDistanceMeters: 3.2,
        roomId: 'ROOM_CORE_EXIT',
        roomName: '제12관 · 황실 봉인 출구실',
        hidingSpotName: `${exitSlot.regionLabel} · 황실 봉인 출구실 청동 봉인문`,
        isDiscovered: true,
      },
      {
        id: 'EXIT_GATE',
        type: 'EXIT_GATE',
        name: '시공간 통합 탈출 대정문 (최종 출구)',
        position: exitGatePos,
        bounds: exitGateBounds,
        isCollected: false,
        interactionDistanceMeters: 3.2,
        roomId: 'ROOM_CORE_EXIT',
        roomName: '제12관 · 황실 봉인 출구실',
        hidingSpotName: `${exitSlot.regionLabel} · 황실 봉인 출구실 내부 최종 탈출 대정문`,
        isDiscovered: true,
      },
      {
        id: 'SECRET_ROOM_26_DOOR',
        type: 'SECRET_ROOM_DOOR',
        name: '26번방 비밀의 방 봉인문 (퍼즐 4조각 필요)',
        position: secretRoomDoorPos,
        bounds: secretRoomDoorBounds,
        isCollected: false,
        interactionDistanceMeters: 3.2,
        roomId: 'ROOM_SECRET_26',
        roomName: '제26관 · 비밀의 방 (26번방)',
        hidingSpotName: `${secret26Slot.regionLabel} · 26번 비밀의 방 입구`,
        isDiscovered: true,
      },
    ];

    const isTooCloseToPlaced = (cx: number, cy: number, minDist: number): boolean => {
      for (const p of placedObjects) {
        if (Math.hypot(cx - p.position.x, cy - p.position.y) < minDist) return true;
      }
      return false;
    };

    const isInsideAnyRoom = (cx: number, cy: number, pad = 0.6): boolean => {
      for (const r of rooms) {
        if (
          cx >= r.x - pad &&
          cx <= r.x + r.w + pad &&
          cy >= r.y - pad &&
          cy <= r.y + r.h + pad
        ) {
          return true;
        }
      }
      return false;
    };

    // 방 내부의 무작위 안전 좌표 샘플러 (벽·가구·문·기존 아이템과 절대 겹치지 않음!)
    const sampleSafePointInRoom = (
      room: SchoolRoom,
      clearance = 1.0,
      minItemSpacing = 2.0,
      fallbackSpots: Array<{ x: number; y: number }> = []
    ): { x: number; y: number } => {
      const margin = Math.max(2.2, clearance + 1.2);
      const minX = room.x + margin;
      const maxX = room.x + room.w - margin;
      const minY = room.y + margin;
      const maxY = room.y + room.h - margin;

      if (maxX > minX && maxY > minY) {
        for (let attempt = 0; attempt < 90; attempt++) {
          const tx = Math.round((minX + rng() * (maxX - minX)) * 10) / 10;
          const ty = Math.round((minY + rng() * (maxY - minY)) * 10) / 10;
          if (collidesWithSolids(tx, ty, clearance)) continue;
          if (isNearAnyDoor(tx, ty, 3.6)) continue;
          if (isTooCloseToPlaced(tx, ty, minItemSpacing)) continue;
          return { x: tx, y: ty };
        }
      }

      for (const fb of shuffleArray(fallbackSpots, rng)) {
        if (
          !collidesWithSolids(fb.x, fb.y, Math.max(0.75, clearance - 0.15)) &&
          !isNearAnyDoor(fb.x, fb.y, 2.8) &&
          !isTooCloseToPlaced(fb.x, fb.y, Math.max(1.2, minItemSpacing - 0.6))
        ) {
          return { x: fb.x, y: fb.y };
        }
      }

      const cx = Math.round((room.x + room.w * 0.5) * 10) / 10;
      const cy = Math.round((room.y + room.h * 0.5) * 10) / 10;
      for (let rad = 0; rad <= 12; rad += 1.2) {
        for (let a = 0; a < 12; a++) {
          const ang = (a / 12) * Math.PI * 2;
          const tx = Math.round(Math.max(minX, Math.min(maxX, cx + Math.cos(ang) * rad)) * 10) / 10;
          const ty = Math.round(Math.max(minY, Math.min(maxY, cy + Math.sin(ang) * rad)) * 10) / 10;
          if (!collidesWithSolids(tx, ty, 0.85) && !isNearAnyDoor(tx, ty, 2.6)) {
            return { x: tx, y: ty };
          }
        }
      }
      return { x: cx, y: cy };
    };

    const isInsideGrandLobby = (cx: number, cy: number, pad = 0.6): boolean =>
      cx >= 98 - pad && cx <= 144 + pad && cy >= 58 - pad && cy <= 104 + pad;

    // 열린 회랑/대광장 구역 내 무작위 안전 좌표 샘플러
    const sampleSafePointInBoxes = (
      boxes: Array<{ x0: number; y0: number; x1: number; y1: number; label: string }>,
      clearance = 1.0,
      minItemSpacing = 2.4,
      opts?: {
        allowInsideLobby?: boolean;
        minSpawnDist?: number;
        maxSpawnDist?: number;
        doorMargin?: number;
      }
    ): { x: number; y: number; label: string } | null => {
      const minSpawnDist = opts?.minSpawnDist ?? 4.6;
      const maxSpawnDist = opts?.maxSpawnDist ?? Infinity;
      const doorMargin = opts?.doorMargin ?? 3.8;
      const shuffledBoxes = shuffleArray(boxes, rng);

      for (let attempt = 0; attempt < 160; attempt++) {
        const box = shuffledBoxes[attempt % shuffledBoxes.length];
        if (!box || box.x1 <= box.x0 || box.y1 <= box.y0) continue;
        const tx = Math.round((box.x0 + rng() * (box.x1 - box.x0)) * 10) / 10;
        const ty = Math.round((box.y0 + rng() * (box.y1 - box.y0)) * 10) / 10;
        const distSpawn = Math.hypot(tx - playerSpawn.x, ty - playerSpawn.y);
        if (distSpawn < minSpawnDist || distSpawn > maxSpawnDist) continue;
        if (isInsideAnyRoom(tx, ty, 0.9)) continue;
        if (!opts?.allowInsideLobby && isInsideGrandLobby(tx, ty, 0.6)) continue;
        if (isInsideSoccerPitch(tx, ty, 1.4)) continue;
        if (collidesWithSolids(tx, ty, clearance)) continue;
        if (isNearAnyDoor(tx, ty, doorMargin)) continue;
        if (isTooCloseToPlaced(tx, ty, minItemSpacing)) continue;
        return { x: tx, y: ty, label: box.label };
      }
      return null;
    };

    const findSafeSpot = (baseX: number, baseY: number, clearance: number): { x: number; y: number } => {
      if (!collidesWithSolids(baseX, baseY, clearance) && !isInsideSoccerPitch(baseX, baseY, 1.2)) {
        return { x: Math.round(baseX * 10) / 10, y: Math.round(baseY * 10) / 10 };
      }
      for (let r = 1.0; r <= 12.0; r += 1.0) {
        for (let a = 0; a < 16; a++) {
          const ang = (a / 16) * Math.PI * 2;
          const tx = Math.round(Math.max(5, Math.min(mapWidthMeters - 5, baseX + Math.cos(ang) * r)) * 10) / 10;
          const ty = Math.round(Math.max(5, Math.min(mapHeightMeters - 5, baseY + Math.sin(ang) * r)) * 10) / 10;
          if (
            !collidesWithSolids(tx, ty, clearance) &&
            !isInsideSoccerPitch(tx, ty, 1.2) &&
            !isNearAnyDoor(tx, ty, 2.8)
          ) {
            return { x: tx, y: ty };
          }
        }
      }
      return { x: Math.round(baseX * 10) / 10, y: Math.round(baseY * 10) / 10 };
    };

    // 7. 10대 시대 전시관(Zone 1~10) 각각에 해당 시대의 역사 오브젝트 15종(총 150종) 무작위 배치!
    for (const eh of builtEraHalls) {
      const zoneNum = eh.room.eraZoneNumber!;
      const zoneObjects = shuffleArray(ERA_ZONE_OBJECTS[zoneNum] || [], rng);
      const zoneContainers = shuffleArray(
        eh.room.furniture.filter((f) => f.isContainer),
        rng
      );

      // 9개는 해당 시대 전시관의 무작위 가구 컨테이너 내부에 은닉
      const containerCount = Math.min(zoneContainers.length, 9, zoneObjects.length);
      for (let i = 0; i < containerCount; i++) {
        const obj = zoneObjects[i];
        zoneContainers[i].hiddenPayload = {
          id: obj.objectId,
          payloadType: 'HISTORICAL_OBJECT',
          name: obj.nameKo,
          data: obj,
          isCollected: false,
        };
      }

      // 나머지 6개는 이동된 전시관 내부의 매 게임 무작위 바닥 좌표에 배치 (절반은 채굴 광맥, 절반은 은닉 메달리온)
      const relicOreVariants: BlockVariant[] = shuffleArray(
        ['GOLD_ORE', 'JADE_VEIN', 'AMBER_FOSSIL'] as BlockVariant[],
        rng
      );
      const remainingObjects = zoneObjects.slice(containerCount);
      for (let j = 0; j < remainingObjects.length; j++) {
        const obj = remainingObjects[j];
        const pt = sampleSafePointInRoom(eh.room, 1.0, 2.1, eh.floorSpots);
        const encaseInOre = j < 3;
        const relicVariant = relicOreVariants[j % relicOreVariants.length];

        placedObjects.push({
          id: obj.objectId,
          type: 'HISTORICAL_OBJECT',
          name: obj.nameKo,
          position: new Coordinate2D(pt.x, pt.y),
          data: obj,
          isCollected: false,
          interactionDistanceMeters: 2.35,
          roomId: eh.room.id,
          roomName: eh.room.name,
          hidingSpotName: `${eh.room.shortLabel} 내부 무작위 은닉처 #${j + 1}`,
          isDiscovered: encaseInOre,
          blockEncased: encaseInOre
            ? { hp: 3, maxHp: 3, variant: relicVariant }
            : undefined,
        });
      }

      // 각 시대 전시관마다 원목 벌목·광맥 채굴·고대 토기·공명 수정 발굴 노드 5개를 무작위 위치에 배치!
      const timberNames = [
        '단단한 참나무 심재 기둥',
        '곧은 소나무 육송 장대',
        '자작나무 백피 통나무봉',
        '대나무 탄성 지지 장대',
        '느티나무 고재 중심봉',
      ];
      const cordNames = [
        '호박 보존 고대 삼베줄',
        '등나무 질긴 넝쿨 섬유',
        '고분 출토 명주 꼬임줄',
        '질긴 칡껍질 결속끈',
      ];
      const magnetNames = [
        '천연 자철석 자성 핵',
        '운철 별조각 자성 원석',
        '적철·자철 합금 자석편',
      ];

      const hallNodePlans = shuffleArray(
        [
          {
            variant: (zoneNum % 2 === 1 ? 'ANCIENT_TIMBER' : 'BIRCH_TIMBER') as BlockVariant,
            hp: 2,
            matRole: 'ROD' as const,
            matName: timberNames[(zoneNum - 1) % timberNames.length],
            matHint: '수장고 원목 기둥을 벌목해 얻은 곧고 단단한 나무 지지대',
          },
          {
            variant: 'SEALED_URN' as BlockVariant,
            hp: 1,
          },
          {
            variant: (zoneNum % 2 === 1 ? 'IRON_MAGNETITE' : 'AMBER_FOSSIL') as BlockVariant,
            hp: 3,
            ...(zoneNum % 3 === 0
              ? {
                  matRole: (zoneNum % 2 === 1 ? 'MAGNET' : 'CORD') as 'MAGNET' | 'CORD',
                  matName:
                    zoneNum % 2 === 1
                      ? magnetNames[zoneNum % magnetNames.length]
                      : cordNames[zoneNum % cordNames.length],
                  matHint: '시대 전시관 광맥·화석층을 채굴하여 얻은 귀한 공작 재료',
                }
              : {}),
          },
          {
            variant: (zoneNum % 2 === 1
              ? 'CRYSTAL_BEACON'
              : zoneNum % 4 === 0
              ? 'OBSIDIAN_CRUST'
              : 'JADE_VEIN') as BlockVariant,
            hp: zoneNum % 4 === 0 ? 4 : 3,
          },
          {
            variant: (zoneNum % 3 === 1 ? 'WOOD_CRATE' : 'STONE') as BlockVariant,
            hp: 2,
          },
        ],
        rng
      );

      hallNodePlans.forEach((plan, pIdx) => {
        const pt = sampleSafePointInRoom(eh.room, 1.05, 2.0, eh.excavationSpots);

        if (plan.matRole && plan.matName) {
          const matId = `${stageId}_Z${zoneNum}_MINE_MAT_${pIdx + 1}`;
          const matData: CraftingMaterial = {
            materialId: matId,
            name: plan.matName,
            crypticHint: plan.matHint || '채굴·벌목으로 획득한 공작 재료',
            type: plan.matRole,
            collected: false,
          };
          placedObjects.push({
            id: matId,
            type: 'CRAFTING_MATERIAL',
            name: matData.name,
            position: new Coordinate2D(pt.x, pt.y),
            data: matData,
            isCollected: false,
            interactionDistanceMeters: 2.4,
            roomId: eh.room.id,
            roomName: eh.room.name,
            hidingSpotName: `${eh.room.shortLabel} 발굴 지점 #${pIdx + 1}`,
            isDiscovered: true,
            blockEncased: { hp: plan.hp, maxHp: plan.hp, variant: plan.variant },
          });
        } else {
          placedObjects.push({
            id: `${stageId}_Z${zoneNum}_EXCAV_${pIdx + 1}`,
            type: 'MINEABLE_RUBBLE',
            name: getBlockDisplayName(plan.variant),
            position: new Coordinate2D(pt.x, pt.y),
            isCollected: false,
            interactionDistanceMeters: 2.4,
            roomId: eh.room.id,
            roomName: eh.room.name,
            hidingSpotName: `${eh.room.shortLabel} 발굴 지점 #${pIdx + 1}`,
            isDiscovered: true,
            blockEncased: { hp: plan.hp, maxHp: plan.hp, variant: plan.variant },
          });
        }
      });
    }

    // 8. 중앙 성소·대광장·회랑에 조합법 도면 및 다수의 공작 재료(지지대·결속끈·자석) 무작위 컨테이너 배치
    const recipeScrollData: RecipeScrollData = {
      recipeId: `RECIPE_${stageId}`,
      name: recipeScrollName,
      scrollName: recipeScrollName,
      stageId,
      hint: recipeScrollHint,
      craftedToolName,
    };

    const coreContainerPool = shuffleArray(
      [
        ...coreWorkshopRoom.furniture,
        ...coreLibraryRoom.furniture,
        ...coreAltarRoom.furniture,
        ...corridorFurniture,
      ].filter((f) => f.isContainer && !f.hiddenPayload),
      rng
    );

    const containerPayloads: Array<{
      id: string;
      payloadType: 'CRAFTING_RECIPE' | 'CRAFTING_MATERIAL';
      name: string;
      data: RecipeScrollData | CraftingMaterial;
    }> = [
      {
        id: recipeScrollData.recipeId,
        payloadType: 'CRAFTING_RECIPE',
        name: recipeScrollData.name,
        data: recipeScrollData,
      },
      {
        id: materials.magnet.materialId,
        payloadType: 'CRAFTING_MATERIAL',
        name: materials.magnet.name,
        data: { ...materials.magnet, collected: false },
      },
      {
        id: `${stageId}_MAT_EXTRA_MAGNET_2`,
        payloadType: 'CRAFTING_MATERIAL',
        name: '천문관 자석 지남철석',
        data: {
          materialId: `${stageId}_MAT_EXTRA_MAGNET_2`,
          name: '천문관 자석 지남철석',
          crypticHint: '강한 자력을 지닌 천연 자철 광석',
          type: 'MAGNET',
          collected: false,
        },
      },
      {
        id: `${stageId}_MAT_EXTRA_MAGNET_3`,
        payloadType: 'CRAFTING_MATERIAL',
        name: '근대 발전기 말굽 자석',
        data: {
          materialId: `${stageId}_MAT_EXTRA_MAGNET_3`,
          name: '근대 발전기 말굽 자석',
          crypticHint: '강철에 자성을 불어넣은 고출력 말굽 자석',
          type: 'MAGNET',
          collected: false,
        },
      },
      {
        id: materials.cord.materialId,
        payloadType: 'CRAFTING_MATERIAL',
        name: materials.cord.name,
        data: { ...materials.cord, collected: false },
      },
      {
        id: `${stageId}_MAT_EXTRA_CORD_2`,
        payloadType: 'CRAFTING_MATERIAL',
        name: '질긴 삼베 결속 노끈',
        data: {
          materialId: `${stageId}_MAT_EXTRA_CORD_2`,
          name: '질긴 삼베 결속 노끈',
          crypticHint: '도구와 나무 지지대를 단단히 묶는 삼베 노끈',
          type: 'CORD',
          collected: false,
        },
      },
      {
        id: `${stageId}_MAT_EXTRA_CORD_3`,
        payloadType: 'CRAFTING_MATERIAL',
        name: '전통 악기 명주 현줄',
        data: {
          materialId: `${stageId}_MAT_EXTRA_CORD_3`,
          name: '전통 악기 명주 현줄',
          crypticHint: '끊어지지 않게 꼬아 만든 고강도 명주 줄',
          type: 'CORD',
          collected: false,
        },
      },
      {
        id: materials.rod.materialId,
        payloadType: 'CRAFTING_MATERIAL',
        name: materials.rod.name,
        data: { ...materials.rod, collected: false },
      },
      {
        id: `${stageId}_MAT_EXTRA_WOOD_OAK`,
        payloadType: 'CRAFTING_MATERIAL',
        name: '단단한 참나무 장대',
        data: {
          materialId: `${stageId}_MAT_EXTRA_WOOD_OAK`,
          name: '단단한 참나무 장대',
          crypticHint: '길고 곧게 다듬어진 참나무 지지대',
          type: 'ROD',
          collected: false,
        },
      },
      {
        id: `${stageId}_MAT_EXTRA_WOOD_BIRCH`,
        payloadType: 'CRAFTING_MATERIAL',
        name: '황동 눈금 측정봉',
        data: {
          materialId: `${stageId}_MAT_EXTRA_WOOD_BIRCH`,
          name: '황동 눈금 측정봉',
          crypticHint: '좁은 틈새에 밀어 넣기 좋은 길쭉한 황동 지지봉',
          type: 'ROD',
          collected: false,
        },
      },
    ];

    for (let i = 0; i < Math.min(coreContainerPool.length, containerPayloads.length); i++) {
      const p = containerPayloads[i];
      coreContainerPool[i].hiddenPayload = {
        id: p.id,
        payloadType: p.payloadType,
        name: p.name,
        data: p.data,
        isCollected: false,
      };
    }

    // 모든 배치 가구를 상호작용 오브젝트로 등록
    for (const furn of allFurniture) {
      placedObjects.push({
        id: furn.id,
        type: 'FURNITURE',
        name: furn.name,
        position: new Coordinate2D(furn.x + furn.w / 2, furn.y + furn.h / 2),
        bounds: { x: furn.x, y: furn.y, w: furn.w, h: furn.h },
        data: furn,
        isCollected: false,
        interactionDistanceMeters: 1.9,
        roomId: furn.roomId,
        roomName: furn.roomName,
        hidingSpotName: `${furn.roomName} · ${furn.name}`,
        isDiscovered: true,
      });
    }

    // 9-A. 비밀 단축 통로 균열 벽돌 등록 (곡괭이로 채굴 시 obstacles에서 실시간 제거되어 지름길 개통!)
    for (const sb of shortcutBrickSpecs) {
      placedObjects.push({
        id: sb.id,
        type: 'MINEABLE_RUBBLE',
        name: sb.name,
        position: new Coordinate2D(sb.x, sb.y),
        bounds: sb.bounds,
        isCollected: false,
        interactionDistanceMeters: 2.6,
        roomId: sb.roomId,
        roomName: sb.roomName,
        hidingSpotName: sb.hidingSpotName,
        isDiscovered: true,
        blockEncased: { hp: 4, maxHp: 4, variant: 'CRACKED_BRICK' },
      });
    }

    // 9-B. 코어 방(동적 위치) + 중앙 대광장 + 열린 대회랑 전역의 채굴·벌목·발굴 블록 무작위 배치
    type BoxSpec = { x0: number; y0: number; x1: number; y1: number; label: string };

    const lobbyNWBox: BoxSpec = { x0: 102.0, y0: 66.0, x1: 115.5, y1: 77.5, label: '중앙 대광장 북서 구획' };
    const lobbyNEBox: BoxSpec = { x0: 126.5, y0: 66.0, x1: 140.0, y1: 77.5, label: '중앙 대광장 북동 구획' };
    const lobbySWBox: BoxSpec = { x0: 102.0, y0: 84.5, x1: 115.5, y1: 96.5, label: '중앙 대광장 남서 구획' };
    const lobbySEBox: BoxSpec = { x0: 126.5, y0: 84.5, x1: 140.0, y1: 96.5, label: '중앙 대광장 남동 구획' };
    const lobbyAllBoxes: BoxSpec[] = [lobbyNWBox, lobbyNEBox, lobbySWBox, lobbySEBox];

    // 모든 15개 방 슬롯 외곽에 항시 개방되어 100% 도달 가능한 사분면별 회랑 구역
    const nwCorridorBoxes: BoxSpec[] = [
      { x0: 8.0, y0: 51.0, x1: 96.0, y1: 56.0, label: '북서 시대 통합 대회랑' },
      { x0: 91.2, y0: 10.0, x1: 95.8, y1: 45.0, label: '북서 중앙 종단 회랑' },
      { x0: 43.2, y0: 64.0, x1: 47.8, y1: 98.0, label: '서측 외곽 종단 갤러리' },
      { x0: 91.2, y0: 64.0, x1: 95.8, y1: 98.0, label: '서측 내곽 종단 회랑' },
    ];
    const neCorridorBoxes: BoxSpec[] = [
      { x0: 146.0, y0: 51.0, x1: 232.0, y1: 56.0, label: '북동 시대 통합 대회랑' },
      { x0: 146.2, y0: 10.0, x1: 150.2, y1: 45.0, label: '북동 중앙 종단 회랑' },
      { x0: 194.2, y0: 10.0, x1: 198.2, y1: 45.0, label: '북동 외곽 종단 갤러리' },
      { x0: 146.2, y0: 64.0, x1: 150.2, y1: 98.0, label: '동측 내곽 종단 회랑' },
      { x0: 194.2, y0: 64.0, x1: 198.2, y1: 95.0, label: '동측 외곽 종단 갤러리' },
    ];
    const swCorridorBoxes: BoxSpec[] = [
      { x0: 8.0, y0: 106.0, x1: 96.0, y1: 111.0, label: '남서 시대 통합 대회랑' },
      { x0: 38.8, y0: 118.0, x1: 41.2, y1: 158.0, label: '남서 외곽 종단 회랑' },
      { x0: 78.8, y0: 118.0, x1: 81.2, y1: 158.0, label: '남서 중곽 종단 회랑' },
    ];
    const seCorridorBoxes: BoxSpec[] = [
      { x0: 146.0, y0: 106.0, x1: 207.0, y1: 111.0, label: '남동 시대 통합 대회랑' },
      { x0: 118.8, y0: 118.0, x1: 121.2, y1: 158.0, label: '남중앙 종단 회랑' },
      { x0: 158.8, y0: 118.0, x1: 161.2, y1: 158.0, label: '남동 중곽 종단 회랑' },
    ];
    const centerAvenueBoxes: BoxSpec[] = [
      { x0: 98.0, y0: 51.0, x1: 144.0, y1: 56.0, label: '북중앙 시대 통합 대회랑' },
      { x0: 98.0, y0: 106.0, x1: 144.0, y1: 111.0, label: '남중앙 시대 통합 대회랑' },
    ];

    const wideCorridorBoxes: BoxSpec[] = [
      nwCorridorBoxes[0],
      nwCorridorBoxes[1],
      nwCorridorBoxes[2],
      nwCorridorBoxes[3],
      neCorridorBoxes[0],
      neCorridorBoxes[1],
      neCorridorBoxes[2],
      neCorridorBoxes[3],
      neCorridorBoxes[4],
      swCorridorBoxes[0],
      seCorridorBoxes[0],
      ...centerAvenueBoxes,
    ];
    const allOpenCorridorBoxes: BoxSpec[] = [
      ...nwCorridorBoxes,
      ...neCorridorBoxes,
      ...swCorridorBoxes,
      ...seCorridorBoxes,
      ...centerAvenueBoxes,
    ];

    const addMineBlock = (spec: {
      id: string;
      roomId: string;
      roomName: string;
      hidingSpotName: string;
      x: number;
      y: number;
      variant: BlockVariant;
      hp: number;
      mat?: CraftingMaterial;
    }) => {
      if (spec.mat) {
        placedObjects.push({
          id: spec.mat.materialId,
          type: 'CRAFTING_MATERIAL',
          name: spec.mat.name,
          position: new Coordinate2D(spec.x, spec.y),
          data: spec.mat,
          isCollected: false,
          interactionDistanceMeters: 2.35,
          roomId: spec.roomId,
          roomName: spec.roomName,
          hidingSpotName: spec.hidingSpotName,
          isDiscovered: true,
          blockEncased: { hp: spec.hp, maxHp: spec.hp, variant: spec.variant },
        });
      } else {
        placedObjects.push({
          id: spec.id,
          type: 'MINEABLE_RUBBLE',
          name: getBlockDisplayName(spec.variant),
          position: new Coordinate2D(spec.x, spec.y),
          isCollected: false,
          interactionDistanceMeters: 2.35,
          roomId: spec.roomId,
          roomName: spec.roomName,
          hidingSpotName: spec.hidingSpotName,
          isDiscovered: true,
          blockEncased: { hp: spec.hp, maxHp: spec.hp, variant: spec.variant },
        });
      }
    };

    // 9-B1. 이동된 코어 성소 3개(공작소·도서관·대제단홀) 내부 채굴·공작 재료 블록 무작위 배치
    const coreRoomBlockPlans: Array<{
      room: SchoolRoom;
      label: string;
      variant: BlockVariant;
      hp: number;
      mat?: CraftingMaterial;
    }> = [
      {
        room: coreWorkshopRoom,
        label: '공작소 목재 보관 구획',
        variant: 'WOOD_CRATE',
        hp: 2,
        mat: {
          materialId: `${stageId}_MAT_BLOCK_ROD_1`,
          name: '공작소 곧은 물푸레나무 봉',
          crypticHint: '목재 상자 블록을 파쇄해 얻은 곧은 나무 지지봉',
          type: 'ROD',
          collected: false,
        },
      },
      {
        room: coreWorkshopRoom,
        label: '공작소 참나무 원목 기둥터',
        variant: 'ANCIENT_TIMBER',
        hp: 2,
        mat: {
          materialId: `${stageId}_MAT_BLOCK_TIMBER_WS`,
          name: '공작소 건조 참나무 원목봉',
          crypticHint: '원목을 직접 벌목해 다듬은 참나무 지지봉',
          type: 'ROD',
          collected: false,
        },
      },
      {
        room: coreWorkshopRoom,
        label: '공작소 광석 보관 구획',
        variant: 'OBSIDIAN_CRUST',
        hp: 4,
        mat: {
          materialId: `${stageId}_MAT_BLOCK_MAGNET_1`,
          name: '고순도 흑요 자철석 원석',
          crypticHint: '암석 블록을 채굴하여 얻은 강한 자성 원석',
          type: 'MAGNET',
          collected: false,
        },
      },
      {
        room: coreWorkshopRoom,
        label: '공작소 자철 광맥 표본',
        variant: 'IRON_MAGNETITE',
        hp: 3,
        mat: {
          materialId: `${stageId}_MAT_BLOCK_MAGNET_WS2`,
          name: '제련소 적철·자철석 코어',
          crypticHint: '자철 광맥을 채굴해 얻은 강력한 자성 코어',
          type: 'MAGNET',
          collected: false,
        },
      },
      {
        room: coreLibraryRoom,
        label: '심층 도서관 서고 틈',
        variant: 'WOOD_CRATE',
        hp: 2,
        mat: {
          materialId: `${stageId}_MAT_BLOCK_CORD_1`,
          name: '고서 제본용 비단 결속줄',
          crypticHint: '보관 상자 속에서 발견한 질긴 비단 결속줄',
          type: 'CORD',
          collected: false,
        },
      },
      {
        room: coreLibraryRoom,
        label: '심층 도서관 호박 화석 표본석',
        variant: 'AMBER_FOSSIL',
        hp: 3,
        mat: {
          materialId: `${stageId}_MAT_BLOCK_AMBER_CORD`,
          name: '호박 화석 고대 삼베 섬유줄',
          crypticHint: '호박 송진암 속에서 온전히 보존된 질긴 삼베줄',
          type: 'CORD',
          collected: false,
        },
      },
      {
        room: coreLibraryRoom,
        label: '심층 도서관 열람석 공명석',
        variant: 'CRYSTAL_BEACON',
        hp: 3,
      },
      {
        room: coreAltarRoom,
        label: '통합 대제단홀 비취 광맥 #1',
        variant: 'JADE_VEIN',
        hp: 3,
      },
      {
        room: coreAltarRoom,
        label: '통합 대제단홀 비취 광맥 #2',
        variant: 'JADE_VEIN',
        hp: 3,
      },
      {
        room: coreAltarRoom,
        label: '통합 대제단홀 제례 토기',
        variant: 'SEALED_URN',
        hp: 1,
      },
    ];

    coreRoomBlockPlans.forEach((plan, idx) => {
      const pt = sampleSafePointInRoom(plan.room, 1.0, 2.2);
      addMineBlock({
        id: `${stageId}_CORE_RUBBLE_${idx + 1}`,
        roomId: plan.room.id,
        roomName: plan.room.name,
        hidingSpotName: plan.label,
        x: pt.x,
        y: pt.y,
        variant: plan.variant,
        hp: plan.hp,
        mat: plan.mat,
      });
    });

    // 9-B2. 중앙 대광장 무작위 채굴 블록 4개
    const lobbyBlockPlans: Array<{
      label: string;
      variant: BlockVariant;
      hp: number;
      mat?: CraftingMaterial;
    }> = [
      {
        label: '중앙 대광장 고목 기둥터',
        variant: 'ANCIENT_TIMBER',
        hp: 2,
        mat: {
          materialId: `${stageId}_MAT_BLOCK_ROD_2`,
          name: '수장고 고목 기둥 장대',
          crypticHint: '대광장 원목 기둥을 벌목해 얻은 단단한 나무 장대',
          type: 'ROD',
          collected: false,
        },
      },
      {
        label: '중앙 대광장 자작나무 원목터',
        variant: 'BIRCH_TIMBER',
        hp: 2,
        mat: {
          materialId: `${stageId}_MAT_BLOCK_BIRCH_LOBBY`,
          name: '대광장 자작나무 통나무 장대',
          crypticHint: '하얀 수피가 선명한 곧은 자작나무 지지봉',
          type: 'ROD',
          collected: false,
        },
      },
      {
        label: '중앙 대광장 공명 수정석',
        variant: 'CRYSTAL_BEACON',
        hp: 3,
      },
      {
        label: '중앙 대광장 발굴 토기',
        variant: 'SEALED_URN',
        hp: 1,
      },
    ];

    const shuffledLobbyBoxes = shuffleArray(lobbyAllBoxes, rng);
    lobbyBlockPlans.forEach((plan, idx) => {
      const box = shuffledLobbyBoxes[idx % shuffledLobbyBoxes.length];
      const sampled =
        sampleSafePointInBoxes([box], 1.0, 2.4, { allowInsideLobby: true, minSpawnDist: 5.5 }) ??
        sampleSafePointInBoxes(lobbyAllBoxes, 1.0, 2.0, { allowInsideLobby: true, minSpawnDist: 4.5 });
      if (!sampled) return;
      addMineBlock({
        id: `${stageId}_LOBBY_RUBBLE_${idx + 1}`,
        roomId: 'GRAND_LOBBY',
        roomName: '황실 수장고 중앙 대광장',
        hidingSpotName: `${sampled.label} · ${plan.label}`,
        x: sampled.x,
        y: sampled.y,
        variant: plan.variant,
        hp: plan.hp,
        mat: plan.mat,
      });
    });

    // 9-B3. 중앙 대광장 북·남 [비밀 숙이기 보물고·발굴실] 내부 보상 블록 (내부 위치·종류 무작위 셔플)
    const northAlcoveVariants = shuffleArray(
      [
        { variant: 'GOLD_ORE' as BlockVariant, hp: 3, label: '북측 비밀 숙이기 보물고 황금 광맥' },
        { variant: 'CRYSTAL_BEACON' as BlockVariant, hp: 3, label: '북측 비밀 숙이기 보물고 공명 수정' },
      ],
      rng
    );
    const northAlcoveCoords = shuffleArray(
      [
        { x: Math.round((119.3 + rng() * 0.6) * 10) / 10, y: Math.round((63.8 + rng() * 1.4) * 10) / 10 },
        { x: Math.round((122.1 + rng() * 0.7) * 10) / 10, y: Math.round((63.8 + rng() * 1.4) * 10) / 10 },
      ],
      rng
    );
    northAlcoveVariants.forEach((av, idx) => {
      const pt = northAlcoveCoords[idx];
      addMineBlock({
        id: `${stageId}_ALCOVE_N_${idx + 1}`,
        roomId: 'GRAND_LOBBY',
        roomName: '황실 수장고 중앙 대광장 · 비밀 숙이기 보물고',
        hidingSpotName: av.label,
        x: pt.x,
        y: pt.y,
        variant: av.variant,
        hp: av.hp,
      });
    });

    const southAlcoveVariants = shuffleArray(
      [
        { variant: 'JADE_VEIN' as BlockVariant, hp: 3, label: '남측 비밀 숙이기 발굴실 비취 광맥' },
        { variant: 'AMBER_FOSSIL' as BlockVariant, hp: 3, label: '남측 비밀 숙이기 발굴실 호박 화석' },
        { variant: 'SEALED_URN' as BlockVariant, hp: 1, label: '남측 비밀 숙이기 발굴실 고대 토기' },
      ],
      rng
    );
    const southAlcoveCoords = shuffleArray(
      [
        { x: Math.round((119.3 + rng() * 0.5) * 10) / 10, y: Math.round((96.0 + rng() * 0.9) * 10) / 10 },
        { x: Math.round((122.2 + rng() * 0.6) * 10) / 10, y: Math.round((96.0 + rng() * 0.9) * 10) / 10 },
        { x: Math.round((120.7 + rng() * 0.6) * 10) / 10, y: Math.round((94.4 + rng() * 0.7) * 10) / 10 },
      ],
      rng
    );
    southAlcoveVariants.forEach((av, idx) => {
      const pt = southAlcoveCoords[idx];
      addMineBlock({
        id: `${stageId}_ALCOVE_S_${idx + 1}`,
        roomId: 'GRAND_LOBBY',
        roomName: '황실 수장고 중앙 대광장 · 비밀 숙이기 발굴실',
        hidingSpotName: av.label,
        x: pt.x,
        y: pt.y,
        variant: av.variant,
        hp: av.hp,
      });
    });

    // 9-B4. 대회랑 전역 무작위 채굴·벌목·발굴 블록 12개
    const corridorRubbleVariants: Array<{ variant: BlockVariant; hp: number }> = shuffleArray(
      [
        { variant: 'IRON_MAGNETITE', hp: 3 },
        { variant: 'OBSIDIAN_CRUST', hp: 4 },
        { variant: 'ANCIENT_TIMBER', hp: 2 },
        { variant: 'AMBER_FOSSIL', hp: 3 },
        { variant: 'OBSIDIAN_CRUST', hp: 4 },
        { variant: 'JADE_VEIN', hp: 3 },
        { variant: 'SEALED_URN', hp: 1 },
        { variant: 'CRYSTAL_BEACON', hp: 3 },
        { variant: 'BIRCH_TIMBER', hp: 2 },
        { variant: 'SEALED_URN', hp: 1 },
        { variant: 'JADE_VEIN', hp: 3 },
        { variant: 'SEALED_URN', hp: 1 },
      ],
      rng
    );

    const corridorQuadrantCycle: BoxSpec[][] = [
      nwCorridorBoxes,
      neCorridorBoxes,
      swCorridorBoxes,
      seCorridorBoxes,
      centerAvenueBoxes,
    ];
    corridorRubbleVariants.forEach((rv, idx) => {
      const preferredBoxes = corridorQuadrantCycle[idx % corridorQuadrantCycle.length];
      const sampled =
        sampleSafePointInBoxes(preferredBoxes, 1.0, 2.8) ??
        sampleSafePointInBoxes(allOpenCorridorBoxes, 0.95, 2.2);
      if (!sampled) return;
      addMineBlock({
        id: `${stageId}_RUBBLE_${idx + 1}`,
        roomId: 'CORRIDOR',
        roomName: sampled.label,
        hidingSpotName: `${sampled.label} · ${getBlockDisplayName(rv.variant)}`,
        x: sampled.x,
        y: sampled.y,
        variant: rv.variant,
        hp: rv.hp,
      });
    });

    // 9-C. 수장고 전역 고대 청동 성화 봉화대(BRAZIER) 12기 무작위 배치 — 점화[V] 시 영구 조명 + 결정 획득 + 활력 100% 회복!
    const registerBrazier = (id: string, name: string, roomId: string, roomName: string, x: number, y: number) => {
      const bzBounds: WallSegment = { x: x - 0.42, y: y - 0.42, w: 0.84, h: 0.84 };
      obstacles.push(bzBounds);
      placedObjects.push({
        id,
        type: 'BRAZIER',
        name,
        position: new Coordinate2D(x, y),
        bounds: bzBounds,
        isCollected: false,
        interactionDistanceMeters: 2.35,
        roomId,
        roomName,
        hidingSpotName: `${roomName} · ${name}`,
        isDiscovered: true,
      });
    };

    const lobbyBrazierPlans: Array<{ id: string; name: string; box: BoxSpec }> = [
      { id: `${stageId}_BRAZIER_LOBBY_NW`, name: '중앙 대광장 북서 성화 봉화대', box: lobbyNWBox },
      { id: `${stageId}_BRAZIER_LOBBY_NE`, name: '중앙 대광장 북동 성화 봉화대', box: lobbyNEBox },
      { id: `${stageId}_BRAZIER_LOBBY_SW`, name: '중앙 대광장 남서 성화 봉화대', box: lobbySWBox },
      { id: `${stageId}_BRAZIER_LOBBY_SE`, name: '중앙 대광장 남동 성화 봉화대', box: lobbySEBox },
    ];
    for (const lb of lobbyBrazierPlans) {
      const pt =
        sampleSafePointInBoxes([lb.box], 1.05, 2.8, { allowInsideLobby: true, minSpawnDist: 5.2 }) ??
        findSafeSpot((lb.box.x0 + lb.box.x1) * 0.5, (lb.box.y0 + lb.box.y1) * 0.5, 1.0);
      registerBrazier(lb.id, lb.name, 'GRAND_LOBBY', '황실 수장고 중앙 대광장', pt.x, pt.y);
    }

    const coreBrazierPlans: Array<{ id: string; name: string; room: SchoolRoom }> = [
      { id: `${stageId}_BRAZIER_ALTAR`, name: '통합 대제단홀 중앙 성화대', room: coreAltarRoom },
      { id: `${stageId}_BRAZIER_WORKSHOP`, name: '과학·공작소 단조 화로대', room: coreWorkshopRoom },
      { id: `${stageId}_BRAZIER_LIBRARY`, name: '심층 도서관 열람 성화대', room: coreLibraryRoom },
    ];
    for (const cb of coreBrazierPlans) {
      const pt = sampleSafePointInRoom(cb.room, 1.05, 2.4);
      registerBrazier(cb.id, cb.name, cb.room.id, cb.room.name, pt.x, pt.y);
    }

    const corrBrazierPlans: Array<{ id: string; name: string; boxes: BoxSpec[] }> = [
      { id: `${stageId}_BRAZIER_NORTH_W`, name: '북서 대회랑 교차로 청동 화로', boxes: nwCorridorBoxes },
      { id: `${stageId}_BRAZIER_NORTH_E`, name: '북동 대회랑 교차로 청동 화로', boxes: neCorridorBoxes },
      { id: `${stageId}_BRAZIER_SOUTH_W`, name: '남서 대회랑 교차로 청동 화로', boxes: swCorridorBoxes },
      { id: `${stageId}_BRAZIER_SOUTH_E`, name: '남동 대회랑 교차로 청동 화로', boxes: seCorridorBoxes },
      { id: `${stageId}_BRAZIER_FORECOURT`, name: '중앙 수호 대회랑 봉화대', boxes: centerAvenueBoxes },
    ];
    for (const cb of corrBrazierPlans) {
      const sampled =
        sampleSafePointInBoxes(cb.boxes, 1.05, 3.4) ??
        sampleSafePointInBoxes(wideCorridorBoxes, 1.0, 2.8);
      if (!sampled) continue;
      registerBrazier(cb.id, cb.name, 'CORRIDOR', sampled.label, sampled.x, sampled.y);
    }

    // 9-D. 점프(Space) 게임플레이 특화 요소 무작위 배치 — 지면 가시 함정, 공중 은닉함, 천장 공명 풍경 룬!
    const spikeZones: Array<{ id: string; name: string; boxes: BoxSpec[] }> = [
      { id: `${stageId}_SPIKE_01`, name: '북서 회랑 흑요석 바닥 가시', boxes: [nwCorridorBoxes[0]] },
      { id: `${stageId}_SPIKE_02`, name: '북동 회랑 흑요석 바닥 가시', boxes: [neCorridorBoxes[0]] },
      { id: `${stageId}_SPIKE_03`, name: '남서 대회랑 함정 발판', boxes: [swCorridorBoxes[0]] },
      { id: `${stageId}_SPIKE_04`, name: '남동 대회랑 함정 발판', boxes: [seCorridorBoxes[0]] },
      { id: `${stageId}_SPIKE_05`, name: '북중앙 대회랑 방어 가시', boxes: [centerAvenueBoxes[0]] },
      { id: `${stageId}_SPIKE_06`, name: '남중앙 대회랑 방어 가시', boxes: [centerAvenueBoxes[1]] },
    ];
    for (const spk of spikeZones) {
      const sampled =
        sampleSafePointInBoxes(spk.boxes, 0.9, 4.0, { minSpawnDist: 7.5, doorMargin: 4.5 }) ??
        sampleSafePointInBoxes(wideCorridorBoxes, 0.9, 3.2, { minSpawnDist: 7.5, doorMargin: 4.2 });
      if (!sampled) continue;
      placedObjects.push({
        id: spk.id,
        type: 'GROUND_SPIKE',
        name: spk.name,
        position: new Coordinate2D(sampled.x, sampled.y),
        isCollected: false,
        interactionDistanceMeters: 1.5,
        roomId: 'CORRIDOR',
        roomName: sampled.label,
        hidingSpotName: `${sampled.label} 바닥`,
        isDiscovered: true,
        elevationZ: 0.05,
      });
    }

    // 2) 황실 공중 은닉함(AIRBORNE_CACHE) 4개 (대광장 + 이동된 3대 코어 성소 내부 무작위 배치)
    const lobbyAirPt =
      sampleSafePointInBoxes(lobbyAllBoxes, 0.9, 2.4, {
        allowInsideLobby: true,
        minSpawnDist: 3.2,
        maxSpawnDist: 10.5,
      }) ?? { x: 121.0, y: 81.0, label: '중앙 대광장' };
    const airbornePlacements: Array<{
      id: string;
      name: string;
      roomId: string;
      roomName: string;
      x: number;
      y: number;
    }> = [
      {
        id: `${stageId}_AIR_CACHE_LOBBY`,
        name: '대광장 공중 비전함',
        roomId: 'GRAND_LOBBY',
        roomName: '중앙 대광장',
        x: lobbyAirPt.x,
        y: lobbyAirPt.y,
      },
      {
        id: `${stageId}_AIR_CACHE_ALTAR`,
        name: '대제단홀 상공 은닉 상자',
        roomId: coreAltarRoom.id,
        roomName: coreAltarRoom.name,
        ...sampleSafePointInRoom(coreAltarRoom, 0.95, 2.2),
      },
      {
        id: `${stageId}_AIR_CACHE_WORKSHOP`,
        name: '공작소 상단 부유 보관함',
        roomId: coreWorkshopRoom.id,
        roomName: coreWorkshopRoom.name,
        ...sampleSafePointInRoom(coreWorkshopRoom, 0.95, 2.2),
      },
      {
        id: `${stageId}_AIR_CACHE_LIBRARY`,
        name: '심층 도서관 천장 비전함',
        roomId: coreLibraryRoom.id,
        roomName: coreLibraryRoom.name,
        ...sampleSafePointInRoom(coreLibraryRoom, 0.95, 2.2),
      },
    ];
    for (const air of airbornePlacements) {
      placedObjects.push({
        id: air.id,
        type: 'AIRBORNE_CACHE',
        name: air.name,
        position: new Coordinate2D(air.x, air.y),
        isCollected: false,
        interactionDistanceMeters: 2.4,
        roomId: air.roomId,
        roomName: air.roomName,
        hidingSpotName: `${air.roomName} 상공`,
        isDiscovered: true,
        elevationZ: 1.85,
        requiresJump: true,
      });
    }

    // 3) 천장 공명 풍경 룬(CEILING_RUNE) 4개 무작위 회랑 배치
    const ceilingRunePlans: Array<{ id: string; name: string; boxes: BoxSpec[] }> = [
      { id: `${stageId}_RUNE_NORTH`, name: '북측 대회랑 천장 공명 풍경', boxes: [centerAvenueBoxes[0], nwCorridorBoxes[0]] },
      { id: `${stageId}_RUNE_SOUTH_W`, name: '남서 회랑 교차로 공명 룬', boxes: swCorridorBoxes },
      { id: `${stageId}_RUNE_SOUTH_E`, name: '남동 회랑 교차로 공명 룬', boxes: seCorridorBoxes },
      { id: `${stageId}_RUNE_EXIT`, name: '중앙 대회랑 천장 수호 풍경', boxes: [centerAvenueBoxes[1], neCorridorBoxes[0]] },
    ];
    for (const rune of ceilingRunePlans) {
      const sampled =
        sampleSafePointInBoxes(rune.boxes, 0.9, 3.6) ??
        sampleSafePointInBoxes(wideCorridorBoxes, 0.9, 2.8);
      if (!sampled) continue;
      placedObjects.push({
        id: rune.id,
        type: 'CEILING_RUNE',
        name: rune.name,
        position: new Coordinate2D(sampled.x, sampled.y),
        isCollected: false,
        interactionDistanceMeters: 2.1,
        roomId: 'CORRIDOR',
        roomName: sampled.label,
        hidingSpotName: `${sampled.label} 천장`,
        isDiscovered: true,
        elevationZ: 2.35,
        requiresJump: true,
      });
    }

    // 9-E. 괴물 은신용 대형 고목 옷장(WARDROBE) 9개 — 대광장 2 + 이동된 코어 성소 3 + 4방위 회랑 4 무작위 배치!
    const registerWardrobe = (id: string, name: string, roomId: string, roomName: string, x: number, y: number) => {
      const wdBounds: WallSegment = { x: x - 0.58, y: y - 0.45, w: 1.16, h: 0.9 };
      obstacles.push(wdBounds);
      placedObjects.push({
        id,
        type: 'WARDROBE',
        name,
        position: new Coordinate2D(x, y),
        bounds: wdBounds,
        isCollected: false,
        interactionDistanceMeters: 3.2,
        roomId,
        roomName,
        hidingSpotName: `${roomName} · 괴물 은신 옷장`,
        isDiscovered: true,
      });
    };

    const lobbyWestWd =
      sampleSafePointInBoxes([lobbyNWBox, lobbySWBox], 1.15, 3.0, { allowInsideLobby: true, minSpawnDist: 6.0 }) ??
      findSafeSpot(108.5, 78.0, 1.1);
    registerWardrobe(`${stageId}_WARDROBE_01`, '대광장 서측 은신 옷장 #1', 'GRAND_LOBBY', '중앙 대광장 서측', lobbyWestWd.x, lobbyWestWd.y);

    const lobbyEastWd =
      sampleSafePointInBoxes([lobbyNEBox, lobbySEBox], 1.15, 3.0, { allowInsideLobby: true, minSpawnDist: 6.0 }) ??
      findSafeSpot(133.5, 78.0, 1.1);
    registerWardrobe(`${stageId}_WARDROBE_02`, '대광장 동측 은신 옷장 #2', 'GRAND_LOBBY', '중앙 대광장 동측', lobbyEastWd.x, lobbyEastWd.y);

    const corrWardrobePlans: Array<{ id: string; name: string; boxes: BoxSpec[]; fallback: [number, number] }> = [
      { id: `${stageId}_WARDROBE_03`, name: '북서 대회랑 은신 옷장 #3', boxes: [nwCorridorBoxes[0], nwCorridorBoxes[2]], fallback: [58.0, 52.5] },
      { id: `${stageId}_WARDROBE_04`, name: '북동 대회랑 은신 옷장 #4', boxes: [neCorridorBoxes[0], neCorridorBoxes[2]], fallback: [184.0, 52.5] },
      { id: `${stageId}_WARDROBE_05`, name: '남서 대회랑 은신 옷장 #5', boxes: [swCorridorBoxes[0]], fallback: [56.0, 108.0] },
      { id: `${stageId}_WARDROBE_06`, name: '남동 대회랑 은신 옷장 #6', boxes: [seCorridorBoxes[0]], fallback: [186.0, 108.0] },
    ];
    for (const cw of corrWardrobePlans) {
      const sampled =
        sampleSafePointInBoxes(cw.boxes, 1.15, 3.8) ??
        sampleSafePointInBoxes(wideCorridorBoxes, 1.1, 3.0);
      const pt = sampled ?? { ...findSafeSpot(cw.fallback[0], cw.fallback[1], 1.05), label: '시대 통합 대회랑' };
      registerWardrobe(cw.id, cw.name, 'CORRIDOR', pt.label, pt.x, pt.y);
    }

    const coreWardrobePlans: Array<{ id: string; name: string; room: SchoolRoom }> = [
      { id: `${stageId}_WARDROBE_07`, name: '대제단홀 은신 옷장 #7', room: coreAltarRoom },
      { id: `${stageId}_WARDROBE_08`, name: '과학·공작소 은신 옷장 #8', room: coreWorkshopRoom },
      { id: `${stageId}_WARDROBE_09`, name: '심층 도서관 은신 옷장 #9', room: coreLibraryRoom },
    ];
    for (const cw of coreWardrobePlans) {
      const pt = sampleSafePointInRoom(cw.room, 1.15, 2.5);
      registerWardrobe(cw.id, cw.name, cw.room.id, cw.room.name, pt.x, pt.y);
    }

    // 9-F. 항시 빛나는 황실 수호 등불 거점(LANTERN_POST) 4기 무작위 배치
    const registerLanternPost = (id: string, name: string, roomId: string, roomName: string, x: number, y: number) => {
      const lpBounds: WallSegment = { x: x - 0.34, y: y - 0.34, w: 0.68, h: 0.68 };
      obstacles.push(lpBounds);
      placedObjects.push({
        id,
        type: 'LANTERN_POST',
        name,
        position: new Coordinate2D(x, y),
        bounds: lpBounds,
        isCollected: false,
        interactionDistanceMeters: 2.35,
        roomId,
        roomName,
        hidingSpotName: `${roomName} · 괴물 퇴치 등불`,
        isDiscovered: true,
      });
    };

    const lobbyLantern =
      sampleSafePointInBoxes(lobbyAllBoxes, 0.95, 3.0, {
        allowInsideLobby: true,
        minSpawnDist: 4.5,
        maxSpawnDist: 12.5,
      }) ?? findSafeSpot(115.0, 76.5, 0.9);
    registerLanternPost(`${stageId}_LANTERN_LOBBY_N`, '대광장 황실 안전 등불', 'GRAND_LOBBY', '중앙 대광장', lobbyLantern.x, lobbyLantern.y);

    const corrLanternPlans: Array<{ id: string; name: string; boxes: BoxSpec[]; fallback: [number, number] }> = [
      { id: `${stageId}_LANTERN_CORR_NW`, name: '북서 회랑 수호 등불', boxes: nwCorridorBoxes, fallback: [74.0, 53.5] },
      { id: `${stageId}_LANTERN_CORR_SE`, name: '남동 회랑 수호 등불', boxes: seCorridorBoxes, fallback: [162.0, 108.5] },
      { id: `${stageId}_LANTERN_FORECOURT`, name: '중앙 대회랑 수호 등불', boxes: [...swCorridorBoxes, ...neCorridorBoxes], fallback: [126.5, 108.5] },
    ];
    for (const lp of corrLanternPlans) {
      const sampled =
        sampleSafePointInBoxes(lp.boxes, 0.95, 4.0) ??
        sampleSafePointInBoxes(wideCorridorBoxes, 0.9, 3.0);
      const pt = sampled ?? { ...findSafeSpot(lp.fallback[0], lp.fallback[1], 0.9), label: '시대 통합 대회랑' };
      registerLanternPost(lp.id, lp.name, 'CORRIDOR', pt.label, pt.x, pt.y);
    }

    // 9-F2. 비밀의 방 26번방 개방용 퍼즐 조각 4개(맵 4방위 열린 회랑 내 매 게임 무작위 배치) + 이동된 26번방 내부 비보 광맥·성화 배치!
    const puzzlePiecePlans: Array<{
      id: string;
      pieceIndex: number;
      name: string;
      boxes: BoxSpec[];
      fallback: [number, number];
    }> = [
      {
        id: `${stageId}_PUZZLE_PIECE_1`,
        pieceIndex: 1,
        name: '비밀의 퍼즐 조각 I (북서 · 청룡 조각)',
        boxes: nwCorridorBoxes,
        fallback: [64.0, 53.5],
      },
      {
        id: `${stageId}_PUZZLE_PIECE_2`,
        pieceIndex: 2,
        name: '비밀의 퍼즐 조각 II (북동 · 백호 조각)',
        boxes: neCorridorBoxes,
        fallback: [176.0, 53.5],
      },
      {
        id: `${stageId}_PUZZLE_PIECE_3`,
        pieceIndex: 3,
        name: '비밀의 퍼즐 조각 III (남서 · 주작 조각)',
        boxes: swCorridorBoxes,
        fallback: [64.0, 108.5],
      },
      {
        id: `${stageId}_PUZZLE_PIECE_4`,
        pieceIndex: 4,
        name: '비밀의 퍼즐 조각 IV (남동 · 현무 조각)',
        boxes: seCorridorBoxes,
        fallback: [176.0, 108.5],
      },
    ];

    for (const pp of puzzlePiecePlans) {
      const sampled =
        sampleSafePointInBoxes(pp.boxes, 0.9, 3.2) ??
        sampleSafePointInBoxes(allOpenCorridorBoxes, 0.85, 2.4);
      const pt = sampled ?? { ...findSafeSpot(pp.fallback[0], pp.fallback[1], 0.85), label: '시대 통합 대회랑' };
      placedObjects.push({
        id: pp.id,
        type: 'PUZZLE_PIECE',
        name: pp.name,
        position: new Coordinate2D(pt.x, pt.y),
        data: { pieceIndex: pp.pieceIndex, label: pp.name },
        isCollected: false,
        interactionDistanceMeters: 2.85,
        roomId: 'CORRIDOR',
        roomName: pt.label,
        hidingSpotName: `${pt.label} 어딘가의 비밀 퍼즐 은닉처`,
        isDiscovered: true,
      });
    }

    // 이동된 26번 비밀의 방 내부 보물 광맥 4개 + 중앙 성화대 1기 무작위 안전 배치
    const secret26TreasurePlans: Array<{
      id: string;
      variant: BlockVariant;
      hp: number;
      spotName: string;
    }> = shuffleArray(
      [
        { id: `${stageId}_S26_GOLD`, variant: 'GOLD_ORE', hp: 3, spotName: '26번방 황금 광맥' },
        { id: `${stageId}_S26_CRYSTAL`, variant: 'CRYSTAL_BEACON', hp: 3, spotName: '26번방 공명 수정' },
        { id: `${stageId}_S26_JADE`, variant: 'JADE_VEIN', hp: 3, spotName: '26번방 비취 광맥' },
        { id: `${stageId}_S26_OBSIDIAN`, variant: 'OBSIDIAN_CRUST', hp: 4, spotName: '26번방 심층 흑요석' },
      ],
      rng
    );
    for (const tb of secret26TreasurePlans) {
      const pt = sampleSafePointInRoom(secretRoom26, 0.9, 1.9);
      placedObjects.push({
        id: tb.id,
        type: 'MINEABLE_RUBBLE',
        name: getBlockDisplayName(tb.variant),
        position: new Coordinate2D(pt.x, pt.y),
        isCollected: false,
        interactionDistanceMeters: 2.5,
        roomId: 'ROOM_SECRET_26',
        roomName: '제26관 · 비밀의 방 (26번방)',
        hidingSpotName: tb.spotName,
        isDiscovered: true,
        blockEncased: { hp: tb.hp, maxHp: tb.hp, variant: tb.variant },
      });
    }

    const s26BrazierPt = sampleSafePointInRoom(secretRoom26, 0.95, 2.0);
    const s26BrazierBounds: WallSegment = {
      x: s26BrazierPt.x - 0.42,
      y: s26BrazierPt.y - 0.42,
      w: 0.84,
      h: 0.84,
    };
    obstacles.push(s26BrazierBounds);
    placedObjects.push({
      id: `${stageId}_BRAZIER_SECRET_26`,
      type: 'BRAZIER',
      name: '26번 비밀의 방 영원의 성화대',
      position: new Coordinate2D(s26BrazierPt.x, s26BrazierPt.y),
      bounds: s26BrazierBounds,
      isCollected: false,
      interactionDistanceMeters: 2.5,
      roomId: 'ROOM_SECRET_26',
      roomName: '제26관 · 비밀의 방 (26번방)',
      hidingSpotName: '26번 비밀의 방 성화대',
      isDiscovered: true,
    });

    // 9-G. 난이도별 채굴 내구도 보정 (어려움·지옥·멸망: 모든 블록 채굴 시 정확히 10회 클릭 필요)
    const diffCfg = getDifficultyConfig(difficulty);
    if (diffCfg.miningRequiredClicks !== null) {
      for (const pObj of placedObjects) {
        if (pObj.blockEncased && pObj.blockEncased.hp > 0) {
          pObj.blockEncased.hp = diffCfg.miningRequiredClicks;
          pObj.blockEncased.maxHp = diffCfg.miningRequiredClicks;
        }
      }
    }

    return {
      layoutSeed,
      mapWidthMeters,
      mapHeightMeters,
      playerSpawn,
      workbenchPos,
      altarPos,
      narrowGapPos,
      bookshelfPos,
      exitDoorPos,
      exitDoorBounds,
      secretRoomDoorPos,
      secretRoomDoorBounds,
      exitGatePos,
      exitGateBounds,
      soccerGoal: SOCCER_GOAL_9_14,
      placedObjects,
      rooms,
      corridors,
      corridorFurniture,
      allFurniture,
      walls,
      obstacles,
    };
  }
}

export const spawnStageObjectsUseCase = new SpawnStageObjectsUseCase();
