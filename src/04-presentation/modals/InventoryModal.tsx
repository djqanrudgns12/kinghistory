// 인벤토리 모달 (보유 유물, 위인, 재료, 도구, 열쇠 열람)

import { useGameStore } from '../../02-application/stores/useGameStore';
import { getObjectById } from '../../03-infrastructure/storage/seed-objects';

export function InventoryModal() {
  const session = useGameStore((s) => s.session);
  const closeModal = useGameStore((s) => s.closeModal);

  if (!session) return null;

  const objects = session.inventory
    .filter((i) => i.itemType === 'HISTORICAL_OBJECT')
    .map((i) => getObjectById(i.itemId))
    .filter((o): o is NonNullable<typeof o> => o !== undefined);

  const materials = session.inventory.filter((i) => i.itemType === 'CRAFTING_MATERIAL');
  const tools = session.inventory.filter((i) => i.itemType === 'CRAFTED_TOOL');
  const keys = session.inventory.filter((i) => i.itemType === 'KEY');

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
          maxHeight: '85vh',
          overflowY: 'auto',
          backgroundColor: '#17171B',
          borderRadius: '12px',
          border: '1px solid rgba(185, 154, 94, 0.35)',
          boxShadow: '0 24px 60px -12px rgba(0, 0, 0, 0.9)',
          padding: '24px',
          color: '#F4F0E8',
          display: 'flex',
          flexDirection: 'column',
          gap: '18px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#F4F0E8' }}>
            🎒 탐험가 인벤토리 (소지품)
          </h2>
          <button
            type="button"
            onClick={closeModal}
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

        {/* 열쇠 & 특수 도구 섹션 */}
        <div style={{ backgroundColor: '#202026', padding: '14px', borderRadius: '8px' }}>
          <h3 style={{ fontSize: '0.9rem', color: '#B99A5E', fontWeight: 600, marginBottom: '8px' }}>
            🗝️ 열쇠 및 인양 장비
          </h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {keys.map((k) => (
              <span
                key={k.itemId}
                style={{
                  padding: '6px 10px',
                  backgroundColor: 'rgba(185, 154, 94, 0.2)',
                  border: '1px solid #B99A5E',
                  borderRadius: '6px',
                  fontSize: '0.82rem',
                  color: '#F4F0E8',
                  fontWeight: 600,
                }}
              >
                🔑 {k.nameKo}
              </span>
            ))}
            {tools.map((t) => (
              <span
                key={t.itemId}
                style={{
                  padding: '6px 10px',
                  backgroundColor: 'rgba(212, 155, 53, 0.2)',
                  border: '1px solid #D49B35',
                  borderRadius: '6px',
                  fontSize: '0.82rem',
                  color: '#E8C582',
                  fontWeight: 600,
                }}
              >
                🛠️ {t.nameKo}
              </span>
            ))}
            {keys.length === 0 && tools.length === 0 && (
              <span style={{ fontSize: '0.82rem', color: '#888896' }}>
                아직 제작된 도구나 획득한 열쇠가 없습니다.
              </span>
            )}
          </div>
        </div>

        {/* 조합 재료 섹션 */}
        <div style={{ backgroundColor: '#202026', padding: '14px', borderRadius: '8px' }}>
          <h3 style={{ fontSize: '0.9rem', color: '#748CAB', fontWeight: 600, marginBottom: '8px' }}>
            💎 조합 재료 ({materials.length}/3)
          </h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {materials.map((m) => (
              <span
                key={m.itemId}
                style={{
                  padding: '6px 10px',
                  backgroundColor: 'rgba(116, 140, 171, 0.15)',
                  border: '1px solid #748CAB',
                  borderRadius: '6px',
                  fontSize: '0.82rem',
                  color: '#E0E1DD',
                }}
              >
                ✨ {m.nameKo}
              </span>
            ))}
            {materials.length === 0 && (
              <span style={{ fontSize: '0.82rem', color: '#888896' }}>
                수집된 조합 재료가 없습니다. 방 안의 푸른빛 원석/물품을 조사하세요.
              </span>
            )}
          </div>
        </div>

        {/* 수집된 역사 유물 / 위인 목록 */}
        <div style={{ backgroundColor: '#202026', padding: '14px', borderRadius: '8px' }}>
          <h3 style={{ fontSize: '0.9rem', color: '#4E9F6E', fontWeight: 600, marginBottom: '8px' }}>
            📜 수집한 역사 유물 & 위인 ({objects.length}개)
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: '8px' }}>
            {objects.map((obj) => (
              <div
                key={obj.objectId}
                style={{
                  backgroundColor: '#191920',
                  border: '1px solid #33333F',
                  borderRadius: '6px',
                  padding: '10px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                }}
              >
                <div style={{ fontSize: '0.75rem', color: '#B99A5E' }}>
                  {obj.category === 'FIGURE' ? '👤 위인' : '🏺 유물'}
                </div>
                <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>{obj.nameKo}</div>
                <div style={{ fontSize: '0.72rem', color: '#A39E93', lineHeight: 1.3 }}>
                  {obj.historicalDesc.slice(0, 36)}...
                </div>
              </div>
            ))}
            {objects.length === 0 && (
              <span style={{ fontSize: '0.82rem', color: '#888896', gridColumn: '1 / -1' }}>
                아직 퀴즈를 풀고 수집한 유물이 없습니다.
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={closeModal}
          style={{
            alignSelf: 'flex-end',
            padding: '10px 22px',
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
  );
}
