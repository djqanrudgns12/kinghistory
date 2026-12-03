// 소지품 아카이브 모달 — Royal Obsidian Archive 디자인 (유물·위인·재료·인양 장비 카탈로그)

import { useGameStore } from '../../02-application/stores/useGameStore';
import { isPlayerNearWorkbench } from '../../02-application/use-cases/SpawnStageObjectsUseCase';
import { classifyCraftingItemRole } from '../../01-domain/entities/CraftingRecipe';
import {
  SECRET_ROOM_26_REWARD_IMAGE,
  SECRET_ROOM_26_REWARD_NAME,
} from '../../01-domain/constants/secretRoom26Reward';
import { getObjectById } from '../../03-infrastructure/storage/seed-objects';

export function InventoryModal() {
  const session = useGameStore((s) => s.session);
  const activeRecipe = useGameStore((s) => s.activeRecipe);
  const playerPos = useGameStore((s) => s.playerPos);
  const roomLayout = useGameStore((s) => s.roomLayout);
  const openModal = useGameStore((s) => s.openModal);
  const closeModal = useGameStore((s) => s.closeModal);
  const setNotification = useGameStore((s) => s.setNotification);

  if (!session) return null;

  const nearWorkbench = isPlayerNearWorkbench(playerPos, roomLayout);
  const handleTryWorkbench = () => {
    if (nearWorkbench) {
      openModal('WORKBENCH');
    } else {
      closeModal();
      setNotification('⚒️ 제작대는 원격으로 열 수 없습니다. 미궁에서 직접 제작대를 찾아 가까이 다가가 조사[V]하세요!');
    }
  };

  const objects = session.inventory
    .filter((i) => i.itemType === 'HISTORICAL_OBJECT')
    .map((i) => getObjectById(i.itemId))
    .filter((o): o is NonNullable<typeof o> => o !== undefined);

  const recipes = session.inventory.filter((i) => i.itemType === 'CRAFTING_RECIPE');
  const materials = session.inventory.filter((i) => i.itemType === 'CRAFTING_MATERIAL');
  const tools = session.inventory.filter(
    (i) =>
      i.itemType === 'CRAFTED_TOOL' ||
      i.itemType === 'INTERMEDIATE_TOOL' ||
      i.itemType === 'FINAL_ITEM'
  );
  const keys = session.inventory.filter((i) => i.itemType === 'KEY');
  const secretRewards = session.inventory.filter((i) => i.itemType === 'SECRET_REWARD');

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
          maxWidth: '720px',
          maxHeight: '86vh',
          overflowY: 'auto',
          borderRadius: '2px',
          padding: '28px 30px',
          color: '#F4F0E8',
          display: 'flex',
          flexDirection: 'column',
          gap: '18px',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingBottom: '14px',
            borderBottom: '1px solid rgba(185, 154, 94, 0.18)',
          }}
        >
          <div>
            <div
              className="font-cinzel"
              style={{ fontSize: '0.68rem', letterSpacing: '0.16em', color: '#9A8458' }}
            >
              EXPLORER SATCHEL
            </div>
            <h2
              className="font-serif-kr"
              style={{ fontSize: '1.32rem', fontWeight: 800, color: '#F7F3EA', marginTop: '2px' }}
            >
              탐험가 소지품 목록
            </h2>
          </div>
          <button
            type="button"
            className="btn-obsidian"
            onClick={closeModal}
            style={{ padding: '6px 12px', fontSize: '0.8rem' }}
          >
            닫기 <kbd className="keycap">ESC</kbd>
          </button>
        </div>

        {/* 26번방 특별 보상 배지 (획득 시 표시) */}
        {secretRewards.length > 0 && (
          <section
            style={{
              background:
                'linear-gradient(135deg, rgba(44, 24, 68, 0.85) 0%, rgba(16, 14, 24, 0.92) 100%)',
              padding: '15px 18px',
              borderRadius: '8px',
              border: '1.5px solid rgba(246, 224, 94, 0.55)',
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
            }}
          >
            <img
              src={secretRewards[0].imageUrl || SECRET_ROOM_26_REWARD_IMAGE}
              alt={secretRewards[0].nameKo || SECRET_ROOM_26_REWARD_NAME}
              style={{
                width: '74px',
                height: '74px',
                objectFit: 'contain',
                borderRadius: '50%',
                backgroundColor: '#FFFFFF',
                padding: '5px',
                border: '2px solid #F6E05E',
                boxShadow: '0 0 18px rgba(246, 224, 94, 0.4)',
                flexShrink: 0,
              }}
            />
            <div>
              <div
                className="font-cinzel"
                style={{ fontSize: '0.68rem', color: '#E9D8FD', letterSpacing: '0.12em' }}
              >
                ROOM 26 SECRET REWARD
              </div>
              <div
                className="font-serif-kr"
                style={{ fontSize: '1.05rem', fontWeight: 800, color: '#FAF089', marginTop: '2px' }}
              >
                ⚽ {secretRewards[0].nameKo || SECRET_ROOM_26_REWARD_NAME} (26번방 비밀의 공)
              </div>
              <div style={{ fontSize: '0.78rem', color: '#D6BCFA', marginTop: '3px', lineHeight: 1.45 }}>
                맵에서 굴리고 [Z] 키로 찰 수 있는 공입니다. 9번방·14번방 사이 복도 골대에 골을 넣으면 폭죽이 터집니다!
              </div>
              <button
                type="button"
                className="btn-imperial"
                onClick={() => {
                  useGameStore.getState().spawnWalsunBallAtPlayer();
                  closeModal();
                }}
                style={{ marginTop: '8px', padding: '5px 12px', fontSize: '0.76rem' }}
              >
                ⚽ 내 앞 바닥에 왈순 꺼내기
              </button>
            </div>
          </section>
        )}

        {/* 열쇠 · 조합법 도면 · 공작 장비 */}
        <section
          style={{
            background: 'rgba(11, 11, 15, 0.72)',
            padding: '15px 18px',
            borderRadius: '8px',
            border: '1px solid rgba(255, 255, 255, 0.06)',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '10px',
              fontSize: '0.82rem',
              fontWeight: 700,
              color: '#D5B67A',
            }}
          >
            <span>열쇠 · 조합법 도면 · 제작 장비</span>
            <span className="font-cinzel" style={{ fontSize: '0.68rem', color: '#7D776B' }}>
              KEY · BLUEPRINT · APPARATUS
            </span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {recipes.map((r) => (
              <button
                key={r.itemId}
                type="button"
                onClick={() => openModal('LIBRARY_BOOK')}
                style={{
                  padding: '6px 12px',
                  background: 'rgba(212, 155, 53, 0.16)',
                  border: '1px solid #D49B35',
                  borderRadius: '5px',
                  fontSize: '0.82rem',
                  color: '#F7E7BA',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                📜 {r.nameKo} (클릭 시 도면 열람)
              </button>
            ))}
            {keys.map((k) => (
              <span
                key={k.itemId}
                style={{
                  padding: '6px 12px',
                  background: 'rgba(200, 168, 107, 0.16)',
                  border: '1px solid #C8A86B',
                  borderRadius: '5px',
                  fontSize: '0.82rem',
                  color: '#F7E7BA',
                  fontWeight: 600,
                }}
              >
                ◆ {k.nameKo}
              </span>
            ))}
            {tools.map((t) => (
              <button
                key={t.itemId}
                type="button"
                onClick={handleTryWorkbench}
                style={{
                  padding: '6px 12px',
                  background: 'rgba(86, 179, 127, 0.14)',
                  border: '1px solid rgba(127, 216, 162, 0.45)',
                  borderRadius: '5px',
                  fontSize: '0.82rem',
                  color: '#A7F3C6',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
                title={nearWorkbench ? '클릭하여 제작대에서 사용' : '제작대에 직접 다가가야 사용할 수 있습니다'}
              >
                ◇ {t.nameKo}
              </button>
            ))}
            {recipes.length === 0 && keys.length === 0 && tools.length === 0 && (
              <span style={{ fontSize: '0.8rem', color: '#7A756B' }}>
                보유 중인 조합법 도면, 열쇠 또는 제작 도구가 없습니다. 가구와 도서관을 수색하십시오.
              </span>
            )}
          </div>
        </section>

        {/* 공작 재료 */}
        <section
          style={{
            background: 'rgba(11, 11, 15, 0.72)',
            padding: '15px 18px',
            borderRadius: '8px',
            border: '1px solid rgba(255, 255, 255, 0.06)',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '10px',
              fontSize: '0.82rem',
              fontWeight: 700,
              color: '#E8C582',
            }}
          >
            <span>수집한 공작 재료 ({materials.length})</span>
            <span className="font-cinzel" style={{ fontSize: '0.68rem', color: '#7D776B' }}>
              RAW MATERIALS
            </span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {materials.map((m) => {
              const role = activeRecipe
                ? classifyCraftingItemRole(m, activeRecipe)
                : m.materialRole || 'OTHER';
              const roleLabel =
                role === 'ROD' ? '지지대' : role === 'CORD' ? '결속끈' : role === 'MAGNET' ? '자석' : '재료';
              const borderCol =
                role === 'ROD'
                  ? 'rgba(185, 154, 94, 0.45)'
                  : role === 'CORD'
                  ? 'rgba(78, 159, 110, 0.5)'
                  : 'rgba(212, 155, 53, 0.5)';
              return (
                <button
                  key={m.itemId}
                  type="button"
                  onClick={handleTryWorkbench}
                  style={{
                    padding: '6px 12px',
                    background: 'rgba(28, 30, 38, 0.9)',
                    border: `1px solid ${borderCol}`,
                    borderRadius: '5px',
                    fontSize: '0.82rem',
                    color: '#EAE4D8',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                  title={nearWorkbench ? '클릭하여 제작대에서 조합' : '제작대를 직접 찾아가 가까이에서 조합할 수 있습니다'}
                >
                  <span style={{ fontSize: '0.7rem', color: '#B99A5E', fontWeight: 700 }}>
                    [{roleLabel}]
                  </span>
                  <span>{m.nameKo}</span>
                </button>
              );
            })}
            {materials.length === 0 && (
              <span style={{ fontSize: '0.8rem', color: '#7A756B' }}>
                수집된 재료가 없습니다. 미궁 내 지지대, 결속 끈, 자성 광물을 탐색하십시오.
              </span>
            )}
          </div>
        </section>

        {/* 역사 유물 & 위인 */}
        <section
          style={{
            background: 'rgba(11, 11, 15, 0.72)',
            padding: '15px 18px',
            borderRadius: '8px',
            border: '1px solid rgba(255, 255, 255, 0.06)',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '10px',
              fontSize: '0.82rem',
              fontWeight: 700,
              color: '#7FD8A2',
            }}
          >
            <span>감정 완료 유물 · 위인 ({objects.length})</span>
            <span className="font-cinzel" style={{ fontSize: '0.68rem', color: '#7D776B' }}>
              APPRAISED RECORDS
            </span>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(185px, 1fr))',
              gap: '8px',
            }}
          >
            {objects.map((obj) => (
              <div
                key={obj.objectId}
                style={{
                  background: 'rgba(22, 22, 29, 0.9)',
                  border: '1px solid rgba(185, 154, 94, 0.2)',
                  borderRadius: '6px',
                  padding: '11px 12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                }}
              >
                <span
                  className="font-cinzel"
                  style={{
                    fontSize: '0.62rem',
                    letterSpacing: '0.08em',
                    color: obj.category === 'FIGURE' ? '#A5B4FC' : '#C8A86B',
                  }}
                >
                  {obj.category === 'FIGURE' ? 'FIGURE' : 'ARTIFACT'}
                </span>
                <div className="font-serif-kr" style={{ fontSize: '0.9rem', fontWeight: 700 }}>
                  {obj.nameKo}
                </div>
                <div style={{ fontSize: '0.73rem', color: '#8E887C', lineHeight: 1.4 }}>
                  {obj.historicalDesc.slice(0, 42)}...
                </div>
              </div>
            ))}
            {objects.length === 0 && (
              <span style={{ fontSize: '0.8rem', color: '#7A756B', gridColumn: '1 / -1' }}>
                감정 완료된 사료가 없습니다.
              </span>
            )}
          </div>
        </section>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="btn-imperial"
            onClick={closeModal}
            style={{ padding: '10px 24px', fontSize: '0.88rem' }}
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}
