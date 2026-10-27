// Zustand 게임 상태 관리 머신 (HFSM: 로비, 인게임, 모달, 도감, 엔딩)

import { create } from 'zustand';
import type { PlayerCharacter, CharacterGender, GameDifficulty } from '../../01-domain/entities/PlayerCharacter';
import { createNewSession } from '../../01-domain/entities/PlayerCharacter';
import type { Stage } from '../../01-domain/entities/Stage';
import type { HistoricalObject } from '../../01-domain/entities/HistoricalObject';
import type { Quiz } from '../../01-domain/entities/Quiz';
import type { CraftingRecipe, CraftingMaterial } from '../../01-domain/entities/CraftingRecipe';
import { Coordinate2D } from '../../01-domain/value-objects/Coordinate2D';

import { STAGES_SEED } from '../../03-infrastructure/storage/seed-stages';
import {
  ALL_STAGE_OBJECTS,
  ALL_STAGE_CRAFTING,
  getObjectById,
  getQuizByObjectId,
} from '../../03-infrastructure/storage/seed-objects';
import { LocalProgressRepository } from '../../03-infrastructure/database/LocalProgressRepository';

import { spawnStageObjectsUseCase, type RoomLayout, type PlacedRoomObject } from '../use-cases/SpawnStageObjectsUseCase';
import { solveQuizUseCase, type SolveQuizResult } from '../use-cases/SolveQuizUseCase';
import { craftKeyToolUseCase, type CraftResult } from '../use-cases/CraftKeyToolUseCase';
import { verifyAltarSlotsUseCase, type AltarVerificationResult } from '../use-cases/VerifyAltarSlotsUseCase';

const progressRepo = new LocalProgressRepository();

export type AppView = 'LOBBY' | 'GAME' | 'ENCYCLOPEDIA' | 'STAGE_CLEAR' | 'ENDING';
export type ModalType = 'NONE' | 'QUIZ' | 'WORKBENCH' | 'ALTAR' | 'INVENTORY' | 'HELP' | 'RESET_ALERT';

export interface GameState {
  // 뷰 및 모달
  currentView: AppView;
  activeModal: ModalType;
  notificationMessage: string | null;

  // 세션 & 플레이어
  session: PlayerCharacter | null;

  // 스테이지 및 공간
  currentStage: Stage | null;
  roomLayout: RoomLayout | null;
  playerPos: Coordinate2D;
  playerFacing: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
  nearbyInteractive: PlacedRoomObject | null;

  // 상호작용 서브 시스템
  activeQuiz: Quiz | null;
  activeQuizObject: HistoricalObject | null;
  lastQuizResult: SolveQuizResult | null;

  activeRecipe: CraftingRecipe | null;
  lastCraftResult: CraftResult | null;

  altarSlots: (HistoricalObject | null)[]; // 10칸
  lastAltarResult: AltarVerificationResult | null;

  // 오디오
  isMuted: boolean;

  // 액션
  initNewGame: (learnerName: string, gender: CharacterGender, difficulty: GameDifficulty) => Promise<void>;
  loadSavedGame: () => Promise<boolean>;
  selectStage: (stageNumber: number) => void;
  setAppView: (view: AppView) => void;
  openModal: (modal: ModalType) => void;
  closeModal: () => void;

  // 캐릭터 이동 & 상호작용
  movePlayer: (dx: number, dy: number) => void;
  interact: () => void;

  // 퀴즈
  submitQuizAnswer: (selectedOption: 'A' | 'B' | 'C' | 'D' | null, timeTaken: number) => void;

  // 조합 & 열쇠
  craftTool: () => void;
  retrieveKey: () => void;

  // 제단
  placeInAltar: (slotIndex: number, objectId: string) => void;
  removeFromAltar: (slotIndex: number) => void;
  verifyAltar: () => void;

  // 스테이지 진행
  tryExitGate: () => void;
  nextStage: () => void;
  toggleMute: () => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  currentView: 'LOBBY',
  activeModal: 'NONE',
  notificationMessage: null,

  session: null,

  currentStage: null,
  roomLayout: null,
  playerPos: new Coordinate2D(12, 15),
  playerFacing: 'UP',
  nearbyInteractive: null,

  activeQuiz: null,
  activeQuizObject: null,
  lastQuizResult: null,

  activeRecipe: null,
  lastCraftResult: null,

  altarSlots: Array(10).fill(null),
  lastAltarResult: null,

  isMuted: false,

  initNewGame: async (learnerName, gender, difficulty) => {
    const session = createNewSession(learnerName, gender, difficulty);
    await progressRepo.saveSession(session);

    set({ session });
    get().selectStage(1);
  },

