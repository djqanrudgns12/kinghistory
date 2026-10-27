// 도전 모드 제단 검증 실패 리셋 경고 모달 (Stage 1 전체 리셋 페널티)

import { useGameStore } from '../../02-application/stores/useGameStore';

export function ResetAlertModal() {
  const lastAltarResult = useGameStore((s) => s.lastAltarResult);
  const selectStage = useGameStore((s) => s.selectStage);
  const closeModal = useGameStore((s) => s.closeModal);

  if (!lastAltarResult) return null;

  const handleRestartStage1 = () => {
    closeModal();
    selectStage(1);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(20, 5, 5, 0.94)',
        backdropFilter: 'blur(10px)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 120,
        padding: '16px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '560px',
          backgroundColor: '#1E1214',
          borderRadius: '12px',
          border: '2px solid #C8524B',
          boxShadow: '0 0 60px rgba(200, 82, 75, 0.5)',
          padding: '32px',
          color: '#F4F0E8',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: '18px',
        }}
      >
        <div style={{ fontSize: '3rem' }}>⚠️</div>
        <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#C8524B' }}>
          수장고 고대 함정 발동!
        </h2>

        <div
          style={{
            backgroundColor: 'rgba(200, 82, 75, 0.15)',
            border: '1px solid rgba(200, 82, 75, 0.4)',
            borderRadius: '8px',
            padding: '16px',
            fontSize: '0.95rem',
            lineHeight: 1.6,
            color: '#F0D5D3',
          }}
        >
          {lastAltarResult.message}
        </div>

        <p style={{ fontSize: '0.85rem', color: '#A39E93' }}>
          [도전 수장고 모드]에서는 잘못된 유물이 제단에 닿는 순간 수장고 전체가 봉인되며 처음(Stage 1)으로 리셋됩니다.
        </p>

        <button
          type="button"
          onClick={handleRestartStage1}
          style={{
            marginTop: '8px',
            padding: '14px 32px',
            backgroundColor: '#C8524B',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '8px',
            fontSize: '1.05rem',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 0 25px rgba(200, 82, 75, 0.6)',
            transition: 'all 0.2s',
          }}
        >
          Stage 01부터 다시 도전하기
        </button>
      </div>
    </div>
  );
}
