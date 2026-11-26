// 마인크래프트 갑옷 거치대(Armor Stand) 컨셉의 캐릭터 의상 커스터마이징 패널
// 로비(임베디드)와 인게임 옷장 모달([K]) 양쪽에서 공통 사용

import { useState } from 'react';
import type { CharacterGender } from '../../01-domain/entities/PlayerCharacter';
import type {
  AccessoryCosmeticId,
  BottomCosmeticId,
  CharacterOutfit,
  CosmeticItemMeta,
  HeadCosmeticId,
  OutfitCategory,
  TopCosmeticId,
} from '../../01-domain/entities/CharacterOutfit';
import {
  ACCESSORY_COSMETICS,
  BOTTOM_COSMETICS,
  HEAD_COSMETICS,
  OUTFIT_PRESETS,
  TOP_COSMETICS,
  resolveCharacterOutfit,
} from '../../01-domain/entities/CharacterOutfit';
import { soundService } from '../audio/SoundService';
import { VoxelAvatarPreview } from './VoxelAvatarPreview';

interface OutfitCustomizerPanelProps {
  gender: CharacterGender;
  outfit: CharacterOutfit;
  isMuted?: boolean;
  compact?: boolean;
  onChangeOutfit: (patch: Partial<CharacterOutfit>) => void;
  onRandomize: () => void;
}

const CATEGORY_TABS: Array<{ id: OutfitCategory; label: string; icon: string }> = [
  { id: 'HEAD', label: '머리', icon: '👑' },
  { id: 'TOP', label: '옷', icon: '🧥' },
  { id: 'BOTTOM', label: '바지', icon: '👖' },
  { id: 'ACCESSORY', label: '악세사리', icon: '🎒' },
];

