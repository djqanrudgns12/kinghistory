// Zustand 게임 상태 관리 머신 (HFSM: 로비, 인게임, 비대칭 방 수색, 열쇠 잠금 출구방, 모달, 도감, 엔딩)

import { create } from 'zustand';
import type {
  PlayerCharacter,
  CharacterGender,
  GameDifficulty,
} from '../../01-domain/entities/PlayerCharacter';
import {
  createNewSession,
  getDifficultyConfig,
  normalizeDifficulty,
} from '../../01-domain/entities/PlayerCharacter';
import type { CharacterOutfit } from '../../01-domain/entities/CharacterOutfit';
import {
  DEFAULT_CHARACTER_OUTFIT,
  getRandomCharacterOutfit,
  resolveCharacterOutfit,
} from '../../01-domain/entities/CharacterOutfit';
import type { Stage } from '../../01-domain/entities/Stage';
import type { HistoricalObject } from '../../01-domain/entities/HistoricalObject';
import { getMaskedHistoricalTitle } from '../../01-domain/entities/HistoricalObject';
import type { Quiz } from '../../01-domain/entities/Quiz';
import type { CraftingRecipe, CraftingMaterial } from '../../01-domain/entities/CraftingRecipe';
import { getRecipeScrollName } from '../../01-domain/entities/CraftingRecipe';
import { Coordinate2D } from '../../01-domain/value-objects/Coordinate2D';

import { STAGES_SEED } from '../../03-infrastructure/storage/seed-stages';
import {
  ALL_STAGE_OBJECTS,
  ALL_STAGE_CRAFTING,
  getObjectById,
  getQuizByObjectId,
} from '../../03-infrastructure/storage/seed-objects';
import { LocalProgressRepository } from '../../03-infrastructure/database/LocalProgressRepository';

import {
  spawnStageObjectsUseCase,
  generateRandomLayoutSeed,
  distanceToRectMeters,
  isPlayerNearWorkbench,
  isPlayerNearAltar,
  findNearbyLabCounter,
  getBlockDisplayName,
  getBlockShardReward,
  type RoomLayout,
  type PlacedRoomObject,
  type SchoolFurniture,
  type RecipeScrollData,
  type BlockVariant,
} from '../use-cases/SpawnStageObjectsUseCase';
import {
  findLabExperiment,
  type LabReagentId,
  type LabExperimentOutcome,
} from '../../01-domain/entities/LabExperiment';
import {
  SECRET_ROOM_26_REWARD_ID,
  SECRET_ROOM_26_REWARD_IMAGE,
  SECRET_ROOM_26_REWARD_NAME,
} from '../../01-domain/constants/secretRoom26Reward';
import { solveQuizUseCase, type SolveQuizResult } from '../use-cases/SolveQuizUseCase';
import { craftKeyToolUseCase, type CraftResult } from '../use-cases/CraftKeyToolUseCase';
import {
  verifyAltarSlotsUseCase,
  type AltarVerificationResult,
} from '../use-cases/VerifyAltarSlotsUseCase';
import {
  buildMonsterNavGrid,
  collectSafeLanternPositions,
  createInitialGlitchMonster,
  stepGlitchMonster,
  type GlitchMonsterState,
  type MonsterNavGrid,
  type NoiseEvent,
} from '../use-cases/GlitchMonsterAI';
import {
  soundService,
  BGM_TRACKS,
  type BgmTrackId,
} from '../../04-presentation/audio/SoundService';
import {
  coopTransport,
  deriveLayoutSeedFromRoomCode,
  normalizeRoomCode,
  type CoopPingData,
  type CoopPlayerProfile,
  type CoopRole,
  type CoopStatus,
  type CoopTransportKind,
  type CoopWorldSnapshot,
  type RemotePartnerState,
} from '../../03-infrastructure/multiplayer/CoopRoomTransport';

const progressRepo = new LocalProgressRepository();
let coopCallbacksBound = false;
let lastCoopStateSentAt = 0;
let lastCoopMonsterSentAt = 0;
let lastCoopWorldSigSent = '';
let lastCoopWorldCheckAt = 0;
let applyingRemoteCoopWorld = false;
let latestCoopProfile: CoopPlayerProfile | null = null;
const NOTIFICATION_AUTO_HIDE_MS = 3000;
let notificationHideTimer: ReturnType<typeof setTimeout> | null = null;
let notificationSeq = 0;

function scheduleNotificationAutoHide(
  msg: string | null | undefined,
  clearFn: () => void
) {
  if (notificationHideTimer !== null) {
    clearTimeout(notificationHideTimer);
    notificationHideTimer = null;
  }
  notificationSeq += 1;
  if (!msg) return;
  const currentSeq = notificationSeq;
  notificationHideTimer = setTimeout(() => {
    if (notificationSeq === currentSeq) {
      notificationHideTimer = null;
      clearFn();
    }
  }, NOTIFICATION_AUTO_HIDE_MS);
}

let lastLowArchHintAt = 0;
let cachedMonsterNavGrid: MonsterNavGrid | null = null;
let cachedMonsterNavUnlocked = false;
let cachedMonsterNavSecretUnlocked = false;
let lastGlitchPulseSoundAt = 0;
let lastPlayerSample: { x: number; y: number; at: number } | null = null;
let latestNoiseEvent: NoiseEvent | null = null;
let lastNoiseToastAt = 0;

function isPlayerUnderLowArch(
  pos: Coordinate2D,
  roomLayout: RoomLayout | null,
  radius = 0.36
): boolean {
  if (!roomLayout?.walls) return false;
  for (const w of roomLayout.walls) {
    if (w.kind !== 'LOW_ARCH') continue;
    const closestX = Math.max(w.x, Math.min(pos.x, w.x + w.w));
    const closestY = Math.max(w.y, Math.min(pos.y, w.y + w.h));
    const dx = pos.x - closestX;
    const dy = pos.y - closestY;
    if (dx * dx + dy * dy < radius * radius) {
      return true;
    }
  }
  return false;
}

export type AppView = 'LOBBY' | 'GAME' | 'ENCYCLOPEDIA' | 'STAGE_CLEAR' | 'ENDING';
export type CameraMode = 'FIRST_PERSON' | 'TOP_DOWN';
export type DominantHand = 'RIGHT' | 'LEFT';

export interface WalsunBallState {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  spinAngle: number;
  isOnMap: boolean;
  goalCount: number;
  lastGoalAt: number;
  lastDribbleSoundAt: number;
}

export interface GoalFireworkEvent {
  id: number;
  x: number;
  y: number;
  goalCount: number;
}
export type PlayerMotionState = 'IDLE' | 'WALK' | 'SPRINT' | 'CROUCH' | 'JUMP' | 'DASH';
export type InteractMotionKind = 'SEARCH' | 'PICKUP' | 'UNLOCK' | 'CRAFT' | null;

const DOMINANT_HAND_STORAGE_KEY = 'obsidian_vault_dominant_hand';

function loadSavedDominantHand(): DominantHand {
  if (typeof window === 'undefined') return 'RIGHT';
  try {
    const saved = window.localStorage.getItem(DOMINANT_HAND_STORAGE_KEY);
    return saved === 'LEFT' ? 'LEFT' : 'RIGHT';
  } catch {
    return 'RIGHT';
  }
}

export type ModalType =
  | 'NONE'
  | 'QUIZ'
  | 'WORKBENCH'
  | 'ALTAR'
  | 'INVENTORY'
  | 'HELP'
  | 'RESET_ALERT'
  | 'LIBRARY_BOOK'
  | 'FURNITURE_INSPECT'
  | 'NARROW_GAP'
  | 'WARDROBE'
  | 'GAME_OVER';

export type { GlitchMonsterState };
export type {
  CoopPingData,
  CoopPlayerProfile,
  CoopRole,
  CoopStatus,
  CoopTransportKind,
  RemotePartnerState,
};

export function yawToCardinal(yaw: number): 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' {
  const a = Math.atan2(Math.sin(yaw), Math.cos(yaw));
  if (a >= -Math.PI * 0.25 && a <= Math.PI * 0.25) return 'RIGHT';
  if (a > Math.PI * 0.25 && a < Math.PI * 0.75) return 'DOWN';
  if (a >= -Math.PI * 0.75 && a < -Math.PI * 0.25) return 'UP';
  return 'LEFT';
}

export function cardinalToYaw(facing: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT'): number {
  if (facing === 'RIGHT') return 0;
  if (facing === 'DOWN') return Math.PI / 2;
  if (facing === 'LEFT') return Math.PI;
  return -Math.PI / 2;
}

function cloneSession(s: PlayerCharacter): PlayerCharacter {
  return {
    ...s,
    outfit: resolveCharacterOutfit(s.outfit),
    inventory: s.inventory.map((item) => ({ ...item })),
    quizLogs: s.quizLogs.map((log) => ({ ...log })),
    collectedObjectIds: [...s.collectedObjectIds],
    updatedAt: Date.now(),
  };
}

function computeNearbyInteractive(
  pos: Coordinate2D,
  roomLayout: RoomLayout,
  isExitRoomUnlocked: boolean,
  cameraMode: CameraMode = 'TOP_DOWN',
  playerYaw = -Math.PI / 2,
  litBrazierIds: string[] = []
): PlacedRoomObject | null {
  let nearest: PlacedRoomObject | null = null;
  let bestScore = 9999;
  const fwdX = Math.cos(playerYaw);
  const fwdY = Math.sin(playerYaw);

  for (const obj of roomLayout.placedObjects) {
    if (obj.isCollected) continue;
    if (obj.type === 'LOCKED_DOOR' && isExitRoomUnlocked) continue;
    if (obj.type === 'EXIT_GATE' && !isExitRoomUnlocked) continue;

    const d = obj.bounds
      ? distanceToRectMeters(pos.x, pos.y, obj.bounds.x, obj.bounds.y, obj.bounds.w, obj.bounds.h)
      : pos.distanceTo(obj.position);

    // 바닥 은닉 아이템은 5.2m 이내 접근 시 발견 상태로 전환
    if (d <= 5.2 && !obj.isDiscovered && obj.type !== 'FURNITURE') {
      obj.isDiscovered = true;
    }

    const baseInteractDist =
      cameraMode === 'FIRST_PERSON'
        ? obj.interactionDistanceMeters + 0.45
        : obj.interactionDistanceMeters;

    const effectiveMaxDist =
      obj.type === 'HISTORICAL_OBJECT' ||
      obj.type === 'CRAFTING_MATERIAL' ||
      obj.type === 'CRAFTING_RECIPE' ||
      obj.type === 'PUZZLE_PIECE' ||
      obj.type === 'MINEABLE_RUBBLE' ||
      obj.type === 'BRAZIER' ||
      obj.type === 'WARDROBE' ||
      obj.type === 'LANTERN_POST' ||
      obj.type === 'AIRBORNE_CACHE'
        ? Math.max(baseInteractDist, 2.85)
        : Math.max(baseInteractDist, 2.35);

    if (d <= effectiveMaxDist) {
      let priorityPenalty = 0;
      if (obj.type === 'WARDROBE') {
        // 긴급 은신 옷장은 괴물 추격 중 즉각 숨을 수 있도록 높은 우선순위 부여
        priorityPenalty = -3.2;
      } else if (obj.type === 'PUZZLE_PIECE') {
        priorityPenalty = -4.2;
      } else if (
        obj.type === 'CRAFTING_MATERIAL' ||
        obj.type === 'CRAFTING_RECIPE' ||
        obj.type === 'HISTORICAL_OBJECT' ||
        obj.type === 'AIRBORNE_CACHE'
      ) {
        // 바닥 아이템·봉인 광석·공중 은닉함이 주변 빈 가구에 가려지지 않도록 최우선 타겟팅
        priorityPenalty = -3.8;
      } else if (obj.type === 'MINEABLE_RUBBLE') {
        priorityPenalty = -2.2;
      } else if (obj.type === 'LANTERN_POST') {
        priorityPenalty = 1.4;
      } else if (obj.type === 'BRAZIER') {
        priorityPenalty = litBrazierIds.includes(obj.id) ? 6.0 : -2.1;
      } else if (obj.type === 'GROUND_SPIKE' || obj.type === 'CEILING_RUNE') {
        priorityPenalty = 4.5;
      } else if (
        obj.type === 'WORKBENCH' ||
        obj.type === 'ALTAR' ||
        obj.type === 'NARROW_GAP' ||
        obj.type === 'BOOKSHELF' ||
        obj.type === 'LOCKED_DOOR' ||
        obj.type === 'SECRET_ROOM_DOOR' ||
        obj.type === 'EXIT_GATE'
      ) {
        priorityPenalty = -2.4;
      } else if (obj.type === 'FURNITURE') {
        const furn = roomLayout.allFurniture.find((f) => f.id === obj.id);
        const alreadyCleared =
          furn && furn.isSearched && (!furn.hiddenPayload || furn.hiddenPayload.isCollected);
        if (furn?.type === 'LAB_COUNTER' || furn?.id === 'fc_secret26_safe') {
          // 과학 실험대·26번방 비보 금고는 수색 완료 후에도 언제든 실험·비밀 문제 보상을 이용할 수 있도록 우선 타겟팅 유지
          priorityPenalty = alreadyCleared ? -0.4 : -1.4;
        } else if (alreadyCleared) {
          priorityPenalty = 12;
        } else if (furn && !furn.isContainer) {
          priorityPenalty = 1.0;
        }
      }

      // 1인칭 시점에서는 플레이어가 바라보는 정면 시야각 대상을 우선 선택
      if (cameraMode === 'FIRST_PERSON') {
        const targetX = obj.bounds
          ? Math.max(obj.bounds.x, Math.min(pos.x + fwdX * 1.5, obj.bounds.x + obj.bounds.w))
          : obj.position.x;
        const targetY = obj.bounds
          ? Math.max(obj.bounds.y, Math.min(pos.y + fwdY * 1.5, obj.bounds.y + obj.bounds.h))
          : obj.position.y;
        const vx = targetX - pos.x;
        const vy = targetY - pos.y;
        const vLen = Math.hypot(vx, vy);
        if (vLen > 0.15) {
          const dot = (vx / vLen) * fwdX + (vy / vLen) * fwdY;
          if (dot > 0.65) {
            priorityPenalty -= 1.8;
          } else if (dot > 0.25) {
            priorityPenalty -= 0.7;
          } else if (dot < -0.25 && d > 0.8) {
            priorityPenalty += 4.2;
          }
        }
      }

      const score = d + priorityPenalty;
      if (score < bestScore) {
        bestScore = score;
        nearest = obj;
      }
    }
  }

  return nearest;
}

export interface GameState {
  // 뷰 및 모달
  currentView: AppView;
  activeModal: ModalType;
  notificationMessage: string | null;
  isMapExpanded: boolean;
  workbenchPreloadItemId: string | null;

  // 세션 & 플레이어
  session: PlayerCharacter | null;
  selectedOutfit: CharacterOutfit;

  // 스테이지 및 공간
  currentStage: Stage | null;
  roomLayout: RoomLayout | null;
  playerPos: Coordinate2D;
  playerFacing: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
  cameraMode: CameraMode;
  dominantHand: DominantHand;
  playerYaw: number;
  playerPitch: number;
  nearbyInteractive: PlacedRoomObject | null;
  currentRoomName: string;
  isExitRoomUnlocked: boolean;
  isSecretRoom26Unlocked: boolean;

  // 스태미나 & 캐릭터 모션 물리 상태
  stamina: number;
  maxStamina: number;
  isExhausted: boolean;
  staminaBuffUntil: number;
  staminaRecoveryDelayUntil: number;
  motionState: PlayerMotionState;
  isCrouching: boolean;
  jumpOffsetZ: number;
  jumpVelocityZ: number;
  landingDip: number;
  dashUntil: number;
  dashCooldownUntil: number;
  dashDir: { x: number; y: number };
  lastInteractAnimAt: number;
  lastInteractKind: InteractMotionKind;

  // 가구 수색 & 과학 실험대 서브 시스템
  activeFurniture: SchoolFurniture | null;
  completedExperimentIds: string[];
  lastLabRefineryAt: number;
  lastExperimentResult: LabExperimentOutcome | null;

  // 상호작용 서브 시스템
  activeQuiz: Quiz | null;
  activeQuizObject: HistoricalObject | null;
  activeQuizHidingSpot: string | null;
  lastQuizResult: SolveQuizResult | null;

  activeRecipe: CraftingRecipe | null;
  lastCraftResult: CraftResult | null;

  altarSlots: (HistoricalObject | null)[]; // 10칸
  lastAltarResult: AltarVerificationResult | null;

  // 오디오 & BGM 테마 트랙
  isMuted: boolean;
  bgmTrackId: BgmTrackId;
  currentEraZoneNumber: number;

  // 26번방 보상 공 [왈순] 물리 & 골인 폭죽 상태
  walsunBall: WalsunBallState;
  lastGoalFireworkEvent: GoalFireworkEvent | null;

  // 블록 핫바 & 곡괭이 채굴·단조 강화·탐색·봉화 기믹 상태
  selectedHotbarIndex: number;
  lastPickaxeSwingAt: number;
  oreShards: number;
  totalMinedCount: number;
  pickaxeTier: 1 | 2 | 3;
  lanternTier: 1 | 2 | 3;
  radarActiveUntil: number;
  litBrazierIds: string[];
  lastBlockEffect: {
    id: number;
    x: number;
    y: number;
    variant: BlockVariant;
    broken: boolean;
  } | null;

  // 난이도 생존 & 글리치 괴물 & 9개 은신 옷장 상태 (지옥 / 멸망 모드 연동)
  playerHp: number;
  maxPlayerHp: number;
  isPlayerDead: boolean;
  lastDamagedAt: number;
  hidingWardrobeId: string | null;
  isNearSafeLantern: boolean;
  monster: GlitchMonsterState | null;
  monsterDistanceMeters: number;

  // 액션
  initNewGame: (
    learnerName: string,
    gender: CharacterGender,
    difficulty: GameDifficulty,
    outfit?: Partial<CharacterOutfit>,
    layoutSeed?: number
  ) => Promise<void>;
  loadSavedGame: () => Promise<boolean>;
  updateCharacterOutfit: (patch: Partial<CharacterOutfit>) => void;
  updateCharacterProfile: (patch: {
    learnerName?: string;
    characterGender?: CharacterGender;
    difficulty?: GameDifficulty;
  }) => void;
  randomizeCharacterOutfit: () => void;
  selectStage: (stageNumber: number, forcedLayoutSeed?: number) => void;
  setAppView: (view: AppView) => void;
  openModal: (modal: ModalType) => void;
  openWorkbenchWithItem: (itemId: string | null) => void;
  closeModal: () => void;
  toggleMapExpanded: () => void;
  setNotification: (msg: string | null) => void;

  // 시점 & 모션 & 스태미나 액션
  setCameraMode: (mode: CameraMode) => void;
  toggleCameraMode: () => void;
  setDominantHand: (hand: DominantHand) => void;
  toggleDominantHand: () => void;
  rotatePlayerLook: (deltaYaw: number, deltaPitch?: number) => void;
  stepPlayerPhysics: (params: {
    forward: number;
    strafe: number;
    worldDx?: number;
    worldDy?: number;
    wantSprint: boolean;
    dtSeconds: number;
  }) => void;
  triggerJump: () => void;
  triggerDash: (forwardInput?: number, strafeInput?: number) => void;
  setCrouching: (crouch: boolean) => void;
  toggleCrouch: () => void;
  restoreStaminaBoost: (sourceLabel?: string) => void;

  // 글리치 괴물 AI & 옷장 은신 & 사망 재도전 액션
  stepMonsterAI: (dtSeconds: number) => void;
  enterWardrobe: (wardrobeId: string) => void;
  exitWardrobe: () => void;
  retryAfterDeath: () => void;

  // 2인 협동 멀티플레이어 (방번호 생성·입장·실시간 동기화·핑)
  coopRole: CoopRole;
  coopStatus: CoopStatus;
  coopRoomCode: string | null;
  coopLayoutSeed: number | null;
  coopTransportKind: CoopTransportKind;
  coopError: string | null;
  remotePartner: RemotePartnerState | null;
  coopPings: CoopPingData[];
  createCoopRoom: (profile: CoopPlayerProfile, requestedCode?: string) => string;
  joinCoopRoom: (roomCode: string, profile: CoopPlayerProfile) => boolean;
  leaveCoopRoom: () => void;
  startCoopGameAsHost: (profile: CoopPlayerProfile) => Promise<void>;
  syncCoopPlayerState: () => void;
  broadcastCoopWorldSync: (reason?: string) => void;
  sendCoopPing: (label?: string) => void;

  // 캐릭터 이동 & 상호작용 & 채굴 & 단조 강화
  movePlayer: (dx: number, dy: number, isSprinting?: boolean, dtSeconds?: number) => void;
  selectHotbarSlot: (index: number) => void;
  swingPickaxe: (preferredTargetId?: string) => void;
  upgradePickaxe: () => void;
  upgradeLantern: () => void;
  triggerRelicRadar: () => void;
  interact: () => void;
  interactWithTarget: (targetId?: string) => void;

  // 가구 내부 아이템 수거 / 감정 퀴즈 진입 / 과학 실험대 실험 실행
  collectFromFurniture: (furnitureId: string) => void;
  startQuizFromFurniture: (furnitureId: string) => void;
  openNearestLabCounter: () => void;
  runLabExperiment: (
    reagentA: LabReagentId,
    reagentB: LabReagentId
  ) => LabExperimentOutcome | null;

  // 퀴즈
  submitQuizAnswer: (selectedOption: 'A' | 'B' | 'C' | 'D' | null, timeTaken: number) => void;

  // 조합 & 열쇠
  craftTool: () => void;
  craftIntermediateTool: () => void;
  craftFinalItemWithTool: () => void;
  craftWithSlots: (item1Id: string, item2Id: string) => void;
  retrieveKey: () => void;

  // 제단
  placeInAltar: (slotIndex: number, objectId: string) => void;
  removeFromAltar: (slotIndex: number) => void;
  verifyAltar: () => void;

  // 잠긴 출구방·26번 비밀의 방 개방·보상(왈순 공 굴리기·차기·골인 폭죽) & 스테이지 탈출 & 오디오 제어
  unlockExitRoomDoor: () => void;
  unlockSecretRoom26Door: () => void;
  claimSecretRoom26Reward: () => boolean;
  spawnWalsunBallAtPlayer: () => void;
  kickWalsunBall: (targetDirX?: number, targetDirY?: number) => void;
  stepWalsunBallPhysics: (dtSeconds: number) => void;
  tryExitGate: () => void;
  nextStage: () => void;
  restartUnifiedRun: () => void;
  setBgmTrack: (trackId: BgmTrackId) => void;
  cycleBgmTrack: () => void;
  toggleMute: () => void;
}

