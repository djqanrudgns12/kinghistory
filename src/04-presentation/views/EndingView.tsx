// 최종 엔딩 에필로그 뷰 — 학교의 비밀이야기 수호 인증서

import { APP_NAME, APP_VERSION_LABEL } from '../../01-domain/constants/appMetadata';
import {
  SECRET_ROOM_26_REWARD_IMAGE,
  SECRET_ROOM_26_REWARD_NAME,
} from '../../01-domain/constants/secretRoom26Reward';
import { useGameStore } from '../../02-application/stores/useGameStore';
import { getDifficultyConfig } from '../../01-domain/entities/PlayerCharacter';

export function EndingView() {
  const session = useGameStore((s) => s.session);
  const setAppView = useGameStore((s) => s.setAppView);
  const restartUnifiedRun = useGameStore((s) => s.restartUnifiedRun);

  if (!session) return null;

  const totalQuizzes = session.quizLogs.length;
  const correctQuizzes = session.quizLogs.filter((q) => q.isCorrect).length;
  const accuracy = totalQuizzes > 0 ? Math.round((correctQuizzes / totalQuizzes) * 100) : 100;
  const secret26Reward = session.inventory.find((i) => i.itemType === 'SECRET_REWARD');

  return (
    <div
      className="vault-bg"
      style={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '32px 20px',
      }}
    >
      <div
        className="vault-panel-ornate vault-fade-in"
        style={{
          width: '100%',
          maxWidth: '720px',
          padding: '46px 44px',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '22px',
        }}
      >
        {/* 황실 금관 문장 SVG */}
        <div
          style={{
            width: '74px',
            height: '74px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(223, 184, 96, 0.25) 0%, rgba(16, 16, 22, 0.96) 75%)',
            border: '1.5px solid #C8A86B',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 38px rgba(200, 168, 107, 0.28)',
          }}
        >
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#F3DFA2" strokeWidth="1.7">
            <path d="M3 18h18l-2-10-4.5 4L12 5 9.5 12 5 8 3 18Z" />
            <line x1="3" y1="21" x2="21" y2="21" />
          </svg>
        </div>

        <div
          className="font-cinzel"
          style={{
            fontSize: '0.76rem',
            padding: '4px 16px',
            backgroundColor: 'rgba(200, 168, 107, 0.14)',
            border: '1px solid rgba(200, 168, 107, 0.4)',
            color: '#E8C582',
            borderRadius: '4px',
            fontWeight: 700,
            letterSpacing: '0.2em',
          }}
        >
          {APP_NAME} · GRAND FINALE · {APP_VERSION_LABEL}
        </div>

        <h1
          className="font-serif-kr"
          style={{ margin: 0, fontSize: '2.05rem', fontWeight: 800, lineHeight: 1.38 }}
        >
          {APP_NAME}의 모든 봉인을 복원한
          <br />
          <span className="vault-gold-text">오천 년 역사의 수호자</span>
        </h1>

        <p style={{ margin: 0, fontSize: '0.94rem', color: '#CFC9BD', lineHeight: 1.75, maxWidth: '580px' }}>
          선사시대의 석기부터 단군의 개천, 삼국의 기상, 고려의 비색, 조선의 학문, 대한제국과 독립운동의 숭고한 정신까지 — 10대 시대 전시관이 하나로 연결된 통합 대미궁을 모두 돌파하여 역사의 연대기를 온전히 되찾았습니다.
        </p>

        {/* 황실 역사 수호 인증서 */}
        <div
          style={{
            width: '100%',
            backgroundColor: 'rgba(13, 13, 19, 0.9)',
            borderRadius: '8px',
            border: '1px solid rgba(200, 168, 107, 0.45)',
            padding: '24px 28px',
            boxSizing: 'border-box',
            textAlign: 'left',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <div
            className="font-serif-kr"
            style={{
              textAlign: 'center',
              fontSize: '1.05rem',
              fontWeight: 700,
              color: '#E8C582',
              borderBottom: '1px solid rgba(200, 168, 107, 0.25)',
              paddingBottom: '10px',
              letterSpacing: '0.04em',
            }}
          >
            ◆ {APP_NAME} 역사 수호 인증서 ({APP_VERSION_LABEL}) ◆
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '12px 18px',
              fontSize: '0.88rem',
            }}
          >
            <div>
              <span style={{ color: '#9E988C' }}>수호자 성명 · </span>
              <strong style={{ color: '#F5F1E8' }}>{session.learnerName}</strong>
            </div>
            <div>
              <span style={{ color: '#9E988C' }}>탐사 규율 · </span>
              <strong style={{ color: getDifficultyConfig(session.difficulty).color }}>
                {getDifficultyConfig(session.difficulty).label} 모드 ({getDifficultyConfig(session.difficulty).badge})
              </strong>
            </div>
            <div>
              <span style={{ color: '#9E988C' }}>통합 대제단 복원 · </span>
              <strong className="tabular-nums" style={{ color: '#7FD8A2' }}>
                10대 시대 전 구역 완수
              </strong>
            </div>
            <div>
              <span style={{ color: '#9E988C' }}>봉인 발동 횟수 · </span>
              <strong className="tabular-nums">{session.resetCount} 회</strong>
            </div>
            <div>
              <span style={{ color: '#9E988C' }}>사료 감정 정확도 · </span>
              <strong className="tabular-nums" style={{ color: '#E8C582' }}>
                {accuracy}% ({correctQuizzes}/{totalQuizzes})
              </strong>
            </div>
            <div>
              <span style={{ color: '#9E988C' }}>도감 보존 유물 · </span>
              <strong className="tabular-nums">{session.collectedObjectIds.length} / 150 종</strong>
            </div>
          </div>

          {secret26Reward && (
            <div
              style={{
                marginTop: '6px',
                padding: '12px 14px',
                borderRadius: '8px',
                background: 'rgba(44, 24, 68, 0.55)',
                border: '1px solid rgba(246, 224, 94, 0.5)',
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
              }}
            >
              <img
                src={secret26Reward.imageUrl || SECRET_ROOM_26_REWARD_IMAGE}
                alt={secret26Reward.nameKo || SECRET_ROOM_26_REWARD_NAME}
                style={{
                  width: '56px',
                  height: '56px',
                  objectFit: 'contain',
                  borderRadius: '50%',
                  backgroundColor: '#FFFFFF',
                  padding: '4px',
                  border: '2px solid #F6E05E',
                  flexShrink: 0,
                }}
              />
              <div>
                <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#FAF089' }}>
                  🏆 {secret26Reward.nameKo || SECRET_ROOM_26_REWARD_NAME} 보유
                </div>
                <div style={{ fontSize: '0.76rem', color: '#D6BCFA', marginTop: '2px' }}>
                  26번 비밀의 방 황실 비보 금고 비밀 문제를 완벽히 해결한 명예 수호자
                </div>
              </div>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: '12px', width: '100%', marginTop: '6px' }}>
          <button
            type="button"
            className="btn-obsidian"
            onClick={() => setAppView('LOBBY')}
            style={{ flex: 1, justifyContent: 'center', padding: '13px 18px' }}
          >
            메인 로비로 복귀
          </button>
          <button
            type="button"
            className="btn-imperial"
            onClick={() => restartUnifiedRun()}
            style={{ flex: 1, padding: '13px 18px' }}
          >
            통합 대미궁 다시 탐사하기
          </button>
        </div>
      </div>
    </div>
  );
}
