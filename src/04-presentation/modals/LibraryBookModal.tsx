// 도서관 고문서 비전서 열람 모달 (양장본 고서 테마, 2단계 제작 조합 공식 및 현재 스테이지 3대 재료 은닉 힌트)

import { useState } from 'react';
import { useGameStore } from '../../02-application/stores/useGameStore';
import { isPlayerNearWorkbench } from '../../02-application/use-cases/SpawnStageObjectsUseCase';
import {
  classifyCraftingItemRole,
  getRecipeScrollName,
} from '../../01-domain/entities/CraftingRecipe';
import { soundService } from '../audio/SoundService';

export function LibraryBookModal() {
  const currentStage = useGameStore((s) => s.currentStage);
  const activeRecipe = useGameStore((s) => s.activeRecipe);
  const session = useGameStore((s) => s.session);
  const playerPos = useGameStore((s) => s.playerPos);
  const roomLayout = useGameStore((s) => s.roomLayout);
  const closeModal = useGameStore((s) => s.closeModal);
  const openModal = useGameStore((s) => s.openModal);
  const setNotification = useGameStore((s) => s.setNotification);
  const isMuted = useGameStore((s) => s.isMuted);

  const [activeTab, setActiveTab] = useState<'RECIPE' | 'MATERIALS' | 'NARROW_GAP'>('RECIPE');

  if (!currentStage || !activeRecipe || !session) return null;

  const nearWorkbench = isPlayerNearWorkbench(playerPos, roomLayout);

  const recipeItemId = `RECIPE_${activeRecipe.stageId}`;
  const isRecipeDiscovered =
    Boolean(activeRecipe.isRecipeDiscovered) ||
    session.inventory.some(
      (i) =>
        i.itemId === recipeItemId ||
        (i.itemType === 'CRAFTING_RECIPE' && i.stageId === activeRecipe.stageId)
    );
  const scrollName = getRecipeScrollName(activeRecipe);

  // 재료 보유 여부 (전 스테이지 시대별 명칭 완벽 호환)
  const hasRod = session.inventory.some(
    (i) =>
      i.stageId === activeRecipe.stageId &&
      classifyCraftingItemRole(i, activeRecipe) === 'ROD'
  );
  const hasCord = session.inventory.some(
    (i) =>
      i.stageId === activeRecipe.stageId &&
      classifyCraftingItemRole(i, activeRecipe) === 'CORD'
  );
  const hasMagnet = session.inventory.some(
    (i) =>
      i.stageId === activeRecipe.stageId &&
      classifyCraftingItemRole(i, activeRecipe) === 'MAGNET'
  );

  const intermediateToolId = `INTERMEDIATE_TOOL_${activeRecipe.stageId}`;
  const finalItemId = `CRAFTED_TOOL_${activeRecipe.stageId}`;
  const keyItemId = `KEY_${activeRecipe.stageId}`;

  const hasTool = session.inventory.some(
    (i) => i.itemId === intermediateToolId || i.itemType === 'INTERMEDIATE_TOOL'
  );
  const hasFinalItem = session.inventory.some(
    (i) => i.itemId === finalItemId || i.itemType === 'FINAL_ITEM'
  );
  const hasKey = session.inventory.some((i) => i.itemId === keyItemId);

  const handleTabChange = (tab: 'RECIPE' | 'MATERIALS' | 'NARROW_GAP') => {
    setActiveTab(tab);
    if (!isMuted) soundService.playBookPageTurn();
  };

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
        zIndex: 50,
        padding: '20px',
        boxSizing: 'border-box',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      {/* 고서 본체 (마인크래프트 독서대 고서 블록 프레임) */}
      <div
        style={{
          width: '100%',
          maxWidth: '860px',
          maxHeight: '90dvh',
          backgroundColor: '#1E1712',
          border: '4px solid #0E0906',
          borderRadius: '2px',
          boxShadow:
            'inset 3px 3px 0 #825E34, inset -3px -3px 0 #3D2B16, 0 16px 0 rgba(0, 0, 0, 0.72), 0 25px 60px rgba(0, 0, 0, 0.95)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        {/* 책 상단 헤더 & 북마크 탭 */}
        <div
          style={{
            padding: '16px 24px',
            backgroundColor: '#140E0A',
            borderBottom: '2px solid #5A4022',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '1.6rem' }}>📜</span>
            <div>
              <div
                style={{
                  fontSize: '0.75rem',
                  color: '#D4AF37',
                  fontWeight: 700,
                  letterSpacing: '1px',
                }}
              >
                도서관 장서 번호 #HIST-{currentStage.stageNumber.toString().padStart(2, '0')} · {currentStage.stageTitle}
              </div>
              <h2
                style={{
                  margin: 0,
                  fontSize: '1.25rem',
                  color: '#F4ECE1',
                  fontWeight: 800,
                  letterSpacing: '-0.3px',
                }}
              >
                황실 공작 비록: <span style={{ color: '#E8C582' }}>도구 조합과 열쇠 인양술</span>
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={closeModal}
            style={{
              background: 'none',
              border: '1px solid #5A4022',
              borderRadius: '6px',
              color: '#A89F91',
              padding: '6px 12px',
              fontSize: '0.9rem',
              cursor: 'pointer',
              fontWeight: 600,
            }}
          >
            닫기 [ESC]
          </button>
        </div>

        {/* 3대 챕터 탭 바 (책갈피 리본 느낌) */}
        <div
          style={{
            display: 'flex',
            gap: '8px',
            padding: '10px 24px 0 24px',
            backgroundColor: '#19120C',
            borderBottom: '1px solid #3E2B18',
          }}
        >
          <button
            type="button"
            onClick={() => handleTabChange('RECIPE')}
            style={{
              padding: '10px 18px',
              backgroundColor: activeTab === 'RECIPE' ? '#2A1F16' : 'transparent',
              borderTop: activeTab === 'RECIPE' ? '2px solid #D4AF37' : '2px solid transparent',
              borderLeft: activeTab === 'RECIPE' ? '1px solid #5A4022' : 'none',
              borderRight: activeTab === 'RECIPE' ? '1px solid #5A4022' : 'none',
              borderBottom: 'none',
              borderTopLeftRadius: '8px',
              borderTopRightRadius: '8px',
              color: activeTab === 'RECIPE' ? '#E8C582' : '#8A7B6A',
              fontWeight: activeTab === 'RECIPE' ? 700 : 500,
              fontSize: '0.88rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <span>⚙️</span> 제1장: 2단계 조합 공식
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('MATERIALS')}
            style={{
              padding: '10px 18px',
              backgroundColor: activeTab === 'MATERIALS' ? '#2A1F16' : 'transparent',
              borderTop: activeTab === 'MATERIALS' ? '2px solid #D4AF37' : '2px solid transparent',
              borderLeft: activeTab === 'MATERIALS' ? '1px solid #5A4022' : 'none',
              borderRight: activeTab === 'MATERIALS' ? '1px solid #5A4022' : 'none',
              borderBottom: 'none',
              borderTopLeftRadius: '8px',
              borderTopRightRadius: '8px',
              color: activeTab === 'MATERIALS' ? '#E8C582' : '#8A7B6A',
              fontWeight: activeTab === 'MATERIALS' ? 700 : 500,
              fontSize: '0.88rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <span>🔍</span> 제2장: 필수 재료 은닉 단서
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('NARROW_GAP')}
            style={{
              padding: '10px 18px',
              backgroundColor: activeTab === 'NARROW_GAP' ? '#2A1F16' : 'transparent',
              borderTop: activeTab === 'NARROW_GAP' ? '2px solid #D4AF37' : '2px solid transparent',
              borderLeft: activeTab === 'NARROW_GAP' ? '1px solid #5A4022' : 'none',
              borderRight: activeTab === 'NARROW_GAP' ? '1px solid #5A4022' : 'none',
              borderBottom: 'none',
              borderTopLeftRadius: '8px',
              borderTopRightRadius: '8px',
              color: activeTab === 'NARROW_GAP' ? '#E8C582' : '#8A7B6A',
              fontWeight: activeTab === 'NARROW_GAP' ? 700 : 500,
              fontSize: '0.88rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <span>🗝️</span> 제3장: 틈새와 열쇠 인양술
          </button>
        </div>

        {/* 책 내지 본문 (양피지 페이퍼 느낌) */}
        <div
          style={{
            flex: 1,
            padding: '24px',
            overflowY: 'auto',
            backgroundColor: '#2A1F16',
            color: '#F4ECE1',
            lineHeight: 1.65,
          }}
        >
          {/* TAB 1: 2단계 제작 공식 */}
          {activeTab === 'RECIPE' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {!isRecipeDiscovered ? (
                <div
                  style={{
                    padding: '24px 22px',
                    backgroundColor: '#1E150F',
                    border: '1.5px solid #D49B35',
                    borderRadius: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '14px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '1.8rem' }}>🔒</span>
                    <div>
                      <div style={{ fontSize: '0.78rem', color: '#D49B35', fontWeight: 700 }}>
                        조합법 미발견 상태 · 제작 도면 잠김
                      </div>
                      <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#F4ECE1' }}>
                        먼저 학교 안을 수색해 [{scrollName}]을(를) 찾아야 합니다!
                      </div>
                    </div>
                  </div>

                  <p style={{ margin: 0, fontSize: '0.92rem', color: '#D6C8B8', lineHeight: 1.7 }}>
                    물건을 제작하려면 재료뿐만 아니라 <strong>조합법 도면</strong>을 먼저 찾아야 합니다.
                    조합법 페이지가 찢겨 나가 있어 현재는 정확한 좌·우 드래그 배치 순서를 알 수 없습니다.
                  </p>

                  <div
                    style={{
                      padding: '12px 16px',
                      backgroundColor: '#140E0A',
                      border: '1px solid #5A4022',
                      borderRadius: '8px',
                      fontSize: '0.86rem',
                      color: '#E8C582',
                      lineHeight: 1.65,
                    }}
                  >
                    🧭 <strong>조합법 도면 찾는 방법 (2가지 경로):</strong>
                    <br />
                    1. 각 교실과 복도의 <strong>책상·사물함·실험대·보관함·금고</strong>를 <strong>[V] 키</strong> 또는 클릭으로 수색해 은닉된 <strong>📜 [{scrollName}]</strong>을 습득하세요.
                    <br />
                    2. 또는 남서쪽 <strong>학교 도서관(ROOM 06)</strong>에 직접 들어가 <strong>도서관 역사 비전서 책꽂이</strong>를 조사하면 즉시 조합법이 해금됩니다!
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button
                      type="button"
                      onClick={() => handleTabChange('MATERIALS')}
                      style={{
                        minHeight: '44px',
                        padding: '10px 16px',
                        backgroundColor: '#2C1D13',
                        border: '1px solid #825E34',
                        borderRadius: '8px',
                        color: '#E8C582',
                        fontWeight: 700,
                        fontSize: '0.88rem',
                        cursor: 'pointer',
                      }}
                    >
                      🔍 재료 은닉 단서 먼저 보기
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (nearWorkbench) {
                          openModal('WORKBENCH');
                        } else {
                          closeModal();
                          setNotification('⚒️ 제작대는 원격으로 열 수 없습니다. 미궁에서 직접 제작대를 찾아 가까이 다가가 조사[V]하세요!');
                        }
                      }}
                      style={{
                        minHeight: '44px',
                        padding: '10px 18px',
                        backgroundColor: nearWorkbench ? '#B99A5E' : '#2C1D13',
                        border: nearWorkbench ? 'none' : '1px solid #825E34',
                        borderRadius: '8px',
                        color: nearWorkbench ? '#120D08' : '#E8C582',
                        fontWeight: 800,
                        fontSize: '0.88rem',
                        cursor: 'pointer',
                      }}
                    >
                      {nearWorkbench ? '🛠️ 공작대 조립창 열기 [V]' : '🧭 탐색 복귀 (제작대 직접 방문 필요)'}
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div
                    style={{
                      padding: '14px 18px',
                      backgroundColor: '#1E150F',
                      border: '1px solid #5A4022',
                      borderRadius: '10px',
                    }}
                  >
                    <div style={{ color: '#D4AF37', fontWeight: 700, marginBottom: '6px' }}>
                      📜 [{scrollName}] 해금됨 — 드래그 조립 수칙
                    </div>
                    <p style={{ margin: 0, fontSize: '0.92rem', color: '#D6C8B8' }}>
                      "아래 조합법 순서대로 미궁 내 <strong>장인 도구 제작대</strong>를 직접 찾아가 가까이에서 <strong>[V] 키</strong>로 작업판을 열고 재료를 마우스/터치로 드래그해{' '}
                      <strong>① 좌측 자리</strong>와 <strong>② 우측 자리</strong>에 놓으면 하단 결속 조작창이 작동한다!"
                    </p>
                  </div>

                  {/* 1단계 공식 카드 */}
                  <div
                    style={{
                      backgroundColor: '#1E150F',
                      border: hasTool ? '1.5px solid #4E9F6E' : '1px solid #4A3520',
                      borderRadius: '10px',
                      padding: '16px 20px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <span
                        style={{
                          fontSize: '0.8rem',
                          padding: '3px 10px',
                          backgroundColor: '#382515',
                          border: '1px solid #D4AF37',
                          borderRadius: '12px',
                          color: '#E8C582',
                          fontWeight: 700,
                        }}
                      >
                        1단계 조합법 (드래그 배치 위치)
                      </span>
                      <span style={{ fontSize: '0.85rem', color: hasTool ? '#7FD8A2' : '#A89F91', fontWeight: 600 }}>
                        {hasTool ? '✓ 1차 도구 제작 완료' : '○ 제작 대기 중'}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', margin: '12px 0' }}>
                      <div style={{ padding: '8px 14px', backgroundColor: '#2C1D13', border: '1px solid #B99A5E', borderRadius: '8px', textAlign: 'center' }}>
                        <div style={{ fontSize: '0.7rem', color: '#D49B35', fontWeight: 700 }}>① 좌측 자리 드래그</div>
                        <div style={{ fontSize: '1.4rem' }}>🪵</div>
                        <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#E8C582' }}>{activeRecipe.materials.rod.name}</div>
                        <div style={{ fontSize: '0.74rem', color: '#A89F91' }}>또는 대체 목재 가지/장작</div>
                      </div>
                      <span style={{ fontSize: '1.2rem', color: '#D4AF37', fontWeight: 700 }}>+</span>
                      <div style={{ padding: '8px 14px', backgroundColor: '#2C1D13', border: '1px solid #4E9F6E', borderRadius: '8px', textAlign: 'center' }}>
                        <div style={{ fontSize: '0.7rem', color: '#7FD8A2', fontWeight: 700 }}>② 우측 자리 드래그</div>
                        <div style={{ fontSize: '1.4rem' }}>🪢</div>
                        <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#7FD8A2' }}>결속 끈 / 줄</div>
                        <div style={{ fontSize: '0.74rem', color: '#A89F91' }}>{activeRecipe.materials.cord.name}</div>
                      </div>
                      <span style={{ fontSize: '1.2rem', color: '#D4AF37', fontWeight: 700 }}>➔</span>
                      <div style={{ padding: '8px 14px', backgroundColor: '#1A291E', border: '1px solid #4E9F6E', borderRadius: '8px', textAlign: 'center', flex: 1 }}>
                        <div style={{ fontSize: '1.4rem' }}>🛠️</div>
                        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#A3E6BA' }}>
                          {activeRecipe.intermediateToolName || '1차 결합 도구'}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#C8E6C9' }}>손잡이 연장 봉 완성</div>
                      </div>
                    </div>
                  </div>

                  {/* 2단계 공식 카드 */}
                  <div
                    style={{
                      backgroundColor: '#1E150F',
                      border: hasFinalItem ? '1.5px solid #D4AF37' : '1px solid #4A3520',
                      borderRadius: '10px',
                      padding: '16px 20px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <span
                        style={{
                          fontSize: '0.8rem',
                          padding: '3px 10px',
                          backgroundColor: '#382515',
                          border: '1px solid #D4AF37',
                          borderRadius: '12px',
                          color: '#E8C582',
                          fontWeight: 700,
                        }}
                      >
                        2단계 조합법 (최종 인양기 완성)
                      </span>
                      <span style={{ fontSize: '0.85rem', color: hasFinalItem ? '#D4AF37' : '#A89F91', fontWeight: 600 }}>
                        {hasFinalItem ? '✓ 최종 도구 완성됨' : '○ 1차 도구 필요'}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', margin: '12px 0' }}>
                      <div style={{ padding: '8px 14px', backgroundColor: '#2C1D13', border: '1px solid #4E9F6E', borderRadius: '8px', textAlign: 'center' }}>
                        <div style={{ fontSize: '0.7rem', color: '#7FD8A2', fontWeight: 700 }}>① 좌측 자리 드래그</div>
                        <div style={{ fontSize: '1.4rem' }}>🛠️</div>
                        <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#A3E6BA' }}>1차 결합 도구</div>
                        <div style={{ fontSize: '0.74rem', color: '#A89F91' }}>1단계 결과물</div>
                      </div>
                      <span style={{ fontSize: '1.2rem', color: '#D4AF37', fontWeight: 700 }}>+</span>
                      <div style={{ padding: '8px 14px', backgroundColor: '#2C1D13', border: '1px solid #D49B35', borderRadius: '8px', textAlign: 'center' }}>
                        <div style={{ fontSize: '0.7rem', color: '#E8C582', fontWeight: 700 }}>② 우측 자리 드래그</div>
                        <div style={{ fontSize: '1.4rem' }}>🧲</div>
                        <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#E8C582' }}>자성 코어 / 원석</div>
                        <div style={{ fontSize: '0.74rem', color: '#A89F91' }}>{activeRecipe.materials.magnet.name}</div>
                      </div>
                      <span style={{ fontSize: '1.2rem', color: '#D4AF37', fontWeight: 700 }}>➔</span>
                      <div style={{ padding: '8px 14px', backgroundColor: '#362B17', border: '1.5px solid #D4AF37', borderRadius: '8px', textAlign: 'center', flex: 1 }}>
                        <div style={{ fontSize: '1.4rem' }}>✨🧲</div>
                        <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#FFF2C6' }}>
                          {activeRecipe.craftedToolName}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#E8C582' }}>협소한 틈새 드래그 인양 가능!</div>
                      </div>
                    </div>
                  </div>

                  {/* 하단 공작실 이동 안내 버튼 */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '6px' }}>
                    <button
                      type="button"
                      onClick={() => {
                        if (nearWorkbench) {
                          openModal('WORKBENCH');
                        } else {
                          closeModal();
                          setNotification('⚒️ 제작대는 미궁을 탐색해 직접 찾아간 뒤 가까이에서 [V] 키로 사용할 수 있습니다.');
                        }
                      }}
                      style={{
                        minHeight: '44px',
                        padding: '10px 20px',
                        backgroundColor: nearWorkbench ? '#D49B35' : '#2C1D13',
                        border: nearWorkbench ? 'none' : '1px solid #825E34',
                        borderRadius: '8px',
                        color: nearWorkbench ? '#120D08' : '#E8C582',
                        fontWeight: 700,
                        fontSize: '0.92rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        boxShadow: nearWorkbench ? '0 4px 14px rgba(212, 155, 53, 0.4)' : 'none',
                      }}
                    >
                      <span>{nearWorkbench ? '🛠️' : '🧭'}</span>{' '}
                      {nearWorkbench
                        ? '공작대 조립 조작창 열기 (드래그 제작) [V]'
                        : '탐색으로 돌아가 제작대 직접 찾아가기'}
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB 2: 필수 재료 은닉 단서 */}
          {activeTab === 'MATERIALS' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div
                style={{
                  padding: '12px 18px',
                  backgroundColor: '#1E150F',
                  border: '1px solid #5A4022',
                  borderRadius: '10px',
                  fontSize: '0.9rem',
                  color: '#D6C8B8',
                }}
              >
                💡 <strong>수색 안내:</strong> 유물과 조합 재료 대부분은 교실과 복도 곳곳에 배치된 <strong>책상 서랍, 사물함, 실험대, 보관함, 금고, 침상 등 사물 내부</strong>에 숨겨져 있습니다! 사물 가까이 다가가 <strong>[V] / [Space]</strong> 키를 누르거나 <strong>마우스로 클릭</strong>해 내부를 수색하세요. (일부 단서는 교실 구석 바닥에 은닉되어 있습니다.)
              </div>

              {/* 재료 1: 나무 */}
              <div
                style={{
                  backgroundColor: '#1E150F',
                  border: hasRod ? '1.5px solid #52B788' : '1px solid #5A4022',
                  borderRadius: '10px',
                  padding: '16px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '1.5rem' }}>🪵</span>
                    <div>
                      <div style={{ fontWeight: 700, color: '#E8C582', fontSize: '1rem' }}>
                        {activeRecipe.materials.rod.name}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: '#A89F91' }}>
                        카테고리: 목재 / 손잡이 축
                      </div>
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: '0.8rem',
                      padding: '4px 10px',
                      borderRadius: '12px',
                      backgroundColor: hasRod ? 'rgba(82, 183, 136, 0.2)' : 'rgba(168, 66, 66, 0.2)',
                      color: hasRod ? '#7FD8A2' : '#F56565',
                      border: `1px solid ${hasRod ? '#52B788' : '#E53E3E'}`,
                      fontWeight: 700,
                    }}
                  >
                    {hasRod ? '✓ 소지품에 있음' : '✗ 미수집'}
                  </span>
                </div>
                <div style={{ fontSize: '0.88rem', color: '#D6C8B8', backgroundColor: '#140E0A', padding: '10px 14px', borderRadius: '6px' }}>
                  📜 <strong>은닉 비기:</strong> {activeRecipe.materials.rod.crypticHint}
                  <div style={{ fontSize: '0.8rem', color: '#B99A5E', marginTop: '4px' }}>
                    * 팁: 미궁 학당 복도나 ⑤ 목공·실습실, ① 고대교실 구석의 자연 참나무 가지, 자작나무 장작, 느티나무 토막도 완벽한 대체 재료가 됩니다.
                  </div>
                </div>
              </div>

              {/* 재료 2: 끈 */}
              <div
                style={{
                  backgroundColor: '#1E150F',
                  border: hasCord ? '1.5px solid #52B788' : '1px solid #5A4022',
                  borderRadius: '10px',
                  padding: '16px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '1.5rem' }}>🪢</span>
                    <div>
                      <div style={{ fontWeight: 700, color: '#7FD8A2', fontSize: '1rem' }}>
                        {activeRecipe.materials.cord.name}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: '#A89F91' }}>
                        카테고리: 줄 / 결속 재료
                      </div>
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: '0.8rem',
                      padding: '4px 10px',
                      borderRadius: '12px',
                      backgroundColor: hasCord ? 'rgba(82, 183, 136, 0.2)' : 'rgba(168, 66, 66, 0.2)',
                      color: hasCord ? '#7FD8A2' : '#F56565',
                      border: `1px solid ${hasCord ? '#52B788' : '#E53E3E'}`,
                      fontWeight: 700,
                    }}
                  >
                    {hasCord ? '✓ 소지품에 있음' : '✗ 미수집'}
                  </span>
                </div>
                <div style={{ fontSize: '0.88rem', color: '#D6C8B8', backgroundColor: '#140E0A', padding: '10px 14px', borderRadius: '6px' }}>
                  📜 <strong>은닉 비기:</strong> {activeRecipe.materials.cord.crypticHint}
                </div>
              </div>

              {/* 재료 3: 자석 */}
              <div
                style={{
                  backgroundColor: '#1E150F',
                  border: hasMagnet ? '1.5px solid #52B788' : '1px solid #5A4022',
                  borderRadius: '10px',
                  padding: '16px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '1.5rem' }}>🧲</span>
                    <div>
                      <div style={{ fontWeight: 700, color: '#63B3ED', fontSize: '1rem' }}>
                        {activeRecipe.materials.magnet.name}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: '#A89F91' }}>
                        카테고리: 자석 원석 / 인양 코어
                      </div>
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: '0.8rem',
                      padding: '4px 10px',
                      borderRadius: '12px',
                      backgroundColor: hasMagnet ? 'rgba(82, 183, 136, 0.2)' : 'rgba(168, 66, 66, 0.2)',
                      color: hasMagnet ? '#7FD8A2' : '#F56565',
                      border: `1px solid ${hasMagnet ? '#52B788' : '#E53E3E'}`,
                      fontWeight: 700,
                    }}
                  >
                    {hasMagnet ? '✓ 소지품에 있음' : '✗ 미수집'}
                  </span>
                </div>
                <div style={{ fontSize: '0.88rem', color: '#D6C8B8', backgroundColor: '#140E0A', padding: '10px 14px', borderRadius: '6px' }}>
                  📜 <strong>은닉 비기:</strong> {activeRecipe.materials.magnet.crypticHint}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: 틈새와 열쇠 인양술 */}
          {activeTab === 'NARROW_GAP' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div
                style={{
                  padding: '16px 20px',
                  backgroundColor: '#1E150F',
                  border: '1.5px solid #C8524B',
                  borderRadius: '10px',
                }}
              >
                <div style={{ color: '#ECA39D', fontWeight: 700, fontSize: '1.05rem', marginBottom: '8px' }}>
                  🗝️ 도서관 깊은 서가 뒤의 협소한 틈새
                </div>
                <p style={{ margin: 0, fontSize: '0.92rem', color: '#D6C8B8', lineHeight: 1.7 }}>
                  "출구실의 문을 여는 열쇠는 <strong>⑧ 황실 심층 도서관(41m×46m) 남동쪽 고서 서가 뒤편 협소한 석벽 틈새</strong>(X: 185.0m, Y: 97.5m)에 빠져 있다. 
                  손으로는 절대 닿지 않으며, 반드시 인양 도구를 제작한 후 다가가 <strong>[V] 키</strong>로 열쇠 인양 조작창을 열고 도구를 아래로 드래그해 건져 올려야 한다."
                </p>
              </div>

              {/* 진행 현황 요약 */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '12px',
                }}
              >
                <div style={{ backgroundColor: '#1E150F', border: '1px solid #4A3520', borderRadius: '8px', padding: '14px', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.8rem', color: '#A89F91', marginBottom: '4px' }}>1. 3대 재료 수집</div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: hasRod && hasCord && hasMagnet ? '#7FD8A2' : '#E8C582' }}>
                    {Number(hasRod) + Number(hasCord) + Number(hasMagnet)} / 3 완료
                  </div>
                </div>

                <div style={{ backgroundColor: '#1E150F', border: '1px solid #4A3520', borderRadius: '8px', padding: '14px', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.8rem', color: '#A89F91', marginBottom: '4px' }}>2. 인양 도구 완성</div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: hasFinalItem ? '#7FD8A2' : '#A89F91' }}>
                    {hasFinalItem ? '완성됨 ✓' : '미완성'}
                  </div>
                </div>

                <div style={{ backgroundColor: '#1E150F', border: '1px solid #4A3520', borderRadius: '8px', padding: '14px', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.8rem', color: '#A89F91', marginBottom: '4px' }}>3. 시대의 탈출 열쇠</div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: hasKey ? '#ECC94B' : '#E53E3E' }}>
                    {hasKey ? '획득 완료 🗝️' : '틈새에 있음'}
                  </div>
                </div>
              </div>

              <div
                style={{
                  padding: '14px 18px',
                  backgroundColor: '#1E150F',
                  border: '1px solid #5A4022',
                  borderRadius: '10px',
                  fontSize: '0.88rem',
                  color: '#D6C8B8',
                }}
              >
                🚪 <strong>최종 탈출 공식:</strong><br />
                1. 서로 다른 크기로 설계된 각 시대관을 수색해 역사 유물·인물·국보를 감정하고, 중앙 북측 <strong>③ 통합 대제단홀(46m×47m)</strong> 10슬롯에 올바르게 봉안하라.<br />
                2. 심층 도서관 틈새에서 건져낸 <strong>열쇠</strong>로 남쪽 <strong>⑫ 황실 봉인 출구실(24m×22m) 잠금문</strong>을 열고, 방 내부의 탈출 출구로 탈출하라!
              </div>
            </div>
          )}
        </div>

        {/* 책 하단 푸터 */}
        <div
          style={{
            padding: '12px 24px',
            backgroundColor: '#140E0A',
            borderTop: '1px solid #3E2B18',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '0.82rem',
            color: '#8A7B6A',
          }}
        >
          <span>📖 학교 도서관 역사 아카이브 소장 도서</span>
          <span>단축키 [ESC] 또는 닫기 버튼으로 책 덮기</span>
        </div>
      </div>
    </div>
  );
}
