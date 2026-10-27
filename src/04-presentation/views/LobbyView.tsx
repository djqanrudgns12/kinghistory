// 메인 로비 뷰 (캐릭터 생성, 난이도 선택, 10개 스테이지 아카이브 그리드, 세션 이어하기)

import { useState, useEffect } from 'react';
import { useGameStore } from '../../02-application/stores/useGameStore';
import { STAGES_SEED } from '../../03-infrastructure/storage/seed-stages';
import type { CharacterGender, GameDifficulty } from '../../01-domain/entities/PlayerCharacter';
import { LocalProgressRepository } from '../../03-infrastructure/database/LocalProgressRepository';

const progressRepo = new LocalProgressRepository();

export function LobbyView() {
  const initNewGame = useGameStore((s) => s.initNewGame);
  const loadSavedGame = useGameStore((s) => s.loadSavedGame);
  const selectStage = useGameStore((s) => s.selectStage);
  const setAppView = useGameStore((s) => s.setAppView);
  const session = useGameStore((s) => s.session);

  const [name, setName] = useState('역사 탐험가');
  const [gender, setGender] = useState<CharacterGender>('MALE');
  const [difficulty, setDifficulty] = useState<GameDifficulty>('NORMAL');
  const [hasSavedSession, setHasSavedSession] = useState(false);

  useEffect(() => {
    progressRepo.getLatestSession().then((s) => {
      if (s) setHasSavedSession(true);
    });
  }, []);

  const handleStart = () => {
    if (!name.trim()) return;
    initNewGame(name.trim(), gender, difficulty);
  };

  const handleContinue = async () => {
    const success = await loadSavedGame();
    if (!success) {
      alert('저장된 기록을 찾을 수 없습니다.');
    }
  };

  const unlockedMax = session?.unlockedStageMax ?? 1;

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#0D0D0F',
        color: '#F4F0E8',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '36px 20px',
        boxSizing: 'border-box',
      }}
    >
      {/* 히어로 헤더 */}
      <div style={{ textAlign: 'center', maxWidth: '800px', marginBottom: '32px' }}>
        <div
          style={{
            display: 'inline-block',
            padding: '4px 14px',
            backgroundColor: 'rgba(185, 154, 94, 0.15)',
            border: '1px solid rgba(185, 154, 94, 0.35)',
            borderRadius: '20px',
            fontSize: '0.8rem',
            color: '#B99A5E',
            fontWeight: 700,
            letterSpacing: '1px',
            marginBottom: '14px',
          }}
        >
          THE OBSIDIAN VAULT · 8대 시대 역사 어드벤처
        </div>
        <h1
          style={{
            fontSize: '2.5rem',
            fontWeight: 900,
            color: '#F4F0E8',
            letterSpacing: '-0.5px',
            lineHeight: 1.25,
            marginBottom: '10px',
          }}
        >
          역사 방탈출: <span style={{ color: '#B99A5E' }}>황실 수장고의 비밀</span>
        </h1>
        <p style={{ fontSize: '1.05rem', color: '#A39E93', lineHeight: 1.6 }}>
          석기시대부터 일제강점기까지, 뒤엉킨 시공간의 황실 수장고.
          <br />
          80초 역사 퀴즈를 풀고, 3가지 재료로 열쇠를 인양하며, 10칸 제단의 시대 질서를 복원하라!
        </p>
      </div>

      {/* 캐릭터 프로필 생성 및 시작 패널 */}
      <div
        style={{
          width: '100%',
          maxWidth: '680px',
          backgroundColor: '#17171B',
          border: '1px solid rgba(185, 154, 94, 0.3)',
          borderRadius: '12px',
          padding: '28px',
          boxShadow: '0 20px 50px -10px rgba(0, 0, 0, 0.85)',
          marginBottom: '40px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}
      >
        <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#B99A5E' }}>
          탐험가 프로필 설정
        </h2>

        {/* 이름 입력 */}
        <div>
          <label style={{ display: 'block', fontSize: '0.88rem', color: '#A39E93', marginBottom: '6px' }}>
            탐험가 이름
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="이름을 입력하세요"
            style={{
              width: '100%',
              padding: '12px 14px',
              backgroundColor: '#202026',
              border: '1px solid #33333F',
              borderRadius: '8px',
              color: '#F4F0E8',
              fontSize: '1rem',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>

        {/* 성별 선택 */}
        <div>
          <label style={{ display: 'block', fontSize: '0.88rem', color: '#A39E93', marginBottom: '8px' }}>
            캐릭터 성별 (탐험가 아바타)
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <button
              type="button"
              onClick={() => setGender('MALE')}
              style={{
                padding: '12px',
                backgroundColor: gender === 'MALE' ? 'rgba(185, 154, 94, 0.25)' : '#202026',
                border: `1.5px solid ${gender === 'MALE' ? '#B99A5E' : '#33333F'}`,
                borderRadius: '8px',
                color: '#F4F0E8',
                fontSize: '0.95rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              👦 남학생 탐험가
            </button>
            <button
              type="button"
              onClick={() => setGender('FEMALE')}
              style={{
                padding: '12px',
                backgroundColor: gender === 'FEMALE' ? 'rgba(185, 154, 94, 0.25)' : '#202026',
                border: `1.5px solid ${gender === 'FEMALE' ? '#B99A5E' : '#33333F'}`,
                borderRadius: '8px',
                color: '#F4F0E8',
                fontSize: '0.95rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              👧 여학생 탐험가
            </button>
          </div>
        </div>

        {/* 난이도 모드 선택 (Q2-C 결정사항 반영) */}
        <div>
          <label style={{ display: 'block', fontSize: '0.88rem', color: '#A39E93', marginBottom: '8px' }}>
            난이도 모드 선택
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div
              onClick={() => setDifficulty('NORMAL')}
              style={{
                padding: '14px',
                backgroundColor: difficulty === 'NORMAL' ? 'rgba(78, 159, 110, 0.15)' : '#202026',
                border: `1.5px solid ${difficulty === 'NORMAL' ? '#4E9F6E' : '#33333F'}`,
                borderRadius: '8px',
                cursor: 'pointer',
              }}
            >
              <div style={{ fontWeight: 700, color: '#7FD8A2', fontSize: '0.95rem' }}>
                🟢 일반 학습 모드
              </div>
              <p style={{ fontSize: '0.78rem', color: '#A39E93', marginTop: '4px', lineHeight: 1.4 }}>
                제단 오답 시 <strong>현재 스테이지 제단만 리셋</strong>되어 부담 없이 학습할 수 있습니다.
              </p>
            </div>

            <div
              onClick={() => setDifficulty('CHALLENGE')}
              style={{
                padding: '14px',
                backgroundColor: difficulty === 'CHALLENGE' ? 'rgba(200, 82, 75, 0.18)' : '#202026',
                border: `1.5px solid ${difficulty === 'CHALLENGE' ? '#C8524B' : '#33333F'}`,
                borderRadius: '8px',
                cursor: 'pointer',
              }}
            >
              <div style={{ fontWeight: 700, color: '#ECA39D', fontSize: '0.95rem' }}>
                🔴 도전 수장고 모드
              </div>
              <p style={{ fontSize: '0.78rem', color: '#A39E93', marginTop: '4px', lineHeight: 1.4 }}>
                제단 오답 시 <strong>Stage 1 전체 리셋</strong>! 완벽한 역사 지식을 요구하는 하드코어 모드.
              </p>
            </div>
          </div>
        </div>

        {/* 시작 & 이어하기 버튼 */}
        <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
          <button
            type="button"
            onClick={handleStart}
            style={{
              flex: 1,
              padding: '14px',
              backgroundColor: '#B99A5E',
              color: '#0D0D0F',
              border: 'none',
              borderRadius: '8px',
              fontSize: '1.05rem',
              fontWeight: 800,
              cursor: 'pointer',
              boxShadow: '0 0 25px rgba(185, 154, 94, 0.4)',
              transition: 'all 0.2s',
            }}
          >
            새로운 탐험 시작하기 🗝️
          </button>

          {hasSavedSession && (
            <button
              type="button"
              onClick={handleContinue}
              style={{
                padding: '14px 24px',
                backgroundColor: '#262633',
                color: '#E8C582',
                border: '1.5px solid #D49B35',
                borderRadius: '8px',
                fontSize: '0.95rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              이어서 하기 ▶
            </button>
          )}
        </div>
      </div>

      {/* 10개 스테이지 아카이브 그리드 */}
      <div style={{ width: '100%', maxWidth: '960px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#F4F0E8' }}>
            황실 수장고 10대 관문 (Stages)
          </h2>
          <button
            type="button"
            onClick={() => setAppView('ENCYCLOPEDIA')}
            style={{
              padding: '8px 16px',
              backgroundColor: 'rgba(185, 154, 94, 0.15)',
              border: '1px solid rgba(185, 154, 94, 0.35)',
              color: '#B99A5E',
              borderRadius: '6px',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            📖 유물·위인 대도감 (150종) 보기
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
          {STAGES_SEED.map((st) => {
            const isUnlocked = st.stageNumber <= unlockedMax;

            return (
              <div
                key={st.stageId}
                onClick={() => {
                  if (isUnlocked) selectStage(st.stageNumber);
                }}
                style={{
                  backgroundColor: isUnlocked ? '#1A1A22' : '#121216',
                  border: `1.5px solid ${isUnlocked ? 'rgba(185, 154, 94, 0.35)' : '#26262E'}`,
                  borderRadius: '10px',
                  padding: '18px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  cursor: isUnlocked ? 'pointer' : 'not-allowed',
                  opacity: isUnlocked ? 1 : 0.45,
                  transition: 'all 0.2s ease',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      color: isUnlocked ? '#B99A5E' : '#666675',
                    }}
                  >
                    STAGE {String(st.stageNumber).padStart(2, '0')}
                  </span>
                  <span style={{ fontSize: '0.78rem' }}>
                    {isUnlocked ? '🔓 개방됨' : '🔒 잠김'}
                  </span>
                </div>

                <div style={{ fontSize: '1.05rem', fontWeight: 700, color: isUnlocked ? '#F4F0E8' : '#777785' }}>
                  {st.stageTitle}
                </div>

                <p style={{ fontSize: '0.8rem', color: '#A39E93', lineHeight: 1.45, marginTop: '4px' }}>
                  {st.briefingLore.slice(0, 75)}...
                </p>

                <div style={{ fontSize: '0.72rem', color: '#888896', marginTop: 'auto', paddingTop: '6px' }}>
                  음악: {st.bgmConcept.slice(0, 24)}...
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