export const useGameStore = create<GameState>((rawSet, get) => {
  const clearNotification = () => {
    rawSet({ notificationMessage: null });
  };

  const set = ((
    partial:
      | GameState
      | Partial<GameState>
      | ((state: GameState) => GameState | Partial<GameState>),
    replace?: boolean
  ) => {
    if (typeof partial === 'function') {
      const wrappedUpdater = (state: GameState) => {
        const next = partial(state);
        if (next && typeof next === 'object' && 'notificationMessage' in next) {
          scheduleNotificationAutoHide(next.notificationMessage, clearNotification);
        }
        return next;
      };
      if (replace) {
        rawSet(wrappedUpdater as (state: GameState) => GameState, true);
      } else {
        rawSet(wrappedUpdater);
      }
      return;
    }

    if (partial && typeof partial === 'object' && 'notificationMessage' in partial) {
      scheduleNotificationAutoHide(partial.notificationMessage, clearNotification);
    }
    if (replace) {
      rawSet(partial as GameState, true);
    } else {
      rawSet(partial);
    }
  }) as typeof rawSet;

  return {
  currentView: 'LOBBY',
  activeModal: 'NONE',
  notificationMessage: null,
  isMapExpanded: false,
  workbenchPreloadItemId: null,

  session: null,
  selectedOutfit: { ...DEFAULT_CHARACTER_OUTFIT },

  currentStage: null,
  roomLayout: null,
  playerPos: new Coordinate2D(120, 81),
  playerFacing: 'UP',
  cameraMode: 'TOP_DOWN',
  dominantHand: loadSavedDominantHand(),
  playerYaw: -Math.PI / 2,
  playerPitch: 0,
  nearbyInteractive: null,
  currentRoomName: '황실 수장고 중앙 대광장 (통합 허브)',
  isExitRoomUnlocked: false,
  isSecretRoom26Unlocked: false,

  stamina: 100,
  maxStamina: 100,
  isExhausted: false,
  staminaBuffUntil: 0,
  staminaRecoveryDelayUntil: 0,
  motionState: 'IDLE',
  isCrouching: false,
  jumpOffsetZ: 0,
  jumpVelocityZ: 0,
  landingDip: 0,
  dashUntil: 0,
  dashCooldownUntil: 0,
  dashDir: { x: 0, y: -1 },
  lastInteractAnimAt: 0,
  lastInteractKind: null,

  activeFurniture: null,
  completedExperimentIds: [],
  lastLabRefineryAt: 0,
  lastExperimentResult: null,

  activeQuiz: null,
  activeQuizObject: null,
  activeQuizHidingSpot: null,
  lastQuizResult: null,

  activeRecipe: null,
  lastCraftResult: null,

  altarSlots: Array(10).fill(null),
  lastAltarResult: null,

  isMuted: false,
  bgmTrackId: 'ROYAL_CHRONICLE',
  currentEraZoneNumber: 0,

  selectedHotbarIndex: 0,
  lastPickaxeSwingAt: 0,
  oreShards: 4,
  totalMinedCount: 0,
  pickaxeTier: 1,
  lanternTier: 1,
  radarActiveUntil: 0,
  litBrazierIds: [],
  lastBlockEffect: null,
  walsunBall: {
    x: 143.5,
    y: 153.6,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    spinAngle: 0,
    isOnMap: false,
    goalCount: 0,
    lastGoalAt: 0,
    lastDribbleSoundAt: 0,
  },
  lastGoalFireworkEvent: null,

  playerHp: 3,
  maxPlayerHp: 3,
  isPlayerDead: false,
  lastDamagedAt: 0,
  hidingWardrobeId: null,
  isNearSafeLantern: false,
  monster: null,
  monsterDistanceMeters: 999,

  coopRole: 'NONE',
  coopStatus: 'IDLE',
  coopRoomCode: null,
  coopLayoutSeed: null,
  coopTransportKind: null,
  coopError: null,
  remotePartner: null,
  coopPings: [],

  initNewGame: async (learnerName, gender, difficulty, outfit, layoutSeed) => {
    const resolvedOutfit = resolveCharacterOutfit(outfit ?? get().selectedOutfit);
    const session = createNewSession(learnerName, gender, difficulty, resolvedOutfit);
    session.unlockedStageMax = 10;

    set({ session, selectedOutfit: resolvedOutfit });
    get().selectStage(1, layoutSeed);
    void progressRepo.saveSession(session);
  },

  loadSavedGame: async () => {
    const session = await progressRepo.getLatestSession();
    if (!session) return false;

    const resolvedOutfit = resolveCharacterOutfit(session.outfit);
    session.outfit = resolvedOutfit;
    session.difficulty = normalizeDifficulty(session.difficulty);
    set({ session, selectedOutfit: resolvedOutfit });
    get().selectStage(1);
    return true;
  },

  updateCharacterOutfit: (patch) => {
    const current = get().selectedOutfit;
    const nextOutfit = resolveCharacterOutfit({ ...current, ...patch });
    const existingSession = get().session;

    if (existingSession) {
      const updatedSession = cloneSession(existingSession);
      updatedSession.outfit = nextOutfit;
      set({ selectedOutfit: nextOutfit, session: updatedSession });
      void progressRepo.saveSession(updatedSession);
    } else {
      set({ selectedOutfit: nextOutfit });
    }
  },

  updateCharacterProfile: (patch) => {
    const existingSession = get().session;
    if (!existingSession) return;
    const updatedSession = cloneSession(existingSession);
    if (patch.learnerName && patch.learnerName.trim()) {
      updatedSession.learnerName = patch.learnerName.trim();
    }
    if (patch.characterGender) {
      updatedSession.characterGender = patch.characterGender;
    }
    if (patch.difficulty) {
      updatedSession.difficulty = patch.difficulty;
    }
    set({ session: updatedSession });
    void progressRepo.saveSession(updatedSession);
  },

  randomizeCharacterOutfit: () => {
    const randomOutfit = getRandomCharacterOutfit();
    get().updateCharacterOutfit(randomOutfit);
  },

  selectStage: (_stageNumber, forcedLayoutSeed) => {
    const stage = STAGES_SEED[0];
    const stageId = stage.stageId; // 'STAGE_01' (10대 시대 통합 스테이지)
    const objects = ALL_STAGE_OBJECTS[stageId] || [];
    const recipe = ALL_STAGE_CRAFTING[stageId];

    if (!recipe) return;

    const scrollName = getRecipeScrollName(recipe);

    const st = get();
    const session = st.session;
    const activeDifficulty = normalizeDifficulty(session?.difficulty);
    const diffCfg = getDifficultyConfig(activeDifficulty);
    // 2인 협동 모드에서는 방장과 게스트가 항상 100% 동일한 방 배치를 생성하도록 방번호/공유 시드 강제 적용
    const layoutSeed =
      forcedLayoutSeed !== undefined
        ? forcedLayoutSeed >>> 0
        : st.coopRole !== 'NONE' && st.coopRoomCode
        ? (st.coopLayoutSeed ?? deriveLayoutSeedFromRoomCode(st.coopRoomCode)) >>> 0
        : generateRandomLayoutSeed(st.roomLayout?.layoutSeed);

    const layout = spawnStageObjectsUseCase.execute({
      stageId,
      mapWidthMeters: stage.mapWidthMeters,
      mapHeightMeters: stage.mapHeightMeters,
      objects,
      materials: recipe.materials,
      recipeScrollName: scrollName,
      recipeScrollHint: recipe.recipeScrollHint,
      craftedToolName: recipe.craftedToolName,
      minDistanceMeters: stage.keyMinDistanceMeters,
      difficulty: activeDifficulty,
      layoutSeed,
    });

    cachedMonsterNavGrid = buildMonsterNavGrid(layout, false, false);
    cachedMonsterNavUnlocked = false;
    cachedMonsterNavSecretUnlocked = false;
    lastGlitchPulseSoundAt = 0;
    lastPlayerSample = { x: layout.playerSpawn.x, y: layout.playerSpawn.y, at: Date.now() };
    latestNoiseEvent = null;
    lastNoiseToastAt = 0;

    if (session) {
      session.difficulty = activeDifficulty;
      session.currentStageNumber = 1;
      session.unlockedStageMax = 10;
      progressRepo.saveSession(session);

      // 이미 인벤토리에 보유한 아이템 수집 상태 동기화
      const ownedIds = new Set(session.inventory.map((i) => i.itemId));
      for (const p of layout.placedObjects) {
        if (ownedIds.has(p.id)) {
          p.isCollected = true;
          if (p.blockEncased) {
            p.blockEncased.hp = 0;
          }
        }
      }
      for (const f of layout.allFurniture) {
        if (f.hiddenPayload && ownedIds.has(f.hiddenPayload.id)) {
          f.hiddenPayload.isCollected = true;
          f.isSearched = true;
        }
      }
    }

    const clonedRecipe: CraftingRecipe = JSON.parse(JSON.stringify(recipe));
    if (session) {
      clonedRecipe.isRecipeDiscovered = session.inventory.some(
        (i) => i.itemId === `RECIPE_${stageId}` || (i.itemType === 'CRAFTING_RECIPE' && i.stageId === stageId)
      );
      clonedRecipe.isToolCrafted = session.inventory.some(
        (i) => i.itemId === `INTERMEDIATE_TOOL_${stageId}`
      );
      clonedRecipe.isCrafted = session.inventory.some(
        (i) => i.itemId === `CRAFTED_TOOL_${stageId}`
      );
      clonedRecipe.isKeyRetrieved = session.inventory.some(
        (i) => i.itemId === `KEY_${stageId}`
      );
    }

    soundService.setDynamicEraZone(0);

    const initialMonster = diffCfg.hasMonster ? createInitialGlitchMonster(layout) : null;
    const initialMonsterDist = initialMonster
      ? Math.hypot(
          layout.playerSpawn.x - initialMonster.x,
          layout.playerSpawn.y - initialMonster.y
        )
      : 999;

    const s26Room = layout.rooms.find((r) => r.id === 'ROOM_SECRET_26');
    const s26DefaultX = s26Room ? Math.round((s26Room.x + s26Room.w * 0.5) * 10) / 10 : 143.5;
    const s26DefaultY = s26Room ? Math.round((s26Room.y + s26Room.h * 0.5) * 10) / 10 : 153.6;

    let entryNotification =
      '🏛️ [10대 시대 통합 대미궁] 입장! 모든 방과 아이템 위치가 새롭게 무작위 재배치되었습니다. 미궁을 탐험해 단서를 찾으세요!';
    if (activeDifficulty === 'EASY') {
      entryNotification =
        '☀️ [쉬움 모드] 수장고 전체 조명이 환하게 켜졌습니다! 편안하게 미궁을 탐색하고 유물을 수집하세요.';
    } else if (activeDifficulty === 'HARD') {
      entryNotification =
        '🔥 [어려움 모드] 스태미나 회복이 크게 느려지며, 모든 광맥·블록 채굴에 10회 클릭이 필요합니다!';
    } else if (activeDifficulty === 'HELL') {
      entryNotification =
        '👁️ [지옥 모드] 글리치 괴물이 출현했습니다! 3대 맞으면 사망합니다. 황실 등불 근처로 도망치거나 옷장 9개에 숨으세요!';
    } else if (activeDifficulty === 'APOCALYPSE') {
      entryNotification =
        '💀 [멸망 모드] 초고속 글리치 괴물 출현 · 단 한 방에 즉사! 등불 안전지대와 9개 옷장을 활용해 생존하세요!';
    }

    set({
      session: session ? cloneSession(session) : null,
      currentStage: stage,
      roomLayout: layout,
      playerPos: layout.playerSpawn,
      playerFacing: 'UP',
      playerYaw: -Math.PI / 2,
      playerPitch: 0,
      stamina: 100,
      maxStamina: 100,
      isExhausted: false,
      staminaBuffUntil: 0,
      staminaRecoveryDelayUntil: 0,
      motionState: 'IDLE',
      isCrouching: false,
      jumpOffsetZ: 0,
      jumpVelocityZ: 0,
      landingDip: 0,
      dashUntil: 0,
      dashCooldownUntil: 0,
      lastInteractAnimAt: 0,
      lastInteractKind: null,
      oreShards: 4,
      totalMinedCount: 0,
      pickaxeTier: 1,
      lanternTier: 1,
      radarActiveUntil: 0,
      litBrazierIds: [],
      playerHp: diffCfg.maxPlayerHp,
      maxPlayerHp: diffCfg.maxPlayerHp,
      isPlayerDead: false,
      lastDamagedAt: 0,
      hidingWardrobeId: null,
      isNearSafeLantern: false,
      monster: initialMonster,
      monsterDistanceMeters: initialMonsterDist,
      nearbyInteractive: computeNearbyInteractive(
        layout.playerSpawn,
        layout,
        false,
        get().cameraMode,
        -Math.PI / 2,
        []
      ),
      currentRoomName: '황실 수장고 중앙 대광장 (통합 허브)',
      currentEraZoneNumber: 0,
      isExitRoomUnlocked: false,
      isSecretRoom26Unlocked: false,
      workbenchPreloadItemId: null,
      activeFurniture: null,
      completedExperimentIds: [],
      lastLabRefineryAt: 0,
      lastExperimentResult: null,
      activeQuizHidingSpot: null,
      activeRecipe: clonedRecipe,
      altarSlots: Array(10).fill(null),
      lastAltarResult: null,
      lastQuizResult: null,
      currentView: 'GAME',
      activeModal: 'NONE',
      walsunBall: {
        x: session?.inventory.some(
          (i) => i.itemId === SECRET_ROOM_26_REWARD_ID || i.itemType === 'SECRET_REWARD'
        )
          ? layout.playerSpawn.x + 1.8
          : s26DefaultX,
        y: session?.inventory.some(
          (i) => i.itemId === SECRET_ROOM_26_REWARD_ID || i.itemType === 'SECRET_REWARD'
        )
          ? layout.playerSpawn.y
          : s26DefaultY,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        spinAngle: 0,
        isOnMap: Boolean(
          session?.inventory.some(
            (i) => i.itemId === SECRET_ROOM_26_REWARD_ID || i.itemType === 'SECRET_REWARD'
          )
        ),
        goalCount: 0,
        lastGoalAt: 0,
        lastDribbleSoundAt: 0,
      },
      lastGoalFireworkEvent: null,
      notificationMessage: entryNotification,
    });
  },

  setAppView: (view) => set({ currentView: view }),

  openModal: (modal) =>
    set((state) => {
      if (state.activeModal === modal) {
        return {
          activeModal: 'NONE',
          workbenchPreloadItemId: null,
        };
      }

      if (modal === 'WORKBENCH') {
        if (!isPlayerNearWorkbench(state.playerPos, state.roomLayout)) {
          return {
            notificationMessage:
              '⚒️ 제작대는 원격으로 열 수 없습니다. 미궁을 탐색해 제작대를 직접 찾아가 가까이에서 조사[V]하세요!',
          };
        }
        const wbObj = state.roomLayout?.placedObjects.find((p) => p.id === 'WORKBENCH');
        if (wbObj) wbObj.isDiscovered = true;
      }

      if (modal === 'ALTAR') {
        if (!isPlayerNearAltar(state.playerPos, state.roomLayout)) {
          return {
            notificationMessage:
              '🏛️ 유물 설치 제단은 원격으로 열 수 없습니다. 미궁을 탐색해 제단을 직접 찾아가 가까이에서 조사[V]하세요!',
          };
        }
        const altarObj = state.roomLayout?.placedObjects.find((p) => p.id === 'ALTAR');
        if (altarObj) altarObj.isDiscovered = true;
      }

      return {
        activeModal: modal,
        workbenchPreloadItemId: modal === 'WORKBENCH' ? state.workbenchPreloadItemId : null,
      };
    }),

  openWorkbenchWithItem: (itemId) =>
    set((state) => {
      if (!isPlayerNearWorkbench(state.playerPos, state.roomLayout)) {
        return {
          notificationMessage:
            '⚒️ 제작대는 직접 찾아가 가까이 서서 조사[V]하거나 재료를 드래그해야 사용할 수 있습니다.',
        };
      }
      const wbObj = state.roomLayout?.placedObjects.find((p) => p.id === 'WORKBENCH');
      if (wbObj) wbObj.isDiscovered = true;

      if (state.activeRecipe && state.session) {
        state.activeRecipe.isToolCrafted = state.session.inventory.some(
          (i) => i.itemId === `INTERMEDIATE_TOOL_${state.activeRecipe!.stageId}`
        );
        state.activeRecipe.isCrafted = state.session.inventory.some(
          (i) =>
            i.itemId === `CRAFTED_TOOL_${state.activeRecipe!.stageId}` ||
            (i.itemType === 'FINAL_ITEM' && i.stageId === state.activeRecipe!.stageId)
        );
        state.activeRecipe.isKeyRetrieved = state.session.inventory.some(
          (i) => i.itemId === `KEY_${state.activeRecipe!.stageId}`
        );
      }
      return {
        activeModal: 'WORKBENCH',
        workbenchPreloadItemId: itemId,
        lastCraftResult: null,
      };
    }),

  closeModal: () =>
    set({ activeModal: 'NONE', activeFurniture: null, workbenchPreloadItemId: null }),

  toggleMapExpanded: () => set((state) => ({ isMapExpanded: !state.isMapExpanded })),

  setNotification: (msg) => set({ notificationMessage: msg }),

  setCameraMode: (mode) => {
    const state = get();
    if (state.cameraMode === mode) return;
    if (!state.isMuted && state.currentView === 'GAME') {
      soundService.playCameraSwitch();
    }
    const nextYaw =
      mode === 'FIRST_PERSON' ? state.playerYaw : cardinalToYaw(state.playerFacing);
    const refreshed =
      state.roomLayout
        ? computeNearbyInteractive(
            state.playerPos,
            state.roomLayout,
            state.isExitRoomUnlocked,
            mode,
            nextYaw
          )
        : state.nearbyInteractive;
    set({
      cameraMode: mode,
      playerYaw: nextYaw,
      playerPitch: 0,
      nearbyInteractive: refreshed,
      notificationMessage:
        state.currentView === 'GAME'
          ? mode === 'FIRST_PERSON'
            ? '시점 전환: [1인칭 몰입 시점] — 마우스 이동/드래그로 시야 회전, [Shift] 질주, [Space] 점프, [Q] 도약'
            : '시점 전환: [2.5D 조감 시점] — 수장고 전체 도면과 캐릭터 동선을 한눈에 파악합니다.'
          : state.notificationMessage,
    });
  },

  toggleCameraMode: () => {
    const cur = get().cameraMode;
    get().setCameraMode(cur === 'FIRST_PERSON' ? 'TOP_DOWN' : 'FIRST_PERSON');
  },

  setDominantHand: (hand) => {
    const state = get();
    if (state.dominantHand === hand) return;
    try {
      window.localStorage.setItem(DOMINANT_HAND_STORAGE_KEY, hand);
    } catch {
      // localStorage 접근 불가 환경 무시
    }
    set({
      dominantHand: hand,
      notificationMessage:
        state.currentView === 'GAME'
          ? hand === 'LEFT'
            ? '✋ 왼손잡이 모드 적용 — 1인칭 왼손 곡괭이·좌측 액션 패드·우측 조이스틱으로 전환되었습니다.'
            : '🤚 오른손잡이 모드 적용 — 1인칭 오른손 곡괭이·우측 액션 패드·좌측 조이스틱으로 전환되었습니다.'
          : state.notificationMessage,
    });
  },

  toggleDominantHand: () => {
    const cur = get().dominantHand;
    get().setDominantHand(cur === 'RIGHT' ? 'LEFT' : 'RIGHT');
  },

  rotatePlayerLook: (deltaYaw, deltaPitch = 0) => {
    const {
      playerYaw,
      playerPitch,
      playerPos,
      roomLayout,
      isExitRoomUnlocked,
      cameraMode,
      activeModal,
      currentView,
    } = get();
    if (activeModal !== 'NONE' || currentView !== 'GAME') return;

    const rawYaw = playerYaw + deltaYaw;
    const nextYaw = Math.atan2(Math.sin(rawYaw), Math.cos(rawYaw));
    const nextPitch = Math.max(-0.48, Math.min(0.48, playerPitch + deltaPitch));
    const nextFacing = yawToCardinal(nextYaw);
    const nearest = roomLayout
      ? computeNearbyInteractive(playerPos, roomLayout, isExitRoomUnlocked, cameraMode, nextYaw)
      : null;

    set({
      playerYaw: nextYaw,
      playerPitch: nextPitch,
      playerFacing: nextFacing,
      nearbyInteractive: nearest,
    });
  },

  triggerJump: () => {
    const {
      activeModal,
      currentView,
      jumpOffsetZ,
      isExhausted,
      stamina,
      staminaBuffUntil,
      isMuted,
      playerPos,
      roomLayout,
      hidingWardrobeId,
      isPlayerDead,
    } = get();
    if (activeModal !== 'NONE' || currentView !== 'GAME' || isPlayerDead) return;
    if (hidingWardrobeId !== null) {
      get().exitWardrobe();
      return;
    }
    if (jumpOffsetZ > 0.02) return;
    if (isPlayerUnderLowArch(playerPos, roomLayout)) {
      set({
        notificationMessage: '⚠️ 천장이 낮은 통로 아래에서는 점프할 수 없습니다. 빠져나온 뒤 일어서세요.',
      });
      return;
    }

    const now = Date.now();
    const cost = now < staminaBuffUntil ? 6 : 12;

    if (isExhausted || stamina < cost * 0.75) {
      if (!isMuted) soundService.playExhaustedBreath();
      return;
    }

    const nextStamina = Math.max(0, stamina - cost);
    const nextExhausted = nextStamina <= 0.05;
    if (!isMuted) soundService.playJump();

    set({
      stamina: nextStamina,
      isExhausted: nextExhausted,
      staminaRecoveryDelayUntil: now + 850,
      isCrouching: false,
      jumpOffsetZ: 0.025,
      jumpVelocityZ: 4.35,
      motionState: 'JUMP',
    });
  },

  triggerDash: (forwardInput = 1, strafeInput = 0) => {
    const {
      activeModal,
      currentView,
      dashCooldownUntil,
      isExhausted,
      stamina,
      staminaBuffUntil,
      cameraMode,
      playerYaw,
      playerFacing,
      isMuted,
      playerPos,
      roomLayout,
      hidingWardrobeId,
      isPlayerDead,
    } = get();
    if (activeModal !== 'NONE' || currentView !== 'GAME' || hidingWardrobeId !== null || isPlayerDead) return;
    if (isPlayerUnderLowArch(playerPos, roomLayout)) {
      set({
        notificationMessage: '⚠️ 낮은 비밀 통로 안에서는 도약할 수 없습니다. 빠져나온 뒤 사용하세요.',
      });
      return;
    }

    const now = Date.now();
    if (now < dashCooldownUntil) return;

    const cost = now < staminaBuffUntil ? 12 : 24;
    if (isExhausted || stamina < 15) {
      if (!isMuted) soundService.playExhaustedBreath();
      set({
        notificationMessage: '활력(스태미나)이 부족하여 도약할 수 없습니다. 잠시 호흡을 가다듬으세요.',
      });
      return;
    }

    let dirX = 0;
    let dirY = -1;
    if (cameraMode === 'FIRST_PERSON') {
      const f = forwardInput === 0 && strafeInput === 0 ? 1 : forwardInput;
      const s = strafeInput;
      const rx = Math.cos(playerYaw) * f + -Math.sin(playerYaw) * s;
      const ry = Math.sin(playerYaw) * f + Math.cos(playerYaw) * s;
      const len = Math.hypot(rx, ry) || 1;
      dirX = rx / len;
      dirY = ry / len;
    } else {
      if (forwardInput !== 0 || strafeInput !== 0) {
        const len = Math.hypot(strafeInput, -forwardInput) || 1;
        dirX = strafeInput / len;
        dirY = -forwardInput / len;
      } else {
        const yaw = cardinalToYaw(playerFacing);
        dirX = Math.cos(yaw);
        dirY = Math.sin(yaw);
      }
    }

    const nextStamina = Math.max(0, stamina - cost);
    const nextExhausted = nextStamina <= 0.05;
    if (!isMuted) {
      soundService.playDash();
      if (nextExhausted) soundService.playExhaustedBreath();
    }

    set({
      stamina: nextStamina,
      isExhausted: nextExhausted,
      staminaRecoveryDelayUntil: now + 1200,
      isCrouching: false,
      dashUntil: now + 210,
      dashCooldownUntil: now + 720,
      dashDir: { x: dirX, y: dirY },
      motionState: 'DASH',
    });
  },

  setCrouching: (crouch) => {
    const { activeModal, currentView, isCrouching, playerPos, roomLayout } = get();
    if (activeModal !== 'NONE' || currentView !== 'GAME') return;
    if (isCrouching === crouch) return;
    if (!crouch && isPlayerUnderLowArch(playerPos, roomLayout)) {
      set({
        notificationMessage: '⚠️ 천장이 낮은 통로 아래에서는 일어설 수 없습니다. 통로를 빠져나온 뒤 일어서세요.',
      });
      return;
    }
    set({
      isCrouching: crouch,
      motionState: crouch ? 'CROUCH' : 'IDLE',
    });
  },

  toggleCrouch: () => {
    const { isCrouching } = get();
    get().setCrouching(!isCrouching);
  },

  restoreStaminaBoost: (sourceLabel = '휴식 시설') => {
    const { maxStamina, isMuted } = get();
    if (!isMuted) soundService.playStaminaRefresh();
    set({
      stamina: maxStamina,
      isExhausted: false,
      staminaRecoveryDelayUntil: 0,
      staminaBuffUntil: Date.now() + 18000,
      notificationMessage: `[${sourceLabel}] 활력 100% 회복! 18초간 질주·도약 스태미나 소모가 절반으로 감소합니다.`,
    });
  },

  stepPlayerPhysics: ({ forward, strafe, worldDx, worldDy, wantSprint, dtSeconds }) => {
    const {
      playerPos,
      playerYaw,
      playerFacing,
      cameraMode,
      roomLayout,
      activeModal,
      currentView,
      isExitRoomUnlocked,
      isSecretRoom26Unlocked,
      lastAltarResult,
      stamina,
      maxStamina,
      isExhausted,
      staminaBuffUntil,
      staminaRecoveryDelayUntil,
      motionState: prevMotionState,
      isCrouching,
      jumpOffsetZ,
      jumpVelocityZ,
      landingDip,
      dashUntil,
      dashDir,
      isMuted,
      session,
      hidingWardrobeId,
      isPlayerDead,
    } = get();
    if (activeModal !== 'NONE' || currentView !== 'GAME' || !roomLayout || isPlayerDead) return;

    const now = Date.now();
    const clampedDt = Math.min(0.05, Math.max(0.001, dtSeconds));
    const diffCfg = getDifficultyConfig(session?.difficulty);

    // 옷장에 숨어 있을 때는 이동 불가, 스태미나만 천천히 회복
    if (hidingWardrobeId !== null) {
      if (now >= staminaRecoveryDelayUntil && stamina < maxStamina) {
        const hideRegen = 12.0 * diffCfg.staminaRegenMultiplier;
        const nextStamina = Math.min(maxStamina, stamina + hideRegen * clampedDt);
        set({
          stamina: nextStamina,
          isExhausted: isExhausted && nextStamina < 25,
          motionState: 'IDLE',
        });
      }
      return;
    }

    const isDashing = now < dashUntil;
    const hasBuff = now < staminaBuffUntil;

    // 1. 이동 방향 벡터 산출 (1인칭 카메라 기준 vs 월드 기준 — 아날로그 조이스틱 기울기 크기 0~1 보존)
    let moveDx = 0;
    let moveDy = 0;
    if (isDashing) {
      moveDx = dashDir.x;
      moveDy = dashDir.y;
    } else if (
      worldDx !== undefined &&
      worldDy !== undefined &&
      (Math.abs(worldDx) > 0.001 || Math.abs(worldDy) > 0.001)
    ) {
      const len = Math.hypot(worldDx, worldDy) || 1;
      const mag = Math.min(1, len);
      moveDx = (worldDx / len) * mag;
      moveDy = (worldDy / len) * mag;
    } else if (Math.abs(forward) > 0.001 || Math.abs(strafe) > 0.001) {
      if (cameraMode === 'FIRST_PERSON') {
        const rx = Math.cos(playerYaw) * forward + -Math.sin(playerYaw) * strafe;
        const ry = Math.sin(playerYaw) * forward + Math.cos(playerYaw) * strafe;
        const len = Math.hypot(rx, ry) || 1;
        const mag = Math.min(1, len);
        moveDx = (rx / len) * mag;
        moveDy = (ry / len) * mag;
      } else {
        const rx = strafe;
        const ry = -forward;
        const len = Math.hypot(rx, ry) || 1;
        const mag = Math.min(1, len);
        moveDx = (rx / len) * mag;
        moveDy = (ry / len) * mag;
      }
    }

    const isMoving = Math.hypot(moveDx, moveDy) > 0.01;
    const actualSprint =
      !isDashing && isMoving && wantSprint && !isExhausted && stamina > 0.25 && !isCrouching;

    // 2. 스태미나 소모 및 자연 회복
    let nextStamina = stamina;
    let nextExhausted = isExhausted;
    let nextRecoveryDelay = staminaRecoveryDelayUntil;

    if (actualSprint) {
      const drainRate = hasBuff ? 9.5 : 18.5;
      nextStamina = Math.max(0, stamina - drainRate * clampedDt);
      nextRecoveryDelay = now + 850 + diffCfg.staminaDelayBonusMs;
      if (nextStamina <= 0.02) {
        nextStamina = 0;
        if (!isExhausted && !isMuted) {
          soundService.playExhaustedBreath();
        }
        nextExhausted = true;
        nextRecoveryDelay = now + 1300 + diffCfg.staminaDelayBonusMs;
      }
    } else if (!isDashing && now >= staminaRecoveryDelayUntil) {
      // 난이도별 스태미나 자연 회복 배율 적용 (어려움·지옥·멸망은 회복 속도 대폭 저하)
      const baseRegen = (isCrouching ? 15.5 : isMoving ? 4.8 : 10.5) * diffCfg.staminaRegenMultiplier;
      const regenRate = hasBuff ? baseRegen * 1.38 : baseRegen;
      nextStamina = Math.min(maxStamina, stamina + regenRate * clampedDt);
      if (nextExhausted && nextStamina >= 25) {
        nextExhausted = false;
      }
    }

    // 3. 수직 점프 포물선 & 착지 무릎 완충 모션
    let nextJumpZ = jumpOffsetZ;
    let nextJumpVel = jumpVelocityZ;
    let nextLandingDip = landingDip;

    if (jumpOffsetZ > 0 || jumpVelocityZ !== 0) {
      nextJumpZ = jumpOffsetZ + jumpVelocityZ * clampedDt;
      nextJumpVel = jumpVelocityZ - 14.8 * clampedDt;
      if (nextJumpZ <= 0) {
        nextJumpZ = 0;
        nextJumpVel = 0;
        nextLandingDip = 1.0;
        if (!isMuted) soundService.playLand();
      }
    } else if (landingDip > 0) {
      nextLandingDip = Math.max(0, landingDip - clampedDt * 5.6);
    }

    let nextMotionState: PlayerMotionState = 'IDLE';
    if (isDashing) {
      nextMotionState = 'DASH';
    } else if (nextJumpZ > 0.02) {
      nextMotionState = 'JUMP';
    } else if (isCrouching) {
      nextMotionState = 'CROUCH';
    } else if (actualSprint) {
      nextMotionState = 'SPRINT';
    } else if (isMoving) {
      nextMotionState = 'WALK';
    }

    // 완전 정지 및 변화 없을 때 불필요한 리렌더 방지
    if (
      !isMoving &&
      Math.abs(nextStamina - stamina) < 0.001 &&
      nextExhausted === isExhausted &&
      nextJumpZ === jumpOffsetZ &&
      nextLandingDip === landingDip &&
      nextMotionState === prevMotionState
    ) {
      return;
    }

    if (!isMoving) {
      set({
        stamina: nextStamina,
        isExhausted: nextExhausted,
        staminaRecoveryDelayUntil: nextRecoveryDelay,
        jumpOffsetZ: nextJumpZ,
        jumpVelocityZ: nextJumpVel,
        landingDip: nextLandingDip,
        motionState: nextMotionState,
      });
      return;
    }

    // 4. 속도 산출 및 벽·가구 충돌 + 모서리 슬라이드 보정 (240m x 170m 초대형 통합 대미궁 쾌적 이동 속도)
    let speedMetersPerSec = 10.6;
    if (isDashing) {
      speedMetersPerSec = 25.0;
    } else if (actualSprint) {
      speedMetersPerSec = 17.2;
    } else if (isCrouching) {
      speedMetersPerSec = 6.0;
    } else if (nextExhausted) {
      speedMetersPerSec = 7.8;
    }

    const stepDist = speedMetersPerSec * clampedDt;
    const stepX = moveDx * stepDist;
    const stepY = moveDy * stepDist;

    const walls = roomLayout.walls || [];
    const obstacles = roomLayout.obstacles || [];
    const radius = 0.36;
    const canCrawlUnderLowArch = isCrouching && !isDashing && nextJumpZ < 0.15;
    let blockedByLowArch = false;
    let touchedLockedExitDoor = false;
    let touchedLockedSecret26Door = false;
    const hasExitKey = Boolean(
      session?.inventory.some((i) => i.itemType === 'KEY')
    );
    const puzzlePieceCount =
      session?.inventory.filter((i) => i.itemType === 'PUZZLE_PIECE').length ?? 0;
    const hasAllPuzzlePieces = puzzlePieceCount >= 4;

    const collidesWithSolids = (x: number, y: number) => {
      for (const w of walls) {
        const closestX = Math.max(w.x, Math.min(x, w.x + w.w));
        const closestY = Math.max(w.y, Math.min(y, w.y + w.h));
        const distX = x - closestX;
        const distY = y - closestY;
        if (distX * distX + distY * distY < radius * radius) {
          if (w.kind === 'LOW_ARCH') {
            if (canCrawlUnderLowArch) {
              continue;
            }
            blockedByLowArch = true;
            return true;
          }
          return true;
        }
      }
      if (!isExitRoomUnlocked && roomLayout.exitDoorBounds) {
        const dRect = roomLayout.exitDoorBounds;
        const closestX = Math.max(dRect.x, Math.min(x, dRect.x + dRect.w));
        const closestY = Math.max(dRect.y, Math.min(y, dRect.y + dRect.h));
        const distX = x - closestX;
        const distY = y - closestY;
        if (distX * distX + distY * distY < radius * radius) {
          touchedLockedExitDoor = true;
          if (!hasExitKey) {
            return true;
          }
        }
      }
      if (!isSecretRoom26Unlocked && roomLayout.secretRoomDoorBounds) {
        const sRect = roomLayout.secretRoomDoorBounds;
        const closestX = Math.max(sRect.x, Math.min(x, sRect.x + sRect.w));
        const closestY = Math.max(sRect.y, Math.min(y, sRect.y + sRect.h));
        const distX = x - closestX;
        const distY = y - closestY;
        if (distX * distX + distY * distY < radius * radius) {
          touchedLockedSecret26Door = true;
          if (!hasAllPuzzlePieces) {
            return true;
          }
        }
      }
      for (const obs of obstacles) {
        const closestX = Math.max(obs.x, Math.min(x, obs.x + obs.w));
        const closestY = Math.max(obs.y, Math.min(y, obs.y + obs.h));
        const distX = x - closestX;
        const distY = y - closestY;
        if (distX * distX + distY * distY < radius * radius) {
          return true;
        }
      }
      for (const pObj of roomLayout.placedObjects) {
        if (pObj.isCollected || !pObj.blockEncased || pObj.blockEncased.hp <= 0) continue;
        const bx = pObj.position.x - 0.38;
        const by = pObj.position.y - 0.38;
        const bw = 0.76;
        const bh = 0.76;
        const curClosestX = Math.max(bx, Math.min(playerPos.x, bx + bw));
        const curClosestY = Math.max(by, Math.min(playerPos.y, by + bh));
        const curDx = playerPos.x - curClosestX;
        const curDy = playerPos.y - curClosestY;
        if (curDx * curDx + curDy * curDy < radius * radius) continue;

        const closestX = Math.max(bx, Math.min(x, bx + bw));
        const closestY = Math.max(by, Math.min(y, by + bh));
        const distX = x - closestX;
        const distY = y - closestY;
        if (distX * distX + distY * distY < radius * radius) {
          return true;
        }
      }
      return false;
    };

    const minBound = 2.8;
    const maxBoundX = roomLayout.mapWidthMeters - 2.8;
    const maxBoundY = roomLayout.mapHeightMeters - 2.8;

    let curX = playerPos.x;
    let curY = playerPos.y;
    const moveSubSteps = Math.max(1, Math.ceil(stepDist / 0.3));
    const subStepX = stepX / moveSubSteps;
    const subStepY = stepY / moveSubSteps;
    const subStepDist = stepDist / moveSubSteps;

    for (let s = 0; s < moveSubSteps; s++) {
      let nextX = Math.max(minBound, Math.min(maxBoundX, curX + subStepX));
      if (Math.abs(subStepX) > 0.0001 && collidesWithSolids(nextX, curY)) {
        let slid = false;
        if (Math.abs(moveDy) < 0.35) {
          const slideStep = Math.min(subStepDist * 0.85, 0.22);
          for (const probe of [0.22, 0.42, 0.62]) {
            if (!collidesWithSolids(nextX, curY - probe) && !collidesWithSolids(curX, curY - slideStep)) {
              curY = Math.max(minBound, curY - slideStep);
              if (!collidesWithSolids(nextX, curY)) slid = true;
              break;
            }
            if (!collidesWithSolids(nextX, curY + probe) && !collidesWithSolids(curX, curY + slideStep)) {
              curY = Math.min(maxBoundY, curY + slideStep);
              if (!collidesWithSolids(nextX, curY)) slid = true;
              break;
            }
          }
        }
        if (!slid) {
          nextX = curX;
        }
      }

      let nextY = Math.max(minBound, Math.min(maxBoundY, curY + subStepY));
      if (Math.abs(subStepY) > 0.0001 && collidesWithSolids(nextX, nextY)) {
        let slid = false;
        if (Math.abs(moveDx) < 0.35) {
          const slideStep = Math.min(subStepDist * 0.85, 0.22);
          for (const probe of [0.22, 0.42, 0.62]) {
            if (!collidesWithSolids(nextX - probe, nextY) && !collidesWithSolids(nextX - slideStep, curY)) {
              nextX = Math.max(minBound, nextX - slideStep);
              if (!collidesWithSolids(nextX, nextY)) slid = true;
              break;
            }
            if (!collidesWithSolids(nextX + probe, nextY) && !collidesWithSolids(nextX + slideStep, curY)) {
              nextX = Math.min(maxBoundX, nextX + slideStep);
              if (!collidesWithSolids(nextX, nextY)) slid = true;
              break;
            }
          }
        }
        if (!slid) {
          nextY = curY;
        }
      }

      curX = nextX;
      curY = nextY;
    }

    const newX = curX;
    const newY = curY;

    let facing = playerFacing;
    let nextYaw = playerYaw;
    if (cameraMode === 'FIRST_PERSON') {
      facing = yawToCardinal(playerYaw);
    } else {
      if (Math.abs(moveDx) > Math.abs(moveDy)) {
        facing = moveDx > 0 ? 'RIGHT' : 'LEFT';
      } else if (Math.abs(moveDy) > 0) {
        facing = moveDy > 0 ? 'DOWN' : 'UP';
      }
      nextYaw = Math.atan2(moveDy, moveDx);
    }

    const newPos = new Coordinate2D(newX, newY);

    let currentRoomName = '수장고 미궁 회랑';
    let nextEraZoneNumber = 0;
    let inRoom = false;
    if (roomLayout.rooms) {
      for (const r of roomLayout.rooms) {
        if (
          newPos.x >= r.x &&
          newPos.x <= r.x + r.w &&
          newPos.y >= r.y &&
          newPos.y <= r.y + r.h
        ) {
          currentRoomName = `${r.name} (${r.w}m×${r.h}m)`;
          nextEraZoneNumber = r.eraZoneNumber ?? 0;
          inRoom = true;
          if (r.id === 'ROOM_CORE_WORKSHOP') {
            const wb = roomLayout.placedObjects.find((p) => p.id === 'WORKBENCH');
            if (wb) wb.isDiscovered = true;
          } else if (r.id === 'ROOM_CORE_ALTAR') {
            const alt = roomLayout.placedObjects.find((p) => p.id === 'ALTAR');
            if (alt) alt.isDiscovered = true;
          }
          break;
        }
      }
    }
    if (!inRoom && roomLayout.corridors) {
      for (const c of roomLayout.corridors) {
        if (
          newPos.x >= c.x &&
          newPos.x <= c.x + c.w &&
          newPos.y >= c.y &&
          newPos.y <= c.y + c.h
        ) {
          currentRoomName = c.name;
          break;
        }
      }
    }

    if (nextEraZoneNumber !== get().currentEraZoneNumber) {
      soundService.setDynamicEraZone(nextEraZoneNumber);
    }

    // 점프(Space) 게임플레이 연동 판정: 지면 가시 함정 도약 회피 vs 피격 & 천장 공명 풍경 룬 타격
    let jumpNotification: string | undefined;
    let extraRadarUntil = get().radarActiveUntil;
    let extraBuffUntil = staminaBuffUntil;

    for (const obj of roomLayout.placedObjects) {
      if (obj.isCollected) continue;

      if (obj.type === 'GROUND_SPIKE') {
        const dist = newPos.distanceTo(obj.position);
        const trapData = (obj.data as { lastTriggeredAt?: number; lastDodgeAt?: number } | undefined) || {};
        if (dist <= 1.35 && nextJumpZ >= 0.18) {
          if (!trapData.lastDodgeAt || now - trapData.lastDodgeAt > 2200) {
            trapData.lastDodgeAt = now;
            obj.data = trapData;
            if (!isMuted) soundService.playCrystalChime();
            nextStamina = Math.min(maxStamina, nextStamina + 10);
            jumpNotification = '⚡ [도약 회피 성공!] 공중으로 뛰어올라 흑요석 바닥 가시를 완벽히 뛰어넘었습니다! (+스태미나 회복)';
          }
        } else if (dist <= 0.82 && nextJumpZ < 0.18) {
          if (!trapData.lastTriggeredAt || now - trapData.lastTriggeredAt > 2400) {
            trapData.lastTriggeredAt = now;
            obj.data = trapData;
            if (!isMuted) {
              soundService.playTrapTrigger();
              soundService.playExhaustedBreath();
            }
            nextStamina = Math.max(0, nextStamina - 22);
            if (nextStamina <= 0.05) nextExhausted = true;
            nextRecoveryDelay = now + 1400;
            nextLandingDip = 0.85;
            jumpNotification = '💥 [함정 피격!] 흑요석 바닥 가시를 밟아 비틀거렸습니다! (-22 Stamina) [Space] 점프로 뛰어넘으세요!';
          }
        }
      } else if (obj.type === 'CEILING_RUNE') {
        const dist = newPos.distanceTo(obj.position);
        if (dist <= 1.35 && nextJumpZ >= 0.28) {
          const runeData = (obj.data as { lastRungAt?: number } | undefined) || {};
          if (!runeData.lastRungAt || now - runeData.lastRungAt > 12000) {
            runeData.lastRungAt = now;
            obj.data = runeData;
            if (!isMuted) {
              soundService.playCrystalChime();
              soundService.playRadarPulse();
            }
            extraRadarUntil = now + 14000;
            extraBuffUntil = Math.max(extraBuffUntil, now + 14000);
            jumpNotification = `🔔 [${obj.name} 타격!] 점프로 천장 공명 풍경을 울려 14초간 음파 레이더와 질주 가호가 발동되었습니다!`;
          }
        }
      }
    }

    const nearest = computeNearbyInteractive(
      newPos,
      roomLayout,
      isExitRoomUnlocked,
      cameraMode,
      nextYaw,
      get().litBrazierIds
    );

    let lowArchNotification: string | null = null;
    if (blockedByLowArch && now - lastLowArchHintAt > 2500) {
      lastLowArchHintAt = now;
      lowArchNotification =
        '⬇️ 천장이 낮은 비밀 통로입니다! [X] 또는 [Ctrl] 키로 숙여야 통과할 수 있습니다.';
    } else if (touchedLockedExitDoor && !isExitRoomUnlocked) {
      if (hasExitKey) {
        get().unlockExitRoomDoor();
      } else if (now - lastLowArchHintAt > 2500) {
        lastLowArchHintAt = now;
        lowArchNotification =
          '🔒 [⑫ 황실 봉인 출구실] 잠긴 문입니다! 심층 도서관 안쪽 [협소한 틈새]에서 인양 도구로 마스터 열쇠를 먼저 획득하세요.';
      }
    } else if (touchedLockedSecret26Door && !isSecretRoom26Unlocked) {
      if (hasAllPuzzlePieces) {
        get().unlockSecretRoom26Door();
      } else if (now - lastLowArchHintAt > 2500) {
        lastLowArchHintAt = now;
        lowArchNotification = `🔒 [26번방 · 비밀의 방] 봉인문입니다! 맵 4곳에 숨겨진 퍼즐 조각 4개를 모두 모아야 입장할 수 있습니다. (현재 ${puzzlePieceCount}/4개)`;
      }
    }

    const activeNotification = jumpNotification ?? lowArchNotification;

    set({
      playerPos: newPos,
      playerFacing: facing,
      playerYaw: nextYaw,
      nearbyInteractive: nearest,
      currentRoomName,
      currentEraZoneNumber: nextEraZoneNumber,
      stamina: nextStamina,
      isExhausted: nextExhausted,
      staminaRecoveryDelayUntil: nextRecoveryDelay,
      jumpOffsetZ: nextJumpZ,
      jumpVelocityZ: nextJumpVel,
      landingDip: nextLandingDip,
      motionState: nextMotionState,
      radarActiveUntil: extraRadarUntil,
      staminaBuffUntil: extraBuffUntil,
      ...(activeNotification ? { notificationMessage: activeNotification } : {}),
    });

    if (isExitRoomUnlocked && lastAltarResult?.isFullyCorrect && roomLayout.exitGateBounds) {
      const distToExit = distanceToRectMeters(
        newPos.x,
        newPos.y,
        roomLayout.exitGateBounds.x,
        roomLayout.exitGateBounds.y,
        roomLayout.exitGateBounds.w,
        roomLayout.exitGateBounds.h
      );
      if (distToExit <= 0.85) {
        get().tryExitGate();
      }
    }
  },

  enterWardrobe: (wardrobeId: string) => {
    const { roomLayout, hidingWardrobeId, isPlayerDead, isMuted, activeModal } = get();
    if (!roomLayout || isPlayerDead || activeModal !== 'NONE') return;
    if (hidingWardrobeId === wardrobeId) {
      get().exitWardrobe();
      return;
    }
    const wd = roomLayout.placedObjects.find((p) => p.id === wardrobeId && p.type === 'WARDROBE');
    if (!wd) return;

    if (!isMuted) soundService.playWardrobeDoor(true);
    set({
      hidingWardrobeId: wardrobeId,
      motionState: 'IDLE',
      isCrouching: false,
      lastInteractAnimAt: Date.now(),
      lastInteractKind: 'SEARCH',
      notificationMessage: `🚪 [${wd.name}] 안에 숨었습니다! 괴물이 감지하지 못합니다. ([V] / [Space] / [ESC] 로 나오기)`,
    });
  },

  exitWardrobe: () => {
    const { hidingWardrobeId, isMuted } = get();
    if (!hidingWardrobeId) return;
    if (!isMuted) soundService.playWardrobeDoor(false);
    set({
      hidingWardrobeId: null,
      lastInteractAnimAt: Date.now(),
      lastInteractKind: 'UNLOCK',
      notificationMessage: '🚪 옷장 문을 열고 다시 수장고로 나왔습니다!',
    });
  },

  retryAfterDeath: () => {
    const { session, currentStage, coopRole, roomLayout, coopLayoutSeed } = get();
    if (!session || !currentStage) {
      set({ currentView: 'LOBBY', activeModal: 'NONE', isPlayerDead: false });
      return;
    }
    const preservedSeed =
      coopRole !== 'NONE' ? (coopLayoutSeed ?? roomLayout?.layoutSeed) : undefined;
    get().selectStage(1, preservedSeed);
  },

  stepMonsterAI: (dtSeconds: number) => {
    const {
      currentView,
      activeModal,
      roomLayout,
      session,
      playerPos,
      motionState,
      isCrouching,
      lastPickaxeSwingAt,
      litBrazierIds,
      isExitRoomUnlocked,
      isSecretRoom26Unlocked,
      hidingWardrobeId,
      isPlayerDead,
      playerHp,
      lastDamagedAt,
      monster,
      isMuted,
    } = get();

    if (currentView !== 'GAME' || !roomLayout || isPlayerDead) return;
    // 모달이 열려 있을 때(퀴즈·제작·제단·도서 등)는 불공정 즉사를 막기 위해 괴물 일시정지
    if (activeModal !== 'NONE') return;

    const diffCfg = getDifficultyConfig(session?.difficulty);
    const lanterns = collectSafeLanternPositions(roomLayout, litBrazierIds);

    // 2인 협동 게스트는 호스트가 계산·동기화한 괴물 위치를 기준으로 안전지대·피격 판정만 수행
    if (get().coopRole === 'GUEST' && get().coopStatus === 'CONNECTED') {
      let nearLantern = false;
      for (const l of lanterns) {
        if (Math.hypot(playerPos.x - l.x, playerPos.y - l.y) <= l.radius) {
          nearLantern = true;
          break;
        }
      }
      const mDist = monster ? Math.hypot(monster.x - playerPos.x, monster.y - playerPos.y) : 999;
      if (nearLantern !== get().isNearSafeLantern || Math.abs(mDist - get().monsterDistanceMeters) > 0.25) {
        set({ isNearSafeLantern: nearLantern, monsterDistanceMeters: mDist });
      }
      if (
        diffCfg.hasMonster &&
        monster &&
        !hidingWardrobeId &&
        !nearLantern &&
        mDist <= 1.25 &&
        Date.now() - lastDamagedAt > 1400
      ) {
        const nextHp = diffCfg.isOneHitKill ? 0 : Math.max(0, playerHp - 1);
        if (!isMuted) soundService.playMonsterHit();
        if (nextHp <= 0) {
          set({
            playerHp: 0,
            isPlayerDead: true,
            lastDamagedAt: Date.now(),
            activeModal: 'GAME_OVER',
            notificationMessage: '💀 글리치 괴물에게 당했습니다! 다시 도전하세요.',
          });
        } else {
          set({
            playerHp: nextHp,
            lastDamagedAt: Date.now(),
            notificationMessage: `⚠️ 글리치 괴물 피격! 남은 생명력: ${nextHp}/${get().maxPlayerHp}`,
          });
        }
      }
      return;
    }

    // 안전 등불 근접 여부는 괴물이 없는 난이도에서도 등불 거점 확인용으로 갱신
    if (!diffCfg.hasMonster || !monster) {
      let nearLantern = false;
      for (const l of lanterns) {
        if (Math.hypot(playerPos.x - l.x, playerPos.y - l.y) <= l.radius) {
          nearLantern = true;
          break;
        }
      }
      if (nearLantern !== get().isNearSafeLantern) {
        set({ isNearSafeLantern: nearLantern });
      }
      return;
    }

    if (
      !cachedMonsterNavGrid ||
      cachedMonsterNavUnlocked !== isExitRoomUnlocked ||
      cachedMonsterNavSecretUnlocked !== isSecretRoom26Unlocked
    ) {
      cachedMonsterNavGrid = buildMonsterNavGrid(
        roomLayout,
        isExitRoomUnlocked,
        isSecretRoom26Unlocked
      );
      cachedMonsterNavUnlocked = isExitRoomUnlocked;
      cachedMonsterNavSecretUnlocked = isSecretRoom26Unlocked;
    }

    const now = Date.now();

    // 플레이어 실시간 속도 벡터 계산 (괴물의 도주로 예측 차단용)
    let playerVelX = 0;
    let playerVelY = 0;
    if (lastPlayerSample && now > lastPlayerSample.at) {
      const sampleDt = Math.max(0.01, (now - lastPlayerSample.at) / 1000);
      if (sampleDt < 0.4) {
        playerVelX = (playerPos.x - lastPlayerSample.x) / sampleDt;
        playerVelY = (playerPos.y - lastPlayerSample.y) / sampleDt;
      }
    }
    lastPlayerSample = { x: playerPos.x, y: playerPos.y, at: now };

    // 플레이어 소음 발생 판정 (숙이기 이동 시 무소음 잠입 가능!)
    if (hidingWardrobeId === null) {
      if (now - lastPickaxeSwingAt < 260) {
        latestNoiseEvent = {
          x: playerPos.x,
          y: playerPos.y,
          radius: diffCfg.id === 'APOCALYPSE' ? 62 : 48,
          at: lastPickaxeSwingAt,
          kind: 'MINING',
        };
      } else if (motionState === 'DASH') {
        latestNoiseEvent = {
          x: playerPos.x,
          y: playerPos.y,
          radius: diffCfg.id === 'APOCALYPSE' ? 52 : 40,
          at: now,
          kind: 'DASH',
        };
      } else if (motionState === 'SPRINT') {
        latestNoiseEvent = {
          x: playerPos.x,
          y: playerPos.y,
          radius: diffCfg.id === 'APOCALYPSE' ? 44 : 34,
          at: now,
          kind: 'SPRINT',
        };
      } else if (motionState === 'JUMP') {
        latestNoiseEvent = {
          x: playerPos.x,
          y: playerPos.y,
          radius: 30,
          at: now,
          kind: 'JUMP',
        };
      }
    }

    const res = stepGlitchMonster({
      monster,
      playerX: playerPos.x,
      playerY: playerPos.y,
      playerVelX,
      playerVelY,
      isPlayerHiding: hidingWardrobeId !== null,
      isPlayerCrouching: isCrouching,
      recentNoise: latestNoiseEvent,
      roomLayout,
      navGrid: cachedMonsterNavGrid,
      isExitRoomUnlocked,
      isSecretRoom26Unlocked,
      lanterns,
      baseSpeed: diffCfg.monsterSpeed,
      fleeSpeed: diffCfg.monsterFleeSpeed,
      isApocalypse: diffCfg.id === 'APOCALYPSE',
      now,
      dtSeconds,
    });

    // 근접 시 글리치 경고음 주기적 재생 (거리 16m 이내)
    if (
      res.distanceToPlayer < 16 &&
      res.nextMonster.state !== 'FLEE' &&
      !isMuted &&
      now - lastGlitchPulseSoundAt > Math.max(480, res.distanceToPlayer * 110)
    ) {
      lastGlitchPulseSoundAt = now;
      soundService.playGlitchPulse(1 - res.distanceToPlayer / 16);
    }

    if (res.triggeredFleeNow && !isMuted) {
      soundService.playMonsterFlee();
    } else if ((res.triggeredNoiseAlert || res.triggeredWardrobeSuspect) && !isMuted) {
      soundService.playGlitchPulse(0.75);
    }

    // 피격 처리 (1.8초 무적 시간 보호)
    if (res.hitPlayerNow && now - lastDamagedAt > 1800) {
      const damage = diffCfg.isOneHitKill ? playerHp : 1;
      const nextHp = Math.max(0, playerHp - damage);

      if (nextHp <= 0) {
        if (!isMuted) soundService.playPlayerDeath();
        set({
          monster: res.nextMonster,
          monsterDistanceMeters: res.distanceToPlayer,
          isNearSafeLantern: res.isPlayerInSafeLantern,
          playerHp: 0,
          isPlayerDead: true,
          lastDamagedAt: now,
          activeModal: 'GAME_OVER',
          hidingWardrobeId: null,
          notificationMessage: diffCfg.isOneHitKill
            ? '💀 [멸망 즉사!] 초고속 글리치 괴물의 일격에 데이터 공간으로 소멸했습니다!'
            : '💀 [사망!] 글리치 괴물에게 3회 피격되어 수장고에 삼켜졌습니다!',
        });
        return;
      }

      if (!isMuted) soundService.playMonsterHit();
      set({
        monster: res.nextMonster,
        monsterDistanceMeters: res.distanceToPlayer,
        isNearSafeLantern: res.isPlayerInSafeLantern,
        playerHp: nextHp,
        lastDamagedAt: now,
        notificationMessage: `🩸 [괴물 피격!] 남은 생명력 ${nextHp} / ${diffCfg.maxPlayerHp} — 빨리 황실 등불 근처로 도망치거나 옷장에 숨으세요!`,
      });
      return;
    }

    let alertToast: string | undefined;
    if (res.triggeredFleeNow) {
      alertToast =
        '🏮 [등불 퇴치!] 글리치 괴물이 황실 등불의 빛을 견디지 못하고 어둠 속으로 도망칩니다!';
    } else if (res.triggeredWardrobeSuspect) {
      alertToast =
        '👁️ [목격 의심!] 괴물이 옷장에 숨는 모습을 보고 문 앞을 맴돌고 있습니다! 떠날 때까지 숨어 계세요!';
    } else if (res.triggeredNoiseAlert && now - lastNoiseToastAt > 5000) {
      lastNoiseToastAt = now;
      alertToast =
        '👂 [소음 감지!] 글리치 괴물이 채굴·질주 소리를 듣고 이쪽으로 급습 중입니다! ([X] 숙여 이동하면 무소음)';
    }

    set({
      monster: res.nextMonster,
      monsterDistanceMeters: res.distanceToPlayer,
      isNearSafeLantern: res.isPlayerInSafeLantern,
      ...(alertToast ? { notificationMessage: alertToast } : {}),
    });
  },

  movePlayer: (dx, dy, isSprinting = false, dtSeconds = 1 / 60) => {
    const { cameraMode } = get();
    if (cameraMode === 'FIRST_PERSON') {
      // 가상 D-Pad 또는 외부 호출: dy < 0 전진, dx > 0 우측 이동
      get().stepPlayerPhysics({
        forward: -dy,
        strafe: dx,
        wantSprint: isSprinting,
        dtSeconds,
      });
    } else {
      get().stepPlayerPhysics({
        forward: 0,
        strafe: 0,
        worldDx: dx,
        worldDy: dy,
        wantSprint: isSprinting,
        dtSeconds,
      });
    }
  },

  selectHotbarSlot: (index: number) => {
    const clamped = Math.max(0, Math.min(8, index));
    const prev = get().selectedHotbarIndex;
    if (clamped === 1 && prev !== 1) {
      set({
        selectedHotbarIndex: clamped,
        notificationMessage:
          '🏮 등불을 높이 들어 전방 시야를 환하게 밝힙니다! ([1] 곡괭이 / [2] 등불)',
      });
    } else {
      set({ selectedHotbarIndex: clamped });
    }
  },

  swingPickaxe: (preferredTargetId?: string) => {
    const {
      roomLayout,
      session,
      currentStage,
      activeRecipe,
      playerPos,
      playerFacing,
      cameraMode,
      playerYaw,
      stamina,
      maxStamina,
      staminaBuffUntil,
      pickaxeTier,
      oreShards,
      totalMinedCount,
      radarActiveUntil,
      litBrazierIds,
      isExitRoomUnlocked,
      isMuted,
      activeModal,
      currentView,
      hidingWardrobeId,
      isPlayerDead,
    } = get();
    if (
      activeModal !== 'NONE' ||
      currentView !== 'GAME' ||
      !roomLayout ||
      !session ||
      !currentStage ||
      hidingWardrobeId !== null ||
      isPlayerDead
    ) {
      return;
    }

    const now = Date.now();
    const baseSwingCost = pickaxeTier === 3 ? 2 : pickaxeTier === 2 ? 4 : 6;
    const swingCost = now < staminaBuffUntil ? Math.max(1, Math.floor(baseSwingCost * 0.5)) : baseSwingCost;
    const nextSwingStamina = stamina > swingCost ? stamina - swingCost : stamina;
    const maxReach = pickaxeTier === 3 ? 4.0 : pickaxeTier === 2 ? 3.6 : 3.25;
    const swingDamage = pickaxeTier;

    // 전방 방향 벡터 계산 (1인칭은 정밀 시선 각도 기준, 2.5D는 4방향 기준)
    let fdx = 0;
    let fdy = -1;
    if (cameraMode === 'FIRST_PERSON') {
      fdx = Math.cos(playerYaw);
      fdy = Math.sin(playerYaw);
    } else if (playerFacing === 'DOWN') {
      fdx = 0;
      fdy = 1;
    } else if (playerFacing === 'LEFT') {
      fdx = -1;
      fdy = 0;
    } else if (playerFacing === 'RIGHT') {
      fdx = 1;
      fdy = 0;
    }

    const getObjDist = (o: PlacedRoomObject) =>
      o.bounds ? distanceToRectMeters(playerPos.x, playerPos.y, o.bounds) : playerPos.distanceTo(o.position);

    // 사거리 이내의 채굴 가능한 블록 탐색 (클릭 지정 블록 최우선, 그 다음 전방 블록 가중치 부여)
    let targetBlock: PlacedRoomObject | null = null;
    if (preferredTargetId) {
      const explicit = roomLayout.placedObjects.find(
        (o) =>
          o.id === preferredTargetId &&
          !o.isCollected &&
          Boolean(o.blockEncased && o.blockEncased.hp > 0)
      );
      if (explicit && getObjDist(explicit) <= maxReach + 0.25) {
        targetBlock = explicit;
      }
    }

    if (!targetBlock) {
      let bestScore = 9999;
      for (const obj of roomLayout.placedObjects) {
        if (obj.isCollected || !obj.blockEncased || obj.blockEncased.hp <= 0) continue;
        const dist = getObjDist(obj);
        if (dist > maxReach) continue;

        const vx = obj.position.x - playerPos.x;
        const vy = obj.position.y - playerPos.y;
        const len = Math.hypot(vx, vy) || 1;
        const dot = (vx / len) * fdx + (vy / len) * fdy;
        const facingBonus = dot > 0.35 ? -0.95 : dot > 0.1 ? -0.35 : 0.4;
        const score = dist + facingBonus;

        if (score < bestScore) {
          bestScore = score;
          targetBlock = obj;
        }
      }
    }

    if (!targetBlock || !targetBlock.blockEncased) {
      // 근처 석벽 타격 여부 확인 (벽에 곡괭이를 휘두르면 돌 파편 효과)
      const probeX = playerPos.x + fdx * 0.95;
      const probeY = playerPos.y + fdy * 0.95;
      const hitWall = (roomLayout.walls || []).some(
        (w) => probeX >= w.x - 0.15 && probeX <= w.x + w.w + 0.15 && probeY >= w.y - 0.15 && probeY <= w.y + w.h + 0.15
      );

      if (hitWall) {
        if (!isMuted) soundService.playPickaxeHit(0);
        set({
          selectedHotbarIndex: 0,
          lastPickaxeSwingAt: now,
          stamina: nextSwingStamina,
          staminaRecoveryDelayUntil: now + 240,
          lastBlockEffect: {
            id: now,
            x: probeX,
            y: probeY,
            variant: 'STONE',
            broken: false,
          },
        });
      } else {
        if (!isMuted) soundService.playPickaxeSwing();
        set({
          selectedHotbarIndex: 0,
          lastPickaxeSwingAt: now,
          stamina: nextSwingStamina,
          staminaRecoveryDelayUntil: now + 200,
        });
      }
      return;
    }

    // 점프 중 낙하 강타(Jump Smash) 판정 (단, 어려움·지옥·멸망 모드에서는 정확히 10회 클릭 채굴 규칙 준수!)
    const { jumpOffsetZ } = get();
    const diffCfg = getDifficultyConfig(session.difficulty);
    const isTenClickMode = diffCfg.miningRequiredClicks !== null;
    const isJumpSmash = !isTenClickMode && jumpOffsetZ >= 0.12;
    const actualDamage = isTenClickMode
      ? 1
      : isJumpSmash
      ? Math.max(swingDamage * 2 + 1, 3)
      : swingDamage;

    // 곡괭이 등급에 따른 블록 내구도 차감 (점프 강타 시 치명타 파쇄)
    targetBlock.blockEncased.hp = Math.max(0, targetBlock.blockEncased.hp - actualDamage);
    const crackStage = targetBlock.blockEncased.maxHp - targetBlock.blockEncased.hp;
    const blockVariant = targetBlock.blockEncased.variant;
    const isTimberVariant =
      blockVariant === 'WOOD_CRATE' ||
      blockVariant === 'ANCIENT_TIMBER' ||
      blockVariant === 'BIRCH_TIMBER';

    if (targetBlock.blockEncased.hp > 0) {
      if (!isMuted) {
        if (isJumpSmash) {
          soundService.playJumpSmash();
        } else if (isTimberVariant) {
          soundService.playWoodChop(false);
        } else {
          soundService.playPickaxeHit(crackStage);
        }
      }
      const chipBonus =
        (blockVariant === 'GOLD_ORE' ||
        blockVariant === 'JADE_VEIN' ||
        blockVariant === 'OBSIDIAN_CRUST' ||
        blockVariant === 'CRYSTAL_BEACON'
          ? 1
          : 0) + (isJumpSmash ? 1 : 0);
      const refreshedNearest = computeNearbyInteractive(
        playerPos,
        roomLayout,
        isExitRoomUnlocked,
        cameraMode,
        playerYaw,
        litBrazierIds
      );
      set({
        selectedHotbarIndex: 0,
        lastPickaxeSwingAt: now,
        stamina: nextSwingStamina,
        staminaRecoveryDelayUntil: now + 280,
        oreShards: oreShards + chipBonus,
        nearbyInteractive: refreshedNearest,
        ...(isJumpSmash
          ? {
              notificationMessage: `★ [점프 강타!] 공중 낙하 하중으로 파쇄 피해(-${actualDamage} HP)를 가했습니다!`,
            }
          : {}),
        lastBlockEffect: {
          id: now,
          x: targetBlock.position.x,
          y: targetBlock.position.y,
          variant: blockVariant,
          broken: false,
        },
      });
      return;
    }

    // 블록 완전 파괴! (hp === 0)
    if (!isMuted) {
      if (isJumpSmash) {
        soundService.playJumpSmash();
      }
      if (blockVariant === 'SEALED_URN') {
        soundService.playUrnShatter();
      } else if (isTimberVariant) {
        soundService.playWoodChop(true);
      } else if (
        blockVariant === 'JADE_VEIN' ||
        blockVariant === 'CRYSTAL_BEACON' ||
        blockVariant === 'GOLD_ORE'
      ) {
        soundService.playCrystalChime();
        soundService.playBlockBreak();
      } else {
        soundService.playBlockBreak();
      }
    }

    // 비밀 단축 통로 균열 벽돌(bounds 충돌체 보유)인 경우 obstacles에서 즉시 제거하여 통로 개방!
    let openedShortcut = false;
    if (targetBlock.bounds && blockVariant === 'CRACKED_BRICK') {
      const tb = targetBlock.bounds;
      roomLayout.obstacles = roomLayout.obstacles.filter(
        (o) =>
          o !== tb &&
          !(
            Math.abs(o.x - tb.x) < 0.05 &&
            Math.abs(o.y - tb.y) < 0.05 &&
            Math.abs(o.w - tb.w) < 0.05 &&
            Math.abs(o.h - tb.h) < 0.05
          )
      );
      openedShortcut = true;
    }

    const shardGain = getBlockShardReward(blockVariant);
    const nextOreShards = oreShards + shardGain;
    const nextMinedCount = totalMinedCount + 1;

    let finalStamina = nextSwingStamina;
    let finalExhausted = get().isExhausted;
    let finalBuffUntil = staminaBuffUntil;
    let finalRadarUntil = radarActiveUntil;
    let bonusSuffix = ` (💎 결정 +${shardGain})`;

    if (blockVariant === 'SEALED_URN') {
      finalStamina = Math.min(maxStamina, nextSwingStamina + 35);
      finalExhausted = false;
      bonusSuffix = ` (💎 결정 +${shardGain} · 스태미나 +35 회복!)`;
    } else if (blockVariant === 'JADE_VEIN') {
      finalStamina = Math.min(maxStamina, nextSwingStamina + 45);
      finalExhausted = false;
      finalBuffUntil = Math.max(staminaBuffUntil, now + 12000);
      bonusSuffix = ` (💎 결정 +${shardGain} · 비취 생기 스태미나 회복 & 12초 활력 버프!)`;
    } else if (blockVariant === 'CRYSTAL_BEACON') {
      finalRadarUntil = Math.max(radarActiveUntil, now + 18000);
      if (!isMuted) soundService.playRadarPulse();
      bonusSuffix = ` (💎 결정 +${shardGain} · 18초간 유물·광맥 공명 레이더 자동 발동!)`;
    }

    const variantLabel = getBlockDisplayName(blockVariant);
    let breakMessage = `⛏️ [${variantLabel}] 채굴 완료!${bonusSuffix}`;

    if (targetBlock.type === 'CRAFTING_MATERIAL') {
      const mat = targetBlock.data as CraftingMaterial;
      mat.collected = true;
      targetBlock.isCollected = true;
      const alreadyOwned = session.inventory.some((i) => i.itemId === mat.materialId);
      if (!alreadyOwned) {
        session.inventory.push({
          itemId: mat.materialId,
          itemType: 'CRAFTING_MATERIAL',
          nameKo: mat.name,
          stageId: currentStage.stageId,
          materialRole: mat.type,
        });
      }
      progressRepo.saveSession(session);
      breakMessage = `${isTimberVariant ? '🪓 원목 벌목' : '⛏️ 광맥 채굴'} 성공! [${mat.name}] 획득!${bonusSuffix}`;
    } else if (targetBlock.type === 'CRAFTING_RECIPE') {
      const scroll = targetBlock.data as RecipeScrollData;
      targetBlock.isCollected = true;
      const alreadyOwned = session.inventory.some((i) => i.itemId === scroll.recipeId);
      if (!alreadyOwned) {
        session.inventory.push({
          itemId: scroll.recipeId,
          itemType: 'CRAFTING_RECIPE',
          nameKo: scroll.name,
          stageId: currentStage.stageId,
        });
      }
      if (activeRecipe) {
        activeRecipe.isRecipeDiscovered = true;
      }
      progressRepo.saveSession(session);
      breakMessage = `⛏️ 봉인 블록 파쇄! [${scroll.name}] 도면을 획득했습니다!${bonusSuffix}`;
    } else if (targetBlock.type === 'HISTORICAL_OBJECT') {
      targetBlock.isDiscovered = true;
      const histObj = targetBlock.data as HistoricalObject;
      const quiz = getQuizByObjectId(histObj.objectId);
      const refreshedAfterBreak = computeNearbyInteractive(
        playerPos,
        roomLayout,
        isExitRoomUnlocked,
        cameraMode,
        playerYaw,
        litBrazierIds
      );
      if (quiz) {
        set({
          selectedHotbarIndex: 0,
          lastPickaxeSwingAt: now,
          stamina: finalStamina,
          isExhausted: finalExhausted,
          staminaBuffUntil: finalBuffUntil,
          oreShards: nextOreShards,
          totalMinedCount: nextMinedCount,
          radarActiveUntil: finalRadarUntil,
          session: cloneSession(session),
          nearbyInteractive: refreshedAfterBreak,
          activeQuiz: quiz,
          activeQuizObject: histObj,
          activeQuizHidingSpot: targetBlock.hidingSpotName || histObj.hidingSpotLabel,
          lastQuizResult: null,
          activeModal: 'QUIZ',
          notificationMessage: `⛏️ [${variantLabel}] 파쇄! 모습을 드러낸 [${getMaskedHistoricalTitle(histObj.category)}] 감정을 시작합니다.${bonusSuffix}`,
          lastBlockEffect: {
            id: now,
            x: targetBlock.position.x,
            y: targetBlock.position.y,
            variant: blockVariant,
            broken: true,
          },
        });
        return;
      }
      breakMessage = `⛏️ [${variantLabel}] 파쇄! 모습을 드러낸 [${getMaskedHistoricalTitle(histObj.category)}]을(를) 조사[V]해 감정하세요!${bonusSuffix}`;
    } else if (targetBlock.type === 'MINEABLE_RUBBLE') {
      targetBlock.isCollected = true;
      const bonusMat = targetBlock.data as CraftingMaterial | undefined;
      if (bonusMat) {
        bonusMat.collected = true;
        const alreadyOwned = session.inventory.some((i) => i.itemId === bonusMat.materialId);
        if (!alreadyOwned) {
          session.inventory.push({
            itemId: bonusMat.materialId,
            itemType: 'CRAFTING_MATERIAL',
            nameKo: bonusMat.name,
            stageId: currentStage.stageId,
            materialRole: bonusMat.type,
          });
          progressRepo.saveSession(session);
        }
        breakMessage = `⛏️ [${variantLabel}] 파쇄! 내부의 [${bonusMat.name}]을(를) 획득했습니다!${bonusSuffix}`;
      } else if (openedShortcut) {
        breakMessage = `🧱 [${targetBlock.name}] 파쇄 완료! 가로막던 석벽이 무너지며 새로운 지름길이 개통되었습니다!${bonusSuffix}`;
      } else if (blockVariant === 'SEALED_URN') {
        breakMessage = `🏺 고대 발굴 토기를 깨뜨려 은닉 결정과 생기 회복제를 얻었습니다!${bonusSuffix}`;
      } else if (blockVariant === 'CRYSTAL_BEACON') {
        breakMessage = `💠 수장고 공명 수정 파쇄! 미니맵과 주변에 미발견 유물·광맥 위치가 18초간 표시됩니다!${bonusSuffix}`;
      } else {
        breakMessage = `${isTimberVariant ? '🪓' : '⛏️'} [${variantLabel}] 채굴 완료! 강화용 광석 결정을 획득했습니다.${bonusSuffix}`;
      }
    }

    const refreshedNearest = computeNearbyInteractive(
      playerPos,
      roomLayout,
      isExitRoomUnlocked,
      cameraMode,
      playerYaw,
      litBrazierIds
    );

    set({
      selectedHotbarIndex: 0,
      lastPickaxeSwingAt: now,
      stamina: finalStamina,
      isExhausted: finalExhausted,
      staminaBuffUntil: finalBuffUntil,
      oreShards: nextOreShards,
      totalMinedCount: nextMinedCount,
      radarActiveUntil: finalRadarUntil,
      session: cloneSession(session),
      activeRecipe: activeRecipe ? { ...activeRecipe } : null,
      nearbyInteractive: refreshedNearest,
      notificationMessage: isJumpSmash ? `★ [점프 강타 치명타!] ${breakMessage}` : breakMessage,
      lastBlockEffect: {
        id: now,
        x: targetBlock.position.x,
        y: targetBlock.position.y,
        variant: blockVariant,
        broken: true,
      },
    });
  },

  upgradePickaxe: () => {
    const { pickaxeTier, oreShards, isMuted, currentView } = get();
    if (currentView !== 'GAME') return;

    if (pickaxeTier >= 3) {
      set({
        notificationMessage:
          '⛏️ 이미 최고 단계인 [Lv.3 황실 금강 흑요 곡괭이] (타격 피해 3 · 사거리 4.0m) 상태입니다!',
      });
      return;
    }

    const cost = pickaxeTier === 1 ? 8 : 18;
    if (oreShards < cost) {
      if (!isMuted) soundService.playQuizWrong();
      set({
        notificationMessage: `💎 곡괭이 단조 강화에 필요한 결정이 부족합니다! (보유 ${oreShards}/${cost}개) — 주변 광맥·원목·토기를 채굴[R]하세요.`,
      });
      return;
    }

    const nextTier = (pickaxeTier + 1) as 2 | 3;
    if (!isMuted) soundService.playAnvilUpgrade();

    const tierTitle =
      nextTier === 2
        ? 'Lv.2 청동·비취 강화 곡괭이 (타격 피해 2 · 석재/원목 1타 파쇄!)'
        : 'Lv.3 황실 금강 흑요 곡괭이 (타격 피해 3 · 황금/비취 광맥 1타 즉파!)';

    set({
      oreShards: oreShards - cost,
      pickaxeTier: nextTier,
      selectedHotbarIndex: 0,
      notificationMessage: `⚒️ 곡괭이 단조 강화 성공! [${tierTitle}] 장착 완료!`,
    });
  },

  upgradeLantern: () => {
    const { lanternTier, oreShards, isMuted, currentView } = get();
    if (currentView !== 'GAME') return;

    if (lanternTier >= 3) {
      set({
        notificationMessage:
          '🏮 이미 최고 단계인 [Lv.3 태양석 성화 등불] (시야 +60% · 최대 스태미나 160) 상태입니다!',
      });
      return;
    }

    const cost = lanternTier === 1 ? 10 : 20;
    if (oreShards < cost) {
      if (!isMuted) soundService.playQuizWrong();
      set({
        notificationMessage: `💎 등불·최대 활력 증폭에 필요한 결정이 부족합니다! (보유 ${oreShards}/${cost}개)`,
      });
      return;
    }

    const nextTier = (lanternTier + 1) as 2 | 3;
    const nextMaxStamina = nextTier === 2 ? 130 : 160;
    if (!isMuted) soundService.playAnvilUpgrade();

    const tierTitle =
      nextTier === 2
        ? 'Lv.2 비취 화심 등불 (조명 시야 +30% · 최대 스태미나 130)'
        : 'Lv.3 태양석 성화 등불 (조명 시야 +60% · 최대 스태미나 160)';

    set({
      oreShards: oreShards - cost,
      lanternTier: nextTier,
      maxStamina: nextMaxStamina,
      stamina: nextMaxStamina,
      isExhausted: false,
      staminaRecoveryDelayUntil: 0,
      notificationMessage: `🏮 등불 & 체력 영구 증폭 완료! [${tierTitle}] 활성화 및 스태미나 100% 충전!`,
    });
  },

  triggerRelicRadar: () => {
    const { oreShards, radarActiveUntil, roomLayout, playerPos, isMuted, currentView } = get();
    if (currentView !== 'GAME' || !roomLayout) return;

    const now = Date.now();
    if (radarActiveUntil - now > 5000) {
      const remain = Math.ceil((radarActiveUntil - now) / 1000);
      set({
        notificationMessage: `🧭 이미 유물·광맥 공명 레이더가 가동 중입니다! (남은 시간 ${remain}초 · 미니맵[M] 확인)`,
      });
      return;
    }

    const cost = 5;
    if (oreShards < cost) {
      if (!isMuted) soundService.playQuizWrong();
      set({
        notificationMessage: `💎 유물 공명 탐색파 발동에는 결정 ${cost}개가 필요합니다! (현재 ${oreShards}개 · 공명 수정 기둥 채굴 시 무료 발동)`,
      });
      return;
    }

    if (!isMuted) soundService.playRadarPulse();

    // 가장 가까운 미수집 시대 유물 방향/거리 탐색 안내
    let nearestRelicRoom = '';
    let nearestRelicDist = 9999;
    for (const p of roomLayout.placedObjects) {
      if (!p.isCollected && p.type === 'HISTORICAL_OBJECT') {
        const d = playerPos.distanceTo(p.position);
        if (d < nearestRelicDist) {
          nearestRelicDist = d;
          nearestRelicRoom = p.roomName;
        }
      }
    }
    for (const f of roomLayout.allFurniture) {
      if (
        f.hiddenPayload &&
        !f.hiddenPayload.isCollected &&
        f.hiddenPayload.payloadType === 'HISTORICAL_OBJECT'
      ) {
        const d = Math.hypot(playerPos.x - (f.x + f.w * 0.5), playerPos.y - (f.y + f.h * 0.5));
        if (d < nearestRelicDist) {
          nearestRelicDist = d;
          nearestRelicRoom = f.roomName;
        }
      }
    }

    const hintSuffix =
      nearestRelicDist < 9000
        ? ` 가장 가까운 미수집 보물 신호: [${nearestRelicRoom}] (약 ${Math.round(nearestRelicDist)}m)`
        : '';

    set({
      oreShards: oreShards - cost,
      radarActiveUntil: now + 20000,
      notificationMessage: `🧭 [유물·광맥 공명 탐색파] 20초 가동! 미니맵과 화면 나침반에 은닉 보물·광맥 위치가 표시됩니다.${hintSuffix}`,
    });
  },

  interact: () => {
    get().interactWithTarget();
  },

  interactWithTarget: (targetId?: string) => {
    const {
      nearbyInteractive,
      roomLayout,
      session,
      currentStage,
      activeRecipe,
      playerPos,
      cameraMode,
      playerYaw,
      isExitRoomUnlocked,
      maxStamina,
      staminaBuffUntil,
      oreShards,
      litBrazierIds,
      isMuted,
      hidingWardrobeId,
      isPlayerDead,
    } = get();
    if (!roomLayout || !session || !currentStage || isPlayerDead) return;

    // 이미 옷장에 숨어 있으면 상호작용 시 즉시 옷장에서 나오기
    if (hidingWardrobeId !== null) {
      get().exitWardrobe();
      return;
    }

    const target = targetId
      ? roomLayout.placedObjects.find((p) => p.id === targetId && !p.isCollected) || null
      : nearbyInteractive;

    if (!target) return;

    // 아직 부서지지 않은 봉인 블록이나 암석 잔해는 상호작용 시 곡괭이 채굴로 작동
    if ((target.blockEncased && target.blockEncased.hp > 0) || target.type === 'MINEABLE_RUBBLE') {
      get().swingPickaxe(target.id);
      return;
    }

    const now = Date.now();

    switch (target.type) {
      case 'WARDROBE': {
        get().enterWardrobe(target.id);
        break;
      }
      case 'LANTERN_POST': {
        if (!isMuted) soundService.playStaminaRefresh();
        set({
          stamina: maxStamina,
          isExhausted: false,
          staminaRecoveryDelayUntil: 0,
          lastInteractAnimAt: now,
          lastInteractKind: 'SEARCH',
          notificationMessage: `🏮 [${target.name}] 황실 수호 등불 빛 아래는 안전합니다! 글리치 괴물이 이 등불 근처로 오면 도망칩니다.`,
        });
        break;
      }
      case 'BRAZIER': {
        const alreadyLit = litBrazierIds.includes(target.id);
        if (!alreadyLit) {
          if (!isMuted) soundService.playBrazierIgnite();
          const nextLit = [...litBrazierIds, target.id];
          const refreshedNearest = computeNearbyInteractive(
            playerPos,
            roomLayout,
            isExitRoomUnlocked,
            cameraMode,
            playerYaw,
            nextLit
          );
          set({
            litBrazierIds: nextLit,
            oreShards: oreShards + 3,
            stamina: maxStamina,
            isExhausted: false,
            staminaRecoveryDelayUntil: 0,
            staminaBuffUntil: Math.max(staminaBuffUntil, now + 15000),
            nearbyInteractive: refreshedNearest,
            lastInteractAnimAt: now,
            lastInteractKind: 'CRAFT',
            notificationMessage: `🔥 [${target.name}] 점화 완료! 구역 영구 조명 활성화 · 💎 결정 +3 · 스태미나 100% 및 15초 활력 버프!`,
          });
        } else {
          if (!isMuted) soundService.playStaminaRefresh();
          set({
            stamina: maxStamina,
            isExhausted: false,
            staminaRecoveryDelayUntil: 0,
            lastInteractAnimAt: now,
            lastInteractKind: 'SEARCH',
            notificationMessage: `🔥 타오르는 [${target.name}]의 성화 온기로 스태미나를 100% 회복했습니다.`,
          });
        }
        break;
      }
      case 'FURNITURE': {
        const furn = roomLayout.allFurniture.find((f) => f.id === target.id);
        if (!furn) return;
        const wasAlreadySearched = furn.isSearched;
        furn.isSearched = true;
        target.data = furn;

        const isRestFacility =
          furn.type === 'WATER_COOLER' || furn.type === 'BENCH' || furn.type === 'BED';
        const isAnvil = furn.type === 'ANVIL';
        const isLabCounter = furn.type === 'LAB_COUNTER';
        const searchShardBonus = !wasAlreadySearched ? 1 : 0;

        if (isRestFacility && !isMuted) {
          soundService.playStaminaRefresh();
        }

        const refreshedNearest = computeNearbyInteractive(
          playerPos,
          roomLayout,
          isExitRoomUnlocked,
          cameraMode,
          playerYaw,
          litBrazierIds
        );
        set({
          activeFurniture: { ...furn },
          activeModal: 'FURNITURE_INSPECT',
          nearbyInteractive: refreshedNearest,
          oreShards: oreShards + searchShardBonus,
          lastInteractAnimAt: now,
          lastInteractKind: isLabCounter ? 'CRAFT' : 'SEARCH',
          ...(isRestFacility
            ? {
                stamina: maxStamina,
                isExhausted: false,
                staminaRecoveryDelayUntil: 0,
                staminaBuffUntil: now + 18000,
                notificationMessage: `[${furn.name}] 수분·휴식 보충 완료! 스태미나 100% 회복 및 18초간 활력 충전 효과가 적용됩니다.`,
              }
            : isAnvil
            ? {
                notificationMessage: `⚒️ [${furn.name}] 확인! 단조 단축키 [G]로 곡괭이 강화, [H]로 등불·체력 증폭을 수행할 수 있습니다.`,
              }
            : isLabCounter
            ? {
                notificationMessage: `⚗️ [${furn.name}] 활성화! 하단 보관함 수색은 물론, 상판에서 2가지 시료를 배합해 과학 실험을 수행할 수 있습니다.`,
              }
            : {}),
        });
        break;
      }
      case 'HISTORICAL_OBJECT': {
        const obj = target.data as HistoricalObject;
        const quiz = getQuizByObjectId(obj.objectId);
        if (quiz) {
          set({
            activeQuiz: quiz,
            activeQuizObject: obj,
            activeQuizHidingSpot: target.hidingSpotName || obj.hidingSpotLabel,
            lastQuizResult: null,
            activeModal: 'QUIZ',
            lastInteractAnimAt: now,
            lastInteractKind: 'PICKUP',
          });
        }
        break;
      }
      case 'CRAFTING_MATERIAL': {
        const mat = target.data as CraftingMaterial;
        mat.collected = true;
        target.isCollected = true;

        if (!session.inventory.some((i) => i.itemId === mat.materialId)) {
          session.inventory.push({
            itemId: mat.materialId,
            itemType: 'CRAFTING_MATERIAL',
            nameKo: mat.name,
            stageId: currentStage.stageId,
            materialRole: mat.type,
          });
        }

        progressRepo.saveSession(session);
        const refreshedNearest = computeNearbyInteractive(
          playerPos,
          roomLayout,
          isExitRoomUnlocked,
          cameraMode,
          playerYaw
        );
        set({
          session: cloneSession(session),
          notificationMessage: `조합 재료 [${mat.name}]을(를) 획득했습니다! 미궁에서 제작대를 직접 찾아가 도구를 조립하세요.`,
          nearbyInteractive: refreshedNearest,
          lastInteractAnimAt: now,
          lastInteractKind: 'PICKUP',
        });
        break;
      }
      case 'CRAFTING_RECIPE': {
        const scroll = target.data as RecipeScrollData;
        target.isCollected = true;

        const alreadyOwned = session.inventory.some((i) => i.itemId === scroll.recipeId);
        if (!alreadyOwned) {
          session.inventory.push({
            itemId: scroll.recipeId,
            itemType: 'CRAFTING_RECIPE',
            nameKo: scroll.name,
            stageId: currentStage.stageId,
          });
        }
        if (activeRecipe) {
          activeRecipe.isRecipeDiscovered = true;
        }

        progressRepo.saveSession(session);
        const refreshedNearest = computeNearbyInteractive(
          playerPos,
          roomLayout,
          isExitRoomUnlocked,
          cameraMode,
          playerYaw
        );
        set({
          session: cloneSession(session),
          activeModal: 'LIBRARY_BOOK',
          activeRecipe: activeRecipe ? { ...activeRecipe, isRecipeDiscovered: true } : null,
          notificationMessage: `📜 [${scroll.name}]을(를) 발견했습니다! 이제 도구 제작대에서 조합법대로 도구를 조립할 수 있습니다.`,
          nearbyInteractive: refreshedNearest,
          lastInteractAnimAt: now,
          lastInteractKind: 'PICKUP',
        });
        break;
      }
      case 'WORKBENCH': {
        set({ lastInteractAnimAt: now, lastInteractKind: 'CRAFT' });
        get().openWorkbenchWithItem(null);
        break;
      }
      case 'NARROW_GAP': {
        if (!activeRecipe) return;
        target.isDiscovered = true;
        set({ activeModal: 'NARROW_GAP', lastInteractAnimAt: now, lastInteractKind: 'SEARCH' });
        break;
      }
      case 'ALTAR': {
        set((state) => ({
          activeModal: 'ALTAR',
          lastInteractAnimAt: now,
          lastInteractKind: 'SEARCH',
          lastAltarResult: state.lastAltarResult?.isFullyCorrect ? state.lastAltarResult : null,
        }));
        break;
      }
      case 'BOOKSHELF': {
        if (activeRecipe) {
          activeRecipe.isRecipeDiscovered = true;
        }
        set({
          activeModal: 'LIBRARY_BOOK',
          activeRecipe: activeRecipe ? { ...activeRecipe, isRecipeDiscovered: true } : null,
          lastInteractAnimAt: now,
          lastInteractKind: 'SEARCH',
          notificationMessage:
            '📜 도서관 역사 비전서를 열람하여 2단계 인양 도구 조합법을 해독했습니다!',
        });
        break;
      }
      case 'LOCKED_DOOR': {
        set({ lastInteractAnimAt: now, lastInteractKind: 'UNLOCK' });
        get().unlockExitRoomDoor();
        break;
      }
      case 'SECRET_ROOM_DOOR': {
        set({ lastInteractAnimAt: now, lastInteractKind: 'UNLOCK' });
        get().unlockSecretRoom26Door();
        break;
      }
      case 'PUZZLE_PIECE': {
        target.isCollected = true;
        if (!session.inventory.some((i) => i.itemId === target.id)) {
          session.inventory.push({
            itemId: target.id,
            itemType: 'PUZZLE_PIECE',
            nameKo: target.name,
            stageId: currentStage.stageId,
          });
        }
        progressRepo.saveSession(session);
        const collectedCount = session.inventory.filter(
          (i) => i.itemType === 'PUZZLE_PIECE'
        ).length;
        if (!isMuted) {
          soundService.playItemPickup();
          soundService.playCrystalChime();
          if (collectedCount >= 4) {
            soundService.playQuizCorrect();
          }
        }
        const refreshedNearest = computeNearbyInteractive(
          playerPos,
          roomLayout,
          isExitRoomUnlocked,
          cameraMode,
          playerYaw,
          litBrazierIds
        );
        set({
          session: cloneSession(session),
          nearbyInteractive: refreshedNearest,
          lastInteractAnimAt: now,
          lastInteractKind: 'PICKUP',
          notificationMessage:
            collectedCount >= 4
              ? `✨ [퍼즐 조각 4/4 완성!] ${target.name} 획득! 이제 남쪽 [26번방 · 비밀의 방] 봉인문으로 가서 입장하세요!`
              : `🧩 [퍼즐 조각 획득 (${collectedCount}/4)] ${target.name} — 4개를 모두 모으면 남쪽 [26번방 · 비밀의 방]에 들어갈 수 있습니다!`,
        });
        break;
      }
      case 'EXIT_GATE': {
        set({ lastInteractAnimAt: now, lastInteractKind: 'UNLOCK' });
        get().tryExitGate();
        break;
      }
      case 'AIRBORNE_CACHE': {
        const { jumpOffsetZ } = get();
        if (jumpOffsetZ < 0.18) {
          if (!isMuted) soundService.playExhaustedBreath();
          set({
            notificationMessage: `⚠️ [${target.name}] 상공에 부유하여 손이 닿지 않습니다! [Space] 점프로 뛰어올라 공중에서 [V/E]를 누르세요!`,
          });
          return;
        }
        target.isCollected = true;
        if (!isMuted) {
          soundService.playCrystalChime();
          soundService.playItemPickup();
        }
        const refreshedNearest = computeNearbyInteractive(
          playerPos,
          roomLayout,
          isExitRoomUnlocked,
          cameraMode,
          playerYaw
        );
        set({
          stamina: maxStamina,
          isExhausted: false,
          staminaBuffUntil: now + 16000,
          oreShards: oreShards + 6,
          nearbyInteractive: refreshedNearest,
          lastInteractAnimAt: now,
          lastInteractKind: 'PICKUP',
          notificationMessage: `✨ [공중 도약 획득!] 점프로 뛰어올라 [${target.name}]을(를) 낚아챘습니다! (결정 +6 · 활력 100% 완충 · 16초 질주 축복)`,
        });
        break;
      }
      case 'GROUND_SPIKE': {
        set({
          notificationMessage: '⚠️ 흑요석 바닥 가시 함정입니다! 걸어서 밟지 말고 [Space] 점프로 뛰어넘으세요!',
        });
        break;
      }
      case 'CEILING_RUNE': {
        set({
          notificationMessage: '🔔 천장에 매달린 공명 풍경 룬입니다! 바로 아래에서 [Space] 점프로 뛰어올라 울리세요!',
        });
        break;
      }
    }
  },

  collectFromFurniture: (furnitureId: string) => {
    const { roomLayout, session, currentStage, playerPos, activeRecipe, isExitRoomUnlocked } = get();
    if (!roomLayout || !session || !currentStage) return;

    const furn = roomLayout.allFurniture.find((f) => f.id === furnitureId);
    if (!furn || !furn.hiddenPayload || furn.hiddenPayload.isCollected) {
      return;
    }

    if (furn.hiddenPayload.payloadType === 'CRAFTING_MATERIAL') {
      const mat = furn.hiddenPayload.data as CraftingMaterial;
      mat.collected = true;
      furn.hiddenPayload.isCollected = true;
      furn.isSearched = true;

      if (!session.inventory.some((i) => i.itemId === mat.materialId)) {
        session.inventory.push({
          itemId: mat.materialId,
          itemType: 'CRAFTING_MATERIAL',
          nameKo: mat.name,
          stageId: currentStage.stageId,
          materialRole: mat.type,
        });
      }

      progressRepo.saveSession(session);
      const refreshedNearest = computeNearbyInteractive(
        playerPos,
        roomLayout,
        isExitRoomUnlocked
      );

      const keepLabOpen = furn.type === 'LAB_COUNTER';
      set({
        session: cloneSession(session),
        activeFurniture: keepLabOpen ? { ...furn } : null,
        activeModal: keepLabOpen ? 'FURNITURE_INSPECT' : 'NONE',
        nearbyInteractive: refreshedNearest,
        notificationMessage: keepLabOpen
          ? `🔍 [${furn.name}] 하단 보관함에서 조합 재료 [${mat.name}]을(를) 수거했습니다! 상판 과학 실험도 바로 수행할 수 있습니다.`
          : `🔍 [${furn.name}] 내부에서 조합 재료 [${mat.name}]을(를) 찾아냈습니다!`,
      });
      return;
    }

    if (furn.hiddenPayload.payloadType === 'CRAFTING_RECIPE') {
      const scroll = furn.hiddenPayload.data as RecipeScrollData;
      furn.hiddenPayload.isCollected = true;
      furn.isSearched = true;

      const alreadyOwned = session.inventory.some((i) => i.itemId === scroll.recipeId);
      if (!alreadyOwned) {
        session.inventory.push({
          itemId: scroll.recipeId,
          itemType: 'CRAFTING_RECIPE',
          nameKo: scroll.name,
          stageId: currentStage.stageId,
        });
      }
      if (activeRecipe) {
        activeRecipe.isRecipeDiscovered = true;
      }

      progressRepo.saveSession(session);
      const refreshedNearest = computeNearbyInteractive(
        playerPos,
        roomLayout,
        isExitRoomUnlocked
      );

      set({
        session: cloneSession(session),
        activeFurniture: null,
        activeModal: 'LIBRARY_BOOK',
        activeRecipe: activeRecipe ? { ...activeRecipe, isRecipeDiscovered: true } : null,
        nearbyInteractive: refreshedNearest,
        notificationMessage: `📜 [${furn.name}] 내부에서 조합법 도면 [${scroll.name}]을(를) 발견했습니다!`,
      });
    }
  },

  startQuizFromFurniture: (furnitureId: string) => {
    const { roomLayout } = get();
    if (!roomLayout) return;

    const furn = roomLayout.allFurniture.find((f) => f.id === furnitureId);
    if (
      !furn ||
      !furn.hiddenPayload ||
      furn.hiddenPayload.payloadType !== 'HISTORICAL_OBJECT' ||
      furn.hiddenPayload.isCollected
    ) {
      return;
    }

    const obj = furn.hiddenPayload.data as HistoricalObject;
    const quiz = getQuizByObjectId(obj.objectId);
    if (!quiz) return;

    furn.isSearched = true;

    set({
      activeFurniture: null,
      activeQuiz: quiz,
      activeQuizObject: obj,
      activeQuizHidingSpot: `${furn.roomName} · ${furn.name}`,
      lastQuizResult: null,
      activeModal: 'QUIZ',
    });
  },

  openNearestLabCounter: () => {
    const { playerPos, roomLayout } = get();
    const lab = findNearbyLabCounter(playerPos, roomLayout);
    if (!lab) {
      set({
        notificationMessage:
          '⚗️ 과학 실험대는 원격으로 열 수 없습니다. 과학·공작소 또는 조선 과학관의 실험대 가까이에서 조사[V]하세요!',
      });
      return;
    }
    get().interactWithTarget(lab.id);
  },

  runLabExperiment: (reagentA, reagentB) => {
    const {
      roomLayout,
      session,
      currentStage,
      activeRecipe,
      activeFurniture,
      playerPos,
      cameraMode,
      playerYaw,
      isExitRoomUnlocked,
      stamina,
      maxStamina,
      staminaBuffUntil,
      radarActiveUntil,
      oreShards,
      litBrazierIds,
      completedExperimentIds,
      lastLabRefineryAt,
      isMuted,
    } = get();

    if (!roomLayout || !session || !currentStage) return null;

    const nearLab =
      activeFurniture?.type === 'LAB_COUNTER' || findNearbyLabCounter(playerPos, roomLayout) !== null;
    if (!nearLab) {
      set({
        notificationMessage: '⚗️ 실험대 가까이에서만 과학 실험을 수행할 수 있습니다.',
      });
      return null;
    }

    const formula = findLabExperiment(reagentA, reagentB);
    if (!formula) return null;

    const now = Date.now();
    const isFirstDiscovery = !completedExperimentIds.includes(formula.id);
    const nextCompletedIds = isFirstDiscovery
      ? [...completedExperimentIds, formula.id]
      : completedExperimentIds;

    let shardsEarned = isFirstDiscovery ? formula.firstDiscoveryShards : 0;
    let nextStamina = stamina;
    let nextIsExhausted = get().isExhausted;
    let nextRecoveryDelay = get().staminaRecoveryDelayUntil;
    let nextBuffUntil = staminaBuffUntil;
    let nextRadarUntil = radarActiveUntil;
    let nextDashCooldown = get().dashCooldownUntil;
    let nextRefineryAt = lastLabRefineryAt;
    let nextLitBraziers = litBrazierIds;
    let nextRecipe = activeRecipe;
    let sessionModified = false;
    let detailMessage = formula.effectSummary;

    // 가장 가까운 미수집 보물 위치 스캔 헬퍼
    const buildNearestRelicHint = (): string => {
      let nearestRoom = '';
      let nearestDist = 9999;
      for (const p of roomLayout.placedObjects) {
        if (!p.isCollected && p.type === 'HISTORICAL_OBJECT') {
          const d = playerPos.distanceTo(p.position);
          if (d < nearestDist) {
            nearestDist = d;
            nearestRoom = p.roomName;
          }
        }
      }
      for (const f of roomLayout.allFurniture) {
        if (
          f.hiddenPayload &&
          !f.hiddenPayload.isCollected &&
          f.hiddenPayload.payloadType === 'HISTORICAL_OBJECT'
        ) {
          const d = Math.hypot(playerPos.x - (f.x + f.w * 0.5), playerPos.y - (f.y + f.h * 0.5));
          if (d < nearestDist) {
            nearestDist = d;
            nearestRoom = f.roomName;
          }
        }
      }
      return nearestDist < 9000
        ? ` · 가장 가까운 보물 신호: [${nearestRoom}] (약 ${Math.round(nearestDist)}m)`
        : '';
    };

    switch (formula.effectKind) {
      case 'SYNTH_MAGNET': {
        const itemId = `LAB_MAGNET_${currentStage.stageId}`;
        const itemName = '실험 합성 전자석 코어';
        const alreadyInBag = session.inventory.some((i) => i.itemId === itemId);
        if (!alreadyInBag) {
          session.inventory.push({
            itemId,
            itemType: 'CRAFTING_MATERIAL',
            nameKo: itemName,
            stageId: currentStage.stageId,
            materialRole: 'MAGNET',
          });
          sessionModified = true;
          detailMessage = `🧲 [${itemName}] 합성 성공! 소지품에 등록되었으며 도구 제작대 2단계(자성 흡착부) 조립에 바로 사용할 수 있습니다.`;
        } else {
          nextStamina = Math.min(maxStamina, stamina + 30);
          detailMessage = `🧲 이미 소지품에 [${itemName}]를 보유 중입니다. 도구 제작대에서 1차 도구와 결합해 보세요! (잔여 자기장으로 스태미나 +30 회복)`;
        }
        break;
      }

      case 'SYNTH_ROD': {
        const itemId = `LAB_ROD_${currentStage.stageId}`;
        const itemName = '소결 강철 실험 지지봉';
        const alreadyInBag = session.inventory.some((i) => i.itemId === itemId);
        if (!alreadyInBag) {
          session.inventory.push({
            itemId,
            itemType: 'CRAFTING_MATERIAL',
            nameKo: itemName,
            stageId: currentStage.stageId,
            materialRole: 'ROD',
          });
          sessionModified = true;
          detailMessage = `🪵 [${itemName}] 주조 성공! 소지품에 등록되었으며 도구 제작대 1단계 좌측(지지대 축) 슬롯에 사용할 수 있습니다.`;
        } else {
          nextStamina = Math.min(maxStamina, stamina + 30);
          detailMessage = `🪵 이미 소지품에 [${itemName}]을 보유 중입니다. 도구 제작대 좌측 슬롯에 올려 조립하세요! (열기로 스태미나 +30 회복)`;
        }
        break;
      }

      case 'SYNTH_CORD': {
        const itemId = `LAB_CORD_${currentStage.stageId}`;
        const itemName = '실험 강화 섬유 결속줄';
        const alreadyInBag = session.inventory.some((i) => i.itemId === itemId);
        if (!alreadyInBag) {
          session.inventory.push({
            itemId,
            itemType: 'CRAFTING_MATERIAL',
            nameKo: itemName,
            stageId: currentStage.stageId,
            materialRole: 'CORD',
          });
          sessionModified = true;
          detailMessage = `🪢 [${itemName}] 합성 성공! 소지품에 등록되었으며 도구 제작대 1단계 우측(결속 매듭) 슬롯에 사용할 수 있습니다.`;
        } else {
          nextStamina = Math.min(maxStamina, stamina + 30);
          detailMessage = `🪢 이미 소지품에 [${itemName}]을 보유 중입니다. 도구 제작대 우측 슬롯에 올려 조립하세요! (촉매 향기로 스태미나 +30 회복)`;
        }
        break;
      }

      case 'DECODE_OR_RADAR': {
        const recipeItemId = `RECIPE_${currentStage.stageId}`;
        const wasUndiscovered =
          !activeRecipe?.isRecipeDiscovered &&
          !session.inventory.some(
            (i) => i.itemId === recipeItemId || i.itemType === 'CRAFTING_RECIPE'
          );

        if (!session.inventory.some((i) => i.itemId === recipeItemId)) {
          session.inventory.push({
            itemId: recipeItemId,
            itemType: 'CRAFTING_RECIPE',
            nameKo: activeRecipe
              ? getRecipeScrollName(activeRecipe)
              : '[조합법 도면] 실험 분광 역설계 비록',
            stageId: currentStage.stageId,
          });
          sessionModified = true;
        }
        if (activeRecipe) {
          activeRecipe.isRecipeDiscovered = true;
          nextRecipe = { ...activeRecipe, isRecipeDiscovered: true };
        }
        nextRadarUntil = Math.max(radarActiveUntil, now + 25000);
        const hint = buildNearestRelicHint();
        detailMessage = wasUndiscovered
          ? `📜 형광 분광 투시 대성공! [2단계 만능 인양기 조합법]을 역설계하여 해금하고 25초간 공명 레이더를 가동했습니다!${hint}`
          : `🧭 분광 파장을 수장고 전역으로 증폭하여 25초간 유물·광맥 공명 레이더를 가동했습니다!${hint}`;
        break;
      }

      case 'LONG_RADAR': {
        nextRadarUntil = Math.max(radarActiveUntil, now + 35000);
        detailMessage = `🧭 결정 소모 없이 35초 동안 [장거리 유물·광맥 공명 레이더]가 활성화되었습니다! 미니맵[M]과 상단 나침반을 확인하세요${buildNearestRelicHint()}`;
        break;
      }

      case 'REFINE_SHARDS': {
        if (isFirstDiscovery) {
          nextRefineryAt = now;
          detailMessage = `💎 1,300℃ 환원 불꽃 정련 대성공! 고순도 광석 결정 +${shardsEarned}개를 추출했습니다!`;
        } else if (now - lastLabRefineryAt >= 45000) {
          shardsEarned += 2;
          nextRefineryAt = now;
          detailMessage =
            '💎 재가열 결정 정련 완료! 순수 광석 결정 +2개를 추가로 추출했습니다. (도가니 재냉각 45초)';
        } else {
          const remainSec = Math.ceil((45000 - (now - lastLabRefineryAt)) / 1000);
          nextStamina = Math.min(maxStamina, stamina + 35);
          detailMessage = `⏳ 도가니가 고열 냉각 중입니다 (${remainSec}초 후 결정 추가 추출 가능). 가마 온기로 스태미나를 +35 회복했습니다.`;
        }
        break;
      }

      case 'ELIXIR_VITALITY': {
        nextStamina = maxStamina;
        nextIsExhausted = false;
        nextRecoveryDelay = 0;
        nextBuffUntil = Math.max(staminaBuffUntil, now + 45000);
        detailMessage =
          '🌿 향약집성방 온열 강장제 완성! 스태미나가 100% 완충되고 45초 동안 질주·도약·점프 스태미나 소모가 절반으로 감소합니다!';
        break;
      }

      case 'ARC_BRAZIER_PULSE': {
        let nearestUnlit: PlacedRoomObject | null = null;
        let bestDist = 9999;
        for (const p of roomLayout.placedObjects) {
          if (p.type === 'BRAZIER' && !litBrazierIds.includes(p.id)) {
            const d = playerPos.distanceTo(p.position);
            if (d < bestDist) {
              bestDist = d;
              nearestUnlit = p;
            }
          }
        }
        nextStamina = maxStamina;
        nextIsExhausted = false;
        nextRecoveryDelay = 0;
        nextBuffUntil = Math.max(staminaBuffUntil, now + 30000);

        if (nearestUnlit) {
          nextLitBraziers = [...litBrazierIds, nearestUnlit.id];
          shardsEarned += 3;
          detailMessage = `⚡ 건청궁 아크 방전 파동으로 [${nearestUnlit.name}]을(를) 원격 점화(+3💎)하고 스태미나 100% 및 30초 활력 버프를 얻었습니다!`;
        } else {
          nextBuffUntil = Math.max(staminaBuffUntil, now + 40000);
          detailMessage =
            '⚡ 수장고의 모든 성화대가 점화되어 있어 아크 광휘가 전신에 충전되었습니다! (스태미나 100% + 40초 활력 버프)';
        }
        break;
      }

      case 'COMPASS_CALIBRATION': {
        nextStamina = maxStamina;
        nextIsExhausted = false;
        nextRecoveryDelay = 0;
        nextRadarUntil = Math.max(radarActiveUntil, now + 25000);
        detailMessage = `🧭 윤도 자침 감쇠 보정 성공! 스태미나 100% 회복 및 25초 공명 레이더 가동${buildNearestRelicHint()}`;
        break;
      }

      case 'BIO_DASH_BOOST': {
        nextStamina = maxStamina;
        nextIsExhausted = false;
        nextRecoveryDelay = 0;
        nextDashCooldown = 0;
        nextBuffUntil = Math.max(staminaBuffUntil, now + 35000);
        detailMessage =
          '⚡ 생체 이온 각성 완료! 스태미나 100% 완충, 순간 도약[Q] 쿨타임 즉시 초기화, 35초 활력 버프가 적용되었습니다!';
        break;
      }
    }

    if (sessionModified) {
      progressRepo.saveSession(session);
    }

    if (!isMuted) {
      soundService.playLabExperiment(isFirstDiscovery);
    }

    const headline = isFirstDiscovery
      ? `⚗️ [신규 실험식 발견 · +${shardsEarned}💎] ${formula.title}`
      : shardsEarned > 0
      ? `⚗️ [실험 성공 · +${shardsEarned}💎] ${formula.title}`
      : `⚗️ [실험 재현 완료] ${formula.title}`;

    const outcome: LabExperimentOutcome = {
      experiment: formula,
      isFirstDiscovery,
      shardsEarned,
      headline,
      detailMessage,
      timestamp: now,
    };

    const refreshedNearest = computeNearbyInteractive(
      playerPos,
      roomLayout,
      isExitRoomUnlocked,
      cameraMode,
      playerYaw,
      nextLitBraziers
    );

    set({
      ...(sessionModified ? { session: cloneSession(session) } : {}),
      ...(nextRecipe !== activeRecipe ? { activeRecipe: nextRecipe } : {}),
      completedExperimentIds: nextCompletedIds,
      lastLabRefineryAt: nextRefineryAt,
      lastExperimentResult: outcome,
      oreShards: oreShards + shardsEarned,
      stamina: nextStamina,
      isExhausted: nextIsExhausted,
      staminaRecoveryDelayUntil: nextRecoveryDelay,
      staminaBuffUntil: nextBuffUntil,
      radarActiveUntil: nextRadarUntil,
      dashCooldownUntil: nextDashCooldown,
      litBrazierIds: nextLitBraziers,
      nearbyInteractive: refreshedNearest,
      lastInteractAnimAt: now,
      lastInteractKind: 'CRAFT',
      notificationMessage: `${headline} — ${detailMessage}`,
    });

    return outcome;
  },

  submitQuizAnswer: (selectedOption, timeTaken) => {
    const { activeQuiz, activeQuizObject, session, roomLayout, playerPos, isExitRoomUnlocked } =
      get();
    if (!activeQuiz || !activeQuizObject || !session) return;

    const result = solveQuizUseCase.execute({
      quiz: activeQuiz,
      targetObject: activeQuizObject,
      selectedAnswer: selectedOption,
      timeTakenSeconds: timeTaken,
      player: session,
    });

    if (result.isCorrect && roomLayout) {
      const placed = roomLayout.placedObjects.find((p) => p.id === activeQuizObject.objectId);
      if (placed) placed.isCollected = true;

      for (const furn of roomLayout.allFurniture) {
        if (furn.hiddenPayload && furn.hiddenPayload.id === activeQuizObject.objectId) {
          furn.hiddenPayload.isCollected = true;
        }
      }

      progressRepo.saveSession(session);
    }

    const refreshedNearest = roomLayout
      ? computeNearbyInteractive(playerPos, roomLayout, isExitRoomUnlocked)
      : get().nearbyInteractive;

    set({
      session: cloneSession(session),
      lastQuizResult: result,
      nearbyInteractive: refreshedNearest,
      notificationMessage: result.isCorrect
        ? `✨ 정답입니다! 보물의 정체는 [${activeQuizObject.nameKo}]입니다! 이제 유물을 설치하는 복원 제단을 직접 찾아가 봉안하세요.`
        : '오답입니다. 보물의 이름을 밝혀내지 못했습니다. 주변 단서를 확인한 뒤 다시 도전해 보세요.',
    });
  },

  craftTool: () => {
    const { activeRecipe, session } = get();
    if (!activeRecipe || !session) return;

    const res = craftKeyToolUseCase.execute({ recipe: activeRecipe, player: session });
    if (res.success) {
      progressRepo.saveSession(session);
      set({
        session: cloneSession(session),
        lastCraftResult: res,
        activeRecipe: { ...activeRecipe },
        notificationMessage: res.message,
      });
    } else {
      set({ lastCraftResult: res, notificationMessage: res.message });
    }
  },

  craftIntermediateTool: () => {
    const { activeRecipe, session } = get();
    if (!activeRecipe || !session) return;

    const res = craftKeyToolUseCase.craftIntermediateTool({
      recipe: activeRecipe,
      player: session,
    });
    if (res.success) {
      progressRepo.saveSession(session);
      set({
        session: cloneSession(session),
        lastCraftResult: res,
        activeRecipe: { ...activeRecipe },
        notificationMessage: res.message,
      });
    } else {
      set({ lastCraftResult: res, notificationMessage: res.message });
    }
  },

  craftFinalItemWithTool: () => {
    const { activeRecipe, session } = get();
    if (!activeRecipe || !session) return;

    const res = craftKeyToolUseCase.craftFinalItemWithTool({
      recipe: activeRecipe,
      player: session,
    });
    if (res.success) {
      progressRepo.saveSession(session);
      set({
        session: cloneSession(session),
        lastCraftResult: res,
        activeRecipe: { ...activeRecipe },
        notificationMessage: res.message,
      });
    } else {
      set({ lastCraftResult: res, notificationMessage: res.message });
    }
  },

  craftWithSlots: (item1Id: string, item2Id: string) => {
    const { activeRecipe, session } = get();
    if (!activeRecipe || !session) return;

    const res = craftKeyToolUseCase.craftWithSlots({
      item1Id,
      item2Id,
      recipe: activeRecipe,
      player: session,
    });
    if (res.success) {
      progressRepo.saveSession(session);
      set({
        session: cloneSession(session),
        lastCraftResult: res,
        activeRecipe: { ...activeRecipe },
        notificationMessage: res.message,
      });
    } else {
      set({ lastCraftResult: res, notificationMessage: res.message });
    }
  },

  retrieveKey: () => {
    const { activeRecipe, session } = get();
    if (!activeRecipe || !session) return;

    const res = craftKeyToolUseCase.retrieveKey({ recipe: activeRecipe, player: session });
    if (res.success) {
      progressRepo.saveSession(session);
      set({
        session: cloneSession(session),
        activeRecipe: { ...activeRecipe },
        notificationMessage: `${res.message} 이제 [⑫ 황실 봉인 출구실]의 잠긴 문을 열쇠로 여세요!`,
      });
    } else {
      set({ notificationMessage: res.message });
    }
  },

  placeInAltar: (slotIndex, objectId) => {
    const { altarSlots, session } = get();
    if (!session || slotIndex < 0 || slotIndex >= 10) return;

    const obj = getObjectById(objectId);
    if (!obj) return;

    const newSlots = [...altarSlots];
    const prevIdx = newSlots.findIndex((s) => s?.objectId === objectId);
    if (prevIdx !== -1) {
      newSlots[prevIdx] = null;
    }

    newSlots[slotIndex] = obj;
    set({ altarSlots: newSlots });
  },

  removeFromAltar: (slotIndex) => {
    const { altarSlots } = get();
    const newSlots = [...altarSlots];
    newSlots[slotIndex] = null;
    set({ altarSlots: newSlots });
  },

  verifyAltar: () => {
    const { currentStage, altarSlots, session, isExitRoomUnlocked, isMuted } = get();
    if (!currentStage || !session) return;

    const res = verifyAltarSlotsUseCase.execute({
      stageId: currentStage.stageId,
      stageNumber: currentStage.stageNumber,
      slots: altarSlots,
      player: session,
    });

    progressRepo.saveSession(session);
    const nextSession = cloneSession(session);

    if (res.isGameOverReset) {
      if (!isMuted) soundService.playQuizWrong();
      set({
        session: nextSession,
        lastAltarResult: res,
        activeModal: 'RESET_ALERT',
        notificationMessage: res.message,
      });
    } else if (res.isFullyCorrect) {
      if (!isMuted) soundService.playQuizCorrect();
      const tailoredMsg = isExitRoomUnlocked
        ? '✨ 제단 10칸 복원 완료! 이미 개방된 [⑫ 황실 봉인 출구실] 안의 출구로 들어가 탈출하세요!'
        : res.message;
      set({
        session: nextSession,
        lastAltarResult: { ...res, message: tailoredMsg },
        notificationMessage: tailoredMsg,
      });
    } else {
      if (!isMuted) soundService.playQuizWrong();
      set({
        session: nextSession,
        lastAltarResult: res,
        altarSlots: Array(10).fill(null),
        notificationMessage: res.message,
      });
    }
  },

  unlockExitRoomDoor: () => {
    const {
      currentStage,
      session,
      roomLayout,
      playerPos,
      isExitRoomUnlocked,
      lastAltarResult,
      isMuted,
    } = get();
    if (!currentStage || !session || !roomLayout) return;

    if (isExitRoomUnlocked) {
      set({
        notificationMessage:
          '🔓 이미 [황실 봉인 출구실]의 문이 열려 있습니다! 방 안으로 들어가 탈출 출구를 이용하세요.',
      });
      return;
    }

    const hasKey = session.inventory.some(
      (i) => i.itemType === 'KEY' && i.stageId === currentStage.stageId
    );

    if (!hasKey) {
      if (!isMuted) soundService.playQuizWrong();
      set({
        notificationMessage:
          '🔒 [황실 봉인 출구실] 방문이 굳게 잠겨 있습니다! 도서관 협소한 틈새에서 [탈출 열쇠]를 획득해 문을 여세요.',
      });
      return;
    }

    // 출구방 문 잠금 해제!
    const doorObj = roomLayout.placedObjects.find((p) => p.id === 'EXIT_ROOM_DOOR');
    if (doorObj) {
      doorObj.isCollected = true;
    }

    if (!isMuted) soundService.playKeyUnlock();

    const refreshedNearest = computeNearbyInteractive(playerPos, roomLayout, true);
    const altarCleared = lastAltarResult?.isFullyCorrect ?? false;

    set({
      isExitRoomUnlocked: true,
      nearbyInteractive: refreshedNearest,
      notificationMessage: altarCleared
        ? '🔓 열쇠로 [황실 봉인 출구실] 방문을 열었습니다! 이제 방 안의 [시공간 탈출 출구]로 들어가 탈출하세요!'
        : '🔓 열쇠로 [황실 봉인 출구실] 방문을 열었습니다! (최종 탈출을 위해 중앙 대제단홀 10슬롯 복원도 완료하세요)',
    });
  },

  unlockSecretRoom26Door: () => {
    const {
      currentStage,
      session,
      roomLayout,
      playerPos,
      isExitRoomUnlocked,
      isSecretRoom26Unlocked,
      cameraMode,
      playerYaw,
      litBrazierIds,
      oreShards,
      maxStamina,
      maxPlayerHp,
      staminaBuffUntil,
      radarActiveUntil,
      isMuted,
    } = get();
    if (!currentStage || !session || !roomLayout) return;

    if (isSecretRoom26Unlocked) {
      set({
        notificationMessage:
          '🔓 이미 [26번방 · 비밀의 방]의 문이 열려 있습니다! 안으로 들어가 비밀 보물과 비록을 확인하세요.',
      });
      return;
    }

    const puzzleCount = session.inventory.filter((i) => i.itemType === 'PUZZLE_PIECE').length;
    if (puzzleCount < 4) {
      if (!isMuted) soundService.playQuizWrong();
      set({
        notificationMessage: `🔒 [26번방 · 비밀의 방] 봉인문입니다! 맵 곳곳에 흩어진 퍼즐 조각 4개를 모두 모아야 열 수 있습니다. (현재 ${puzzleCount}/4개)`,
      });
      return;
    }

    const doorObj = roomLayout.placedObjects.find((p) => p.id === 'SECRET_ROOM_26_DOOR');
    if (doorObj) {
      doorObj.isCollected = true;
    }

    if (!isMuted) {
      soundService.playKeyUnlock();
      soundService.playCrystalChime();
    }

    const now = Date.now();
    const refreshedNearest = computeNearbyInteractive(
      playerPos,
      roomLayout,
      isExitRoomUnlocked,
      cameraMode,
      playerYaw,
      litBrazierIds
    );

    set({
      isSecretRoom26Unlocked: true,
      oreShards: oreShards + 15,
      stamina: maxStamina,
      isExhausted: false,
      staminaRecoveryDelayUntil: 0,
      staminaBuffUntil: Math.max(staminaBuffUntil, now + 45000),
      radarActiveUntil: Math.max(radarActiveUntil, now + 30000),
      playerHp: maxPlayerHp,
      nearbyInteractive: refreshedNearest,
      notificationMessage:
        '🔓 [26번방 · 비밀의 방 개방!] 퍼즐 4조각이 하나로 공명하며 비밀의 방이 열렸습니다! (+15💎 · 체력·활력 완충 · 30초 레이더) — 중앙 황실 비보 금고에서 비밀 문제를 풀어 특별 보상을 획득하세요!',
    });
  },

  claimSecretRoom26Reward: () => {
    const {
      currentStage,
      session,
      oreShards,
      maxStamina,
      maxPlayerHp,
      staminaBuffUntil,
      isMuted,
    } = get();
    if (!currentStage || !session) return false;

    const alreadyClaimed = session.inventory.some(
      (i) => i.itemId === SECRET_ROOM_26_REWARD_ID || i.itemType === 'SECRET_REWARD'
    );
    if (alreadyClaimed) {
      return false;
    }

    session.inventory.push({
      itemId: SECRET_ROOM_26_REWARD_ID,
      itemType: 'SECRET_REWARD',
      nameKo: SECRET_ROOM_26_REWARD_NAME,
      stageId: currentStage.stageId,
      imageUrl: SECRET_ROOM_26_REWARD_IMAGE,
    });
    progressRepo.saveSession(session);

    if (!isMuted) {
      soundService.playQuizCorrect();
      soundService.playCrystalChime();
    }

    const now = Date.now();
    const { playerPos, walsunBall } = get();
    set({
      session: cloneSession(session),
      oreShards: oreShards + 20,
      stamina: maxStamina,
      isExhausted: false,
      staminaRecoveryDelayUntil: 0,
      staminaBuffUntil: Math.max(staminaBuffUntil, now + 60000),
      playerHp: maxPlayerHp,
      walsunBall: {
        ...walsunBall,
        x: playerPos.x,
        y: Math.min(162.0, playerPos.y + 1.25),
        z: 0.4,
        vx: 0,
        vy: 1.4,
        vz: 4.2,
        isOnMap: true,
      },
      notificationMessage: `⚽ [26번방 비밀 문제 정답!] 공 [${SECRET_ROOM_26_REWARD_NAME}] 획득! 맵에서 굴리고 [Z] 키로 차서 9번방·14번방 사이 복도 골대에 골을 넣어 폭죽을 터트리세요! (+20💎)`,
    });
    return true;
  },

  spawnWalsunBallAtPlayer: () => {
    const { session, playerPos, playerYaw, playerFacing, cameraMode, roomLayout, walsunBall, isMuted } =
      get();
    if (!session || !roomLayout) return;
    const ownsWalsun = session.inventory.some(
      (i) => i.itemId === SECRET_ROOM_26_REWARD_ID || i.itemType === 'SECRET_REWARD'
    );
    if (!ownsWalsun) {
      set({
        notificationMessage:
          '🔒 먼저 26번 비밀의 방 황실 비보 금고 문제를 풀어 공 [왈순]을 획득하세요!',
      });
      return;
    }

    const yaw = cameraMode === 'FIRST_PERSON' ? playerYaw : cardinalToYaw(playerFacing);
    const dirX = Math.cos(yaw);
    const dirY = Math.sin(yaw);
    const targetX = Math.max(4.0, Math.min(roomLayout.mapWidthMeters - 4.0, playerPos.x + dirX * 1.15));
    const targetY = Math.max(4.0, Math.min(roomLayout.mapHeightMeters - 4.0, playerPos.y + dirY * 1.15));

    if (!isMuted) soundService.playBallKick(false);
    set({
      walsunBall: {
        ...walsunBall,
        x: targetX,
        y: targetY,
        z: 0.35,
        vx: dirX * 1.8,
        vy: dirY * 1.8,
        vz: 3.1,
        isOnMap: true,
      },
      notificationMessage:
        '⚽ 공 [왈순]을 눈앞 바닥에 내려놓았습니다! 몸으로 굴리거나 [Z] 키(또는 클릭)로 힘껏 차보세요!',
    });
  },

  kickWalsunBall: (targetDirX?: number, targetDirY?: number) => {
    const {
      session,
      playerPos,
      playerYaw,
      playerFacing,
      cameraMode,
      walsunBall,
      isMuted,
      activeModal,
      currentView,
      isPlayerDead,
    } = get();
    if (currentView !== 'GAME' || activeModal !== 'NONE' || isPlayerDead || !session) return;

    const ownsWalsun = session.inventory.some(
      (i) => i.itemId === SECRET_ROOM_26_REWARD_ID || i.itemType === 'SECRET_REWARD'
    );
    if (!ownsWalsun) return;

    if (!walsunBall.isOnMap) {
      get().spawnWalsunBallAtPlayer();
      return;
    }

    const dist = Math.hypot(walsunBall.x - playerPos.x, walsunBall.y - playerPos.y);
    if (dist > 2.85) {
      // 공이 멀리 있으면 [Z]로 바로 내 앞으로 불러오기
      get().spawnWalsunBallAtPlayer();
      return;
    }

    let dirX = targetDirX ?? 0;
    let dirY = targetDirY ?? 0;
    if (Math.hypot(dirX, dirY) < 0.05) {
      if (cameraMode === 'FIRST_PERSON') {
        dirX = Math.cos(playerYaw);
        dirY = Math.sin(playerYaw);
      } else if (dist > 0.25) {
        dirX = (walsunBall.x - playerPos.x) / dist;
        dirY = (walsunBall.y - playerPos.y) / dist;
      } else {
        const yaw = cardinalToYaw(playerFacing);
        dirX = Math.cos(yaw);
        dirY = Math.sin(yaw);
      }
    }
    const len = Math.hypot(dirX, dirY) || 1;
    dirX /= len;
    dirY /= len;

    const kickSpeed = 19.5;
    if (!isMuted) soundService.playBallKick(true);

    set({
      walsunBall: {
        ...walsunBall,
        vx: dirX * kickSpeed,
        vy: dirY * kickSpeed,
        vz: 5.2,
        z: Math.max(walsunBall.z, 0.12),
      },
      lastInteractAnimAt: Date.now(),
      lastInteractKind: 'CRAFT',
    });
  },

  stepWalsunBallPhysics: (dtSeconds: number) => {
    const {
      walsunBall,
      roomLayout,
      playerPos,
      playerYaw,
      playerFacing,
      cameraMode,
      motionState,
      isExitRoomUnlocked,
      isSecretRoom26Unlocked,
      activeModal,
      currentView,
      isPlayerDead,
      isMuted,
      oreShards,
      maxStamina,
      staminaBuffUntil,
    } = get();

    if (
      !walsunBall.isOnMap ||
      !roomLayout ||
      currentView !== 'GAME' ||
      activeModal !== 'NONE' ||
      isPlayerDead
    ) {
      return;
    }

    const dt = Math.min(0.05, Math.max(0.001, dtSeconds));
    const now = Date.now();
    let { x, y, z, vx, vy, vz, spinAngle, goalCount, lastGoalAt, lastDribbleSoundAt } = walsunBall;

    // 1. 플레이어 접촉 자동 드리블(굴리기)
    const dxP = x - playerPos.x;
    const dyP = y - playerPos.y;
    const distP = Math.hypot(dxP, dyP);
    const dribbleRadius = 0.86;
    if (distP < dribbleRadius) {
      const yaw = cameraMode === 'FIRST_PERSON' ? playerYaw : cardinalToYaw(playerFacing);
      const pushX = distP > 0.05 ? dxP / distP : Math.cos(yaw);
      const pushY = distP > 0.05 ? dyP / distP : Math.sin(yaw);
      const isFast = motionState === 'SPRINT' || motionState === 'DASH';
      const dribbleSpeed = isFast ? 12.6 : motionState === 'CROUCH' ? 5.2 : 8.2;

      // 플레이어와 겹치지 않도록 살짝 밀어내며 앞으로 굴리기
      const sep = dribbleRadius - distP;
      x += pushX * (sep + 0.05);
      y += pushY * (sep + 0.05);
      vx = pushX * dribbleSpeed;
      vy = pushY * dribbleSpeed;
      if (z <= 0.05 && isFast) {
        vz = Math.max(vz, 1.9);
      }

      if (!isMuted && now - lastDribbleSoundAt > 240) {
        soundService.playBallKick(false);
        lastDribbleSoundAt = now;
      }
    }

    const speedBefore = Math.hypot(vx, vy);
    if (speedBefore < 0.02 && z <= 0.001 && Math.abs(vz) < 0.02 && distP >= dribbleRadius) {
      return;
    }

    // 2. 수직 포물선(중력 + 탄성 바운스)
    if (z > 0 || vz !== 0) {
      z += vz * dt;
      vz -= 16.5 * dt;
      if (z <= 0) {
        z = 0;
        if (Math.abs(vz) > 1.2) {
          vz = -vz * 0.54;
          if (!isMuted && Math.abs(vz) > 1.6) {
            soundService.playBallKick(false);
          }
        } else {
          vz = 0;
        }
      }
    }

    // 3. 수평 이동 + 벽·잠금문·골대 그물망 충돌 반사
    const goal = roomLayout.soccerGoal;
    const ballR = 0.34;
    const goalNetWalls: Array<{ x: number; y: number; w: number; h: number }> = goal
      ? [
          // 골대 북쪽 측면 그물/포스트
          { x: goal.x, y: goal.y - 0.28, w: goal.w + 0.3, h: 0.32 },
          // 골대 남쪽 측면 그물/포스트
          { x: goal.x, y: goal.y + goal.h - 0.04, w: goal.w + 0.3, h: 0.32 },
          // 골대 동쪽 뒷그물
          { x: goal.x + goal.w - 0.1, y: goal.y - 0.25, w: 0.4, h: goal.h + 0.5 },
        ]
      : [];

    const hitsSolid = (cx: number, cy: number): boolean => {
      if (cx < 3.6 || cx > roomLayout.mapWidthMeters - 3.6 || cy < 3.6 || cy > roomLayout.mapHeightMeters - 3.6) {
        return true;
      }
      for (const w of roomLayout.walls) {
        // 낮은 숙이기 아치(LOW_ARCH)는 공이 아래로 굴러 통과할 수 있게 허용!
        if (w.kind === 'LOW_ARCH') continue;
        const clX = Math.max(w.x, Math.min(cx, w.x + w.w));
        const clY = Math.max(w.y, Math.min(cy, w.y + w.h));
        const ddx = cx - clX;
        const ddy = cy - clY;
        if (ddx * ddx + ddy * ddy < ballR * ballR) return true;
      }
      if (!isExitRoomUnlocked && roomLayout.exitDoorBounds) {
        const d = roomLayout.exitDoorBounds;
        const clX = Math.max(d.x, Math.min(cx, d.x + d.w));
        const clY = Math.max(d.y, Math.min(cy, d.y + d.h));
        if ((cx - clX) ** 2 + (cy - clY) ** 2 < ballR * ballR) return true;
      }
      if (!isSecretRoom26Unlocked && roomLayout.secretRoomDoorBounds) {
        const d = roomLayout.secretRoomDoorBounds;
        const clX = Math.max(d.x, Math.min(cx, d.x + d.w));
        const clY = Math.max(d.y, Math.min(cy, d.y + d.h));
        if ((cx - clX) ** 2 + (cy - clY) ** 2 < ballR * ballR) return true;
      }
      for (const nw of goalNetWalls) {
        const clX = Math.max(nw.x, Math.min(cx, nw.x + nw.w));
        const clY = Math.max(nw.y, Math.min(cy, nw.y + nw.h));
        if ((cx - clX) ** 2 + (cy - clY) ** 2 < ballR * ballR) return true;
      }
      for (const obs of roomLayout.obstacles) {
        const clX = Math.max(obs.x, Math.min(cx, obs.x + obs.w));
        const clY = Math.max(obs.y, Math.min(cy, obs.y + obs.h));
        if ((cx - clX) ** 2 + (cy - clY) ** 2 < ballR * ballR) return true;
      }
      return false;
    };

    const nextX = x + vx * dt;
    if (!hitsSolid(nextX, y)) {
      x = nextX;
    } else {
      vx = -vx * 0.68;
      if (!isMuted && Math.abs(vx) > 2.2) soundService.playBallKick(false);
    }

    const nextY = y + vy * dt;
    if (!hitsSolid(x, nextY)) {
      y = nextY;
    } else {
      vy = -vy * 0.68;
      if (!isMuted && Math.abs(vy) > 2.2) soundService.playBallKick(false);
    }

    // 바닥 마찰 및 공 회전 각도 업데이트
    const friction = z > 0.05 ? Math.exp(-0.55 * dt) : Math.exp(-2.15 * dt);
    vx *= friction;
    vy *= friction;
    const speedAfter = Math.hypot(vx, vy);
    if (speedAfter < 0.08 && z <= 0.01) {
      vx = 0;
      vy = 0;
    }
    spinAngle += speedAfter * dt * 2.8;

    // 4. 9번방·14번방 사이 복도 골대 득점 판정 & 폭죽 발사!
    let scoredNow = false;
    if (
      goal &&
      x >= goal.x + 0.25 &&
      x <= goal.x + goal.w &&
      y >= goal.y + 0.15 &&
      y <= goal.y + goal.h - 0.15 &&
      now - lastGoalAt > 2600
    ) {
      scoredNow = true;
      goalCount += 1;
      lastGoalAt = now;
      vx *= 0.28;
      vy *= 0.28;
      vz = Math.max(vz, 2.2);
      if (!isMuted) {
        soundService.playFireworkCelebration();
      }
    }

    set({
      walsunBall: {
        x,
        y,
        z,
        vx,
        vy,
        vz,
        spinAngle,
        isOnMap: true,
        goalCount,
        lastGoalAt,
        lastDribbleSoundAt,
      },
      ...(scoredNow && goal
        ? {
            lastGoalFireworkEvent: {
              id: now,
              x: goal.x + goal.w * 0.5,
              y: goal.y + goal.h * 0.5,
              goalCount,
            },
            oreShards: oreShards + 10,
            stamina: maxStamina,
            isExhausted: false,
            staminaRecoveryDelayUntil: 0,
            staminaBuffUntil: Math.max(staminaBuffUntil, now + 20000),
            notificationMessage: `🎆 GOAL!! [왈순] 골인! (통산 ${goalCount}호 골 · 폭죽 축제 발사 · +10💎 · 활력 완충!)`,
          }
        : {}),
    });
  },

  tryExitGate: () => {
    const { currentStage, session, lastAltarResult, isExitRoomUnlocked, isMuted } = get();
    if (!currentStage || !session) return;

    const hasKey = session.inventory.some(
      (i) => i.itemType === 'KEY' && i.stageId === currentStage.stageId
    );

    if (!isExitRoomUnlocked) {
      if (hasKey) {
        get().unlockExitRoomDoor();
      } else {
        if (!isMuted) soundService.playQuizWrong();
        set({
          notificationMessage:
            '🔒 출구방이 잠겨 있습니다! 먼저 협소한 틈새에서 [탈출 열쇠]를 획득해 [황실 봉인 출구실] 문을 여세요.',
        });
      }
      return;
    }

    const altarCleared = lastAltarResult?.isFullyCorrect ?? false;

    if (!altarCleared) {
      if (!isMuted) soundService.playQuizWrong();
      set({
        notificationMessage:
          '출구방 문은 열렸으나, 중앙 대제단홀의 [10슬롯 시대 복원 제단] 검증이 완료되어야 출구 포털이 작동합니다!',
      });
      return;
    }

    session.unlockedStageMax = 10;
    progressRepo.saveSession(session);

    if (!isMuted) soundService.playQuizCorrect();

    set({
      session: cloneSession(session),
      currentView: 'ENDING',
      activeModal: 'NONE',
      notificationMessage:
        '🏆 10대 시대 통합 대제단 복원 및 봉인 출구실 돌파 성공! 오천 년 역사를 모두 되찾았습니다!',
    });
  },

  nextStage: () => {
    set({ currentView: 'ENDING' });
  },

  restartUnifiedRun: () => {
    const { session, coopRole, roomLayout, coopLayoutSeed } = get();
    if (session) {
      session.inventory = [];
      session.currentStageNumber = 1;
      progressRepo.saveSession(session);
      set({ session: cloneSession(session) });
    }
    if (coopRole === 'HOST') {
      const nextSeed = generateRandomLayoutSeed(roomLayout?.layoutSeed);
      set({ coopLayoutSeed: nextSeed });
      get().selectStage(1, nextSeed);
      const snap = buildCoopSnapshotFromState(get());
      lastCoopWorldSigSent = computeCoopWorldSignature(snap);
      coopTransport.send({
        type: 'START_GAME',
        difficulty: normalizeDifficulty(session?.difficulty),
        layoutSeed: nextSeed,
        worldSnapshot: snap,
      });
      return;
    }
    get().selectStage(1, coopRole === 'GUEST' ? (coopLayoutSeed ?? roomLayout?.layoutSeed) : undefined);
  },

  setBgmTrack: (trackId) => {
    const { isMuted, currentEraZoneNumber, currentView } = get();
    const meta = BGM_TRACKS.find((t) => t.id === trackId) || BGM_TRACKS[0];
    if (currentView === 'GAME') {
      soundService.playBgmTrack(trackId, isMuted, currentEraZoneNumber);
    }
    set({
      bgmTrackId: trackId,
      notificationMessage:
        currentView === 'GAME'
          ? `♪ 배경음악 변경: [${meta.title}] — ${meta.subtitle}`
          : get().notificationMessage,
    });
  },

  cycleBgmTrack: () => {
    const { bgmTrackId } = get();
    const curIdx = BGM_TRACKS.findIndex((t) => t.id === bgmTrackId);
    const nextTrack = BGM_TRACKS[(curIdx + 1) % BGM_TRACKS.length];
    get().setBgmTrack(nextTrack.id);
  },

  toggleMute: () =>
    set((state) => {
      const nextMuted = !state.isMuted;
      if (nextMuted) {
        soundService.stopBgm();
      } else if (state.currentView === 'GAME') {
        soundService.playBgmTrack(state.bgmTrackId, false, state.currentEraZoneNumber);
      }
      return { isMuted: nextMuted };
    }),

  // ──────────────────────────────────────────────────────────────
  // 2인 협동 멀티플레이어 (6자리 방번호 생성·입장·실시간 동기화·핑)
  // ──────────────────────────────────────────────────────────────
  createCoopRoom: (profile, requestedCode) => {
    latestCoopProfile = profile;
    const ensureBound = () => {
      if (coopCallbacksBound) return;
      coopCallbacksBound = true;
      coopTransport.bindCallbacks({
        onStatusChange: (status, info) => {
          set({
            coopStatus: status,
            ...(info?.roomCode !== undefined ? { coopRoomCode: info.roomCode } : {}),
            ...(info?.transportKind !== undefined ? { coopTransportKind: info.transportKind } : {}),
            coopError: info?.error ?? null,
          });
        },
        onPartnerDisconnected: (reason) => {
          set({
            remotePartner: null,
            notificationMessage: `🔌 ${reason}`,
          });
        },
        onPacket: (packet) => {
          const st = get();
          if (packet.type === 'JOIN_PROBE' || packet.type === 'HELLO') {
            const p = packet.profile;
            const prev = st.remotePartner;
            set({
              remotePartner: {
                name: p.name,
                gender: p.gender,
                outfit: resolveCharacterOutfit(p.outfit),
                x: prev?.x ?? 120,
                y: prev?.y ?? 81.8,
                yaw: prev?.yaw ?? -Math.PI / 2,
                facing: prev?.facing ?? 'UP',
                motionState: prev?.motionState ?? 'IDLE',
                isCrouching: prev?.isCrouching ?? false,
                jumpOffsetZ: prev?.jumpOffsetZ ?? 0,
                hidingWardrobeId: prev?.hidingWardrobeId ?? null,
                currentRoomName: prev?.currentRoomName ?? '황실 수장고 중앙 대광장',
                hp: prev?.hp ?? 3,
                maxHp: prev?.maxHp ?? 3,
                isDead: prev?.isDead ?? false,
                isHoldingLantern: prev?.isHoldingLantern ?? false,
                lastPickaxeSwingAt: prev?.lastPickaxeSwingAt ?? 0,
                lastSeenAt: Date.now(),
              },
              notificationMessage: `🤝 [${p.name}] 동료 탐험가가 방에 연결되었습니다!`,
            });
            // 방장이 이미 게임 중이면 뒤늦게 입장한 게스트에게 즉시 현재 게임 상태 전송
            if (st.coopRole === 'HOST' && st.currentView === 'GAME' && st.session) {
              const snap = buildCoopSnapshotFromState(get());
              coopTransport.send({
                type: 'START_GAME',
                difficulty: normalizeDifficulty(st.session.difficulty),
                layoutSeed: st.roomLayout?.layoutSeed,
                worldSnapshot: snap,
              });
            }
            return;
          }

          if (packet.type === 'START_GAME') {
            if (st.coopRole === 'GUEST') {
              const targetSeed =
                packet.layoutSeed !== undefined
                  ? packet.layoutSeed >>> 0
                  : packet.worldSnapshot?.layoutSeed !== undefined
                  ? packet.worldSnapshot.layoutSeed >>> 0
                  : st.coopRoomCode
                  ? deriveLayoutSeedFromRoomCode(st.coopRoomCode)
                  : undefined;
              if (targetSeed !== undefined) {
                set({ coopLayoutSeed: targetSeed });
              }
              const prof = latestCoopProfile ?? {
                name: st.session?.learnerName ?? '동료 기록관',
                gender: st.session?.characterGender ?? 'FEMALE',
                outfit: st.selectedOutfit,
                difficulty: packet.difficulty,
              };
              void st
                .initNewGame(
                  prof.name,
                  prof.gender,
                  packet.difficulty,
                  prof.outfit,
                  targetSeed
                )
                .then(() => {
                  if (packet.worldSnapshot) {
                    applyCoopSnapshotToStore(packet.worldSnapshot, get, set);
                  }
                  set({
                    notificationMessage: `🚀 방장과 동일한 수장고 방 배치로 2인 협동 탐험을 시작했습니다! (방번호 ${get().coopRoomCode ?? ''})`,
                  });
                });
            }
            return;
          }

          if (packet.type === 'PLAYER_STATE') {
            set({
              remotePartner: {
                ...packet.state,
                outfit: resolveCharacterOutfit(packet.state.outfit),
                lastSeenAt: Date.now(),
              },
            });
            return;
          }

          if (packet.type === 'WORLD_SYNC') {
            applyCoopSnapshotToStore(packet.snapshot, get, set);
            if (packet.reason && st.currentView === 'GAME') {
              set({ notificationMessage: `🤝 [협동 동기화] ${packet.reason}` });
            }
            return;
          }

          if (packet.type === 'MONSTER_SYNC') {
            if (st.coopRole === 'GUEST') {
              const m = packet.monster;
              const dist = m
                ? Math.hypot(m.x - st.playerPos.x, m.y - st.playerPos.y)
                : 999;
              set({
                monster: m ? { ...m } : null,
                monsterDistanceMeters: dist,
              });
            }
            return;
          }

          if (packet.type === 'PING') {
            const now = Date.now();
            const activePings = st.coopPings
              .filter((p) => now - p.at < 7500)
              .concat(packet.ping)
              .slice(-6);
            if (!st.isMuted) {
              soundService.playRadarPulse();
            }
            set({
              coopPings: activePings,
              notificationMessage: `📍 [${packet.ping.senderName}] ${packet.ping.label} (${packet.ping.roomName})`,
            });
          }
        },
      });
    };

    ensureBound();
    const code = coopTransport.createRoom(profile, requestedCode);
    const sharedSeed = deriveLayoutSeedFromRoomCode(code);
    lastCoopWorldSigSent = '';
    set({
      coopRole: 'HOST',
      coopRoomCode: code,
      coopLayoutSeed: sharedSeed,
      coopStatus: 'CREATING',
      coopTransportKind: null,
      coopError: null,
      remotePartner: null,
      coopPings: [],
    });
    return code;
  },

  joinCoopRoom: (roomCode, profile) => {
    latestCoopProfile = profile;
    // 콜백 바인딩 보장
    if (!coopCallbacksBound) {
      const tempCode = get().createCoopRoom(profile);
      void tempCode;
      coopTransport.disconnect(false);
    }
    const cleanCode = normalizeRoomCode(roomCode);
    const sharedSeed = cleanCode.length === 6 ? deriveLayoutSeedFromRoomCode(cleanCode) : null;
    lastCoopWorldSigSent = '';
    set({
      coopRole: 'GUEST',
      coopRoomCode: cleanCode || null,
      coopLayoutSeed: sharedSeed,
      coopStatus: 'CONNECTING',
      coopTransportKind: null,
      coopError: null,
      remotePartner: null,
      coopPings: [],
    });
    const ok = coopTransport.joinRoom(cleanCode, profile);
    if (!ok) {
      set({ coopRole: 'NONE', coopLayoutSeed: null });
    }
    return ok;
  },

  leaveCoopRoom: () => {
    const senderName = get().session?.learnerName ?? latestCoopProfile?.name ?? '동료';
    coopTransport.disconnect(true, senderName);
    lastCoopWorldSigSent = '';
    set({
      coopRole: 'NONE',
      coopStatus: 'IDLE',
      coopRoomCode: null,
      coopLayoutSeed: null,
      coopTransportKind: null,
      coopError: null,
      remotePartner: null,
      coopPings: [],
    });
  },

  startCoopGameAsHost: async (profile) => {
    latestCoopProfile = profile;
    const roomCode = get().coopRoomCode;
    const sharedSeed =
      get().coopLayoutSeed ??
      (roomCode ? deriveLayoutSeedFromRoomCode(roomCode) : generateRandomLayoutSeed());
    set({ coopLayoutSeed: sharedSeed });
    await get().initNewGame(
      profile.name,
      profile.gender,
      profile.difficulty,
      profile.outfit,
      sharedSeed
    );
    const snap = buildCoopSnapshotFromState(get());
    lastCoopWorldSigSent = computeCoopWorldSignature(snap);
    coopTransport.send({
      type: 'START_GAME',
      difficulty: profile.difficulty,
      layoutSeed: sharedSeed,
      worldSnapshot: snap,
    });
    set({
      notificationMessage: `🚀 2인 협동 탐험 시작! 두 플레이어 모두 동일한 방 배치로 입장합니다. (방번호 ${roomCode ?? ''})`,
    });
  },

  syncCoopPlayerState: () => {
    const st = get();
    if (st.coopStatus !== 'CONNECTED' || st.currentView !== 'GAME' || !st.session) return;
    const now = Date.now();

    // 1. 플레이어 위치·모션·복장 15Hz 전송
    if (now - lastCoopStateSentAt >= 65) {
      lastCoopStateSentAt = now;
      coopTransport.send({
        type: 'PLAYER_STATE',
        state: {
          name: st.session.learnerName,
          gender: st.session.characterGender,
          outfit: st.session.outfit ?? st.selectedOutfit,
          x: st.playerPos.x,
          y: st.playerPos.y,
          yaw: st.playerYaw,
          facing: st.playerFacing,
          motionState: st.motionState,
          isCrouching: st.isCrouching,
          jumpOffsetZ: st.jumpOffsetZ,
          hidingWardrobeId: st.hidingWardrobeId,
          currentRoomName: st.currentRoomName,
          hp: st.playerHp,
          maxHp: st.maxPlayerHp,
          isDead: st.isPlayerDead,
          isHoldingLantern: st.selectedHotbarIndex === 1,
          lastPickaxeSwingAt: st.lastPickaxeSwingAt,
        },
      });
    }

    // 2. 호스트가 글리치 괴물 상태를 10Hz로 권위 동기화
    if (st.coopRole === 'HOST' && now - lastCoopMonsterSentAt >= 100) {
      lastCoopMonsterSentAt = now;
      coopTransport.send({
        type: 'MONSTER_SYNC',
        monster: st.monster,
      });
    }

    // 3. 월드 상태(채굴·유물·인벤토리·제단·봉화·잠금문·광석결정) 변경 자동 감지 동기화
    if (!applyingRemoteCoopWorld && now - lastCoopWorldCheckAt >= 320) {
      lastCoopWorldCheckAt = now;
      const snap = buildCoopSnapshotFromState(st);
      const sig = computeCoopWorldSignature(snap);
      if (sig !== lastCoopWorldSigSent) {
        lastCoopWorldSigSent = sig;
        coopTransport.send({
          type: 'WORLD_SYNC',
          snapshot: snap,
        });
      }
    }

    // 만료된 핑 정리
    if (st.coopPings.length > 0 && st.coopPings.some((p) => now - p.at >= 7500)) {
      set({ coopPings: st.coopPings.filter((p) => now - p.at < 7500) });
    }
  },

  broadcastCoopWorldSync: (reason) => {
    const st = get();
    if (st.coopStatus !== 'CONNECTED' || applyingRemoteCoopWorld) return;
    const snap = buildCoopSnapshotFromState(st);
    lastCoopWorldSigSent = computeCoopWorldSignature(snap);
    coopTransport.send({
      type: 'WORLD_SYNC',
      snapshot: snap,
      reason,
    });
  },

  sendCoopPing: (label = '여기로 모여주세요!') => {
    const st = get();
    if (st.coopStatus !== 'CONNECTED' || !st.session) {
      set({ notificationMessage: '🤝 2인 협동 모드 연결 시 동료에게 위치 핑을 보낼 수 있습니다.' });
      return;
    }
    const ping: CoopPingData = {
      id: Date.now(),
      senderName: st.session.learnerName,
      label,
      x: st.playerPos.x,
      y: st.playerPos.y,
      roomName: st.currentRoomName,
      at: Date.now(),
    };
    coopTransport.send({ type: 'PING', ping });
    if (!st.isMuted) {
      soundService.playRadarPulse();
    }
    set({
      coopPings: st.coopPings.filter((p) => Date.now() - p.at < 7500).concat(ping).slice(-6),
      notificationMessage: `📍 동료에게 위치 핑을 보냈습니다! (${st.currentRoomName})`,
    });
  },
  };
});