  loadSavedGame: async () => {
    const session = await progressRepo.getLatestSession();
    if (!session) return false;

    set({ session });
    get().selectStage(session.currentStageNumber);
    return true;
  },

  selectStage: (stageNumber) => {
    const stageId = `STAGE_${String(stageNumber).padStart(2, '0')}`;
    const stage = STAGES_SEED.find((s) => s.stageId === stageId) || STAGES_SEED[0];
    const objects = ALL_STAGE_OBJECTS[stageId] || [];
    const recipe = ALL_STAGE_CRAFTING[stageId];

    if (!recipe) return;

    // 맵 공간 레이아웃 생성
    const layout = spawnStageObjectsUseCase.execute({
      stageId,
      mapWidthMeters: stage.mapWidthMeters,
      mapHeightMeters: stage.mapHeightMeters,
      objects,
      materials: recipe.materials,
      minDistanceMeters: stage.keyMinDistanceMeters,
    });

    // 세션 스테이지 번호 동기화
    const session = get().session;
    if (session) {
      session.currentStageNumber = stageNumber;
      progressRepo.saveSession(session);
    }

    set({
      currentStage: stage,
      roomLayout: layout,
      playerPos: layout.playerSpawn,
      playerFacing: 'UP',
      nearbyInteractive: null,
      activeRecipe: JSON.parse(JSON.stringify(recipe)),
      altarSlots: Array(10).fill(null),
      lastAltarResult: null,
      lastQuizResult: null,
      currentView: 'GAME',
      activeModal: 'NONE',
      notificationMessage: `[Stage ${stageNumber}: ${stage.stageTitle}]에 입장했습니다.`,
    });
  },

  setAppView: (view) => set({ currentView: view }),
  openModal: (modal) => set({ activeModal: modal }),
  closeModal: () => set({ activeModal: 'NONE' }),

  movePlayer: (dx, dy) => {
    const { playerPos, roomLayout, activeModal, currentView } = get();
    if (activeModal !== 'NONE' || currentView !== 'GAME' || !roomLayout) return;

    const speed = 0.45; // 1프레임/입력당 미터
    let newX = playerPos.x + dx * speed;
    let newY = playerPos.y + dy * speed;

    // 벽 충돌 경계 체크 (벽 두께 0.8m)
    const margin = 0.9;
    newX = Math.max(margin, Math.min(roomLayout.mapWidthMeters - margin, newX));
    newY = Math.max(margin, Math.min(roomLayout.mapHeightMeters - margin, newY));

    // 방향 결정
    let facing = get().playerFacing;
    if (Math.abs(dx) > Math.abs(dy)) {
      facing = dx > 0 ? 'RIGHT' : 'LEFT';
    } else if (Math.abs(dy) > 0) {
      facing = dy > 0 ? 'DOWN' : 'UP';
    }

    const newPos = new Coordinate2D(Number(newX.toFixed(2)), Number(newY.toFixed(2)));

    // 가장 가까운 인터랙티브 오브젝트 탐색
    let nearest: PlacedRoomObject | null = null;
    let minDist = 999;

    for (const obj of roomLayout.placedObjects) {
      if (obj.isCollected) continue;
      const d = newPos.distanceTo(obj.position);
      if (d <= obj.interactionDistanceMeters && d < minDist) {
        minDist = d;
        nearest = obj;
      }
    }

    set({
      playerPos: newPos,
      playerFacing: facing,
      nearbyInteractive: nearest,
    });
  },

  interact: () => {
    const { nearbyInteractive, session, currentStage, activeRecipe } = get();
    if (!nearbyInteractive || !session || !currentStage) return;

    switch (nearbyInteractive.type) {
      case 'HISTORICAL_OBJECT': {
        const obj = nearbyInteractive.data as HistoricalObject;
        const quiz = getQuizByObjectId(obj.objectId);
        if (quiz) {
          set({
            activeQuiz: quiz,
            activeQuizObject: obj,
            lastQuizResult: null,
            activeModal: 'QUIZ',
          });
        }
        break;
      }
      case 'CRAFTING_MATERIAL': {
        const mat = nearbyInteractive.data as CraftingMaterial;
        mat.collected = true;
        nearbyInteractive.isCollected = true;

        session.inventory.push({
          itemId: mat.materialId,
          itemType: 'CRAFTING_MATERIAL',
          nameKo: mat.name,
          stageId: currentStage.stageId,
        });

        progressRepo.saveSession(session);
        set({
          notificationMessage: `조합 재료 [${mat.name}]을(를) 획득했습니다!`,
          nearbyInteractive: null,
        });
        break;
      }
      case 'WORKBENCH': {
        set({ activeModal: 'WORKBENCH', lastCraftResult: null });
        break;
      }
      case 'NARROW_GAP': {
        if (!activeRecipe) return;
        const res = craftKeyToolUseCase.retrieveKey({ recipe: activeRecipe, player: session });
        if (res.success) {
          progressRepo.saveSession(session);
          set({
            notificationMessage: res.message,
            activeRecipe: { ...activeRecipe },
          });
        } else {
          set({ notificationMessage: res.message });
        }
        break;
      }
      case 'ALTAR': {
        set({ activeModal: 'ALTAR', lastAltarResult: null });
        break;
      }
      case 'EXIT_GATE': {
        get().tryExitGate();
        break;
      }
    }
  },

