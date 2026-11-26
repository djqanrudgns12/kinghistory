// 협소한 틈새 열쇠 드래그 인양 조작창
// 완성된 인양 도구를 화면에서 직접 드래그하여 틈새 깊은 곳의 열쇠에 자력을 흡착시키고 밖으로 끌어올리는 조작 UI

import { useRef, useState } from 'react';
import { useGameStore } from '../../02-application/stores/useGameStore';
import { classifyCraftingItemRole } from '../../01-domain/entities/CraftingRecipe';
import { soundService } from '../audio/SoundService';

export function NarrowGapModal() {
  const activeRecipe = useGameStore((s) => s.activeRecipe);
  const session = useGameStore((s) => s.session);
  const retrieveKey = useGameStore((s) => s.retrieveKey);
  const closeModal = useGameStore((s) => s.closeModal);
  const openModal = useGameStore((s) => s.openModal);
  const isMuted = useGameStore((s) => s.isMuted);

  const chamberRef = useRef<HTMLDivElement | null>(null);
  const [isDraggingTool, setIsDraggingTool] = useState(false);
  // 0 ~ 100 (%): 0 = 입구(위), 85 = 틈새 바닥 열쇠 위치(아래)
  const [toolDepthPct, setToolDepthPct] = useState(12);
  const [toolOffsetXPct, setToolOffsetXPct] = useState(50);
  const [isKeyAttached, setIsKeyAttached] = useState(false);

  if (!activeRecipe || !session) return null;

  const keyItemId = `KEY_${activeRecipe.stageId}`;
  const hasKey =
    activeRecipe.isKeyRetrieved ||
    session.inventory.some((i) => i.itemId === keyItemId);

  const hasFinalItem =
    activeRecipe.isCrafted ||
    session.inventory.some(
      (i) =>
        classifyCraftingItemRole(i, activeRecipe) === 'FINAL_ITEM' &&
        i.stageId === activeRecipe.stageId
    );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!hasFinalItem || hasKey) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDraggingTool(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingTool || !chamberRef.current || hasKey) return;
    const rect = chamberRef.current.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * 100;
    const relY = ((e.clientY - rect.top) / rect.height) * 100;

    // 좁은 통로 폭 안쪽으로 제한 (32% ~ 68%)
    const clampedX = Math.max(32, Math.min(68, relX));
    const clampedY = Math.max(8, Math.min(88, relY));

    setToolOffsetXPct(clampedX);
    setToolDepthPct(clampedY);

    // 열쇠 위치 (X: 50%, Y: 82%) 근접 시 자력 흡착
    const dx = clampedX - 50;
    const dy = clampedY - 82;
    if (!isKeyAttached && Math.sqrt(dx * dx + dy * dy) <= 13) {
      setIsKeyAttached(true);
      if (!isMuted) soundService.playItemPickup();
    }

    // 열쇠를 흡착한 채 입구(상단 <= 20%)까지 끌어올리면 인양 성공!
    if (isKeyAttached && clampedY <= 20) {
      setIsDraggingTool(false);
      retrieveKey();
      if (!isMuted) soundService.playKeyUnlock();
    }
  };

  const handlePointerUp = () => {
    setIsDraggingTool(false);
  };

  const handleKeyboardRetrieve = () => {
    if (!hasFinalItem || hasKey) return;
    retrieveKey();
    if (!isMuted) soundService.playKeyUnlock();
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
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
        userSelect: 'none',
      }}
    >
      <div
        className="vault-panel vault-panel-ornate"
        style={{
          width: '100%',
          maxWidth: '640px',
          maxHeight: '92vh',
          overflowY: 'auto',
          padding: '24px 26px',
          color: '#F4F0E8',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        {/* 헤더 */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span
              className="font-cinzel"
              style={{
                fontSize: '0.68rem',
                letterSpacing: '0.14em',
                padding: '2px 8px',
                backgroundColor: 'rgba(200, 82, 75, 0.14)',
                color: '#ECA39D',
                border: '1px solid rgba(200, 82, 75, 0.38)',
                borderRadius: '3px',
                fontWeight: 700,
              }}
            >
              NARROW FISSURE EXTRACTION
            </span>
            <h2
              className="font-serif-kr"
              style={{ margin: '6px 0 0 0', fontSize: '1.35rem', fontWeight: 800, color: '#F5F1E8' }}
            >
              협소한 석벽 틈새 열쇠 인양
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

        {/* 틈새 상황 설명 */}
        <div
          style={{
            backgroundColor: '#1C1C25',
            borderRadius: '6px',
            borderLeft: '3px solid #C8A86B',
            padding: '12px 15px',
            fontSize: '0.88rem',
            color: '#E0DDD5',
            lineHeight: 1.6,
          }}
        >
          <div>{activeRecipe.narrowGapKeyDesc}</div>
          <div style={{ fontSize: '0.8rem', color: '#E8C582', marginTop: '5px', fontWeight: 600 }}>
            {hasKey
              ? '✓ 인양 완료 — 중앙 대로비 남단의 [제12밀실 봉인 출구문]을 열 수 있습니다.'
              : hasFinalItem
              ? isKeyAttached
                ? '◆ 자력 코어에 열쇠가 흡착되었습니다. 그대로 상단 [인양 회수 구역]까지 끌어올리세요.'
                : `◆ 조작 안내: [${activeRecipe.craftedToolName}] 헤드를 마우스로 잡고 아래쪽 열쇠까지 내린 뒤 위로 끌어올리세요.`
              : `◆ 맨손으로는 닿지 않는 깊은 균열입니다. 먼저 조합 도면과 재료로 [${activeRecipe.craftedToolName}]을(를) 제작해야 합니다.`}
          </div>
        </div>

        {/* 좁은 틈새 드래그 조작 영역 */}
        <div
          ref={chamberRef}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{
            position: 'relative',
            width: '100%',
            height: '300px',
            backgroundColor: '#0D0D0F',
            borderRadius: '10px',
            border: '1.5px solid #2A2A32',
            overflow: 'hidden',
            touchAction: 'none',
          }}
        >
          {/* 좌우 암벽 / 장애물 표현 */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: '54px',
              bottom: 0,
              width: '26%',
              backgroundColor: '#1B1918',
              borderRight: '2px solid #64563D',
              borderTop: '2px solid #64563D',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#5E5B54',
              fontSize: '0.75rem',
              writingMode: 'vertical-rl',
            }}
          >
            협소한 석재·철망 벽면
          </div>
          <div
            style={{
              position: 'absolute',
              right: 0,
              top: '54px',
              bottom: 0,
              width: '26%',
              backgroundColor: '#1B1918',
              borderLeft: '2px solid #64563D',
              borderTop: '2px solid #64563D',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#5E5B54',
              fontSize: '0.75rem',
              writingMode: 'vertical-rl',
            }}
          >
            협소한 석재·철망 벽면
          </div>

          {/* 상단 인양 출구 구역 표시 */}
          <div
            style={{
              position: 'absolute',
              top: '8px',
              left: '28%',
              right: '28%',
              height: '42px',
              borderRadius: '8px',
              border: `1.5px dashed ${isKeyAttached && !hasKey ? '#4E9F6E' : 'rgba(185, 154, 94, 0.35)'}`,
              backgroundColor:
                isKeyAttached && !hasKey
                  ? 'rgba(78, 159, 110, 0.16)'
                  : 'rgba(23, 23, 27, 0.7)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.8rem',
              fontWeight: 700,
              color: isKeyAttached && !hasKey ? '#7FD8A2' : '#A39E93',
              pointerEvents: 'none',
            }}
          >
            {hasKey
              ? '✓ 열쇠 회수 완료!'
              : isKeyAttached
              ? '⬆️ 여기까지 드래그하여 열쇠 꺼내기!'
              : '틈새 입구 (인양 회수 구역)'}
          </div>

          {/* 바닥의 열쇠 (아직 자석에 안 붙었을 때) */}
          {!hasKey && !isKeyAttached && (
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '82%',
                transform: 'translate(-50%, -50%)',
                padding: '8px 14px',
                borderRadius: '20px',
                backgroundColor: 'rgba(185, 154, 94, 0.2)',
                border: '1.5px solid #C8A86B',
                boxShadow: '0 0 18px rgba(185, 154, 94, 0.45)',
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                fontSize: '0.84rem',
                fontWeight: 700,
                color: '#F4F0E8',
                pointerEvents: 'none',
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#F3DFA2" strokeWidth="2">
                <circle cx="7.5" cy="15.5" r="4.5" />
                <path d="m21 3-9.8 9.8" />
                <path d="m16 8 3 3" />
              </svg>
              <span>제12밀실 봉인 해제 열쇠</span>
            </div>
          )}

          {/* 인양 도구 연장 줄 시각화 */}
          {hasFinalItem && !hasKey && (
            <svg
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
              }}
            >
              <line
                x1="50%"
                y1="0%"
                x2={`${toolOffsetXPct}%`}
                y2={`${toolDepthPct}%`}
                stroke="#B99A5E"
                strokeWidth="4"
                strokeDasharray="6 3"
              />
            </svg>
          )}

          {/* 드래그 가능한 자석 인양 도구 헤드 */}
          {hasFinalItem && !hasKey && (
            <div
              onPointerDown={handlePointerDown}
              style={{
                position: 'absolute',
                left: `${toolOffsetXPct}%`,
                top: `${toolDepthPct}%`,
                transform: 'translate(-50%, -50%)',
                padding: '10px 14px',
                borderRadius: '8px',
                backgroundColor: isKeyAttached ? '#182E22' : '#1E1E28',
                border: `1.5px solid ${isKeyAttached ? '#7FD8A2' : isDraggingTool ? '#F4F0E8' : '#C8A86B'}`,
                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.85)',
                cursor: isDraggingTool ? 'grabbing' : 'grab',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '4px',
                minWidth: '136px',
                zIndex: 5,
              }}
            >
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#F4F0E8' }}>
                {activeRecipe.craftedToolName}
              </div>
              <div style={{ fontSize: '0.68rem', color: isKeyAttached ? '#7FD8A2' : '#E8C582', fontWeight: 600 }}>
                {isKeyAttached ? '▲ 열쇠 흡착됨 · 위로 인양' : '▼ 잡고 아래로 내리기'}
              </div>
            </div>
          )}

          {/* 완료 연출 */}
          {hasKey && (
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '52%',
                transform: 'translate(-50%, -50%)',
                backgroundColor: 'rgba(22, 46, 34, 0.92)',
                border: '1.5px solid #4E9F6E',
                borderRadius: '8px',
                padding: '20px 26px',
                textAlign: 'center',
              }}
            >
              <div
                className="font-serif-kr"
                style={{ fontSize: '1.05rem', fontWeight: 800, color: '#7FD8A2' }}
              >
                ◆ 제12밀실 봉인 해제 열쇠 회수 완료
              </div>
              <div style={{ fontSize: '0.82rem', color: '#D4D0C7', marginTop: '6px', lineHeight: 1.5 }}>
                10슬롯 제단 봉안을 마친 뒤 중앙 대로비 남단의 제12밀실 봉인문을 개방하세요.
              </div>
            </div>
          )}
        </div>

        {/* 하단 조작 버튼 */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
          {!hasFinalItem && !hasKey ? (
            <button
              type="button"
              className="btn-obsidian"
              onClick={() => openModal('LIBRARY_BOOK')}
              style={{ padding: '10px 18px', fontSize: '0.86rem', color: '#E8C582' }}
            >
              조합법 · 재료 단서 확인 (제작대 직접 방문 필요)
            </button>
          ) : hasFinalItem && !hasKey ? (
            <button
              type="button"
              className="btn-obsidian"
              onClick={handleKeyboardRetrieve}
              style={{ padding: '9px 15px', fontSize: '0.8rem', color: '#E8C582' }}
              title="키보드 접근성용 인양 버튼"
            >
              정밀 인양 보조 실행
            </button>
          ) : (
            <span />
          )}

          <button
            type="button"
            className={hasKey ? 'btn-imperial' : 'btn-obsidian'}
            onClick={closeModal}
            style={{ padding: '10px 20px', fontSize: '0.86rem' }}
          >
            {hasKey ? '확인 및 탐색 복귀' : '닫기'}
          </button>
        </div>
      </div>
    </div>
  );
}