export function OutfitCustomizerPanel({
  gender,
  outfit,
  isMuted = false,
  compact = false,
  onChangeOutfit,
  onRandomize,
}: OutfitCustomizerPanelProps) {
  const [activeTab, setActiveTab] = useState<OutfitCategory>('HEAD');
  const resolved = resolveCharacterOutfit(outfit);

  const playClickSfx = () => {
    if (!isMuted) {
      soundService.playFootstep('WALK');
    }
  };

  const activeHeadMeta =
    HEAD_COSMETICS.find((c) => c.id === resolved.headId) ?? HEAD_COSMETICS[0];
  const activeTopMeta =
    TOP_COSMETICS.find((c) => c.id === resolved.topId) ?? TOP_COSMETICS[0];
  const activeBottomMeta =
    BOTTOM_COSMETICS.find((c) => c.id === resolved.bottomId) ?? BOTTOM_COSMETICS[0];
  const activeAccMeta =
    ACCESSORY_COSMETICS.find((c) => c.id === resolved.accessoryId) ?? ACCESSORY_COSMETICS[0];

  let itemsToShow: CosmeticItemMeta[] = HEAD_COSMETICS;
  let selectedId: string = resolved.headId;
  if (activeTab === 'TOP') {
    itemsToShow = TOP_COSMETICS;
    selectedId = resolved.topId;
  } else if (activeTab === 'BOTTOM') {
    itemsToShow = BOTTOM_COSMETICS;
    selectedId = resolved.bottomId;
  } else if (activeTab === 'ACCESSORY') {
    itemsToShow = ACCESSORY_COSMETICS;
    selectedId = resolved.accessoryId;
  }

  const handleSelectItem = (id: string) => {
    playClickSfx();
    if (activeTab === 'HEAD') {
      onChangeOutfit({ headId: id as HeadCosmeticId });
    } else if (activeTab === 'TOP') {
      onChangeOutfit({ topId: id as TopCosmeticId });
    } else if (activeTab === 'BOTTOM') {
      onChangeOutfit({ bottomId: id as BottomCosmeticId });
    } else {
      onChangeOutfit({ accessoryId: id as AccessoryCosmeticId });
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: compact ? '12px' : '16px',
      }}
    >
      {/* 상단: 프리셋 빠른 착용 & 무작위 코디 바 */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '6px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
          {OUTFIT_PRESETS.map((preset) => {
            const isPresetActive =
              resolved.headId === preset.outfit.headId &&
              resolved.topId === preset.outfit.topId &&
              resolved.bottomId === preset.outfit.bottomId &&
              resolved.accessoryId === preset.outfit.accessoryId;
            return (
              <button
                key={preset.id}
                type="button"
                className={isPresetActive ? 'btn-imperial' : 'btn-obsidian'}
                onClick={() => {
                  if (!isMuted) soundService.playItemPickup();
                  onChangeOutfit(preset.outfit);
                }}
                style={{
                  padding: '4px 9px',
                  fontSize: '0.7rem',
                }}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="btn-obsidian"
          onClick={() => {
            if (!isMuted) soundService.playItemPickup();
            onRandomize();
          }}
          style={{
            padding: '4px 10px',
            fontSize: '0.72rem',
            color: '#FAF089',
            borderColor: 'rgba(236, 201, 75, 0.45)',
          }}
          title="머리·옷·바지·악세사리를 무작위로 조합합니다"
        >
          🎲 무작위 코디
        </button>
      </div>

      {/* 중단: 좌측 마인크래프트 캐릭터 거치대 프리뷰 + 우측 파츠 선택창 */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: compact
            ? '142px minmax(0, 1fr)'
            : 'repeat(auto-fit, minmax(230px, 1fr))',
          gap: compact ? '12px' : '18px',
          alignItems: 'stretch',
        }}
      >
        {/* 좌측: 전신 아바타 쇼케이스 박스 (마인크래프트 인벤토리 캐릭터 칸 감성) */}
        <div
          className="mc-slot"
          style={{
            backgroundColor: '#0E0F16',
            padding: compact ? '12px 8px' : '18px 14px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            position: 'relative',
          }}
        >
          <div
            className="font-pixel"
            style={{
              fontSize: '0.66rem',
              color: '#C8A86B',
              letterSpacing: '0.06em',
            }}
          >
            ARMOR STAND
          </div>

          <div
            style={{
              padding: '6px 0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              filter: 'drop-shadow(0 8px 14px rgba(0, 0, 0, 0.75))',
            }}
          >
            <VoxelAvatarPreview
              gender={gender}
              outfit={resolved}
              size={compact ? 104 : 148}
              showTools
            />
          </div>

          {/* 현재 장착된 4파츠 요약 태그 */}
          <div
            style={{
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              gap: '3px',
              fontSize: '0.67rem',
              color: '#CFC8BA',
              backgroundColor: 'rgba(20, 20, 28, 0.9)',
              border: '1px solid rgba(200, 168, 107, 0.22)',
              padding: '6px 8px',
            }}
          >
            <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              👑 {activeHeadMeta.nameKo}
            </div>
            <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              🧥 {activeTopMeta.nameKo}
            </div>
            <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              👖 {activeBottomMeta.nameKo}
            </div>
            <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              🎒 {activeAccMeta.nameKo}
            </div>
          </div>
        </div>

        {/* 우측: 4대 부위 탭 + 파츠 그리드 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', minWidth: 0 }}>
          {/* 4분할 카테고리 탭 (머리 / 옷 / 바지 / 악세사리) */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: '6px',
            }}
          >
            {CATEGORY_TABS.map((tab) => {
              const isTabActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    playClickSfx();
                    setActiveTab(tab.id);
                  }}
                  className={`mc-slot ${isTabActive ? 'is-selected' : ''}`}
                  style={{
                    padding: compact ? '7px 4px' : '9px 6px',
                    cursor: 'pointer',
                    backgroundColor: isTabActive ? '#2B2838' : '#16161F',
                    color: isTabActive ? '#FAF089' : '#B5AEA0',
                    fontFamily: 'var(--font-pixel)',
                    fontSize: compact ? '0.73rem' : '0.8rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '4px',
                  }}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* 선택 부위 아이템 목록 그리드 */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: compact ? '1fr' : 'repeat(2, minmax(0, 1fr))',
              gap: '7px',
              maxHeight: compact ? '236px' : 'none',
              overflowY: compact ? 'auto' : 'visible',
              paddingRight: compact ? '2px' : 0,
            }}
          >
            {itemsToShow.map((item) => {
              const isEquipped = item.id === selectedId;
              const badgeColor =
                item.badge === '한국사 전통'
                  ? '#F6AD55'
                  : item.badge === '마인크래프트'
                  ? '#63B3ED'
                  : '#CBD5E0';

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectItem(item.id)}
                  className={`select-card ${isEquipped ? 'is-active' : ''}`}
                  style={{
                    padding: compact ? '8px 10px' : '11px 12px',
                    textAlign: 'left',
                    color: '#F4F0E8',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    cursor: 'pointer',
                  }}
                >
                  {/* 컬러 스와치 도트 아이콘 */}
                  <span
                    className="mc-slot"
                    style={{
                      width: '30px',
                      height: '30px',
                      flexShrink: 0,
                      backgroundColor: '#121218',
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      padding: '4px',
                      gap: '2px',
                    }}
                  >
                    <span style={{ backgroundColor: item.primaryColor }} />
                    <span style={{ backgroundColor: item.accentColor }} />
                    <span style={{ backgroundColor: item.trimColor }} />
                    <span style={{ backgroundColor: item.primaryColor }} />
                  </span>

                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '6px',
                      }}
                    >
                      <strong
                        className="font-pixel"
                        style={{
                          fontSize: compact ? '0.78rem' : '0.84rem',
                          color: isEquipped ? '#FAF089' : '#F4F0E8',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {isEquipped ? '✓ ' : ''}
                        {item.nameKo}
                      </strong>
                      <span
                        style={{
                          fontSize: '0.62rem',
                          color: badgeColor,
                          fontWeight: 700,
                          flexShrink: 0,
                        }}
                      >
                        {item.badge}
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: '0.7rem',
                        color: '#9A9386',
                        marginTop: '2px',
                        lineHeight: 1.35,
                      }}
                    >
                      {item.shortDesc}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