  submitQuizAnswer: (selectedOption, timeTaken) => {
    const { activeQuiz, activeQuizObject, session, roomLayout } = get();
    if (!activeQuiz || !activeQuizObject || !session) return;

    const result = solveQuizUseCase.execute({
      quiz: activeQuiz,
      targetObject: activeQuizObject,
      selectedAnswer: selectedOption,
      timeTakenSeconds: timeTaken,
      player: session,
    });

    if (result.isCorrect && roomLayout) {
      // 맵 상에서 수집 처리
      const placed = roomLayout.placedObjects.find((p) => p.id === activeQuizObject.objectId);
      if (placed) placed.isCollected = true;
      progressRepo.saveSession(session);
    }

    set({
      lastQuizResult: result,
      notificationMessage: result.isCorrect
        ? `정답입니다! [${activeQuizObject.nameKo}]을(를) 획득했습니다.`
        : '오답입니다. 해설을 읽고 다시 도전해 보세요.',
    });
  },

  craftTool: () => {
    const { activeRecipe, session } = get();
    if (!activeRecipe || !session) return;

    const res = craftKeyToolUseCase.execute({ recipe: activeRecipe, player: session });
    if (res.success) {
      progressRepo.saveSession(session);
      set({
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
        activeRecipe: { ...activeRecipe },
        notificationMessage: res.message,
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

    // 이미 다른 슬롯에 배치되어 있다면 이전 슬롯 해제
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
    const { currentStage, altarSlots, session } = get();
    if (!currentStage || !session) return;

    const res = verifyAltarSlotsUseCase.execute({
      stageId: currentStage.stageId,
      stageNumber: currentStage.stageNumber,
      slots: altarSlots,
      player: session,
    });

    progressRepo.saveSession(session);

    if (res.isGameOverReset) {
      // 챌린지 모드 Stage 1 전체 리셋
      set({
        lastAltarResult: res,
        activeModal: 'RESET_ALERT',
        notificationMessage: res.message,
      });
    } else if (res.isStageCleared) {
      set({
        lastAltarResult: res,
        currentView: currentStage.stageNumber === 10 ? 'ENDING' : 'STAGE_CLEAR',
        activeModal: 'NONE',
        notificationMessage: res.message,
      });
    } else {
      // 일반 모드 제단 리셋
      set({
        lastAltarResult: res,
        altarSlots: Array(10).fill(null),
        notificationMessage: res.message,
      });
    }
  },

  tryExitGate: () => {
    const { currentStage, session, lastAltarResult } = get();
    if (!currentStage || !session) return;

    const hasKey = session.inventory.some((i) => i.itemType === 'KEY' && i.stageId === currentStage.stageId);
    const altarCleared = lastAltarResult?.isFullyCorrect ?? false;

    if (!hasKey) {
      set({ notificationMessage: '탈출문이 굳게 잠겨 있습니다! 협소한 틈새에서 [탈출 열쇠]를 획득해야 합니다.' });
      return;
    }

    if (!altarCleared) {
      set({ notificationMessage: '탈출 열쇠는 있으나, 10슬롯 시대 복원 제단이 아직 완성되지 않았습니다!' });
      return;
    }

    // 클리어 완료
    if (session.unlockedStageMax <= currentStage.stageNumber) {
      session.unlockedStageMax = Math.min(10, currentStage.stageNumber + 1);
      progressRepo.saveSession(session);
    }

    set({
      currentView: currentStage.stageNumber === 10 ? 'ENDING' : 'STAGE_CLEAR',
      activeModal: 'NONE',
      notificationMessage: `[Stage ${currentStage.stageNumber}] 완벽 탈출 성공!`,
    });
  },

  nextStage: () => {
    const { currentStage } = get();
    if (!currentStage) return;
    const nextNum = currentStage.stageNumber + 1;
    if (nextNum <= 10) {
      get().selectStage(nextNum);
    } else {
      set({ currentView: 'ENDING' });
    }
  },

  toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),
}));
