// 10슬롯 시대 복원 제단 모달 — Royal Obsidian Archive 디자인 (석조 좌대 10칸 그리드 & 아카이브 봉안 트레이)

import { useEffect, useState } from 'react';
import { useGameStore } from '../../02-application/stores/useGameStore';
import { getDifficultyConfig } from '../../01-domain/entities/PlayerCharacter';
import { getObjectById } from '../../03-infrastructure/storage/seed-objects';
import { UNIFIED_ALTAR_PEDESTALS } from '../../02-application/use-cases/VerifyAltarSlotsUseCase';
import { soundService } from '../audio/SoundService';

export function AltarModal() {
  const currentStage = useGameStore((s) => s.currentStage);
  const session = useGameStore((s) => s.session);
  const altarSlots = useGameStore((s) => s.altarSlots);
  const lastAltarResult = useGameStore((s) => s.lastAltarResult);
  const placeInAltar = useGameStore((s) => s.placeInAltar);
  const removeFromAltar = useGameStore((s) => s.removeFromAltar);
  const verifyAltar = useGameStore((s) => s.verifyAltar);
  const closeModal = useGameStore((s) => s.closeModal);
  const isMuted = useGameStore((s) => s.isMuted);

  const [selectedInventoryItemId, setSelectedInventoryItemId] = useState<string | null>(null);
  const [draggingObj, setDraggingObj] = useState<{
    objectId: string;
    nameKo: string;
    x: number;
    y: number;
    hoveredSlot: number | null;
  } | null>(null);

  useEffect(() => {
    if (!draggingObj) return;

    const findHoveredSlot = (cx: number, cy: number): number | null => {
      const els = document.elementsFromPoint(cx, cy);
      for (const el of els) {
        const attr = (el as HTMLElement).getAttribute?.('data-altar-slot');
        if (attr !== null && attr !== undefined) {
          const parsed = Number(attr);
          if (!Number.isNaN(parsed)) return parsed;
        }
      }
      return null;
    };

    const handleMove = (e: PointerEvent) => {
      setDraggingObj((prev) =>
        prev
          ? {
              ...prev,
              x: e.clientX,
              y: e.clientY,
              hoveredSlot: findHoveredSlot(e.clientX, e.clientY),
            }
          : null
      );
    };

    const handleUp = (e: PointerEvent) => {
      const slot = findHoveredSlot(e.clientX, e.clientY);
      if (slot !== null) {
        placeInAltar(slot, draggingObj.objectId);
        setSelectedInventoryItemId(null);
        if (!isMuted) soundService.playItemPickup();
      }
      setDraggingObj(null);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [draggingObj, placeInAltar, isMuted]);

  if (!currentStage || !session) return null;

  const placedObjectIds = new Set(altarSlots.filter((s) => s !== null).map((s) => s!.objectId));
  const availableInventoryObjects = session.inventory
    .filter((i) => i.itemType === 'HISTORICAL_OBJECT')
    .map((i) => getObjectById(i.itemId))
    .filter((o): o is NonNullable<typeof o> => o !== undefined);

  const handleSlotClick = (slotIndex: number) => {
    if (selectedInventoryItemId) {
      placeInAltar(slotIndex, selectedInventoryItemId);
      setSelectedInventoryItemId(null);
      if (!isMuted) soundService.playItemPickup();
    } else if (altarSlots[slotIndex]) {
      removeFromAltar(slotIndex);
      if (!isMuted) soundService.playFootstep();
    }
  };

  const occupiedCount = altarSlots.filter((s) => s !== null).length;

  return (
    <div
      className="vault-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      <div
        className="vault-panel vault-panel-ornate vault-modal-panel"
        style={{
          width: '100%',
          maxWidth: '940px',
          maxHeight: '92vh',
          overflowY: 'auto',
          borderRadius: '2px',
          padding: '28px 32px',
          color: '#F4F0E8',
          display: 'flex',
          flexDirection: 'column',
          gap: '18px',
        }}
      >
        {/* 상단 헤더 */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            paddingBottom: '14px',
            borderBottom: '1px solid rgba(185, 154, 94, 0.18)',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '5px' }}>
              <span
                className="font-cinzel"
                style={{
                  fontSize: '0.68rem',
                  letterSpacing: '0.16em',
                  padding: '2px 8px',
                  background: 'rgba(200, 168, 107, 0.14)',
                  color: '#D5B67A',
                  borderRadius: '3px',
                  border: '1px solid rgba(200, 168, 107, 0.35)',
                  fontWeight: 700,
                }}
              >
                UNIFIED SANCTUARY ALTAR · 10 ERAS
              </span>
              <span style={{ fontSize: '0.78rem', color: '#969084' }}>
                규율:{' '}
                <strong style={{ color: getDifficultyConfig(session.difficulty).color }}>
                  {getDifficultyConfig(session.difficulty).label} 모드
                  {session.difficulty === 'APOCALYPSE' ? ' (오답 시 전체 초기화)' : ''}
                </strong>
              </span>
            </div>
            <h2
              className="font-serif-kr"
              style={{ fontSize: '1.38rem', fontWeight: 800, color: '#F7F3EA' }}
            >
              10대 시대 통합 대제단 — 오천 년 연대기 봉안
            </h2>
          </div>

          <button
            type="button"
            className="btn-obsidian"
            onClick={closeModal}
            style={{ padding: '6px 12px', fontSize: '0.8rem' }}
          >
            닫기 <kbd className="keycap">ESC</kbd>
          </button>
        </div>

        {/* 안내문 */}
        <div
          style={{
            background: 'rgba(11, 11, 15, 0.72)',
            padding: '12px 16px',
            borderRadius: '6px',
            border: '1px solid rgba(185, 154, 94, 0.18)',
            borderLeft: '3px solid #C8A86B',
            fontSize: '0.85rem',
            color: '#CFC9BC',
            lineHeight: 1.55,
          }}
        >
          10개 시대 전시관에서 감정 완료한 진품 유물·위인을 <strong>마우스/터치로 직접 드래그</strong>하여 각 시대 비문 좌대(I ~ VIII: 석기시대~일제강점기, IX: 만고의 위인, X: 불멸의 국보)에 봉안하십시오. (모조품·반역 인물 함정 주의!)
        </div>

        {/* 10칸 석조 좌대 그리드 */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
            gap: '10px',
          }}
        >
          {UNIFIED_ALTAR_PEDESTALS.map((spec, i) => {
            const slotNum = spec.slotNumber;
            const placed = altarSlots[i];
            const isReadyToPlace = selectedInventoryItemId !== null;
            const isDragHovered = draggingObj?.hoveredSlot === i;

            return (
              <div
                key={slotNum}
                data-altar-slot={i}
                className={`select-card ${placed ? 'is-active' : ''}`}
                onClick={() => handleSlotClick(i)}
                style={{
                  padding: '12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  minHeight: '144px',
                  borderColor: isDragHovered
                    ? '#D49B35'
                    : isReadyToPlace && !placed
                    ? 'rgba(127, 216, 162, 0.5)'
                    : undefined,
                  boxShadow: isDragHovered ? '0 0 18px rgba(212, 155, 53, 0.38)' : undefined,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '4px' }}>
                  <span
                    className="font-cinzel"
                    style={{
                      fontSize: '0.66rem',
                      fontWeight: 700,
                      letterSpacing: '0.06em',
                      color: placed ? '#E8D5AE' : '#C8A86B',
                    }}
                  >
                    {spec.roman} · {spec.eraLabel}
                  </span>
                  {placed && (
                    <span style={{ fontSize: '0.68rem', color: '#9E988C', flexShrink: 0 }}>해제 ×</span>
                  )}
                </div>

                {placed ? (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '5px',
                      justifyContent: 'center',
                      flex: 1,
                      textAlign: 'center',
                    }}
                  >
                    <span
                      className="font-cinzel"
                      style={{
                        fontSize: '0.62rem',
                        color: placed.category === 'FIGURE' ? '#A5B4FC' : '#D5B67A',
                        letterSpacing: '0.08em',
                      }}
                    >
                      {placed.category === 'FIGURE' ? 'FIGURE · 인물' : 'ARTIFACT · 유물'}
                    </span>
                    <strong
                      className="font-serif-kr"
                      style={{ fontSize: '0.9rem', color: '#F7F3EA', lineHeight: 1.3 }}
                    >
                      {placed.nameKo}
                    </strong>
                    <span style={{ fontSize: '0.68rem', color: '#7FD8A2', marginTop: '2px' }}>
                      봉안됨
                    </span>
                  </div>
                ) : (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                      justifyContent: 'space-between',
                      flex: 1,
                    }}
                  >
                    <span style={{ fontSize: '0.72rem', color: '#969084', lineHeight: 1.45 }}>
                      {spec.hint}
                    </span>
                    <span
                      style={{
                        fontSize: '0.68rem',
                        color: isReadyToPlace ? '#7FD8A2' : '#5E5B54',
                        textAlign: 'right',
                      }}
                    >
                      {isReadyToPlace ? '이 좌대에 봉안 →' : '공석'}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* 하단 보유 유물 보관함 */}
        <div
          style={{
            background: 'rgba(11, 11, 15, 0.78)',
            borderRadius: '8px',
            border: '1px solid rgba(255, 255, 255, 0.07)',
            padding: '15px 18px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#E6E0D4' }}>
              수집한 사료 보관함 ({availableInventoryObjects.length})
            </span>
            <span style={{ fontSize: '0.75rem', color: '#8E887C' }}>
              좌대로 드래그하여 놓거나, 클릭 선택 후 좌대 클릭
            </span>
          </div>

          {availableInventoryObjects.length === 0 ? (
            <div style={{ fontSize: '0.82rem', color: '#7A756B', padding: '14px 0', textAlign: 'center' }}>
              아직 감정 완료된 유물·위인이 없습니다. 미궁 내부의 메달리온을 조사하여 퀴즈를 해결하십시오.
            </div>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {availableInventoryObjects.map((obj) => {
                const isSelected = selectedInventoryItemId === obj.objectId;
                const isPlaced = placedObjectIds.has(obj.objectId);

                return (
                  <button
                    key={obj.objectId}
                    type="button"
                    className={`select-card ${isSelected ? 'is-active' : ''}`}
                    onPointerDown={(e) => {
                      setDraggingObj({
                        objectId: obj.objectId,
                        nameKo: obj.nameKo,
                        x: e.clientX,
                        y: e.clientY,
                        hoveredSlot: null,
                      });
                    }}
                    onClick={() => setSelectedInventoryItemId(isSelected ? null : obj.objectId)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      minHeight: '44px',
                      padding: '8px 13px',
                      color: isPlaced ? '#757066' : '#F4F0E8',
                      fontSize: '0.82rem',
                      opacity: isPlaced ? 0.52 : 1,
                      cursor: 'grab',
                      touchAction: 'none',
                    }}
                  >
                    <span
                      style={{
                        width: '6px',
                        height: '6px',
                        borderRadius: '50%',
                        backgroundColor: obj.category === 'FIGURE' ? '#D5B67A' : '#C8A86B',
                      }}
                    />
                    <span style={{ fontWeight: 600 }}>{obj.nameKo}</span>
                    {isPlaced && <span style={{ fontSize: '0.68rem' }}>(봉안 중)</span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 드래그 중인 유물 포인터 프리뷰 */}
        {draggingObj && (
          <div
            style={{
              position: 'fixed',
              left: draggingObj.x,
              top: draggingObj.y,
              transform: 'translate(-50%, -50%)',
              padding: '8px 14px',
              backgroundColor: '#202026',
              border: '1.5px solid #B99A5E',
              borderRadius: '8px',
              boxShadow: '0 14px 32px rgba(0, 0, 0, 0.9)',
              color: '#F4F0E8',
              fontSize: '0.84rem',
              fontWeight: 700,
              pointerEvents: 'none',
              zIndex: 130,
            }}
          >
            🏺 {draggingObj.nameKo}
          </div>
        )}

        {/* 검증 결과 배너 */}
        {lastAltarResult && (
          <div
            style={{
              padding: '13px 16px',
              borderRadius: '6px',
              background: lastAltarResult.isFullyCorrect
                ? 'rgba(78, 159, 110, 0.14)'
                : 'rgba(200, 82, 75, 0.14)',
              border: `1px solid ${lastAltarResult.isFullyCorrect ? '#5AB37E' : '#D6655E'}`,
              color: lastAltarResult.isFullyCorrect ? '#9AE6B4' : '#F4B4AF',
              fontSize: '0.88rem',
              lineHeight: 1.55,
            }}
          >
            {lastAltarResult.message}
          </div>
        )}

        {/* 하단 액션 */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="font-cinzel tabular-nums" style={{ fontSize: '0.8rem', color: '#9E988C' }}>
            PLACED {occupiedCount} / 10
          </span>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              className="btn-obsidian"
              onClick={closeModal}
              style={{ padding: '11px 18px', fontSize: '0.86rem' }}
            >
              닫기
            </button>
            <button
              type="button"
              className="btn-imperial"
              onClick={() => verifyAltar()}
              style={{ padding: '11px 26px', fontSize: '0.92rem' }}
            >
              시대 질서 검증하기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
