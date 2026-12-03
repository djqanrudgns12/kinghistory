// 인터랙티브 드래그 물건 제작 조작창 (WorkbenchModal)
// 1. 맵/도서관에서 찾은 [조합법 도면]을 확인하여 정확한 위치 배치를 해금
// 2. 플레이어가 소지품의 재료·도구를 화면(작업판) 위에서 자유롭게 드래그하며 조합법 위치(① 좌측 자리, ② 우측 자리)로 이동
// 3. 조합법대로 배치되면 하단 [공작 조립 조작창]이 활성화되어 드래그 슬라이더/조립 버튼으로 결속·완성

import { useRef, useState } from 'react';
import { useGameStore } from '../../02-application/stores/useGameStore';
import {
  classifyCraftingItemRole,
  getIntermediateToolName,
  getRecipeScrollName,
} from '../../01-domain/entities/CraftingRecipe';
import type { InventoryItem } from '../../01-domain/entities/PlayerCharacter';
import { soundService } from '../audio/SoundService';

interface FreeBoardPos {
  xPct: number;
  yPct: number;
}

export function WorkbenchModal() {
  const activeRecipe = useGameStore((s) => s.activeRecipe);
  const session = useGameStore((s) => s.session);
  const lastCraftResult = useGameStore((s) => s.lastCraftResult);
  const workbenchPreloadItemId = useGameStore((s) => s.workbenchPreloadItemId);
  const playerPos = useGameStore((s) => s.playerPos);
  const roomLayout = useGameStore((s) => s.roomLayout);
  const craftWithSlots = useGameStore((s) => s.craftWithSlots);
  const closeModal = useGameStore((s) => s.closeModal);
  const openModal = useGameStore((s) => s.openModal);
  const isMuted = useGameStore((s) => s.isMuted);

  // 조합법 목표 슬롯 2곳 (좌측 Zone A, 우측 Zone B) — 프리로드 아이템이 있으면 초기 배치
  const [zoneAItemId, setZoneAItemId] = useState<string | null>(() => {
    if (!workbenchPreloadItemId || !activeRecipe || !session) return null;
    const item = session.inventory.find((i) => i.itemId === workbenchPreloadItemId);
    if (!item) return null;
    const role = classifyCraftingItemRole(item, activeRecipe);
    return role === 'ROD' || role === 'INTERMEDIATE_TOOL' ? item.itemId : null;
  });
  const [zoneBItemId, setZoneBItemId] = useState<string | null>(() => {
    if (!workbenchPreloadItemId || !activeRecipe || !session) return null;
    const item = session.inventory.find((i) => i.itemId === workbenchPreloadItemId);
    if (!item) return null;
    const role = classifyCraftingItemRole(item, activeRecipe);
    return role === 'CORD' || role === 'MAGNET' ? item.itemId : null;
  });

  // 작업판 위 자유 배치 좌표 (슬롯 바깥 작업판 위에 내려놓은 재료)
  const [freeBoardItems, setFreeBoardItems] = useState<Record<string, FreeBoardPos>>(() => {
    if (!workbenchPreloadItemId || !activeRecipe || !session) return {};
    const item = session.inventory.find((i) => i.itemId === workbenchPreloadItemId);
    if (!item) return {};
    const role = classifyCraftingItemRole(item, activeRecipe);
    if (role !== 'ROD' && role !== 'INTERMEDIATE_TOOL' && role !== 'CORD' && role !== 'MAGNET') {
      return { [item.itemId]: { xPct: 50, yPct: 52 } };
    }
    return {};
  });

  // 현재 마우스/터치로 드래그 중인 아이템 상태
  const [dragging, setDragging] = useState<{
    itemId: string;
    clientX: number;
    clientY: number;
    hoveredZone: 'A' | 'B' | 'BOARD' | 'TRAY';
  } | null>(null);

  // 공작 조립 조작창 슬라이더 진행도 (0 ~ 100)
  const [bindProgress, setBindProgress] = useState(0);
  const [isBindingDrag, setIsBindingDrag] = useState(false);

  // 모달 창 자체 위치 이동 지원
  const [windowOffset, setWindowOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const winDragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  }>({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  const boardRef = useRef<HTMLDivElement | null>(null);
  const zoneARef = useRef<HTMLDivElement | null>(null);
  const zoneBRef = useRef<HTMLDivElement | null>(null);
  const sliderTrackRef = useRef<HTMLDivElement | null>(null);

  if (!activeRecipe || !session) return null;

  const intermediateToolId = `INTERMEDIATE_TOOL_${activeRecipe.stageId}`;
  const finalItemId = `CRAFTED_TOOL_${activeRecipe.stageId}`;
  const keyItemId = `KEY_${activeRecipe.stageId}`;
  const recipeItemId = `RECIPE_${activeRecipe.stageId}`;

  const isRecipeDiscovered =
    Boolean(activeRecipe.isRecipeDiscovered) ||
    session.inventory.some(
      (i) => i.itemId === recipeItemId || i.itemType === 'CRAFTING_RECIPE'
    );

  const hasIntermediateTool = session.inventory.some(
    (i) =>
      i.itemId === intermediateToolId ||
      (i.itemType === 'INTERMEDIATE_TOOL' && i.stageId === activeRecipe.stageId)
  );
  const hasFinalItem = session.inventory.some(
    (i) =>
      i.itemId === finalItemId ||
      ((i.itemType === 'FINAL_ITEM' || i.itemType === 'CRAFTED_TOOL') &&
        i.stageId === activeRecipe.stageId)
  );
  const hasKey = session.inventory.some((i) => i.itemId === keyItemId);

  const toolName = getIntermediateToolName(activeRecipe);
  const finalItemName = activeRecipe.craftedToolName;
  const scrollName = getRecipeScrollName(activeRecipe);

  // 현재 활성 조립 단계 (1단계: 지지대+끈 -> 도구, 2단계: 도구+자석 -> 인양기)
  const activeStep: 1 | 2 | 3 = hasFinalItem ? 3 : hasIntermediateTool ? 2 : 1;

  // 제작대에서 드래그 가능한 소지품 목록
  const usableItems = session.inventory.filter((i) => {
    if (i.stageId !== activeRecipe.stageId) return false;
    const role = classifyCraftingItemRole(i, activeRecipe);
    return (
      role === 'ROD' ||
      role === 'CORD' ||
      role === 'MAGNET' ||
      role === 'INTERMEDIATE_TOOL'
    );
  });

  const itemById = (id: string | null) =>
    id ? usableItems.find((i) => i.itemId === id) || null : null;

  const slotAItem = itemById(zoneAItemId);
  const slotBItem = itemById(zoneBItemId);

  const roleA = classifyCraftingItemRole(slotAItem, activeRecipe);
  const roleB = classifyCraftingItemRole(slotBItem, activeRecipe);

  const isStep1Valid =
    isRecipeDiscovered &&
    roleA === 'ROD' &&
    roleB === 'CORD' &&
    !hasIntermediateTool &&
    !hasFinalItem;

  const isStep2Valid =
    isRecipeDiscovered &&
    roleA === 'INTERMEDIATE_TOOL' &&
    roleB === 'MAGNET' &&
    !hasFinalItem;

  const isReversedOrder =
    (roleA === 'CORD' && roleB === 'ROD') ||
    (roleA === 'MAGNET' && roleB === 'INTERMEDIATE_TOOL');

  const isReadyToAssemble = isStep1Valid || isStep2Valid;

  const getItemIconAndTag = (item: InventoryItem) => {
    const r = classifyCraftingItemRole(item, activeRecipe);
    if (r === 'ROD') return { icon: '🪵', tag: '지지대 축', color: '#B99A5E' };
    if (r === 'CORD') return { icon: '🪢', tag: '결속 매듭', color: '#4E9F6E' };
    if (r === 'MAGNET') return { icon: '🧲', tag: '자성 코어', color: '#D49B35' };
    if (r === 'INTERMEDIATE_TOOL') return { icon: '🛠️', tag: '1차 도구', color: '#7FD8A2' };
    return { icon: '✨', tag: '재료', color: '#A39E93' };
  };

  // 포인터 위치가 어느 구역인지 판정
  const hitZone = (
    clientX: number,
    clientY: number
  ): 'A' | 'B' | 'BOARD' | 'TRAY' => {
    const inside = (el: HTMLDivElement | null) => {
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom;
    };
    if (inside(zoneARef.current)) return 'A';
    if (inside(zoneBRef.current)) return 'B';
    if (inside(boardRef.current)) return 'BOARD';
    return 'TRAY';
  };

  // 아이템 드래그 시작
  const startItemDrag = (e: React.PointerEvent<HTMLElement>, itemId: string) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setBindProgress(0);
    setDragging({
      itemId,
      clientX: e.clientX,
      clientY: e.clientY,
      hoveredZone: hitZone(e.clientX, e.clientY),
    });
  };

  const moveItemDrag = (e: React.PointerEvent<HTMLElement>) => {
    if (!dragging) return;
    setDragging({
      ...dragging,
      clientX: e.clientX,
      clientY: e.clientY,
      hoveredZone: hitZone(e.clientX, e.clientY),
    });
  };

  const endItemDrag = (e: React.PointerEvent<HTMLElement>) => {
    if (!dragging) return;
    const { itemId } = dragging;
    const targetZone = hitZone(e.clientX, e.clientY);
    setDragging(null);

    // 이전 배치 위치 정리 헬퍼
    const clearItemEverywhere = (id: string) => {
      if (zoneAItemId === id) setZoneAItemId(null);
      if (zoneBItemId === id) setZoneBItemId(null);
      setFreeBoardItems((prev) => {
        if (!prev[id]) return prev;
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
    };

    if (targetZone === 'A') {
      const displaced = zoneAItemId && zoneAItemId !== itemId ? zoneAItemId : null;
      const cameFromB = zoneBItemId === itemId;
      clearItemEverywhere(itemId);
      setZoneAItemId(itemId);
      if (displaced && cameFromB) {
        setZoneBItemId(displaced);
      }
      if (!isMuted) soundService.playFootstep();
      return;
    }

    if (targetZone === 'B') {
      const displaced = zoneBItemId && zoneBItemId !== itemId ? zoneBItemId : null;
      const cameFromA = zoneAItemId === itemId;
      clearItemEverywhere(itemId);
      setZoneBItemId(itemId);
      if (displaced && cameFromA) {
        setZoneAItemId(displaced);
      }
      if (!isMuted) soundService.playFootstep();
      return;
    }

    if (targetZone === 'BOARD' && boardRef.current) {
      const rect = boardRef.current.getBoundingClientRect();
      const xPct = Math.max(10, Math.min(90, ((e.clientX - rect.left) / rect.width) * 100));
      const yPct = Math.max(16, Math.min(84, ((e.clientY - rect.top) / rect.height) * 100));
      clearItemEverywhere(itemId);
      setFreeBoardItems((prev) => ({
        ...prev,
        [itemId]: { xPct, yPct },
      }));
      return;
    }

    // 트레이로 복귀
    clearItemEverywhere(itemId);
  };

  // 접근성용 클릭 배치 보조 (드래그 없이 클릭만 했을 때도 빈 칸으로 이동)
  const handleQuickClickItem = (itemId: string) => {
    if (zoneAItemId === itemId) {
      setZoneAItemId(null);
      return;
    }
    if (zoneBItemId === itemId) {
      setZoneBItemId(null);
      return;
    }
    setFreeBoardItems((prev) => {
      if (!prev[itemId]) return prev;
      const copy = { ...prev };
      delete copy[itemId];
      return copy;
    });
    if (!zoneAItemId) {
      setZoneAItemId(itemId);
    } else if (!zoneBItemId) {
      setZoneBItemId(itemId);
    } else {
      setZoneBItemId(itemId);
    }
  };

  const executeAssembly = () => {
    if (!zoneAItemId || !zoneBItemId) return;
    craftWithSlots(zoneAItemId, zoneBItemId);
    if (!isMuted) soundService.playCrafting();

    // 1단계 조립 직후 새로 만들어진 1차 도구를 자동으로 작업판 중앙에 올려주어 2단계 드래그를 매끄럽게 연결
    const latestSession = useGameStore.getState().session;
    const createdIntermediate = latestSession?.inventory.find(
      (i) => i.itemId === intermediateToolId
    );
    setZoneAItemId(null);
    setZoneBItemId(null);
    setBindProgress(0);
    setIsBindingDrag(false);

    if (createdIntermediate && !hasIntermediateTool) {
      setFreeBoardItems({
        [createdIntermediate.itemId]: { xPct: 50, yPct: 52 },
      });
    } else {
      setFreeBoardItems({});
    }
  };

  // 하단 조립 조작창 드래그 슬라이더 핸들러
  const onBindSliderDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isReadyToAssemble) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsBindingDrag(true);
  };

  const onBindSliderMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isBindingDrag || !sliderTrackRef.current || !isReadyToAssemble) return;
    const rect = sliderTrackRef.current.getBoundingClientRect();
    const pct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    setBindProgress(pct);

    if (pct >= 88) {
      setIsBindingDrag(false);
      executeAssembly();
    }
  };

  const onBindSliderUp = () => {
    if (!isBindingDrag) return;
    setIsBindingDrag(false);
    if (bindProgress < 88) {
      setBindProgress(0);
    }
  };

  const clearBoard = () => {
    setZoneAItemId(null);
    setZoneBItemId(null);
    setFreeBoardItems({});
    setBindProgress(0);
  };

  const swapZones = () => {
    const temp = zoneAItemId;
    setZoneAItemId(zoneBItemId);
    setZoneBItemId(temp);
    setBindProgress(0);
  };

  const draggingItemObj = dragging ? itemById(dragging.itemId) : null;
  const isNearNarrowGap =
    roomLayout ? playerPos.distanceTo(roomLayout.narrowGapPos) <= 4.5 : false;

  // 슬라이더를 당길수록 두 부품이 중앙으로 모이는 시각 오프셋 (px)
  const convergePx = Math.round((bindProgress / 100) * 58);

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(5, 5, 8, 0.86)',
        backdropFilter: 'blur(7px)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 100,
        padding: '14px',
        userSelect: 'none',
      }}
    >
      <div
        className="vault-panel vault-panel-ornate"
        style={{
          transform: `translate(${windowOffset.x}px, ${windowOffset.y}px)`,
          width: '100%',
          maxWidth: '840px',
          maxHeight: '90dvh',
          overflowY: 'auto',
          overscrollBehavior: 'contain',
          WebkitOverflowScrolling: 'touch',
          padding: '20px 24px',
          color: '#F4F0E8',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
        }}
      >
        {/* 1. 상단 드래그 가능 타이틀 헤더 */}
        <div
          onPointerDown={(e) => {
            if ((e.target as HTMLElement).tagName === 'BUTTON') return;
            e.currentTarget.setPointerCapture(e.pointerId);
            winDragRef.current = {
              active: true,
              startX: e.clientX,
              startY: e.clientY,
              origX: windowOffset.x,
              origY: windowOffset.y,
            };
          }}
          onPointerMove={(e) => {
            if (!winDragRef.current.active) return;
            setWindowOffset({
              x: winDragRef.current.origX + (e.clientX - winDragRef.current.startX),
              y: winDragRef.current.origY + (e.clientY - winDragRef.current.startY),
            });
          }}
          onPointerUp={() => {
            winDragRef.current.active = false;
          }}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingBottom: '10px',
            borderBottom: '1px solid #2A2A32',
            cursor: 'grab',
            touchAction: 'none',
          }}
          title="헤더를 잡고 드래그하여 제작 조작창 위치를 옮길 수 있습니다"
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span
                style={{
                  fontSize: '0.7rem',
                  padding: '2px 8px',
                  backgroundColor: 'rgba(185, 154, 94, 0.16)',
                  color: '#E8C582',
                  borderRadius: '4px',
                  border: '1px solid rgba(185, 154, 94, 0.35)',
                  fontWeight: 700,
                }}
              >
                ⠿ DRAG & ASSEMBLE CONTROL WINDOW
              </span>
              <span style={{ fontSize: '0.78rem', color: '#A39E93' }}>
                조합법 확인 ➔ 재료 드래그 이동 ➔ 결속 조작
              </span>
            </div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, margin: '4px 0 0 0' }}>
              ⚒️ 황실 도구 제작 & 조립 조작창
            </h2>
          </div>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button
              type="button"
              onClick={() => openModal('LIBRARY_BOOK')}
              style={{
                padding: '6px 12px',
                backgroundColor: '#202026',
                border: `1px solid ${isRecipeDiscovered ? '#B99A5E' : '#64563D'}`,
                borderRadius: '6px',
                color: isRecipeDiscovered ? '#E8C582' : '#A39E93',
                fontSize: '0.8rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              📜 조합법 비전서 [B]
            </button>
            <button
              type="button"
              onClick={closeModal}
              style={{
                backgroundColor: 'transparent',
                color: '#A39E93',
                border: '1px solid #2A2A32',
                borderRadius: '6px',
                fontSize: '0.88rem',
                cursor: 'pointer',
                padding: '6px 12px',
              }}
            >
              닫기 [ESC]
            </button>
          </div>
        </div>

        {/* 2. 조합법 도면(레시피) 발견 상태 및 배합 공식 표시 패널 */}
        {!isRecipeDiscovered ? (
          <div
            style={{
              backgroundColor: 'rgba(200, 82, 75, 0.12)',
              border: '1.5px solid #C8524B',
              borderRadius: '10px',
              padding: '14px 18px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '14px',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#ECA39D' }}>
                🔒 조합법 도면 미발견 — 먼저 방 안에서 [조합법]을 찾으세요!
              </div>
              <div style={{ fontSize: '0.82rem', color: '#D4D0C7', lineHeight: 1.5 }}>
                교실과 복도의 가구·사물(책상·사물함·보관함)을 조사[V]해{' '}
                <strong style={{ color: '#E8C582' }}>[📜 {scrollName}]</strong>을(를) 찾거나,{' '}
                <strong style={{ color: '#E8C582' }}>[학교 도서관 역사 비전서 서가]</strong>를 열람하면 정확한 조립 조합법이 공개됩니다.
              </div>
            </div>
            <button
              type="button"
              onClick={closeModal}
              style={{
                padding: '8px 14px',
                backgroundColor: '#B99A5E',
                color: '#0D0D0F',
                border: 'none',
                borderRadius: '6px',
                fontSize: '0.82rem',
                fontWeight: 800,
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              🔍 조합법 찾으러 가기
            </button>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '10px',
            }}
          >
            {/* 1단계 조합법 도면 카드 */}
            <div
              style={{
                padding: '12px 14px',
                borderRadius: '10px',
                backgroundColor:
                  hasIntermediateTool || hasFinalItem
                    ? 'rgba(78, 159, 110, 0.12)'
                    : activeStep === 1
                    ? '#202026'
                    : '#141418',
                border: `1.5px solid ${
                  hasIntermediateTool || hasFinalItem
                    ? '#4E9F6E'
                    : activeStep === 1
                    ? '#B99A5E'
                    : '#2A2A32'
                }`,
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#E8C582' }}>
                  📜 [조합법 1단계] 기초 연장 도구 도면
                </span>
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    color: hasIntermediateTool || hasFinalItem ? '#7FD8A2' : '#D49B35',
                  }}
                >
                  {hasIntermediateTool || hasFinalItem ? '✓ 조립 완료' : '▶ 현재 조립 순서'}
                </span>
              </div>
              <div style={{ fontSize: '0.82rem', color: '#F4F0E8', fontWeight: 700 }}>
                [① 좌측: 🪵 {activeRecipe.materials.rod.name}] ➕ [② 우측: 🪢 {activeRecipe.materials.cord.name}]
              </div>
              <div style={{ fontSize: '0.76rem', color: '#A39E93' }}>
                완성품: <strong style={{ color: '#7FD8A2' }}>🛠️ {toolName}</strong> (자연 참나무·장작 대체 가능)
              </div>
            </div>

            {/* 2단계 조합법 도면 카드 */}
            <div
              style={{
                padding: '12px 14px',
                borderRadius: '10px',
                backgroundColor: hasFinalItem
                  ? 'rgba(78, 159, 110, 0.12)'
                  : activeStep === 2
                  ? '#202026'
                  : '#141418',
                border: `1.5px solid ${
                  hasFinalItem ? '#4E9F6E' : activeStep === 2 ? '#B99A5E' : '#2A2A32'
                }`,
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#E8C582' }}>
                  📜 [조합법 2단계] 자력 인양기 완성 도면
                </span>
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    color: hasFinalItem
                      ? '#7FD8A2'
                      : activeStep === 2
                      ? '#D49B35'
                      : '#A39E93',
                  }}
                >
                  {hasFinalItem
                    ? '✓ 최종 완성'
                    : activeStep === 2
                    ? '▶ 현재 조립 순서'
                    : '1단계 도구 필요'}
                </span>
              </div>
              <div style={{ fontSize: '0.82rem', color: '#F4F0E8', fontWeight: 700 }}>
                [① 좌측: 🛠️ {toolName}] ➕ [② 우측: 🧲 {activeRecipe.materials.magnet.name}]
              </div>
              <div style={{ fontSize: '0.76rem', color: '#A39E93' }}>
                완성품: <strong style={{ color: '#E8C582' }}>🗝️ {finalItemName}</strong>
              </div>
            </div>
          </div>
        )}

        {/* 3. 자유 드래그 & 조합법 위치 스냅 조립 작업판 */}
        <div
          ref={boardRef}
          style={{
            position: 'relative',
            width: '100%',
            minHeight: '220px',
            backgroundColor: '#111115',
            borderRadius: '12px',
            border: '1.5px solid #2A2A32',
            padding: '16px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            overflow: 'hidden',
          }}
        >
          {/* 작업판 상단 라벨 */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              zIndex: 2,
            }}
          >
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#B99A5E' }}>
              📐 공작 조립 작업판 — 아래 소지품에서 재료를 마우스/터치로 드래그해 조합법 자리에 놓으세요
            </span>
            {(zoneAItemId || zoneBItemId || Object.keys(freeBoardItems).length > 0) && (
              <div style={{ display: 'flex', gap: '6px' }}>
                {(zoneAItemId || zoneBItemId) && (
                  <button
                    type="button"
                    onClick={swapZones}
                    style={{
                      padding: '3px 9px',
                      backgroundColor: '#202026',
                      border: '1px solid #64563D',
                      borderRadius: '5px',
                      color: '#E8C582',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    ⇄ 좌우 교체
                  </button>
                )}
                <button
                  type="button"
                  onClick={clearBoard}
                  style={{
                    padding: '3px 9px',
                    backgroundColor: '#202026',
                    border: '1px solid #2A2A32',
                    borderRadius: '5px',
                    color: '#A39E93',
                    fontSize: '0.72rem',
                    cursor: 'pointer',
                  }}
                >
                  ↺ 모두 치우기
                </button>
              </div>
            )}
          </div>

          {/* 조합법 설계도 스냅 구역 (Zone A + 결속선 + Zone B) */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '24px',
              margin: '16px 0 8px 0',
              position: 'relative',
              zIndex: 2,
            }}
          >
            {/* 좌측 구역 ① */}
            <div
              ref={zoneARef}
              style={{
                transform: `translateX(${convergePx}px)`,
                width: '235px',
                minHeight: '112px',
                borderRadius: '10px',
                backgroundColor:
                  dragging?.hoveredZone === 'A'
                    ? 'rgba(185, 154, 94, 0.22)'
                    : slotAItem
                    ? '#202026'
                    : '#17171B',
                border: `2px ${slotAItem ? 'solid' : 'dashed'} ${
                  dragging?.hoveredZone === 'A'
                    ? '#F4F0E8'
                    : slotAItem
                    ? isReadyToAssemble
                      ? '#4E9F6E'
                      : '#B99A5E'
                    : '#64563D'
                }`,
                padding: '10px 12px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                textAlign: 'center',
                transition: isBindingDrag ? 'none' : 'transform 0.18s ease',
              }}
            >
              <div style={{ fontSize: '0.7rem', color: '#B99A5E', fontWeight: 800, marginBottom: '4px' }}>
                ① 좌측 조립석:{' '}
                {!isRecipeDiscovered
                  ? '??? (조합법 필요)'
                  : activeStep === 1
                  ? '🪵 지지대 축 자리'
                  : activeStep === 2
                  ? '🛠️ 1차 연장 도구 자리'
                  : '조립 완료'}
              </div>

              {slotAItem ? (
                <div
                  onPointerDown={(e) => startItemDrag(e, slotAItem.itemId)}
                  onPointerMove={moveItemDrag}
                  onPointerUp={endItemDrag}
                  onPointerCancel={() => setDragging(null)}
                  style={{
                    padding: '8px 12px',
                    borderRadius: '8px',
                    backgroundColor: '#26262E',
                    border: '1.5px solid #B99A5E',
                    cursor: 'grab',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '2px',
                    width: '90%',
                    touchAction: 'none',
                  }}
                  title="잡고 드래그하여 다른 위치로 옮기거나 트레이로 뺄 수 있습니다"
                >
                  <span style={{ fontSize: '1.45rem' }}>{getItemIconAndTag(slotAItem).icon}</span>
                  <span style={{ fontSize: '0.84rem', fontWeight: 800, color: '#F4F0E8' }}>
                    {slotAItem.nameKo}
                  </span>
                  <span style={{ fontSize: '0.68rem', color: '#E8C582' }}>
                    드래그하여 위치 이동
                  </span>
                </div>
              ) : (
                <span style={{ fontSize: '0.76rem', color: '#5E5B54', marginTop: '6px' }}>
                  여기로 재료를 드래그해 놓으세요
                </span>
              )}
            </div>

            {/* 중앙 결합 상태 표시 */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '4px',
                minWidth: '58px',
              }}
            >
              <span
                style={{
                  fontSize: '1.4rem',
                  fontWeight: 900,
                  color: isReadyToAssemble ? '#4E9F6E' : '#B99A5E',
                }}
              >
                {bindProgress > 15 ? '⚒️' : '➕'}
              </span>
              <span style={{ fontSize: '0.68rem', color: '#A39E93', fontWeight: 700 }}>
                {isReadyToAssemble ? '조합 일치!' : '결합부'}
              </span>
            </div>

            {/* 우측 구역 ② */}
            <div
              ref={zoneBRef}
              style={{
                transform: `translateX(-${convergePx}px)`,
                width: '235px',
                minHeight: '112px',
                borderRadius: '10px',
                backgroundColor:
                  dragging?.hoveredZone === 'B'
                    ? 'rgba(185, 154, 94, 0.22)'
                    : slotBItem
                    ? '#202026'
                    : '#17171B',
                border: `2px ${slotBItem ? 'solid' : 'dashed'} ${
                  dragging?.hoveredZone === 'B'
                    ? '#F4F0E8'
                    : slotBItem
                    ? isReadyToAssemble
                      ? '#4E9F6E'
                      : '#B99A5E'
                    : '#64563D'
                }`,
                padding: '10px 12px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                textAlign: 'center',
                transition: isBindingDrag ? 'none' : 'transform 0.18s ease',
              }}
            >
              <div style={{ fontSize: '0.7rem', color: '#B99A5E', fontWeight: 800, marginBottom: '4px' }}>
                ② 우측 결합석:{' '}
                {!isRecipeDiscovered
                  ? '??? (조합법 필요)'
                  : activeStep === 1
                  ? '🪢 결속 매듭 자리'
                  : activeStep === 2
                  ? '🧲 자성 코어 자리'
                  : '조립 완료'}
              </div>

              {slotBItem ? (
                <div
                  onPointerDown={(e) => startItemDrag(e, slotBItem.itemId)}
                  onPointerMove={moveItemDrag}
                  onPointerUp={endItemDrag}
                  onPointerCancel={() => setDragging(null)}
                  style={{
                    padding: '8px 12px',
                    borderRadius: '8px',
                    backgroundColor: '#26262E',
                    border: '1.5px solid #B99A5E',
                    cursor: 'grab',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '2px',
                    width: '90%',
                    touchAction: 'none',
                  }}
                  title="잡고 드래그하여 다른 위치로 옮기거나 트레이로 뺄 수 있습니다"
                >
                  <span style={{ fontSize: '1.45rem' }}>{getItemIconAndTag(slotBItem).icon}</span>
                  <span style={{ fontSize: '0.84rem', fontWeight: 800, color: '#F4F0E8' }}>
                    {slotBItem.nameKo}
                  </span>
                  <span style={{ fontSize: '0.68rem', color: '#E8C582' }}>
                    드래그하여 위치 이동
                  </span>
                </div>
              ) : (
                <span style={{ fontSize: '0.76rem', color: '#5E5B54', marginTop: '6px' }}>
                  여기로 재료를 드래그해 놓으세요
                </span>
              )}
            </div>
          </div>

          {/* 작업판 자유 좌표에 놓인 아이템들 */}
          {Object.entries(freeBoardItems).map(([id, pos]) => {
            const item = itemById(id);
            if (!item) return null;
            const info = getItemIconAndTag(item);
            return (
              <div
                key={id}
                onPointerDown={(e) => startItemDrag(e, item.itemId)}
                onPointerMove={moveItemDrag}
                onPointerUp={endItemDrag}
                onPointerCancel={() => setDragging(null)}
                style={{
                  position: 'absolute',
                  left: `${pos.xPct}%`,
                  top: `${pos.yPct}%`,
                  transform: 'translate(-50%, -50%)',
                  padding: '7px 12px',
                  borderRadius: '8px',
                  backgroundColor: '#26262E',
                  border: `1.5px solid ${info.color}`,
                  boxShadow: '0 8px 20px rgba(0, 0, 0, 0.75)',
                  cursor: 'grab',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  zIndex: 4,
                  touchAction: 'none',
                }}
              >
                <span>{info.icon}</span>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#F4F0E8' }}>
                  {item.nameKo}
                </span>
              </div>
            );
          })}

          {/* 역순 배치 안내 메시지 */}
          {isReversedOrder && (
            <div
              style={{
                marginTop: '6px',
                padding: '6px 12px',
                borderRadius: '6px',
                backgroundColor: 'rgba(212, 155, 53, 0.16)',
                border: '1px solid #D49B35',
                color: '#E8C582',
                fontSize: '0.78rem',
                fontWeight: 700,
                textAlign: 'center',
              }}
            >
              ⚠️ 조합법 도면과 좌우 배치가 반대입니다! 아이템을 드래그해 서로 자리를 옮기거나 [⇄ 좌우 교체]를 누르세요.
            </div>
          )}
        </div>

        {/* 4. 소지품 재료 & 도구 드래그 트레이 */}
        <div
          style={{
            backgroundColor: '#202026',
            borderRadius: '10px',
            border: '1px solid #2A2A32',
            padding: '12px 14px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#F4F0E8' }}>
              🎒 보유 중인 조합 재료 & 중간 도구 ({usableItems.length}개)
            </span>
            <span style={{ fontSize: '0.74rem', color: '#A39E93' }}>
              아이템을 잡고 위 작업판의 ①·② 자리로 드래그하세요 (클릭 배치도 지원)
            </span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {usableItems.map((item) => {
              const placedOnBoard =
                zoneAItemId === item.itemId ||
                zoneBItemId === item.itemId ||
                Boolean(freeBoardItems[item.itemId]);
              const info = getItemIconAndTag(item);

              return (
                <div
                  key={item.itemId}
                  onPointerDown={(e) => startItemDrag(e, item.itemId)}
                  onPointerMove={moveItemDrag}
                  onPointerUp={endItemDrag}
                  onPointerCancel={() => setDragging(null)}
                  onClick={() => handleQuickClickItem(item.itemId)}
                  style={{
                    padding: '8px 12px',
                    borderRadius: '8px',
                    backgroundColor: placedOnBoard ? '#141418' : '#26262E',
                    border: `1.5px solid ${placedOnBoard ? '#3A3A46' : info.color}`,
                    color: placedOnBoard ? '#777785' : '#F4F0E8',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    cursor: 'grab',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    opacity: placedOnBoard ? 0.55 : 1,
                    touchAction: 'none',
                  }}
                >
                  <span>{info.icon}</span>
                  <span style={{ fontSize: '0.72rem', color: info.color }}>[{info.tag}]</span>
                  <span>{item.nameKo}</span>
                  {placedOnBoard && (
                    <span style={{ fontSize: '0.68rem', color: '#B99A5E' }}>(작업판 배치됨)</span>
                  )}
                </div>
              );
            })}

            {usableItems.length === 0 && !hasFinalItem && (
              <span style={{ fontSize: '0.8rem', color: '#A39E93', padding: '4px 0' }}>
                아직 보유한 조합 재료가 없습니다. 교실과 복도의 가구·사물을 수색해 나무·끈·자석 재료를 모아 오세요!
              </span>
            )}
            {hasFinalItem && (
              <div
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(78, 159, 110, 0.16)',
                  border: '1.5px solid #4E9F6E',
                  color: '#7FD8A2',
                  fontSize: '0.84rem',
                  fontWeight: 800,
                }}
              >
                ✓ 최종 완성 도구 보유 중: 🗝️ {finalItemName}
              </div>
            )}
          </div>
        </div>

        {/* 5. 공작 조립 조작창 (조합법대로 배치 완료 시 드래그 결속 및 조립 실행) */}
        <div
          style={{
            backgroundColor: isReadyToAssemble ? 'rgba(78, 159, 110, 0.1)' : '#141418',
            borderRadius: '10px',
            border: `1.5px solid ${isReadyToAssemble ? '#4E9F6E' : '#2A2A32'}`,
            padding: '14px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span
              style={{
                fontSize: '0.88rem',
                fontWeight: 800,
                color: isReadyToAssemble ? '#7FD8A2' : '#E8C582',
              }}
            >
              🎛️ 공작 조립 조작창{' '}
              {isStep1Valid
                ? `— [🛠️ ${toolName}] 결속 준비 완료!`
                : isStep2Valid
                ? `— [🗝️ ${finalItemName}] 최종 결합 준비 완료!`
                : hasFinalItem
                ? '— 모든 제작 공정 완료!'
                : '— 조합법대로 ①·② 자리에 재료를 드래그해 올리면 활성화됩니다'}
            </span>
            {isReadyToAssemble && (
              <span style={{ fontSize: '0.76rem', color: '#7FD8A2', fontWeight: 700 }}>
                결속도 {Math.round(bindProgress)}%
              </span>
            )}
          </div>

          {hasFinalItem ? (
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                flexWrap: 'wrap',
              }}
            >
              <span style={{ fontSize: '0.84rem', color: '#D4D0C7' }}>
                {hasKey
                  ? '🗝️ 협소한 틈새에서 탈출 열쇠까지 모두 인양했습니다! 10슬롯 제단 복원 후 정문으로 나가세요.'
                  : `✨ [${finalItemName}]이(가) 완성되었습니다! 도서관 깊숙한 곳의 [협소한 틈새]에서 인양 도구를 드래그해 열쇠를 건져 올리세요.`}
              </span>
              {!hasKey && isNearNarrowGap && (
                <button
                  type="button"
                  onClick={() => openModal('NARROW_GAP')}
                  style={{
                    padding: '10px 18px',
                    backgroundColor: '#B99A5E',
                    color: '#0D0D0F',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '0.86rem',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  🗝️ 협소한 틈새 열쇠 인양 조작창 열기
                </button>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              {/* 드래그 결속 슬라이더 트랙 */}
              <div
                ref={sliderTrackRef}
                onPointerMove={onBindSliderMove}
                onPointerUp={onBindSliderUp}
                onPointerCancel={onBindSliderUp}
                style={{
                  position: 'relative',
                  flex: 1,
                  minWidth: '240px',
                  height: '46px',
                  borderRadius: '23px',
                  backgroundColor: '#0D0D0F',
                  border: `1.5px solid ${isReadyToAssemble ? '#4E9F6E' : '#2A2A32'}`,
                  overflow: 'hidden',
                  opacity: isReadyToAssemble ? 1 : 0.55,
                  touchAction: 'none',
                }}
              >
                {/* 진행 채움 바 */}
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: `${bindProgress}%`,
                    backgroundColor: 'rgba(78, 159, 110, 0.32)',
                    pointerEvents: 'none',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    color: isReadyToAssemble ? '#F4F0E8' : '#5E5B54',
                    pointerEvents: 'none',
                  }}
                >
                  {isReadyToAssemble
                    ? '══► 왼쪽 손잡이를 오른쪽 끝까지 드래그하여 단단히 조립하기 ══►'
                    : '조합법에 맞는 두 재료를 위 ①·② 자리에 먼저 드래그하세요'}
                </div>

                {/* 드래그 손잡이 노브 */}
                <div
                  onPointerDown={onBindSliderDown}
                  style={{
                    position: 'absolute',
                    top: '3px',
                    left: `calc(${Math.min(bindProgress, 88)}% + 4px)`,
                    width: '54px',
                    height: '38px',
                    borderRadius: '19px',
                    backgroundColor: isReadyToAssemble ? '#B99A5E' : '#26262E',
                    color: '#0D0D0F',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 900,
                    fontSize: '1rem',
                    cursor: isReadyToAssemble ? 'grab' : 'not-allowed',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.6)',
                  }}
                >
                  ⚒️
                </div>
              </div>

              {/* 키보드·클릭 보조 조립 실행 버튼 */}
              <button
                type="button"
                disabled={!slotAItem || !slotBItem}
                onClick={executeAssembly}
                style={{
                  minHeight: '46px',
                  padding: '0 18px',
                  borderRadius: '8px',
                  backgroundColor: isReadyToAssemble
                    ? '#4E9F6E'
                    : slotAItem && slotBItem
                    ? '#D49B35'
                    : '#202026',
                  color: slotAItem && slotBItem ? '#0D0D0F' : '#5E5B54',
                  border: 'none',
                  fontSize: '0.85rem',
                  fontWeight: 800,
                  cursor: slotAItem && slotBItem ? 'pointer' : 'not-allowed',
                }}
              >
                🔨 조립 실행
              </button>
            </div>
          )}
        </div>

        {/* 6. 조립 피드백 알림 배너 */}
        {lastCraftResult && (
          <div
            style={{
              padding: '11px 15px',
              borderRadius: '8px',
              backgroundColor: lastCraftResult.success
                ? 'rgba(78, 159, 110, 0.16)'
                : 'rgba(200, 82, 75, 0.16)',
              border: `1.5px solid ${lastCraftResult.success ? '#4E9F6E' : '#C8524B'}`,
              color: lastCraftResult.success ? '#7FD8A2' : '#ECA39D',
              fontSize: '0.85rem',
              lineHeight: 1.5,
            }}
          >
            {lastCraftResult.message}
          </div>
        )}
      </div>

      {/* 포인터를 따라다니는 플로팅 드래그 아이템 고스트 */}
      {dragging && draggingItemObj && (
        <div
          style={{
            position: 'fixed',
            left: dragging.clientX,
            top: dragging.clientY,
            transform: 'translate(-50%, -50%) scale(1.06)',
            padding: '9px 14px',
            borderRadius: '10px',
            backgroundColor: '#26262E',
            border: '2px solid #B99A5E',
            boxShadow: '0 16px 36px rgba(0, 0, 0, 0.92)',
            color: '#F4F0E8',
            fontSize: '0.86rem',
            fontWeight: 800,
            pointerEvents: 'none',
            zIndex: 150,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <span style={{ fontSize: '1.2rem' }}>{getItemIconAndTag(draggingItemObj).icon}</span>
          <span>{draggingItemObj.nameKo}</span>
        </div>
      )}
    </div>
  );
}
