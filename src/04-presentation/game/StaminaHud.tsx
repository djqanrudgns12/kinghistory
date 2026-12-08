// 인게임 활력(Stamina) 게이지 바 & 모션 상태·액션 HUD
// - 질주(Shift), 점프(Space), 순간 도약(Q), 숙이기(Ctrl), 곡괭이 스윙(R), 시점 전환(F) 실시간 연동
// - 탈진(0% 도달 시 25% 회복까지 질주 제한) 임계선 표시 및 음수대·침상 활력 버프 타이머 표시

import { useEffect, useState } from 'react';
import { useGameStore } from '../../02-application/stores/useGameStore';
import { getDifficultyConfig } from '../../01-domain/entities/PlayerCharacter';

const MOTION_LABELS: Record<string, { label: string; color: string }> = {
  IDLE: { label: '호흡 정렬', color: '#B5AEA0' },
  WALK: { label: '수색 보행', color: '#E6CCA0' },
  SPRINT: { label: '쾌속 질주', color: '#FFE082' },
  DASH: { label: '순간 도약', color: '#7CC4FA' },
  JUMP: { label: '체공 점프', color: '#F3DFA2' },
  CROUCH: { label: '낮은 자세', color: '#7FD8A2' },
};

export function StaminaHud() {
  const pct = useGameStore((s) =>
    Math.max(0, Math.min(100, Math.round((s.stamina / Math.max(1, s.maxStamina)) * 100)))
  );
  const canDashByStamina = useGameStore((s) => s.stamina >= 15);
  const isExhausted = useGameStore((s) => s.isExhausted);
  const staminaBuffUntil = useGameStore((s) => s.staminaBuffUntil);
  const dashCooldownUntil = useGameStore((s) => s.dashCooldownUntil);
  const motionState = useGameStore((s) => s.motionState);
  const isCrouching = useGameStore((s) => s.isCrouching);
  const cameraMode = useGameStore((s) => s.cameraMode);
  const activeModal = useGameStore((s) => s.activeModal);
  const oreShards = useGameStore((s) => s.oreShards);
  const totalMinedCount = useGameStore((s) => s.totalMinedCount);
  const pickaxeTier = useGameStore((s) => s.pickaxeTier);
  const lanternTier = useGameStore((s) => s.lanternTier);
  const radarActiveUntil = useGameStore((s) => s.radarActiveUntil);
  const difficulty = useGameStore((s) => s.session?.difficulty);
  const playerHp = useGameStore((s) => s.playerHp);
  const maxPlayerHp = useGameStore((s) => s.maxPlayerHp);
  const hidingWardrobeId = useGameStore((s) => s.hidingWardrobeId);
  const isNearSafeLantern = useGameStore((s) => s.isNearSafeLantern);
  const monsterState = useGameStore((s) => s.monster?.state ?? null);
  const monsterThought = useGameStore((s) => s.monster?.thoughtLabel ?? '');
  const monsterDist = useGameStore((s) => Math.round(s.monsterDistanceMeters));

  const triggerJump = useGameStore((s) => s.triggerJump);
  const triggerDash = useGameStore((s) => s.triggerDash);
  const toggleCrouch = useGameStore((s) => s.toggleCrouch);
  const swingPickaxe = useGameStore((s) => s.swingPickaxe);
  const toggleCameraMode = useGameStore((s) => s.toggleCameraMode);
  const upgradePickaxe = useGameStore((s) => s.upgradePickaxe);
  const upgradeLantern = useGameStore((s) => s.upgradeLantern);
  const triggerRelicRadar = useGameStore((s) => s.triggerRelicRadar);

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [isHidden, setIsHidden] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem('stamina_hud_hidden');
      if (saved === '1') return true;
      if (saved === '0') return false;
      // 모바일 좁거나 낮은 화면에서는 시야 확보를 위해 기본 접힘(미니 알약 바) 상태로 시작
      return window.innerWidth <= 768 || window.innerHeight <= 520;
    } catch {
      return false;
    }
  });

  const toggleHidden = () => {
    setIsHidden((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('stamina_hud_hidden', next ? '1' : '0');
      } catch {
        // localStorage 접근 불가 환경 무시
      }
      return next;
    });
  };

  const hasActiveTimers =
    nowMs < staminaBuffUntil ||
    nowMs < dashCooldownUntil ||
    nowMs < radarActiveUntil;
  useEffect(() => {
    if (!hasActiveTimers) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 120);
    return () => window.clearInterval(id);
  }, [hasActiveTimers]);

  if (activeModal !== 'NONE') return null;

  const buffRemainSec = Math.max(0, Math.ceil((staminaBuffUntil - nowMs) / 1000));
  const isBuffActive = buffRemainSec > 0;
  const radarRemainSec = Math.max(0, Math.ceil((radarActiveUntil - nowMs) / 1000));
  const isRadarActive = radarRemainSec > 0;
  const isDashReady = nowMs >= dashCooldownUntil && !isExhausted && canDashByStamina;
  const pickCost = pickaxeTier === 1 ? 8 : pickaxeTier === 2 ? 18 : 0;
  const lanternCost = lanternTier === 1 ? 10 : lanternTier === 2 ? 20 : 0;
  const canUpgradePick = pickCost > 0 && oreShards >= pickCost;
  const canUpgradeLantern = lanternCost > 0 && oreShards >= lanternCost;
  const canTriggerRadar = !isRadarActive && oreShards >= 5;

  let barGradient = 'linear-gradient(90deg, #9E7B3E 0%, #DFB860 65%, #F7E4AA 100%)';
  let statusBadgeText = MOTION_LABELS[motionState]?.label ?? '탐험 대기';
  let statusBadgeColor = MOTION_LABELS[motionState]?.color ?? '#E6CCA0';

  if (isExhausted) {
    barGradient = 'linear-gradient(90deg, #8B2622 0%, #D65A52 100%)';
    statusBadgeText = '탈진 · 25% 회복 대기';
    statusBadgeColor = '#F29B96';
  } else if (isBuffActive) {
    barGradient = 'linear-gradient(90deg, #2D8A78 0%, #5FD4C4 65%, #A7F3E6 100%)';
  } else if (motionState === 'SPRINT' || motionState === 'DASH') {
    barGradient = 'linear-gradient(90deg, #C88A2E 0%, #F0C45A 60%, #FFF3C4 100%)';
  } else if (pct < 25) {
    barGradient = 'linear-gradient(90deg, #9C5A1E 0%, #D49B35 100%)';
  }

  const diffCfg = getDifficultyConfig(difficulty);
  const isMonsterNear = diffCfg.hasMonster && monsterDist <= 22 && monsterState !== 'FLEE';

  if (isHidden) {
    return (
      <button
        type="button"
        onClick={toggleHidden}
        className="vault-panel"
        aria-label="스태미나 및 조작 HUD 다시 보기"
        title="숨겨진 스태미나·조작 패널을 다시 표시합니다"
        style={{
          position: 'absolute',
          top: '62px',
          left: '16px',
          zIndex: 22,
          padding: '5px 11px',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '7px',
          cursor: 'pointer',
          fontSize: '0.72rem',
          fontWeight: 700,
          color: isMonsterNear ? '#FF5C8A' : isExhausted ? '#F29B96' : '#F3DFA2',
          borderColor: isMonsterNear
            ? '#FF006E'
            : isExhausted
            ? '#D65A52'
            : 'rgba(200, 168, 107, 0.45)',
          backgroundColor: 'rgba(14, 15, 22, 0.86)',
          userSelect: 'none',
        }}
      >
        <span>⚡</span>
        <span>조작 HUD</span>
        <span
          className="tabular-nums"
          style={{
            fontSize: '0.68rem',
            padding: '1px 5px',
            borderRadius: '3px',
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            color: isExhausted ? '#F29B96' : '#E8C582',
          }}
        >
          {Math.round(pct)}%
        </span>
        {diffCfg.hasMonster && (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '2px',
              color: '#FF3B6B',
              fontSize: '0.72rem',
            }}
          >
            {'♥'.repeat(Math.max(0, playerHp))}
          </span>
        )}
        {isMonsterNear && (
          <span className="tabular-nums" style={{ color: '#FF5C8A', fontSize: '0.68rem' }}>
            ⚠{monsterDist}m
          </span>
        )}
      </button>
    );
  }

  return (
    <div
      className="vault-panel"
      style={{
        position: 'absolute',
        top: '62px',
        left: '16px',
        width: 'min(362px, calc(100vw - 32px))',
        padding: '8px 12px',
        borderColor: isMonsterNear ? '#FF006E' : isExhausted ? '#D65A52' : undefined,
        zIndex: 22,
        display: 'flex',
        flexDirection: 'column',
        gap: '7px',
        userSelect: 'none',
      }}
    >
      {/* 최상단: 난이도 배지 + (지옥/멸망) 생명력 HP & 등불 안전지대 / 글리치 괴물 경보 */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '6px',
          paddingBottom: '5px',
          borderBottom: '1px solid rgba(185, 154, 94, 0.16)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          <span
            style={{
              fontSize: '0.68rem',
              fontWeight: 800,
              padding: '1px 6px',
              borderRadius: '3px',
              backgroundColor: 'rgba(12, 12, 18, 0.9)',
              border: `1px solid ${diffCfg.borderColor}`,
              color: diffCfg.color,
            }}
          >
            {diffCfg.label}
          </span>

          {diffCfg.hasMonster && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px',
                fontSize: '0.78rem',
                letterSpacing: '0.06em',
              }}
              title={`생명력 ${playerHp} / ${maxPlayerHp}`}
            >
              {Array.from({ length: maxPlayerHp }).map((_, i) => (
                <span
                  key={i}
                  style={{
                    color: i < playerHp ? '#FF3B6B' : '#3A2A32',
                    textShadow: i < playerHp ? '0 0 6px rgba(255, 59, 107, 0.65)' : 'none',
                  }}
                >
                  ♥
                </span>
              ))}
              {diffCfg.isOneHitKill && (
                <span style={{ fontSize: '0.62rem', color: '#FF5C8A', marginLeft: '2px' }}>원킬</span>
              )}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '0.68rem', fontWeight: 700 }}>
          {hidingWardrobeId ? (
            <span style={{ color: '#D6BCFA' }}>🚪 옷장 은신 중</span>
          ) : diffCfg.hasMonster ? (
            isNearSafeLantern ? (
              <span style={{ color: '#FAF089' }}>🏮 등불 안전지대</span>
            ) : monsterState === 'FLEE' ? (
              <span style={{ color: '#7CE8FF' }}>⚡ 괴물 도주 중</span>
            ) : monsterState === 'STALK_WARDROBE' ? (
              <span style={{ color: '#F6AD55' }}>👁️ 옷장 수색 중</span>
            ) : monsterState === 'INVESTIGATE' ? (
              <span className="tabular-nums" style={{ color: '#F6AD55' }}>
                👂 소음 추적 {monsterDist}m
              </span>
            ) : monsterState === 'SEARCH' ? (
              <span className="tabular-nums" style={{ color: '#F6AD55' }}>
                🔍 목격지 수색 {monsterDist}m
              </span>
            ) : monsterDist <= 28 ? (
              <span
                className="tabular-nums"
                style={{ color: monsterDist <= 12 ? '#FF2A6D' : '#F6AD55' }}
                title={monsterThought}
              >
                ⚠ 추격 {monsterDist}m
              </span>
            ) : (
              <span style={{ color: '#969084' }} title={monsterThought}>
                🕸️ 포위 순찰 {monsterDist}m
              </span>
            )
          ) : diffCfg.isBrightMap ? (
            <span style={{ color: '#9AE6B4' }}>☀️ 밝은 수장고</span>
          ) : diffCfg.miningRequiredClicks === 10 ? (
            <span style={{ color: '#F6AD55' }}>⛏️ 10클릭 채굴</span>
          ) : (
            <span style={{ color: '#969084' }}>표준 규율</span>
          )}

          <button
            type="button"
            onClick={toggleHidden}
            aria-label="스태미나 및 조작 HUD 숨기기"
            title="이 패널을 화면에서 숨깁니다 (언제든 다시 펼칠 수 있습니다)"
            style={{
              ...miniActionChipStyle,
              padding: '1px 6px',
              fontSize: '0.64rem',
              color: '#C8C0B0',
              borderColor: 'rgba(185, 154, 94, 0.3)',
              backgroundColor: 'rgba(16, 16, 24, 0.9)',
            }}
          >
            숨기기 ✕
          </button>
        </div>
      </div>

      {/* 상단: 스태미나 타이틀 + 현재 모션 상태 배지 + 수치 */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke={isExhausted ? '#F29B96' : isBuffActive ? '#5FD4C4' : '#E8C582'}
            strokeWidth="2.2"
          >
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
          </svg>
          <span
            className="font-cinzel"
            style={{
              fontSize: '0.68rem',
              fontWeight: 700,
              letterSpacing: '0.1em',
              color: '#D8BA82',
            }}
          >
            STAMINA
          </span>
          <span
            style={{
              fontSize: '0.7rem',
              fontWeight: 700,
              padding: '1px 7px',
              borderRadius: '3px',
              backgroundColor: isExhausted
                ? 'rgba(200, 82, 75, 0.22)'
                : 'rgba(255, 255, 255, 0.06)',
              border: `1px solid ${
                isExhausted ? 'rgba(242, 155, 150, 0.45)' : 'rgba(200, 168, 107, 0.24)'
              }`,
              color: statusBadgeColor,
            }}
          >
            {statusBadgeText}
          </span>

          {isBuffActive && (
            <span
              className="tabular-nums"
              style={{
                fontSize: '0.66rem',
                fontWeight: 700,
                padding: '1px 6px',
                borderRadius: '3px',
                backgroundColor: 'rgba(95, 212, 196, 0.16)',
                border: '1px solid rgba(95, 212, 196, 0.4)',
                color: '#7CE8D8',
              }}
            >
              활력 충전 {buffRemainSec}s
            </span>
          )}
        </div>

        <span
          className="tabular-nums"
          style={{
            fontSize: '0.76rem',
            fontWeight: 700,
            color: isExhausted ? '#F29B96' : '#F4F0E8',
          }}
        >
          {Math.round(pct)}%
        </span>
      </div>

      {/* 중단: 스태미나 게이지 바 (25% 탈진 해제 눈금 포함) */}
      <div
        role="progressbar"
        aria-label="스태미나"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pct)}
        style={{
          position: 'relative',
          width: '100%',
          height: '10px',
          backgroundColor: '#09090D',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '4px',
          overflow: 'hidden',
          boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.85)',
        }}
      >
        <div
          style={{
            width: `${pct.toFixed(1)}%`,
            height: '100%',
            background: barGradient,
            boxShadow:
              motionState === 'SPRINT' || motionState === 'DASH'
                ? '0 0 10px rgba(243, 223, 162, 0.65)'
                : 'none',
            transition: 'width 65ms linear',
          }}
        />

        {/* 25% 탈진 해제 기준선 */}
        <div
          title="탈진 회복 기준선 (25%)"
          style={{
            position: 'absolute',
            left: '25%',
            top: 0,
            bottom: 0,
            width: '1.5px',
            backgroundColor: isExhausted ? '#F29B96' : 'rgba(255, 255, 255, 0.28)',
          }}
        />
      </div>

      {/* 하단: 모션 & 시점 조작 퀵 액션 스트립 (클릭 & 단축키 겸용) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '5px',
          flexWrap: 'wrap',
          fontSize: '0.68rem',
          color: '#A39E93',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
          <kbd className="keycap">Shift</kbd> 질주
        </span>

        <button
          type="button"
          onClick={() => triggerDash()}
          disabled={!isDashReady}
          style={{
            ...miniActionChipStyle,
            opacity: isDashReady ? 1 : 0.45,
            borderColor: isDashReady ? 'rgba(124, 196, 250, 0.4)' : 'rgba(255,255,255,0.08)',
            color: isDashReady ? '#B8E1FC' : '#7D776B',
          }}
          title="전방 순간 도약 (스태미나 24 소모)"
        >
          <kbd className="keycap">Q</kbd> 도약
        </button>

        <button
          type="button"
          onClick={triggerJump}
          disabled={isExhausted}
          style={{
            ...miniActionChipStyle,
            opacity: isExhausted ? 0.45 : 1,
          }}
          title="점프 모션 (스태미나 12 소모)"
        >
          <kbd className="keycap">Space</kbd> 점프
        </button>

        <button
          type="button"
          onClick={toggleCrouch}
          style={{
            ...miniActionChipStyle,
            backgroundColor: isCrouching ? 'rgba(78, 159, 110, 0.2)' : 'rgba(28, 28, 38, 0.85)',
            borderColor: isCrouching ? 'rgba(127, 216, 162, 0.5)' : 'rgba(185, 154, 94, 0.22)',
            color: isCrouching ? '#7FD8A2' : '#D4CFC5',
          }}
          title="숙이기 / 정밀 살피기 (스태미나 고속 회복)"
        >
          <kbd className="keycap">X</kbd> {isCrouching ? '일어서기' : '숙이기'}
        </button>

        <button
          type="button"
          onClick={() => swingPickaxe()}
          style={miniActionChipStyle}
          title="곡괭이 채굴 스윙"
        >
          <kbd className="keycap">R</kbd> 채굴
        </button>

        <button
          type="button"
          onClick={toggleCameraMode}
          style={{
            ...miniActionChipStyle,
            backgroundColor: 'rgba(200, 168, 107, 0.14)',
            borderColor: 'rgba(200, 168, 107, 0.42)',
            color: '#F3DFA2',
          }}
          title="1인칭 몰입 시점 ↔ 2.5D 조감 시점 전환"
        >
          <kbd className="keycap">F</kbd> {cameraMode === 'FIRST_PERSON' ? '2.5D' : '1인칭'}
        </button>
      </div>

      {/* 광석 결정 재화 & 곡괭이·등불 단조 강화 & 유물 공명 레이더 바 */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '4px',
          paddingTop: '6px',
          borderTop: '1px solid rgba(185, 154, 94, 0.18)',
          flexWrap: 'wrap',
        }}
      >
        <span
          className="tabular-nums"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '0.7rem',
            fontWeight: 700,
            color: '#76E4F7',
            padding: '2px 6px',
            borderRadius: '4px',
            backgroundColor: 'rgba(43, 108, 176, 0.2)',
            border: '1px solid rgba(118, 228, 247, 0.35)',
          }}
          title={`보유 광석 결정: ${oreShards}개 · 누적 채굴/벌목 완료: ${totalMinedCount}회`}
        >
          💎 {oreShards}
          <span style={{ fontSize: '0.62rem', color: '#A39E93' }}>·⛏{totalMinedCount}</span>
        </span>

        <button
          type="button"
          onClick={upgradePickaxe}
          style={{
            ...miniActionChipStyle,
            borderColor: canUpgradePick ? 'rgba(104, 211, 145, 0.65)' : 'rgba(185, 154, 94, 0.22)',
            backgroundColor: canUpgradePick ? 'rgba(39, 103, 73, 0.35)' : 'rgba(24, 24, 34, 0.85)',
            color: pickaxeTier === 3 ? '#F6E05E' : canUpgradePick ? '#9AE6B4' : '#C8C0B0',
          }}
          title={
            pickaxeTier === 3
              ? '황실 금강석 곡괭이 (최고 단계 달성 · 타격력 3)'
              : `곡괭이 단조 강화 [G] (필요 결정: ${pickCost}💎)`
          }
        >
          <kbd className="keycap">G</kbd> ⛏Lv.{pickaxeTier}
          {pickCost > 0 ? `(${pickCost}💎)` : '★'}
        </button>

        <button
          type="button"
          onClick={upgradeLantern}
          style={{
            ...miniActionChipStyle,
            borderColor: canUpgradeLantern ? 'rgba(246, 224, 94, 0.6)' : 'rgba(185, 154, 94, 0.22)',
            backgroundColor: canUpgradeLantern ? 'rgba(116, 66, 16, 0.35)' : 'rgba(24, 24, 34, 0.85)',
            color: lanternTier === 3 ? '#F6E05E' : canUpgradeLantern ? '#FAF089' : '#C8C0B0',
          }}
          title={
            lanternTier === 3
              ? '태양화 황실 등불 (최고 단계 달성 · 최대 활력 160)'
              : `등불 & 최대 활력 강화 [H] (필요 결정: ${lanternCost}💎)`
          }
        >
          <kbd className="keycap">H</kbd> 🏮Lv.{lanternTier}
          {lanternCost > 0 ? `(${lanternCost}💎)` : '★'}
        </button>

        <button
          type="button"
          onClick={triggerRelicRadar}
          style={{
            ...miniActionChipStyle,
            borderColor: isRadarActive
              ? '#F6E05E'
              : canTriggerRadar
              ? 'rgba(118, 228, 247, 0.55)'
              : 'rgba(185, 154, 94, 0.22)',
            backgroundColor: isRadarActive
              ? 'rgba(151, 90, 22, 0.42)'
              : canTriggerRadar
              ? 'rgba(26, 54, 93, 0.42)'
              : 'rgba(24, 24, 34, 0.85)',
            color: isRadarActive ? '#FAF089' : canTriggerRadar ? '#90CDF4' : '#969084',
          }}
          title="유물·광맥 공명 레이더 가동 [T] (결정 5개 소모 · 20초간 미니맵 및 화면에 미발견 유물 위치 표시)"
        >
          <kbd className="keycap">T</kbd> {isRadarActive ? `🧭${radarRemainSec}s` : '🧭5💎'}
        </button>
      </div>
    </div>
  );
}

const miniActionChipStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '4px',
  padding: '2px 6px',
  borderRadius: '4px',
  backgroundColor: 'rgba(28, 28, 38, 0.85)',
  border: '1px solid rgba(185, 154, 94, 0.22)',
  color: '#D4CFC5',
  fontSize: '0.68rem',
  fontWeight: 600,
  cursor: 'pointer',
};
