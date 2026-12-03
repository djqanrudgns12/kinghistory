// 배치 가구·사물 수색 및 단서 조사 모달 (은닉 유물·재료 수거, 칠판 시대 요약, 게시판 구역별 단서 현황, 과학 실험대 시료 배합 실험)

import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../02-application/stores/useGameStore';
import type { RecipeScrollData } from '../../02-application/use-cases/SpawnStageObjectsUseCase';
import { ERAS_SEED } from '../../03-infrastructure/storage/seed-eras';
import type { HistoricalObject } from '../../01-domain/entities/HistoricalObject';
import { getMaskedHistoricalTitle } from '../../01-domain/entities/HistoricalObject';
import type { CraftingMaterial } from '../../01-domain/entities/CraftingRecipe';
import {
  LAB_EXPERIMENTS,
  LAB_REAGENTS,
  findLabExperiment,
  getLabReagentById,
  type LabReagentId,
} from '../../01-domain/entities/LabExperiment';
import {
  SECRET_ROOM_26_QUIZ,
  SECRET_ROOM_26_REWARD_ID,
  SECRET_ROOM_26_REWARD_IMAGE,
  SECRET_ROOM_26_REWARD_NAME,
} from '../../01-domain/constants/secretRoom26Reward';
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
  const session = useGameStore((s) => s.session);
  const isMuted = useGameStore((s) => s.isMuted);
  const completedExperimentIds = useGameStore((s) => s.completedExperimentIds);
  const lastExperimentResult = useGameStore((s) => s.lastExperimentResult);
  const collectFromFurniture = useGameStore((s) => s.collectFromFurniture);
  const startQuizFromFurniture = useGameStore((s) => s.startQuizFromFurniture);
  const runLabExperiment = useGameStore((s) => s.runLabExperiment);
  const claimSecretRoom26Reward = useGameStore((s) => s.claimSecretRoom26Reward);
  const closeModal = useGameStore((s) => s.closeModal);

  const [reagentSlotA, setReagentSlotA] = useState<LabReagentId | null>(null);
  const [reagentSlotB, setReagentSlotB] = useState<LabReagentId | null>(null);
  const [isLabReacting, setIsLabReacting] = useState(false);
  const [secret26SelectedOption, setSecret26SelectedOption] = useState<'A' | 'B' | 'C' | 'D' | null>(null);
  const [secret26WrongAttempt, setSecret26WrongAttempt] = useState(false);
  const [secret26JustWon, setSecret26JustWon] = useState(false);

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

      // 실험대·26번방 비밀 금고에서는 미수거 아이템이 없을 때 실수로 Space/Enter로 창이 닫히지 않도록 보호 ([V] 또는 [ESC]로 닫기)
      const payload = activeFurniture.hiddenPayload;
      const isInteractivePanelWithoutPayload =
        (activeFurniture.type === 'LAB_COUNTER' || activeFurniture.id === 'fc_secret26_safe') &&
        (!payload || payload.isCollected);
      if (isInteractivePanelWithoutPayload && (e.code === 'Space' || e.code === 'Enter')) {
        return;
      }

      e.preventDefault();
      e.stopPropagation();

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

  const isSecret26Safe = activeFurniture.id === 'fc_secret26_safe';
  const hasSecret26Reward = Boolean(
    session?.inventory.some(
      (i) => i.itemId === SECRET_ROOM_26_REWARD_ID || i.itemType === 'SECRET_REWARD'
    )
  );

  const handleSubmitSecret26Answer = () => {
    if (!secret26SelectedOption) return;
    if (secret26SelectedOption === SECRET_ROOM_26_QUIZ.correctKey) {
      setSecret26WrongAttempt(false);
      setSecret26JustWon(true);
      claimSecretRoom26Reward();
    } else {
      setSecret26WrongAttempt(true);
      if (!isMuted) soundService.playQuizWrong();
    }
  };

  const isLabCounter = activeFurniture.type === 'LAB_COUNTER';
  const selectedReagentA = getLabReagentById(reagentSlotA);
  const selectedReagentB = getLabReagentById(reagentSlotB);
  const previewFormula = findLabExperiment(reagentSlotA, reagentSlotB);
  const isPreviewAlreadyDiscovered = Boolean(
    previewFormula && completedExperimentIds.includes(previewFormula.id)
  );

  const handleSelectReagent = (id: LabReagentId) => {
    if (reagentSlotA === id) {
      setReagentSlotA(null);
      return;
    }
    if (reagentSlotB === id) {
      setReagentSlotB(null);
      return;
    }
    if (!reagentSlotA) {
      setReagentSlotA(id);
    } else if (!reagentSlotB) {
      setReagentSlotB(id);
    } else {
      setReagentSlotB(id);
    }
  };

  const handleRunExperiment = () => {
    if (!reagentSlotA || !reagentSlotB || isLabReacting) return;
    setIsLabReacting(true);
    runLabExperiment(reagentSlotA, reagentSlotB);
    window.setTimeout(() => {
      setIsLabReacting(false);
    }, 380);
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
        overflowY: 'auto',
        overscrollBehavior: 'contain',
        touchAction: 'pan-y',
      }}
    >
      <div
        className="vault-panel vault-panel-ornate"
        style={{
          width: '100%',
          maxWidth:
            activeFurniture.type === 'NOTICE_BOARD' || activeFurniture.type === 'LAB_COUNTER'
              ? '720px'
              : '560px',
          maxHeight: '88dvh',
          overflowY: 'auto',
          overscrollBehavior: 'contain',
          WebkitOverflowScrolling: 'touch',
          touchAction: 'pan-y',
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

        {/* 3-B3. 과학 실험대(LAB_COUNTER): 5종 시료 배합 인터랙티브 과학 실험실 */}
        {isLabCounter && (
          <div
            style={{
              background:
                'linear-gradient(165deg, rgba(16, 36, 40, 0.92) 0%, rgba(18, 20, 30, 0.96) 100%)',
              border: '1.5px solid rgba(79, 209, 197, 0.55)',
              borderRadius: '10px',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '8px',
              }}
            >
              <div>
                <div
                  className="font-serif-kr"
                  style={{ fontSize: '0.98rem', fontWeight: 800, color: '#7CE8D8' }}
                >
                  ⚗️ 황실 과학 실험대 · 시료 배합 반응기
                </div>
                <div style={{ fontSize: '0.75rem', color: '#A3B8B4', marginTop: '2px' }}>
                  서로 다른 시료 2종을 선택해 합성·분광 해독·레이더·활력 비약·결정 정련 실험을 수행하세요
                </div>
              </div>
              <span
                className="font-cinzel tabular-nums"
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  padding: '4px 10px',
                  borderRadius: '4px',
                  backgroundColor: 'rgba(79, 209, 197, 0.14)',
                  border: '1px solid rgba(79, 209, 197, 0.45)',
                  color: '#A7F3E6',
                }}
              >
                실험 도감 {completedExperimentIds.length} / {LAB_EXPERIMENTS.length}
              </span>
            </div>

            {/* 5종 시료 선택 트레이 */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(118px, 1fr))',
                gap: '8px',
              }}
            >
              {LAB_REAGENTS.map((reagent) => {
                const inSlotA = reagentSlotA === reagent.id;
                const inSlotB = reagentSlotB === reagent.id;
                const isSelected = inSlotA || inSlotB;
                return (
                  <button
                    key={reagent.id}
                    type="button"
                    onClick={() => handleSelectReagent(reagent.id)}
                    style={{
                      position: 'relative',
                      padding: '10px 8px',
                      borderRadius: '6px',
                      border: `1.5px solid ${isSelected ? reagent.color : 'rgba(255,255,255,0.12)'}`,
                      background: isSelected
                        ? `linear-gradient(180deg, ${reagent.glowColor} 0%, rgba(16, 18, 26, 0.94) 100%)`
                        : 'rgba(14, 16, 24, 0.85)',
                      color: '#F4F0E8',
                      cursor: 'pointer',
                      textAlign: 'left',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '3px',
                      transition: 'transform 100ms ease, border-color 120ms ease',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span style={{ fontSize: '1.15rem' }}>{reagent.icon}</span>
                      <span
                        className="font-cinzel"
                        style={{
                          fontSize: '0.64rem',
                          fontWeight: 700,
                          color: isSelected ? '#0D0D0F' : reagent.color,
                          backgroundColor: isSelected ? reagent.color : 'rgba(255,255,255,0.06)',
                          padding: '1px 6px',
                          borderRadius: '3px',
                        }}
                      >
                        {inSlotA ? '시료 A' : inSlotB ? '시료 B' : reagent.code}
                      </span>
                    </div>
                    <strong style={{ fontSize: '0.79rem', color: '#F7F3EA' }}>
                      {reagent.shortName}
                    </strong>
                    <span style={{ fontSize: '0.67rem', color: '#A39E93', lineHeight: 1.3 }}>
                      {reagent.subtitle}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* 배합 슬롯 A + B 및 실험 실행 바 */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '10px',
                padding: '12px',
                borderRadius: '8px',
                backgroundColor: 'rgba(10, 12, 18, 0.78)',
                border: `1px solid ${
                  isLabReacting
                    ? '#FAF089'
                    : previewFormula
                    ? previewFormula.reactionColor
                    : 'rgba(185, 154, 94, 0.25)'
                }`,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  flex: '1 1 260px',
                  flexWrap: 'wrap',
                }}
              >
                <button
                  type="button"
                  onClick={() => setReagentSlotA(null)}
                  style={{
                    flex: '1 1 110px',
                    minHeight: '42px',
                    padding: '6px 10px',
                    borderRadius: '6px',
                    border: `1.5px dashed ${selectedReagentA ? selectedReagentA.color : '#4A5568'}`,
                    backgroundColor: selectedReagentA
                      ? 'rgba(30, 36, 48, 0.9)'
                      : 'rgba(18, 20, 28, 0.65)',
                    color: selectedReagentA ? '#F7F3EA' : '#7D8590',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: selectedReagentA ? 'pointer' : 'default',
                  }}
                >
                  {selectedReagentA
                    ? `${selectedReagentA.icon} ${selectedReagentA.shortName}`
                    : '① 시료 A 선택'}
                </button>

                <span style={{ fontSize: '1rem', fontWeight: 800, color: '#7CE8D8' }}>+</span>

                <button
                  type="button"
                  onClick={() => setReagentSlotB(null)}
                  style={{
                    flex: '1 1 110px',
                    minHeight: '42px',
                    padding: '6px 10px',
                    borderRadius: '6px',
                    border: `1.5px dashed ${selectedReagentB ? selectedReagentB.color : '#4A5568'}`,
                    backgroundColor: selectedReagentB
                      ? 'rgba(30, 36, 48, 0.9)'
                      : 'rgba(18, 20, 28, 0.65)',
                    color: selectedReagentB ? '#F7F3EA' : '#7D8590',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: selectedReagentB ? 'pointer' : 'default',
                  }}
                >
                  {selectedReagentB
                    ? `${selectedReagentB.icon} ${selectedReagentB.shortName}`
                    : '② 시료 B 선택'}
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  className="btn-imperial"
                  disabled={!previewFormula || isLabReacting}
                  onClick={handleRunExperiment}
                  style={{
                    padding: '9px 16px',
                    fontSize: '0.84rem',
                    minHeight: '42px',
                  }}
                >
                  {isLabReacting
                    ? '⚗️ 반응 중...'
                    : isPreviewAlreadyDiscovered
                    ? '⚗️ 실험 재현'
                    : '⚗️ 실험 실행'}
                </button>
                {(reagentSlotA || reagentSlotB) && (
                  <button
                    type="button"
                    className="btn-obsidian"
                    onClick={() => {
                      setReagentSlotA(null);
                      setReagentSlotB(null);
                    }}
                    style={{ padding: '9px 10px', fontSize: '0.74rem', minHeight: '42px' }}
                  >
                    초기화
                  </button>
                )}
              </div>

              {previewFormula && (
                <div
                  style={{
                    width: '100%',
                    paddingTop: '6px',
                    borderTop: '1px solid rgba(255,255,255,0.08)',
                    fontSize: '0.76rem',
                    color: isPreviewAlreadyDiscovered ? '#A7F3E6' : '#FAF089',
                    display: 'flex',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '6px',
                  }}
                >
                  <span>
                    {isPreviewAlreadyDiscovered
                      ? `✓ 확인된 실험식: [${previewFormula.title}] — ${previewFormula.effectSummary}`
                      : `✨ 미확인 반응 감지! 실험 실행 시 신규 실험 발견 보너스 (+${previewFormula.firstDiscoveryShards}💎) 획득`}
                  </span>
                </div>
              )}
            </div>

            {/* 최근 실험 결과 카드 */}
            {lastExperimentResult && (
              <div
                style={{
                  backgroundColor: 'rgba(18, 28, 34, 0.9)',
                  border: `1.5px solid ${lastExperimentResult.experiment.reactionColor}`,
                  borderRadius: '8px',
                  padding: '12px 14px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '8px',
                    flexWrap: 'wrap',
                  }}
                >
                  <strong
                    style={{
                      fontSize: '0.86rem',
                      color: lastExperimentResult.experiment.reactionColor,
                    }}
                  >
                    {lastExperimentResult.headline}
                  </strong>
                  <span
                    style={{
                      fontSize: '0.68rem',
                      padding: '2px 7px',
                      borderRadius: '4px',
                      backgroundColor: 'rgba(255,255,255,0.08)',
                      color: '#E8C582',
                    }}
                  >
                    {lastExperimentResult.experiment.categoryLabel}
                  </span>
                </div>
                <div style={{ fontSize: '0.81rem', color: '#F4F0E8', lineHeight: 1.5 }}>
                  {lastExperimentResult.detailMessage}
                </div>
                <div
                  style={{
                    fontSize: '0.74rem',
                    color: '#B8C4C2',
                    lineHeight: 1.48,
                    borderTop: '1px solid rgba(255,255,255,0.08)',
                    paddingTop: '6px',
                  }}
                >
                  📖 <strong>역사 과학 원리:</strong>{' '}
                  {lastExperimentResult.experiment.historicalScienceNote}
                </div>
              </div>
            )}

            {/* 10종 실험 도감 칩 (발견한 실험 클릭 시 즉시 슬롯 세팅) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ fontSize: '0.72rem', color: '#8FB8B2', fontWeight: 700 }}>
                📋 실험 기록 도감 (발견한 실험을 클릭하면 시료가 자동 장착됩니다)
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(195px, 1fr))',
                  gap: '6px',
                }}
              >
                {LAB_EXPERIMENTS.map((exp) => {
                  const done = completedExperimentIds.includes(exp.id);
                  const rA = getLabReagentById(exp.reagents[0]);
                  const rB = getLabReagentById(exp.reagents[1]);
                  return (
                    <button
                      key={exp.id}
                      type="button"
                      onClick={() => {
                        if (done) {
                          setReagentSlotA(exp.reagents[0]);
                          setReagentSlotB(exp.reagents[1]);
                        }
                      }}
                      style={{
                        textAlign: 'left',
                        padding: '7px 9px',
                        borderRadius: '6px',
                        border: `1px solid ${
                          done ? 'rgba(79, 209, 197, 0.4)' : 'rgba(255,255,255,0.08)'
                        }`,
                        backgroundColor: done
                          ? 'rgba(20, 38, 42, 0.85)'
                          : 'rgba(14, 15, 22, 0.6)',
                        color: done ? '#E6F7F4' : '#7F8690',
                        cursor: done ? 'pointer' : 'default',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '2px',
                      }}
                      title={done ? exp.effectSummary : exp.undiscoveredHint}
                    >
                      <span style={{ fontSize: '0.73rem', fontWeight: 700 }}>
                        {done ? `✓ ${exp.title}` : `🔒 미발견 실험식`}
                      </span>
                      <span style={{ fontSize: '0.66rem', color: done ? '#8CE0D4' : '#6A717B' }}>
                        {done
                          ? `${rA?.icon ?? ''}${rA?.shortName ?? ''} + ${rB?.icon ?? ''}${rB?.shortName ?? ''}`
                          : exp.undiscoveredHint}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* 3-B4. 26번방(비밀의 방) 황실 비보 금고: 비밀 문제 & 특별 이미지 보상 */}
        {isSecret26Safe && (
          <div
            style={{
              background:
                'linear-gradient(160deg, rgba(40, 22, 62, 0.94) 0%, rgba(16, 14, 26, 0.98) 100%)',
              border: `1.5px solid ${hasSecret26Reward ? '#F6E05E' : '#B794F4'}`,
              borderRadius: '10px',
              padding: '18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}
          >
            {hasSecret26Reward ? (
              <>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '8px',
                  }}
                >
                  <span
                    className="font-serif-kr"
                    style={{ fontSize: '1.02rem', fontWeight: 800, color: '#FAF089' }}
                  >
                    🏆 {secret26JustWon ? '26번방 비밀 문제 정답! 특별 보상 획득!' : '26번방 비밀 보상 획득 완료'}
                  </span>
                  <span
                    className="font-cinzel"
                    style={{
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      padding: '3px 9px',
                      borderRadius: '4px',
                      backgroundColor: 'rgba(246, 224, 94, 0.18)',
                      border: '1px solid rgba(246, 224, 94, 0.55)',
                      color: '#FFF3C4',
                    }}
                  >
                    ROOM 26 REWARD
                  </span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '18px 16px',
                    borderRadius: '10px',
                    background:
                      'radial-gradient(circle at center, rgba(246, 224, 94, 0.16) 0%, rgba(12, 10, 20, 0.9) 75%)',
                    border: '1px solid rgba(246, 224, 94, 0.45)',
                    textAlign: 'center',
                  }}
                >
                  <img
                    src={SECRET_ROOM_26_REWARD_IMAGE}
                    alt={SECRET_ROOM_26_REWARD_NAME}
                    style={{
                      width: '148px',
                      height: '148px',
                      objectFit: 'contain',
                      borderRadius: '50%',
                      backgroundColor: '#FFFFFF',
                      padding: '8px',
                      border: '3px solid #F6E05E',
                      boxShadow: '0 0 28px rgba(246, 224, 94, 0.45)',
                    }}
                  />
                  <div>
                    <div
                      className="font-serif-kr"
                      style={{ fontSize: '1.15rem', fontWeight: 800, color: '#FFF3C4' }}
                    >
                      ⚽ {SECRET_ROOM_26_REWARD_NAME} (26번방 비밀의 공)
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#D6BCFA', marginTop: '4px', lineHeight: 1.55 }}>
                      26번 비밀의 방 문제를 풀어 획득한 공 <strong>[왈순]</strong>이 바닥에 나타났습니다!
                      <br />
                      몸으로 <strong>굴리고</strong> <strong>[Z] 키(또는 클릭·핫바)</strong>로 강하게 차서{' '}
                      <strong style={{ color: '#9AE6B4' }}>9번방과 14번방 사이 복도 골대</strong>에 골을 넣으면{' '}
                      <strong style={{ color: '#FAF089' }}>축하 폭죽</strong>이 터집니다!
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    fontSize: '0.78rem',
                    color: '#C6F6D5',
                    backgroundColor: 'rgba(20, 48, 34, 0.55)',
                    border: '1px solid rgba(104, 211, 145, 0.35)',
                    borderRadius: '6px',
                    padding: '10px 12px',
                    lineHeight: 1.5,
                  }}
                >
                  ✓ {SECRET_ROOM_26_QUIZ.explanation}
                </div>
              </>
            ) : (
              <>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '8px',
                  }}
                >
                  <span
                    className="font-serif-kr"
                    style={{ fontSize: '0.98rem', fontWeight: 800, color: '#E9D8FD' }}
                  >
                    🔐 {SECRET_ROOM_26_QUIZ.title}
                  </span>
                  <span
                    className="font-cinzel"
                    style={{
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      padding: '3px 9px',
                      borderRadius: '4px',
                      backgroundColor: 'rgba(183, 148, 244, 0.18)',
                      border: '1px solid rgba(183, 148, 244, 0.5)',
                      color: '#E9D8FD',
                    }}
                  >
                    SECRET CHALLENGE
                  </span>
                </div>

                <div
                  style={{
                    fontSize: '0.92rem',
                    fontWeight: 700,
                    color: '#FAF5FF',
                    lineHeight: 1.6,
                    backgroundColor: 'rgba(10, 8, 18, 0.72)',
                    border: '1px solid rgba(183, 148, 244, 0.3)',
                    borderRadius: '8px',
                    padding: '13px 15px',
                  }}
                >
                  Q. {SECRET_ROOM_26_QUIZ.question}
                  <div style={{ fontSize: '0.76rem', color: '#B794F4', fontWeight: 500, marginTop: '6px' }}>
                    💡 {SECRET_ROOM_26_QUIZ.hint}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  {SECRET_ROOM_26_QUIZ.options.map((opt) => {
                    const selected = secret26SelectedOption === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => {
                          setSecret26SelectedOption(opt.key);
                          setSecret26WrongAttempt(false);
                        }}
                        style={{
                          textAlign: 'left',
                          padding: '11px 12px',
                          borderRadius: '8px',
                          border: `1.5px solid ${selected ? '#F6E05E' : 'rgba(183, 148, 244, 0.32)'}`,
                          backgroundColor: selected
                            ? 'rgba(246, 224, 94, 0.16)'
                            : 'rgba(18, 14, 28, 0.85)',
                          color: selected ? '#FFF3C4' : '#E9D8FD',
                          fontSize: '0.86rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                        }}
                      >
                        <span
                          className="font-cinzel"
                          style={{
                            width: '22px',
                            height: '22px',
                            borderRadius: '4px',
                            backgroundColor: selected ? '#F6E05E' : 'rgba(183, 148, 244, 0.22)',
                            color: selected ? '#141218' : '#E9D8FD',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.74rem',
                            flexShrink: 0,
                          }}
                        >
                          {opt.key}
                        </span>
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>

                {secret26WrongAttempt && (
                  <div
                    style={{
                      fontSize: '0.8rem',
                      color: '#FEB2B2',
                      backgroundColor: 'rgba(116, 26, 36, 0.45)',
                      border: '1px solid rgba(252, 129, 129, 0.45)',
                      borderRadius: '6px',
                      padding: '8px 12px',
                    }}
                  >
                    ✖ 아쉽습니다! 정답이 아닙니다. 힌트를 참고해 다시 선택해 보세요.
                  </div>
                )}

                <button
                  type="button"
                  className="btn-imperial"
                  disabled={!secret26SelectedOption}
                  onClick={handleSubmitSecret26Answer}
                  style={{ width: '100%', padding: '12px 16px', fontSize: '0.9rem' }}
                >
                  🏆 정답 제출하고 26번방 특별 보상 받기
                </button>
              </>
            )}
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
