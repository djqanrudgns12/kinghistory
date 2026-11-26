// 도전 모드 제단 검증 실패 리셋 경고 모달 — 황실 봉인 경보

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
        backgroundColor: 'rgba(14, 5, 7, 0.92)',
        backdropFilter: 'blur(10px)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 120,
        padding: '18px',
      }}
    >
      <div
        className="vault-fade-in"
        style={{
          width: '100%',
          maxWidth: '540px',
          backgroundColor: '#1E1114',
          borderRadius: '2px',
          border: '3px solid #090506',
          boxShadow:
            'inset 3px 3px 0 #D6655E, inset -3px -3px 0 #5C1F1C, 0 12px 0 rgba(0, 0, 0, 0.75), 0 24px 64px rgba(0, 0, 0, 0.92)',
          padding: '36px 34px',
          color: '#F4F0E8',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: '18px',
        }}
      >
        <div
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '2px',
            backgroundColor: 'rgba(200, 82, 75, 0.16)',
            border: '2px solid rgba(214, 101, 94, 0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#E57368" strokeWidth="2">
            <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
        </div>

        <div>
          <div
            className="font-cinzel"
            style={{
              fontSize: '0.72rem',
              letterSpacing: '0.18em',
              color: '#E57368',
              fontWeight: 700,
              marginBottom: '6px',
            }}
          >
            CHRONO SEAL TRIGGERED
          </div>
          <h2
            className="font-serif-kr"
            style={{ margin: 0, fontSize: '1.55rem', fontWeight: 800, color: '#F5C2BE' }}
          >
            수장고 고대 방어 봉인 발동
          </h2>
        </div>

        <div
          style={{
            width: '100%',
            boxSizing: 'border-box',
            backgroundColor: 'rgba(200, 82, 75, 0.1)',
            border: '1px solid rgba(200, 82, 75, 0.35)',
            borderRadius: '6px',
            padding: '15px 18px',
            fontSize: '0.92rem',
            lineHeight: 1.65,
            color: '#F0D5D3',
          }}
        >
          {lastAltarResult.message}
        </div>

        <p style={{ margin: 0, fontSize: '0.84rem', color: '#A89E9A', lineHeight: 1.6 }}>
          도전 수장고 규율에 따라 시대 고증이 어긋난 사료가 제단에 놓이는 즉시 전 회랑이 봉인되며 통합 대미궁이 처음부터 초기화됩니다.
        </p>

        <button
          type="button"
          onClick={handleRestartStage1}
          style={{
            marginTop: '4px',
            padding: '12px 28px',
            background: 'linear-gradient(180deg, #D15B54 0%, #A93E38 100%)',
            color: '#FFFFFF',
            border: '1px solid rgba(255, 190, 185, 0.35)',
            borderRadius: '6px',
            fontSize: '0.95rem',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 8px 24px rgba(180, 60, 54, 0.45)',
          }}
        >
          통합 대미궁 처음부터 다시 도전하기
        </button>
      </div>
    </div>
  );
}
