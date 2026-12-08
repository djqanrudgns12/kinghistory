// 인게임 메인 뷰 — 절제된 황실 옵시디언 상단 커맨드 바 + 풀스크린 2.5D 미궁 뷰포트 + 물리 키캡 가이드

import { useEffect, useState } from 'react';
import { APP_NAME, APP_VERSION_LABEL } from '../../01-domain/constants/appMetadata';
import { useGameStore } from '../../02-application/stores/useGameStore';
import {
  isPlayerNearAltar,
  isPlayerNearWorkbench,
} from '../../02-application/use-cases/SpawnStageObjectsUseCase';
import { GameCanvas } from '../game/GameCanvas';
import { OnScreenControlPanel } from '../game/OnScreenControlPanel';
import { MobileJoystickOverlay } from '../game/MobileJoystickOverlay';
import { StaminaHud } from '../game/StaminaHud';
import { QuizModal } from '../modals/QuizModal';
import { WorkbenchModal } from '../modals/WorkbenchModal';
import { AltarModal } from '../modals/AltarModal';
import { NarrowGapModal } from '../modals/NarrowGapModal';
import { InventoryModal } from '../modals/InventoryModal';
import { ResetAlertModal } from '../modals/ResetAlertModal';
import { LibraryBookModal } from '../modals/LibraryBookModal';
import { FurnitureInspectModal } from '../modals/FurnitureInspectModal';
import { WardrobeModal } from '../modals/WardrobeModal';
import { AppIcon } from '../components/AppIcon';
import { soundService, BGM_TRACKS } from '../audio/SoundService';

