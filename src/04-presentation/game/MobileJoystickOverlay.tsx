// 모바일/터치 전용 360° 아날로그 가상 조이스틱 & 우측 엄지 액션 패드 오버레이
// - 좌측 하단: 360° 아날로그 스틱 (미세 보행 ~ 외곽 링 자동 질주, 멀티터치 포인터 격리)
// - 좌측 보조 칩: 자동 질주 전환 & 숙이기(X) 토글
// - 우측 하단: 조사/줍기(V), 누르고 연속 채굴(R), 점프(Space), 순간 도약(Q), 시점 전환(F), 지도(M)

import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../02-application/stores/useGameStore';
import {
  getBlockDisplayName,
  isPlayerNearAltar,
  isPlayerNearWorkbench,
} from '../../02-application/use-cases/SpawnStageObjectsUseCase';
import { getMaskedHistoricalTitle } from '../../01-domain/entities/HistoricalObject';
import { soundService } from '../audio/SoundService';
import { clearVirtualPadDirection, setVirtualPadDirection } from './movementInput';

interface MobileJoystickOverlayProps {
  isCompactViewport?: boolean;
}

const DEADZONE = 0.12;
const AUTO_SPRINT_THRESHOLD = 0.82;

export function MobileJoystickOverlay({
  isCompactViewport = false,
}: MobileJoystickOverlayProps = {}) {
  const isTightScreen =
    isCompactViewport || (typeof window !== 'undefined' && window.innerHeight <= 500);
  const stickRadiusPx = isTightScreen ? 37 : 46;
  const stickBaseSizePx = isTightScreen ? 108 : 132;
  const stickKnobSizePx = isTightScreen ? 46 : 54;
  const activeModal = useGameStore((s) => s.activeModal);
  const isPlayerDead = useGameStore((s) => s.isPlayerDead);
  const nearbyInteractive = useGameStore((s) => s.nearbyInteractive);
  const nearWorkbench = useGameStore((s) => isPlayerNearWorkbench(s.playerPos, s.roomLayout));
  const nearAltar = useGameStore((s) => isPlayerNearAltar(s.playerPos, s.roomLayout));
  const cameraMode = useGameStore((s) => s.cameraMode);
  const dominantHand = useGameStore((s) => s.dominantHand);
  const isLeftHanded = dominantHand === 'LEFT';
  const isCrouching = useGameStore((s) => s.isCrouching);
  const isExhausted = useGameStore((s) => s.isExhausted);
  const canDashByStamina = useGameStore((s) => s.stamina >= 15);
  const hidingWardrobeId = useGameStore((s) => s.hidingWardrobeId);
  const isMuted = useGameStore((s) => s.isMuted);
  const selectedHotbarIndex = useGameStore((s) => s.selectedHotbarIndex);
  const coopStatus = useGameStore((s) => s.coopStatus);
  const ownsWalsun = useGameStore((s) =>
    Boolean(s.session?.inventory.some((i) => i.itemType === 'SECRET_REWARD'))
  );
  const isNearWalsun = useGameStore(
    (s) =>
      s.walsunBall.isOnMap &&
      Math.hypot(s.walsunBall.x - s.playerPos.x, s.walsunBall.y - s.playerPos.y) <= 2.85
  );
  const kickWalsunBall = useGameStore((s) => s.kickWalsunBall);

  const interact = useGameStore((s) => s.interact);
  const swingPickaxe = useGameStore((s) => s.swingPickaxe);
  const triggerJump = useGameStore((s) => s.triggerJump);
  const triggerDash = useGameStore((s) => s.triggerDash);
  const toggleCrouch = useGameStore((s) => s.toggleCrouch);
  const toggleCameraMode = useGameStore((s) => s.toggleCameraMode);
  const toggleMapExpanded = useGameStore((s) => s.toggleMapExpanded);
  const selectHotbarSlot = useGameStore((s) => s.selectHotbarSlot);
  const sendCoopPing = useGameStore((s) => s.sendCoopPing);
  const openModal = useGameStore((s) => s.openModal);
  const openWorkbenchWithItem = useGameStore((s) => s.openWorkbenchWithItem);
  const exitWardrobe = useGameStore((s) => s.exitWardrobe);

  const [autoSprintOnEdge, setAutoSprintOnEdge] = useState(true);
  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isStickActive, setIsStickActive] = useState(false);
  const [isMiningHeld, setIsMiningHeld] = useState(false);

  const baseRef = useRef<HTMLDivElement | null>(null);
  const stickPointerIdRef = useRef<number | null>(null);
  const stickCenterRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const lastNormalizedRef = useRef<{ nx: number; ny: number; mag: number }>({
    nx: 0,
    ny: 0,
    mag: 0,
  });

  const mineIntervalRef = useRef<number | null>(null);
  const minePointerIdRef = useRef<number | null>(null);

  const clearMiningTimerOnly = () => {
    minePointerIdRef.current = null;
    if (mineIntervalRef.current !== null) {
      window.clearInterval(mineIntervalRef.current);
      mineIntervalRef.current = null;
    }
  };

  const stopMiningHold = () => {
    clearMiningTimerOnly();
    setIsMiningHeld(false);
  };

  const clearStickExternalOnly = () => {
    stickPointerIdRef.current = null;
    lastNormalizedRef.current = { nx: 0, ny: 0, mag: 0 };
    clearVirtualPadDirection();
  };

  const resetStick = () => {
    clearStickExternalOnly();
    setIsStickActive(false);
    setKnobOffset({ x: 0, y: 0 });
  };

  // 모달 진입·사망·언마운트 시 외부 입력 상태 및 채굴 타이머 안전 초기화
  useEffect(() => {
    if (activeModal !== 'NONE' || isPlayerDead) {
      clearStickExternalOnly();
      clearMiningTimerOnly();
    }
    return () => {
      clearStickExternalOnly();
      clearMiningTimerOnly();
    };
  }, [activeModal, isPlayerDead]);

  // 자동 질주·숙이기 토글 변경 시 외부 가상패드 입력에 즉시 동기화
  useEffect(() => {
    const { nx, ny, mag } = lastNormalizedRef.current;
    if (mag > DEADZONE) {
      const sprintNow = autoSprintOnEdge && mag >= AUTO_SPRINT_THRESHOLD && !isCrouching;
      setVirtualPadDirection(nx, ny, sprintNow);
    }
  }, [autoSprintOnEdge, isCrouching]);

  if (activeModal !== 'NONE' || isPlayerDead) {
    return null;
  }

  const updateStickFromClient = (clientX: number, clientY: number) => {
    const dxPx = clientX - stickCenterRef.current.x;
    const dyPx = clientY - stickCenterRef.current.y;
    const rawDist = Math.hypot(dxPx, dyPx);
    const clampedDist = Math.min(stickRadiusPx, rawDist);
    const angle = Math.atan2(dyPx, dxPx);

    const visualX = rawDist > 0.001 ? Math.cos(angle) * clampedDist : 0;
    const visualY = rawDist > 0.001 ? Math.sin(angle) * clampedDist : 0;
    setKnobOffset({ x: visualX, y: visualY });

    const normMag = clampedDist / stickRadiusPx;
    if (normMag < DEADZONE) {
      lastNormalizedRef.current = { nx: 0, ny: 0, mag: 0 };
      setVirtualPadDirection(0, 0, false);
      return;
    }

    // 데드존 이후 0~1 부드러운 리매핑
    const effectiveMag = Math.min(1, (normMag - DEADZONE) / (1 - DEADZONE));
    const nx = Math.cos(angle) * effectiveMag;
    const ny = Math.sin(angle) * effectiveMag;
    const sprintNow = autoSprintOnEdge && normMag >= AUTO_SPRINT_THRESHOLD && !isCrouching;

    lastNormalizedRef.current = { nx, ny, mag: normMag };
    setVirtualPadDirection(nx, ny, sprintNow);
  };

  const handleStickPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stickPointerIdRef.current !== null) return;
    e.preventDefault();
    e.stopPropagation();

    const rect = baseRef.current?.getBoundingClientRect();
    if (!rect) return;
    stickCenterRef.current = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };

    stickPointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsStickActive(true);
    updateStickFromClient(e.clientX, e.clientY);
  };

  const handleStickPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stickPointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    e.stopPropagation();
    updateStickFromClient(e.clientX, e.clientY);
  };

  const handleStickPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stickPointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    e.stopPropagation();
    resetStick();
  };

  const isNearbySealedBlock = Boolean(
    nearbyInteractive &&
      ((nearbyInteractive.blockEncased && nearbyInteractive.blockEncased.hp > 0) ||
        nearbyInteractive.type === 'MINEABLE_RUBBLE')
  );

  const nearbyShortLabel = nearbyInteractive
    ? nearbyInteractive.type === 'HISTORICAL_OBJECT'
      ? nearbyInteractive.blockEncased && nearbyInteractive.blockEncased.hp > 0
        ? getBlockDisplayName(nearbyInteractive.blockEncased.variant)
        : getMaskedHistoricalTitle(
            (nearbyInteractive.data as { category?: string } | undefined)?.category
          )
      : nearbyInteractive.name
    : '';

  const handlePrimaryAction = () => {
    if (hidingWardrobeId) {
      exitWardrobe();
      return;
    }
    if (isNearbySealedBlock) {
      swingPickaxe();
      return;
    }
    if (nearbyInteractive) {
      if (nearbyInteractive.type === 'CRAFTING_MATERIAL' && !isMuted) {
        soundService.playItemPickup();
      }
      interact();
    }
  };

  const handleMinePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (minePointerIdRef.current !== null) return;
    minePointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsMiningHeld(true);
    swingPickaxe();
    mineIntervalRef.current = window.setInterval(() => {
      useGameStore.getState().swingPickaxe();
    }, 240);
  };

  const handleMinePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (minePointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    e.stopPropagation();
    stopMiningHold();
  };

  const primaryActive = Boolean(hidingWardrobeId || nearbyInteractive);
  const stickAngleDeg =
    Math.hypot(knobOffset.x, knobOffset.y) > 4
      ? (Math.atan2(knobOffset.y, knobOffset.x) * 180) / Math.PI
      : 0;
  const stickTiltRatio = Math.min(1, Math.hypot(knobOffset.x, knobOffset.y) / stickRadiusPx);
  const isStickSprinting =
    isStickActive && autoSprintOnEdge && !isCrouching && stickTiltRatio >= AUTO_SPRINT_THRESHOLD;

  return (
    <>
      {/* 1. 360° 아날로그 조이스틱 + 질주/숙이기 빠른 토글 (오른손잡이=좌측 하단 / 왼손잡이=우측 하단) */}
      <div
        style={{
          position: 'fixed',
          ...(isLeftHanded
            ? { right: 'max(14px, env(safe-area-inset-right))' }
            : { left: 'max(14px, env(safe-area-inset-left))' }),
          bottom: 'max(18px, env(safe-area-inset-bottom))',
          zIndex: 34,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '8px',
          userSelect: 'none',
          touchAction: 'none',
        }}
      >
        {/* 상단 보조 칩 (자동 질주 / 숙이기 토글) */}
        <div style={{ display: 'flex', gap: '6px' }}>
          <button
            type="button"
            onClick={() => setAutoSprintOnEdge((prev) => !prev)}
            style={{
              ...chipBtnStyle,
              borderColor: isExhausted
                ? 'rgba(242, 155, 150, 0.65)'
                : autoSprintOnEdge
                ? 'rgba(246, 224, 94, 0.7)'
                : 'rgba(185, 154, 94, 0.35)',
              backgroundColor: isExhausted
                ? 'rgba(74, 29, 31, 0.88)'
                : autoSprintOnEdge
                ? 'rgba(42, 36, 18, 0.9)'
                : 'rgba(18, 18, 26, 0.85)',
              color: isExhausted ? '#FEB2B2' : autoSprintOnEdge ? '#FAF089' : '#B5AEA0',
            }}
            title="스틱을 끝까지 밀면 자동 질주"
          >
            {isExhausted ? '탈진' : autoSprintOnEdge ? '⚡질주' : '🚶보행'}
          </button>

          <button
            type="button"
            onClick={toggleCrouch}
            style={{
              ...chipBtnStyle,
              borderColor: isCrouching ? '#68D391' : 'rgba(185, 154, 94, 0.35)',
              backgroundColor: isCrouching
                ? 'rgba(28, 74, 52, 0.92)'
                : 'rgba(18, 18, 26, 0.85)',
              color: isCrouching ? '#9AE6B4' : '#D4CFC3',
            }}
            title="숙이기 / 낮은 통로 통과 [X]"
          >
            {isCrouching ? '⬇ 숙임중' : '⬇ 숙이기'}
          </button>
        </div>

        {/* 360° 원형 아날로그 조이스틱 베이스 */}
        <div
          ref={baseRef}
          role="application"
          aria-label="이동 조이스틱"
          onPointerDown={handleStickPointerDown}
          onPointerMove={handleStickPointerMove}
          onPointerUp={handleStickPointerUp}
          onPointerCancel={handleStickPointerUp}
          onLostPointerCapture={handleStickPointerUp}
          style={{
            position: 'relative',
            width: `${stickBaseSizePx}px`,
            height: `${stickBaseSizePx}px`,
            borderRadius: '50%',
            background: isStickSprinting
              ? 'radial-gradient(circle, rgba(246, 224, 94, 0.18) 0%, rgba(20, 20, 28, 0.78) 62%, rgba(212, 155, 53, 0.38) 100%)'
              : isStickActive
              ? 'radial-gradient(circle, rgba(200, 168, 107, 0.14) 0%, rgba(16, 16, 24, 0.8) 68%, rgba(200, 168, 107, 0.28) 100%)'
              : 'radial-gradient(circle, rgba(24, 24, 34, 0.56) 0%, rgba(12, 12, 18, 0.72) 100%)',
            border: `2.5px solid ${
              isStickSprinting
                ? '#F6E05E'
                : isStickActive
                ? 'rgba(232, 197, 130, 0.85)'
                : 'rgba(185, 154, 94, 0.48)'
            }`,
            boxShadow: isStickSprinting
              ? '0 0 22px rgba(246, 224, 94, 0.38), inset 0 0 18px rgba(0, 0, 0, 0.75)'
              : '0 8px 22px rgba(0, 0, 0, 0.62), inset 0 0 18px rgba(0, 0, 0, 0.75)',
            touchAction: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'grab',
          }}
        >
          {/* 외곽 자동 질주 경계 점선 링 */}
          {autoSprintOnEdge && !isCrouching && (
            <div
              style={{
                position: 'absolute',
                inset: '11px',
                borderRadius: '50%',
                border: `1px dashed ${
                  isStickSprinting ? 'rgba(250, 240, 137, 0.85)' : 'rgba(200, 168, 107, 0.28)'
                }`,
                pointerEvents: 'none',
              }}
            />
          )}

          {/* 4방향 미세 방향표 (▲ ▼ ◀ ▶) */}
          <span style={{ ...compassMarkStyle, top: '7px', left: '50%', transform: 'translateX(-50%)' }}>
            ▲
          </span>
          <span style={{ ...compassMarkStyle, bottom: '7px', left: '50%', transform: 'translateX(-50%)' }}>
            ▼
          </span>
          <span style={{ ...compassMarkStyle, left: '8px', top: '50%', transform: 'translateY(-50%)' }}>
            ◀
          </span>
          <span style={{ ...compassMarkStyle, right: '8px', top: '50%', transform: 'translateY(-50%)' }}>
            ▶
          </span>

          {/* 기울기 방향 빛 호(Arc) */}
          {stickTiltRatio > 0.15 && (
            <div
              style={{
                position: 'absolute',
                inset: '4px',
                borderRadius: '50%',
                border: '2px solid transparent',
                borderRightColor: isStickSprinting ? '#FAF089' : '#E8C582',
                transform: `rotate(${stickAngleDeg}deg)`,
                opacity: 0.4 + stickTiltRatio * 0.55,
                pointerEvents: 'none',
              }}
            />
          )}

          {/* 중앙 엄지 스틱 노브 */}
          <div
            style={{
              width: `${stickKnobSizePx}px`,
              height: `${stickKnobSizePx}px`,
              borderRadius: '50%',
              transform: `translate3d(${knobOffset.x}px, ${knobOffset.y}px, 0)`,
              transition: isStickActive ? 'none' : 'transform 120ms cubic-bezier(0.2, 0.8, 0.2, 1)',
              background: isStickSprinting
                ? 'radial-gradient(circle at 35% 30%, #FFF6CF 0%, #E5BE67 48%, #9C7228 100%)'
                : isStickActive
                ? 'radial-gradient(circle at 35% 30%, #F3DFA2 0%, #B99A5E 55%, #5C4927 100%)'
                : 'radial-gradient(circle at 35% 30%, #525264 0%, #2C2C38 62%, #14141C 100%)',
              border: `2px solid ${isStickActive ? '#FFF3C4' : 'rgba(200, 168, 107, 0.7)'}`,
              boxShadow:
                '0 5px 14px rgba(0, 0, 0, 0.75), inset 0 2px 3px rgba(255, 255, 255, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                border: '1.5px solid rgba(10, 10, 14, 0.55)',
                background: isStickSprinting
                  ? 'rgba(255, 255, 255, 0.55)'
                  : 'rgba(255, 243, 196, 0.25)',
              }}
            />
          </div>
        </div>
      </div>

      {/* 2. 모바일 엄지 액션 버튼 클러스터 (오른손잡이=우측 하단 / 왼손잡이=좌측 하단) */}
      <div
        style={{
          position: 'fixed',
          ...(isLeftHanded
            ? { left: 'max(14px, env(safe-area-inset-left))' }
            : { right: 'max(14px, env(safe-area-inset-right))' }),
          bottom: 'max(18px, env(safe-area-inset-bottom))',
          zIndex: 34,
          display: 'flex',
          flexDirection: 'column',
          alignItems: isLeftHanded ? 'flex-start' : 'flex-end',
          gap: '8px',
          userSelect: 'none',
          touchAction: 'none',
        }}
      >
        {/* 근접 대상 짧은 뱃지 (있을 때만 표시) */}
        {nearbyShortLabel && !hidingWardrobeId && (
          <div
            className="font-pixel"
            style={{
              maxWidth: '170px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              fontSize: '0.67rem',
              padding: '3px 8px',
              borderRadius: '4px',
              backgroundColor: 'rgba(12, 12, 18, 0.88)',
              border: '1px solid rgba(232, 197, 130, 0.55)',
              color: '#FFF3C4',
              pointerEvents: 'none',
            }}
          >
            {isNearbySealedBlock ? '⛏️ ' : '✋ '}
            {nearbyShortLabel}
          </div>
        )}

        {/* 상단 보조 액션 칩 (2P 핑 / 등불 / 왈순 / 시점 / 지도 / 제작대 / 제단) */}
        <div
          style={{
            display: 'flex',
            gap: '5px',
            flexWrap: 'wrap',
            maxWidth: '230px',
            justifyContent: isLeftHanded ? 'flex-start' : 'flex-end',
          }}
        >
          {coopStatus === 'CONNECTED' && (
            <button
              type="button"
              onClick={() => sendCoopPing()}
              style={{
                ...chipBtnStyle,
                borderColor: 'rgba(99, 179, 237, 0.72)',
                backgroundColor: 'rgba(20, 44, 72, 0.9)',
                color: '#90CDF4',
              }}
              title="동료에게 현재 위치 핑 전송"
            >
              📍 핑
            </button>
          )}
          <button
            type="button"
            onClick={() => selectHotbarSlot(selectedHotbarIndex === 1 ? 0 : 1)}
            style={{
              ...chipBtnStyle,
              borderColor: selectedHotbarIndex === 1 ? '#FAF089' : 'rgba(185, 154, 94, 0.4)',
              backgroundColor:
                selectedHotbarIndex === 1 ? 'rgba(64, 52, 20, 0.92)' : 'rgba(18, 18, 26, 0.86)',
              color: selectedHotbarIndex === 1 ? '#FFF3C4' : '#D4CFC3',
            }}
            title="황동 등불 들기/내리기 [2]"
          >
            {selectedHotbarIndex === 1 ? '🏮 등불ON' : '🏮 등불'}
          </button>
          {ownsWalsun && (
            <button
              type="button"
              onClick={() => kickWalsunBall()}
              style={{
                ...chipBtnStyle,
                borderColor: isNearWalsun ? '#FAF089' : '#FC8181',
                backgroundColor: isNearWalsun
                  ? 'rgba(155, 28, 38, 0.92)'
                  : 'rgba(64, 24, 34, 0.88)',
                color: '#FFF3C4',
              }}
              title="왈순을 강하게 차거나 눈앞 바닥으로 소환"
            >
              {isNearWalsun ? '⚽ 왈순 차기!' : '⚽ 왈순 소환'}
            </button>
          )}
          {nearWorkbench && (
            <button
              type="button"
              onClick={() => openWorkbenchWithItem(null)}
              style={{
                ...chipBtnStyle,
                borderColor: '#F6E05E',
                backgroundColor: 'rgba(84, 62, 18, 0.92)',
                color: '#FFF3C4',
              }}
            >
              ⚒️ 제작대
            </button>
          )}
          {nearAltar && (
            <button
              type="button"
              onClick={() => openModal('ALTAR')}
              style={{
                ...chipBtnStyle,
                borderColor: '#F6E05E',
                backgroundColor: 'rgba(84, 62, 18, 0.92)',
                color: '#FFF3C4',
              }}
            >
              🏛️ 제단
            </button>
          )}
          <button
            type="button"
            onClick={toggleCameraMode}
            style={{
              ...chipBtnStyle,
              color: cameraMode === 'FIRST_PERSON' ? '#9AE6B4' : '#FAF089',
            }}
          >
            {cameraMode === 'FIRST_PERSON' ? '👁️ 1인칭' : '🗺️ 2.5D'}
          </button>
          <button type="button" onClick={toggleMapExpanded} style={chipBtnStyle}>
            🗺️ 지도
          </button>
        </div>

        {/* 메인 액션 버튼 2열 클러스터 (왼손잡이 모드 시 엄지 궤적 좌우 반전) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: isLeftHanded
              ? isCompactViewport
                ? '60px 48px 48px'
                : '68px 56px 56px'
              : isCompactViewport
              ? '48px 48px 60px'
              : '56px 56px 68px',
            gridTemplateRows: isCompactViewport ? '48px 60px' : '56px 68px',
            gap: isCompactViewport ? '6px' : '8px',
            alignItems: 'center',
            justifyItems: 'center',
          }}
        >
          {/* 도약 [Q] */}
          <button
            type="button"
            onClick={() => triggerDash()}
            disabled={isExhausted || !canDashByStamina}
            style={{
              ...roundActionBtnStyle,
              gridRow: 1,
              gridColumn: isLeftHanded ? 3 : 1,
              width: '54px',
              height: '54px',
              opacity: isExhausted || !canDashByStamina ? 0.42 : 0.95,
              borderColor: 'rgba(124, 196, 250, 0.65)',
              color: '#B8E1FC',
            }}
            title="순간 도약 [Q]"
          >
            <span style={{ fontSize: '1.05rem', lineHeight: 1 }}>💨</span>
            <span style={{ fontSize: '0.62rem' }}>도약</span>
          </button>

          {/* 점프 [Space] */}
          <button
            type="button"
            onClick={triggerJump}
            disabled={isExhausted}
            style={{
              ...roundActionBtnStyle,
              gridRow: 1,
              gridColumn: 2,
              width: '54px',
              height: '54px',
              opacity: isExhausted ? 0.42 : 0.95,
              borderColor: 'rgba(243, 223, 162, 0.6)',
              color: '#F3DFA2',
            }}
            title="점프 [Space]"
          >
            <span style={{ fontSize: '1.05rem', lineHeight: 1 }}>🦘</span>
            <span style={{ fontSize: '0.62rem' }}>점프</span>
          </button>

          {/* 연속 채굴 홀드 버튼 [R] */}
          <button
            type="button"
            onPointerDown={handleMinePointerDown}
            onPointerUp={handleMinePointerUp}
            onPointerCancel={handleMinePointerUp}
            onLostPointerCapture={handleMinePointerUp}
            style={{
              ...roundActionBtnStyle,
              gridRow: 1,
              gridColumn: isLeftHanded ? 1 : 3,
              width: '62px',
              height: '62px',
              background: isMiningHeld || isNearbySealedBlock
                ? 'radial-gradient(circle at 35% 30%, #3182CE 0%, #1A365D 100%)'
                : 'rgba(20, 26, 38, 0.88)',
              borderColor: isMiningHeld || isNearbySealedBlock ? '#90CDF4' : 'rgba(144, 205, 244, 0.55)',
              color: '#EBF8FF',
              boxShadow: isMiningHeld
                ? '0 0 18px rgba(99, 179, 237, 0.6)'
                : '0 6px 14px rgba(0, 0, 0, 0.65)',
            }}
            title="길게 눌러 연속 채굴 [R]"
          >
            <span style={{ fontSize: '1.25rem', lineHeight: 1 }}>⛏️</span>
            <span style={{ fontSize: '0.66rem', fontWeight: 800 }}>채굴</span>
          </button>

          {/* 빈 공간 (핫바와 간격 유지) */}
          <div style={{ gridRow: 2, gridColumn: isLeftHanded ? 3 : 1 }} />

          {/* 가방 [I] */}
          <button
            type="button"
            onClick={() => openModal('INVENTORY')}
            style={{
              ...roundActionBtnStyle,
              gridRow: 2,
              gridColumn: 2,
              width: '52px',
              height: '52px',
              borderColor: 'rgba(185, 154, 94, 0.45)',
              color: '#E8C582',
            }}
            title="소지품 열기 [I]"
          >
            <span style={{ fontSize: '1rem', lineHeight: 1 }}>🎒</span>
            <span style={{ fontSize: '0.6rem' }}>가방</span>
          </button>

          {/* 대형 메인 상호작용 버튼 [V] */}
          <button
            type="button"
            onClick={handlePrimaryAction}
            disabled={!primaryActive}
            style={{
              ...roundActionBtnStyle,
              gridRow: 2,
              gridColumn: isLeftHanded ? 1 : 3,
              width: '68px',
              height: '68px',
              background: hidingWardrobeId
                ? 'radial-gradient(circle at 35% 30%, #805AD5 0%, #44337A 100%)'
                : primaryActive
                ? 'radial-gradient(circle at 35% 30%, #F7E4AA 0%, #C69F53 55%, #7A5B21 100%)'
                : 'rgba(22, 22, 30, 0.72)',
              border: `2.5px solid ${
                hidingWardrobeId
                  ? '#D6BCFA'
                  : primaryActive
                  ? '#FFF3C4'
                  : 'rgba(185, 154, 94, 0.3)'
              }`,
              color: hidingWardrobeId ? '#FAF5FF' : primaryActive ? '#12100C' : '#7A7469',
              boxShadow: primaryActive
                ? '0 0 22px rgba(232, 197, 130, 0.48), 0 6px 14px rgba(0, 0, 0, 0.7)'
                : '0 4px 10px rgba(0, 0, 0, 0.5)',
              opacity: primaryActive ? 1 : 0.65,
            }}
            title="근처 사물 조사·줍기 [V]"
          >
            <span style={{ fontSize: '1.35rem', lineHeight: 1 }}>
              {hidingWardrobeId ? '🚪' : isNearbySealedBlock ? '⛏️' : '✋'}
            </span>
            <span style={{ fontSize: '0.7rem', fontWeight: 800 }}>
              {hidingWardrobeId ? '나오기' : isNearbySealedBlock ? '채굴' : '조사'}
            </span>
          </button>
        </div>
      </div>
    </>
  );
}

