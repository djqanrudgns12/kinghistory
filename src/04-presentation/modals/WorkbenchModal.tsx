// 제작대 조합 모달 (자석 + 끈 + 막대기 3종 재료 조합 및 열쇠 인양)

import { useGameStore } from '../../02-application/stores/useGameStore';
import { soundService } from '../audio/SoundService';

export function WorkbenchModal() {
  const activeRecipe = useGameStore((s) => s.activeRecipe);
  const session = useGameStore((s) => s.session);
  const lastCraftResult = useGameStore((s) => s.lastCraftResult);
  const craftTool = useGameStore((s) => s.craftTool);
  const retrieveKey = useGameStore((s) => s.retrieveKey);
  const closeModal = useGameStore((s) => s.closeModal);
  const isMuted = useGameStore((s) => s.isMuted);

  if (!activeRecipe || !session) return null;

  const hasMagnet = session.inventory.some((i) => i.itemId === activeRecipe.materials.magnet.materialId);
  const hasCord = session.inventory.some((i) => i.itemId === activeRecipe.materials.cord.materialId);
  const hasRod = session.inventory.some((i) => i.itemId === activeRecipe.materials.rod.materialId);
  const hasCraftedTool = session.inventory.some((i) => i.itemType === 'CRAFTED_TOOL' && i.stageId === activeRecipe.stageId);
  const hasKey = session.inventory.some((i) => i.itemType === 'KEY' && i.stageId === activeRecipe.stageId);

  const canCraft = hasMagnet && hasCord && hasRod && !hasCraftedTool;

  const handleCraft = () => {
    craftTool();
    if (!isMuted) soundService.playCrafting();
  };

  const handleRetrieveKey = () => {
    retrieveKey();
    if (!isMuted) soundService.playKeyUnlock();
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(5, 5, 8, 0.88)',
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
          maxWidth: '700px',
          backgroundColor: '#17171B',
          borderRadius: '12px',
          border: '1px solid rgba(212, 155, 53, 0.4)',
          boxShadow: '0 24px 60px -12px rgba(0, 0, 0, 0.9)',
          padding: '28px',
          color: '#F4F0E8',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}
      >
        {/* 상단 타이틀 */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span
              style={{
                fontSize: '0.75rem',
                padding: '2px 8px',
                backgroundColor: 'rgba(212, 155, 53, 0.15)',
                color: '#D49B35',
                borderRadius: '4px',
                border: '1px solid rgba(212, 155, 53, 0.3)',
                fontWeight: 600,
              }}
            >
              도구 공방
            </span>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 700, marginTop: '4px' }}>
              황실 제작대 (Workbench)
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

        {/* 틈새 기믹 설명 */}
        <div
          style={{
            backgroundColor: '#202026',
            padding: '14px 16px',
            borderRadius: '8px',
            borderLeft: '4px solid #D49B35',
            fontSize: '0.92rem',
            color: '#E0DDD5',
            lineHeight: 1.6,
          }}
        >
          <strong style={{ color: '#E8C582' }}>[탈출 열쇠 인양 미션]</strong>
          <br />
          {activeRecipe.narrowGapKeyDesc}
          <br />
          <span style={{ fontSize: '0.85rem', color: '#A39E93' }}>
            손이 닿지 않는 깊은 틈새에 떨어진 열쇠를 낚아채려면 <strong>자석 원석, 끈, 긴 막대기</strong> 3가지 재료를 모아 인양 도구를 완성해야 합니다.
          </span>
        </div>

        {/* 재료 3종 상태 카드 그리드 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
          {/* 1. 자석 슬롯 */}
          <div
            style={{
              backgroundColor: '#202028',
              border: `1.5px solid ${hasMagnet ? '#4E9F6E' : '#33333F'}`,
              borderRadius: '8px',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '1.5rem' }}>🧲</span>
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  padding: '2px 6px',
                  borderRadius: '4px',
                  backgroundColor: hasMagnet ? 'rgba(78, 159, 110, 0.2)' : 'rgba(200, 82, 75, 0.2)',
                  color: hasMagnet ? '#7FD8A2' : '#ECA39D',
                }}
              >
                {hasMagnet ? '보유 중' : '미획득'}
              </span>
            </div>
            <div style={{ fontSize: '0.95rem', fontWeight: 600 }}>
              {activeRecipe.materials.magnet.name}
            </div>
            <p style={{ fontSize: '0.78rem', color: '#A39E93', lineHeight: 1.5, marginTop: 'auto' }}>
              {hasMagnet ? '인벤토리에 보관되어 있습니다.' : `힌트: ${activeRecipe.materials.magnet.crypticHint}`}
            </p>
          </div>

          {/* 2. 끈 슬롯 */}
          <div
            style={{
              backgroundColor: '#202028',
              border: `1.5px solid ${hasCord ? '#4E9F6E' : '#33333F'}`,
              borderRadius: '8px',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '1.5rem' }}>🪢</span>
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  padding: '2px 6px',
                  borderRadius: '4px',
                  backgroundColor: hasCord ? 'rgba(78, 159, 110, 0.2)' : 'rgba(200, 82, 75, 0.2)',
                  color: hasCord ? '#7FD8A2' : '#ECA39D',
                }}
              >
                {hasCord ? '보유 중' : '미획득'}
              </span>
            </div>
            <div style={{ fontSize: '0.95rem', fontWeight: 600 }}>
              {activeRecipe.materials.cord.name}
            </div>
            <p style={{ fontSize: '0.78rem', color: '#A39E93', lineHeight: 1.5, marginTop: 'auto' }}>
              {hasCord ? '인벤토리에 보관되어 있습니다.' : `힌트: ${activeRecipe.materials.cord.crypticHint}`}
            </p>
          </div>

          {/* 3. 막대 슬롯 */}
          <div
            style={{
              backgroundColor: '#202028',
              border: `1.5px solid ${hasRod ? '#4E9F6E' : '#33333F'}`,
              borderRadius: '8px',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '1.5rem' }}>🥢</span>
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  padding: '2px 6px',
                  borderRadius: '4px',
                  backgroundColor: hasRod ? 'rgba(78, 159, 110, 0.2)' : 'rgba(200, 82, 75, 0.2)',
                  color: hasRod ? '#7FD8A2' : '#ECA39D',
                }}
              >
                {hasRod ? '보유 중' : '미획득'}
              </span>
            </div>
            <div style={{ fontSize: '0.95rem', fontWeight: 600 }}>
              {activeRecipe.materials.rod.name}
            </div>
            <p style={{ fontSize: '0.78rem', color: '#A39E93', lineHeight: 1.5, marginTop: 'auto' }}>
              {hasRod ? '인벤토리에 보관되어 있습니다.' : `힌트: ${activeRecipe.materials.rod.crypticHint}`}
            </p>
          </div>
        </div>

        {/* 조합 상태 및 액션 영역 */}
        <div
          style={{
            backgroundColor: '#202028',
            borderRadius: '8px',
            padding: '18px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            border: '1px solid #2F2F3D',
          }}
        >
          <div>
            <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#F4F0E8' }}>
              제작 목표: {activeRecipe.craftedToolName}
            </div>
            <div style={{ fontSize: '0.82rem', color: '#A39E93', marginTop: '2px' }}>
              {hasKey
                ? '✅ 탈출 열쇠 인양 완료! (남동쪽 탈출문을 열 수 있습니다)'
                : hasCraftedTool
                ? '✅ 도구 제작 완료! (동쪽 협소한 틈새로 가서 열쇠를 인양하세요)'
                : canCraft
                ? '모든 재료가 모였습니다. 지금 조립할 수 있습니다!'
                : '방 안을 탐색하여 미획득 재료를 먼저 찾아오세요.'}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            {!hasCraftedTool && (
              <button
                type="button"
                disabled={!canCraft}
                onClick={handleCraft}
                style={{
                  padding: '12px 24px',
                  backgroundColor: canCraft ? '#D49B35' : '#33333F',
                  color: canCraft ? '#0D0D0F' : '#666675',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  cursor: canCraft ? 'pointer' : 'not-allowed',
                  boxShadow: canCraft ? '0 0 20px rgba(212, 155, 53, 0.4)' : 'none',
                  transition: 'all 0.2s ease',
                }}
              >
                도구 조합하기
              </button>
            )}

            {hasCraftedTool && !hasKey && (
              <button
                type="button"
                onClick={handleRetrieveKey}
                style={{
                  padding: '12px 24px',
                  backgroundColor: '#4E9F6E',
                  color: '#0D0D0F',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 0 20px rgba(78, 159, 110, 0.4)',
                }}
              >
                열쇠 인양하기 🗝️
              </button>
            )}
          </div>
        </div>

        {lastCraftResult && (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: '6px',
              backgroundColor: lastCraftResult.success ? 'rgba(78, 159, 110, 0.15)' : 'rgba(200, 82, 75, 0.15)',
              border: `1px solid ${lastCraftResult.success ? '#4E9F6E' : '#C8524B'}`,
              color: lastCraftResult.success ? '#7FD8A2' : '#ECA39D',
              fontSize: '0.88rem',
            }}
          >
            {lastCraftResult.message}
          </div>
        )}
      </div>
    </div>
  );
}
