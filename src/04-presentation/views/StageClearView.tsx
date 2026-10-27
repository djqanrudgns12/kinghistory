// 스테이지 클리어 뷰 (탈출 성공 팡파르, 획득 유물 요약, 다음 시대 진입)

import { useGameStore } from '../../02-application/stores/useGameStore';

export function StageClearView() {
  const currentStage = useGameStore((s) => s.currentStage);
  const session = useGameStore((s) => s.session);
  const nextStage = useGameStore((s) => s.nextStage);
  const setAppView = useGameStore((s) => s.setAppView);

  if (!currentStage || !session) return null;

  const isFinalStage = currentStage.stageNumber === 10;

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#0D0D0F',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '24px',
        color: '#F4F0E8',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '640px',
          backgroundColor: '#17171B',
          borderRadius: '14px',
          border: '2px solid #B99A5E',
          boxShadow: '0 0 50px rgba(185, 154, 94, 0.4)',
          padding: '36px',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '20px',
        }}
      >
        <div style={{ fontSize: '3.5rem' }}>🏆</div>
        <span
          style={{
            fontSize: '0.8rem',
            padding: '4px 12px',
            backgroundColor: 'rgba(185, 154, 94, 0.2)',
            color: '#B99A5E',
            borderRadius: '20px',
            fontWeight: 700,
          }}
        >
          STAGE {String(currentStage.stageNumber).padStart(2, '0')} CLEAR
        </span>

        <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>
          {currentStage.stageTitle}
          <br />
          <span style={{ color: '#7FD8A2' }}>탈출에 성공했습니다!</span>
        </h1>

        <div
          style={{
            backgroundColor: '#202026',
            borderRadius: '8px',
            padding: '18px 24px',
            width: '100%',
            boxSizing: 'border-box',
            textAlign: 'left',
            fontSize: '0.92rem',
            lineHeight: 1.6,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ color: '#A39E93' }}>시대 제단 10슬롯 봉안:</span>
            <strong style={{ color: '#7FD8A2' }}>10 / 10 완벽 복원</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ color: '#A39E93' }}>탈출 열쇠 인양:</span>
            <strong style={{ color: '#7FD8A2' }}>획득 완료</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#A39E93' }}>도감 등록 유물:</span>
            <strong style={{ color: '#E8C582' }}>{session.collectedObjectIds.length} / 150 개</strong>
          </div>
        </div>

        <p style={{ fontSize: '0.88rem', color: '#A39E93', lineHeight: 1.5 }}>
          시공간의 균열이 닫히고 다음 시대의 황실 수장고 문이 열렸습니다.
          <br />
          역사의 진정한 수호자가 되기 위해 계속해서 나아가세요!
        </p>

        <div style={{ display: 'flex', gap: '14px', width: '100%', marginTop: '10px' }}>
          <button
            type="button"
            onClick={() => setAppView('LOBBY')}
            style={{
              flex: 1,
              padding: '14px',
              backgroundColor: '#202028',
              border: '1px solid #33333F',
              borderRadius: '8px',
              color: '#A39E93',
              fontSize: '0.95rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            로비로 이동
          </button>

          <button
            type="button"
            onClick={nextStage}
            style={{
              flex: 2,
              padding: '14px',
              backgroundColor: '#B99A5E',
              color: '#0D0D0F',
              border: 'none',
              borderRadius: '8px',
              fontSize: '1rem',
              fontWeight: 800,
              cursor: 'pointer',
              boxShadow: '0 0 25px rgba(185, 154, 94, 0.45)',
            }}
          >
            {isFinalStage ? '최종 에필로그 보기 👑' : '다음 시대로 진입하기 ▶'}
          </button>
        </div>
      </div>
    </div>
  );
}
