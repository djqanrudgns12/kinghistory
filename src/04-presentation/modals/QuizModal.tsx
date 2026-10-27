// 80초 퀴즈 모달 (고정밀 SVG 원형 타이머 링, 4지선다, 해설 피드백)

import { useState, useEffect } from 'react';
import { useGameStore } from '../../02-application/stores/useGameStore';
import { soundService } from '../audio/SoundService';

export function QuizModal() {
  const activeQuiz = useGameStore((s) => s.activeQuiz);
  const activeQuizObject = useGameStore((s) => s.activeQuizObject);
  const lastQuizResult = useGameStore((s) => s.lastQuizResult);
  const submitQuizAnswer = useGameStore((s) => s.submitQuizAnswer);
  const closeModal = useGameStore((s) => s.closeModal);
  const isMuted = useGameStore((s) => s.isMuted);

  const [timeLeft, setTimeLeft] = useState(80);
  const [selectedOption, setSelectedOption] = useState<'A' | 'B' | 'C' | 'D' | null>(null);

  // 80초 카운트다운 타이머
  useEffect(() => {
    if (lastQuizResult !== null) return; // 이미 제출 완료 시 정지

    setTimeLeft(80);
    setSelectedOption(null);

    const startTime = Date.now();
    const timer = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const remaining = Math.max(0, 80 - elapsed);
      setTimeLeft(remaining);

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
    const timeTaken = 80 - timeLeft;
    submitQuizAnswer(option, timeTaken);

    if (!isMuted) {
      if (option === activeQuiz.correctAnswer) {
        soundService.playQuizCorrect();
      } else {
        soundService.playQuizWrong();
      }
    }
  };

  // SVG 원형 타이머 계산
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (timeLeft / 80) * circumference;

  let timerColor = '#B99A5E';
  if (timeLeft <= 30 && timeLeft > 10) timerColor = '#D49B35';
  if (timeLeft <= 10) timerColor = '#C8524B';

  return (
    <div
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
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '680px',
          backgroundColor: '#17171B',
          borderRadius: '12px',
          border: '1px solid rgba(185, 154, 94, 0.35)',
          boxShadow: '0 24px 60px -12px rgba(0, 0, 0, 0.9)',
          padding: '28px',
          color: '#F4F0E8',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}
      >
        {/* 상단 헤더: 오브젝트 정보 & 80초 타이머 */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span
                style={{
                  fontSize: '0.75rem',
                  padding: '2px 8px',
                  backgroundColor: 'rgba(185, 154, 94, 0.15)',
                  color: '#B99A5E',
                  borderRadius: '4px',
                  border: '1px solid rgba(185, 154, 94, 0.3)',
                  fontWeight: 600,
                }}
              >
                {activeQuizObject.category === 'FIGURE' ? '위인 조사' : '유물 감정'}
              </span>
              <span style={{ fontSize: '0.85rem', color: '#A39E93' }}>
                발견 장소: {activeQuizObject.hidingSpotLabel}
              </span>
            </div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 700, marginTop: '4px', color: '#F4F0E8' }}>
              {activeQuizObject.nameKo}
            </h2>
          </div>

          {/* 원형 SVG 타이머 링 */}
          <div style={{ position: 'relative', width: '74px', height: '74px' }}>
            <svg width="74" height="74" style={{ transform: 'rotate(-90deg)' }}>
              <circle
                cx="37"
                cy="37"
                r={radius}
                stroke="#2A2A35"
                strokeWidth="6"
                fill="transparent"
              />
              <circle
                cx="37"
                cy="37"
                r={radius}
                stroke={timerColor}
                strokeWidth="6"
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
              <span style={{ fontSize: '1.15rem', fontWeight: 800, color: timerColor }}>
                {timeLeft}
              </span>
              <span style={{ fontSize: '0.62rem', color: '#A39E93', marginTop: '2px' }}>초</span>
            </div>
          </div>
        </div>

        {/* 퀴즈 문제 본문 */}
        <div
          style={{
            backgroundColor: '#202026',
            padding: '18px',
            borderRadius: '8px',
            borderLeft: '4px solid #B99A5E',
            fontSize: '1.05rem',
            lineHeight: 1.65,
          }}
        >
          {activeQuiz.questionText}
        </div>

        {/* 4지선다 선택지 버튼 목록 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          {activeQuiz.options.map((opt) => {
            const isSelected = selectedOption === opt.label;
            const isAnswer = opt.label === activeQuiz.correctAnswer;
            const isResultShown = lastQuizResult !== null;

            let bgColor = '#202026';
            let borderColor = '#2E2E38';
            let textColor = '#F4F0E8';

            if (isResultShown) {
              if (isAnswer) {
                bgColor = 'rgba(78, 159, 110, 0.2)';
                borderColor = '#4E9F6E';
                textColor = '#7FD8A2';
              } else if (isSelected && !isAnswer) {
                bgColor = 'rgba(200, 82, 75, 0.2)';
                borderColor = '#C8524B';
                textColor = '#ECA39D';
              }
            } else if (isSelected) {
              borderColor = '#B99A5E';
            }

            return (
              <button
                key={opt.label}
                type="button"
                disabled={isResultShown}
                onClick={() => handleSubmit(opt.label as 'A' | 'B' | 'C' | 'D')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '14px 16px',
                  backgroundColor: bgColor,
                  border: `1.5px solid ${borderColor}`,
                  borderRadius: '8px',
                  color: textColor,
                  fontSize: '0.95rem',
                  fontWeight: 500,
                  cursor: isResultShown ? 'default' : 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.18s ease',
                }}
              >
                <span
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    width: '26px',
                    height: '26px',
                    borderRadius: '50%',
                    backgroundColor: isAnswer && isResultShown ? '#4E9F6E' : 'rgba(185, 154, 94, 0.2)',
                    color: isAnswer && isResultShown ? '#0D0D0F' : '#B99A5E',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                  }}
                >
                  {opt.label}
                </span>
                <span>{opt.text}</span>
              </button>
            );
          })}
        </div>

        {/* 결과 피드백 및 교육용 역사 해설 패널 */}
        {lastQuizResult && (
          <div
            style={{
              backgroundColor: lastQuizResult.isCorrect
                ? 'rgba(78, 159, 110, 0.12)'
                : 'rgba(200, 82, 75, 0.14)',
              border: `1px solid ${lastQuizResult.isCorrect ? '#4E9F6E' : '#C8524B'}`,
              borderRadius: '8px',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '1.2rem' }}>
                {lastQuizResult.isCorrect ? '✅ 정답입니다!' : '❌ 오답 (또는 시간 초과)'}
              </span>
              <span style={{ fontSize: '0.85rem', color: '#A39E93' }}>
                정답: [{lastQuizResult.correctAnswer}]
              </span>
            </div>
            <p style={{ fontSize: '0.92rem', color: '#E0DDD5', lineHeight: 1.6 }}>
              {lastQuizResult.explanationText}
            </p>
            {lastQuizResult.isCorrect && (
              <div
                style={{
                  fontSize: '0.82rem',
                  color: '#7FD8A2',
                  backgroundColor: 'rgba(78, 159, 110, 0.2)',
                  padding: '6px 10px',
                  borderRadius: '4px',
                }}
              >
                📦 [인벤토리]에 등록되었습니다! 10슬롯 복원 제단에서 배치할 수 있습니다.
              </div>
            )}
          </div>
        )}

        {/* 모달 닫기 버튼 */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '4px' }}>
          {lastQuizResult ? (
            <button
              type="button"
              onClick={closeModal}
              style={{
                padding: '10px 24px',
                backgroundColor: '#B99A5E',
                color: '#0D0D0F',
                border: 'none',
                borderRadius: '6px',
                fontSize: '0.95rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'opacity 0.2s',
              }}
            >
              확인 후 계속 탐색하기
            </button>
          ) : (
            <button
              type="button"
              onClick={closeModal}
              style={{
                padding: '8px 18px',
                backgroundColor: 'transparent',
                color: '#A39E93',
                border: '1px solid #33333E',
                borderRadius: '6px',
                fontSize: '0.88rem',
                cursor: 'pointer',
              }}
            >
              닫기
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
