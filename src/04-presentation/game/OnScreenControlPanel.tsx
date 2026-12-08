// 인게임 마인크래프트풍 하단 블록 핫바(Hotbar) & 플로팅 조작창
// 1) 하단 중앙 9슬롯 블록 핫바: [1] 곡괭이(채굴·단조 등급 표시), [2] 등불(시야 확장·강화 등급 표시), [3~9+] 소지품 드래그 슬롯
// 2) 우측 하단 이동식 블록 조작창: 곡괭이 채굴[R] · 조사/줍기[V] · 단조[G] · 레이더[T] · 가상 D-Pad

import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../02-application/stores/useGameStore';
import {
  getBlockDisplayName,
  isPlayerNearAltar,
  isPlayerNearWorkbench,
} from '../../02-application/use-cases/SpawnStageObjectsUseCase';
import { classifyCraftingItemRole } from '../../01-domain/entities/CraftingRecipe';
import { getMaskedHistoricalTitle } from '../../01-domain/entities/HistoricalObject';
import type { InventoryItem } from '../../01-domain/entities/PlayerCharacter';
import { soundService } from '../audio/SoundService';
import {
  clearVirtualPadDirection,
  setVirtualPadDirection,
  setVirtualPadTurn,
} from './movementInput';

function getItemVisualMeta(
  item: InventoryItem,
  role: ReturnType<typeof classifyCraftingItemRole>
): { icon: string; badge: string; borderColor: string; bgColor: string } {
  if (role === 'RECIPE' || item.itemType === 'CRAFTING_RECIPE') {
    return {
      icon: '📜',
      badge: '조합법',
      borderColor: '#D49B35',
      bgColor: 'rgba(212, 155, 53, 0.22)',
    };
  }
  if (role === 'ROD') {
    return {
      icon: '🪵',
      badge: '지지대',
      borderColor: '#B99A5E',
      bgColor: 'rgba(185, 154, 94, 0.18)',
    };
  }
  if (role === 'CORD') {
    return {
      icon: '🪢',
      badge: '결속끈',
      borderColor: '#4E9F6E',
      bgColor: 'rgba(78, 159, 110, 0.18)',
    };
  }
  if (role === 'MAGNET') {
    return {
      icon: '🧲',
      badge: '자석',
      borderColor: '#D49B35',
      bgColor: 'rgba(212, 155, 53, 0.18)',
    };
  }
  if (role === 'INTERMEDIATE_TOOL') {
    return {
      icon: '🛠️',
      badge: '1차도구',
      borderColor: '#4E9F6E',
      bgColor: 'rgba(78, 159, 110, 0.24)',
    };
  }
  if (role === 'FINAL_ITEM') {
    return {
      icon: '🧲',
      badge: '인양기',
      borderColor: '#B99A5E',
      bgColor: 'rgba(185, 154, 94, 0.28)',
    };
  }
  if (item.itemType === 'KEY') {
    return {
      icon: '🗝️',
      badge: '열쇠',
      borderColor: '#ECC94B',
      bgColor: 'rgba(236, 201, 75, 0.28)',
    };
  }
  if (item.itemType === 'PUZZLE_PIECE') {
    return {
      icon: '🧩',
      badge: '퍼즐',
      borderColor: '#B794F4',
      bgColor: 'rgba(183, 148, 244, 0.28)',
    };
  }
  if (item.itemType === 'SECRET_REWARD') {
    return {
      icon: '🏆',
      badge: '26번보상',
      borderColor: '#F6E05E',
      bgColor: 'rgba(128, 90, 213, 0.32)',
    };
  }
  return {
    icon: '🏺',
    badge: '유물',
    borderColor: '#8F7649',
    bgColor: 'rgba(143, 118, 73, 0.18)',
  };
}

interface OnScreenControlPanelProps {
  hideFloatingPad?: boolean;
  isCompactLayout?: boolean;
}

