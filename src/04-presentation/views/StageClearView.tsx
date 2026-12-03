// 스테이지 클리어 뷰 — 학교의 비밀이야기 봉인 해제 기록장

import { APP_NAME, APP_VERSION_LABEL } from '../../01-domain/constants/appMetadata';
import { useGameStore } from '../../02-application/stores/useGameStore';

export function StageClearView() {
  const currentStage = useGameStore((s) => s.currentStage);
  const session = useGameStore((s) => s.session);
  const nextStage = useGameStore((s) => s.nextStage);
  const setAppView = useGameStore((s) => s.setAppView);

  if (!currentStage || !session) return null;

  const isFinalStage = true;

  return (
    <div
      className="vault-bg"
      style={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '28px 20px',
      }}
    >
      <div
        className="vault-panel-ornate vault-fade-in"
        style={{
          width: '100%',
          maxWidth: '620px',
          padding: '44px 40px',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '22px',
        }}
      >
        {/* 황실 월계수·성광 인장 SVG */}
        <div
          style={{
            width: '68px',
            height: '68px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(200, 168, 107, 0.22) 0%, rgba(16, 16, 22, 0.95) 75%)',
            border: '1.5px solid rgba(200, 168, 107, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 32px rgba(200, 168, 107, 0.24)',
          }}
        >
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#E8C582" strokeWidth="1.7">
            <polygon points="12 2 15.1 8.4 22 9.3 17 14.2 18.2 21 12 17.7 5.8 21 7 14.2 2 9.3 8.9 8.4 12 2" />
          </svg>
        </div>

        <span
          className="font-cinzel tabular-nums"
          style={{
            fontSize: '0.76rem',
            padding: '4px 14px',
            backgroundColor: 'rgba(200, 168, 107, 0.14)',
            border: '1px solid rgba(200, 168, 107, 0.36)',
            color: '#E8C582',
            borderRadius: '4px',
            fontWeight: 700,
            letterSpacing: '0.18em',
          }}
        >
          {APP_NAME} · GATE {String(currentStage.stageNumber).padStart(2, '0')} · {APP_VERSION_LABEL}
        </span>

        <div>
          <h1
            className="font-serif-kr"
            style={{ margin: 0, fontSize: '1.9rem', fontWeight: 800, lineHeight: 1.35, color: '#F5F1E8' }}
          >
            {currentStage.stageTitle}
          </h1>
          <div
            className="font-serif-kr"
            style={{ marginTop: '6px', fontSize: '1.15rem', fontWeight: 700, color: '#7FD8A2' }}
          >
            시공간 봉인 복원 및 탈출 완료
          </div>
        </div>

        <div className="vault-divider" />

        <div
          style={{
            backgroundColor: 'rgba(14, 14, 20, 0.85)',
            border: '1px solid rgba(185, 154, 94, 0.24)',
            borderRadius: '8px',
            padding: '18px 22px',
            width: '100%',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            fontSize: '0.9rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#9E988C' }}>시대 대제단 10슬롯 봉안</span>
            <strong className="tabular-nums" style={{ color: '#7FD8A2' }}>
              10 / 10 완벽 복원
            </strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#9E988C' }}>제12밀실 봉인 열쇠 인양</span>
            <strong style={{ color: '#7FD8A2' }}>해금 완료</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#9E988C' }}>황실 도감 누적 감정 유물</span>
            <strong className="tabular-nums" style={{ color: '#E8C582' }}>
              {session.collectedObjectIds.length} / 150 종
            </strong>
          </div>
        </div>

        <p style={{ margin: 0, fontSize: '0.88rem', color: '#A69F92', lineHeight: 1.65 }}>
          {APP_NAME}의 모든 봉인을 해제하고 유물 복원을 완수하여 대정문으로 탈출했습니다!
        </p>

        <div style={{ display: 'flex', gap: '12px', width: '100%', marginTop: '6px' }}>
          <button
            type="button"
            className="btn-obsidian"
            onClick={() => setAppView('LOBBY')}
            style={{ flex: 1, justifyContent: 'center', padding: '13px 16px' }}
          >
            수장고 로비
          </button>

          <button
            type="button"
            className="btn-imperial"
            onClick={nextStage}
            style={{ flex: 2, padding: '13px 20px' }}
          >
            {isFinalStage ? '최종 수호 인증서 열람' : '다음 시대 관문 진입'}
          </button>
        </div>
      </div>
    </div>
  );
}
