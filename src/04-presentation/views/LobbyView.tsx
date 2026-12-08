// 메인 로비 뷰 — 학교의 비밀이야기 (캐릭터 서약서 & 통합 대미궁 브리핑)

import { useState } from 'react';
import {
  APP_NAME,
  APP_NAME_EN,
  APP_VERSION_LABEL,
} from '../../01-domain/constants/appMetadata';
import { useGameStore } from '../../02-application/stores/useGameStore';
import { STAGES_SEED } from '../../03-infrastructure/storage/seed-stages';
import { BGM_TRACKS } from '../audio/SoundService';
import {
  DIFFICULTY_CONFIGS,
  DIFFICULTY_LIST,
  normalizeDifficulty,
  type CharacterGender,
  type GameDifficulty,
} from '../../01-domain/entities/PlayerCharacter';
import { OutfitCustomizerPanel } from '../components/OutfitCustomizerPanel';
import { AppIcon } from '../components/AppIcon';

export function LobbyView() {
  const initNewGame = useGameStore((s) => s.initNewGame);
  const selectStage = useGameStore((s) => s.selectStage);
  const setAppView = useGameStore((s) => s.setAppView);
  const session = useGameStore((s) => s.session);
  const selectedOutfit = useGameStore((s) => s.selectedOutfit);
  const isMuted = useGameStore((s) => s.isMuted);
  const updateCharacterOutfit = useGameStore((s) => s.updateCharacterOutfit);
  const updateCharacterProfile = useGameStore((s) => s.updateCharacterProfile);
  const randomizeCharacterOutfit = useGameStore((s) => s.randomizeCharacterOutfit);
  const bgmTrackId = useGameStore((s) => s.bgmTrackId);
  const setBgmTrack = useGameStore((s) => s.setBgmTrack);
  const cameraMode = useGameStore((s) => s.cameraMode);
  const setCameraMode = useGameStore((s) => s.setCameraMode);
  const dominantHand = useGameStore((s) => s.dominantHand);
  const setDominantHand = useGameStore((s) => s.setDominantHand);
  const coopRole = useGameStore((s) => s.coopRole);
  const coopStatus = useGameStore((s) => s.coopStatus);
  const coopRoomCode = useGameStore((s) => s.coopRoomCode);
  const coopLayoutSeed = useGameStore((s) => s.coopLayoutSeed);
  const coopTransportKind = useGameStore((s) => s.coopTransportKind);
  const coopError = useGameStore((s) => s.coopError);
  const remotePartner = useGameStore((s) => s.remotePartner);
  const createCoopRoom = useGameStore((s) => s.createCoopRoom);
  const joinCoopRoom = useGameStore((s) => s.joinCoopRoom);
  const leaveCoopRoom = useGameStore((s) => s.leaveCoopRoom);
  const startCoopGameAsHost = useGameStore((s) => s.startCoopGameAsHost);

  const [name, setName] = useState(session?.learnerName ?? '역사 기록관');
  const [gender, setGender] = useState<CharacterGender>(session?.characterGender ?? 'MALE');
  const [difficulty, setDifficulty] = useState<GameDifficulty>(
    normalizeDifficulty(session?.difficulty)
  );
  const [joinCodeInput, setJoinCodeInput] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    try {
      const param = new URLSearchParams(window.location.search).get('room') ?? '';
      return param.replace(/\D/g, '').slice(0, 6);
    } catch {
      return '';
    }
  });
  const [copiedLabel, setCopiedLabel] = useState<'CODE' | 'LINK' | null>(null);

  const buildCoopProfile = () => ({
    name: name.trim() || '역사 기록관',
    gender,
    outfit: selectedOutfit,
    difficulty,
  });

  const handleCreateRoom = () => {
    createCoopRoom(buildCoopProfile());
  };

  const handleJoinRoom = () => {
    joinCoopRoom(joinCodeInput, buildCoopProfile());
  };

  const handleCopyRoomCode = (mode: 'CODE' | 'LINK') => {
    if (!coopRoomCode) return;
    const text =
      mode === 'LINK'
        ? `${window.location.origin}${window.location.pathname}?room=${coopRoomCode}`
        : coopRoomCode;
    void navigator.clipboard?.writeText(text).then(() => {
      setCopiedLabel(mode);
      window.setTimeout(() => setCopiedLabel(null), 1800);
    });
  };

  const handleShareRoomInvite = () => {
    if (!coopRoomCode) return;
    const shareUrl = `${window.location.origin}${window.location.pathname}?room=${coopRoomCode}`;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      void navigator
        .share({
          title: `${APP_NAME} · 2인 협동 초대`,
          text: `방번호 [${coopRoomCode}] 로 들어와서 같이 수장고 탈출하자!`,
          url: shareUrl,
        })
        .catch(() => {
          handleCopyRoomCode('LINK');
        });
      return;
    }
    handleCopyRoomCode('LINK');
  };

  const formattedRoomCode = coopRoomCode
    ? `${coopRoomCode.slice(0, 3)} ${coopRoomCode.slice(3)}`
    : '';

  const handleStart = () => {
    if (coopRole === 'HOST') {
      void startCoopGameAsHost(buildCoopProfile());
      return;
    }
    const finalName = name.trim() || '역사 기록관';
    const forcedSeed = coopRole === 'GUEST' && coopLayoutSeed !== null ? coopLayoutSeed : undefined;
    void initNewGame(finalName, gender, difficulty, selectedOutfit, forcedSeed);
  };

  const handleEnterOrStart = () => {
    if (coopRole === 'HOST') {
      void startCoopGameAsHost(buildCoopProfile());
      return;
    }
    if (session) {
      updateCharacterProfile({
        learnerName: name.trim() || session.learnerName,
        characterGender: gender,
        difficulty,
      });
      const forcedSeed = coopRole === 'GUEST' && coopLayoutSeed !== null ? coopLayoutSeed : undefined;
      selectStage(1, forcedSeed);
    } else {
      handleStart();
    }
  };

  const unifiedStage = STAGES_SEED[0];

  return (
    <div
      className="vault-bg"
      style={{
        minHeight: '100dvh',
        color: '#F4F0E8',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding:
          'max(20px, env(safe-area-inset-top)) clamp(12px, 3vw, 24px) max(48px, env(safe-area-inset-bottom))',
        boxSizing: 'border-box',
      }}
    >
      {/* 상단 앱 브랜드 아이콘 및 히어로 타이틀 */}
      <header
        style={{
          textAlign: 'center',
          maxWidth: '880px',
          width: '100%',
          marginBottom: '42px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <div style={{ marginBottom: '16px' }}>
          <AppIcon size={76} glow />
        </div>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '14px',
            marginBottom: '16px',
            color: '#C8A86B',
          }}
        >
          <span
            style={{
              width: '48px',
              height: '1px',
              background: 'linear-gradient(90deg, transparent, rgba(200,168,107,0.7))',
            }}
          />
          <span
            className="font-cinzel"
            style={{
              fontSize: '0.74rem',
              fontWeight: 700,
              letterSpacing: '0.26em',
              color: '#C8A86B',
            }}
          >
            {APP_NAME_EN} · {APP_VERSION_LABEL}
          </span>
          <span
            style={{
              width: '48px',
              height: '1px',
              background: 'linear-gradient(90deg, rgba(200,168,107,0.7), transparent)',
            }}
          />
        </div>

        <h1
          className="font-serif-kr"
          style={{
            fontSize: 'clamp(2.1rem, 4.2vw, 3.15rem)',
            fontWeight: 900,
            letterSpacing: '-0.03em',
            lineHeight: 1.2,
            marginBottom: '14px',
            color: '#F7F3EA',
          }}
        >
          <span className="gold-gradient-text">{APP_NAME}</span>
        </h1>

        <p
          style={{
            fontSize: '0.98rem',
            color: '#9E988C',
            lineHeight: 1.7,
            maxWidth: '680px',
            margin: '0 auto',
            fontWeight: 400,
          }}
        >
          12개의 테마 밀실과 중앙 대제단이 하나로 연결된 단 하나의 거대한 황실 수장고(240m×170m)를 돌파하고,
          <br />
          잊힌 유물과 위인의 연대기를 복원하여 황실 대정문의 봉인을 해제하십시오.
        </p>
      </header>

      {/* 메인 2단 에디토리얼 레이아웃 */}
      <div
        style={{
          width: '100%',
          maxWidth: '1180px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 330px), 1fr))',
          gap: 'clamp(16px, 3vw, 28px)',
          alignItems: 'start',
        }}
      >
        {/* 좌측: 탐험가 등록 서약서 패널 */}
        <section
          className="vault-panel vault-panel-ornate"
          style={{
            borderRadius: '10px',
            padding: 'clamp(18px, 3.5vw, 30px) clamp(14px, 3vw, 28px)',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              borderBottom: '1px solid rgba(185, 154, 94, 0.18)',
              paddingBottom: '14px',
            }}
          >
            <div>
              <div
                className="font-cinzel"
                style={{
                  fontSize: '0.68rem',
                  letterSpacing: '0.18em',
                  color: '#9A8458',
                  marginBottom: '3px',
                }}
              >
                EXPLORER REGISTRY
              </div>
              <h2
                className="font-serif-kr"
                style={{ fontSize: '1.25rem', fontWeight: 700, color: '#F4F0E8' }}
              >
                수장고 탐험 서약
              </h2>
            </div>

            <button
              type="button"
              className="btn-obsidian"
              onClick={() => setAppView('ENCYCLOPEDIA')}
              style={{
                padding: '7px 12px',
                fontSize: '0.78rem',
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#C8A86B" strokeWidth="1.8">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
              아카이브 도감 (150)
            </button>
          </div>

          {/* 호칭 입력 */}
          <div>
            <label
              htmlFor="explorer-name"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.8rem',
                fontWeight: 600,
                color: '#B5AEA0',
                marginBottom: '8px',
                letterSpacing: '0.02em',
              }}
            >
              <span>기록관 호칭</span>
              <span className="font-cinzel" style={{ fontSize: '0.68rem', color: '#7D776B' }}>
                CODENAME
              </span>
            </label>
            <input
              id="explorer-name"
              type="text"
              className="vault-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="탐험가 호칭을 입력하십시오"
            />
          </div>

          {/* 기록관 외형 선택 */}
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.8rem',
                fontWeight: 600,
                color: '#B5AEA0',
                marginBottom: '8px',
              }}
            >
              <span>탐험 아바타</span>
              <span className="font-cinzel" style={{ fontSize: '0.68rem', color: '#7D776B' }}>
                AVATAR
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <button
                type="button"
                className={`select-card ${gender === 'MALE' ? 'is-active' : ''}`}
                onClick={() => setGender('MALE')}
                style={{
                  padding: '13px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '11px',
                  color: '#F4F0E8',
                  textAlign: 'left',
                }}
              >
                <span
                  className="mc-slot"
                  style={{
                    width: '36px',
                    height: '36px',
                    background: '#1A2433',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {/* 스티브풍 각진 남성 기록관 도트 포트레이트 */}
                  <svg width="22" height="22" viewBox="0 0 16 16" shapeRendering="crispEdges">
                    <rect x="4" y="1" width="8" height="2" fill="#ECC94B" />
                    <rect x="4" y="3" width="8" height="2" fill="#3B2F26" />
                    <rect x="4" y="5" width="8" height="5" fill="#E6B89C" />
                    <rect x="5" y="6" width="2" height="2" fill="#1F2937" />
                    <rect x="9" y="6" width="2" height="2" fill="#1F2937" />
                    <rect x="2" y="10" width="12" height="5" fill="#2B4365" />
                    <rect x="4" y="10" width="2" height="5" fill="#744210" />
                  </svg>
                </span>
                <div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700 }}>남성 기록관</div>
                  <div style={{ fontSize: '0.72rem', color: '#8F897D' }}>청회색 외투 · 황동 등불</div>
                </div>
              </button>

              <button
                type="button"
                className={`select-card ${gender === 'FEMALE' ? 'is-active' : ''}`}
                onClick={() => setGender('FEMALE')}
                style={{
                  padding: '13px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '11px',
                  color: '#F4F0E8',
                  textAlign: 'left',
                }}
              >
                <span
                  className="mc-slot"
                  style={{
                    width: '36px',
                    height: '36px',
                    background: '#2E1A1E',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {/* 알렉스풍 각진 여성 기록관 도트 포트레이트 */}
                  <svg width="22" height="22" viewBox="0 0 16 16" shapeRendering="crispEdges">
                    <rect x="4" y="1" width="8" height="2" fill="#ECC94B" />
                    <rect x="3" y="3" width="10" height="3" fill="#5C3324" />
                    <rect x="4" y="5" width="8" height="5" fill="#E6B89C" />
                    <rect x="3" y="6" width="1" height="5" fill="#5C3324" />
                    <rect x="12" y="6" width="1" height="5" fill="#5C3324" />
                    <rect x="5" y="6" width="2" height="2" fill="#2D3748" />
                    <rect x="9" y="6" width="2" height="2" fill="#2D3748" />
                    <rect x="2" y="10" width="12" height="5" fill="#7A2E34" />
                    <rect x="4" y="10" width="2" height="5" fill="#744210" />
                  </svg>
                </span>
                  <div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 700 }}>여성 기록관</div>
                    <div style={{ fontSize: '0.72rem', color: '#8F897D' }}>적갈색 외투 · 황동 등불</div>
                  </div>
                </button>
              </div>
            </div>

          {/* 캐릭터 머리·옷·바지·악세사리 옷장 커스터마이징 */}
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.8rem',
                fontWeight: 600,
                color: '#B5AEA0',
                marginBottom: '8px',
              }}
            >
              <span>캐릭터 복장 꾸미기 (머리 · 옷 · 바지 · 악세사리)</span>
              <span className="font-cinzel" style={{ fontSize: '0.68rem', color: '#C8A86B' }}>
                WARDROBE
              </span>
            </div>
            <div
              className="vault-panel"
              style={{
                padding: '12px',
                backgroundColor: 'rgba(14, 15, 22, 0.88)',
              }}
            >
              <OutfitCustomizerPanel
                gender={gender}
                outfit={selectedOutfit}
                isMuted={isMuted}
                compact
                onChangeOutfit={updateCharacterOutfit}
                onRandomize={randomizeCharacterOutfit}
              />
            </div>
          </div>

          {/* 탐험 시점 선택 (1인칭 몰입 3D vs 2.5D 조감) */}
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.8rem',
                fontWeight: 600,
                color: '#B5AEA0',
                marginBottom: '8px',
              }}
            >
              <span>탐험 카메라 시점 (인게임 [F] 전환 가능)</span>
              <span className="font-cinzel" style={{ fontSize: '0.68rem', color: '#7D776B' }}>
                PERSPECTIVE
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <button
                type="button"
                className={`select-card ${cameraMode === 'FIRST_PERSON' ? 'is-active' : ''}`}
                onClick={() => setCameraMode('FIRST_PERSON')}
                style={{
                  padding: '12px 14px',
                  textAlign: 'left',
                  color: '#F4F0E8',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '3px',
                }}
              >
                <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#F3DFA2' }}>
                  👁️ 1인칭 몰입 시점 (추천)
                </div>
                <div style={{ fontSize: '0.72rem', color: '#9E988C' }}>
                  3D 시야 · 양손 등불·곡괭이 모션 · 헤드밥
                </div>
              </button>

              <button
                type="button"
                className={`select-card ${cameraMode === 'TOP_DOWN' ? 'is-active' : ''}`}
                onClick={() => setCameraMode('TOP_DOWN')}
                style={{
                  padding: '12px 14px',
                  textAlign: 'left',
                  color: '#F4F0E8',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '3px',
                }}
              >
                <div style={{ fontSize: '0.88rem', fontWeight: 700 }}>
                  🗺️ 2.5D 조감 시점
                </div>
                <div style={{ fontSize: '0.72rem', color: '#9E988C' }}>
                  회랑 구조 한눈에 파악 · 아바타 모션
                </div>
              </button>
            </div>
          </div>

          {/* 주 사용 손 선택 (오른손잡이 vs 왼손잡이 모드) */}
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.8rem',
                fontWeight: 600,
                color: '#B5AEA0',
                marginBottom: '8px',
              }}
            >
              <span>주 사용 손 선택 (왼손잡이 · 오른손잡이)</span>
              <span className="font-cinzel" style={{ fontSize: '0.68rem', color: '#7D776B' }}>
                HANDEDNESS
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <button
                type="button"
                className={`select-card ${dominantHand === 'LEFT' ? 'is-active' : ''}`}
                onClick={() => setDominantHand('LEFT')}
                style={{
                  padding: '12px 14px',
                  textAlign: 'left',
                  color: '#F4F0E8',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '3px',
                }}
              >
                <div
                  style={{
                    fontSize: '0.88rem',
                    fontWeight: 700,
                    color: dominantHand === 'LEFT' ? '#F3DFA2' : '#F4F0E8',
                  }}
                >
                  ✋ 왼손잡이 모드
                </div>
                <div style={{ fontSize: '0.72rem', color: '#9E988C' }}>
                  왼손 곡괭이 · 좌측 액션·조작창 · 우측 조이스틱
                </div>
              </button>

              <button
                type="button"
                className={`select-card ${dominantHand === 'RIGHT' ? 'is-active' : ''}`}
                onClick={() => setDominantHand('RIGHT')}
                style={{
                  padding: '12px 14px',
                  textAlign: 'left',
                  color: '#F4F0E8',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '3px',
                }}
              >
                <div
                  style={{
                    fontSize: '0.88rem',
                    fontWeight: 700,
                    color: dominantHand === 'RIGHT' ? '#F3DFA2' : '#F4F0E8',
                  }}
                >
                  🤚 오른손잡이 (기본)
                </div>
                <div style={{ fontSize: '0.72rem', color: '#9E988C' }}>
                  오른손 곡괭이 · 우측 액션·조작창 · 좌측 조이스틱
                </div>
              </button>
            </div>
          </div>

          {/* 5단계 난이도 규율 선택 (쉬움 · 보통 · 어려움 · 지옥 · 멸망) */}
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.8rem',
                fontWeight: 600,
                color: '#B5AEA0',
                marginBottom: '8px',
              }}
            >
              <span>난이도 선택 (5단계)</span>
              <span className="font-cinzel" style={{ fontSize: '0.68rem', color: '#7D776B' }}>
                DIFFICULTY
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {DIFFICULTY_LIST.map((diffId) => {
                const cfg = DIFFICULTY_CONFIGS[diffId];
                const isSelected = difficulty === diffId;
                return (
                  <button
                    key={diffId}
                    type="button"
                    className={`select-card ${isSelected ? 'is-active' : ''}`}
                    onClick={() => setDifficulty(diffId)}
                    style={{
                      padding: '11px 14px',
                      textAlign: 'left',
                      color: '#F4F0E8',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '11px',
                      borderColor: isSelected ? cfg.borderColor : undefined,
                      background:
                        isSelected && (diffId === 'HELL' || diffId === 'APOCALYPSE')
                          ? 'linear-gradient(90deg, rgba(46, 12, 24, 0.85) 0%, rgba(20, 14, 24, 0.92) 100%)'
                          : undefined,
                    }}
                  >
                    <span
                      style={{
                        marginTop: '3px',
                        width: '10px',
                        height: '10px',
                        borderRadius: '50%',
                        backgroundColor: isSelected ? cfg.color : '#3E3E4A',
                        boxShadow: isSelected ? `0 0 10px ${cfg.color}` : 'none',
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '7px', flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: 800, fontSize: '0.9rem', color: isSelected ? cfg.color : '#F4F0E8' }}>
                          {cfg.label}
                        </span>
                        <span
                          className="font-cinzel"
                          style={{
                            fontSize: '0.62rem',
                            padding: '1px 6px',
                            borderRadius: '3px',
                            border: `1px solid ${cfg.borderColor}`,
                            color: cfg.color,
                          }}
                        >
                          {cfg.badge}
                        </span>
                        {cfg.isBrightMap && (
                          <span style={{ fontSize: '0.66rem', color: '#9AE6B4' }}>☀️ 밝은 맵</span>
                        )}
                        {cfg.miningRequiredClicks === 10 && (
                          <span style={{ fontSize: '0.66rem', color: '#F6AD55' }}>⛏️ 10클릭 · 스태미나↓</span>
                        )}
                        {cfg.hasMonster && (
                          <span style={{ fontSize: '0.66rem', color: '#FF5C8A' }}>
                            {cfg.isOneHitKill ? '💀 초고속 괴물 · 1방 즉사' : '👁️ 글리치 괴물 · 3대 사망'}
                          </span>
                        )}
                      </div>
                      <p style={{ fontSize: '0.75rem', color: '#A39E93', marginTop: '4px', lineHeight: 1.45 }}>
                        {cfg.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 배경음악(노래) 테마 선택 */}
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.8rem',
                fontWeight: 600,
                color: '#B5AEA0',
                marginBottom: '8px',
              }}
            >
              <span>수장고 배경음악 (인게임 [N] 키로 언제든 변경 가능)</span>
              <span className="font-cinzel" style={{ fontSize: '0.68rem', color: '#7D776B' }}>
                SOUNDTRACK
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
              {BGM_TRACKS.map((track) => {
                const active = bgmTrackId === track.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    className={`select-card ${active ? 'is-active' : ''}`}
                    onClick={() => setBgmTrack(track.id)}
                    style={{
                      padding: '10px 13px',
                      textAlign: 'left',
                      color: '#F4F0E8',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '10px',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '0.84rem', fontWeight: 700, color: active ? '#F3DFA2' : '#E6E0D4' }}>
                        ♪ {track.title}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#8E887C', marginTop: '2px' }}>
                        {track.subtitle}
                      </div>
                    </div>
                    {active && (
                      <span
                        style={{
                          fontSize: '0.68rem',
                          color: '#7FD8A2',
                          fontWeight: 700,
                          flexShrink: 0,
                        }}
                      >
                        선택됨
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 수장고 입장 CTA */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '4px' }}>
            <button
              type="button"
              className="btn-imperial"
              onClick={handleStart}
              style={{
                width: '100%',
                padding: '16px 20px',
                fontSize: '1.02rem',
              }}
            >
              <span>단일 통합 대미궁 입장하기</span>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M5 12h14" />
                <path d="m13 6 6 6-6 6" />
              </svg>
            </button>
          </div>
        </section>

        {/* 우측: 2인 협동 멀티플레이어 방번호 패널 + 단일 통합 대미궁 공식 브리핑 패널 */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* 🤝 2인 협동 모드 (방 만들기 · 6자리 방번호 입장) */}
          <div
            className="vault-panel vault-panel-ornate"
            style={{
              borderRadius: '10px',
              padding: '20px 22px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
              borderColor:
                coopStatus === 'CONNECTED'
                  ? 'rgba(104, 211, 145, 0.72)'
                  : coopRoomCode
                  ? 'rgba(232, 197, 130, 0.65)'
                  : 'rgba(185, 154, 94, 0.38)',
              background:
                'linear-gradient(165deg, rgba(24, 30, 42, 0.94) 0%, rgba(15, 16, 24, 0.97) 100%)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '10px',
                borderBottom: '1px solid rgba(185, 154, 94, 0.2)',
                paddingBottom: '10px',
              }}
            >
              <div>
                <div
                  className="font-cinzel"
                  style={{ fontSize: '0.66rem', letterSpacing: '0.18em', color: '#7CC4FA' }}
                >
                  2-PLAYER CO-OP · ROOM CODE
                </div>
                <h2
                  className="font-serif-kr"
                  style={{ fontSize: '1.14rem', fontWeight: 800, color: '#F7F3EA', marginTop: '2px' }}
                >
                  🤝 2인 협동 모드 (방번호 연결)
                </h2>
              </div>

              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  padding: '3px 9px',
                  borderRadius: '999px',
                  backgroundColor:
                    coopStatus === 'CONNECTED'
                      ? 'rgba(56, 161, 105, 0.22)'
                      : coopStatus === 'WAITING' || coopStatus === 'CONNECTING'
                      ? 'rgba(212, 155, 53, 0.2)'
                      : 'rgba(124, 196, 250, 0.14)',
                  border: `1px solid ${
                    coopStatus === 'CONNECTED'
                      ? '#68D391'
                      : coopStatus === 'WAITING' || coopStatus === 'CONNECTING'
                      ? '#E8C582'
                      : 'rgba(124, 196, 250, 0.45)'
                  }`,
                  color:
                    coopStatus === 'CONNECTED'
                      ? '#9AE6B4'
                      : coopStatus === 'WAITING' || coopStatus === 'CONNECTING'
                      ? '#FAF089'
                      : '#90CDF4',
                }}
              >
                {coopStatus === 'CONNECTED'
                  ? '● 2인 연결 완료'
                  : coopStatus === 'WAITING'
                  ? '● 방 대기 중'
                  : coopStatus === 'CONNECTING' || coopStatus === 'CREATING'
                  ? '● 연결 중...'
                  : '2인 실시간 협동'}
              </span>
            </div>

            {coopRole === 'NONE' || coopStatus === 'IDLE' || coopStatus === 'ERROR' ? (
              <>
                <p style={{ fontSize: '0.8rem', color: '#B5AEA0', lineHeight: 1.55, margin: 0 }}>
                  6자리 <strong style={{ color: '#F3DFA2' }}>방번호</strong>를 생성해 친구에게 공유하거나,
                  친구가 만든 방번호를 입력해 2명이 함께 수장고를 탐험·채굴·탈출할 수 있습니다.
                </p>

                <button
                  type="button"
                  className="btn-imperial"
                  onClick={handleCreateRoom}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    fontSize: '0.92rem',
                  }}
                >
                  🏠 2인 방 만들기 (6자리 방번호 생성)
                </button>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginTop: '2px',
                    flexWrap: 'wrap',
                  }}
                >
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    className="vault-input tabular-nums"
                    value={joinCodeInput}
                    onChange={(e) => setJoinCodeInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && joinCodeInput.length === 6) {
                        handleJoinRoom();
                      }
                    }}
                    placeholder="방번호 6자리 입력 (예: 482913)"
                    style={{
                      flex: '1 1 180px',
                      minWidth: 0,
                      letterSpacing: '0.2em',
                      fontWeight: 800,
                      fontSize: '1rem',
                      textAlign: 'center',
                      minHeight: '44px',
                    }}
                  />
                  <button
                    type="button"
                    className="btn-obsidian"
                    onClick={handleJoinRoom}
                    disabled={joinCodeInput.length !== 6}
                    style={{
                      padding: '11px 16px',
                      minHeight: '44px',
                      fontSize: '0.86rem',
                      fontWeight: 700,
                      color: joinCodeInput.length === 6 ? '#9AE6B4' : '#7D776B',
                      borderColor:
                        joinCodeInput.length === 6 ? 'rgba(104, 211, 145, 0.65)' : undefined,
                      opacity: joinCodeInput.length === 6 ? 1 : 0.55,
                      whiteSpace: 'nowrap',
                      flex: '0 0 auto',
                    }}
                  >
                    🚪 방 입장
                  </button>
                </div>

                {coopError && (
                  <div
                    style={{
                      fontSize: '0.77rem',
                      color: '#FEB2B2',
                      backgroundColor: 'rgba(139, 38, 34, 0.28)',
                      border: '1px solid rgba(242, 155, 150, 0.45)',
                      borderRadius: '6px',
                      padding: '8px 11px',
                    }}
                  >
                    ⚠️ {coopError}
                  </div>
                )}
              </>
            ) : coopRole === 'HOST' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {/* 발급된 6자리 방번호 카드 */}
                <div
                  style={{
                    padding: '14px 16px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(10, 12, 20, 0.92)',
                    border: '1.5px solid rgba(232, 197, 130, 0.55)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <span style={{ fontSize: '0.72rem', color: '#B5AEA0' }}>
                    친구에게 아래 6자리 방번호를 알려주세요
                  </span>
                  <div
                    className="font-cinzel tabular-nums"
                    style={{
                      fontSize: '2.05rem',
                      fontWeight: 900,
                      letterSpacing: '0.24em',
                      color: '#FAF089',
                      textShadow: '0 0 18px rgba(246, 224, 94, 0.35)',
                    }}
                  >
                    {formattedRoomCode}
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
                    <button
                      type="button"
                      className="btn-obsidian"
                      onClick={() => handleCopyRoomCode('CODE')}
                      style={{ padding: '7px 12px', minHeight: '36px', fontSize: '0.76rem' }}
                    >
                      {copiedLabel === 'CODE' ? '✓ 방번호 복사됨' : '📋 방번호 복사'}
                    </button>
                    <button
                      type="button"
                      className="btn-obsidian"
                      onClick={() => handleCopyRoomCode('LINK')}
                      style={{ padding: '7px 12px', minHeight: '36px', fontSize: '0.76rem', color: '#90CDF4' }}
                    >
                      {copiedLabel === 'LINK' ? '✓ 초대 링크 복사됨' : '🔗 초대 링크'}
                    </button>
                    <button
                      type="button"
                      className="btn-obsidian"
                      onClick={handleShareRoomInvite}
                      style={{ padding: '7px 12px', minHeight: '36px', fontSize: '0.76rem', color: '#9AE6B4' }}
                    >
                      📤 바로 공유
                    </button>
                  </div>
                </div>

                {/* 연결 상태 / 동료 정보 */}
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: '6px',
                    backgroundColor:
                      coopStatus === 'CONNECTED'
                        ? 'rgba(34, 84, 61, 0.28)'
                        : 'rgba(28, 30, 42, 0.72)',
                    border: `1px solid ${
                      coopStatus === 'CONNECTED'
                        ? 'rgba(104, 211, 145, 0.55)'
                        : 'rgba(185, 154, 94, 0.28)'
                    }`,
                    fontSize: '0.8rem',
                    color: coopStatus === 'CONNECTED' ? '#9AE6B4' : '#D4CFC3',
                  }}
                >
                  {coopStatus === 'CONNECTED' && remotePartner ? (
                    <span>
                      ✅ 동료 <strong>[{remotePartner.name}]</strong> 입장 완료! (
                      {coopTransportKind === 'P2P' ? '원격 P2P 연결' : '같은 브라우저 탭 연결'})
                    </span>
                  ) : (
                    <span>
                      ⏳ 동료 탐험가 입장 대기 중... (다른 기기 또는 같은 브라우저 새 탭에서 방번호 입력)
                    </span>
                  )}
                </div>

                {coopError && (
                  <div style={{ fontSize: '0.74rem', color: '#FAF089' }}>ℹ️ {coopError}</div>
                )}

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    className="btn-imperial"
                    onClick={() => void startCoopGameAsHost(buildCoopProfile())}
                    style={{ flex: 1, padding: '12px 14px', fontSize: '0.9rem' }}
                  >
                    {coopStatus === 'CONNECTED'
                      ? '🚀 2인 협동 탐험 함께 시작하기'
                      : '🚀 먼저 입장하기 (동료 중도 합류 가능)'}
                  </button>
                  <button
                    type="button"
                    className="btn-obsidian"
                    onClick={leaveCoopRoom}
                    style={{ padding: '12px 14px', fontSize: '0.82rem', color: '#FEB2B2' }}
                  >
                    방 닫기
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div
                  style={{
                    padding: '12px 14px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(10, 12, 20, 0.9)',
                    border: `1px solid ${
                      coopStatus === 'CONNECTED'
                        ? 'rgba(104, 211, 145, 0.6)'
                        : 'rgba(232, 197, 130, 0.45)'
                    }`,
                    fontSize: '0.84rem',
                    color: coopStatus === 'CONNECTED' ? '#9AE6B4' : '#FAF089',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                  }}
                >
                  <div>
                    방번호 <strong className="tabular-nums">{formattedRoomCode}</strong>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#D4CFC3' }}>
                    {coopStatus === 'CONNECTED'
                      ? `✅ 방장 [${remotePartner?.name ?? '방장'}]의 방에 입장했습니다! 방장이 탐험을 시작하면 자동으로 함께 진입합니다.`
                      : '🔄 방장과 연결하는 중입니다...'}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-obsidian"
                  onClick={leaveCoopRoom}
                  style={{ padding: '9px 14px', fontSize: '0.8rem', color: '#FEB2B2', alignSelf: 'flex-end' }}
                >
                  방 나가기
                </button>
              </div>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              paddingBottom: '10px',
              borderBottom: '1px solid rgba(185, 154, 94, 0.18)',
            }}
          >
            <div>
              <div
                className="font-cinzel"
                style={{ fontSize: '0.68rem', letterSpacing: '0.18em', color: '#9A8458' }}
              >
                SINGLE UNIFIED STAGE · 240M × 170M
              </div>
              <h2
                className="font-serif-kr"
                style={{ fontSize: '1.25rem', fontWeight: 700, color: '#F4F0E8', marginTop: '2px' }}
              >
                {APP_NAME} (단일 통합 대미궁)
              </h2>
            </div>
            <span
              className="font-cinzel tabular-nums"
              style={{ fontSize: '0.78rem', color: '#7FD8A2', fontWeight: 700 }}
            >
              SINGLE STAGE 100% UNIFIED
            </span>
          </div>

          {/* 단일 마스터 스테이지 브리핑 카드 */}
          {unifiedStage && (
            <div
              className="stage-dossier is-unlocked"
              onClick={handleEnterOrStart}
              style={{
                padding: '22px 24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                borderColor: 'rgba(200, 168, 107, 0.55)',
                background: 'linear-gradient(180deg, rgba(32, 28, 22, 0.94) 0%, rgba(16, 15, 21, 0.98) 100%)',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span
                  className="font-cinzel"
                  style={{
                    fontSize: '0.74rem',
                    fontWeight: 700,
                    letterSpacing: '0.14em',
                    color: '#E8C582',
                  }}
                >
                  SINGLE STAGE · 12 CHAMBERS · 4 SANCTUARIES
                </span>
                <span
                  style={{
                    fontSize: '0.72rem',
                    color: '#7FD8A2',
                    padding: '3px 9px',
                    borderRadius: '4px',
                    background: 'rgba(78, 159, 110, 0.16)',
                    border: '1px solid rgba(127, 216, 162, 0.4)',
                    fontWeight: 700,
                  }}
                >
                  단일 스테이지 즉시 진입
                </span>
              </div>

              <div
                className="font-serif-kr"
                style={{ fontSize: '1.22rem', fontWeight: 800, color: '#F7F3EA' }}
              >
                {unifiedStage.stageTitle}
              </div>

              <p style={{ fontSize: '0.84rem', color: '#B5AEA0', lineHeight: 1.65, margin: 0 }}>
                {unifiedStage.briefingLore}
              </p>

              <div
                style={{
                  marginTop: '4px',
                  paddingTop: '12px',
                  borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '0.76rem',
                  color: '#9E988C',
                }}
              >
                <span>총 150종 유물·퀴즈 · 12개 테마 밀실 + 중앙 대제단 · 240×170m</span>
                <span style={{ color: '#E8C582', fontWeight: 700 }}>클릭하여 탐험 시작 →</span>
              </div>
            </div>
          )}

          {/* 단일 대미궁의 4대 핵심 탐험 시스템 안내 */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
              gap: '12px',
            }}
          >
            <div
              className="vault-panel"
              style={{
                padding: '16px 18px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                border: '1px solid rgba(200, 168, 107, 0.25)',
                background: 'rgba(21, 20, 27, 0.85)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span
                  className="font-cinzel"
                  style={{ fontSize: '0.7rem', fontWeight: 700, color: '#C8A86B' }}
                >
                  SYSTEM 01
                </span>
                <span style={{ fontSize: '0.68rem', color: '#9E988C' }}>공간 구조</span>
              </div>
              <div className="font-serif-kr" style={{ fontSize: '0.96rem', fontWeight: 700, color: '#F5F1E8' }}>
                12개 테마 밀실 & 4대 중앙 성소
              </div>
              <p style={{ fontSize: '0.76rem', color: '#8E887C', lineHeight: 1.5, margin: 0 }}>
                선사·고조선부터 삼국, 고려, 조선, 근현대까지 12개 테마 밀실이 복잡한 미궁 복도로 상호 연결된 단일 거대 수장고를 탐험합니다.
              </p>
            </div>

            <div
              className="vault-panel"
              style={{
                padding: '16px 18px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                border: '1px solid rgba(200, 168, 107, 0.25)',
                background: 'rgba(21, 20, 27, 0.85)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span
                  className="font-cinzel"
                  style={{ fontSize: '0.7rem', fontWeight: 700, color: '#7FD8A2' }}
                >
                  SYSTEM 02
                </span>
                <span style={{ fontSize: '0.68rem', color: '#9E988C' }}>자원 채굴</span>
              </div>
              <div className="font-serif-kr" style={{ fontSize: '0.96rem', fontWeight: 700, color: '#F5F1E8' }}>
                12종 자원 채굴 & 8개 균열 비밀통로
              </div>
              <p style={{ fontSize: '0.76rem', color: '#8E887C', lineHeight: 1.5, margin: 0 }}>
                참나무·화강암·흑요석·유황 등 12종 자원을 채취하고, 금이 간 균열 벽면을 곡괭이로 파괴하여 숨겨진 밀실에 진입하십시오.
              </p>
            </div>

            <div
              className="vault-panel"
              style={{
                padding: '16px 18px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                border: '1px solid rgba(200, 168, 107, 0.25)',
                background: 'rgba(21, 20, 27, 0.85)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span
                  className="font-cinzel"
                  style={{ fontSize: '0.7rem', fontWeight: 700, color: '#E8C582' }}
                >
                  SYSTEM 03
                </span>
                <span style={{ fontSize: '0.68rem', color: '#9E988C' }}>제작 & 열쇠</span>
              </div>
              <div className="font-serif-kr" style={{ fontSize: '0.96rem', fontWeight: 700, color: '#F5F1E8' }}>
                2단계 도구 제작 & 제12밀실 열쇠 인양
              </div>
              <p style={{ fontSize: '0.76rem', color: '#8E887C', lineHeight: 1.5, margin: 0 }}>
                채집한 원자재로 횃불과 곡괭이를 만들고, 2단계에서 황실 랜턴을 주조하여 어둠을 밝히며 제12밀실의 황금 마스터 열쇠를 인양합니다.
              </p>
            </div>

            <div
              className="vault-panel"
              style={{
                padding: '16px 18px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                border: '1px solid rgba(200, 168, 107, 0.25)',
                background: 'rgba(21, 20, 27, 0.85)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span
                  className="font-cinzel"
                  style={{ fontSize: '0.7rem', fontWeight: 700, color: '#FFB86C' }}
                >
                  SYSTEM 04
                </span>
                <span style={{ fontSize: '0.68rem', color: '#9E988C' }}>최종 탈출</span>
              </div>
              <div className="font-serif-kr" style={{ fontSize: '0.96rem', fontWeight: 700, color: '#F5F1E8' }}>
                10슬롯 대제단 복원 & 황실 대정문 탈출
              </div>
              <p style={{ fontSize: '0.76rem', color: '#8E887C', lineHeight: 1.5, margin: 0 }}>
                중앙 대제단에 핵심 역사 유물을 안치하고 제12밀실의 열쇠로 황실 대정문의 봉인을 풀어 단 하나의 거대한 수장고에서 탈출하십시오.
              </p>
            </div>
          </div>

          {/* 조작법 단축키 퀵 가이드 */}
          <div
            className="vault-panel"
            style={{
              padding: '12px 16px',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '12px',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '0.74rem',
              color: '#8A8478',
              border: '1px dashed rgba(185, 154, 94, 0.25)',
            }}
          >
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              <span><kbd className="keycap">W A S D</kbd> 이동</span>
              <span><kbd className="keycap">Shift</kbd> 질주</span>
              <span><kbd className="keycap">F</kbd> 1인칭/2.5D 시점 전환</span>
              <span><kbd className="keycap">T</kbd> 음파 탐지 레이더</span>
              <span><kbd className="keycap">E</kbd> 상호작용/채굴</span>
              <span><kbd className="keycap">C</kbd> 도구 제작</span>
            </div>
            <span style={{ color: '#C8A86B' }}>
              {APP_NAME} · {APP_VERSION_LABEL}
            </span>
          </div>
        </section>
      </div>

      {/* 전역 앱 이름 및 버전 푸터 */}
      <footer
        style={{
          marginTop: '36px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontSize: '0.74rem',
          color: '#7D776B',
        }}
      >
        <AppIcon size={18} variant="favicon" />
        <span style={{ color: '#B5AEA0', fontWeight: 600 }}>{APP_NAME}</span>
        <span>·</span>
        <span className="font-cinzel tabular-nums" style={{ color: '#C8A86B', fontWeight: 700 }}>
          {APP_VERSION_LABEL}
        </span>
      </footer>
    </div>
  );
}