const compassMarkStyle: React.CSSProperties = {
  position: 'absolute',
  fontSize: '0.58rem',
  color: 'rgba(232, 197, 130, 0.45)',
  pointerEvents: 'none',
  lineHeight: 1,
};

const chipBtnStyle: React.CSSProperties = {
  padding: '5px 10px',
  borderRadius: '999px',
  backgroundColor: 'rgba(18, 18, 26, 0.86)',
  border: '1.5px solid rgba(185, 154, 94, 0.4)',
  color: '#E8E2D6',
  fontFamily: 'var(--font-pixel)',
  fontSize: '0.68rem',
  fontWeight: 700,
  cursor: 'pointer',
  touchAction: 'manipulation',
  boxShadow: '0 3px 10px rgba(0, 0, 0, 0.55)',
};

const roundActionBtnStyle: React.CSSProperties = {
  borderRadius: '50%',
  backgroundColor: 'rgba(20, 20, 28, 0.86)',
  border: '2px solid rgba(185, 154, 94, 0.48)',
  color: '#F4F0E8',
  fontFamily: 'var(--font-pixel)',
  fontWeight: 700,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '2px',
  cursor: 'pointer',
  touchAction: 'none',
  boxShadow: '0 6px 14px rgba(0, 0, 0, 0.65)',
};
