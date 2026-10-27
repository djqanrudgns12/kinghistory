// 최종 엔딩 에필로그 뷰 (10대 관문 올클리어, 황실 수장고 수호 인증서)

import { useGameStore } from '../../02-application/stores/useGameStore';

export function EndingView() {
  const session = useGameStore((s) => s.session);
  const setAppView = useGameStore((s) => s.setAppView);
  const selectStage = useGameStore((s) => s.selectStage);

  if (!session) return null;

  const totalQuizzes = session.quizLogs.length;
  const correctQuizzes = session.quizLogs.filter((q) => q.isCorrect).length;
  const accuracy = totalQuizzes > 0 ? Math.round((correctQuizzes / totalQuizzes) * 100) : 100;

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#0D0D0F',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '30px 20px',
        color: '#F4F0E8',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '720px',
          backgroundColor: '#17171B',
          borderRadius: '16px',
          border: '2.5px solid #B99A5E',
          boxShadow: '0 0 70px rgba(185, 154, 94, 0.45)',
          padding: '40px',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '24px',
        }}
      >
        <div style={{ fontSize: '4rem' }}>👑</div>
        <div
          style={{
            fontSize: '0.82rem',
            padding: '4px 14px',
            backgroundColor: 'rgba(185, 154, 94, 0.2)',
            color: '#B99A5E',
            borderRadius: '20px',
            fontWeight: 800,
            letterSpacing: '1px',
          }}
        >
          THE OBSIDIAN VAULT · GRAND FINALE
        </div>

        <h1 style={{ fontSize: '2.2rem', fontWeight: 900, lineHeight: 1.3 }}>
          황실 수장고의 비밀을 밝혀낸
          <br />
          <span style={{ color: '#B99A5E' }}>진정한 역사의 수호자여!</span>
        </h1>

        <p style={{ fontSize: '0.98rem', color: '#D4CFC5', lineHeight: 1.7, maxWidth: '600px' }}>
          석기시대의 어두운 동굴에서 시작하여, 단군의 개천과 삼국의 용맹, 고려의 비색과 조선의 지혜, 대한제국의 기개와 일제강점기의 숭고한 희생까지...
          <br />
          그대는 10대 관문의 시험을 모두 통과하고 뒤엉켰던 5천 년의 시공간 질서를 완벽히 회복하였습니다.
        </p>

        {/* 황실 수호 인증서 카드 */}
        <div
          style={{
            width: '100%',
            backgroundColor: '#202028',
            borderRadius: '10px',
            border: '1.5px solid #D49B35',
            padding: '24px',
            boxSizing: 'border-box',
            textAlign: 'left',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <div style={{ textAlign: 'center', fontSize: '1.1rem', fontWeight: 700, color: '#E8C582', borderBottom: '1px solid rgba(212, 155, 53, 0.3)', paddingBottom: '8px' }}>
            📜 황실 역사 수호 인증서
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.9rem' }}>
            <div>
              <span style={{ color: '#A39E93' }}>수호자 성명: </span>
              <strong>{session.learnerName}</strong>
            </div>
            <div>
              <span style={{ color: '#A39E93' }}>도전 난이도: </span>
              <strong style={{ color: session.difficulty === 'CHALLENGE' ? '#ECA39D' : '#7FD8A2' }}>
                {session.difficulty === 'CHALLENGE' ? '도전 수장고 모드 (완전 정복)' : '일반 학습 모드'}
              </strong>
            </div>
            <div>
              <span style={{ color: '#A39E93' }}>클리어 관문: </span>
              <strong style={{ color: '#7FD8A2' }}>10 / 10 전 관문 돌파</strong>
            </div>
            <div>
              <span style={{ color: '#A39E93' }}>수장고 리셋 횟수: </span>
              <strong>{session.resetCount} 회</strong>
            </div>
            <div>
              <span style={{ color: '#A39E93' }}>역사 퀴즈 정답률: </span>
              <strong style={{ color: '#E8C582' }}>{accuracy}% ({correctQuizzes}/{totalQuizzes}문항)</strong>
            </div>
            <div>
              <span style={{ color: '#A39E93' }}>수집 유물 도감: </span>
              <strong>{session.collectedObjectIds.length} / 150 종</strong>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '14px', width: '100%', marginTop: '8px' }}>
          <button
            type="button"
            onClick={() => setAppView('LOBBY')}
            style={{
              flex: 1,
              padding: '14px',
              backgroundColor: '#202028',
              border: '1px solid #33333F',
              borderRadius: '8px',
              color: '#F4F0E8',
              fontSize: '1rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            메인 로비로 이동
          </button>
          <button
            type="button"
            onClick={() => selectStage(1)}
            style={{
              flex: 1,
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
            Stage 01부터 다시 플레이
          </button>
        </div>
      </div>
    </div>
  );
}