export function OnScreenControlPanel({
  hideFloatingPad = false,
  isCompactLayout = false,
}: OnScreenControlPanelProps = {}) {
  const session = useGameStore((s) => s.session);
  const currentStage = useGameStore((s) => s.currentStage);
  const activeRecipe = useGameStore((s) => s.activeRecipe);
  const activeModal = useGameStore((s) => s.activeModal);
  const nearbyInteractive = useGameStore((s) => s.nearbyInteractive);
  const nearWorkbench = useGameStore((s) => isPlayerNearWorkbench(s.playerPos, s.roomLayout));
  const nearAltar = useGameStore((s) => isPlayerNearAltar(s.playerPos, s.roomLayout));
  const roomLayout = useGameStore((s) => s.roomLayout);
  const isExitRoomUnlocked = useGameStore((s) => s.isExitRoomUnlocked);
  const isMuted = useGameStore((s) => s.isMuted);
  const selectedHotbarIndex = useGameStore((s) => s.selectedHotbarIndex);
  const cameraMode = useGameStore((s) => s.cameraMode);
  const dominantHand = useGameStore((s) => s.dominantHand);
  const isLeftHanded = dominantHand === 'LEFT';
  const isExhausted = useGameStore((s) => s.isExhausted);
  const oreShards = useGameStore((s) => s.oreShards);
  const pickaxeTier = useGameStore((s) => s.pickaxeTier);
  const lanternTier = useGameStore((s) => s.lanternTier);

  const toggleCameraMode = useGameStore((s) => s.toggleCameraMode);
  const triggerJump = useGameStore((s) => s.triggerJump);
  const interact = useGameStore((s) => s.interact);
  const swingPickaxe = useGameStore((s) => s.swingPickaxe);
  const selectHotbarSlot = useGameStore((s) => s.selectHotbarSlot);
  const openModal = useGameStore((s) => s.openModal);
  const openWorkbenchWithItem = useGameStore((s) => s.openWorkbenchWithItem);
  const toggleMapExpanded = useGameStore((s) => s.toggleMapExpanded);
  const unlockExitRoomDoor = useGameStore((s) => s.unlockExitRoomDoor);
  const tryExitGate = useGameStore((s) => s.tryExitGate);
  const setNotification = useGameStore((s) => s.setNotification);
  const upgradePickaxe = useGameStore((s) => s.upgradePickaxe);
  const triggerRelicRadar = useGameStore((s) => s.triggerRelicRadar);

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isSprintMode, setIsSprintMode] = useState(true);

  const [panelOffset, setPanelOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const panelDragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  }>({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  const heldDirRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });

  const [draggingItem, setDraggingItem] = useState<{
    item: InventoryItem;
    x: number;
    y: number;
    hoveredZone: 'WORKBENCH' | 'ALTAR' | 'NARROW_GAP' | 'EXIT_GATE' | null;
  } | null>(null);

  const workbenchDropRef = useRef<HTMLDivElement | null>(null);
  const altarDropRef = useRef<HTMLDivElement | null>(null);
  const specialDropRef = useRef<HTMLDivElement | null>(null);

  // 모달 진입 또는 언마운트 시 가상 D-Pad 입력 상태를 안전하게 초기화 (실제 물리 연산은 GameCanvas 단일 rAF 루프에서 처리)
  useEffect(() => {
    if (activeModal !== 'NONE') {
      heldDirRef.current = { dx: 0, dy: 0 };
      clearVirtualPadDirection();
    }
    return () => {
      heldDirRef.current = { dx: 0, dy: 0 };
      clearVirtualPadDirection();
    };
  }, [activeModal]);

  useEffect(() => {
    const { dx, dy } = heldDirRef.current;
    if (dx !== 0 || dy !== 0) {
      setVirtualPadDirection(dx, dy, isSprintMode);
    }
  }, [isSprintMode]);

  if (!session || !currentStage || !activeRecipe || activeModal !== 'NONE') {
    return null;
  }

  const stageItems = session.inventory.filter(
    (i) => i.stageId === currentStage.stageId || i.itemType === 'HISTORICAL_OBJECT'
  );

  const sortedQuickItems = [...stageItems].sort((a, b) => {
    const score = (it: InventoryItem) => {
      if (it.itemType === 'CRAFTING_RECIPE') return 0;
      if (it.itemType === 'CRAFTING_MATERIAL') return 1;
      if (it.itemType === 'INTERMEDIATE_TOOL') return 2;
      if (it.itemType === 'FINAL_ITEM' || it.itemType === 'CRAFTED_TOOL') return 3;
      if (it.itemType === 'KEY') return 4;
      return 5;
    };
    return score(a) - score(b);
  });

  const isRecipeFound =
    Boolean(activeRecipe.isRecipeDiscovered) ||
    session.inventory.some((i) => i.itemId === `RECIPE_${currentStage.stageId}`);

  const isNearbySealedBlock = Boolean(
    nearbyInteractive &&
      ((nearbyInteractive.blockEncased && nearbyInteractive.blockEncased.hp > 0) ||
        nearbyInteractive.type === 'MINEABLE_RUBBLE')
  );

  const nearbyDisplayName = nearbyInteractive
    ? nearbyInteractive.type === 'HISTORICAL_OBJECT'
      ? nearbyInteractive.blockEncased && nearbyInteractive.blockEncased.hp > 0
        ? getBlockDisplayName(nearbyInteractive.blockEncased.variant)
        : getMaskedHistoricalTitle(
            (nearbyInteractive.data as { category?: string } | undefined)?.category
          )
      : nearbyInteractive.name
    : '';

  const onPanelHeaderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).tagName === 'BUTTON') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    panelDragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: panelOffset.x,
      origY: panelOffset.y,
    };
  };

  const onPanelHeaderPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!panelDragRef.current.active) return;
    const dx = e.clientX - panelDragRef.current.startX;
    const dy = e.clientY - panelDragRef.current.startY;
    setPanelOffset({
      x: panelDragRef.current.origX + dx,
      y: panelDragRef.current.origY + dy,
    });
  };

  const onPanelHeaderPointerUp = () => {
    panelDragRef.current.active = false;
  };

  const bindDirButton = (dx: number, dy: number) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      heldDirRef.current = { dx, dy };
      setVirtualPadDirection(dx, dy, isSprintMode);
    },
    onPointerUp: () => {
      heldDirRef.current = { dx: 0, dy: 0 };
      setVirtualPadDirection(0, 0, isSprintMode);
    },
    onPointerCancel: () => {
      heldDirRef.current = { dx: 0, dy: 0 };
      setVirtualPadDirection(0, 0, isSprintMode);
    },
    onLostPointerCapture: () => {
      heldDirRef.current = { dx: 0, dy: 0 };
      setVirtualPadDirection(0, 0, isSprintMode);
    },
  });

  const bindTurnButton = (turnDir: number) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      setVirtualPadTurn(turnDir);
    },
    onPointerUp: () => {
      setVirtualPadTurn(0);
    },
    onPointerCancel: () => {
      setVirtualPadTurn(0);
    },
    onLostPointerCapture: () => {
      setVirtualPadTurn(0);
    },
  });

  const detectDropZone = (
    clientX: number,
    clientY: number,
    item: InventoryItem
  ): 'WORKBENCH' | 'ALTAR' | 'NARROW_GAP' | 'EXIT_GATE' | null => {
    const hitRect = (el: HTMLDivElement | null) => {
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom;
    };

    if (hitRect(workbenchDropRef.current)) return 'WORKBENCH';
    if (hitRect(altarDropRef.current)) return 'ALTAR';
    if (hitRect(specialDropRef.current)) {
      return item.itemType === 'KEY' ? 'EXIT_GATE' : 'NARROW_GAP';
    }
    return null;
  };

  const handleItemPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    item: InventoryItem,
    slotIdx: number
  ) => {
    e.preventDefault();
    selectHotbarSlot(slotIdx);
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraggingItem({
      item,
      x: e.clientX,
      y: e.clientY,
      hoveredZone: null,
    });
  };

  const handleItemPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingItem) return;
    const zone = detectDropZone(e.clientX, e.clientY, draggingItem.item);
    setDraggingItem({
      ...draggingItem,
      x: e.clientX,
      y: e.clientY,
      hoveredZone: zone,
    });
  };

  const handleItemPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingItem) return;
    const { item } = draggingItem;
    const zone = detectDropZone(e.clientX, e.clientY, item);
    const movedDist = Math.hypot(e.movementX, e.movementY);
    setDraggingItem(null);

    const livePos = useGameStore.getState().playerPos;
    const role = classifyCraftingItemRole(item, activeRecipe);

    if (zone === 'WORKBENCH') {
      if (role === 'RECIPE') {
        openWorkbenchWithItem(null);
      } else {
        openWorkbenchWithItem(item.itemId);
      }
      return;
    }

    if (zone === 'ALTAR') {
      openModal('ALTAR');
      return;
    }

    if (zone === 'NARROW_GAP') {
      if (roomLayout && livePos.distanceTo(roomLayout.narrowGapPos) <= 4.8) {
        openModal('NARROW_GAP');
      } else {
        setNotification(
          '🗝️ 도서관 안쪽 [협소한 틈새] 근처(4.5m 이내)로 이동한 뒤 인양 도구를 드래그해 사용하세요!'
        );
      }
      return;
    }

    if (zone === 'EXIT_GATE') {
      const nearExitDoor = Boolean(roomLayout && livePos.distanceTo(roomLayout.exitDoorPos) <= 5.5);
      const nearExitGate = Boolean(roomLayout && livePos.distanceTo(roomLayout.exitGatePos) <= 5.5);
      if (!isExitRoomUnlocked && nearExitDoor) {
        unlockExitRoomDoor();
      } else if (nearExitGate || nearExitDoor) {
        tryExitGate();
      } else {
        setNotification(
          '🚪 미궁 어딘가의 [⑫ 황실 봉인 출구실] 잠금문 앞으로 이동해 열쇠를 사용하세요!'
        );
      }
      return;
    }

    if (movedDist < 5) {
      if (role === 'RECIPE') {
        openModal('LIBRARY_BOOK');
      } else if (
        role === 'ROD' ||
        role === 'CORD' ||
        role === 'MAGNET' ||
        role === 'INTERMEDIATE_TOOL'
      ) {
        openWorkbenchWithItem(item.itemId);
      } else if (role === 'FINAL_ITEM') {
        if (roomLayout && livePos.distanceTo(roomLayout.narrowGapPos) <= 4.8) {
          openModal('NARROW_GAP');
        } else {
          openWorkbenchWithItem(null);
        }
      } else if (item.itemType === 'KEY') {
        const nearExitDoor = Boolean(roomLayout && livePos.distanceTo(roomLayout.exitDoorPos) <= 5.5);
        const nearExitGate = Boolean(roomLayout && livePos.distanceTo(roomLayout.exitGatePos) <= 5.5);
        if (!isExitRoomUnlocked && nearExitDoor) {
          unlockExitRoomDoor();
        } else if (nearExitGate || nearExitDoor) {
          tryExitGate();
        } else {
          setNotification(
            '🚪 [⑫ 황실 봉인 출구실] 잠금문 앞으로 이동한 뒤 열쇠를 클릭하거나 [V] 키를 누르세요!'
          );
        }
      } else if (item.itemType === 'SECRET_REWARD') {
        useGameStore.getState().kickWalsunBall();
      } else if (item.itemType === 'HISTORICAL_OBJECT') {
        openModal('ALTAR');
      }
    }
  };

  // 최소 7칸(슬롯 3~9)을 맞춰 총 9칸 마인크래프트 핫바 형태 유지 (아이템이 더 많으면 가로 스크롤 확장)
  const itemSlotCount = Math.max(7, sortedQuickItems.length);

  // 선택된 핫바 슬롯 이름 표시 (마인크래프트 핫바 상단 아이템 캡션)
  const pickTierName =
    pickaxeTier === 3 ? '황실 금강석 곡괭이(Lv.3)' : pickaxeTier === 2 ? '청동 비취 곡괭이(Lv.2)' : '강철 곡괭이(Lv.1)';
  const lanternTierName =
    lanternTier === 3 ? '태양화 등불(Lv.3)' : lanternTier === 2 ? '비취 염화 등불(Lv.2)' : '황동 등불(Lv.1)';
  let selectedHotbarLabel = `⛏️ ${pickTierName} — 광맥·원목·비밀벽 채굴 [R / 클릭]`;
  if (selectedHotbarIndex === 1) {
    selectedHotbarLabel = `🏮 ${lanternTierName} — 장착 시 어두운 수장고 시야 반경 증가`;
  } else if (selectedHotbarIndex >= 2) {
    const selItem = sortedQuickItems[selectedHotbarIndex - 2];
    selectedHotbarLabel = selItem
      ? `${selItem.nameKo} — 제작대·제단을 직접 찾아가 배치`
      : '빈 소지품 슬롯 — 가구 조사[V] 또는 블록 채굴[R]로 단서 획득';
  }

  return (
    <>
      {/* 1. 드래그 중일 때 화면 하단 위에 나타나는 블록 드롭 타겟 오버레이 */}
      {draggingItem && (
        <div
          className="vault-panel"
          style={{
            position: 'fixed',
            bottom: '98px',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            gap: '12px',
            zIndex: 45,
            padding: '10px 14px',
          }}
        >
          <div
            ref={workbenchDropRef}
            style={{
              padding: '12px 18px',
              borderRadius: '2px',
              backgroundColor:
                draggingItem.hoveredZone === 'WORKBENCH' && nearWorkbench
                  ? 'rgba(212, 155, 53, 0.28)'
                  : '#202026',
              border: `2px dashed ${
                draggingItem.hoveredZone === 'WORKBENCH' && nearWorkbench ? '#D49B35' : '#64563D'
              }`,
              color: nearWorkbench ? '#F4F0E8' : '#9E988C',
              fontSize: '0.84rem',
              fontWeight: 700,
              fontFamily: 'var(--font-pixel)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <span>⚒️</span>
            <span>
              {nearWorkbench
                ? '여기에 놓아 [제작대 조립판]에 올리기'
                : '제작대 근처로 직접 이동해야 조립 가능'}
            </span>
          </div>

          {draggingItem.item.itemType === 'HISTORICAL_OBJECT' && (
            <div
              ref={altarDropRef}
              style={{
                padding: '12px 18px',
                borderRadius: '2px',
                backgroundColor:
                  draggingItem.hoveredZone === 'ALTAR' && nearAltar
                    ? 'rgba(78, 159, 110, 0.25)'
                    : '#202026',
                border: `2px dashed ${
                  draggingItem.hoveredZone === 'ALTAR' && nearAltar ? '#4E9F6E' : '#64563D'
                }`,
                color: nearAltar ? '#F4F0E8' : '#9E988C',
                fontSize: '0.84rem',
                fontWeight: 700,
                fontFamily: 'var(--font-pixel)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span>🏛️</span>
              <span>
                {nearAltar
                  ? '여기에 놓아 [10슬롯 제단]에 배치하기'
                  : '유물 제단 근처로 직접 이동해야 설치 가능'}
              </span>
            </div>
          )}

          {(draggingItem.item.itemType === 'FINAL_ITEM' ||
            draggingItem.item.itemType === 'CRAFTED_TOOL' ||
            draggingItem.item.itemType === 'KEY') && (
            <div
              ref={specialDropRef}
              style={{
                padding: '12px 18px',
                borderRadius: '2px',
                backgroundColor:
                  draggingItem.hoveredZone === 'NARROW_GAP' ||
                  draggingItem.hoveredZone === 'EXIT_GATE'
                    ? 'rgba(78, 159, 110, 0.25)'
                    : '#202026',
                border: `2px dashed ${
                  draggingItem.hoveredZone === 'NARROW_GAP' ||
                  draggingItem.hoveredZone === 'EXIT_GATE'
                    ? '#4E9F6E'
                    : '#B99A5E'
                }`,
                color: '#F4F0E8',
                fontSize: '0.84rem',
                fontWeight: 700,
                fontFamily: 'var(--font-pixel)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span>{draggingItem.item.itemType === 'KEY' ? '🚪' : '🗝️'}</span>
              <span>
                {draggingItem.item.itemType === 'KEY'
                  ? '정문 자물쇠 해제하기'
                  : '협소한 틈새 열쇠 인양 조작'}
              </span>
            </div>
          )}
        </div>
      )}

      {/* 2. 화면 하단 중앙: 마인크래프트 9슬롯 스타일 블록 핫바(Hotbar) */}
      <div
        style={{
          position: 'fixed',
          bottom:
            hideFloatingPad && isCompactLayout
              ? 'max(178px, calc(170px + env(safe-area-inset-bottom)))'
              : 'max(10px, env(safe-area-inset-bottom))',
          left: hideFloatingPad
            ? '50%'
            : 'clamp(14px, calc(50% - 268px), calc(100vw - 815px))',
          transform: hideFloatingPad ? 'translateX(-50%)' : undefined,
          maxWidth: hideFloatingPad
            ? isCompactLayout
              ? 'calc(100vw - 24px)'
              : 'calc(100vw - 410px)'
            : 'calc(100vw - 292px)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '5px',
          zIndex: 25,
          pointerEvents: 'none',
        }}
      >
        {/* 선택 슬롯 아이템 이름 캡션 */}
        <div
          className="font-pixel"
          style={{
            fontSize: '0.74rem',
            color: '#FFF3C4',
            backgroundColor: 'rgba(10, 10, 15, 0.82)',
            border: '1px solid rgba(200, 168, 107, 0.35)',
            padding: '2px 10px',
            borderRadius: '2px',
            textShadow: '0 2px 0 #000',
            whiteSpace: 'nowrap',
          }}
        >
          {selectedHotbarLabel}
        </div>

        {/* 9칸 베벨 슬롯 컨테이너 */}
        <div
          style={{
            pointerEvents: 'auto',
            backgroundColor: '#22222C',
            border: '3px solid #09090D',
            borderRadius: '2px',
            padding: '4px',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            boxShadow:
              'inset 2px 2px 0 #444456, inset -2px -2px 0 #121218, 0 8px 0 rgba(0, 0, 0, 0.65)',
            overflowX: 'auto',
            maxWidth: '100%',
          }}
        >
          {/* 슬롯 [1]: 수장고 곡괭이 */}
          <button
            type="button"
            className={`mc-slot ${selectedHotbarIndex === 0 ? 'is-selected' : ''}`}
            onClick={() => {
              selectHotbarSlot(0);
              swingPickaxe();
            }}
            style={{
              width: '54px',
              height: '54px',
              flexShrink: 0,
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              background:
                selectedHotbarIndex === 0
                  ? 'rgba(99, 179, 237, 0.2)'
                  : '#181820',
              color: '#F4F0E8',
              padding: '2px',
            }}
            title="[1] 수장고 곡괭이 — 클릭 또는 [R] 키로 봉인 블록 채굴"
          >
            <span
              className="font-cinzel"
              style={{
                position: 'absolute',
                top: '2px',
                left: '4px',
                fontSize: '0.58rem',
                color: '#90CDF4',
              }}
            >
              1
            </span>
            <span style={{ fontSize: '1.25rem', lineHeight: 1 }}>⛏️</span>
            <span
              className="font-pixel"
              style={{
                fontSize: '0.58rem',
                color: pickaxeTier === 3 ? '#F6E05E' : pickaxeTier === 2 ? '#9AE6B4' : '#90CDF4',
                marginTop: '2px',
              }}
            >
              곡괭이Lv.{pickaxeTier}
            </span>
          </button>

          {/* 슬롯 [2]: 황동 등불 */}
          <button
            type="button"
            className={`mc-slot ${selectedHotbarIndex === 1 ? 'is-selected' : ''}`}
            onClick={() => selectHotbarSlot(1)}
            style={{
              width: '54px',
              height: '54px',
              flexShrink: 0,
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              background:
                selectedHotbarIndex === 1
                  ? 'rgba(236, 201, 75, 0.22)'
                  : '#181820',
              color: '#F4F0E8',
              padding: '2px',
            }}
            title="[2] 황동 등불 — 선택 시 어두운 미궁의 등불 조명 반경이 넓어집니다"
          >
            <span
              className="font-cinzel"
              style={{
                position: 'absolute',
                top: '2px',
                left: '4px',
                fontSize: '0.58rem',
                color: '#FAF089',
              }}
            >
              2
            </span>
            <span style={{ fontSize: '1.2rem', lineHeight: 1 }}>🏮</span>
            <span
              className="font-pixel"
              style={{
                fontSize: '0.58rem',
                color: lanternTier === 3 ? '#F6E05E' : lanternTier === 2 ? '#9AE6B4' : '#FAF089',
                marginTop: '2px',
              }}
            >
              등불Lv.{lanternTier}
            </span>
          </button>

          {/* 슬롯 [3 ~ 9+]: 보유 물품 드래그 슬롯 */}
          {Array.from({ length: itemSlotCount }).map((_, idx) => {
            const slotNumber = idx + 3;
            const hotbarIdx = idx + 2;
            const item = sortedQuickItems[idx];

            if (!item) {
              return (
                <div
                  key={`empty_slot_${slotNumber}`}
                  onClick={() => selectHotbarSlot(hotbarIdx)}
                  className={`mc-slot ${selectedHotbarIndex === hotbarIdx ? 'is-selected' : ''}`}
                  style={{
                    width: '54px',
                    height: '54px',
                    flexShrink: 0,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {slotNumber <= 9 && (
                    <span
                      className="font-cinzel"
                      style={{
                        position: 'absolute',
                        top: '2px',
                        left: '4px',
                        fontSize: '0.58rem',
                        color: '#5E5B54',
                      }}
                    >
                      {slotNumber}
                    </span>
                  )}
                </div>
              );
            }

            const role = classifyCraftingItemRole(item, activeRecipe);
            const meta = getItemVisualMeta(item, role);
            const isBeingDragged = draggingItem?.item.itemId === item.itemId;

            return (
              <div
                key={item.itemId}
                onPointerDown={(e) => handleItemPointerDown(e, item, hotbarIdx)}
                onPointerMove={handleItemPointerMove}
                onPointerUp={handleItemPointerUp}
                onPointerCancel={() => setDraggingItem(null)}
                className={`mc-slot ${selectedHotbarIndex === hotbarIdx ? 'is-selected' : ''}`}
                style={{
                  width: '66px',
                  height: '54px',
                  padding: '3px 4px',
                  backgroundColor: meta.bgColor,
                  borderColor:
                    selectedHotbarIndex === hotbarIdx ? '#FFF3C4' : meta.borderColor,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: isBeingDragged ? 'grabbing' : 'grab',
                  opacity: isBeingDragged ? 0.45 : 1,
                  flexShrink: 0,
                  touchAction: 'none',
                }}
                title={`${item.nameKo} — 제작대나 복원 제단 앞으로 직접 이동해 배치하세요`}
              >
                {slotNumber <= 9 && (
                  <span
                    className="font-cinzel"
                    style={{
                      position: 'absolute',
                      top: '2px',
                      left: '4px',
                      fontSize: '0.56rem',
                      color: '#E8C582',
                    }}
                  >
                    {slotNumber}
                  </span>
                )}
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.nameKo}
                    style={{
                      width: '24px',
                      height: '24px',
                      objectFit: 'contain',
                      borderRadius: '50%',
                      backgroundColor: '#FFFFFF',
                      padding: '1px',
                      border: '1px solid #F6E05E',
                    }}
                  />
                ) : (
                  <span style={{ fontSize: '1.1rem', lineHeight: 1 }}>{meta.icon}</span>
                )}
                <span
                  className="font-pixel"
                  style={{
                    fontSize: '0.62rem',
                    color: '#F7F3EA',
                    marginTop: '3px',
                    maxWidth: '58px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {item.nameKo}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 드래그 중인 플로팅 블록 아이템 고스트 */}
      {draggingItem && (
        <div
          className="mc-slot is-selected"
          style={{
            position: 'fixed',
            left: draggingItem.x,
            top: draggingItem.y,
            transform: 'translate(-50%, -50%) scale(1.06)',
            padding: '8px 14px',
            backgroundColor: '#202028',
            color: '#F4F0E8',
            fontSize: '0.85rem',
            fontFamily: 'var(--font-pixel)',
            fontWeight: 700,
            pointerEvents: 'none',
            zIndex: 120,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <span>
            {
              getItemVisualMeta(
                draggingItem.item,
                classifyCraftingItemRole(draggingItem.item, activeRecipe)
              ).icon
            }
          </span>
          <span>{draggingItem.item.nameKo}</span>
        </div>
      )}

      {/* 3. 플로팅 블록 조작창 (오른손잡이=우측 하단 / 왼손잡이=좌측 하단 — 모바일 조이스틱 활성 시 숨김) */}
      {!hideFloatingPad && (
      <div
        className="vault-panel"
        style={{
          position: 'fixed',
          ...(isLeftHanded
            ? { left: `${16 + panelOffset.x}px` }
            : { right: `${16 - panelOffset.x}px` }),
          bottom: `${12 - panelOffset.y}px`,
          width: isCollapsed ? '156px' : '252px',
          zIndex: 30,
          overflow: 'hidden',
          userSelect: 'none',
        }}
      >
        {/* 조작창 드래그 헤더 */}
        <div
          onPointerDown={onPanelHeaderPointerDown}
          onPointerMove={onPanelHeaderPointerMove}
          onPointerUp={onPanelHeaderPointerUp}
          onPointerCancel={onPanelHeaderPointerUp}
          style={{
            padding: '8px 12px',
            backgroundColor: '#252532',
            borderBottom: isCollapsed ? 'none' : '2px solid #09090D',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            cursor: 'grab',
            touchAction: 'none',
          }}
          title="잡고 드래그하여 조작창 위치를 화면 어디로든 옮길 수 있습니다"
        >
          <span className="font-pixel" style={{ fontSize: '0.78rem', color: '#FAF089' }}>
            ⠿ 화면 조작창
          </span>
          <button
            type="button"
            className="btn-obsidian"
            onClick={() => setIsCollapsed((prev) => !prev)}
            style={{
              fontSize: '0.68rem',
              padding: '2px 7px',
            }}
          >
            {isCollapsed ? '펼치기 ▲' : '접기 ▼'}
          </button>
        </div>

        {!isCollapsed && (
          <div style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {/* 시점 전환 [F] & 점프 [Space] 바 */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
              <button
                type="button"
                className="btn-obsidian"
                onClick={toggleCameraMode}
                style={{
                  minHeight: '34px',
                  padding: '4px 6px',
                  fontSize: '0.73rem',
                  color: cameraMode === 'FIRST_PERSON' ? '#9AE6B4' : '#FAF089',
                  borderColor:
                    cameraMode === 'FIRST_PERSON' ? 'rgba(127, 216, 162, 0.48)' : undefined,
                }}
              >
                {cameraMode === 'FIRST_PERSON' ? '👁️ 1인칭 [F]' : '🗺️ 2.5D [F]'}
              </button>

              <button
                type="button"
                className="btn-obsidian"
                onClick={triggerJump}
                disabled={isExhausted}
                style={{
                  minHeight: '34px',
                  padding: '4px 6px',
                  fontSize: '0.73rem',
                  opacity: isExhausted ? 0.45 : 1,
                }}
              >
                🦘 점프 [Space]
              </button>
            </div>

            {/* 곡괭이 채굴 버튼 [R] */}
            <button
              type="button"
              className={isNearbySealedBlock ? 'btn-imperial' : 'btn-obsidian'}
              onClick={() => swingPickaxe()}
              style={{
                minHeight: '40px',
                padding: '7px 10px',
                fontSize: '0.8rem',
                width: '100%',
                borderColor: isNearbySealedBlock ? '#63B3ED' : undefined,
              }}
            >
              {isNearbySealedBlock
                ? `⛏️ 블록 채굴: ${nearbyDisplayName.slice(0, 9)} [R]`
                : '⛏️ 곡괭이 휘두르기·채굴 [R]'}
            </button>

            {/* 조사·줍기 버튼 [V] */}
            <button
              type="button"
              className={nearbyInteractive && !isNearbySealedBlock ? 'btn-imperial' : 'btn-obsidian'}
              onClick={() => {
                if (isNearbySealedBlock) {
                  swingPickaxe();
                  return;
                }
                if (nearbyInteractive?.type === 'CRAFTING_MATERIAL' && !isMuted) {
                  soundService.playItemPickup();
                }
                interact();
              }}
              disabled={!nearbyInteractive}
              style={{
                minHeight: '40px',
                padding: '7px 10px',
                fontSize: '0.8rem',
                width: '100%',
                opacity: nearbyInteractive ? 1 : 0.45,
              }}
            >
              {nearbyInteractive
                ? `✋ 조사·줍기: ${nearbyDisplayName.slice(0, 9)} [V]`
                : '✋ 근처 조사 대상 없음 [V]'}
            </button>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
              <button
                type="button"
                className={nearWorkbench ? 'btn-imperial' : 'btn-obsidian'}
                onClick={() => openWorkbenchWithItem(null)}
                style={{
                  minHeight: '40px',
                  padding: '5px 6px',
                  color: nearWorkbench ? undefined : '#9E988C',
                  fontSize: '0.72rem',
                  opacity: nearWorkbench ? 1 : 0.72,
                }}
                title={
                  nearWorkbench
                    ? '제작대 근처입니다 — 도구 조립창 열기'
                    : '미궁에서 제작대를 직접 찾아 가까이 가야 열 수 있습니다'
                }
              >
                {nearWorkbench ? '⚒️ 제작대 [V]' : '⚒️ 제작대(방문)'}
              </button>

              <button
                type="button"
                className="btn-obsidian"
                onClick={() => openModal('LIBRARY_BOOK')}
                style={{
                  minHeight: '40px',
                  padding: '5px 6px',
                  color: isRecipeFound ? '#9AE6B4' : '#A39E93',
                  fontSize: '0.72rem',
                }}
              >
                {isRecipeFound ? '📜 조합법 [✓]' : '📜 조합법 [?]'}
              </button>
            </div>

            {/* 곡괭이 단조 강화 [G] & 유물 공명 레이더 [T] 퀵 버튼 */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
              <button
                type="button"
                className="btn-obsidian"
                onClick={upgradePickaxe}
                style={{
                  minHeight: '34px',
                  padding: '4px 6px',
                  fontSize: '0.7rem',
                  color: pickaxeTier === 3 ? '#F6E05E' : '#9AE6B4',
                }}
                title={`광석 결정(보유 ${oreShards}💎)으로 곡괭이 단조 강화 [G]`}
              >
                {pickaxeTier === 3 ? '⛏️ 금강석 MAX' : `⛏️ 단조 Lv.${pickaxeTier} [G]`}
              </button>

              <button
                type="button"
                className="btn-obsidian"
                onClick={triggerRelicRadar}
                style={{
                  minHeight: '34px',
                  padding: '4px 6px',
                  fontSize: '0.7rem',
                  color: '#76E4F7',
                }}
                title="결정 5개를 소모해 20초간 유물·광맥 공명 레이더 가동 [T]"
              >
                🧭 레이더 [T]
              </button>
            </div>

            {/* 1인칭 시점 전용 좌·우 시야 회전 버튼 */}
            {cameraMode === 'FIRST_PERSON' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                <button
                  type="button"
                  className="btn-obsidian"
                  {...bindTurnButton(-1)}
                  style={{ minHeight: '32px', padding: '4px 6px', fontSize: '0.72rem' }}
                >
                  ↶ 시야 좌회전
                </button>
                <button
                  type="button"
                  className="btn-obsidian"
                  {...bindTurnButton(1)}
                  style={{ minHeight: '32px', padding: '4px 6px', fontSize: '0.72rem' }}
                >
                  시야 우회전 ↷
                </button>
              </div>
            )}

            {/* 중앙 가상 블록 D-Pad 방향 이동기 */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '44px 44px 44px',
                gridTemplateRows: '44px 44px 44px',
                gap: '5px',
                justifyContent: 'center',
                padding: '2px 0',
              }}
            >
              <button
                type="button"
                onClick={() => swingPickaxe()}
                style={{
                  ...dpadBtnStyle,
                  fontSize: '0.85rem',
                  color: '#90CDF4',
                }}
                title="곡괭이 채굴 [R]"
              >
                ⛏️
              </button>
              <button
                type="button"
                aria-label="위로 이동"
                {...bindDirButton(0, -1)}
                style={dpadBtnStyle}
              >
                ▲
              </button>
              <button
                type="button"
                onClick={() => setIsSprintMode((p) => !p)}
                style={{
                  ...dpadBtnStyle,
                  fontSize: '0.66rem',
                  backgroundColor: isExhausted ? '#4A1D1F' : isSprintMode ? '#22543D' : '#242430',
                  color: isExhausted ? '#FEB2B2' : isSprintMode ? '#9AE6B4' : '#A39E93',
                }}
                title="달리기 속도 전환 (스태미나 연동)"
              >
                {isExhausted ? '탈진' : isSprintMode ? '⚡쾌속' : '보행'}
              </button>

              <button
                type="button"
                aria-label="왼쪽으로 이동"
                {...bindDirButton(-1, 0)}
                style={dpadBtnStyle}
              >
                ◀
              </button>
              <button
                type="button"
                aria-label="상호작용"
                onClick={() => {
                  if (isNearbySealedBlock) {
                    swingPickaxe();
                    return;
                  }
                  if (nearbyInteractive?.type === 'CRAFTING_MATERIAL' && !isMuted) {
                    soundService.playItemPickup();
                  }
                  interact();
                }}
                style={{
                  ...dpadBtnStyle,
                  backgroundColor: '#2D2A22',
                  color: '#FAF089',
                  fontSize: '0.78rem',
                }}
              >
                V
              </button>
              <button
                type="button"
                aria-label="오른쪽으로 이동"
                {...bindDirButton(1, 0)}
                style={dpadBtnStyle}
              >
                ▶
              </button>

              <button
                type="button"
                onClick={toggleMapExpanded}
                style={{
                  ...dpadBtnStyle,
                  fontSize: '0.66rem',
                  color: '#FAF089',
                }}
                title="평면도 확대/축소 [M]"
              >
                🗺️지도
              </button>
              <button
                type="button"
                aria-label="아래로 이동"
                {...bindDirButton(0, 1)}
                style={dpadBtnStyle}
              >
                ▼
              </button>
              <button
                type="button"
                onClick={() => openModal('ALTAR')}
                style={{
                  ...dpadBtnStyle,
                  fontSize: '0.66rem',
                  color: nearAltar ? '#FAF089' : '#8A8478',
                  borderColor: nearAltar ? '#ECC94B' : '#09090D',
                }}
                title={
                  nearAltar
                    ? '유물 복원 제단 열기 [V]'
                    : '미궁에서 유물 설치 제단을 직접 찾아 가까이 가야 열 수 있습니다'
                }
              >
                🏛️제단
              </button>
            </div>
          </div>
        )}
      </div>
      )}
    </>
  );
}

const dpadBtnStyle: React.CSSProperties = {
  width: '44px',
  height: '44px',
  borderRadius: '2px',
  backgroundColor: '#32323E',
  border: '2px solid #09090D',
  boxShadow: 'inset 2px 2px 0 #525264, inset -2px -2px 0 #1B1B24',
  color: '#F4F0E8',
  fontFamily: 'var(--font-pixel)',
  fontSize: '0.92rem',
  fontWeight: 700,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  touchAction: 'none',
};
