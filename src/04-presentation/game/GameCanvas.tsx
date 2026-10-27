// 2D 방탈출 룸 캔버스 렌더러 (Obsidian Gold 테마, 랜턴 조명 효과, 5m 이격 인터랙션)

import { useEffect, useRef } from 'react';
import { useGameStore } from '../../02-application/stores/useGameStore';
import { soundService } from '../audio/SoundService';

export function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const roomLayout = useGameStore((s) => s.roomLayout);
  const playerPos = useGameStore((s) => s.playerPos);
  const playerFacing = useGameStore((s) => s.playerFacing);
  const nearbyInteractive = useGameStore((s) => s.nearbyInteractive);
  const currentStage = useGameStore((s) => s.currentStage);
  const session = useGameStore((s) => s.session);
  const altarSlots = useGameStore((s) => s.altarSlots);
  const isMuted = useGameStore((s) => s.isMuted);

  const movePlayer = useGameStore((s) => s.movePlayer);
  const interact = useGameStore((s) => s.interact);
  const openModal = useGameStore((s) => s.openModal);

  // 키보드 이동 및 상호작용 리스너
  useEffect(() => {
    const keysDown = new Set<string>();
    let lastStepTime = 0;

    const handleKeyDown = (e: KeyboardEvent) => {
      // 모달 활성화 중이면 캔버스 단축키 무시
      if (useGameStore.getState().activeModal !== 'NONE') return;

      keysDown.add(e.code);

      if (e.code === 'Space') {
        e.preventDefault();
        interact();
      } else if (e.code === 'KeyC') {
        openModal('WORKBENCH');
      } else if (e.code === 'KeyE') {
        openModal('ALTAR');
      } else if (e.code === 'KeyI') {
        openModal('INVENTORY');
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysDown.delete(e.code);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    // 이동 게임 루프
    const interval = setInterval(() => {
      if (useGameStore.getState().activeModal !== 'NONE') return;

      let dx = 0;
      let dy = 0;

      if (keysDown.has('KeyW') || keysDown.has('ArrowUp')) dy -= 1;
      if (keysDown.has('KeyS') || keysDown.has('ArrowDown')) dy += 1;
      if (keysDown.has('KeyA') || keysDown.has('ArrowLeft')) dx -= 1;
      if (keysDown.has('KeyD') || keysDown.has('ArrowRight')) dx += 1;

      if (dx !== 0 || dy !== 0) {
        // 대각선 정규화
        if (dx !== 0 && dy !== 0) {
          dx *= 0.7071;
          dy *= 0.7071;
        }
        movePlayer(dx, dy);

        const now = Date.now();
        if (now - lastStepTime > 320) {
          lastStepTime = now;
          if (!isMuted) soundService.playFootstep();
        }
      }
    }, 1000 / 60);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      clearInterval(interval);
    };
  }, [movePlayer, interact, openModal, isMuted]);

  // 캔버스 드로잉 루프
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !roomLayout || !currentStage) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;

      // 미터 -> 픽셀 스케일 계산
      const scaleX = width / roomLayout.mapWidthMeters;
      const scaleY = height / roomLayout.mapHeightMeters;

      // 1. 배경 어둠 캔버스
      ctx.fillStyle = '#0D0D0F';
      ctx.fillRect(0, 0, width, height);

      // 2. 바닥 타일 격자 (체크무늬 석조 바닥 + 골드 테두리)
      const tileSize = 2.0; // 2미터 단위 타일
      const tilesX = Math.ceil(roomLayout.mapWidthMeters / tileSize);
      const tilesY = Math.ceil(roomLayout.mapHeightMeters / tileSize);

      for (let tx = 0; tx < tilesX; tx++) {
        for (let ty = 0; ty < tilesY; ty++) {
          const px = tx * tileSize * scaleX;
          const py = ty * tileSize * scaleY;
          const pw = tileSize * scaleX;
          const ph = tileSize * scaleY;

          ctx.fillStyle = (tx + ty) % 2 === 0 ? '#141418' : '#191920';
          ctx.fillRect(px, py, pw, ph);

          ctx.strokeStyle = 'rgba(185, 154, 94, 0.08)';
          ctx.lineWidth = 1;
          ctx.strokeRect(px, py, pw, ph);
        }
      }

      // 3. 벽면 테두리 렌더링
      ctx.strokeStyle = 'rgba(185, 154, 94, 0.45)';
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, width - 6, height - 6);

      // 4. 주요 구조물 렌더링
      // [북쪽 벽면: 10슬롯 시대 복원 제단]
      const altarPx = roomLayout.altarPos.x * scaleX;
      const altarPy = roomLayout.altarPos.y * scaleY;
      ctx.save();
      ctx.fillStyle = '#22222B';
      ctx.strokeStyle = '#B99A5E';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(altarPx - 140, altarPy - 35, 280, 70, 8);
      ctx.fill();
      ctx.stroke();

      // 제단 10칸 봉안 램프 표시
      const occupiedCount = altarSlots.filter((s) => s !== null).length;
      ctx.font = 'bold 12px sans-serif';
      ctx.fillStyle = '#F4F0E8';
      ctx.textAlign = 'center';
      ctx.fillText(`[10슬롯 시대 복원 제단] 봉안 ${occupiedCount} / 10`, altarPx, altarPy - 8);

      // 10개 미니 슬롯 램프
      const startSlotX = altarPx - 105;
      for (let i = 0; i < 10; i++) {
        const sx = startSlotX + i * 23;
        const sy = altarPy + 8;
        const isOccupied = altarSlots[i] !== null;
        ctx.fillStyle = isOccupied ? '#4E9F6E' : '#33333F';
        ctx.strokeStyle = isOccupied ? '#7FD8A2' : '#555566';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(sx, sy, 18, 18, 4);
        ctx.fill();
        ctx.stroke();

        ctx.font = '10px sans-serif';
        ctx.fillStyle = isOccupied ? '#FFFFFF' : '#888899';
        ctx.fillText(`${i + 1}`, sx + 9, sy + 13);
      }
      ctx.restore();

      // [서쪽: 도구 제작대 (Workbench)]
      const wbPx = roomLayout.workbenchPos.x * scaleX;
      const wbPy = roomLayout.workbenchPos.y * scaleY;
      ctx.save();
      ctx.fillStyle = '#202028';
      ctx.strokeStyle = '#D49B35';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(wbPx - 45, wbPy - 35, 90, 70, 8);
      ctx.fill();
      ctx.stroke();
      ctx.font = 'bold 12px sans-serif';
      ctx.fillStyle = '#E8C582';
      ctx.textAlign = 'center';
      ctx.fillText('⚙️ 도구 제작대', wbPx, wbPy + 4);
      ctx.font = '10px sans-serif';
      ctx.fillStyle = '#A39E93';
      ctx.fillText('[C키 조합]', wbPx, wbPy + 20);
      ctx.restore();

      // [동쪽: 협소한 틈새 (열쇠 보관소)]
      const ngPx = roomLayout.narrowGapPos.x * scaleX;
      const ngPy = roomLayout.narrowGapPos.y * scaleY;
      ctx.save();
      ctx.fillStyle = '#181822';
      ctx.strokeStyle = '#C8524B';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(ngPx - 45, ngPy - 35, 90, 70, 8);
      ctx.fill();
      ctx.stroke();
      ctx.font = 'bold 12px sans-serif';
      ctx.fillStyle = '#ECA39D';
      ctx.textAlign = 'center';
      ctx.fillText('🗝️ 협소한 틈새', ngPx, ngPy + 4);
      ctx.font = '10px sans-serif';
      ctx.fillStyle = '#A39E93';
      ctx.fillText('(탈출 열쇠)', ngPx, ngPy + 20);
      ctx.restore();

      // [남동쪽: 탈출문 (Exit Gate)]
      const egPx = roomLayout.exitGatePos.x * scaleX;
      const egPy = roomLayout.exitGatePos.y * scaleY;
      ctx.save();
      ctx.fillStyle = '#1D1D24';
      ctx.strokeStyle = '#B99A5E';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(egPx - 45, egPy - 35, 90, 70, 8);
      ctx.fill();
      ctx.stroke();
      ctx.font = 'bold 12px sans-serif';
      ctx.fillStyle = '#F4F0E8';
      ctx.textAlign = 'center';
      ctx.fillText('🚪 탈출문', egPx, egPy + 4);
      ctx.font = '10px sans-serif';
      ctx.fillStyle = '#B99A5E';
      ctx.fillText('제단+열쇠 필요', egPx, egPy + 20);
      ctx.restore();

      // 5. 배치된 오브젝트 렌더링 (역사 오브젝트 15개 & 조합 재료 3개)
      for (const obj of roomLayout.placedObjects) {
        if (obj.isCollected) continue;
        if (['WORKBENCH', 'ALTAR', 'NARROW_GAP', 'EXIT_GATE'].includes(obj.id)) continue;

        const ox = obj.position.x * scaleX;
        const oy = obj.position.y * scaleY;

        ctx.save();
        if (obj.type === 'CRAFTING_MATERIAL') {
          // 재료 (파란빛/보랏빛 아우라)
          ctx.fillStyle = '#3E5C76';
          ctx.strokeStyle = '#748CAB';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(ox, oy, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.font = '12px sans-serif';
          ctx.fillStyle = '#E0E1DD';
          ctx.textAlign = 'center';
          ctx.fillText('💎', ox, oy + 4);
        } else {
          // 역사 유물 / 위인 (금빛 아우라)
          ctx.fillStyle = '#262420';
          ctx.strokeStyle = '#B99A5E';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(ox, oy, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.font = '12px sans-serif';
          ctx.fillStyle = '#F4F0E8';
          ctx.textAlign = 'center';
          ctx.fillText('📜', ox, oy + 4);
        }

        // 오브젝트 근접 하이라이트 링
        const dist = playerPos.distanceTo(obj.position);
        if (dist <= obj.interactionDistanceMeters) {
          ctx.strokeStyle = 'rgba(235, 200, 130, 0.85)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(ox, oy, 24, 0, Math.PI * 2);
          ctx.stroke();

          // 이름 라벨 표기
          ctx.font = 'bold 11px sans-serif';
          ctx.fillStyle = '#F4F0E8';
          ctx.fillText(`${obj.name} (${dist.toFixed(1)}m)`, ox, oy - 22);
        }
        ctx.restore();
      }

      // 6. 플레이어 캐릭터 렌더링
      const pPx = playerPos.x * scaleX;
      const pPy = playerPos.y * scaleY;

      ctx.save();
      // 발 밑 그림자
      ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
      ctx.beginPath();
      ctx.ellipse(pPx, pPy + 16, 16, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // 캐릭터 몸통 & 의복 (남/여학생 탐험가)
      const isFemale = session?.characterGender === 'FEMALE';
      ctx.fillStyle = isFemale ? '#A84242' : '#334863';
      ctx.beginPath();
      ctx.arc(pPx, pPy + 4, 13, 0, Math.PI * 2);
      ctx.fill();

      // 얼굴 & 머리
      ctx.fillStyle = '#FFE0BD';
      ctx.beginPath();
      ctx.arc(pPx, pPy - 8, 9, 0, Math.PI * 2);
      ctx.fill();

      // 탐험가 모자
      ctx.fillStyle = '#B99A5E';
      ctx.beginPath();
      ctx.ellipse(pPx, pPy - 14, 13, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // 시선/랜턴 방향 표시기
      ctx.fillStyle = '#F4F0E8';
      let eyeX = pPx;
      let eyeY = pPy - 8;
      if (playerFacing === 'RIGHT') eyeX += 4;
      if (playerFacing === 'LEFT') eyeX -= 4;
      if (playerFacing === 'DOWN') eyeY += 2;
      if (playerFacing === 'UP') eyeY -= 3;
      ctx.beginPath();
      ctx.arc(eyeX, eyeY, 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // 7. 랜턴 빛 원뿔 / 시야 마스크 효과 (Vignette & Lantern Glow)
      ctx.save();
      const lanternRadius = 4.8 * scaleX; // 약 5미터 밝기 반경
      const gradient = ctx.createRadialGradient(pPx, pPy, 10, pPx, pPy, lanternRadius);
      gradient.addColorStop(0, 'rgba(235, 205, 140, 0.16)');
      gradient.addColorStop(0.5, 'rgba(20, 20, 25, 0.12)');
      gradient.addColorStop(1, 'rgba(10, 10, 14, 0.72)');

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();

      // 8. 근접 상호작용 안내 프롬프트 HUD
      if (nearbyInteractive) {
        ctx.save();
        ctx.fillStyle = 'rgba(23, 23, 27, 0.94)';
        ctx.strokeStyle = '#B99A5E';
        ctx.lineWidth = 1.5;
        const msg = `[Space] 조사하기: ${nearbyInteractive.name}`;
        ctx.font = 'bold 14px sans-serif';
        const tw = ctx.measureText(msg).width;

        ctx.beginPath();
        ctx.roundRect(width / 2 - tw / 2 - 20, height - 60, tw + 40, 42, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#B99A5E';
        ctx.textAlign = 'center';
        ctx.fillText(msg, width / 2, height - 34);
        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [roomLayout, playerPos, playerFacing, nearbyInteractive, currentStage, altarSlots, session]);

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        height: '100%',
        backgroundColor: '#0D0D0F',
        position: 'relative',
        userSelect: 'none',
      }}
    >
      <canvas
        ref={canvasRef}
        width={960}
        height={680}
        style={{
          width: '100%',
          maxWidth: '960px',
          height: 'auto',
          aspectRatio: '960 / 680',
          borderRadius: '10px',
          border: '1px solid rgba(185, 154, 94, 0.35)',
          boxShadow: '0 20px 50px -10px rgba(0,0,0,0.85)',
          backgroundColor: '#0D0D0F',
        }}
      />
    </div>
  );
}
