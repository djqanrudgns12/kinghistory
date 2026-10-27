// 150종 역사 유물·위인 대도감 및 8대 시대 연표 뷰

import { useState } from 'react';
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
      style={{
        minHeight: '100vh',
        backgroundColor: '#0D0D0F',
        color: '#F4F0E8',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '30px 20px',
        boxSizing: 'border-box',
      }}
    >
      {/* 상단 네비게이션 */}
      <div
        style={{
          width: '100%',
          maxWidth: '1040px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '24px',
        }}
      >
        <button
          type="button"
          onClick={() => setAppView('LOBBY')}
          style={{
            padding: '8px 16px',
            backgroundColor: '#1E1E26',
            border: '1px solid #33333F',
            borderRadius: '6px',
            color: '#A39E93',
            fontSize: '0.85rem',
            cursor: 'pointer',
          }}
        >
          ← 로비로 돌아가기
        </button>
        <div style={{ textAlign: 'right' }}>
          <span style={{ fontSize: '0.85rem', color: '#B99A5E', fontWeight: 600 }}>
            수장고 도감 달성도: {collectedCount} / {ALL_OBJECTS.length} ({progressPercent}%)
          </span>
        </div>
      </div>

      {/* 헤더 */}
      <div style={{ textAlign: 'center', maxWidth: '700px', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#B99A5E' }}>
          📖 황실 수장고 역사 대도감
        </h1>
        <p style={{ fontSize: '0.92rem', color: '#A39E93', marginTop: '6px' }}>
          선사시대부터 근현대까지 한반도의 역사를 수놓은 150종의 유물과 위인들의 기록
        </p>
      </div>

      {/* 필터 툴바 */}
      <div
        style={{
          width: '100%',
          maxWidth: '1040px',
          backgroundColor: '#17171B',
          borderRadius: '10px',
          border: '1px solid rgba(185, 154, 94, 0.25)',
          padding: '14px 18px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          marginBottom: '24px',
        }}
      >
        {/* 시대 필터 */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
          <span style={{ fontSize: '0.78rem', color: '#A39E93', marginRight: '6px' }}>시대별:</span>
          <button
            type="button"
            onClick={() => setSelectedEra('ALL')}
            style={{
              padding: '4px 10px',
              borderRadius: '4px',
              border: `1px solid ${selectedEra === 'ALL' ? '#B99A5E' : '#2A2A35'}`,
              backgroundColor: selectedEra === 'ALL' ? 'rgba(185, 154, 94, 0.25)' : '#1F1F26',
              color: '#F4F0E8',
              fontSize: '0.78rem',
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
                padding: '4px 10px',
                borderRadius: '4px',
                border: `1px solid ${selectedEra === era.eraId ? '#B99A5E' : '#2A2A35'}`,
                backgroundColor: selectedEra === era.eraId ? 'rgba(185, 154, 94, 0.25)' : '#1F1F26',
                color: '#F4F0E8',
                fontSize: '0.78rem',
                cursor: 'pointer',
              }}
            >
              {era.eraNameKo}
            </button>
          ))}
        </div>

        {/* 카테고리 필터 */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span style={{ fontSize: '0.78rem', color: '#A39E93', marginRight: '6px' }}>분류:</span>
          {(['ALL', 'ARTIFACT', 'FIGURE'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              style={{
                padding: '4px 12px',
                borderRadius: '4px',
                border: `1px solid ${selectedCategory === cat ? '#D49B35' : '#2A2A35'}`,
                backgroundColor: selectedCategory === cat ? 'rgba(212, 155, 53, 0.2)' : '#1F1F26',
                color: '#F4F0E8',
                fontSize: '0.78rem',
                cursor: 'pointer',
              }}
            >
              {cat === 'ALL' ? '전체' : cat === 'ARTIFACT' ? '🏺 유물' : '👤 위인'}
            </button>
          ))}
        </div>
      </div>

      {/* 150종 도감 카드 그리드 */}
      <div
        style={{
          width: '100%',
          maxWidth: '1040px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
          gap: '12px',
          marginBottom: '40px',
        }}
      >
        {filteredObjects.map((obj) => {
          const isCollected = collectedSet.has(obj.objectId);

          return (
            <div
              key={obj.objectId}
              onClick={() => setInspectingObject(obj)}
              style={{
                backgroundColor: isCollected ? '#1C1C24' : '#141418',
                border: `1.5px solid ${isCollected ? 'rgba(185, 154, 94, 0.35)' : '#26262E'}`,
                borderRadius: '8px',
                padding: '14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                cursor: 'pointer',
                opacity: isCollected ? 1 : 0.45,
                transition: 'all 0.18s ease',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '1.2rem' }}>
                  {obj.category === 'FIGURE' ? '👤' : '🏺'}
                </span>
                <span
                  style={{
                    fontSize: '0.65rem',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    backgroundColor: isCollected ? 'rgba(78, 159, 110, 0.2)' : 'rgba(200, 82, 75, 0.2)',
                    color: isCollected ? '#7FD8A2' : '#ECA39D',
                    fontWeight: 600,
                  }}
                >
                  {isCollected ? '해금' : '미발견'}
                </span>
              </div>

              <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#F4F0E8' }}>
                {isCollected ? obj.nameKo : '??? (미지의 유물)'}
              </div>

              <div style={{ fontSize: '0.72rem', color: '#A39E93' }}>
                {isCollected
                  ? obj.historicalDesc.slice(0, 38) + '...'
                  : '방탈출 퀴즈를 풀어 도감에 등록하세요.'}
              </div>
            </div>
          );
        })}
      </div>

      {/* 유물 상세 감정 팝업 모달 */}
      {inspectingObject && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(5, 5, 8, 0.88)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 110,
            padding: '16px',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '560px',
              backgroundColor: '#17171B',
              borderRadius: '12px',
              border: '1.5px solid #B99A5E',
              padding: '28px',
              color: '#F4F0E8',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span
                style={{
                  fontSize: '0.78rem',
                  padding: '3px 8px',
                  backgroundColor: 'rgba(185, 154, 94, 0.2)',
                  color: '#B99A5E',
                  borderRadius: '4px',
                  fontWeight: 600,
                }}
              >
                {inspectingObject.category === 'FIGURE' ? '위인 상세' : '유물 감정서'}
              </span>
              <button
                type="button"
                onClick={() => setInspectingObject(null)}
                style={{
                  backgroundColor: 'transparent',
                  color: '#A39E93',
                  border: 'none',
                  fontSize: '1.3rem',
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>
            </div>

            <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>
              {inspectingObject.nameKo}
            </h2>

            <div
              style={{
                backgroundColor: '#202026',
                padding: '16px',
                borderRadius: '8px',
                fontSize: '0.92rem',
                lineHeight: 1.65,
                color: '#E0DDD5',
              }}
            >
              {inspectingObject.historicalDesc}
            </div>

            <div style={{ fontSize: '0.8rem', color: '#A39E93' }}>
              시대 소속: <strong>{inspectingObject.actualEraId}</strong> · 은폐 위치: <strong>{inspectingObject.hidingSpotLabel}</strong>
            </div>

            <button
              type="button"
              onClick={() => setInspectingObject(null)}
              style={{
                alignSelf: 'flex-end',
                padding: '10px 20px',
                backgroundColor: '#B99A5E',
                color: '#0D0D0F',
                border: 'none',
                borderRadius: '6px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              닫기
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
