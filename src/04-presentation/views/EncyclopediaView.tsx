// 150종 역사 유물·위인 대도감 — 학교의 비밀이야기 아카이브 카탈로그

import { useState } from 'react';
import { APP_NAME, APP_VERSION_LABEL } from '../../01-domain/constants/appMetadata';
import { AppIcon } from '../components/AppIcon';
import { useGameStore } from '../../02-application/stores/useGameStore';
import { ALL_OBJECTS } from '../../03-infrastructure/storage/seed-objects';
import { ERAS_SEED } from '../../03-infrastructure/storage/seed-eras';
import type { HistoricalObject } from '../../01-domain/entities/HistoricalObject';

export function EncyclopediaView() {
  const session = useGameStore((s) => s.session);
  const setAppView = useGameStore((s) => s.setAppView);

  const [selectedEra, setSelectedEra] = useState<string>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | 'ARTIFACT' | 'FIGURE'>('ALL');
  const [inspectingObject, setInspectingObject] = useState<HistoricalObject | null>(null);

  const collectedSet = new Set(session?.collectedObjectIds || []);

  const filteredObjects = ALL_OBJECTS.filter((obj) => {
    if (selectedEra !== 'ALL' && obj.actualEraId !== selectedEra) return false;
    if (selectedCategory !== 'ALL' && obj.category !== selectedCategory) return false;
    return true;
  });

  const collectedCount = ALL_OBJECTS.filter((o) => collectedSet.has(o.objectId)).length;
  const progressPercent = Math.round((collectedCount / ALL_OBJECTS.length) * 100);

  return (
    <div
      className="vault-bg"
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '32px 22px',
        boxSizing: 'border-box',
      }}
    >
      {/* 상단 네비게이션 */}
      <div
        style={{
          width: '100%',
          maxWidth: '1080px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '26px',
        }}
      >
        <button
          type="button"
          className="btn-obsidian"
          onClick={() => setAppView('LOBBY')}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="m15 18-6-6 6-6" />
          </svg>
          수장고 로비로 복귀
        </button>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '7px 14px',
            backgroundColor: 'rgba(20, 20, 28, 0.9)',
            border: '1px solid rgba(185, 154, 94, 0.28)',
            borderRadius: '6px',
          }}
        >
          <span style={{ fontSize: '0.78rem', color: '#9E988C' }}>아카이브 감정 달성도</span>
          <strong className="tabular-nums" style={{ fontSize: '0.88rem', color: '#E8C582' }}>
            {collectedCount} / {ALL_OBJECTS.length} ({progressPercent}%)
          </strong>
        </div>
      </div>

      {/* 타이틀 헤더 */}
      <div
        style={{
          textAlign: 'center',
          maxWidth: '720px',
          marginBottom: '26px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <div style={{ marginBottom: '12px' }}>
          <AppIcon size={48} glow />
        </div>
        <div
          className="font-cinzel"
          style={{
            fontSize: '0.74rem',
            letterSpacing: '0.22em',
            color: '#C8A86B',
            fontWeight: 700,
            marginBottom: '6px',
          }}
        >
          {APP_NAME} · HISTORICAL CATALOGUE · {APP_VERSION_LABEL}
        </div>
        <h1
          className="font-serif-kr"
          style={{ margin: 0, fontSize: '2rem', fontWeight: 800, color: '#F5F1E8' }}
        >
          {APP_NAME} 역사 대도감
        </h1>
        <p style={{ fontSize: '0.9rem', color: '#9E988C', marginTop: '8px' }}>
          선사시대부터 근현대까지 한반도의 역사를 증명하는 150종 유물·위인 사료 총람
        </p>
      </div>

      {/* 필터 툴바 */}
      <div
        className="vault-panel"
        style={{
          width: '100%',
          maxWidth: '1080px',
          padding: '16px 20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          marginBottom: '24px',
          boxSizing: 'border-box',
        }}
      >
        {/* 시대 필터 */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
          <span style={{ fontSize: '0.76rem', color: '#9E988C', marginRight: '8px', fontWeight: 600 }}>
            시대 구분
          </span>
          <button
            type="button"
            onClick={() => setSelectedEra('ALL')}
            style={{
              padding: '5px 11px',
              borderRadius: '4px',
              border: `1px solid ${selectedEra === 'ALL' ? '#C8A86B' : '#2A2A36'}`,
              backgroundColor: selectedEra === 'ALL' ? 'rgba(200, 168, 107, 0.2)' : '#16161E',
              color: selectedEra === 'ALL' ? '#F5F1E8' : '#A69F92',
              fontSize: '0.78rem',
              fontWeight: selectedEra === 'ALL' ? 700 : 500,
              cursor: 'pointer',
            }}
          >
            전체 시대
          </button>
          {ERAS_SEED.map((era) => (
            <button
              key={era.eraId}
              type="button"
              onClick={() => setSelectedEra(era.eraId)}
              style={{
                padding: '5px 11px',
                borderRadius: '4px',
                border: `1px solid ${selectedEra === era.eraId ? '#C8A86B' : '#2A2A36'}`,
                backgroundColor:
                  selectedEra === era.eraId ? 'rgba(200, 168, 107, 0.2)' : '#16161E',
                color: selectedEra === era.eraId ? '#F5F1E8' : '#A69F92',
                fontSize: '0.78rem',
                fontWeight: selectedEra === era.eraId ? 700 : 500,
                cursor: 'pointer',
              }}
            >
              {era.eraNameKo}
            </button>
          ))}
        </div>

        {/* 분류 필터 */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span style={{ fontSize: '0.76rem', color: '#9E988C', marginRight: '8px', fontWeight: 600 }}>
            사료 유형
          </span>
          {(['ALL', 'ARTIFACT', 'FIGURE'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              style={{
                padding: '5px 13px',
                borderRadius: '4px',
                border: `1px solid ${selectedCategory === cat ? '#C8A86B' : '#2A2A36'}`,
                backgroundColor:
                  selectedCategory === cat ? 'rgba(200, 168, 107, 0.18)' : '#16161E',
                color: selectedCategory === cat ? '#E8C582' : '#A69F92',
                fontSize: '0.78rem',
                fontWeight: selectedCategory === cat ? 700 : 500,
                cursor: 'pointer',
              }}
            >
              {cat === 'ALL' ? '전체 사료' : cat === 'ARTIFACT' ? '시대 유물' : '역사 인물'}
            </button>
          ))}
        </div>
      </div>

      {/* 150종 도감 카드 그리드 */}
      <div
        style={{
          width: '100%',
          maxWidth: '1080px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(195px, 1fr))',
          gap: '12px',
          marginBottom: '44px',
        }}
      >
        {filteredObjects.map((obj) => {
          const isCollected = collectedSet.has(obj.objectId);
          const isFigure = obj.category === 'FIGURE';

          return (
            <div
              key={obj.objectId}
              onClick={() => {
                if (isCollected) {
                  setInspectingObject(obj);
                }
              }}
              style={{
                backgroundColor: isCollected ? 'rgba(24, 24, 32, 0.92)' : 'rgba(16, 16, 22, 0.72)',
                border: `1px solid ${isCollected ? 'rgba(200, 168, 107, 0.36)' : 'rgba(255, 255, 255, 0.06)'}`,
                borderRadius: '8px',
                padding: '15px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                cursor: isCollected ? 'pointer' : 'not-allowed',
                opacity: isCollected ? 1 : 0.5,
                transition: 'border-color 0.16s ease, transform 0.16s ease',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    fontSize: '0.68rem',
                    color: isFigure ? '#B4C6FC' : '#E6CCA0',
                    fontWeight: 600,
                  }}
                >
                  {isFigure ? (
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="8" r="3.5" />
                      <path d="M5.5 20a6.5 6.5 0 0 1 13 0" />
                    </svg>
                  ) : (
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polygon points="12 3 15 9.5 21 12 15 14.5 12 21 9 14.5 3 12 9 9.5" />
                    </svg>
                  )}
                  {isFigure ? '인물' : '유물'}
                </span>

                <span
                  style={{
                    fontSize: '0.64rem',
                    padding: '2px 7px',
                    borderRadius: '3px',
                    backgroundColor: isCollected
                      ? 'rgba(78, 159, 110, 0.18)'
                      : 'rgba(255, 255, 255, 0.05)',
                    color: isCollected ? '#7FD8A2' : '#8A8478',
                    fontWeight: 700,
                  }}
                >
                  {isCollected ? '보존됨' : '미감정'}
                </span>
              </div>

              <div
                className="font-serif-kr"
                style={{ fontSize: '0.94rem', fontWeight: 700, color: '#F5F1E8' }}
              >
                {isCollected ? obj.nameKo : '미감정 봉인 사료'}
              </div>

              <div style={{ fontSize: '0.74rem', color: '#9E988C', lineHeight: 1.5 }}>
                {isCollected
                  ? obj.historicalDesc.slice(0, 40) + '...'
                  : '밀실 수색 및 감정 퀴즈 통과 시 기록이 복원됩니다.'}
              </div>
            </div>
          );
        })}
      </div>

      {/* 유물 상세 감정서 모달 (감정 완료된 사료만 열람 가능) */}
      {inspectingObject && collectedSet.has(inspectingObject.objectId) && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setInspectingObject(null);
          }}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(5, 5, 8, 0.88)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 110,
            padding: '18px',
          }}
        >
          <div
            className="vault-panel-ornate vault-fade-in"
            style={{
              width: '100%',
              maxWidth: '560px',
              padding: '30px 32px',
              color: '#F4F0E8',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span
                style={{
                  fontSize: '0.74rem',
                  padding: '3px 10px',
                  backgroundColor: 'rgba(200, 168, 107, 0.16)',
                  border: '1px solid rgba(200, 168, 107, 0.35)',
                  color: '#E8C582',
                  borderRadius: '4px',
                  fontWeight: 700,
                }}
              >
                {inspectingObject.category === 'FIGURE' ? '역사 인물 열전' : '황실 유물 감정서'}
              </span>
              <button
                type="button"
                className="btn-obsidian"
                onClick={() => setInspectingObject(null)}
                style={{ padding: '4px 10px', fontSize: '0.78rem' }}
              >
                닫기
              </button>
            </div>

            <h2
              className="font-serif-kr"
              style={{ margin: 0, fontSize: '1.5rem', fontWeight: 800, color: '#F5F1E8' }}
            >
              {inspectingObject.nameKo}
            </h2>

            <div
              style={{
                backgroundColor: 'rgba(14, 14, 20, 0.88)',
                border: '1px solid rgba(185, 154, 94, 0.22)',
                padding: '16px 18px',
                borderRadius: '6px',
                fontSize: '0.92rem',
                lineHeight: 1.7,
                color: '#E0DDD5',
              }}
            >
              {inspectingObject.historicalDesc}
            </div>

            <div style={{ fontSize: '0.8rem', color: '#9E988C' }}>
              시대 분류: <strong style={{ color: '#E8C582' }}>{inspectingObject.actualEraId}</strong>
              {'  ·  '}보존 기록처: <strong style={{ color: '#D4CFC5' }}>{inspectingObject.hidingSpotLabel}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn-imperial"
                onClick={() => setInspectingObject(null)}
                style={{ padding: '9px 22px', fontSize: '0.86rem' }}
              >
                확인 완료
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
