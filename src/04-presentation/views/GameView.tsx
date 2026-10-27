// 인게임 메인 뷰 (상단 HUD, 2D 캔버스, 단축키 툴바, 모달 통합)

import { useEffect } from 'react';
import { useGameStore } from '../../02-application/stores/useGameStore';
import { GameCanvas } from '../game/GameCanvas';
import { QuizModal } from '../modals/QuizModal';
import { WorkbenchModal } from '../modals/WorkbenchModal';
import { AltarModal } from '../modals/AltarModal';
import { InventoryModal } from '../modals/InventoryModal';
import { ResetAlertModal } from '../modals/ResetAlertModal';
import { soundService } from '../audio/SoundService';

export function GameView() {
  const currentStage = useGameStore((s) => s.currentStage);
  const session = useGameStore((s) => s.session);
  const altarSlots = useGameStore((s) => s.altarSlots);
  const activeModal = useGameStore((s) => s.activeModal);
  const notificationMessage = useGameStore((s) => s.notificationMessage);
  const isMuted = useGameStore((s) => s.isMuted);

  const openModal = useGameStore((s) => s.openModal);
  const setAppView = useGameStore((s) => s.setAppView);
  const toggleMute = useGameStore((s) => s.toggleMute);

  // 스테이지 변경 시 BGM 시작
  useEffect(() => {
    if (currentStage) {
      soundService.startEraBgm(currentStage.stageNumber, isMuted);
    }
    return () => {
      soundService.stopBgm();
    };
  }, [currentStage, isMuted]);

  if (!currentStage || !session) return null;

  const hasKey = session.inventory.some(
    (i) => i.itemType === 'KEY' && i.stageId === currentStage.stageId
  );
  const occupiedAltarCount = altarSlots.filter((s) => s !== null).length;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100vw',
        height: '100vh',
        backgroundColor: '#0D0D0F',
        overflow: 'hidden',
        color: '#F4F0E8',
        userSelect: 'none',
      }}
    >
      {/* 1. 상단 HUD 바 */}
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '10px 20px',
          backgroundColor: '#17171B',
          borderBottom: '1px solid rgba(185, 154, 94, 0.3)',
          zIndex: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <button
            type="button"
            onClick={() => setAppView('LOBBY')}
            style={{
              padding: '6px 12px',
              backgroundColor: '#202028',
              border: '1px solid #33333F',
              borderRadius: '6px',
              color: '#A39E93',
              fontSize: '0.8rem',
              cursor: 'pointer',
            }}
          >
            ← 로비로
          </button>
          <div>
            <div style={{ fontSize: '0.72rem', color: '#B99A5E', fontWeight: 600 }}>
              STAGE {String(currentStage.stageNumber).padStart(2, '0')} · {currentStage.spatialBackground}
            </div>
            <div style={{ fontSize: '1.05rem', fontWeight: 700 }}>{currentStage.stageTitle}</div>
          </div>
        </div>

        {/* 미션 진행 상태 계측기 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              padding: '6px 12px',
              backgroundColor: '#202028',
              borderRadius: '6px',
              border: '1px solid #33333F',
              fontSize: '0.82rem',
              display: 'flex',
              gap: '6px',
              alignItems: 'center',
            }}
          >
            <span>🏛️ 제단 봉안:</span>
            <strong style={{ color: occupiedAltarCount === 10 ? '#7FD8A2' : '#E8C582' }}>
              {occupiedAltarCount} / 10 칸
            </strong>
          </div>

          <div
            style={{
              padding: '6px 12px',
              backgroundColor: '#202028',
              borderRadius: '6px',
              border: '1px solid #33333F',
              fontSize: '0.82rem',
              display: 'flex',
              gap: '6px',
              alignItems: 'center',
            }}
          >
            <span>🗝️ 열쇠:</span>
            <strong style={{ color: hasKey ? '#7FD8A2' : '#C8524B' }}>
              {hasKey ? '획득 완료' : '미획득 (인양 필요)'}
            </strong>
          </div>

          {/* 단축 버튼 그룹 */}
          <button
            type="button"
            onClick={() => openModal('WORKBENCH')}
            style={{
              padding: '6px 12px',
              backgroundColor: '#2A261D',
              border: '1px solid #D49B35',
              borderRadius: '6px',
              color: '#E8C582',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            ⚙️ 제작대 [C]
          </button>

          <button
            type="button"
            onClick={() => openModal('ALTAR')}
            style={{
              padding: '6px 12px',
              backgroundColor: 'rgba(185, 154, 94, 0.2)',
              border: '1px solid #B99A5E',
              borderRadius: '6px',
              color: '#F4F0E8',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            🏛️ 제단 배치 [E]
          </button>

          <button
            type="button"
            onClick={() => openModal('INVENTORY')}
            style={{
              padding: '6px 12px',
              backgroundColor: '#202028',
              border: '1px solid #33333F',
              borderRadius: '6px',
              color: '#A39E93',
              fontSize: '0.82rem',
              cursor: 'pointer',
            }}
          >
            🎒 소지품 [I]
          </button>

          <button
            type="button"
            onClick={toggleMute}
            style={{
              padding: '6px 10px',
              backgroundColor: '#202028',
              border: '1px solid #33333F',
              borderRadius: '6px',
              color: isMuted ? '#C8524B' : '#7FD8A2',
              fontSize: '0.82rem',
              cursor: 'pointer',
            }}
            title="배경음악 음소거 토글"
          >
            {isMuted ? '🔇 음소거' : '🔊 사운드'}
          </button>
        </div>
      </header>

      {/* 2. 메인 2D 게임 캔버스 뷰 */}
      <main
        style={{
          flex: 1,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          position: 'relative',
          padding: '10px',
          boxSizing: 'border-box',
        }}
      >
        <GameCanvas />

        {/* 하단 토스트 알림 메시지 */}
        {notificationMessage && (
          <div
            style={{
              position: 'absolute',
              bottom: '16px',
              left: '50%',
              transform: 'translateX(-50%)',
              backgroundColor: 'rgba(23, 23, 27, 0.95)',
              border: '1px solid #B99A5E',
              color: '#F4F0E8',
              padding: '8px 20px',
              borderRadius: '20px',
              fontSize: '0.85rem',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.8)',
              pointerEvents: 'none',
              zIndex: 20,
            }}
          >
            {notificationMessage}
          </div>
        )}
      </main>

      {/* 3. 모달 레이어 */}
      {activeModal === 'QUIZ' && <QuizModal />}
      {activeModal === 'WORKBENCH' && <WorkbenchModal />}
      {activeModal === 'ALTAR' && <AltarModal />}
      {activeModal === 'INVENTORY' && <InventoryModal />}
      {activeModal === 'RESET_ALERT' && <ResetAlertModal />}
    </div>
  );
}