function buildCoopSnapshotFromState(st: GameState): CoopWorldSnapshot {
  const collectedObjectIds: string[] = [];
  const blockHpByObjectId: Record<string, number> = {};
  if (st.roomLayout) {
    for (const obj of st.roomLayout.placedObjects) {
      if (obj.isCollected) collectedObjectIds.push(obj.id);
      if (obj.blockEncased) {
        blockHpByObjectId[obj.id] = obj.blockEncased.hp;
      }
    }
  }
  return {
    layoutSeed: st.roomLayout?.layoutSeed,
    collectedObjectIds,
    blockHpByObjectId,
    litBrazierIds: [...st.litBrazierIds],
    isExitRoomUnlocked: st.isExitRoomUnlocked,
    isSecretRoom26Unlocked: st.isSecretRoom26Unlocked,
    isRecipeDiscovered: Boolean(st.activeRecipe?.isRecipeDiscovered),
    inventory: st.session ? st.session.inventory.map((i) => ({ ...i })) : [],
    altarSlotObjectIds: st.altarSlots.map((slot) => (slot ? slot.objectId : null)),
    oreShards: st.oreShards,
    stageCleared: st.currentView === 'ENDING' || st.currentView === 'STAGE_CLEAR',
  };
}

function computeCoopWorldSignature(snap: CoopWorldSnapshot): string {
  const hpSum = Object.values(snap.blockHpByObjectId).reduce((acc, v) => acc + v, 0);
  return [
    snap.layoutSeed ?? 0,
    snap.collectedObjectIds.length,
    hpSum,
    snap.litBrazierIds.length,
    snap.isExitRoomUnlocked ? 1 : 0,
    snap.isSecretRoom26Unlocked ? 1 : 0,
    snap.isRecipeDiscovered ? 1 : 0,
    snap.inventory.map((i) => i.itemId).sort().join(','),
    snap.altarSlotObjectIds.map((id) => id ?? '_').join(','),
    snap.oreShards,
    snap.stageCleared ? 1 : 0,
  ].join('|');
}