export function GameView() {
  const currentStage = useGameStore((s) => s.currentStage);
  const session = useGameStore((s) => s.session);
  const activeRecipe = useGameStore((s) => s.activeRecipe);
  const altarSlots = useGameStore((s) => s.altarSlots);
  const activeModal = useGameStore((s) => s.activeModal);
  const notificationMessage = useGameStore((s) => s.notificationMessage);
  const isMuted = useGameStore((s) => s.isMuted);
  const bgmTrackId = useGameStore((s) => s.bgmTrackId);
  const currentEraZoneNumber = useGameStore((s) => s.currentEraZoneNumber);
  const nearWorkbench = useGameStore((s) => isPlayerNearWorkbench(s.playerPos, s.roomLayout));
  const nearAltar = useGameStore((s) => isPlayerNearAltar(s.playerPos, s.roomLayout));
  const cameraMode = useGameStore((s) => s.cameraMode);
  const oreShards = useGameStore((s) => s.oreShards);
  const pickaxeTier = useGameStore((s) => s.pickaxeTier);
  const isExitRoomUnlocked = useGameStore((s) => s.isExitRoomUnlocked);
  const isSecretRoom26Unlocked = useGameStore((s) => s.isSecretRoom26Unlocked);
  const hidingWardrobeId = useGameStore((s) => s.hidingWardrobeId);
  const isPlayerDead = useGameStore((s) => s.isPlayerDead);
  const coopRoomCode = useGameStore((s) => s.coopRoomCode);
  const coopStatus = useGameStore((s) => s.coopStatus);
  const remotePartner = useGameStore((s) => s.remotePartner);

  const openModal = useGameStore((s) => s.openModal);
  const setAppView = useGameStore((s) => s.setAppView);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const setBgmTrack = useGameStore((s) => s.setBgmTrack);
  const cycleBgmTrack = useGameStore((s) => s.cycleBgmTrack);
  const toggleCameraMode = useGameStore((s) => s.toggleCameraMode);
  const exitWardrobe = useGameStore((s) => s.exitWardrobe);
  const retryAfterDeath = useGameStore((s) => s.retryAfterDeath);
  const sendCoopPing = useGameStore((s) => s.sendCoopPing);

  const [isBgmMenuOpen, setIsBgmMenuOpen] = useState(false);

  // 모바일·터치 기기 자동 감지 (화면 폭 ≤ 960px 또는 터치 포인터 환경에서 가상 조이스틱 자동 활성, 언제든 수동 전환 가능)
  const [isCompactViewport, setIsCompactViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 720 || window.innerHeight <= 520 : false
  );
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isJoystickMode, setIsJoystickMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    const hasTouch = navigator.maxTouchPoints > 0;
    return coarse || hasTouch || window.innerWidth <= 960;
  });

  useEffect(() => {
    const handleResize = () => {
      setIsCompactViewport(window.innerWidth <= 720 || window.innerHeight <= 520);
    };
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    window.addEventListener('resize', handleResize);
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => {
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('fullscreenchange', handleFsChange);
    };
  }, []);

  const toggleFullscreen = () => {
    if (typeof document === 'undefined') return;
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen?.().catch(() => {
        // 일부 모바일 브라우저(iOS Safari 등)는 전체화면 API 미지원
      });
    } else {
      void document.exitFullscreen?.().catch(() => {
        // ignore
      });
    }
  };

  // 선택된 테마 곡 재생 및 음소거 연동
  useEffect(() => {
    if (currentStage) {
      soundService.playBgmTrack(bgmTrackId, isMuted, useGameStore.getState().currentEraZoneNumber);
    }
    return () => {
      soundService.stopBgm();
    };
  }, [currentStage, bgmTrackId, isMuted]);

  // ESC 및 단축키 모달·노래 토글 리스너
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      const active = useGameStore.getState().activeModal;
      const code = e.code;
      const key = e.key.toLowerCase();

      if (e.key === 'Escape' || code === 'Escape') {
        setIsBgmMenuOpen(false);
        if (active !== 'NONE' && active !== 'GAME_OVER') {
          useGameStore.getState().closeModal();
        } else if (useGameStore.getState().hidingWardrobeId !== null) {
          useGameStore.getState().exitWardrobe();
        }
      } else if (active === 'NONE') {
        if (code === 'KeyN' || key === 'n' || key === 'ㅜ') {
          e.preventDefault();
          useGameStore.getState().cycleBgmTrack();
        } else if (code === 'KeyK' || key === 'k' || key === 'ㅏ') {
          e.preventDefault();
          useGameStore.getState().openModal('WARDROBE');
        } else if (code === 'KeyP' || key === 'p' || key === 'ㅔ') {
          if (useGameStore.getState().coopStatus === 'CONNECTED') {
            e.preventDefault();
            useGameStore.getState().sendCoopPing();
          }
        }
      } else {
        if (active === 'INVENTORY' && (code === 'KeyI' || key === 'i' || key === 'ㅑ')) {
          useGameStore.getState().closeModal();
        } else if (active === 'WARDROBE' && (code === 'KeyK' || key === 'k' || key === 'ㅏ')) {
          useGameStore.getState().closeModal();
        } else if (active === 'WORKBENCH' && (code === 'KeyC' || key === 'c' || key === 'ㅊ')) {
          useGameStore.getState().closeModal();
        } else if (active === 'ALTAR' && (code === 'KeyE' || key === 'e' || key === 'ㄷ')) {
          useGameStore.getState().closeModal();
        } else if (active === 'LIBRARY_BOOK' && (code === 'KeyB' || key === 'b' || key === 'ㅠ')) {
          useGameStore.getState().closeModal();
        }
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  if (!currentStage || !session) return null;

  const currentBgmMeta = BGM_TRACKS.find((t) => t.id === bgmTrackId) || BGM_TRACKS[0];

  const hasKey = session.inventory.some(
    (i) => i.itemType === 'KEY' && i.stageId === currentStage.stageId
  );
  const isRecipeDiscovered =
    Boolean(activeRecipe?.isRecipeDiscovered) ||
    session.inventory.some(
      (i) =>
        i.itemId === `RECIPE_${currentStage.stageId}` ||
        (i.itemType === 'CRAFTING_RECIPE' && i.stageId === currentStage.stageId)
    );
  const occupiedAltarCount = altarSlots.filter((s) => s !== null).length;
  const puzzlePieceCount = session.inventory.filter((i) => i.itemType === 'PUZZLE_PIECE').length;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100vw',
        height: '100dvh',
        backgroundColor: '#07070A',
        overflow: 'hidden',
        overscrollBehavior: 'none',
        color: '#F4F0E8',
        userSelect: 'none',
      }}
    >
      {/* 1. 슬림 옵시디언-블록 상단 커맨드 헤더 (모바일 가로 스와이프·안전 영역 지원) */}
      <header
        className="hide-scrollbar"
        style={{
          height: isCompactViewport ? '46px' : '56px',
          flexShrink: 0,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: isCompactViewport ? '6px' : '10px',
          padding: isCompactViewport
            ? '0 max(8px, env(safe-area-inset-right)) 0 max(8px, env(safe-area-inset-left))'
            : '0 14px',
          backgroundColor: '#1C1C24',
          borderBottom: '3px solid #09090D',
          boxShadow: 'inset 0 2px 0 #343444, 0 4px 12px rgba(0, 0, 0, 0.75)',
          overflowX: 'auto',
          overflowY: 'hidden',
          whiteSpace: 'nowrap',
          zIndex: 20,
        }}
      >
        {/* 좌측: 로비 복귀 & 현재 관문 타이틀 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: isCompactViewport ? '8px' : '14px' }}>
          <button
            type="button"
            className="btn-obsidian"
            onClick={() => setAppView('LOBBY')}
            style={{
              padding: isCompactViewport ? '5px 8px' : '6px 11px',
              fontSize: '0.76rem',
              color: '#B5AEA0',
            }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="m15 18-6-6 6-6" />
            </svg>
            로비
          </button>

          {!isCompactViewport && (
            <>
              <span style={{ width: '1px', height: '24px', backgroundColor: 'rgba(185, 154, 94, 0.2)' }} />

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <AppIcon size={28} variant="favicon" />
                <span
                  className="font-cinzel tabular-nums"
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    letterSpacing: '0.13em',
                    color: '#C8A86B',
                  }}
                >
                  {APP_NAME} · {APP_VERSION_LABEL}
                </span>
                <span
                  className="font-serif-kr"
                  style={{ fontSize: '0.98rem', fontWeight: 700, color: '#F5F1E8' }}
                >
                  {currentStage.stageTitle}
                </span>
              </div>
            </>
          )}
        </div>

        {/* 우측: 진행 게이지 & 미니멀 액션 독 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* 2인 협동 방번호 & 동료 상태 · 위치 핑 버튼 */}
          {coopRoomCode && (
            <div
              className="mc-slot"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                padding: '4px 10px',
                fontSize: '0.73rem',
                borderColor:
                  coopStatus === 'CONNECTED'
                    ? 'rgba(104, 211, 145, 0.72)'
                    : 'rgba(232, 197, 130, 0.55)',
              }}
              title="2인 협동 방번호 (친구에게 공유하면 중도 합류 가능 · [P] 위치 핑)"
            >
              <span style={{ color: coopStatus === 'CONNECTED' ? '#9AE6B4' : '#FAF089', fontWeight: 700 }}>
                🤝 방 {coopRoomCode}
              </span>
              {remotePartner && (
                <span style={{ color: '#90CDF4', fontWeight: 700 }}>
                  · {remotePartner.name}
                </span>
              )}
              {coopStatus === 'CONNECTED' && (
                <button
                  type="button"
                  className="btn-obsidian"
                  onClick={() => sendCoopPing()}
                  style={{
                    padding: '2px 7px',
                    fontSize: '0.68rem',
                    color: '#90CDF4',
                    borderColor: 'rgba(99, 179, 237, 0.5)',
                  }}
                >
                  📍 핑[P]
                </button>
              )}
            </div>
          )}

          {/* 제단 봉안 마인크래프트 XP바 스타일 10-블록 게이지 */}
          <div
            className="mc-slot"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '9px',
              padding: '5px 12px',
            }}
          >
            <span className="font-pixel" style={{ fontSize: '0.75rem', color: '#E8C582' }}>
              제단
            </span>
            <div
              style={{
                display: 'flex',
                gap: '2px',
                padding: '2px',
                backgroundColor: '#0A0A0E',
                border: '1.5px solid #050508',
              }}
            >
              {Array.from({ length: 10 }).map((_, idx) => {
                const filled = altarSlots[idx] !== null;
                return (
                  <span
                    key={idx}
                    style={{
                      width: '8px',
                      height: '10px',
                      backgroundColor: filled ? '#68D391' : '#222430',
                      boxShadow: filled ? 'inset 0 2px 0 #C6F6D5' : 'none',
                    }}
                  />
                );
              })}
            </div>
            <strong
              className="font-cinzel tabular-nums"
              style={{
                fontSize: '0.76rem',
                color: occupiedAltarCount === 10 ? '#68D391' : '#FAF089',
              }}
            >
              {occupiedAltarCount}/10
            </strong>
          </div>

          {/* 26번 비밀의 방 퍼즐 4조각 수집 게이지 */}
          <div
            className="mc-slot"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '5px 10px',
              fontSize: '0.75rem',
              borderColor: isSecretRoom26Unlocked
                ? 'rgba(104, 211, 145, 0.7)'
                : puzzlePieceCount >= 4
                ? 'rgba(246, 224, 94, 0.8)'
                : 'rgba(183, 148, 244, 0.55)',
            }}
            title="맵 4곳에 숨겨진 퍼즐 조각을 모두 모으면 남쪽 [26번방 · 비밀의 방]에 들어갈 수 있습니다."
          >
            <span style={{ color: '#D6BCFA', fontWeight: 700 }}>🧩 26번방</span>
            <strong
              className="font-cinzel tabular-nums"
              style={{
                color: isSecretRoom26Unlocked
                  ? '#68D391'
                  : puzzlePieceCount >= 4
                  ? '#FAF089'
                  : '#E9D8FD',
              }}
            >
              {isSecretRoom26Unlocked ? '개방!' : `${puzzlePieceCount}/4`}
            </strong>
          </div>

          {/* 광석 결정 & 곡괭이 단조 등급 표시 */}
          <div
            className="mc-slot"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '7px',
              padding: '5px 10px',
              fontSize: '0.75rem',
            }}
            title="채굴·벌목·봉화대 점화로 획득한 광석 결정 (G: 곡괭이 강화 / H: 등불 강화 / T: 공명 레이더)"
          >
            <span className="tabular-nums" style={{ color: '#76E4F7', fontWeight: 700 }}>
              💎 {oreShards}
            </span>
            <span style={{ color: '#5A554C' }}>|</span>
            <span style={{ color: pickaxeTier === 3 ? '#F6E05E' : pickaxeTier === 2 ? '#9AE6B4' : '#CBD5E0', fontWeight: 700 }}>
              ⛏️ Lv.{pickaxeTier}
            </span>
          </div>

          {/* 조합법 해금 인디케이터 (열람 전용 — 실제 조립은 제작대 직접 방문 필요) */}
          <button
            type="button"
            onClick={() => openModal('LIBRARY_BOOK')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '5px 11px',
              background: isRecipeDiscovered
                ? 'rgba(212, 155, 53, 0.16)'
                : '#14141C',
              border: `2px solid ${isRecipeDiscovered ? '#D49B35' : '#09090D'}`,
              boxShadow: 'inset 1px 1px 0 rgba(255, 255, 255, 0.08)',
              borderRadius: '2px',
              fontSize: '0.76rem',
              cursor: 'pointer',
            }}
            title={
              isRecipeDiscovered
                ? '조합법 해금 완료 — 클릭하여 도면 열람 (조립은 제작대를 직접 찾아가세요)'
                : '가구 수색 또는 도서관 방문으로 조합법 도면을 먼저 찾으세요'
            }
          >
            {isRecipeDiscovered ? (
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#E8C582" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="8" y1="13" x2="16" y2="13" />
                <line x1="8" y1="17" x2="13" y2="17" />
              </svg>
            ) : (
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#8A8478" strokeWidth="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            )}
            <span
              style={{
                color: isRecipeDiscovered ? '#E8C582' : '#8A8478',
                fontWeight: 600,
              }}
            >
              {isRecipeDiscovered ? '조합법 해금됨' : '조합법 미발견'}
            </span>
          </button>

          {/* 열쇠 확보 & 봉인 출구실 잠금 해제 인디케이터 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '5px 10px',
              background: isExitRoomUnlocked
                ? 'rgba(72, 187, 120, 0.2)'
                : hasKey
                ? 'rgba(236, 201, 75, 0.16)'
                : '#14141C',
              border: `2px solid ${
                isExitRoomUnlocked ? '#68D391' : hasKey ? '#ECC94B' : '#09090D'
              }`,
              boxShadow: 'inset 1px 1px 0 rgba(255, 255, 255, 0.08)',
              borderRadius: '2px',
              fontSize: '0.75rem',
            }}
            title={
              isExitRoomUnlocked
                ? '열쇠로 ⑫ 황실 봉인 출구실 방문이 열렸습니다! 내부 탈출 출구를 이용하세요.'
                : hasKey
                ? '열쇠 확보 완료 — [⑫ 황실 봉인 출구실] 문 앞에서 [V] 키로 잠금을 해제하세요.'
                : '심층 도서관 협소한 틈새에서 인양 도구로 열쇠를 건져 ⑫ 봉인 출구실을 여세요.'
            }
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke={isExitRoomUnlocked ? '#68D391' : hasKey ? '#FAF089' : '#8A8478'}
              strokeWidth="2"
            >
              <circle cx="7.5" cy="15.5" r="5.5" />
              <path d="m21 2-9.6 9.6" />
              <path d="m15.5 7.5 3 3L22 7l-3-3" />
            </svg>
            <span
              style={{
                color: isExitRoomUnlocked ? '#9AE6B4' : hasKey ? '#FAF089' : '#8A8478',
                fontWeight: 600,
              }}
            >
              {isExitRoomUnlocked
                ? '출구실 개방됨'
                : hasKey
                ? '열쇠 확보 · 출구실 잠김'
                : '열쇠 미확보 · 출구실 잠김'}
            </span>
          </div>

          <span style={{ width: '1px', height: '22px', backgroundColor: 'rgba(255,255,255,0.08)' }} />

          {/* 통일된 모노크롬·브라스 도구 독 (제작대·제단은 직접 방문해 근접했을 때만 활성화) */}
          <button
            type="button"
            className="btn-obsidian"
            onClick={() => setIsJoystickMode((prev) => !prev)}
            title="모바일 360° 가상 조이스틱 & 터치 액션 패드 켜기/끄기"
            style={{
              padding: '5px 10px',
              fontSize: '0.78rem',
              borderColor: isJoystickMode ? 'rgba(246, 224, 94, 0.65)' : undefined,
              backgroundColor: isJoystickMode ? 'rgba(84, 62, 18, 0.45)' : undefined,
              color: isJoystickMode ? '#FAF089' : '#B5AEA0',
            }}
          >
            <span>🕹️ {isJoystickMode ? '조이스틱 ON' : '조이스틱'}</span>
          </button>

          <button
            type="button"
            className="btn-obsidian"
            onClick={toggleCameraMode}
            title="1인칭 몰입 시점 ↔ 2.5D 조감 시점 전환 [F]"
            style={{
              padding: '5px 10px',
              fontSize: '0.78rem',
              borderColor: cameraMode === 'FIRST_PERSON' ? 'rgba(127, 216, 162, 0.5)' : undefined,
              color: cameraMode === 'FIRST_PERSON' ? '#9AE6B4' : '#E8C582',
            }}
          >
            <span>{cameraMode === 'FIRST_PERSON' ? '1인칭' : '2.5D'}</span>
            <kbd className="keycap">F</kbd>
          </button>

          {nearWorkbench && (
            <button
              type="button"
              className="btn-imperial"
              onClick={() => openModal('WORKBENCH')}
              style={{ padding: '5px 10px', fontSize: '0.78rem' }}
              title="제작대 근처에 도착했습니다 — 클릭하여 도구 조립하기"
            >
              <span>⚒️ 제작대</span>
              <kbd className="keycap">V</kbd>
            </button>
          )}

          {nearAltar && (
            <button
              type="button"
              className="btn-imperial"
              onClick={() => openModal('ALTAR')}
              style={{ padding: '5px 10px', fontSize: '0.78rem' }}
              title="유물 복원 제단 근처에 도착했습니다 — 클릭하여 유물 봉안하기"
            >
              <span>🏛️ 제단</span>
              <kbd className="keycap">V</kbd>
            </button>
          )}

          <button
            type="button"
            className="btn-obsidian"
            onClick={() => openModal('LIBRARY_BOOK')}
            style={{ padding: '5px 10px', fontSize: '0.78rem' }}
          >
            <span>비전서</span>
            <kbd className="keycap">B</kbd>
          </button>

          <button
            type="button"
            className="btn-obsidian"
            onClick={() => openModal('INVENTORY')}
            style={{ padding: '5px 10px', fontSize: '0.78rem' }}
          >
            <span>소지품</span>
            <kbd className="keycap">I</kbd>
          </button>

          <button
            type="button"
            className="btn-obsidian"
            onClick={() => openModal('WARDROBE')}
            title="캐릭터 머리·옷·바지·악세사리 꾸미기 의상실 열기 [K]"
            style={{ padding: '5px 10px', fontSize: '0.78rem', color: '#FAF089' }}
          >
            <span>👕 의상</span>
            <kbd className="keycap">K</kbd>
          </button>

          {/* 노래(BGM) 선택 & 실시간 곡 전환 컨트롤 */}
          <div style={{ position: 'relative' }}>
            <button
              type="button"
              className="btn-obsidian"
              onClick={() => setIsBgmMenuOpen((prev) => !prev)}
              title="배경음악(노래) 목록 열기 · [N] 키로 즉시 다음 곡 전환"
              style={{
                padding: '5px 10px',
                fontSize: '0.76rem',
                borderColor: isBgmMenuOpen ? '#C8A86B' : undefined,
                color: isMuted ? '#8A8478' : '#E8C582',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <span style={{ fontWeight: 700 }}>♪</span>
              <span style={{ maxWidth: '126px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {currentBgmMeta.title}
                {bgmTrackId === 'ERA_ZONE_DYNAMIC' && currentEraZoneNumber > 0
                  ? ` (제${currentEraZoneNumber}실)`
                  : ''}
              </span>
              <kbd className="keycap">N</kbd>
            </button>

            {isBgmMenuOpen && (
              <div
                className="vault-panel"
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 8px)',
                  right: 0,
                  width: '290px',
                  padding: '10px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  zIndex: 60,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '2px 4px 6px',
                    borderBottom: '1px solid rgba(185, 154, 94, 0.2)',
                  }}
                >
                  <span style={{ fontSize: '0.76rem', fontWeight: 700, color: '#E8C582' }}>
                    ♪ 수장고 배경음악 (노래 변경)
                  </span>
                  <button
                    type="button"
                    className="btn-obsidian"
                    onClick={() => cycleBgmTrack()}
                    style={{ padding: '2px 8px', fontSize: '0.7rem' }}
                  >
                    다음 곡 [N]
                  </button>
                </div>

                {BGM_TRACKS.map((track) => {
                  const active = track.id === bgmTrackId;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => {
                        setBgmTrack(track.id);
                        setIsBgmMenuOpen(false);
                      }}
                      style={{
                        textAlign: 'left',
                        padding: '8px 10px',
                        borderRadius: '6px',
                        border: active
                          ? '1px solid rgba(200, 168, 107, 0.7)'
                          : '1px solid rgba(255, 255, 255, 0.06)',
                        background: active ? 'rgba(200, 168, 107, 0.14)' : 'rgba(20, 20, 28, 0.8)',
                        color: '#F4F0E8',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '2px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong style={{ fontSize: '0.8rem', color: active ? '#F3DFA2' : '#E6E0D4' }}>
                          {active ? '▶ ' : ''}
                          {track.title}
                        </strong>
                        {active && (
                          <span style={{ fontSize: '0.66rem', color: '#7FD8A2', fontWeight: 700 }}>재생 중</span>
                        )}
                      </div>
                      <span style={{ fontSize: '0.7rem', color: '#969084' }}>{track.subtitle}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {typeof document !== 'undefined' && Boolean(document.documentElement.requestFullscreen) && (
            <button
              type="button"
              className="btn-obsidian"
              onClick={toggleFullscreen}
              title={isFullscreen ? '전체화면 종료' : '전체화면으로 넓게 보기 (모바일 추천)'}
              style={{
                padding: '6px 9px',
                fontSize: '0.76rem',
                color: isFullscreen ? '#9AE6B4' : '#C8A86B',
              }}
            >
              {isFullscreen ? '⤡' : '⛶'}
            </button>
          )}

          <button
            type="button"
            className="btn-obsidian"
            onClick={toggleMute}
            title={isMuted ? '사운드 켜기' : '사운드 음소거'}
            style={{
              padding: '6px 9px',
              color: isMuted ? '#D6655E' : '#C8A86B',
            }}
          >
            {isMuted ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M11 5 6 9H2v6h4l5 4V5Z" />
                <line x1="23" y1="9" x2="17" y2="15" />
                <line x1="17" y1="9" x2="23" y2="15" />
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M11 5 6 9H2v6h4l5 4V5Z" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
            )}
          </button>
        </div>
      </header>

      {/* 2. 풀블리드 2.5D/1인칭 미궁 게임 뷰포트 */}
      <main
        style={{
          flex: 1,
          position: 'relative',
          width: '100%',
          height: isCompactViewport ? 'calc(100dvh - 46px)' : 'calc(100dvh - 56px)',
          overflow: 'hidden',
        }}
      >
        <GameCanvas />

        {/* 인게임 화면 조작창 & 소지품 드래그 퀵바 (조이스틱 활성 시 D-Pad 창은 숨기고 핫바만 정돈) */}
        <OnScreenControlPanel
          hideFloatingPad={isJoystickMode}
          isCompactLayout={isCompactViewport}
        />

        {/* 모바일/터치 전용 360° 아날로그 조이스틱 & 우측 엄지 액션 패드 */}
        {isJoystickMode && (
          <MobileJoystickOverlay isCompactViewport={isCompactViewport} />
        )}

        {/* 좌측 상단(XYZ 위치 배지 아래) 블록 스태미나 게이지 & 모션·채굴·시점 단축키 HUD */}
        <StaminaHud />

        {/* 좌측 하단 핵심 조작 키캡 가이드 (모바일 조이스틱 활성 시 겹침 방지를 위해 숨김) */}
        {!isJoystickMode && (
        <div
          className="vault-panel"
          style={{
            position: 'absolute',
            bottom: '12px',
            left: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 11px',
            fontSize: '0.69rem',
            fontFamily: 'var(--font-pixel)',
            color: '#D4CFC3',
            pointerEvents: 'none',
            zIndex: 12,
            whiteSpace: 'nowrap',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
            <kbd className="keycap">WASD</kbd> 이동
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', color: '#F6E05E' }}>
            <kbd className="keycap">Shift</kbd> 질주
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
            <kbd className="keycap">Space</kbd> 점프
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', color: '#7FD8A2' }}>
            <kbd className="keycap">X</kbd> 숙이기
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', color: '#FBD38D' }}>
            <kbd className="keycap">2</kbd> 등불
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', color: '#90CDF4' }}>
            <kbd className="keycap">R</kbd> 채굴
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
            <kbd className="keycap">V</kbd> 조사
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', color: '#76E4F7' }}>
            <kbd className="keycap">G</kbd> 단조
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', color: '#FAF089' }}>
            <kbd className="keycap">T</kbd> 레이더
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', color: '#F6AD55' }}>
            <kbd className="keycap">K</kbd> 의상
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', color: '#9AE6B4' }}>
            <kbd className="keycap">F</kbd> 시점
          </span>
        </div>
        )}

        {/* 옷장 숨기 중 하단 중앙 탈출 배너 */}
        {hidingWardrobeId && activeModal === 'NONE' && (
          <div
            className="vault-panel"
            style={{
              position: 'absolute',
              bottom: '112px',
              left: '50%',
              transform: 'translateX(-50%)',
              padding: '10px 18px',
              borderColor: '#B794F4',
              background: 'rgba(18, 12, 30, 0.94)',
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              zIndex: 28,
            }}
          >
            <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#E9D8FD' }}>
              🚪 옷장 안에 숨어 있습니다 — 글리치 괴물이 당신을 감지하지 못합니다
            </span>
            <button
              type="button"
              className="btn-imperial"
              onClick={exitWardrobe}
              style={{ padding: '6px 12px', fontSize: '0.78rem' }}
            >
              옷장에서 나오기 [V / Space]
            </button>
          </div>
        )}

        {/* 상단 중앙 블록 토스트 알림 배너 */}
        {notificationMessage && (
          <div
            className="vault-panel"
            style={{
              position: 'absolute',
              top: '16px',
              left: '50%',
              transform: 'translateX(-50%)',
              maxWidth: '68vw',
              color: '#FFF3C4',
              padding: '9px 20px',
              fontSize: '0.84rem',
              fontFamily: 'var(--font-pixel)',
              letterSpacing: '0.01em',
              pointerEvents: 'none',
              zIndex: 25,
            }}
          >
            <span style={{ color: '#E5BE67', marginRight: '8px' }}>■</span>
            {notificationMessage}
          </div>
        )}
      </main>

      {/* 3. 모달 레이어 */}
      {activeModal === 'FURNITURE_INSPECT' && <FurnitureInspectModal />}
      {activeModal === 'QUIZ' && <QuizModal />}
      {activeModal === 'WORKBENCH' && <WorkbenchModal />}
      {activeModal === 'ALTAR' && <AltarModal />}
      {activeModal === 'NARROW_GAP' && <NarrowGapModal />}
      {activeModal === 'LIBRARY_BOOK' && <LibraryBookModal />}
      {activeModal === 'INVENTORY' && <InventoryModal />}
      {activeModal === 'WARDROBE' && <WardrobeModal />}
      {activeModal === 'RESET_ALERT' && <ResetAlertModal />}

      {/* 4. 지옥 · 멸망 난이도 글리치 괴물 사망 오버레이 */}
      {(activeModal === 'GAME_OVER' || isPlayerDead) && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background:
              'radial-gradient(circle at center, rgba(42, 6, 18, 0.9) 0%, rgba(5, 2, 10, 0.97) 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: '24px',
          }}
        >
          <div
            className="vault-panel"
            style={{
              maxWidth: '480px',
              width: '100%',
              padding: '32px 28px',
              borderColor: '#FF006E',
              boxShadow:
                '0 0 42px rgba(255, 0, 110, 0.42), -4px 0 0 rgba(0, 245, 255, 0.5), 4px 0 0 rgba(255, 0, 110, 0.5)',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            <div
              className="font-cinzel"
              style={{
                fontSize: '0.78rem',
                letterSpacing: '0.26em',
                color: '#00F5FF',
                fontWeight: 700,
              }}
            >
              ERR_0xDEAD · ENTITY CORRUPTION
            </div>
            <h2
              className="font-serif-kr"
              style={{
                fontSize: '1.85rem',
                fontWeight: 900,
                color: '#FF3B6B',
                textShadow: '-2px 0 #00F5FF, 2px 0 #FF006E',
                margin: 0,
              }}
            >
              글리치 괴물에게 포착되었습니다
            </h2>
            <p style={{ fontSize: '0.88rem', color: '#D4CFC3', lineHeight: 1.65, margin: 0 }}>
              {session.difficulty === 'APOCALYPSE'
                ? '멸망 모드의 초고속 글리치 괴물의 단 한 번의 공격에 수장고 기록이 소멸했습니다.'
                : '글리치 괴물에게 3회 피격되어 쓰러졌습니다.'}
              <br />
              <span style={{ color: '#FAF089' }}>
                💡 팁: 황실 등불(🏮) 근처로 도망치면 괴물이 빛을 피해 달아나며, 맵 곳곳의 옷장 9개(🚪)에 숨으면 완벽히 피할 수 있습니다!
              </span>
            </p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '8px' }}>
              <button
                type="button"
                className="btn-imperial"
                onClick={retryAfterDeath}
                style={{ padding: '11px 22px', fontSize: '0.9rem' }}
              >
                다시 도전하기
              </button>
              <button
                type="button"
                className="btn-obsidian"
                onClick={() => setAppView('LOBBY')}
                style={{ padding: '11px 20px', fontSize: '0.9rem' }}
              >
                로비에서 난이도 변경
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
