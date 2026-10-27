// 10슬롯 시대 복원 제단 모달 (유물/위인 10칸 순서 복원 및 검증 시스템)

import { useState } from 'react';
import { useGameStore } from '../../02-application/stores/useGameStore';
import { ALL_STAGE_OBJECTS, getObjectById } from '../../03-infrastructure/storage/seed-objects';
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

  if (!currentStage || !session) return null;

  // 현재 스테이지 정답 10개의 슬롯 힌트 목록 가져오기
  const stageObjects = ALL_STAGE_OBJECTS[currentStage.stageId] || [];
  const correctObjects = stageObjects.filter((o) => o.isStageAnswer && o.altarSlotIndex !== null);
  correctObjects.sort((a, b) => (a.altarSlotIndex || 0) - (b.altarSlotIndex || 0));

  // 플레이어가 수집한 유물/위인 목록 중 아직 제단에 배치되지 않은 아이템
  const placedObjectIds = new Set(altarSlots.filter((s) => s !== null).map((s) => s!.objectId));
  const availableInventoryObjects = session.inventory
    .filter((i) => i.itemType === 'HISTORICAL_OBJECT')
    .map((i) => getObjectById(i.itemId))
    .filter((o): o is NonNullable<typeof o> => o !== undefined);

  const handleSlotClick = (slotIndex: number) => {
    if (selectedInventoryItemId) {
      // 선택된 인벤토리 아이템을 해당 슬롯에 배치
      placeInAltar(slotIndex, selectedInventoryItemId);
      setSelectedInventoryItemId(null);
      if (!isMuted) soundService.playItemPickup();
    } else if (altarSlots[slotIndex]) {
      // 슬롯에 배치된 아이템을 제단에서 제거
      removeFromAltar(slotIndex);
      if (!isMuted) soundService.playFootstep();
    }
  };

  const handleVerify = () => {
    verifyAltar();
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(5, 5, 8, 0.9)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 100,
        padding: '16px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '920px',
          maxHeight: '92vh',
          overflowY: 'auto',
          backgroundColor: '#17171B',
          borderRadius: '12px',
          border: '1.5px solid rgba(185, 154, 94, 0.45)',
          boxShadow: '0 24px 60px -12px rgba(0, 0, 0, 0.95)',
          padding: '24px 28px',
          color: '#F4F0E8',
          display: 'flex',
          flexDirection: 'column',
          gap: '18px',
        }}
      >
        {/* 상단 헤더 */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span
                style={{
                  fontSize: '0.75rem',
                  padding: '2px 8px',
                  backgroundColor: 'rgba(185, 154, 94, 0.2)',
                  color: '#B99A5E',
                  borderRadius: '4px',
                  border: '1px solid rgba(185, 154, 94, 0.35)',
                  fontWeight: 600,
                }}
              >
                10슬롯 시대 복원 제단
              </span>
              <span style={{ fontSize: '0.85rem', color: '#A39E93' }}>
                난이도 모드:{' '}
                <strong style={{ color: session.difficulty === 'CHALLENGE' ? '#C8524B' : '#7FD8A2' }}>
                  {session.difficulty === 'CHALLENGE' ? '도전 수장고 모드 (오답 시 Stage 1 리셋)' : '일반 학습 모드'}
                </strong>
              </span>
            </div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 700, marginTop: '4px' }}>
              {currentStage.stageTitle} — 시대 질서의 봉안
            </h2>
          </div>
          <button
            type="button"
            onClick={closeModal}
            style={{
              backgroundColor: 'transparent',
              color: '#A39E93',
              border: 'none',
              fontSize: '1.4rem',
              cursor: 'pointer',
            }}
          >
            ✕
          </button>
        </div>

        {/* 제단 복원 가이드 */}
        <div
          style={{
            backgroundColor: '#202026',
            padding: '12px 16px',
            borderRadius: '8px',
            borderLeft: '4px solid #B99A5E',
            fontSize: '0.88rem',
            color: '#D8D4CA',
            lineHeight: 1.55,
          }}
        >
          각 슬롯에 새겨진 고대 비문 힌트를 읽고, 올바른 순서의 유물 또는 위인을 10칸에 정확히 배치하세요.
          <br />
          <span style={{ color: '#A39E93', fontSize: '0.8rem' }}>
            ※ 함정 유물이나 잘못된 순서가 배치되면 제단이 거부 반응을 일으킵니다! (배치할 유물을 먼저 클릭한 후 슬롯을 클릭하세요)
          </span>
        </div>

        {/* 제단 10칸 슬롯 그리드 (5열 2행) */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '10px' }}>
          {Array.from({ length: 10 }).map((_, i) => {
            const slotNum = i + 1;
            const placed = altarSlots[i];
            const hintObj = correctObjects[i];
            const isSelected = selectedInventoryItemId !== null;

            return (
              <div
                key={slotNum}
                onClick={() => handleSlotClick(i)}
                style={{
                  backgroundColor: placed ? '#252530' : '#1C1C22',
                  border: `1.5px solid ${placed ? '#B99A5E' : isSelected ? '#7FD8A2' : '#33333F'}`,
                  borderRadius: '8px',
                  padding: '12px 10px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  minHeight: '125px',
                  cursor: 'pointer',
                  position: 'relative',
                  transition: 'all 0.18s ease',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      color: '#B99A5E',
                      backgroundColor: 'rgba(185, 154, 94, 0.15)',
                      padding: '1px 6px',
                      borderRadius: '4px',
                    }}
                  >
                    제 {slotNum} 슬롯
                  </span>
                  {placed && (
                    <span style={{ fontSize: '0.75rem', color: '#A39E93', cursor: 'pointer' }}>
                      해제✕
                    </span>
                  )}
                </div>

                {placed ? (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                      justifyContent: 'center',
                      flex: 1,
                      textAlign: 'center',
                    }}
                  >
                    <span style={{ fontSize: '1.4rem' }}>
                      {placed.category === 'FIGURE' ? '👤' : '🏺'}
                    </span>
                    <strong style={{ fontSize: '0.88rem', color: '#F4F0E8' }}>
                      {placed.nameKo}
                    </strong>
                    <span style={{ fontSize: '0.7rem', color: '#7FD8A2' }}>
                      [봉안 완료]
                    </span>
                  </div>
                ) : (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                      justifyContent: 'center',
                      flex: 1,
                      textAlign: 'center',
                    }}
                  >
                    <span style={{ fontSize: '0.72rem', color: '#A39E93', lineHeight: 1.4 }}>
                      {hintObj ? hintObj.altarSlotHint : '신비로운 비문'}
                    </span>
                    <span style={{ fontSize: '0.72rem', color: '#666675', marginTop: 'auto' }}>
                      {isSelected ? '여기를 클릭해 배치' : '[빈 슬롯]'}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* 하단: 플레이어 유물 인벤토리 트레이 */}
        <div
          style={{
            backgroundColor: '#1E1E26',
            borderRadius: '8px',
            border: '1px solid #2F2F3D',
            padding: '14px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#F4F0E8' }}>
              🎒 보유 중인 역사 유물 / 위인 ({availableInventoryObjects.length}개 획득)
            </span>
            <span style={{ fontSize: '0.78rem', color: '#A39E93' }}>
              클릭하여 선택 후 위 제단 슬롯에 넣으세요
            </span>
          </div>

          {availableInventoryObjects.length === 0 ? (
            <div style={{ fontSize: '0.85rem', color: '#888896', textAlign: 'center', padding: '16px 0' }}>
              아직 획득한 유물이 없습니다. 방 안의 역사 오브젝트를 탐색하고 80초 퀴즈를 풀어 유물을 수집하세요!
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
                    onClick={() =>
                      setSelectedInventoryItemId(isSelected ? null : obj.objectId)
                    }
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '8px 12px',
                      backgroundColor: isSelected
                        ? 'rgba(185, 154, 94, 0.3)'
                        : isPlaced
                        ? '#141418'
                        : '#252530',
                      border: `1.5px solid ${isSelected ? '#B99A5E' : isPlaced ? '#3A3A4A' : '#444455'}`,
                      borderRadius: '6px',
                      color: isPlaced ? '#777785' : '#F4F0E8',
                      fontSize: '0.82rem',
                      fontWeight: 500,
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      opacity: isPlaced ? 0.6 : 1,
                    }}
                  >
                    <span>{obj.category === 'FIGURE' ? '👤' : '🏺'}</span>
                    <span>{obj.nameKo}</span>
                    {isPlaced && <span style={{ fontSize: '0.7rem' }}>(제단 배치됨)</span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 검증 결과 피드백 배너 */}
        {lastAltarResult && (
          <div
            style={{
              padding: '12px 16px',
              borderRadius: '8px',
              backgroundColor: lastAltarResult.isFullyCorrect
                ? 'rgba(78, 159, 110, 0.15)'
                : 'rgba(200, 82, 75, 0.15)',
              border: `1px solid ${lastAltarResult.isFullyCorrect ? '#4E9F6E' : '#C8524B'}`,
              color: lastAltarResult.isFullyCorrect ? '#7FD8A2' : '#ECA39D',
              fontSize: '0.9rem',
              lineHeight: 1.5,
            }}
          >
            {lastAltarResult.message}
          </div>
        )}

        {/* 하단 검증 및 닫기 버튼 */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: '0.85rem', color: '#A39E93' }}>
            현재 봉안 상태: <strong>{altarSlots.filter((s) => s !== null).length} / 10</strong> 칸
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              onClick={handleVerify}
              style={{
                padding: '12px 28px',
                backgroundColor: '#B99A5E',
                color: '#0D0D0F',
                border: 'none',
                borderRadius: '6px',
                fontSize: '0.98rem',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 0 20px rgba(185, 154, 94, 0.35)',
                transition: 'all 0.2s',
              }}
            >
              제단 봉안 검증하기 🏛️
            </button>
            <button
              type="button"
              onClick={closeModal}
              style={{
                padding: '12px 20px',
                backgroundColor: 'transparent',
                color: '#A39E93',
                border: '1px solid #33333E',
                borderRadius: '6px',
                fontSize: '0.9rem',
                cursor: 'pointer',
              }}
            >
              닫기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
