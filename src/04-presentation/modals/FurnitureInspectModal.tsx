// 배치 가구·사물 수색 및 단서 조사 모달 (은닉 유물·재료 수거, 칠판 시대 요약, 게시판 구역별 단서 현황)

import { useEffect, useRef } from 'react';
import { useGameStore } from '../../02-application/stores/useGameStore';
import type { RecipeScrollData } from '../../02-application/use-cases/SpawnStageObjectsUseCase';
import { ERAS_SEED } from '../../03-infrastructure/storage/seed-eras';
import type { HistoricalObject } from '../../01-domain/entities/HistoricalObject';
import { getMaskedHistoricalTitle } from '../../01-domain/entities/HistoricalObject';
import type { CraftingMaterial } from '../../01-domain/entities/CraftingRecipe';
import { soundService } from '../audio/SoundService';

function getMaterialBadge(mat: CraftingMaterial): { code: string; label: string; color: string } {
  if (mat.type === 'ROD') {
    if (mat.name.includes('장작') || mat.name.includes('자작나무')) {
      return { code: 'LOG', label: '자작나무 장작 · 지지대', color: '#EADBC4' };
    }
    return { code: 'WOOD', label: '목재 가지 · 지지대', color: '#DDA853' };
  }
  if (mat.type === 'CORD') {
    return { code: 'CORD', label: '결속 매듭 재료', color: '#7FD8A2' };
  }
  return { code: 'CORE', label: '자성 광물 코어', color: '#7CC4FA' };
}

