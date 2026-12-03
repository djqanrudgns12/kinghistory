// 80초 역사 감정 모달 — Royal Obsidian Archive 디자인 (고정밀 원형 타이머, 4지선다 아카이브 카드, 사료 해설)

import { useState, useEffect } from 'react';
import { useGameStore } from '../../02-application/stores/useGameStore';
import { getMaskedHistoricalTitle } from '../../01-domain/entities/HistoricalObject';
import { soundService } from '../audio/SoundService';

export function QuizModal() {
  const activeQuiz = useGameStore((s) => s.activeQuiz);
  const activeQuizObject = useGameStore((s) => s.activeQuizObject);
  const activeQuizHidingSpot = useGameStore((s) => s.activeQuizHidingSpot);
  const lastQuizResult = useGameStore((s) => s.lastQuizResult);
  const submitQuizAnswer = useGameStore((s) => s.submitQuizAnswer);
  const closeModal = useGameStore((s) => s.closeModal);
  const isMuted = useGameStore((s) => s.isMuted);

  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [selectedOption, setSelectedOption] = useState<'A' | 'B' | 'C' | 'D' | null>(null);

  const timeLeft = Math.max(0, 80 - elapsedSeconds);

  // 80초 카운트다운 타이머
  useEffect(() => {
    if (!activeQuiz || lastQuizResult !== null) return;

    const startTime = Date.now();
    const timer = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const clampedElapsed = Math.min(80, elapsed);
      setElapsedSeconds(clampedElapsed);

      const remaining = 80 - clampedElapsed;
      if (remaining <= 10 && remaining > 0 && !isMuted) {
        soundService.playTimerTick();
      }

      if (remaining === 0) {
        clearInterval(timer);
        submitQuizAnswer(null, 80);
        if (!isMuted) soundService.playQuizWrong();
      }
    }, 250);

    return () => clearInterval(timer);
  }, [activeQuiz, lastQuizResult, isMuted, submitQuizAnswer]);

  if (!activeQuiz || !activeQuizObject) return null;

  const handleSubmit = (option: 'A' | 'B' | 'C' | 'D') => {
    if (lastQuizResult !== null) return;
    setSelectedOption(option);
    submitQuizAnswer(option, elapsedSeconds);

    if (!isMuted) {
      if (option === activeQuiz.correctAnswer) {
        soundService.playQuizCorrect();
      } else {
        soundService.playQuizWrong();
      }
    }
  };

  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (timeLeft / 80) * circumference;

  let timerColor = '#C8A86B';
  if (timeLeft <= 30 && timeLeft > 10) timerColor = '#D49B35';
  if (timeLeft <= 10) timerColor = '#D6655E';

  return (
    <div
      className="vault-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      <div
        className="vault-panel vault-panel-ornate vault-modal-panel"
        style={{
          width: '100%',
          maxWidth: '700px',
          maxHeight: '90dvh',
          overflowY: 'auto',
          overscrollBehavior: 'contain',
          WebkitOverflowScrolling: 'touch',
          touchAction: 'pan-y',
          borderRadius: '2px',
          padding: '26px 28px',
          color: '#F4F0E8',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}
      >
        {/* 상단 헤더 & 80초 아카이브 링 타이머 */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingBottom: '16px',
            borderBottom: '1px solid rgba(185, 154, 94, 0.18)',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
              <span
                className="font-cinzel"
                style={{
                  fontSize: '0.68rem',
                  letterSpacing: '0.14em',
                  padding: '2px 8px',
                  background: 'rgba(200, 168, 107, 0.14)',
                  color: '#D5B67A',
                  borderRadius: '3px',
                  border: '1px solid rgba(200, 168, 107, 0.35)',
                  fontWeight: 700,
                }}
              >
                {activeQuizObject.category === 'FIGURE' ? 'HISTORICAL FIGURE' : 'RELIC APPRAISAL'}
              </span>
              <span style={{ fontSize: '0.8rem', color: '#969084' }}>
                {activeQuizHidingSpot || activeQuizObject.hidingSpotLabel}
              </span>
            </div>
            <h2
              className="font-serif-kr"
              style={{
                fontSize: '1.45rem',
                fontWeight: 800,
                color: lastQuizResult?.isCorrect ? '#F7E7BA' : '#F7F3EA',
              }}
            >
              {lastQuizResult?.isCorrect
                ? activeQuizObject.nameKo
                : `??? — ${getMaskedHistoricalTitle(activeQuizObject.category)}`}
            </h2>
          </div>

          <div style={{ position: 'relative', width: '72px', height: '72px', flexShrink: 0 }}>
            <svg width="72" height="72" style={{ transform: 'rotate(-90deg)' }}>
              <circle
                cx="36"
                cy="36"
                r={radius}
                stroke="rgba(255,255,255,0.07)"
                strokeWidth="4.5"
                fill="transparent"
              />
              <circle
                cx="36"
                cy="36"
                r={radius}
                stroke={timerColor}
                strokeWidth="4.5"
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                style={{ transition: 'stroke-dashoffset 0.25s linear, stroke 0.3s ease' }}
              />
            </svg>
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                lineHeight: 1,
              }}
            >
              <span
                className="font-cinzel tabular-nums"
                style={{ fontSize: '1.15rem', fontWeight: 800, color: timerColor }}
              >
                {timeLeft}
              </span>
              <span
                className="font-cinzel"
                style={{ fontSize: '0.55rem', color: '#8E887C', marginTop: '3px', letterSpacing: '0.08em' }}
              >
                SEC
              </span>
            </div>
          </div>
        </div>

        {/* 문제 지문 */}
        <div
          style={{
            background: 'rgba(11, 11, 15, 0.72)',
            padding: '18px 20px',
            borderRadius: '6px',
            border: '1px solid rgba(185, 154, 94, 0.2)',
            borderLeft: '3px solid #C8A86B',
            fontSize: '1.02rem',
            lineHeight: 1.7,
            color: '#F2EDE3',
          }}
        >
          {activeQuiz.questionText}
        </div>

        {/* 4지선다 선택지 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          {activeQuiz.options.map((opt) => {
            const isSelected = selectedOption === opt.label;
            const isAnswer = opt.label === activeQuiz.correctAnswer;
            const isResultShown = lastQuizResult !== null;

            let customBg: string | undefined;
            let customBorder: string | undefined;
            let textColor = '#EAE4D8';

            if (isResultShown) {
              if (lastQuizResult.isCorrect && isAnswer) {
                customBg = 'rgba(78, 159, 110, 0.16)';
                customBorder = '#5AB37E';
                textColor = '#A7F3C6';
              } else if (isSelected && !isAnswer) {
                customBg = 'rgba(200, 82, 75, 0.16)';
                customBorder = '#D6655E';
                textColor = '#F4B4AF';
              }
            }

            return (
              <button
                key={opt.label}
                type="button"
                disabled={isResultShown}
                className={`select-card ${isSelected && !isResultShown ? 'is-active' : ''}`}
                onClick={() => handleSubmit(opt.label as 'A' | 'B' | 'C' | 'D')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '14px 16px',
                  background: customBg,
                  borderColor: customBorder,
                  color: textColor,
                  fontSize: '0.93rem',
                  fontWeight: 500,
                  cursor: isResultShown ? 'default' : 'pointer',
                  textAlign: 'left',
                }}
              >
                <span
                  className="font-cinzel"
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    width: '26px',
                    height: '26px',
                    borderRadius: '4px',
                    backgroundColor:
                      isAnswer && isResultShown && lastQuizResult.isCorrect
                        ? '#5AB37E'
                        : 'rgba(200, 168, 107, 0.14)',
                    border: '1px solid rgba(200, 168, 107, 0.3)',
                    color:
                      isAnswer && isResultShown && lastQuizResult.isCorrect ? '#09090C' : '#D5B67A',
                    fontSize: '0.8rem',
                    fontWeight: 800,
                    flexShrink: 0,
                  }}
                >
                  {opt.label}
                </span>
                <span style={{ lineHeight: 1.45 }}>{opt.text}</span>
              </button>
            );
          })}
        </div>

        {/* 감정 결과 및 유물 진명 공개 / 재도전 안내 */}
        {lastQuizResult && (
          <div
            style={{
              background: lastQuizResult.isCorrect
                ? 'rgba(78, 159, 110, 0.1)'
                : 'rgba(200, 82, 75, 0.12)',
              border: `1px solid ${lastQuizResult.isCorrect ? 'rgba(90, 179, 126, 0.5)' : 'rgba(214, 101, 94, 0.5)'}`,
              borderRadius: '8px',
              padding: '16px 18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span
                className="font-serif-kr"
                style={{
                  fontSize: '1.04rem',
                  fontWeight: 700,
                  color: lastQuizResult.isCorrect ? '#7FD8A2' : '#ECA39D',
                }}
              >
                {lastQuizResult.isCorrect
                  ? `감정 성공 — 유물 진명 공개: [${activeQuizObject.nameKo}]`
                  : '감정 실패 — 보물의 이름을 밝혀내지 못했습니다'}
              </span>
              {lastQuizResult.isCorrect && (
                <span
                  className="font-cinzel"
                  style={{ fontSize: '0.76rem', color: '#A39E93', letterSpacing: '0.06em' }}
                >
                  ANSWER: {lastQuizResult.correctAnswer}
                </span>
              )}
            </div>
            {lastQuizResult.isCorrect ? (
              <>
                <p style={{ fontSize: '0.9rem', color: '#DDD8CD', lineHeight: 1.65 }}>
                  {lastQuizResult.explanationText}
                </p>
                <div
                  style={{
                    fontSize: '0.8rem',
                    color: '#9AE6B4',
                    paddingTop: '6px',
                    borderTop: '1px solid rgba(127, 216, 162, 0.18)',
                  }}
                >
                  [{activeQuizObject.nameKo}]이(가) 소지품에 등록되었습니다. 유물을 설치하는 복원 제단을 직접 찾아가 슬롯에 봉안하십시오.
                </div>
              </>
            ) : (
              <p style={{ fontSize: '0.88rem', color: '#DDD8CD', lineHeight: 1.6 }}>
                정답을 맞혀야만 이 보물의 진정한 이름과 역사 기록이 공개됩니다. 주변 전시관의 칠판·석판 단서를 확인한 뒤 다시 감정에 도전해 보세요.
              </p>
            )}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          {lastQuizResult ? (
            <button
              type="button"
              className="btn-imperial"
              onClick={closeModal}
              style={{ padding: '11px 24px', fontSize: '0.92rem' }}
            >
              탐색 재개
            </button>
          ) : (
            <button
              type="button"
              className="btn-obsidian"
              onClick={closeModal}
              style={{ padding: '9px 18px', fontSize: '0.85rem' }}
            >
              닫기 <kbd className="keycap">ESC</kbd>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
