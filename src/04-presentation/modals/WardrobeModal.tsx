// 인게임 탐험가 옷장(커스터마이징) 모달 — 미궁 탐험 중 언제든 [K] 키 또는 상단 바에서 머리·옷·바지·악세사리 교체

import { useGameStore } from '../../02-application/stores/useGameStore';
import { resolveCharacterOutfit } from '../../01-domain/entities/CharacterOutfit';
import { OutfitCustomizerPanel } from '../components/OutfitCustomizerPanel';

export function WardrobeModal() {
  const session = useGameStore((s) => s.session);
  const selectedOutfit = useGameStore((s) => s.selectedOutfit);
  const isMuted = useGameStore((s) => s.isMuted);
  const updateCharacterOutfit = useGameStore((s) => s.updateCharacterOutfit);
  const randomizeCharacterOutfit = useGameStore((s) => s.randomizeCharacterOutfit);
  const closeModal = useGameStore((s) => s.closeModal);

  const gender = session?.characterGender ?? 'MALE';
  const outfit = resolveCharacterOutfit(session?.outfit ?? selectedOutfit);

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
          maxWidth: '820px',
          maxHeight: '90vh',
          overflowY: 'auto',
          borderRadius: '2px',
          padding: '26px 30px',
          color: '#F4F0E8',
          display: 'flex',
          flexDirection: 'column',
          gap: '18px',
        }}
      >
        {/* 상단 헤더 */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingBottom: '14px',
            borderBottom: '2px solid rgba(185, 154, 94, 0.22)',
          }}
        >
          <div>
            <div
              className="font-cinzel"
              style={{ fontSize: '0.68rem', letterSpacing: '0.16em', color: '#C8A86B' }}
            >
              IMPERIAL ARMOR STAND · WARDROBE
            </div>
            <h2
              className="font-serif-kr"
              style={{
                fontSize: '1.35rem',
                fontWeight: 800,
                color: '#F7F3EA',
                margin: '3px 0 0',
              }}
            >
              수장고 탐험가 의상실 (머리 · 옷 · 바지 · 악세사리)
            </h2>
          </div>

          <button
            type="button"
            className="btn-obsidian"
            onClick={closeModal}
            style={{ padding: '6px 12px', fontSize: '0.8rem' }}
          >
            닫기 [ESC / K]
          </button>
        </div>

        <p style={{ margin: 0, fontSize: '0.83rem', color: '#B5AEA0', lineHeight: 1.5 }}>
          마인크래프트 탐험 갑옷과 한국사 전통 복식(익선관·곤룡포·갓·도포·신라 금관·마패 등)을 자유롭게 조합해 보세요. 선택한 복장은 2.5D 캐릭터와 1인칭 팔 소매에 즉시 반영됩니다.
        </p>

        <OutfitCustomizerPanel
          gender={gender}
          outfit={outfit}
          isMuted={isMuted}
          onChangeOutfit={updateCharacterOutfit}
          onRandomize={randomizeCharacterOutfit}
        />

        <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '6px' }}>
          <button
            type="button"
            className="btn-imperial"
            onClick={closeModal}
            style={{ padding: '9px 22px', fontSize: '0.88rem' }}
          >
            착용 완료
          </button>
        </div>
      </div>
    </div>
  );
}