export function FurnitureInspectModal() {
  const activeFurniture = useGameStore((s) => s.activeFurniture);
  const roomLayout = useGameStore((s) => s.roomLayout);
  const currentStage = useGameStore((s) => s.currentStage);
  const isMuted = useGameStore((s) => s.isMuted);
  const collectFromFurniture = useGameStore((s) => s.collectFromFurniture);
  const startQuizFromFurniture = useGameStore((s) => s.startQuizFromFurniture);
  const closeModal = useGameStore((s) => s.closeModal);

  const readyAtRef = useRef<number>(0);

  useEffect(() => {
    readyAtRef.current = Date.now() + 150;
  }, [activeFurniture?.id]);

  // 키보드 단축키 ([V] / [Space] / [Enter] 즉시 수거·퀴즈 진입·닫기)
  useEffect(() => {
    if (!activeFurniture) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (Date.now() < readyAtRef.current) return;

      const isActionKey =
        e.code === 'KeyV' ||
        e.key.toLowerCase() === 'v' ||
        e.key === 'ㅍ' ||
        e.code === 'Space' ||
        e.code === 'Enter';

      if (!isActionKey) return;
      e.preventDefault();
      e.stopPropagation();

      const payload = activeFurniture.hiddenPayload;
      if (payload && !payload.isCollected) {
        if (
          payload.payloadType === 'CRAFTING_MATERIAL' ||
          payload.payloadType === 'CRAFTING_RECIPE'
        ) {
          if (!isMuted) {
            if (payload.payloadType === 'CRAFTING_RECIPE') {
              soundService.playBookPageTurn();
            } else {
              soundService.playItemPickup();
            }
          }
          collectFromFurniture(activeFurniture.id);
        } else {
          startQuizFromFurniture(activeFurniture.id);
        }
      } else {
        closeModal();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeFurniture,
    isMuted,
    collectFromFurniture,
    startQuizFromFurniture,
    closeModal,
  ]);

  if (!activeFurniture || !roomLayout || !currentStage) return null;

  // 구역별 미수집 단서(가구 은닉 + 바닥 은닉) 계산 헬퍼
  const countRemainingInZones = (roomIds: string[]): number => {
    const idSet = new Set(roomIds);
    let count = 0;

    for (const f of roomLayout.allFurniture) {
      if (idSet.has(f.roomId) && f.hiddenPayload && !f.hiddenPayload.isCollected) {
        count++;
      }
    }
    for (const p of roomLayout.placedObjects) {
      if (
        idSet.has(p.roomId) &&
        (p.type === 'HISTORICAL_OBJECT' ||
          p.type === 'CRAFTING_MATERIAL' ||
          p.type === 'CRAFTING_RECIPE') &&
        !p.isCollected
      ) {
        count++;
      }
    }
    return count;
  };

  const currentZoneIds =
    activeFurniture.roomId === 'CORRIDOR' || activeFurniture.roomId === 'LOBBY'
      ? ['CORRIDOR', 'LOBBY']
      : [activeFurniture.roomId];
  const zoneRemaining = countRemainingInZones(currentZoneIds);

  const eraInfo = ERAS_SEED.find((e) => e.eraId === currentStage.eraId);
  const payload = activeFurniture.hiddenPayload;
  const hasActiveDiscovery = Boolean(payload && !payload.isCollected);

  const handleCollectClick = () => {
    if (!isMuted) soundService.playItemPickup();
    collectFromFurniture(activeFurniture.id);
  };

  const handleStartQuizClick = () => {
    startQuizFromFurniture(activeFurniture.id);
  };

  // 로비 종합 게시판용 구역 요약 목록 (미발견 제작대·제단 성소는 직접 탐색 전까지 비공개)
  const isAltarDiscovered = Boolean(
    roomLayout.placedObjects.find((p) => p.id === 'ALTAR')?.isDiscovered
  );
  const isWorkbenchDiscovered = Boolean(
    roomLayout.placedObjects.find((p) => p.id === 'WORKBENCH')?.isDiscovered
  );
  const zoneSummaries =
    activeFurniture.type === 'NOTICE_BOARD'
      ? [
          ...roomLayout.rooms.map((r) => {
            const containers = r.furniture.filter((f) => f.isContainer);
            const searchedCount = containers.filter((f) => f.isSearched).length;
            const isUndiscoveredLandmark =
              (r.id === 'ROOM_CORE_ALTAR' && !isAltarDiscovered) ||
              (r.id === 'ROOM_CORE_WORKSHOP' && !isWorkbenchDiscovered);
            return {
              id: r.id,
              label: isUndiscoveredLandmark ? '??? 미탐사 구역' : r.shortLabel,
              remaining: countRemainingInZones([r.id]),
              searchedCount,
              totalContainers: containers.length,
            };
          }),
          (() => {
            const containers = roomLayout.corridorFurniture.filter((f) => f.isContainer);
            const searchedCount = containers.filter((f) => f.isSearched).length;
            return {
              id: 'CORRIDOR_LOBBY',
              label: '중앙 복도 & 로비',
              remaining: countRemainingInZones(['CORRIDOR', 'LOBBY']),
              searchedCount,
              totalContainers: containers.length,
            };
          })(),
        ]
      : [];

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(5, 5, 8, 0.84)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 95,
        padding: '16px',
      }}
    >
      <div
        className="vault-panel vault-panel-ornate"
        style={{
          width: '100%',
          maxWidth: activeFurniture.type === 'NOTICE_BOARD' ? '680px' : '560px',
          maxHeight: '88vh',
          overflowY: 'auto',
          borderColor: hasActiveDiscovery ? '#ECC94B' : '#09090D',
          padding: '24px 26px',
          color: '#F4F0E8',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        {/* 1. 상단 사물 헤더 */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '46px',
                height: '46px',
                borderRadius: '10px',
                backgroundColor: '#202026',
                border: '1px solid rgba(185, 154, 94, 0.35)',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                fontSize: '1.5rem',
                flexShrink: 0,
              }}
            >
              {activeFurniture.icon}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span
                  style={{
                    fontSize: '0.72rem',
                    padding: '2px 8px',
                    backgroundColor: 'rgba(185, 154, 94, 0.16)',
                    border: '1px solid rgba(185, 154, 94, 0.35)',
                    borderRadius: '4px',
                    color: '#E8C582',
                    fontWeight: 700,
                  }}
                >
                  📍 {activeFurniture.roomName}
                </span>
                <span style={{ fontSize: '0.76rem', color: '#A39E93' }}>
                  {activeFurniture.inspectSubtitle}
                </span>
              </div>
              <h2 style={{ margin: '4px 0 0 0', fontSize: '1.25rem', fontWeight: 700 }}>
                {activeFurniture.name}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={closeModal}
            style={{
              backgroundColor: 'transparent',
              border: '1px solid #2A2A32',
              borderRadius: '6px',
              color: '#A39E93',
              padding: '4px 10px',
              fontSize: '0.82rem',
              cursor: 'pointer',
            }}
          >
            닫기 [ESC]
          </button>
        </div>

        {/* 2. 조사 묘사 텍스트 */}
        <div
          style={{
            backgroundColor: '#202026',
            borderRadius: '8px',
            borderLeft: '3px solid #64563D',
            padding: '12px 15px',
            fontSize: '0.92rem',
            color: '#E0DDD5',
            lineHeight: 1.6,
          }}
        >
          {activeFurniture.inspectDescription}
        </div>

        {/* 3-A. 칠판(BLACKBOARD): 시대 핵심 요약 & 해당 교실 잔여 단서 */}
        {activeFurniture.type === 'BLACKBOARD' && (
          <div
            style={{
              backgroundColor: '#162720',
              border: '1.5px solid #6B5335',
              borderRadius: '10px',
              padding: '16px 18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#E8C582' }}>
              📋 [칠판 판서] {currentStage.stageTitle}
            </div>
            {eraInfo && (
              <div style={{ fontSize: '0.88rem', color: '#D7EAE0', lineHeight: 1.6 }}>
                • <strong>시대 핵심:</strong> {eraInfo.descriptionSummary}
              </div>
            )}
            <div style={{ fontSize: '0.85rem', color: '#B7D4C5', lineHeight: 1.55 }}>
              • <strong>탐사 기록:</strong> {currentStage.briefingLore}
            </div>
            <div
              style={{
                marginTop: '4px',
                padding: '8px 12px',
                backgroundColor: 'rgba(13, 13, 15, 0.55)',
                borderRadius: '6px',
                fontSize: '0.84rem',
                color: zoneRemaining > 0 ? '#E8C582' : '#7FD8A2',
                fontWeight: 600,
              }}
            >
              {zoneRemaining > 0
                ? `🔍 교실 단서 메모: 이 교실(${activeFurniture.roomName})의 가구·구석에 아직 회수하지 않은 단서가 ${zoneRemaining}개 남아 있습니다.`
                : `✓ 교실 단서 메모: ${activeFurniture.roomName}의 모든 은닉 단서를 완벽히 회수했습니다!`}
            </div>
          </div>
        )}

        {/* 3-B. 로비 종합 안내 게시판(NOTICE_BOARD): 전 구역 잔여 단서 현황 */}
        {activeFurniture.type === 'NOTICE_BOARD' && (
          <div
            style={{
              backgroundColor: '#202026',
              border: '1px solid rgba(185, 154, 94, 0.3)',
              borderRadius: '10px',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            {/* 로비 종합 안내 게시판용 구역 현황 헤더 */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="font-serif-kr" style={{ fontSize: '0.94rem', fontWeight: 700, color: '#E8C582' }}>
                ◆ 12밀실 및 회랑 구역별 잔여 단서 현황
              </span>
              <span style={{ fontSize: '0.76rem', color: '#A39E93' }}>
                각 밀실의 진열장·금고·보관함을 수색하세요
              </span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '8px',
              }}
            >
              {zoneSummaries.map((z) => {
                const cleared = z.remaining === 0;
                return (
                  <div
                    key={z.id}
                    style={{
                      backgroundColor: '#17171B',
                      border: `1px solid ${cleared ? 'rgba(78, 159, 110, 0.45)' : '#2A2A32'}`,
                      borderRadius: '8px',
                      padding: '10px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                    }}
                  >
                    <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#F4F0E8' }}>
                      {z.label}
                    </div>
                    <div
                      style={{
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        color: cleared ? '#7FD8A2' : '#D49B35',
                      }}
                    >
                      {cleared ? '✓ 모두 회수됨' : `🔍 남은 단서 ${z.remaining}개`}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: '#A39E93' }}>
                      가구 수색: {z.searchedCount} / {z.totalContainers}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 3-B2. 음수대·휴식 벤치·침상 조사 시 활력(스태미나) 회복 & 버프 안내 */}
        {(activeFurniture.type === 'WATER_COOLER' ||
          activeFurniture.type === 'BENCH' ||
          activeFurniture.type === 'BED') && (
          <div
            style={{
              background:
                'linear-gradient(90deg, rgba(45, 138, 120, 0.2) 0%, rgba(20, 32, 34, 0.9) 100%)',
              border: '1px solid rgba(95, 212, 196, 0.5)',
              borderRadius: '10px',
              padding: '13px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
              <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#7CE8D8' }}>
                ⚡ 활력 재충전 완료 · 스태미나 100% 회복
              </span>
              <span style={{ fontSize: '0.78rem', color: '#C6F6EA' }}>
                18초 동안 질주(Shift)·순간 도약(Q)·점프(Space) 스태미나 소모량이 절반으로 감소합니다.
              </span>
            </div>
            <span
              className="font-cinzel"
              style={{
                fontSize: '0.7rem',
                fontWeight: 700,
                padding: '4px 9px',
                borderRadius: '4px',
                backgroundColor: 'rgba(95, 212, 196, 0.18)',
                border: '1px solid rgba(95, 212, 196, 0.45)',
                color: '#A7F3E6',
                flexShrink: 0,
              }}
            >
              BUFF 18s
            </span>
          </div>
        )}

        {/* 3-C. 가구 내부에서 은닉 아이템을 발견한 경우 */}
        {payload && !payload.isCollected && (
          <div
            style={{
              backgroundColor: 'rgba(185, 154, 94, 0.1)',
              border: '1.5px solid #B99A5E',
              borderRadius: '10px',
              padding: '18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  color: '#0D0D0F',
                  backgroundColor: '#C8A86B',
                  padding: '3px 10px',
                  borderRadius: '4px',
                  letterSpacing: '0.04em',
                }}
              >
                ◆ 은닉 물품 발견
              </span>
              <span style={{ fontSize: '0.78rem', color: '#E8C582' }}>
                사물 내부 깊숙한 곳에 보관되어 있었습니다
              </span>
            </div>

            {payload.payloadType === 'CRAFTING_RECIPE' ? (
              (() => {
                const rec = payload.data as RecipeScrollData;
                return (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div
                        className="font-cinzel"
                        style={{
                          width: '44px',
                          height: '44px',
                          borderRadius: '6px',
                          backgroundColor: 'rgba(200, 168, 107, 0.16)',
                          border: '1px solid #C8A86B',
                          color: '#F3DFA2',
                          fontSize: '0.68rem',
                          fontWeight: 700,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        SCROLL
                      </div>
                      <div>
                        <div style={{ fontSize: '0.78rem', color: '#E8C582', fontWeight: 700 }}>
                          [공작 조합법 도면 발견] · 제작 조작창 해금 기록
                        </div>
                        <div className="font-serif-kr" style={{ fontSize: '1.15rem', fontWeight: 800, color: '#F4F0E8' }}>
                          {rec.name}
                        </div>
                      </div>
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#D4D0C7', lineHeight: 1.55 }}>
                      미궁의 도구 제작대를 직접 찾아가 지지대·결속끈·자석을 결합하는 정확한 좌·우 드래그 배치 순서가 기록된 비전 도면입니다.
                      <br />
                      <span style={{ color: '#E8C582', fontSize: '0.8rem' }}>
                        ※ 습득 즉시 2단계 인양 도구 조합법이 해금됩니다.
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn-imperial"
                      onClick={() => {
                        if (!isMuted) soundService.playBookPageTurn();
                        collectFromFurniture(activeFurniture.id);
                      }}
                      style={{ width: '100%', padding: '12px 18px', fontSize: '0.92rem' }}
                    >
                      조합법 도면 습득 및 열람하기 [V / Enter]
                    </button>
                  </>
                );
              })()
            ) : payload.payloadType === 'CRAFTING_MATERIAL' ? (
              (() => {
                const mat = payload.data as CraftingMaterial;
                const badge = getMaterialBadge(mat);
                return (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div
                        className="font-cinzel"
                        style={{
                          width: '44px',
                          height: '44px',
                          borderRadius: '6px',
                          backgroundColor: 'rgba(20, 20, 28, 0.9)',
                          border: `1px solid ${badge.color}`,
                          color: badge.color,
                          fontSize: '0.68rem',
                          fontWeight: 700,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {badge.code}
                      </div>
                      <div>
                        <div style={{ fontSize: '0.78rem', color: badge.color, fontWeight: 700 }}>
                          [{badge.label}] 도구 제작 재료
                        </div>
                        <div className="font-serif-kr" style={{ fontSize: '1.15rem', fontWeight: 800, color: '#F4F0E8' }}>
                          {mat.name}
                        </div>
                      </div>
                    </div>
                    <div style={{ fontSize: '0.84rem', color: '#A39E93', lineHeight: 1.5 }}>
                      {mat.crypticHint}
                    </div>
                    <button
                      type="button"
                      className="btn-imperial"
                      onClick={handleCollectClick}
                      style={{ width: '100%', padding: '12px 18px', fontSize: '0.92rem' }}
                    >
                      소지품에 수거하기 [V / Enter]
                    </button>
                  </>
                );
              })()
            ) : (
              (() => {
                const obj = payload.data as HistoricalObject;
                return (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div
                        className="font-cinzel"
                        style={{
                          width: '44px',
                          height: '44px',
                          borderRadius: '6px',
                          backgroundColor: 'rgba(200, 168, 107, 0.14)',
                          border: '1px solid #C8A86B',
                          color: '#E8C582',
                          fontSize: '0.68rem',
                          fontWeight: 700,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {obj.category === 'FIGURE' ? 'FIGURE' : 'RELIC'}
                      </div>
                      <div>
                        <div style={{ fontSize: '0.78rem', color: '#E8C582', fontWeight: 700 }}>
                          {obj.category === 'FIGURE' ? '[미감정 역사 인물 사료]' : '[미감정 시대 보물 발견]'} · 80초 감정 필요
                        </div>
                        <div className="font-serif-kr" style={{ fontSize: '1.15rem', fontWeight: 800, color: '#F4F0E8' }}>
                          ??? — {getMaskedHistoricalTitle(obj.category)}
                        </div>
                      </div>
                    </div>
                    <div style={{ fontSize: '0.84rem', color: '#D4D0C7', lineHeight: 1.5 }}>
                      진정한 이름이 가려진 미감정 보물입니다. 80초 제한 시간 내에 역사 감정 퀴즈를 맞히면 이 유물의 진짜 이름이 공개되며 소지품에 등록됩니다.
                    </div>
                    <button
                      type="button"
                      className="btn-imperial"
                      onClick={handleStartQuizClick}
                      style={{ width: '100%', padding: '12px 18px', fontSize: '0.92rem' }}
                    >
                      역사 감정 퀴즈 시작하기 [V / Enter]
                    </button>
                  </>
                );
              })()
            )}
          </div>
        )}

        {/* 3-D. 이미 회수한 가구이거나 빈 가구인 경우 */}
        {activeFurniture.isContainer && (!payload || payload.isCollected) && (
          <div
            style={{
              backgroundColor: '#141418',
              border: '1px solid #2A2A32',
              borderRadius: '8px',
              padding: '14px 16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            {payload?.isCollected ? (
              <div style={{ fontSize: '0.88rem', color: '#7FD8A2', fontWeight: 600 }}>
                ✓ 이미 이 사물에서 [{payload.name}]을(를) 회수했습니다.
              </div>
            ) : (
              <div style={{ fontSize: '0.88rem', color: '#A39E93' }}>
                안쪽까지 꼼꼼히 뒤져보았지만 숨겨진 유물이나 조합 재료는 없었습니다.
              </div>
            )}

            <div
              style={{
                fontSize: '0.8rem',
                color: zoneRemaining > 0 ? '#D49B35' : '#7FD8A2',
                borderTop: '1px solid #22222A',
                paddingTop: '8px',
              }}
            >
              {zoneRemaining > 0
                ? `💡 구역 수색 힌트: 현재 구역(${activeFurniture.roomName})에 아직 찾지 못한 단서가 ${zoneRemaining}개 남아 있습니다.`
                : `✓ 구역 수색 완료: ${activeFurniture.roomName} 구역의 모든 단서를 이미 회수했습니다.`}
            </div>
          </div>
        )}

        {/* 하단 닫기 버튼 (미수거 아이템이 없을 때 기본 액션 안내) */}
        {!hasActiveDiscovery && (
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={closeModal}
              style={{
                padding: '9px 20px',
                backgroundColor: '#26262E',
                border: '1px solid rgba(185, 154, 94, 0.35)',
                borderRadius: '8px',
                color: '#F4F0E8',
                fontSize: '0.88rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              확인 후 탐색 계속하기 [V / Space / ESC]
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