function applyCoopSnapshotToStore(
  snapshot: CoopWorldSnapshot,
  get: () => GameState,
  set: (partial: Partial<GameState>) => void
): void {
  let st = get();
  if (!st.roomLayout || !st.session) return;

  applyingRemoteCoopWorld = true;
  try {
    // 방 시드가 방장과 조금이라도 다르면 즉시 방장 시드로 15개 방 구조를 동일하게 재동기화!
    if (
      st.coopRole === 'GUEST' &&
      snapshot.layoutSeed !== undefined &&
      st.roomLayout.layoutSeed !== (snapshot.layoutSeed >>> 0)
    ) {
      const hostSeed = snapshot.layoutSeed >>> 0;
      set({ coopLayoutSeed: hostSeed });
      st.selectStage(1, hostSeed);
      st = get();
      if (!st.roomLayout || !st.session) return;
    }
    const collectedSet = new Set(snapshot.collectedObjectIds);
    for (const obj of st.roomLayout.placedObjects) {
      if (collectedSet.has(obj.id)) {
        obj.isCollected = true;
      }
      if (obj.blockEncased && snapshot.blockHpByObjectId[obj.id] !== undefined) {
        obj.blockEncased.hp = Math.min(obj.blockEncased.hp, snapshot.blockHpByObjectId[obj.id]);
      }
    }

    const mergedBraziers = Array.from(new Set([...st.litBrazierIds, ...snapshot.litBrazierIds]));
    const updatedSession = cloneSession(st.session);
    const existingItemIds = new Set(updatedSession.inventory.map((i) => i.itemId));
    for (const remoteItem of snapshot.inventory) {
      if (!existingItemIds.has(remoteItem.itemId)) {
        updatedSession.inventory.push({ ...remoteItem });
        existingItemIds.add(remoteItem.itemId);
      }
    }

    const nextAltarSlots = st.altarSlots.map((cur, idx) => {
      const remoteObjId = snapshot.altarSlotObjectIds[idx];
      if (remoteObjId) {
        return getObjectById(remoteObjId) ?? cur;
      }
      return cur;
    });

    const nextRecipe =
      st.activeRecipe && snapshot.isRecipeDiscovered && !st.activeRecipe.isRecipeDiscovered
        ? { ...st.activeRecipe, isRecipeDiscovered: true }
        : st.activeRecipe;

    const patch: Partial<GameState> = {
      session: updatedSession,
      litBrazierIds: mergedBraziers,
      isExitRoomUnlocked: st.isExitRoomUnlocked || snapshot.isExitRoomUnlocked,
      isSecretRoom26Unlocked: st.isSecretRoom26Unlocked || snapshot.isSecretRoom26Unlocked,
      activeRecipe: nextRecipe,
      altarSlots: nextAltarSlots,
      oreShards: Math.max(st.oreShards, snapshot.oreShards),
    };

    if (snapshot.stageCleared && st.currentView === 'GAME') {
      patch.currentView = 'ENDING';
    }

    set(patch);
    lastCoopWorldSigSent = computeCoopWorldSignature(buildCoopSnapshotFromState(get()));
  } finally {
    applyingRemoteCoopWorld = false;
  }
}
