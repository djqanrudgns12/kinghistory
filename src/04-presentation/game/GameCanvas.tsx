// 2.5D 마인크래프트풍 블록 수장고 렌더러
// (황실 수장고 세계관·텍스트 유지 + 3D 복셀 석재 벽체·타일, 봉인 광석 블록 & 3단 균열·파편 파티클, 스티브/알렉스풍 각진 아바타 & 곡괭이 스윙 애니메이션)

import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../02-application/stores/useGameStore';
import type {
  BlockVariant,
  PlacedRoomObject,
  SchoolFurniture,
} from '../../02-application/use-cases/SpawnStageObjectsUseCase';
import {
  distanceToRectMeters,
  getBlockDisplayName,
} from '../../02-application/use-cases/SpawnStageObjectsUseCase';
import {
  getMaskedHistoricalBadge,
  getMaskedHistoricalTitle,
} from '../../01-domain/entities/HistoricalObject';
import {
  resolveBottomColors,
  resolveCharacterOutfit,
  resolveTopColors,
} from '../../01-domain/entities/CharacterOutfit';
import { getDifficultyConfig } from '../../01-domain/entities/PlayerCharacter';
import { SECRET_ROOM_26_REWARD_IMAGE } from '../../01-domain/constants/secretRoom26Reward';
import { SAFE_LANTERN_PLAYER_RADIUS } from '../../02-application/use-cases/GlitchMonsterAI';
import { soundService } from '../audio/SoundService';
import {
  createInitialFpRig,
  pickFirstPersonObject,
  renderFirstPersonScene,
  type FirstPersonMotionRig,
} from './FirstPersonRenderer';
import { virtualPadInput } from './movementInput';

type ItemCategory =
  | 'WOOD'
  | 'CORD'
  | 'MAGNET'
  | 'WEAPON'
  | 'POTTERY'
  | 'JEWELRY'
  | 'BOOK'
  | 'FIGURE'
  | 'GENERIC_ARTIFACT';

interface ItemVisualSpec {
  category: ItemCategory;
  badgeLabel: string;
  badgeColor: string;
  bgInner: string;
  bgOuter: string;
  strokeColor: string;
  glowColor: string;
  size: number;
}

interface VoxelParticle {
  x: number; // world meters
  y: number; // world meters
  vx: number;
  vy: number;
  vz: number;
  z: number;
  sizePx: number;
  color: string;
  bornAt: number;
  lifeMs: number;
}

function getItemVisualSpec(name: string, categoryHint?: string): ItemVisualSpec {
  if (
    name.includes('나무') ||
    name.includes('원목') ||
    name.includes('서까래') ||
    name.includes('가지') ||
    name.includes('목재') ||
    name.includes('장작') ||
    name.includes('토막') ||
    name.includes('기둥재')
  ) {
    return {
      category: 'WOOD',
      badgeLabel: '목재 재료',
      badgeColor: '#DDA853',
      bgInner: '#6B4222',
      bgOuter: '#38200E',
      strokeColor: '#D8A24A',
      glowColor: 'rgba(209, 152, 68, 0.42)',
      size: 28,
    };
  }

  if (
    name.includes('끈') ||
    name.includes('매듭') ||
    name.includes('줄') ||
    name.includes('넝쿨') ||
    name.includes('삼베') ||
    name.includes('실') ||
    name.includes('사슬') ||
    name.includes('비단')
  ) {
    return {
      category: 'CORD',
      badgeLabel: '결속 재료',
      badgeColor: '#7FD8A2',
      bgInner: '#26583D',
      bgOuter: '#122B1D',
      strokeColor: '#56B37F',
      glowColor: 'rgba(86, 179, 127, 0.42)',
      size: 28,
    };
  }

  if (
    name.includes('자석') ||
    name.includes('자철석') ||
    name.includes('원석') ||
    name.includes('철') ||
    name.includes('쇠') ||
    name.includes('광석') ||
    name.includes('돌')
  ) {
    return {
      category: 'MAGNET',
      badgeLabel: '자성 광물',
      badgeColor: '#7CC4FA',
      bgInner: '#234466',
      bgOuter: '#112233',
      strokeColor: '#5AA9E6',
      glowColor: 'rgba(90, 169, 230, 0.45)',
      size: 28,
    };
  }

  if (
    categoryHint === 'FIGURE' ||
    name.includes('왕') ||
    name.includes('장군') ||
    name.includes('화가') ||
    name.includes('촌장') ||
    name.includes('사제') ||
    name.includes('대왕') ||
    name.includes('선생') ||
    name.includes('열사')
  ) {
    return {
      category: 'FIGURE',
      badgeLabel: '역사 인물',
      badgeColor: '#B4C6FC',
      bgInner: '#312F66',
      bgOuter: '#171636',
      strokeColor: '#818CF8',
      glowColor: 'rgba(129, 140, 248, 0.45)',
      size: 30,
    };
  }

  if (
    name.includes('검') ||
    name.includes('창') ||
    name.includes('도끼') ||
    name.includes('칼') ||
    name.includes('화살') ||
    name.includes('활') ||
    name.includes('찌르개')
  ) {
    return {
      category: 'WEAPON',
      badgeLabel: '무구 유물',
      badgeColor: '#F29B96',
      bgInner: '#632626',
      bgOuter: '#2E1010',
      strokeColor: '#D96B65',
      glowColor: 'rgba(217, 107, 101, 0.42)',
      size: 30,
    };
  }

  if (
    name.includes('토기') ||
    name.includes('청자') ||
    name.includes('백자') ||
    name.includes('항아리') ||
    name.includes('그릇')
  ) {
    return {
      category: 'POTTERY',
      badgeLabel: '도자 유물',
      badgeColor: '#E6B88A',
      bgInner: '#5C3921',
      bgOuter: '#2A180D',
      strokeColor: '#CC8E56',
      glowColor: 'rgba(204, 142, 86, 0.42)',
      size: 30,
    };
  }

  if (
    name.includes('금관') ||
    name.includes('관') ||
    name.includes('옥') ||
    name.includes('귀걸이') ||
    name.includes('방울') ||
    name.includes('거울') ||
    name.includes('장식')
  ) {
    return {
      category: 'JEWELRY',
      badgeLabel: '왕실 보물',
      badgeColor: '#F3DFA2',
      bgInner: '#664E17',
      bgOuter: '#2E2208',
      strokeColor: '#DFB860',
      glowColor: 'rgba(223, 184, 96, 0.48)',
      size: 30,
    };
  }

  if (
    name.includes('문서') ||
    name.includes('책') ||
    name.includes('정음') ||
    name.includes('비석') ||
    name.includes('장경') ||
    name.includes('지도') ||
    name.includes('일기') ||
    name.includes('판')
  ) {
    return {
      category: 'BOOK',
      badgeLabel: '문헌 기록',
      badgeColor: '#D6BCFA',
      bgInner: '#482D66',
      bgOuter: '#211330',
      strokeColor: '#A682DB',
      glowColor: 'rgba(166, 130, 219, 0.44)',
      size: 30,
    };
  }

  return {
    category: 'GENERIC_ARTIFACT',
    badgeLabel: '시대 유물',
    badgeColor: '#E6CCA0',
    bgInner: '#453E30',
    bgOuter: '#1F1C15',
    strokeColor: '#C8A86B',
    glowColor: 'rgba(200, 168, 107, 0.44)',
    size: 29,
  };
}

function getBlockPalette(variant: BlockVariant): {
  top: string;
  front: string;
  hi: string;
  speck1: string;
  speck2: string;
  particles: string[];
} {
  switch (variant) {
    case 'GOLD_ORE':
      return {
        top: '#4A4B56',
        front: '#2F3038',
        hi: '#6A6C7A',
        speck1: '#F6D365',
        speck2: '#D49B35',
        particles: ['#F6D365', '#D49B35', '#5C5E6B', '#3A3B44'],
      };
    case 'OBSIDIAN_CRUST':
      return {
        top: '#1F182E',
        front: '#110C1C',
        hi: '#3D2E5C',
        speck1: '#9F7AEA',
        speck2: '#C8A86B',
        particles: ['#9F7AEA', '#3D2E5C', '#1A1426', '#C8A86B'],
      };
    case 'WOOD_CRATE':
      return {
        top: '#6E4B26',
        front: '#472F17',
        hi: '#946838',
        speck1: '#422B15',
        speck2: '#B88B4A',
        particles: ['#8C6239', '#6E4B26', '#472F17', '#C89D66'],
      };
    case 'ANCIENT_TIMBER':
      return {
        top: '#B8844A',
        front: '#4A2E16',
        hi: '#D6A468',
        speck1: '#744B24',
        speck2: '#E6BE8A',
        particles: ['#B8844A', '#6E4622', '#4A2E16', '#E6BE8A'],
      };
    case 'BIRCH_TIMBER':
      return {
        top: '#D8B47C',
        front: '#DFD9CD',
        hi: '#F5F2EB',
        speck1: '#2D2B27',
        speck2: '#A88450',
        particles: ['#F5F2EB', '#DFD9CD', '#2D2B27', '#D8B47C'],
      };
    case 'JADE_VEIN':
      return {
        top: '#244F43',
        front: '#143028',
        hi: '#387563',
        speck1: '#68D391',
        speck2: '#9AE6B4',
        particles: ['#68D391', '#9AE6B4', '#244F43', '#1D4037'],
      };
    case 'IRON_MAGNETITE':
      return {
        top: '#343F52',
        front: '#1E2533',
        hi: '#52627A',
        speck1: '#90CDF4',
        speck2: '#FC8181',
        particles: ['#90CDF4', '#CBD5E0', '#FC8181', '#343F52'],
      };
    case 'AMBER_FOSSIL':
      return {
        top: '#6B3E16',
        front: '#42240A',
        hi: '#9C5B22',
        speck1: '#F6AD55',
        speck2: '#FAF089',
        particles: ['#F6AD55', '#FAF089', '#DD6B20', '#6B3E16'],
      };
    case 'SEALED_URN':
      return {
        top: '#9C5236',
        front: '#63311E',
        hi: '#C47152',
        speck1: '#E8A87C',
        speck2: '#ECC94B',
        particles: ['#C47152', '#9C5236', '#E8A87C', '#63311E'],
      };
    case 'CRACKED_BRICK':
      return {
        top: '#5E3D38',
        front: '#3B2421',
        hi: '#82564F',
        speck1: '#211312',
        speck2: '#FC8181',
        particles: ['#82564F', '#5E3D38', '#FC8181', '#2D1B19'],
      };
    case 'CRYSTAL_BEACON':
      return {
        top: '#2B6CB0',
        front: '#1A365D',
        hi: '#63B3ED',
        speck1: '#76E4F7',
        speck2: '#E6FFFA',
        particles: ['#76E4F7', '#E6FFFA', '#63B3ED', '#2B6CB0'],
      };
    default:
      return {
        top: '#4E505B',
        front: '#31323A',
        hi: '#6B6E7D',
        speck1: '#3A3C46',
        speck2: '#787B8C',
        particles: ['#6B6E7D', '#4E505B', '#31323A', '#8A8E9E'],
      };
  }
}

/**
 * 픽셀 아트 스타일 카테고리 아이콘 (사각 도트 조합)
 */
function drawPixelCategoryEmblem(
  ctx: CanvasRenderingContext2D,
  category: ItemCategory,
  cx: number,
  cy: number,
  color: string
) {
  ctx.save();
  ctx.translate(Math.round(cx), Math.round(cy));
  ctx.fillStyle = color;

  const px = (x: number, y: number, w = 2, h = 2) => {
    ctx.fillRect(x * 2, y * 2, w * 2, h * 2);
  };

  switch (category) {
    case 'WOOD': {
      // 도트 막대기 (대각선 픽셀 스틱)
      px(-3, 2, 2, 2);
      px(-2, 1, 2, 2);
      px(-1, 0, 2, 2);
      px(0, -1, 2, 2);
      px(1, -2, 2, 2);
      px(2, -3, 2, 2);
      break;
    }
    case 'CORD': {
      // 도트 실타래/끈 고리
      px(-2, -3, 4, 1);
      px(-3, -2, 1, 4);
      px(2, -2, 1, 4);
      px(-2, 2, 4, 1);
      px(-1, -1, 2, 2);
      break;
    }
    case 'MAGNET': {
      // 도트 말굽 자석
      px(-3, -3, 2, 5);
      px(1, -3, 2, 5);
      px(-2, -3, 4, 2);
      ctx.fillStyle = '#F29B96';
      px(-3, 2, 2, 1);
      ctx.fillStyle = '#90CDF4';
      px(1, 2, 2, 1);
      break;
    }
    case 'FIGURE': {
      // 스티브풍 인물 픽셀 흉상
      px(-2, -3, 4, 3);
      px(-3, 1, 6, 3);
      break;
    }
    case 'WEAPON': {
      // 마인크래프트풍 도트 검
      px(2, -3, 1, 1);
      px(1, -2, 2, 2);
      px(0, -1, 2, 2);
      px(-1, 0, 2, 2);
      px(-3, 0, 4, 1);
      px(-3, 2, 1, 2);
      break;
    }
    case 'POTTERY': {
      // 도트 도자기 항아리
      px(-1, -3, 2, 1);
      px(-2, -2, 4, 1);
      px(-3, -1, 6, 3);
      px(-2, 2, 4, 2);
      break;
    }
    case 'JEWELRY': {
      // 도트 금관
      px(-3, -2, 1, 4);
      px(-1, -3, 2, 5);
      px(2, -2, 1, 4);
      px(-3, 1, 6, 2);
      break;
    }
    case 'BOOK': {
      // 도트 고서
      px(-3, -3, 6, 6);
      ctx.fillStyle = '#1F1B24';
      px(-2, -2, 4, 1);
      px(-2, 0, 3, 1);
      break;
    }
    default: {
      // 에메랄드/보석 마름모 도트
      px(-1, -3, 2, 6);
      px(-2, -2, 4, 4);
      px(-3, -1, 6, 2);
      break;
    }
  }
  ctx.restore();
}

/**
 * 3D 봉인 블록(광석·원목·항아리·균열벽돌·수정성좌) 및 단계별 픽셀 균열 렌더러
 */
function drawMineableVoxelBlock(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  variant: BlockVariant,
  hp: number,
  maxHp: number,
  isNearby: boolean,
  boundsPx?: { w: number; h: number }
) {
  const pal = getBlockPalette(variant);
  const bw = boundsPx ? Math.max(32, Math.round(boundsPx.w)) : variant === 'SEALED_URN' ? 26 : 32;
  const bh = boundsPx ? Math.max(32, Math.round(boundsPx.h)) : variant === 'SEALED_URN' ? 26 : 32;
  const depth = variant === 'ANCIENT_TIMBER' || variant === 'BIRCH_TIMBER' ? 14 : variant === 'CRACKED_BRICK' ? 12 : 9;
  const x = Math.round(cx - bw / 2);
  const y = Math.round(cy - bh / 2 - 4);

  ctx.save();

  // 수정 성좌(CRYSTAL_BEACON) 후광 오라
  if (variant === 'CRYSTAL_BEACON') {
    const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, 28);
    cg.addColorStop(0, 'rgba(118, 228, 247, 0.45)');
    cg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, Math.PI * 2);
    ctx.fill();
  }

  // 1) 바닥 픽셀 그림자
  ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
  ctx.fillRect(x + 3, y + depth + 4, bw, bh);

  if (variant === 'SEALED_URN') {
    // 봉인된 고대 도기 항아리 입체 실루엣
    ctx.fillStyle = pal.front;
    ctx.fillRect(x + 3, y + 6, bw - 6, bh - 2);
    ctx.fillStyle = pal.top;
    ctx.fillRect(x + 2, y + 4, bw - 4, bh - 6);
    // 주둥이 & 황금 봉인 마개
    ctx.fillStyle = pal.hi;
    ctx.fillRect(x + 6, y, bw - 12, 6);
    ctx.fillStyle = pal.speck2;
    ctx.fillRect(x + 8, y + 1, bw - 16, 3);
    ctx.fillStyle = pal.speck1;
    ctx.fillRect(x + 4, y + 11, bw - 8, 3);
    ctx.strokeStyle = isNearby ? '#FFF3C4' : '#09090D';
    ctx.lineWidth = isNearby ? 2 : 1.4;
    ctx.strokeRect(x + 2, y + 4, bw - 4, bh - 4);
  } else {
    // 2) 정면 입체 단면 (Extruded Front Face)
    ctx.fillStyle = pal.front;
    ctx.fillRect(x, y + bh, bw, depth);
    ctx.strokeStyle = '#09090D';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y + bh, bw, depth);

    // 3) 상단 직사각 블록 면 (Top Face)
    ctx.fillStyle = pal.top;
    ctx.fillRect(x, y, bw, bh);

    // 픽셀 베벨 하이라이트
    ctx.fillStyle = pal.hi;
    ctx.fillRect(x + 1, y + 1, bw - 2, 3);
    ctx.fillRect(x + 1, y + 1, 3, bh - 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.fillRect(x + 1, y + bh - 3, bw - 2, 2);
    ctx.fillRect(x + bw - 3, y + 1, 2, bh - 2);

    // 4) 블록 종류별 도트 디테일
    if (variant === 'WOOD_CRATE') {
      ctx.fillStyle = pal.speck1;
      ctx.fillRect(x + 3, y + 9, bw - 6, 2);
      ctx.fillRect(x + 3, y + 20, bw - 6, 2);
      ctx.fillStyle = pal.speck2;
      ctx.fillRect(x + 4, y + 4, 4, 4);
      ctx.fillRect(x + bw - 8, y + 4, 4, 4);
      ctx.fillRect(x + 4, y + bh - 8, 4, 4);
      ctx.fillRect(x + bw - 8, y + bh - 8, 4, 4);
    } else if (variant === 'ANCIENT_TIMBER' || variant === 'BIRCH_TIMBER') {
      // 원목 나이테 상판 + 수피(나무껍질) 전면 디테일
      ctx.strokeStyle = pal.speck1;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 5, y + 5, bw - 10, bh - 10);
      ctx.strokeRect(x + 10, y + 10, Math.max(4, bw - 20), Math.max(4, bh - 20));
      ctx.fillStyle = pal.speck1;
      if (variant === 'BIRCH_TIMBER') {
        ctx.fillRect(x + 4, y + bh + 3, 6, 2);
        ctx.fillRect(x + 18, y + bh + 6, 7, 2);
        ctx.fillRect(x + 10, y + bh + 9, 5, 2);
      } else {
        for (let gx = x + 5; gx < x + bw - 4; gx += 6) {
          ctx.fillRect(gx, y + bh + 1, 2, depth - 2);
        }
      }
    } else if (variant === 'CRACKED_BRICK') {
      // 균열 고벽돌 단축 통로 줄눈 + 붉은 봉인 금
      ctx.fillStyle = pal.speck1;
      for (let ry = y + 8; ry < y + bh - 3; ry += 10) {
        ctx.fillRect(x + 2, ry, bw - 4, 2);
      }
      for (let rx = x + 12; rx < x + bw - 6; rx += 16) {
        ctx.fillRect(rx, y + 2, 2, bh - 4);
      }
      ctx.fillStyle = pal.speck2;
      ctx.fillRect(Math.round(cx - 8), Math.round(cy - 6), 16, 2);
      ctx.fillRect(Math.round(cx - 2), Math.round(cy - 12), 3, 14);
    } else if (variant === 'CRYSTAL_BEACON') {
      // 푸른 공명 수정 결정 프리즘
      ctx.fillStyle = pal.speck1;
      ctx.fillRect(x + 9, y + 5, 14, 22);
      ctx.fillStyle = pal.speck2;
      ctx.fillRect(x + 13, y + 8, 6, 14);
    } else {
      // 광맥 도트 박힘 패턴 (Gold / Obsidian / Jade / Iron / Amber / Stone)
      ctx.fillStyle = pal.speck1;
      ctx.fillRect(x + 6, y + 6, 5, 4);
      ctx.fillRect(x + 19, y + 9, 6, 4);
      ctx.fillRect(x + 10, y + 19, 5, 5);
      ctx.fillRect(x + 21, y + 21, 4, 4);
      ctx.fillStyle = pal.speck2;
      ctx.fillRect(x + 14, y + 13, 4, 4);
      ctx.fillRect(x + 7, y + 24, 4, 3);
      ctx.fillRect(x + 8, y + bh + 3, 5, 3);
      ctx.fillRect(x + 20, y + bh + 4, 4, 3);
    }

    // 외곽 픽셀 테두리
    ctx.strokeStyle = isNearby ? '#FFF3C4' : '#09090D';
    ctx.lineWidth = isNearby ? 2 : 1.6;
    ctx.strokeRect(x, y, bw, bh);
  }

  // 5) 마인크래프트풍 단계별 픽셀 균열(Crack Overlay)
  const damage = maxHp - hp;
  if (damage > 0) {
    ctx.fillStyle = '#07070A';
    ctx.fillRect(Math.round(cx - 2), y + 7, 2, 8);
    ctx.fillRect(Math.round(cx - 5), y + 14, 8, 2);
    ctx.fillRect(Math.round(cx + 1), y + 16, 2, 7);

    if (damage >= 2) {
      ctx.fillRect(x + 6, y + 6, 8, 2);
      ctx.fillRect(x + bw - 14, y + 11, 8, 2);
      ctx.fillRect(x + 6, y + bh - 10, 8, 2);
      ctx.fillRect(x + bw - 14, y + bh - 8, 8, 2);
    }

    // 내구도 게이지 바 (상단 픽셀 바)
    const barW = Math.max(28, Math.min(54, bw - 4));
    const barX = Math.round(cx - barW / 2);
    const barY = y - 8;
    ctx.fillStyle = '#09090D';
    ctx.fillRect(barX - 1, barY - 1, barW + 2, 6);
    const ratio = Math.max(0, hp / maxHp);
    ctx.fillStyle = ratio > 0.5 ? '#ECC94B' : '#E53E3E';
    ctx.fillRect(barX, barY, Math.round(barW * ratio), 4);
  }

  // 6) 근접 시 마인크래프트 블록 타겟팅 프레임 + 채굴/벌목 캡션
  if (isNearby) {
    ctx.strokeStyle = 'rgba(255, 246, 205, 0.9)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x - 3, y - 3, bw + 6, bh + depth + 6);

    const actionWord =
      variant === 'ANCIENT_TIMBER' || variant === 'BIRCH_TIMBER'
        ? '🪓 [R / 클릭] 벌목'
        : variant === 'CRACKED_BRICK'
        ? '🧱 [R / 클릭] 비밀벽 파쇄'
        : variant === 'SEALED_URN'
        ? '🏺 [R / 클릭] 단지 파쇄'
        : variant === 'CRYSTAL_BEACON'
        ? '🔮 [R / 클릭] 공명 채굴'
        : '⛏ [R / 클릭] 채굴';
    const tag = `${actionWord} (${hp}/${maxHp})`;
    ctx.font = '700 10px DungGeunMo, monospace';
    const tw = ctx.measureText(tag).width + 14;
    const tx = Math.round(cx - tw / 2);
    const ty = y - 26;
    ctx.fillStyle = 'rgba(12, 12, 18, 0.92)';
    ctx.strokeStyle = '#E5BE67';
    ctx.lineWidth = 1.2;
    ctx.fillRect(tx, ty, tw, 17);
    ctx.strokeRect(tx, ty, tw, 17);
    ctx.fillStyle = '#FFF3C4';
    ctx.textAlign = 'center';
    ctx.fillText(tag, cx, ty + 12);
  }

  ctx.restore();
}

/**
 * 마인크래프트 블록 질감으로 그리는 탑다운(Top-Down) 가구 렌더러
 */
function drawBlockFurniture(
  ctx: CanvasRenderingContext2D,
  furn: SchoolFurniture,
  fxRaw: number,
  fyRaw: number,
  fwRaw: number,
  fhRaw: number
) {
  const fx = Math.round(fxRaw);
  const fy = Math.round(fyRaw);
  const fw = Math.max(8, Math.round(fwRaw));
  const fh = Math.max(8, Math.round(fhRaw));

  ctx.save();

  // 블록 바닥 그림자 + 하단 입체 턱
  ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
  ctx.fillRect(fx + 3, fy + 5, fw, fh);

  const drawBevelBox = (topColor: string, hiColor: string, darkColor: string) => {
    ctx.fillStyle = darkColor;
    ctx.fillRect(fx, fy + 3, fw, fh);
    ctx.fillStyle = topColor;
    ctx.fillRect(fx, fy, fw, fh);
    ctx.fillStyle = hiColor;
    ctx.fillRect(fx + 2, fy + 2, Math.max(2, fw - 4), 2);
    ctx.fillRect(fx + 2, fy + 2, 2, Math.max(2, fh - 4));
    ctx.strokeStyle = '#09090D';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(fx, fy, fw, fh);
  };

  switch (furn.type) {
    case 'BLACKBOARD': {
      drawBevelBox('#183024', '#294D3B', '#0E1C15');
      ctx.fillStyle = '#7C5836';
      ctx.fillRect(fx, fy + fh - 3, fw, 3);
      ctx.fillStyle = 'rgba(235, 245, 238, 0.45)';
      for (let x = fx + 8; x < fx + fw - 12; x += 14) {
        ctx.fillRect(x, fy + Math.floor(fh * 0.4), 8, 2);
      }
      break;
    }

    case 'TEACHER_DESK': {
      // 짙은 참나무 판자 블록 교탁 + 책 도트
      drawBevelBox('#4A2E1B', '#6B4429', '#2B1A0F');
      ctx.fillStyle = '#233B32';
      ctx.fillRect(
        fx + Math.floor(fw * 0.2),
        fy + Math.floor(fh * 0.2),
        Math.floor(fw * 0.6),
        Math.floor(fh * 0.6)
      );
      ctx.fillStyle = '#E8DEC8';
      ctx.fillRect(
        fx + Math.floor(fw * 0.35),
        fy + Math.floor(fh * 0.28),
        Math.max(6, Math.floor(fw * 0.28)),
        Math.max(6, Math.floor(fh * 0.44))
      );
      break;
    }

    case 'STUDENT_DESK':
    case 'BENCH': {
      // 참나무 목재 블록 책상 (판자 줄눈 포함)
      drawBevelBox('#5C3D24', '#7D5534', '#362213');
      ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
      ctx.fillRect(fx + 2, fy + Math.floor(fh / 2), fw - 4, 1.5);
      break;
    }

    case 'BOOKSHELF': {
      // 마인크래프트 책장 블록 (참나무 틀 + 알록달록 도트 책등)
      drawBevelBox('#6B492B', '#8C623C', '#3E2917');
      const bookColors = ['#B83B3B', '#2F855A', '#3182CE', '#D69E2E', '#805AD5', '#DD6B20'];
      if (fw >= fh) {
        let i = 0;
        for (let bx = fx + 4; bx < fx + fw - 6; bx += 5) {
          ctx.fillStyle = bookColors[i % bookColors.length];
          ctx.fillRect(bx, fy + 3, 4, Math.max(4, fh - 6));
          i++;
        }
      } else {
        let i = 0;
        for (let by = fy + 4; by < fy + fh - 6; by += 5) {
          ctx.fillStyle = bookColors[i % bookColors.length];
          ctx.fillRect(fx + 3, by, Math.max(4, fw - 6), 4);
          i++;
        }
      }
      break;
    }

    case 'LAB_COUNTER':
    case 'WATER_COOLER': {
      // 석재·양조대 스타일 블록 카운터
      drawBevelBox('#2D3748', '#4A5568', '#1A202C');
      ctx.fillStyle = '#171923';
      ctx.fillRect(fx + 5, fy + 4, Math.min(20, Math.floor(fw * 0.3)), Math.max(6, fh - 8));
      ctx.fillStyle = '#4FD1C5';
      ctx.fillRect(fx + Math.floor(fw * 0.62), fy + Math.floor(fh * 0.35), 5, 5);
      ctx.fillStyle = '#F6AD55';
      ctx.fillRect(fx + Math.floor(fw * 0.76), fy + Math.floor(fh * 0.45), 5, 5);
      break;
    }

    case 'LOCKER': {
      // 철 블록 사물함
      drawBevelBox('#3A4659', '#5A6B85', '#1F2733');
      const cells = Math.max(2, Math.round(Math.max(fw, fh) / 20));
      ctx.fillStyle = '#1A202C';
      if (fw >= fh) {
        const step = fw / cells;
        for (let i = 1; i < cells; i++) {
          ctx.fillRect(Math.round(fx + step * i), fy + 2, 2, fh - 4);
        }
      } else {
        const step = fh / cells;
        for (let i = 1; i < cells; i++) {
          ctx.fillRect(fx + 2, Math.round(fy + step * i), fw - 4, 2);
        }
      }
      break;
    }

    case 'BED': {
      // 마인크래프트 침대 블록 (흰 베개 + 붉은/청록 양털 이불)
      drawBevelBox('#5C3D24', '#7A5232', '#362213');
      ctx.fillStyle = '#EDF2F7';
      ctx.fillRect(fx + 4, fy + 4, Math.max(6, Math.floor(fw * 0.26)), fh - 8);
      ctx.fillStyle = '#9B2C2C';
      ctx.fillRect(
        fx + 4 + Math.max(6, Math.floor(fw * 0.26)),
        fy + 4,
        Math.max(6, fw - 8 - Math.max(6, Math.floor(fw * 0.26))),
        fh - 8
      );
      break;
    }

    case 'SAFE': {
      // 흑요석·금 블록 금고
      drawBevelBox('#1E1B2E', '#383254', '#0F0D18');
      ctx.strokeStyle = '#ECC94B';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(fx + 3, fy + 3, Math.max(4, fw - 6), Math.max(4, fh - 6));
      ctx.fillStyle = '#ECC94B';
      ctx.fillRect(Math.round(fx + fw / 2 - 3), Math.round(fy + fh / 2 - 3), 6, 6);
      break;
    }

    case 'DISPLAY_CASE': {
      // 유리 블록 쇼케이스 + 붉은 양털 좌대
      drawBevelBox('#1E2D3D', '#63B3ED', '#111A24');
      ctx.fillStyle = '#63171B';
      ctx.fillRect(fx + 5, fy + 5, Math.max(4, fw - 10), Math.max(4, fh - 10));
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.fillRect(fx + 4, fy + 4, 4, 4);
      ctx.fillRect(fx + 8, fy + 8, 3, 3);
      break;
    }

    case 'CRATE':
    case 'CABINET': {
      // 마인크래프트 보물상자(Chest) 스타일 블록!
      drawBevelBox('#8C5A2B', '#B57B45', '#4D2F14');
      ctx.strokeStyle = '#1A120B';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(fx + 2, fy + 2, Math.max(4, fw - 4), Math.max(4, fh - 4));
      // 상자 은색/금색 잠금 걸쇠 도트
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(Math.round(fx + fw / 2 - 2), fy + fh - 4, 5, 4);
      break;
    }

    case 'PLANT': {
      // 테라코타 화분 블록 + 사각 잎사귀 블록
      drawBevelBox('#7B341E', '#9C4221', '#4A1E10');
      const leafW = Math.max(8, Math.floor(fw * 0.66));
      const leafH = Math.max(8, Math.floor(fh * 0.66));
      ctx.fillStyle = '#2F855A';
      ctx.fillRect(
        Math.round(fx + (fw - leafW) / 2),
        Math.round(fy + (fh - leafH) / 2),
        leafW,
        leafH
      );
      ctx.fillStyle = '#48BB78';
      ctx.fillRect(Math.round(fx + fw / 2 - 3), Math.round(fy + fh / 2 - 3), 5, 5);
      break;
    }

    case 'NOTICE_BOARD': {
      // 참나무 표지판(Sign) 블록
      drawBevelBox('#744E2B', '#9C6B3E', '#422B16');
      ctx.fillStyle = '#EFE6D5';
      ctx.fillRect(fx + 3, fy + 4, Math.max(4, fw - 6), Math.max(4, Math.floor(fh * 0.35)));
      ctx.fillStyle = '#ECC94B';
      ctx.fillRect(
        fx + 3,
        fy + Math.floor(fh * 0.52),
        Math.max(4, fw - 6),
        Math.max(4, Math.floor(fh * 0.3))
      );
      break;
    }

    case 'MONUMENT': {
      // 조각된 석재 벽돌 비석 블록
      drawBevelBox('#3A3F4B', '#5C6375', '#1E2129');
      ctx.strokeStyle = '#C8A86B';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(fx + 4, fy + 4, Math.max(4, fw - 8), Math.max(4, fh - 8));
      break;
    }

    default: {
      drawBevelBox('#3D3846', '#5A5366', '#211E26');
      break;
    }
  }

  ctx.restore();
}

/**
 * 벽면 부착형 마인크래프트 도트 횃불(Pixel Torch)
 */
function drawPixelTorch(ctx: CanvasRenderingContext2D, tx: number, ty: number, nowMs: number, seed: number) {
  const x = Math.round(tx);
  const y = Math.round(ty);
  const flick = Math.sin(nowMs * 0.012 + seed * 3.1) > 0 ? 1 : 0;

  ctx.save();
  // 은은한 사각 주황 횃불 광원
  const g = ctx.createRadialGradient(x, y, 2, x, y, 36);
  g.addColorStop(0, 'rgba(255, 196, 86, 0.25)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - 36, y - 36, 72, 72);

  // 참나무 손잡이 도트
  ctx.fillStyle = '#6E4720';
  ctx.fillRect(x - 2, y, 4, 7);
  // 숯불 머리
  ctx.fillStyle = '#DD6B20';
  ctx.fillRect(x - 3, y - 4, 6, 5);
  ctx.fillStyle = '#FAF089';
  ctx.fillRect(x - 2 + flick, y - 4 - flick, 4, 4);
  ctx.restore();
}

/**
 * 1인칭 3D 공간 내 부유 유물·재료·조합법 메달리온 빌보드 렌더러
 */
function drawFirstPersonMedallionEmblem(
  ctx: CanvasRenderingContext2D,
  name: string,
  categoryHint: string | undefined,
  cx: number,
  cy: number,
  scale: number,
  isNearby: boolean,
  hidingSpotName?: string
) {
  const spec = getItemVisualSpec(name, categoryHint);
  const sz = Math.max(14, Math.round(spec.size * scale));
  const half = Math.floor(sz / 2);
  const bx = Math.round(cx - half);
  const by = Math.round(cy - half);

  ctx.save();

  // 후광 오라
  const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, sz * 1.15);
  glow.addColorStop(0, spec.glowColor);
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, sz * 1.15, 0, Math.PI * 2);
  ctx.fill();

  // 하단 3D 입체 두께 + 정사각 메달리온 본체
  ctx.fillStyle = spec.bgOuter;
  ctx.fillRect(bx, by + Math.max(2, Math.round(4 * scale)), sz, sz);

  ctx.fillStyle = spec.bgInner;
  ctx.fillRect(bx, by, sz, sz);

  ctx.strokeStyle = isNearby ? '#FFF3C4' : spec.strokeColor;
  ctx.lineWidth = isNearby ? 2.2 : 1.5;
  ctx.strokeRect(bx, by, sz, sz);

  // 중앙 픽셀 엠블럼 스케일 동기화
  ctx.save();
  ctx.translate(cx, cy);
  const iconScale = Math.max(0.55, Math.min(1.6, scale * 0.95));
  ctx.scale(iconScale, iconScale);
  drawPixelCategoryEmblem(ctx, spec.category, 0, 0, spec.badgeColor);
  ctx.restore();

  if (isNearby) {
    const titleText = name;
    const metaText = `${spec.badgeLabel} · ${hidingSpotName || '은닉 단서'}`;
    ctx.font = '700 11.5px DungGeunMo, monospace';
    const w1 = ctx.measureText(titleText).width;
    ctx.font = '500 10px "Pretendard Variable", sans-serif';
    const w2 = ctx.measureText(metaText).width;

    const cardW = Math.max(w1, w2) + 24;
    const cardH = 42;
    const cardX = Math.round(cx - cardW / 2);
    const cardY = Math.round(by - cardH - 10);

    ctx.fillStyle = 'rgba(14, 12, 22, 0.94)';
    ctx.fillRect(cardX, cardY, cardW, cardH);
    ctx.strokeStyle = spec.strokeColor;
    ctx.lineWidth = 1.4;
    ctx.strokeRect(cardX, cardY, cardW, cardH);

    ctx.textAlign = 'center';
    ctx.font = '700 11.5px DungGeunMo, monospace';
    ctx.fillStyle = '#FFF3C4';
    ctx.fillText(titleText, cx, cardY + 17);

    ctx.font = '500 10px "Pretendard Variable", sans-serif';
    ctx.fillStyle = spec.badgeColor;
    ctx.fillText(metaText, cx, cardY + 33);
  }

  ctx.restore();
}

function formatCompassHeading(yaw: number): string {
  const deg = (((yaw * 180) / Math.PI) % 360 + 360) % 360;
  // yaw: -90(270)=N, 0=E, 90=S, 180=W
  if (deg >= 225 && deg < 315) return '북(N)';
  if (deg >= 315 || deg < 45) return '동(E)';
  if (deg >= 45 && deg < 135) return '남(S)';
  return '서(W)';
}

export function GameCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // 고빈도 물리 상태(playerPos, playerYaw, stamina 등)는 단일 rAF 루프 내부에서 getState()로 직접 읽어
  // 매 프레임 React 리렌더링 및 requestAnimationFrame 취소/재시작으로 인한 프레임 끊김을 원천 차단!
  const hasWorldReady = useGameStore((s) => Boolean(s.roomLayout && s.currentStage));
  const stageKey = useGameStore((s) => s.currentStage?.stageId ?? '');
  const cameraMode = useGameStore((s) => s.cameraMode);
  const activeModal = useGameStore((s) => s.activeModal);
  const hasNearbyTarget = useGameStore((s) => Boolean(s.nearbyInteractive));

  const toggleCameraMode = useGameStore((s) => s.toggleCameraMode);
  const rotatePlayerLook = useGameStore((s) => s.rotatePlayerLook);
  const triggerJump = useGameStore((s) => s.triggerJump);
  const triggerDash = useGameStore((s) => s.triggerDash);
  const setCrouching = useGameStore((s) => s.setCrouching);
  const toggleCrouch = useGameStore((s) => s.toggleCrouch);
  const interact = useGameStore((s) => s.interact);
  const interactWithTarget = useGameStore((s) => s.interactWithTarget);
  const swingPickaxe = useGameStore((s) => s.swingPickaxe);
  const selectHotbarSlot = useGameStore((s) => s.selectHotbarSlot);
  const openModal = useGameStore((s) => s.openModal);
  const toggleMapExpanded = useGameStore((s) => s.toggleMapExpanded);
  const upgradePickaxe = useGameStore((s) => s.upgradePickaxe);
  const upgradeLantern = useGameStore((s) => s.upgradeLantern);
  const triggerRelicRadar = useGameStore((s) => s.triggerRelicRadar);

  const [viewportSize, setViewportSize] = useState<{ w: number; h: number }>({
    w: 1200,
    h: 760,
  });
  const viewportSizeRef = useRef<{ w: number; h: number }>({ w: 1200, h: 760 });
  const [isPointerLocked, setIsPointerLocked] = useState<boolean>(false);
  const isPointerLockedRef = useRef<boolean>(false);
  const [isDragLooking, setIsDragLooking] = useState<boolean>(false);
  const [hasHoveredTarget, setHasHoveredTarget] = useState<boolean>(false);

  const initSnap = useGameStore.getState();
  const cameraRef = useRef<{ x: number; y: number }>({
    x: initSnap.playerPos.x,
    y: initSnap.playerPos.y,
  });
  const walkPhaseRef = useRef<number>(0);
  const prevPosRef = useRef<{ x: number; y: number }>({
    x: initSnap.playerPos.x,
    y: initSnap.playerPos.y,
  });
  const particlesRef = useRef<VoxelParticle[]>([]);
  const dustPuffsRef = useRef<Array<{ x: number; y: number; bornAt: number; size: number }>>([]);
  const processedEffectIdRef = useRef<number>(0);
  const walsunImgRef = useRef<HTMLImageElement | null>(null);
  const processedGoalEventIdRef = useRef<number>(0);
  const goalBannerRef = useRef<{ until: number; goalCount: number }>({ until: 0, goalCount: 0 });
  const pendingFireworkBurstsRef = useRef<Array<{ triggerAt: number; sxRatio: number; syRatio: number; palette: string[] }>>([]);
  const fireworkSparksRef = useRef<
    Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      color: string;
      bornAt: number;
      lifeMs: number;
      size: number;
    }>
  >([]);
  const isMouseMiningRef = useRef<boolean>(false);
  const keysDownRef = useRef<Set<string>>(new Set());
  const lastStepTimeRef = useRef<number>(0);
  const lastMineTickRef = useRef<number>(0);
  const lastDustTimeRef = useRef<number>(0);
  const fpRigRef = useRef<FirstPersonMotionRig>(createInitialFpRig(initSnap.playerYaw));
  const hoveredObjRef = useRef<PlacedRoomObject | null>(null);
  const mouseDragLookRef = useRef<{
    active: boolean;
    pointerId: number | null;
    lastX: number;
    lastY: number;
    draggedDist: number;
  }>({
    active: false,
    pointerId: null,
    lastX: 0,
    lastY: 0,
    draggedDist: 0,
  });

  // Pointer Lock 상태 동기화 & 마우스 시점 회전
  useEffect(() => {
    const onPointerLockChange = () => {
      const locked = document.pointerLockElement === canvasRef.current;
      isPointerLockedRef.current = locked;
      setIsPointerLocked(locked);
      if (!locked) {
        isMouseMiningRef.current = false;
      }
    };

    const onLockedMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement !== canvasRef.current) return;
      if (useGameStore.getState().activeModal !== 'NONE') return;
      rotatePlayerLook(e.movementX * 0.0024, -e.movementY * 0.0018);
    };

    document.addEventListener('pointerlockchange', onPointerLockChange);
    document.addEventListener('mousemove', onLockedMouseMove);
    return () => {
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      document.removeEventListener('mousemove', onLockedMouseMove);
    };
  }, [rotatePlayerLook]);

  // 모달 진입 또는 2.5D 전환 시 자동으로 Pointer Lock 해제하여 마우스 커서 반환
  useEffect(() => {
    if ((activeModal !== 'NONE' || cameraMode !== 'FIRST_PERSON') && document.pointerLockElement) {
      document.exitPointerLock?.();
    }
  }, [activeModal, cameraMode]);

  // 컨테이너 반응형 크기 추적 (풀블리드 HiDPI 대응)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 100 && rect.height > 100) {
        const next = {
          w: Math.floor(rect.width),
          h: Math.floor(rect.height),
        };
        viewportSizeRef.current = next;
        setViewportSize(next);
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // 왈순 공 이미지 프리로드
  useEffect(() => {
    const img = new Image();
    img.src = SECRET_ROOM_26_REWARD_IMAGE;
    walsunImgRef.current = img;
  }, []);

  // 키보드 단축키 및 홀드 키 집합(keysDownRef) 이벤트 리스너
  useEffect(() => {
    const keysDown = keysDownRef.current;

    const handleKeyDown = (e: KeyboardEvent) => {
      const curState = useGameStore.getState();
      if (curState.activeModal !== 'NONE') return;

      keysDown.add(e.code);

      // 숫자키 1~9 핫바 슬롯 전환
      if (e.code.startsWith('Digit')) {
        const digit = Number(e.code.replace('Digit', ''));
        if (digit >= 1 && digit <= 9) {
          selectHotbarSlot(digit - 1);
          return;
        }
      }

      if (e.code === 'KeyM' || e.key.toLowerCase() === 'm' || e.key === 'ㅡ') {
        if (!e.repeat) toggleMapExpanded();
        return;
      }

      // [F] 키: 1인칭 몰입 시점 ↔ 2.5D 조감 시점 즉시 전환
      if (e.code === 'KeyF' || e.key.toLowerCase() === 'f' || e.key === 'ㄹ') {
        e.preventDefault();
        if (!e.repeat) {
          toggleCameraMode();
        }
        return;
      }

      // [Space] 키: 옷장 은신 중이면 즉시 옷장에서 나오고, 평시에는 점프 모션
      if (e.code === 'Space') {
        e.preventDefault();
        if (!e.repeat) {
          if (curState.hidingWardrobeId !== null) {
            curState.exitWardrobe();
          } else {
            triggerJump();
          }
        }
        return;
      }

      // [Q] 키: 전방/이동 방향 순간 도약 대시
      if (e.code === 'KeyQ' || e.key.toLowerCase() === 'q' || e.key === 'ㅂ') {
        e.preventDefault();
        if (!e.repeat) {
          const fwd =
            (keysDown.has('KeyW') || keysDown.has('ArrowUp') ? 1 : 0) -
            (keysDown.has('KeyS') || keysDown.has('ArrowDown') ? 1 : 0);
          const str = (keysDown.has('KeyD') ? 1 : 0) - (keysDown.has('KeyA') ? 1 : 0);
          triggerDash(fwd, str);
        }
        return;
      }

      // [X] 키 토글 또는 [Ctrl] 홀드: 낮은 자세 숙이기 (정밀 수색 & 스태미나 고속 회복)
      if (e.code === 'KeyX' || e.key.toLowerCase() === 'x' || e.key === 'ㅌ') {
        e.preventDefault();
        if (!e.repeat) {
          toggleCrouch();
        }
        return;
      }
      if (e.code === 'ControlLeft' || e.code === 'ControlRight') {
        setCrouching(true);
        return;
      }

      // [R] 키: 곡괭이 스윙 & 봉인 블록 채굴 (홀드 시 연속 채굴 지원)
      if (e.code === 'KeyR' || e.key.toLowerCase() === 'r' || e.key === 'ㄱ') {
        e.preventDefault();
        const now = Date.now();
        if (now - lastMineTickRef.current >= 210) {
          lastMineTickRef.current = now;
          swingPickaxe();
        }
        return;
      }

      // [Z] 키: 공 [왈순] 강하게 차기 (멀리 있으면 눈앞 바닥에 소환)
      if (e.code === 'KeyZ' || e.key.toLowerCase() === 'z' || e.key === 'ㅋ') {
        e.preventDefault();
        if (!e.repeat) {
          useGameStore.getState().kickWalsunBall();
        }
        return;
      }

      if (
        e.code === 'KeyV' ||
        e.key.toLowerCase() === 'v' ||
        e.key === 'ㅍ' ||
        e.code === 'KeyE' ||
        e.key.toLowerCase() === 'e' ||
        e.key === 'ㄷ'
      ) {
        e.preventDefault();
        if (curState.hidingWardrobeId !== null) {
          curState.exitWardrobe();
          return;
        }
        const currentTarget = curState.nearbyInteractive;
        if (
          currentTarget &&
          ((currentTarget.blockEncased && currentTarget.blockEncased.hp > 0) ||
            currentTarget.type === 'MINEABLE_RUBBLE')
        ) {
          lastMineTickRef.current = Date.now();
          swingPickaxe(currentTarget.id);
          return;
        }
        if (currentTarget) {
          if (currentTarget.type === 'CRAFTING_MATERIAL' && !curState.isMuted) {
            soundService.playItemPickup();
          }
          interact();
          return;
        }
        if (
          curState.walsunBall.isOnMap &&
          Math.hypot(
            curState.walsunBall.x - curState.playerPos.x,
            curState.walsunBall.y - curState.playerPos.y
          ) <= 2.85
        ) {
          curState.kickWalsunBall();
          return;
        }
        if (e.code === 'KeyE' || e.key.toLowerCase() === 'e' || e.key === 'ㄷ') {
          openModal('ALTAR');
        }
      } else if (e.code === 'KeyC' || e.key.toLowerCase() === 'c' || e.key === 'ㅊ') {
        openModal('WORKBENCH');
      } else if (e.code === 'KeyB' || e.key.toLowerCase() === 'b' || e.key === 'ㅠ') {
        openModal('LIBRARY_BOOK');
      } else if (e.code === 'KeyI' || e.key.toLowerCase() === 'i' || e.key === 'ㅑ') {
        openModal('INVENTORY');
      } else if (e.code === 'KeyG' || e.key.toLowerCase() === 'g' || e.key === 'ㅎ') {
        if (!e.repeat) upgradePickaxe();
      } else if (e.code === 'KeyH' || e.key.toLowerCase() === 'h' || e.key === 'ㅗ') {
        if (!e.repeat) upgradeLantern();
      } else if (e.code === 'KeyT' || e.key.toLowerCase() === 't' || e.key === 'ㅅ') {
        if (!e.repeat) triggerRelicRadar();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysDown.delete(e.code);
      if (e.code === 'ControlLeft' || e.code === 'ControlRight') {
        setCrouching(false);
      }
    };

    const handleBlur = () => {
      keysDown.clear();
      isMouseMiningRef.current = false;
      mouseDragLookRef.current.active = false;
      setIsDragLooking(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [
    toggleCameraMode,
    triggerJump,
    triggerDash,
    setCrouching,
    toggleCrouch,
    interact,
    swingPickaxe,
    selectHotbarSlot,
    openModal,
    toggleMapExpanded,
    upgradePickaxe,
    upgradeLantern,
    triggerRelicRadar,
  ]);

  // 1인칭 3D 몰입 시점 & 2.5D 블록 월드 단일 고정밀 물리+렌더링 통합 루프 (VSync 동기화, 재시작 끊김 없음)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !hasWorldReady) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let prevPerfMs = performance.now();

    const render = () => {
      const nowPerf = performance.now();
      const dtSec = Math.min(0.05, Math.max(0.001, (nowPerf - prevPerfMs) / 1000));
      prevPerfMs = nowPerf;
      const nowMs = Date.now();

      // ── Step A: 프레임 동기화 물리·채굴·가상패드 통합 스텝 ──
      const preState = useGameStore.getState();
      const keysDown = keysDownRef.current;

      if (preState.activeModal !== 'NONE') {
        if (keysDown.size > 0) keysDown.clear();
        isMouseMiningRef.current = false;
      } else {
        if (keysDown.has('KeyR') || isMouseMiningRef.current) {
          if (nowMs - lastMineTickRef.current >= 240) {
            lastMineTickRef.current = nowMs;
            preState.swingPickaxe(hoveredObjRef.current?.id);
          }
        }

        const padMoving = virtualPadInput.dx !== 0 || virtualPadInput.dy !== 0;
        const wantSprint =
          keysDown.has('ShiftLeft') ||
          keysDown.has('ShiftRight') ||
          (padMoving && virtualPadInput.isSprinting);
        const prevX = preState.playerPos.x;
        const prevY = preState.playerPos.y;

        if (preState.cameraMode === 'FIRST_PERSON') {
          const turnDir =
            (keysDown.has('ArrowRight') ? 1 : 0) -
            (keysDown.has('ArrowLeft') ? 1 : 0) +
            virtualPadInput.turnDir;
          if (turnDir !== 0) {
            preState.rotatePlayerLook(turnDir * 2.15 * dtSec, 0);
          }

          const rawForward =
            (keysDown.has('KeyW') || keysDown.has('ArrowUp') ? 1 : 0) -
            (keysDown.has('KeyS') || keysDown.has('ArrowDown') ? 1 : 0) +
            (padMoving ? -virtualPadInput.dy : 0);
          const rawStrafe =
            (keysDown.has('KeyD') ? 1 : 0) -
            (keysDown.has('KeyA') ? 1 : 0) +
            (padMoving ? virtualPadInput.dx : 0);

          preState.stepPlayerPhysics({
            forward: Math.max(-1, Math.min(1, rawForward)),
            strafe: Math.max(-1, Math.min(1, rawStrafe)),
            wantSprint,
            dtSeconds: dtSec,
          });
        } else {
          let worldDx = padMoving ? virtualPadInput.dx : 0;
          let worldDy = padMoving ? virtualPadInput.dy : 0;
          if (keysDown.has('KeyW') || keysDown.has('ArrowUp')) worldDy -= 1;
          if (keysDown.has('KeyS') || keysDown.has('ArrowDown')) worldDy += 1;
          if (keysDown.has('KeyA') || keysDown.has('ArrowLeft')) worldDx -= 1;
          if (keysDown.has('KeyD') || keysDown.has('ArrowRight')) worldDx += 1;

          preState.stepPlayerPhysics({
            forward: 0,
            strafe: 0,
            worldDx,
            worldDy,
            wantSprint,
            dtSeconds: dtSec,
          });
        }

        const steppedState = useGameStore.getState();
        // 글리치 괴물 AI & 등불 안전지대 실시간 갱신 (지옥·멸망 난이도)
        steppedState.stepMonsterAI(dtSec);
        // 26번방 보상 공 [왈순] 드리블·슈팅·바운스·골 판정 물리 갱신
        steppedState.stepWalsunBallPhysics(dtSec);
        // 2인 협동 멀티플레이어 위치·월드·괴물 실시간 동기화
        steppedState.syncCoopPlayerState();

        const moved = Math.hypot(
          steppedState.playerPos.x - prevX,
          steppedState.playerPos.y - prevY
        );

        if (moved > 0.004 && steppedState.jumpOffsetZ <= 0.02) {
          const isFast =
            steppedState.motionState === 'SPRINT' || steppedState.motionState === 'DASH';
          const stepInterval = isFast
            ? 205
            : steppedState.isCrouching
            ? 430
            : steppedState.isExhausted
            ? 440
            : 330;

          if (nowMs - lastStepTimeRef.current > stepInterval) {
            lastStepTimeRef.current = nowMs;
            if (!steppedState.isMuted) {
              soundService.playFootstep(
                isFast ? 'SPRINT' : steppedState.isCrouching ? 'CROUCH' : 'WALK'
              );
            }
          }

          if (isFast && nowMs - lastDustTimeRef.current > 95) {
            lastDustTimeRef.current = nowMs;
            dustPuffsRef.current.push({
              x: prevX + (Math.random() - 0.5) * 0.25,
              y: prevY + (Math.random() - 0.5) * 0.25,
              bornAt: nowMs,
              size: steppedState.motionState === 'DASH' ? 7 : 5,
            });
          }
        }
      }

      // ── Step B: 물리 연산 직후 최신 스토어 스냅샷 직접 참조 ──
      const state = useGameStore.getState();
      const {
        roomLayout,
        currentStage,
        playerPos,
        playerFacing,
        cameraMode,
        playerYaw,
        playerPitch,
        stamina,
        maxStamina,
        isExhausted,
        staminaBuffUntil,
        motionState,
        isCrouching,
        jumpOffsetZ,
        landingDip,
        lastInteractAnimAt,
        lastInteractKind,
        nearbyInteractive,
        currentRoomName,
        session,
        selectedOutfit,
        altarSlots,
        lastAltarResult,
        isExitRoomUnlocked,
        isSecretRoom26Unlocked,
        selectedHotbarIndex,
        lastPickaxeSwingAt,
        lastBlockEffect,
        isMapExpanded,
        pickaxeTier,
        lanternTier,
        radarActiveUntil,
        litBrazierIds,
        monster,
        hidingWardrobeId,
        lastDamagedAt,
        isNearSafeLantern,
      } = state;
      const isBrightMap = getDifficultyConfig(session?.difficulty).isBrightMap;

      if (!roomLayout || !currentStage) {
        animId = requestAnimationFrame(render);
        return;
      }

      // 블록 타격 / 파괴 이벤트 시 3D 복셀 파편 파티클 즉시 스폰
      if (lastBlockEffect && lastBlockEffect.id !== processedEffectIdRef.current) {
        processedEffectIdRef.current = lastBlockEffect.id;
        const pal = getBlockPalette(lastBlockEffect.variant);
        const count = lastBlockEffect.broken ? 18 : 7;
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
          const speed = (lastBlockEffect.broken ? 1.8 : 0.95) * (0.45 + Math.random() * 0.85);
          particlesRef.current.push({
            x: lastBlockEffect.x + (Math.random() - 0.5) * 0.35,
            y: lastBlockEffect.y + (Math.random() - 0.5) * 0.35,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            vz: 2.2 + Math.random() * 2.4,
            z: 0.2,
            sizePx: lastBlockEffect.broken
              ? 5 + Math.floor(Math.random() * 4)
              : 4 + Math.floor(Math.random() * 3),
            color: pal.particles[i % pal.particles.length],
            bornAt: nowMs,
            lifeMs: lastBlockEffect.broken ? 560 + Math.random() * 240 : 320 + Math.random() * 140,
          });
        }
      }

      const width = viewportSizeRef.current.w;
      const height = viewportSizeRef.current.h;
      const lockedNow = isPointerLockedRef.current;
      // 모바일 좁은/터치 화면에서는 DPR을 1.5로 최적화해 1인칭 3D 프레임 속도 확보
      const maxDpr = width <= 768 ? 1.5 : 2;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);

      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      let facingAngle = -Math.PI / 2;
      if (playerFacing === 'DOWN') facingAngle = Math.PI / 2;
      if (playerFacing === 'RIGHT') facingAngle = 0;
      if (playerFacing === 'LEFT') facingAngle = Math.PI;

      const hasStageKey = Boolean(
        session?.inventory.some(
          (i) => i.itemType === 'KEY' && i.stageId === currentStage.stageId
        )
      );
      const puzzlePieceCount =
        session?.inventory.filter((i) => i.itemType === 'PUZZLE_PIECE').length ?? 0;

      if (cameraMode === 'FIRST_PERSON') {
        ctx.imageSmoothingEnabled = true;
        renderFirstPersonScene({
          ctx,
          width,
          height,
          nowMs,
          dtSec,
          roomLayout,
          playerPos,
          playerYaw,
          playerPitch,
          motionState,
          isCrouching,
          isExhausted,
          stamina,
          maxStamina,
          staminaBuffUntil,
          jumpOffsetZ,
          landingDip,
          nearbyInteractive,
          hoveredObjectId: hoveredObjRef.current?.id ?? null,
          altarSlots,
          isExitRoomUnlocked,
          isSecretRoom26Unlocked,
          puzzlePieceCount,
          characterGender: session?.characterGender ?? 'MALE',
          characterOutfit: session?.outfit ?? selectedOutfit,
          hasStageKey,
          lastPickaxeSwingAt,
          lastInteractAnimAt,
          lastInteractKind,
          lastBlockEffect,
          isPointerLocked: lockedNow,
          pickaxeTier,
          lanternTier,
          isHoldingLantern: selectedHotbarIndex === 1,
          dominantHand: state.dominantHand,
          radarActiveUntil,
          litBrazierIds,
          isBrightMap,
          monster,
          remotePartner: state.remotePartner,
          coopPings: state.coopPings,
          walsunBall: state.walsunBall,
          walsunImage: walsunImgRef.current,
          hidingWardrobeId,
          lastDamagedAt,
          isNearSafeLantern,
          rig: fpRigRef.current,
          drawMedallionEmblem: drawFirstPersonMedallionEmblem,
        });

        // 마우스 커서 모드일 때 원거리/주변 3D 오브젝트 호버 시 라벨 표시
        if (
          !lockedNow &&
          hoveredObjRef.current &&
          hoveredObjRef.current.id !== nearbyInteractive?.id
        ) {
          const hObj = hoveredObjRef.current;
          const distM = hObj.bounds
            ? distanceToRectMeters(playerPos.x, playerPos.y, hObj.bounds)
            : playerPos.distanceTo(hObj.position);
          const inRange = distM <= hObj.interactionDistanceMeters + 0.75;
          const safeHoverName =
            hObj.type === 'HISTORICAL_OBJECT'
              ? hObj.blockEncased && hObj.blockEncased.hp > 0
                ? getBlockDisplayName(hObj.blockEncased.variant)
                : getMaskedHistoricalTitle(
                    (hObj.data as { category?: string } | undefined)?.category
                  )
              : hObj.name;
          const hoverText = inRange
            ? `클릭하여 조사: ${safeHoverName}`
            : `${safeHoverName} (${distM.toFixed(1)}m · 가까이 접근 필요)`;

          ctx.save();
          ctx.font = '600 11.5px "Pretendard Variable", sans-serif';
          const tw = ctx.measureText(hoverText).width;
          const bx = Math.round(width * 0.5 - tw * 0.5 - 12);
          const by = 48;
          ctx.fillStyle = 'rgba(12, 12, 18, 0.88)';
          ctx.strokeStyle = inRange ? '#F3DFA2' : 'rgba(185, 154, 94, 0.35)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(bx, by, tw + 24, 24, 6);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = inRange ? '#FFF3C4' : '#B5AEA0';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(hoverText, width * 0.5, by + 12);
          ctx.restore();
        }
      } else {
        ctx.imageSmoothingEnabled = false;

      // 걷기 보폭 애니메이션 위상 업데이트
      const movedDist = Math.hypot(
        playerPos.x - prevPosRef.current.x,
        playerPos.y - prevPosRef.current.y
      );
      if (movedDist > 0.005) {
        walkPhaseRef.current += movedDist * 3.8;
      }
      prevPosRef.current = { x: playerPos.x, y: playerPos.y };

      const PPM = 36.0; // 1m = 36px = 1 Voxel Block!
      const viewW = width / PPM;
      const viewH = height / PPM;

      const maxCamX = Math.max(0, roomLayout.mapWidthMeters - viewW);
      const maxCamY = Math.max(0, roomLayout.mapHeightMeters - viewH);
      const targetCamX = Math.max(0, Math.min(maxCamX, playerPos.x - viewW / 2));
      const targetCamY = Math.max(0, Math.min(maxCamY, playerPos.y - viewH / 2));

      if (Math.hypot(targetCamX - cameraRef.current.x, targetCamY - cameraRef.current.y) > 18) {
        cameraRef.current.x = targetCamX;
        cameraRef.current.y = targetCamY;
      } else {
        const camLerp = 1 - Math.exp(-15 * dtSec);
        cameraRef.current.x += (targetCamX - cameraRef.current.x) * camLerp;
        cameraRef.current.y += (targetCamY - cameraRef.current.y) * camLerp;
      }

      const camX = cameraRef.current.x;
      const camY = cameraRef.current.y;

      const toScreenX = (mX: number) => (mX - camX) * PPM;
      const toScreenY = (mY: number) => (mY - camY) * PPM;

      // 1. 베드락(기반암) 심연 배경 클리어
      ctx.fillStyle = '#07070B';
      ctx.fillRect(0, 0, width, height);

      // 2. 건물 전체 하부 심층암(Deepslate) 기단
      const mapScrX = toScreenX(2.2);
      const mapScrY = toScreenY(2.2);
      const mapScrW = (roomLayout.mapWidthMeters - 4.4) * PPM;
      const mapScrH = (roomLayout.mapHeightMeters - 4.4) * PPM;
      ctx.fillStyle = '#101118';
      ctx.fillRect(mapScrX, mapScrY, mapScrW, mapScrH);

      // 3. 미궁 회랑(Corridors) & 중앙 로비 마인크래프트 석재 벽돌 블록 타일
      if (roomLayout.corridors) {
        ctx.save();
        for (const corr of roomLayout.corridors) {
          const cx = toScreenX(corr.x);
          const cy = toScreenY(corr.y);
          const cw = corr.w * PPM;
          const ch = corr.h * PPM;

          if (cx + cw < -40 || cx > width + 40 || cy + ch < -40 || cy > height + 40) {
            continue;
          }

          if (corr.isLobby) {
            // 로비 흑요석 타일 바닥
            ctx.fillStyle = '#171520';
            ctx.fillRect(cx, cy, cw, ch);

            // 황실 진홍 양털(Crimson Wool) & 금블록 테두리 카펫
            const pad = 1.35 * PPM;
            if (cw > pad * 2) {
              ctx.fillStyle = '#3B171C';
              ctx.fillRect(cx + pad, cy + 10, cw - pad * 2, ch - 20);
              ctx.strokeStyle = '#D6AD60';
              ctx.lineWidth = 2;
              ctx.strokeRect(cx + pad, cy + 10, cw - pad * 2, ch - 20);
              ctx.strokeStyle = 'rgba(246, 224, 150, 0.25)';
              ctx.lineWidth = 1;
              ctx.strokeRect(cx + pad + 5, cy + 15, cw - pad * 2 - 10, ch - 30);
            }

            // 로비 중앙 픽셀 블록 인장(Chiseled Gold Block Seal)
            const lcx = Math.round(toScreenX(corr.x + corr.w / 2));
            const lcy = Math.round(toScreenY(corr.y + corr.h * 0.62));
            ctx.strokeStyle = 'rgba(214, 173, 96, 0.36)';
            ctx.lineWidth = 2;
            ctx.strokeRect(lcx - 24, lcy - 24, 48, 48);
            ctx.strokeRect(lcx - 14, lcy - 14, 28, 28);
            ctx.fillStyle = 'rgba(214, 173, 96, 0.22)';
            ctx.fillRect(lcx - 5, lcy - 5, 10, 10);
          } else {
            // 미궁 심층암 벽돌(Deepslate Bricks) 1m 블록 그리드
            ctx.fillStyle = '#151722';
            ctx.fillRect(cx, cy, cw, ch);

            ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
            ctx.lineWidth = 1;
            const blockPx = 1.0 * PPM;
            const startGridX = Math.floor(corr.x) * PPM - camX * PPM;
            const startGridY = Math.floor(corr.y) * PPM - camY * PPM;

            ctx.save();
            ctx.beginPath();
            ctx.rect(cx, cy, cw, ch);
            ctx.clip();

            for (let gx = startGridX; gx < cx + cw; gx += blockPx) {
              ctx.beginPath();
              ctx.moveTo(gx, cy);
              ctx.lineTo(gx, cy + ch);
              ctx.stroke();
            }
            for (let gy = startGridY; gy < cy + ch; gy += blockPx) {
              ctx.beginPath();
              ctx.moveTo(cx, gy);
              ctx.lineTo(cx + cw, gy);
              ctx.stroke();
            }
            ctx.restore();
          }
        }
        ctx.restore();
      }

      // 3-B. 9번방·14번방 사이 복도 잔디 축구 피치 & 왈순 골대 렌더링
      if (roomLayout.soccerGoal) {
        const g = roomLayout.soccerGoal;
        const px = toScreenX(g.pitchX);
        const py = toScreenY(g.pitchY);
        const pw = g.pitchW * PPM;
        const ph = g.pitchH * PPM;
        if (px + pw >= -80 && px <= width + 80 && py + ph >= -80 && py <= height + 80) {
          ctx.save();
          // 교차 줄무늬 에메랄드 잔디 피치
          const stripeCount = 8;
          const stripeW = pw / stripeCount;
          for (let s = 0; s < stripeCount; s++) {
            ctx.fillStyle = s % 2 === 0 ? '#184A32' : '#1D583C';
            ctx.fillRect(px + s * stripeW, py, stripeW + 1, ph);
          }

          // 흰색 경기장 외곽선 & 페널티 박스 & 페널티 스팟
          ctx.strokeStyle = 'rgba(247, 250, 252, 0.85)';
          ctx.lineWidth = 2.4;
          ctx.strokeRect(px + 2, py + 2, pw - 4, ph - 4);

          const gx = toScreenX(g.x);
          const gy = toScreenY(g.y);
          const gw = g.w * PPM;
          const gh = g.h * PPM;

          // 페널티 박스
          ctx.strokeRect(gx - 8.5 * PPM, gy - 1.4 * PPM, 8.5 * PPM, gh + 2.8 * PPM);
          // 페널티 스팟
          const spotX = toScreenX(g.penaltySpotX);
          const spotY = toScreenY(g.penaltySpotY);
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(spotX, spotY, 5, 0, Math.PI * 2);
          ctx.fill();

          // 골대 내부 어두운 그물 바닥 & 체크무늬 네트
          ctx.fillStyle = 'rgba(10, 22, 18, 0.52)';
          ctx.fillRect(gx, gy, gw, gh);
          ctx.strokeStyle = 'rgba(237, 242, 247, 0.42)';
          ctx.lineWidth = 1.1;
          for (let nx = gx + 12; nx < gx + gw; nx += 14) {
            ctx.beginPath();
            ctx.moveTo(nx, gy);
            ctx.lineTo(nx, gy + gh);
            ctx.stroke();
          }
          for (let ny = gy + 12; ny < gy + gh; ny += 14) {
            ctx.beginPath();
            ctx.moveTo(gx, ny);
            ctx.lineTo(gx + gw, ny);
            ctx.stroke();
          }

          // 흰색 골대 프레임 (서쪽 입구 개방, 북·남·동측 골대 바)
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(gx, gy);
          ctx.lineTo(gx + gw, gy);
          ctx.lineTo(gx + gw, gy + gh);
          ctx.lineTo(gx, gy + gh);
          ctx.stroke();

          // 골라인 점선
          ctx.strokeStyle = '#FAF089';
          ctx.lineWidth = 2;
          ctx.setLineDash([7, 5]);
          ctx.beginPath();
          ctx.moveTo(gx, gy);
          ctx.lineTo(gx, gy + gh);
          ctx.stroke();
          ctx.setLineDash([]);

          // 양쪽 골포스트 원형 기둥
          for (const pyPost of [gy, gy + gh]) {
            ctx.fillStyle = '#FFFFFF';
            ctx.strokeStyle = '#1A202C';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(gx, pyPost, 7, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }

          // 골대 라벨
          ctx.font = '700 11px DungGeunMo, monospace';
          const goalTitle =
            state.walsunBall.goalCount > 0
              ? `⚽ 왈순 골대 · ${state.walsunBall.goalCount}골 🎆`
              : '⚽ 왈순 골대 (골 시 폭죽!)';
          const gtw = ctx.measureText(goalTitle).width + 14;
          ctx.fillStyle = 'rgba(10, 26, 20, 0.9)';
          ctx.strokeStyle = '#68D391';
          ctx.lineWidth = 1.4;
          ctx.fillRect(Math.round(gx + gw * 0.5 - gtw * 0.5), gy - 26, gtw, 20);
          ctx.strokeRect(Math.round(gx + gw * 0.5 - gtw * 0.5), gy - 26, gtw, 20);
          ctx.fillStyle = '#FAF089';
          ctx.textAlign = 'center';
          ctx.fillText(goalTitle, Math.round(gx + gw * 0.5), gy - 12);
          ctx.restore();
        }
      }

      // 4. 밀실(Rooms) 블록 바닥, 감압판 문지방 & 블록 가구 렌더링
      if (roomLayout.rooms) {
        for (const room of roomLayout.rooms) {
          const rx = toScreenX(room.x);
          const ry = toScreenY(room.y);
          const rw = room.w * PPM;
          const rh = room.h * PPM;

          if (rx + rw < -60 || rx > width + 60 || ry + rh < -60 || ry > height + 60) {
            continue;
          }

          ctx.save();

          // 밀실 고유 블록 바닥 톤
          ctx.fillStyle = room.bgTileColor;
          ctx.fillRect(rx, ry, rw, rh);

          // 1m × 1m 마인크래프트 판자/석재 블록 격자
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
          ctx.lineWidth = 1;
          const tileSize = 1.0 * PPM;
          for (let tx = rx; tx < rx + rw; tx += tileSize) {
            ctx.beginPath();
            ctx.moveTo(tx, ry);
            ctx.lineTo(tx, ry + rh);
            ctx.stroke();
          }
          for (let ty = ry; ty < ry + rh; ty += tileSize) {
            ctx.beginPath();
            ctx.moveTo(rx, ty);
            ctx.lineTo(rx + rw, ty);
            ctx.stroke();
          }

          // 내측 조각된 금빛 블록 라인 (열쇠 잠금 출구실은 잠금/개방 상태별 강조 테두리)
          ctx.strokeStyle = room.isLockedExitRoom
            ? isExitRoomUnlocked
              ? 'rgba(104, 211, 145, 0.52)'
              : 'rgba(236, 201, 75, 0.45)'
            : 'rgba(200, 168, 107, 0.2)';
          ctx.lineWidth = room.isLockedExitRoom ? 2.5 : 2;
          ctx.strokeRect(rx + 4, ry + 4, rw - 8, rh - 8);

          // 바닥 석판 각인 워터마크 (픽셀 타이포그래피 + 방별 고유 가로×세로·면적 표기)
          const cleanRoomTitle = room.shortLabel.replace(/^[①-⑳]\s*/, '');
          const roomCode = `CHAMBER ${String(room.roomNumber).padStart(2, '0')}`;
          const roomDimText = `${room.w}m × ${room.h}m  ·  ${(room.w * room.h).toLocaleString()}㎡`;
          ctx.textAlign = 'center';
          ctx.font = '700 11px Silkscreen, DungGeunMo, monospace';
          ctx.fillStyle = 'rgba(212, 180, 117, 0.18)';
          ctx.fillText(roomCode, rx + rw / 2, ry + rh / 2 - 14);
          ctx.font = '700 16px DungGeunMo, monospace';
          ctx.fillStyle = 'rgba(244, 240, 232, 0.13)';
          ctx.fillText(cleanRoomTitle, rx + rw / 2, ry + rh / 2 + 6);
          ctx.font = '700 11px Silkscreen, DungGeunMo, monospace';
          ctx.fillStyle = 'rgba(200, 168, 107, 0.22)';
          ctx.fillText(roomDimText, rx + rw / 2, ry + rh / 2 + 24);
          if (room.isLockedExitRoom) {
            ctx.font = '700 11px DungGeunMo, monospace';
            ctx.fillStyle = isExitRoomUnlocked
              ? 'rgba(104, 211, 145, 0.36)'
              : 'rgba(236, 201, 75, 0.34)';
            ctx.fillText(
              isExitRoomUnlocked ? '🔓 열쇠 개방 완료 · 탈출 출구 활성' : '🔒 열쇠로 여는 전용 출구실',
              rx + rw / 2,
              ry + rh / 2 + 42
            );
          } else if (room.isLockedSecretRoom) {
            ctx.font = '700 11px DungGeunMo, monospace';
            ctx.fillStyle = isSecretRoom26Unlocked
              ? 'rgba(104, 211, 145, 0.42)'
              : 'rgba(214, 188, 250, 0.42)';
            ctx.fillText(
              isSecretRoom26Unlocked
                ? '🔓 26번 비밀의 방 개방 완료'
                : `🧩 퍼즐 4조각 봉인 (${puzzlePieceCount}/4)`,
              rx + rw / 2,
              ry + rh / 2 + 42
            );
          }

          // 출입문 문지방 (마인크래프트 석재 감압판 스타일 + 도트 횃불)
          const roomDoors = room.doors && room.doors.length > 0 ? room.doors : [room.door];
          for (const d of roomDoors) {
            if (d.crouchOnly) continue;
            const dxScr = toScreenX(d.x);
            const dyScr = toScreenY(d.y);
            const dwScr = d.w * PPM;
            const dhScr = d.h * PPM;

            ctx.fillStyle = '#2A2838';
            ctx.fillRect(dxScr, dyScr, dwScr, dhScr);
            ctx.strokeStyle = '#C8A86B';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(dxScr + 2, dyScr + 2, dwScr - 4, dhScr - 4);

            const dcx = dxScr + dwScr / 2;
            const dcy = dyScr + dhScr / 2;

            // 문 양옆에 작은 벽면 도트 횃불 배치
            if (d.side === 'EAST' || d.side === 'WEST') {
              drawPixelTorch(ctx, dcx, dyScr - 6, nowMs, room.roomNumber || 1);
            } else {
              drawPixelTorch(ctx, dxScr - 6, dcy, nowMs, room.roomNumber || 1);
            }

            ctx.save();
            ctx.translate(dcx, dcy);
            if (d.side === 'EAST' || d.side === 'WEST') {
              ctx.rotate(-Math.PI / 2);
            }
            ctx.font = '700 9.5px DungGeunMo, monospace';
            ctx.fillStyle = '#F3DFA2';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(`${String(room.roomNumber).padStart(2, '0')} · ${cleanRoomTitle}`, 0, 0);
            ctx.restore();
          }

          // 블록 스타일 가구 렌더링 + 마인크래프트 타겟팅 테두리
          for (const furn of room.furniture) {
            const fx = toScreenX(furn.x);
            const fy = toScreenY(furn.y);
            const fw = furn.w * PPM;
            const fh = furn.h * PPM;
            drawBlockFurniture(ctx, furn, fx, fy, fw, fh);
            if (nearbyInteractive?.id === furn.id) {
              ctx.save();
              ctx.strokeStyle = '#FFF3C4';
              ctx.lineWidth = 2;
              ctx.strokeRect(fx - 3, fy - 3, fw + 6, fh + 6);
              ctx.restore();
            }
          }

          ctx.restore();
        }
      }

      // 4-B. 중앙 복도 및 현관 로비 배치 블록 가구 렌더링
      if (roomLayout.corridorFurniture) {
        ctx.save();
        for (const furn of roomLayout.corridorFurniture) {
          const fx = toScreenX(furn.x);
          const fy = toScreenY(furn.y);
          const fw = furn.w * PPM;
          const fh = furn.h * PPM;
          drawBlockFurniture(ctx, furn, fx, fy, fw, fh);
          if (nearbyInteractive?.id === furn.id) {
            ctx.strokeStyle = '#FFF3C4';
            ctx.lineWidth = 2;
            ctx.strokeRect(fx - 3, fy - 3, fw + 6, fh + 6);
          }
        }
        ctx.restore();
      }

      // 5. 3D 입체 석재 벽돌 블록 벽체(Walls) 렌더링 + 봉인 출구실 잠금문
      if (roomLayout.walls) {
        ctx.save();

        // Pass 1: 벽체 투사 그림자
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        for (const w of roomLayout.walls) {
          const wx = toScreenX(w.x);
          const wy = toScreenY(w.y);
          const ww = w.w * PPM;
          const wh = w.h * PPM;
          if (wx + ww < -30 || wx > width + 30 || wy + wh < -30 || wy > height + 30) continue;
          ctx.fillRect(wx + 4, wy + 7, ww, wh);
        }

        // Pass 2: 마인크래프트 석재 벽돌(Stone Bricks) 상단 + 정면 입체 단면
        for (const w of roomLayout.walls) {
          const wx = Math.round(toScreenX(w.x));
          const wy = Math.round(toScreenY(w.y));
          const ww = Math.max(4, Math.round(w.w * PPM));
          const wh = Math.max(4, Math.round(w.h * PPM));

          if (wx + ww < -30 || wx > width + 30 || wy + wh < -30 || wy > height + 30) {
            continue;
          }

          if (w.kind === 'BLOCKADE') {
            // 철창 블록(Iron Bars) + 레드스톤 봉인 코어
            ctx.fillStyle = '#2B1416';
            ctx.fillRect(wx, wy, ww, wh);
            ctx.fillStyle = '#718096';
            if (ww >= wh) {
              for (let bx = wx + 4; bx < wx + ww - 2; bx += 8) {
                ctx.fillRect(bx, wy + 1, 3, wh - 2);
              }
            } else {
              for (let by = wy + 4; by < wy + wh - 2; by += 8) {
                ctx.fillRect(wx + 1, by, ww - 2, 3);
              }
            }
            ctx.strokeStyle = '#E53E3E';
            ctx.lineWidth = 1.6;
            ctx.strokeRect(wx, wy, ww, wh);
            const bcx = Math.round(wx + ww / 2);
            const bcy = Math.round(wy + wh / 2);
            ctx.fillStyle = '#E53E3E';
            ctx.fillRect(bcx - 5, bcy - 5, 10, 10);
          } else if (w.kind === 'LOW_ARCH') {
            // 숙이기 전용 낮은 석조 아치 상인방 (숙이면 통과 가능 · 반투명 천장 아치 + 에메랄드 안내 표시)
            ctx.save();
            ctx.fillStyle = isCrouching
              ? 'rgba(42, 74, 66, 0.54)'
              : 'rgba(54, 72, 68, 0.88)';
            ctx.fillRect(wx, wy, ww, wh);

            // 낮은 통로 천장 들보 사선 줄무늬
            ctx.fillStyle = isCrouching
              ? 'rgba(127, 216, 162, 0.28)'
              : 'rgba(246, 224, 94, 0.24)';
            if (ww >= wh) {
              for (let bx = wx + 6; bx < wx + ww - 6; bx += 14) {
                ctx.fillRect(bx, wy + 2, 6, Math.max(2, wh - 4));
              }
            } else {
              for (let by = wy + 6; by < wy + wh - 6; by += 14) {
                ctx.fillRect(wx + 2, by, Math.max(2, ww - 4), 6);
              }
            }

            ctx.strokeStyle = isCrouching ? '#7FD8A2' : '#F6E05E';
            ctx.lineWidth = 1.8;
            ctx.setLineDash([5, 3]);
            ctx.strokeRect(wx, wy, ww, wh);
            ctx.setLineDash([]);

            // 중앙 '⬇ 숙이기 [X]' 안내 라벨
            const acx = Math.round(wx + ww / 2);
            const acy = Math.round(wy + wh / 2);
            ctx.translate(acx, acy);
            if (wh > ww) {
              ctx.rotate(-Math.PI / 2);
            }
            ctx.font = '700 9.5px DungGeunMo, monospace';
            const tag = isCrouching ? '⬇ 통과 [숙임]' : '⬇ 숙이기 [X]';
            const tagW = ctx.measureText(tag).width + 10;
            ctx.fillStyle = 'rgba(10, 14, 18, 0.86)';
            ctx.fillRect(-tagW / 2, -8, tagW, 16);
            ctx.fillStyle = isCrouching ? '#7FD8A2' : '#FAF089';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(tag, 0, 0.5);
            ctx.restore();
          } else {
            const isInternal = w.kind === 'INTERNAL';
            // 하단 입체 단면
            ctx.fillStyle = isInternal ? '#14151E' : '#0E0F17';
            ctx.fillRect(wx, wy + 4, ww, wh);

            // 상단 석재 벽돌 면
            ctx.fillStyle = isInternal ? '#262838' : '#1E202D';
            ctx.fillRect(wx, wy, ww, wh);

            // 좌상단 픽셀 베벨 하이라이트
            ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
            ctx.fillRect(wx + 1, wy + 1, Math.max(1, ww - 2), 2);

            // 1m 간격 블록 줄눈(Block Seams)
            ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
            if (ww >= wh) {
              for (let sx = wx + PPM; sx < wx + ww - 4; sx += PPM) {
                ctx.fillRect(Math.round(sx), wy + 1, 2, wh - 2);
              }
            } else {
              for (let sy = wy + PPM; sy < wy + wh - 4; sy += PPM) {
                ctx.fillRect(wx + 1, Math.round(sy), ww - 2, 2);
              }
            }

            ctx.strokeStyle = isInternal ? '#6B5A3E' : '#8F7649';
            ctx.lineWidth = 1.4;
            ctx.strokeRect(wx, wy, ww, wh);
          }
        }

        // 봉인 출구실 잠금 철문 블록 (열쇠 해금 전에는 금장 철문 블록, 해금 후에는 개방된 에메랄드 문지방)
        if (roomLayout.exitDoorBounds) {
          const d = roomLayout.exitDoorBounds;
          const dx = Math.round(toScreenX(d.x));
          const dy = Math.round(toScreenY(d.y));
          const dw = Math.round(d.w * PPM);
          const dh = Math.max(12, Math.round(d.h * PPM));
          const isDoorTargeted = nearbyInteractive?.id === 'EXIT_ROOM_DOOR';

          if (!isExitRoomUnlocked) {
            ctx.fillStyle = '#3B2818';
            ctx.fillRect(dx, dy, dw, dh);
            ctx.strokeStyle = isDoorTargeted ? '#FFF3C4' : '#ECC94B';
            ctx.lineWidth = isDoorTargeted ? 2.8 : 2;
            ctx.strokeRect(dx, dy, dw, dh);
            if (isDoorTargeted) {
              ctx.strokeStyle = 'rgba(250, 240, 137, 0.72)';
              ctx.lineWidth = 1.6;
              ctx.strokeRect(dx - 4, dy - 4, dw + 8, dh + 8);
            }
            for (let bx = dx + 10; bx < dx + dw - 6; bx += 14) {
              ctx.fillStyle = '#ECC94B';
              ctx.fillRect(bx, dy + 3, 4, dh - 6);
            }
            ctx.font = '700 10px DungGeunMo, monospace';
            ctx.fillStyle = '#FFF3C4';
            ctx.textAlign = 'center';
            ctx.fillText('🔒 열쇠로 여는 출구실 잠금문 [V]', dx + dw / 2, dy - 6);
          } else {
            ctx.fillStyle = 'rgba(72, 187, 120, 0.24)';
            ctx.fillRect(dx, dy, dw, dh);
            ctx.strokeStyle = '#68D391';
            ctx.lineWidth = 1.8;
            ctx.strokeRect(dx + 1, dy + 1, dw - 2, dh - 2);
            ctx.font = '700 9.5px DungGeunMo, monospace';
            ctx.fillStyle = '#9AE6B4';
            ctx.textAlign = 'center';
            ctx.fillText('🔓 출구실 개방됨 · 내부 출구 진입', dx + dw / 2, dy - 6);
          }
        }

        // 26번 비밀의 방 퍼즐 봉인문 (퍼즐 4조각 소켓 4칸 점등 표시!)
        if (roomLayout.secretRoomDoorBounds) {
          const sd = roomLayout.secretRoomDoorBounds;
          const sdx = Math.round(toScreenX(sd.x));
          const sdy = Math.round(toScreenY(sd.y));
          const sdw = Math.round(sd.w * PPM);
          const sdh = Math.max(12, Math.round(sd.h * PPM));
          const isSecretDoorTargeted = nearbyInteractive?.id === 'SECRET_ROOM_26_DOOR';

          if (!isSecretRoom26Unlocked) {
            ctx.fillStyle = '#2B1840';
            ctx.fillRect(sdx, sdy, sdw, sdh);
            ctx.strokeStyle = isSecretDoorTargeted
              ? '#FFF3C4'
              : puzzlePieceCount >= 4
              ? '#F6E05E'
              : '#B794F4';
            ctx.lineWidth = isSecretDoorTargeted ? 2.8 : 2;
            ctx.strokeRect(sdx, sdy, sdw, sdh);

            // 퍼즐 4조각 소켓 LED (수집한 조각 수만큼 황금빛 점등)
            const slotSpacing = Math.floor((sdw - 24) / 4);
            for (let s = 0; s < 4; s++) {
              const filled = s < puzzlePieceCount;
              ctx.fillStyle = filled ? '#F6E05E' : 'rgba(183, 148, 244, 0.28)';
              ctx.fillRect(sdx + 12 + s * slotSpacing, sdy + 4, Math.max(8, slotSpacing - 8), sdh - 8);
            }

            ctx.font = '700 10px DungGeunMo, monospace';
            ctx.fillStyle = puzzlePieceCount >= 4 ? '#FAF089' : '#E9D8FD';
            ctx.textAlign = 'center';
            ctx.fillText(
              puzzlePieceCount >= 4
                ? '🧩 26번방 비밀의 방 개방 가능 [V] (4/4)'
                : `🔒 26번방 비밀의 방 (퍼즐 ${puzzlePieceCount}/4)`,
              sdx + sdw / 2,
              sdy - 6
            );
          } else {
            ctx.fillStyle = 'rgba(183, 148, 244, 0.22)';
            ctx.fillRect(sdx, sdy, sdw, sdh);
            ctx.strokeStyle = '#D6BCFA';
            ctx.lineWidth = 1.8;
            ctx.strokeRect(sdx + 1, sdy + 1, sdw - 2, sdh - 2);
            ctx.font = '700 9.5px DungGeunMo, monospace';
            ctx.fillStyle = '#E9D8FD';
            ctx.textAlign = 'center';
            ctx.fillText('🔓 26번 비밀의 방 개방됨', sdx + sdw / 2, sdy - 6);
          }
        }

        ctx.restore();
      }

      // 6. 5대 핵심 건축 지물(Landmarks) 마인크래프트 블록 구조물 렌더링
      const occupiedCount = altarSlots.filter((s) => s !== null).length;
      const pulse = 0.5 + 0.5 * Math.sin(nowMs * 0.004);
      const altarCleared = lastAltarResult?.isFullyCorrect ?? false;

      // [6-1] 중앙 제단홀 — 10슬롯 시대 복원 대제단 (흑요석·금블록 계단 제단 + 사각 화롯불 + 10개 블록 소켓)
      {
        const ax = Math.round(toScreenX(roomLayout.altarPos.x));
        const ay = Math.round(toScreenY(roomLayout.altarPos.y));
        ctx.save();

        const aGlow = ctx.createRadialGradient(ax, ay, 8, ax, ay, 115);
        aGlow.addColorStop(0, `rgba(205, 168, 98, ${(0.18 + pulse * 0.06).toFixed(3)})`);
        aGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = aGlow;
        ctx.fillRect(ax - 115, ay - 115, 230, 230);

        // 하부 흑요석 계단 블록 기단
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillRect(ax - 102, ay - 24, 208, 56);

        ctx.fillStyle = '#181424';
        ctx.strokeStyle = '#8F7649';
        ctx.lineWidth = 2;
        ctx.fillRect(ax - 104, ay - 29, 208, 58);
        ctx.strokeRect(ax - 104, ay - 29, 208, 58);

        // 내측 조각된 흑요석 상판
        ctx.fillStyle = '#241E34';
        ctx.strokeStyle = '#ECC94B';
        ctx.lineWidth = 1.5;
        ctx.fillRect(ax - 96, ay - 22, 192, 44);
        ctx.strokeRect(ax - 96, ay - 22, 192, 44);

        // 좌우 네더랙/금블록 사각 화로(Block Braziers)
        for (const side of [-84, 84]) {
          ctx.fillStyle = '#3B2818';
          ctx.strokeStyle = '#ECC94B';
          ctx.fillRect(ax + side - 6, ay - 6, 12, 12);
          ctx.strokeRect(ax + side - 6, ay - 6, 12, 12);

          const flameSz = pulse > 0.5 ? 6 : 4;
          ctx.fillStyle = '#ED8936';
          ctx.fillRect(ax + side - 4, ay - 4, 8, 8);
          ctx.fillStyle = '#FAF089';
          ctx.fillRect(ax + side - flameSz / 2, ay - flameSz / 2, flameSz, flameSz);
        }

        // 10개 유물 봉안 블록 슬롯 (엔더 포털 프레임 감성의 사각 소켓)
        const startX = ax - 72.6;
        for (let i = 0; i < 10; i++) {
          const sx = Math.round(startX + i * 14.8);
          const sy = ay + 2;
          const filled = altarSlots[i] !== null;

          ctx.fillStyle = filled ? '#276749' : '#12101B';
          ctx.strokeStyle = filled ? '#68D391' : '#74603E';
          ctx.lineWidth = 1.4;
          ctx.fillRect(sx, sy, 12, 13);
          ctx.strokeRect(sx, sy, 12, 13);

          if (filled) {
            ctx.fillStyle = '#9AE6B4';
            ctx.fillRect(sx + 3, sy + 4, 6, 5);
          }
        }

        ctx.font = '700 10px DungGeunMo, monospace';
        ctx.fillStyle = '#FFF3C4';
        ctx.textAlign = 'center';
        ctx.fillText(`시대 복원 대제단  ·  봉안 ${occupiedCount} / 10 [V]`, ax, ay - 8);
        ctx.restore();
      }

      // [6-2] 과학·공작실 — 마인크래프트 조합대(Crafting Table) 패턴 도구 제작대
      {
        const wx = Math.round(toScreenX(roomLayout.workbenchPos.x));
        const wy = Math.round(toScreenY(roomLayout.workbenchPos.y));
        ctx.save();

        ctx.fillStyle = 'rgba(0,0,0,0.56)';
        ctx.fillRect(wx - 50, wy - 22, 106, 56);

        // 참나무 조합대 상판
        ctx.fillStyle = '#6B4423';
        ctx.strokeStyle = '#09090D';
        ctx.lineWidth = 2;
        ctx.fillRect(wx - 52, wy - 28, 104, 56);
        ctx.strokeRect(wx - 52, wy - 28, 104, 56);
        ctx.fillStyle = '#8C5B32';
        ctx.fillRect(wx - 50, wy - 26, 100, 3);

        // 좌측: 마인크래프트 3×3 제작 격자(Crafting Grid) 도트 무늬!
        const gx0 = wx - 40;
        const gy0 = wy - 19;
        ctx.fillStyle = '#3D2412';
        ctx.fillRect(gx0 - 2, gy0 - 2, 34, 34);
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 3; c++) {
            ctx.fillStyle = '#A67244';
            ctx.fillRect(gx0 + c * 11, gy0 + r * 11, 9, 9);
          }
        }

        // 우측: 펼쳐진 청사진 도면 + 공구 도트
        ctx.fillStyle = '#1A365D';
        ctx.strokeStyle = '#63B3ED';
        ctx.lineWidth = 1.2;
        ctx.fillRect(wx + 2, wy - 18, 40, 28);
        ctx.strokeRect(wx + 2, wy - 18, 40, 28);
        ctx.fillStyle = '#ECC94B';
        ctx.fillRect(wx + 14, wy - 8, 16, 3);
        ctx.fillRect(wx + 20, wy - 13, 4, 13);

        ctx.font = '700 10.5px DungGeunMo, monospace';
        ctx.fillStyle = '#9AE6B4';
        ctx.textAlign = 'center';
        ctx.fillText('도구 제작대 [V]', wx, wy + 24);
        ctx.restore();
      }

      // [6-3] 도서관 최심부 — 금간 심층암(Cracked Deepslate) 협소한 틈새 블록
      {
        const nx = Math.round(toScreenX(roomLayout.narrowGapPos.x));
        const ny = Math.round(toScreenY(roomLayout.narrowGapPos.y));
        ctx.save();

        ctx.fillStyle = '#23242E';
        ctx.strokeStyle = '#09090D';
        ctx.lineWidth = 2;
        ctx.fillRect(nx - 42, ny - 22, 84, 44);
        ctx.strokeRect(nx - 42, ny - 22, 84, 44);

        // 계단식 도트 균열 구멍
        ctx.fillStyle = '#050508';
        ctx.fillRect(nx - 26, ny - 6, 52, 8);
        ctx.fillRect(nx - 14, ny - 10, 28, 5);
        ctx.fillRect(nx - 8, ny + 2, 22, 4);

        const hasStageKey = session?.inventory.some(
          (i) => i.itemType === 'KEY' && i.stageId === currentStage.stageId
        );
        if (!hasStageKey) {
          ctx.fillStyle = pulse > 0.45 ? '#FAF089' : '#D69E2E';
          ctx.fillRect(nx - 1, ny - 5, 5, 5);
        }

        ctx.font = '700 10px DungGeunMo, monospace';
        ctx.fillStyle = '#FEB2B2';
        ctx.textAlign = 'center';
        ctx.fillText('협소한 틈새', nx, ny + 17);
        ctx.restore();
      }

      // [6-4] 도서관 중앙 서고 — 독서대(Lectern) 스타일 비전서 서가 블록
      if (roomLayout.bookshelfPos) {
        const bx = Math.round(toScreenX(roomLayout.bookshelfPos.x));
        const by = Math.round(toScreenY(roomLayout.bookshelfPos.y));
        ctx.save();

        ctx.fillStyle = '#5C3A1E';
        ctx.strokeStyle = '#ECC94B';
        ctx.lineWidth = 1.8;
        ctx.fillRect(bx - 38, by - 24, 76, 48);
        ctx.strokeRect(bx - 38, by - 24, 76, 48);

        // 펼쳐진 픽셀 고서
        ctx.fillStyle = '#F7FAFC';
        ctx.fillRect(bx - 22, by - 15, 21, 22);
        ctx.fillRect(bx + 1, by - 15, 21, 22);
        ctx.strokeStyle = '#744210';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(bx - 22, by - 15, 44, 22);
        ctx.fillStyle = '#C53030';
        ctx.fillRect(bx - 1, by - 15, 3, 25);

        ctx.font = '700 10px DungGeunMo, monospace';
        ctx.fillStyle = '#FFF3C4';
        ctx.textAlign = 'center';
        ctx.fillText('비전서 서가 [B]', bx, by + 19);
        ctx.restore();
      }

      // [6-5] 황실 봉인 출구실 내부 — 흑요석 포털 게이트 감성의 수장고 대정문
      {
        const ex = Math.round(toScreenX(roomLayout.exitGatePos.x));
        const ey = Math.round(toScreenY(roomLayout.exitGatePos.y));
        ctx.save();

        // 흑요석 외곽 프레임
        ctx.fillStyle = '#140E21';
        ctx.strokeStyle = '#ECC94B';
        ctx.lineWidth = 2;
        ctx.fillRect(ex - 64, ey - 24, 128, 50);
        ctx.strokeRect(ex - 64, ey - 24, 128, 50);

        if (isExitRoomUnlocked && altarCleared) {
          // 탈출 조건 충족 시 보랏빛·황금빛 차원 포털 블록 파동 연출!
          ctx.fillStyle = pulse > 0.5 ? '#553C9A' : '#6B46C1';
          ctx.fillRect(ex - 54, ey - 14, 108, 32);
          ctx.fillStyle = 'rgba(250, 240, 137, 0.45)';
          ctx.fillRect(ex - 36 + Math.round(pulse * 12), ey - 8, 16, 8);
          ctx.fillRect(ex + 12 - Math.round(pulse * 10), ey + 2, 18, 8);
        } else {
          // 중후한 금장 쌍여닫이 블록 문
          ctx.fillStyle = '#3B2818';
          ctx.strokeStyle = '#ECC94B';
          ctx.lineWidth = 2;
          ctx.fillRect(ex - 54, ey - 14, 52, 32);
          ctx.strokeRect(ex - 54, ey - 14, 52, 32);
          ctx.fillRect(ex + 2, ey - 14, 52, 32);
          ctx.strokeRect(ex + 2, ey - 14, 52, 32);

          ctx.fillStyle = '#FAF089';
          ctx.fillRect(ex - 14, ey - 2, 6, 6);
          ctx.fillRect(ex + 8, ey - 2, 6, 6);
        }

        ctx.font = '700 10.5px DungGeunMo, monospace';
        ctx.fillStyle = isExitRoomUnlocked && altarCleared ? '#9AE6B4' : '#FAF089';
        ctx.textAlign = 'center';
        ctx.fillText(
          isExitRoomUnlocked ? '최종 시공간 탈출 출구 [V]' : '봉인 출구실 내부 탈출구',
          ex,
          ey - 16
        );
        if (nearbyInteractive?.id === 'EXIT_GATE') {
          ctx.strokeStyle = '#FFF3C4';
          ctx.lineWidth = 2;
          ctx.strokeRect(ex - 68, ey - 28, 136, 58);
        }
        ctx.restore();
      }

      // 7. 봉인 광석·석재 블록 & 부유하는 사각 블록 아이템 드롭 렌더링
      for (const obj of roomLayout.placedObjects) {
        if (obj.isCollected) continue;
        if (obj.type === 'FURNITURE') continue;
        if (
          [
            'WORKBENCH',
            'ALTAR',
            'NARROW_GAP',
            'EXIT_GATE',
            'EXIT_ROOM_DOOR',
            'SECRET_ROOM_26_DOOR',
            'LIBRARY_BOOKSHELF',
          ].includes(obj.id)
        ) {
          continue;
        }

        const ox = toScreenX(obj.position.x);
        const oyBase = toScreenY(obj.position.y);

        if (ox < -110 || ox > width + 110 || oyBase < -110 || oyBase > height + 110) continue;

        const dist = obj.bounds
          ? distanceToRectMeters(playerPos.x, playerPos.y, obj.bounds)
          : playerPos.distanceTo(obj.position);
        const isNearby = dist <= obj.interactionDistanceMeters;

        // [7-00] 비밀의 방 26번방 해금용 퍼즐 조각(PUZZLE_PIECE · 4개) 2.5D 렌더링
        if (obj.type === 'PUZZLE_PIECE') {
          ctx.save();
          const bob = Math.sin(nowMs * 0.005 + obj.position.x) * 4;
          const pGlow = ctx.createRadialGradient(ox, oyBase + bob, 3, ox, oyBase + bob, 32);
          pGlow.addColorStop(0, 'rgba(255, 245, 196, 0.92)');
          pGlow.addColorStop(0.5, 'rgba(183, 148, 244, 0.56)');
          pGlow.addColorStop(1, 'rgba(183, 148, 244, 0)');
          ctx.fillStyle = pGlow;
          ctx.beginPath();
          ctx.arc(ox, oyBase + bob, 32, 0, Math.PI * 2);
          ctx.fill();

          const ringR = 14 + Math.sin(nowMs * 0.006) * 3;
          ctx.strokeStyle = isNearby ? '#FFF3C4' : '#D6BCFA';
          ctx.lineWidth = isNearby ? 2.2 : 1.5;
          ctx.beginPath();
          ctx.arc(ox, oyBase + bob, ringR, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = '#2B1B42';
          ctx.fillRect(Math.round(ox - 11), Math.round(oyBase + bob - 11), 22, 22);
          ctx.strokeStyle = '#F6E05E';
          ctx.lineWidth = 1.6;
          ctx.strokeRect(Math.round(ox - 11), Math.round(oyBase + bob - 11), 22, 22);

          ctx.font = '700 13px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🧩', ox, oyBase + bob + 1);

          const pLabel = isNearby ? `🧩 ${obj.name} [V 습득]` : `🧩 ${obj.name}`;
          ctx.font = '700 10px DungGeunMo, monospace';
          const tw = ctx.measureText(pLabel).width + 12;
          ctx.fillStyle = 'rgba(22, 14, 38, 0.92)';
          ctx.strokeStyle = '#B794F4';
          ctx.lineWidth = 1.2;
          ctx.fillRect(Math.round(ox - tw / 2), Math.round(oyBase + bob - 32), tw, 17);
          ctx.strokeRect(Math.round(ox - tw / 2), Math.round(oyBase + bob - 32), tw, 17);
          ctx.fillStyle = '#F3E8FF';
          ctx.fillText(pLabel, ox, oyBase + bob - 23);
          ctx.restore();
          continue;
        }

        // [7-0A] 괴물 은신용 고목 옷장(WARDROBE · 맵 전역 9개) 2.5D 렌더링
        if (obj.type === 'WARDROBE') {
          ctx.save();
          const isHidingHere = hidingWardrobeId === obj.id;
          const wx = Math.round(ox - 21);
          const wy = Math.round(oyBase - 18);
          // 그림자
          ctx.fillStyle = 'rgba(0, 0, 0, 0.62)';
          ctx.fillRect(wx + 3, wy + 26, 42, 12);
          // 옷장 본체 (짙은 호두나무 양문형)
          ctx.fillStyle = isHidingHere ? '#4A2B5E' : '#3E2519';
          ctx.fillRect(wx, wy, 42, 34);
          ctx.fillStyle = isHidingHere ? '#6B3E8C' : '#5C3826';
          ctx.fillRect(wx + 2, wy + 2, 38, 12);
          // 양문 중앙 틈 & 황동 손잡이
          ctx.fillStyle = '#180E0A';
          ctx.fillRect(wx + 20, wy + 4, 2, 28);
          ctx.fillStyle = '#ECC94B';
          ctx.fillRect(wx + 16, wy + 18, 2, 5);
          ctx.fillRect(wx + 24, wy + 18, 2, 5);
          // 테두리 하이라이트
          ctx.strokeStyle = isHidingHere
            ? '#D6BCFA'
            : isNearby
            ? '#FFF3C4'
            : '#805AD5';
          ctx.lineWidth = isHidingHere || isNearby ? 2.2 : 1.5;
          ctx.strokeRect(wx, wy, 42, 34);

          if (isHidingHere || isNearby) {
            const wTag = isHidingHere
              ? '🚪 옷장 내부 숨는 중 [V / ESC 나오기]'
              : '🚪 옷장에 숨기 [V] (괴물 회피)';
            ctx.font = '700 10px DungGeunMo, monospace';
            const tw = ctx.measureText(wTag).width + 14;
            ctx.fillStyle = 'rgba(18, 12, 30, 0.94)';
            ctx.strokeStyle = '#B794F4';
            ctx.lineWidth = 1.2;
            ctx.fillRect(Math.round(ox - tw / 2), wy - 22, tw, 18);
            ctx.strokeRect(Math.round(ox - tw / 2), wy - 22, tw, 18);
            ctx.fillStyle = '#E9D8FD';
            ctx.textAlign = 'center';
            ctx.fillText(wTag, ox, wy - 10);
          }
          ctx.restore();
          continue;
        }

        // [7-0B] 항시 빛나는 황실 안전 등불 거점(LANTERN_POST · 괴물 도주 안전지대!) 2.5D 렌더링
        if (obj.type === 'LANTERN_POST') {
          ctx.save();
          const pulseL = Math.sin(nowMs * 0.007 + obj.position.x) * 4;
          const safeR = SAFE_LANTERN_PLAYER_RADIUS * PPM;
          // 안전 등불 반경 따뜻한 황금 보호 오라 링
          const lGrad = ctx.createRadialGradient(ox, oyBase, 8, ox, oyBase, safeR * 0.65);
          lGrad.addColorStop(0, 'rgba(255, 240, 150, 0.34)');
          lGrad.addColorStop(0.55, 'rgba(246, 173, 85, 0.12)');
          lGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = lGrad;
          ctx.beginPath();
          ctx.arc(ox, oyBase, safeR * 0.65, 0, Math.PI * 2);
          ctx.fill();

          if (monster) {
            ctx.strokeStyle = 'rgba(250, 240, 137, 0.28)';
            ctx.lineWidth = 1.5;
            ctx.setLineDash([7, 7]);
            ctx.beginPath();
            ctx.arc(ox, oyBase, safeR, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
          }

          // 황동 등불 기둥 + 빛나는 랜턴 머리
          const lx = Math.round(ox - 10);
          const ly = Math.round(oyBase - 14);
          ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
          ctx.fillRect(lx + 1, ly + 20, 18, 8);
          ctx.fillStyle = '#744210';
          ctx.fillRect(lx + 6, ly + 8, 8, 16);
          ctx.fillStyle = '#ECC94B';
          ctx.fillRect(lx + 2, ly - 4, 16, 15);
          ctx.strokeStyle = '#09090D';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(lx + 2, ly - 4, 16, 15);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(lx + 5, ly - 1, 10, 9);
          ctx.fillStyle = 'rgba(255, 250, 200, 0.65)';
          ctx.beginPath();
          ctx.arc(ox, ly + 4, 13 + pulseL * 0.3, 0, Math.PI * 2);
          ctx.fill();

          if (isNearby) {
            const lTag = '🏮 안전 등불 (근처에서 괴물 도주)';
            ctx.font = '700 10px DungGeunMo, monospace';
            const tw = ctx.measureText(lTag).width + 12;
            ctx.fillStyle = 'rgba(20, 16, 10, 0.92)';
            ctx.strokeStyle = '#FAF089';
            ctx.lineWidth = 1.2;
            ctx.fillRect(Math.round(ox - tw / 2), ly - 24, tw, 17);
            ctx.strokeRect(Math.round(ox - tw / 2), ly - 24, tw, 17);
            ctx.fillStyle = '#FEFCBF';
            ctx.textAlign = 'center';
            ctx.fillText(lTag, ox, ly - 12);
          }
          ctx.restore();
          continue;
        }

        // [7-0] 고대 청동 봉화대(BRAZIER) 2.5D 렌더링
        if (obj.type === 'BRAZIER') {
          const isLit = litBrazierIds.includes(obj.id);
          ctx.save();
          const bx = Math.round(ox - 14);
          const by = Math.round(oyBase - 14);
          if (isLit) {
            const glowR = 54 + Math.sin(nowMs * 0.008 + obj.position.x) * 6;
            const bg = ctx.createRadialGradient(ox, oyBase - 4, 4, ox, oyBase - 4, glowR);
            bg.addColorStop(0, 'rgba(255, 224, 130, 0.45)');
            bg.addColorStop(0.55, 'rgba(237, 137, 54, 0.16)');
            bg.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = bg;
            ctx.beginPath();
            ctx.arc(ox, oyBase - 4, glowR, 0, Math.PI * 2);
            ctx.fill();
          }
          // 청동 화로 좌대
          ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
          ctx.fillRect(bx + 2, by + 18, 26, 12);
          ctx.fillStyle = isLit ? '#6E4720' : '#3B342C';
          ctx.fillRect(bx + 2, by + 12, 24, 14);
          ctx.fillStyle = isLit ? '#B7791F' : '#5A4F42';
          ctx.fillRect(bx, by, 28, 16);
          ctx.strokeStyle = isNearby ? '#FFF3C4' : '#09090D';
          ctx.lineWidth = isNearby ? 2 : 1.5;
          ctx.strokeRect(bx, by, 28, 16);
          // 화구 숯/성화 불꽃
          ctx.fillStyle = isLit ? '#DD6B20' : '#1E1B18';
          ctx.fillRect(bx + 5, by + 3, 18, 10);
          if (isLit) {
            const flick = Math.round(Math.sin(nowMs * 0.016 + obj.position.y) * 2);
            ctx.fillStyle = '#F6AD55';
            ctx.fillRect(bx + 7, by - 4 + flick, 14, 12);
            ctx.fillStyle = '#FAF089';
            ctx.fillRect(bx + 10, by - 7 + flick, 8, 9);
          }
          if (isNearby) {
            const bTag = isLit ? '🔥 성화 점화됨 [V] 온기' : '🔥 [V] 봉화대 점화 (+3💎)';
            ctx.font = '700 10px DungGeunMo, monospace';
            const tw = ctx.measureText(bTag).width + 12;
            ctx.fillStyle = 'rgba(12, 12, 18, 0.92)';
            ctx.strokeStyle = '#F6AD55';
            ctx.lineWidth = 1.2;
            ctx.fillRect(Math.round(ox - tw / 2), by - 24, tw, 17);
            ctx.strokeRect(Math.round(ox - tw / 2), by - 24, tw, 17);
            ctx.fillStyle = '#FFF3C4';
            ctx.textAlign = 'center';
            ctx.fillText(bTag, ox, by - 12);
          }
          ctx.restore();
          continue;
        }

        // [7-A] 아직 곡괭이로 깨지지 않은 봉인 블록·원목·균열벽돌 렌더링!
        if (obj.blockEncased && obj.blockEncased.hp > 0) {
          if (dist <= 15.5) {
            drawMineableVoxelBlock(
              ctx,
              ox,
              oyBase,
              obj.blockEncased.variant,
              obj.blockEncased.hp,
              obj.blockEncased.maxHp,
              isNearby,
              obj.bounds ? { w: obj.bounds.w * PPM, h: obj.bounds.h * PPM } : undefined
            );
          }
          continue;
        }

        if (obj.type === 'MINEABLE_RUBBLE') continue;

        if (dist > 8.5 && !obj.isDiscovered) {
          continue;
        }

        ctx.save();

        // [7-B] 봉인이 해제된 유물·조합법·재료: 마인크래프트 부유 블록 아이템(Floating Block Drop)
        // 미감정 보물(HISTORICAL_OBJECT)은 이름 키워드로 도검·금관·고서 아이콘이 스포일러되지 않도록 빈 문자열로 중립 시각화!
        const categoryHint = (obj.data as { category?: string } | undefined)?.category;
        const spec = getItemVisualSpec(
          obj.type === 'HISTORICAL_OBJECT' ? '' : obj.name,
          categoryHint
        );
        const hoverY = Math.round(Math.sin(nowMs * 0.0045 + obj.position.x) * 3);
        const oy = Math.round(oyBase + hoverY);
        const half = Math.floor(spec.size / 2);
        const bx = Math.round(ox - half);
        const by = Math.round(oy - half);

        // 바닥 사각 그림자
        ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
        ctx.fillRect(bx + 3, Math.round(oyBase + half - 2), spec.size - 4, 6);

        // 블록 아이템 하단 3D 두께
        ctx.fillStyle = spec.bgOuter;
        ctx.fillRect(bx, by + 4, spec.size, spec.size);

        // 블록 아이템 상단 정사각 본체
        ctx.fillStyle = spec.bgInner;
        ctx.fillRect(bx, by, spec.size, spec.size);

        // 픽셀 베벨 테두리
        ctx.strokeStyle = isNearby ? '#FFF3C4' : spec.strokeColor;
        ctx.lineWidth = isNearby ? 2.2 : 1.6;
        ctx.strokeRect(bx, by, spec.size, spec.size);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 1;
        ctx.strokeRect(bx + 3, by + 3, spec.size - 6, spec.size - 6);

        // 픽셀 도트 문양
        drawPixelCategoryEmblem(ctx, spec.category, ox, oy, spec.badgeColor);

        // 근접 조사 마인크래프트 툴팁 명판 (보물 이름은 퀴즈 정답 전까지 비공개)
        if (isNearby) {
          const titleText =
            obj.type === 'HISTORICAL_OBJECT'
              ? getMaskedHistoricalTitle(categoryHint)
              : obj.name;
          const metaText =
            obj.type === 'HISTORICAL_OBJECT'
              ? `${getMaskedHistoricalBadge(categoryHint)} · 퀴즈 정답 시 이름 공개`
              : `${spec.badgeLabel} · ${obj.hidingSpotName || '은닉처'}`;
          ctx.font = '700 12px DungGeunMo, monospace';
          const w1 = ctx.measureText(titleText).width;
          ctx.font = '500 10px "Pretendard Variable", sans-serif';
          const w2 = ctx.measureText(metaText).width;

          const cardW = Math.max(w1, w2) + 26;
          const cardH = 44;
          const cardX = Math.round(ox - cardW / 2);
          const cardY = Math.round(by - cardH - 10);

          ctx.fillStyle = 'rgba(16, 12, 24, 0.96)';
          ctx.fillRect(cardX, cardY, cardW, cardH);
          ctx.strokeStyle = '#553C9A';
          ctx.lineWidth = 2;
          ctx.strokeRect(cardX + 1, cardY + 1, cardW - 2, cardH - 2);
          ctx.strokeStyle = spec.strokeColor;
          ctx.lineWidth = 1;
          ctx.strokeRect(cardX, cardY, cardW, cardH);

          ctx.textAlign = 'center';
          ctx.font = '700 12px DungGeunMo, monospace';
          ctx.fillStyle = '#FFF3C4';
          ctx.fillText(titleText, ox, cardY + 18);

          ctx.font = '500 10px "Pretendard Variable", sans-serif';
          ctx.fillStyle = spec.badgeColor;
          ctx.fillText(metaText, ox, cardY + 34);
        }

        ctx.restore();
      }

      // 7-C. 곡괭이 타격 & 블록 파쇄 3D 복셀 파편 파티클 업데이트/렌더링
      if (particlesRef.current.length > 0) {
        ctx.save();
        const alive: VoxelParticle[] = [];
        for (const p of particlesRef.current) {
          const age = nowMs - p.bornAt;
          if (age >= p.lifeMs) continue;

          p.x += p.vx * dtSec;
          p.y += p.vy * dtSec;
          p.vz -= 9.8 * dtSec;
          p.z = Math.max(0, p.z + p.vz * dtSec);

          const px = Math.round(toScreenX(p.x));
          const py = Math.round(toScreenY(p.y) - p.z * 14);
          ctx.fillStyle = '#09090D';
          ctx.fillRect(px - 1, py - 1, p.sizePx + 2, p.sizePx + 2);
          ctx.fillStyle = p.color;
          ctx.fillRect(px, py, p.sizePx, p.sizePx);
          alive.push(p);
        }
        particlesRef.current = alive;
        ctx.restore();
      }

      // 7-D. 질주·순간 도약 시 발밑 먼지 구름 퍼프 렌더링
      if (dustPuffsRef.current.length > 0) {
        ctx.save();
        const alivePuffs: Array<{ x: number; y: number; bornAt: number; size: number }> = [];
        for (const puff of dustPuffsRef.current) {
          const age = nowMs - puff.bornAt;
          if (age >= 360) continue;
          const prog = age / 360;
          const px = Math.round(toScreenX(puff.x));
          const py = Math.round(toScreenY(puff.y) + 6 - prog * 5);
          const sz = Math.max(2, Math.round(puff.size * (1 - prog * 0.45)));
          ctx.fillStyle = `rgba(218, 200, 168, ${(0.36 * (1 - prog)).toFixed(3)})`;
          ctx.fillRect(px - Math.floor(sz / 2), py - Math.floor(sz / 2), sz, sz);
          alivePuffs.push(puff);
        }
        dustPuffsRef.current = alivePuffs;
        ctx.restore();
      }

      // 8. 2.5D 입체 마인크래프트 복셀 탐험가 아바타 (머리·옷·바지·악세사리 전신 커스터마이징 + 보행·점프·곡괭이 모션!)
      const pScrX = Math.round(toScreenX(playerPos.x));
      const pScrY = Math.round(toScreenY(playerPos.y));
      const strideAmp =
        motionState === 'SPRINT' || motionState === 'DASH' ? 4.2 : isCrouching ? 1.5 : 2.8;
      const stride = Math.sin(walkPhaseRef.current) * strideAmp;
      const jumpLiftPx = Math.round(jumpOffsetZ * 26 - landingDip * 5);

      const swingElapsed = nowMs - lastPickaxeSwingAt;
      const isSwinging = swingElapsed >= 0 && swingElapsed < 240;
      const swingProg = isSwinging ? swingElapsed / 240 : 0;
      const swingAngleOffset = isSwinging ? -0.6 + Math.sin(swingProg * Math.PI) * 1.65 : 0;

      const interactElapsed = nowMs - lastInteractAnimAt;
      const isReaching =
        interactElapsed >= 0 && interactElapsed < 340 && lastInteractKind !== null;
      const reachOffset = isReaching
        ? Math.round(Math.sin((interactElapsed / 340) * Math.PI) * 8)
        : 0;

      const activeGender = session?.characterGender ?? 'MALE';
      const isFemale = activeGender === 'FEMALE';
      const outfit = resolveCharacterOutfit(session?.outfit ?? selectedOutfit);
      const topPal = resolveTopColors(outfit.topId, activeGender);
      const botPal = resolveBottomColors(outfit.bottomId);
      const hairCol = isFemale ? '#5C3324' : '#322218';
      const sleeveCol = outfit.topId === 'AMHAENG_VEST' ? '#E2E8F0' : topPal.main;
      const facingBack = playerFacing === 'UP';
      const sideSign = playerFacing === 'LEFT' ? -1 : playerFacing === 'RIGHT' ? 1 : 0;

      ctx.save();
      ctx.translate(pScrX, pScrY);
      if (hidingWardrobeId !== null) {
        ctx.globalAlpha = 0.12;
      }

      // 활력 충전 버프 / 탈진 호흡 바닥 오라 링
      if (nowMs < staminaBuffUntil) {
        ctx.strokeStyle = 'rgba(95, 212, 196, 0.48)';
        ctx.lineWidth = 2;
        ctx.strokeRect(-16, -6, 32, 22);
      } else if (isExhausted) {
        const exPulse = 0.25 + 0.2 * Math.sin(nowMs * 0.01);
        ctx.strokeStyle = `rgba(242, 155, 150, ${exPulse.toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.strokeRect(-15, -5, 30, 20);
      }

      // 발밑 사각 픽셀 그림자 (점프 시 고도에 비례해 축소)
      const shadowScale = Math.max(0.52, 1 - jumpOffsetZ * 0.45);
      const swPx = Math.round(24 * shadowScale);
      const shPx = Math.round(9 * shadowScale);
      ctx.fillStyle = `rgba(0, 0, 0, ${(0.58 * shadowScale).toFixed(2)})`;
      ctx.fillRect(-Math.floor(swPx / 2), 6, swPx, shPx);

      // 점프 상승 / 착지 무릎 굽힘 / 숙이기 오프셋 적용 (발바닥 y=+9 기준 직립 2.5D 모델)
      ctx.translate(0, -jumpLiftPx + (isCrouching ? 4 : 0));
      if (isCrouching) {
        ctx.scale(1.06, 0.86);
      }

      const drawBackEquipment = () => {
        if (outfit.accessoryId === 'IMPERIAL_CAPE') {
          const capeFlutter =
            Math.round(Math.abs(stride) * 0.8) +
            (motionState === 'SPRINT' || motionState === 'DASH' ? 4 : 0);
          const capeShiftX = -sideSign * (3 + Math.round(capeFlutter * 0.5));
          ctx.fillStyle = '#63171B';
          ctx.fillRect(-9 + capeShiftX, -15, 18, 20 + Math.round(capeFlutter * 0.4));
          ctx.fillStyle = '#9B1C26';
          ctx.fillRect(-8 + capeShiftX, -15, 16, 18 + Math.round(capeFlutter * 0.4));
          ctx.fillStyle = '#ECC94B';
          ctx.fillRect(-8 + capeShiftX, 1 + Math.round(capeFlutter * 0.4), 16, 2);
          ctx.fillRect(-8 + capeShiftX, -15, 2, 18);
          ctx.fillRect(6 + capeShiftX, -15, 2, 18);
        } else if (outfit.accessoryId === 'TORCH_BACKPACK') {
          const bpX = -sideSign * 3;
          ctx.fillStyle = '#4A2B13';
          ctx.fillRect(-8 + bpX, -16, 16, 11);
          ctx.fillStyle = '#6B4423';
          ctx.fillRect(-7 + bpX, -15, 14, 9);
          ctx.fillStyle = '#ECC94B';
          ctx.fillRect(-5 + bpX, -12, 3, 2);
          ctx.fillRect(2 + bpX, -12, 3, 2);
          // 배낭 위에서 타오르는 미니 도트 횃불
          const tf = Math.sin(nowMs * 0.018) > 0 ? 1 : 0;
          ctx.fillStyle = '#744210';
          ctx.fillRect(6 + bpX, -22, 2, 7);
          ctx.fillStyle = '#ED8936';
          ctx.fillRect(5 + bpX, -25, 4, 4);
          ctx.fillStyle = '#FAF089';
          ctx.fillRect(6 + bpX, -26 - tf, 2, 3);
        } else if (outfit.accessoryId === 'ENCHANTED_SCROLL') {
          const scX = -sideSign * 2;
          ctx.fillStyle = '#B7791F';
          ctx.fillRect(5 + scX, -21, 5, 8);
          ctx.fillStyle = '#FAF089';
          ctx.fillRect(6 + scX, -20, 3, 6);
          ctx.fillStyle = '#9B1C26';
          ctx.fillRect(7 + scX, -19, 2, 4);
        }
      };

      // 정면/측면일 때는 등 뒤 장비(망토·배낭·어보)를 몸통보다 먼저 그려 자연스럽게 뒤로 배치
      if (!facingBack) {
        drawBackEquipment();
      }

      // [A] 바지(하의) & 부츠 — 좌/우 다리 교차 보행 스티브/알렉스 애니메이션!
      const leftLegY = Math.round(stride * 0.75);
      const rightLegY = Math.round(-stride * 0.75);
      const drawVoxelLeg = (lx: number, lyOff: number) => {
        const yTop = -3 + lyOff;
        ctx.fillStyle = '#09090D';
        ctx.fillRect(lx - 1, yTop - 1, 7, 13);
        // 바지 본체
        ctx.fillStyle = botPal.pants;
        ctx.fillRect(lx, yTop, 5, 8);
        ctx.fillStyle = botPal.pantsHighlight;
        ctx.fillRect(lx, yTop, 2, 7);

        if (outfit.bottomId === 'SILK_BAJI') {
          ctx.fillStyle = '#805AD5';
          ctx.fillRect(lx, yTop + 6, 5, 1);
        } else if (outfit.bottomId === 'DIAMOND_LEGGINGS') {
          ctx.fillStyle = '#81E6D9';
          ctx.fillRect(lx, yTop + 2, 5, 2);
        } else if (outfit.bottomId === 'NETHERITE_GREAVES') {
          ctx.fillStyle = '#ECC94B';
          ctx.fillRect(lx, yTop + 2, 5, 2);
        } else if (outfit.bottomId === 'ROYAL_GOLD_PANTS') {
          ctx.fillStyle = '#F6E05E';
          ctx.fillRect(lx + 1, yTop + 1, 2, 5);
        } else if (outfit.bottomId === 'RANGER_CARGO') {
          ctx.fillStyle = '#4A3F2A';
          ctx.fillRect(lx, yTop + 2, 5, 3);
        }

        // 부츠 / 목화 / 태사혜
        ctx.fillStyle = botPal.boots;
        ctx.fillRect(lx, yTop + 8, 5, 3);
        ctx.fillStyle = botPal.bootTrim;
        ctx.fillRect(lx, yTop + 10, 5, 1);
      };
      drawVoxelLeg(-6, leftLegY);
      drawVoxelLeg(1, rightLegY);

      // [B] 옷(상의) 몸통 블록
      ctx.fillStyle = '#09090D';
      ctx.fillRect(-8, -16, 16, 14);
      ctx.fillStyle = topPal.main;
      ctx.fillRect(-7, -15, 14, 12);
      ctx.fillStyle = topPal.highlight;
      ctx.fillRect(-7, -15, 14, 2);

      // 상의 6종 고유 문양 디테일
      if (outfit.topId === 'EXPLORER_COAT') {
        if (!facingBack) {
          ctx.fillStyle = '#E2E8F0';
          ctx.fillRect(-2 + sideSign, -15, 4, 4);
          ctx.fillStyle = '#ECC94B';
          ctx.fillRect(-3 + sideSign, -11, 1, 1);
          ctx.fillRect(-3 + sideSign, -8, 1, 1);
        }
        ctx.fillStyle = '#4A2B13';
        ctx.fillRect(-7, -6, 14, 2);
        ctx.fillStyle = '#ECC94B';
        ctx.fillRect(-1 + sideSign, -6, 2, 2);
      } else if (outfit.topId === 'GONRYONGPO') {
        // 흰 동정 + 오조룡보(가슴·등 금빛 용보) + 비취 옥대
        ctx.fillStyle = '#F7FAFC';
        ctx.fillRect(-4, -16, 8, 2);
        ctx.fillStyle = '#D69E2E';
        ctx.fillRect(-3 + sideSign, -13, 6, 5);
        ctx.fillStyle = '#FAF089';
        ctx.fillRect(-2 + sideSign, -12, 4, 3);
        ctx.fillStyle = '#276749';
        ctx.fillRect(-7, -7, 14, 2);
        ctx.fillStyle = '#9AE6B4';
        ctx.fillRect(-2 + sideSign, -7, 4, 2);
      } else if (outfit.topId === 'SEONBI_DOPO') {
        ctx.fillStyle = '#F7FAFC';
        ctx.fillRect(-4, -15, 8, 2);
        if (!facingBack) {
          ctx.fillStyle = '#805AD5';
          ctx.fillRect(sideSign, -13, 2, 8);
          ctx.fillRect(-2 + sideSign, -13, 4, 2);
        }
      } else if (outfit.topId === 'DIAMOND_CHESTPLATE') {
        ctx.fillStyle = '#81E6D9';
        ctx.fillRect(-6, -14, 5, 4);
        ctx.fillRect(1, -14, 5, 4);
        ctx.fillStyle = '#234E52';
        ctx.fillRect(-5, -9, 10, 4);
        ctx.fillStyle = '#B2F5EA';
        ctx.fillRect(-2, -8, 4, 2);
      } else if (outfit.topId === 'NETHERITE_TUNIC') {
        ctx.fillStyle = '#44337A';
        ctx.fillRect(-7, -15, 14, 3);
        ctx.fillStyle = '#ECC94B';
        ctx.fillRect(-4, -12, 8, 2);
        ctx.fillRect(-1, -10, 2, 5);
      } else if (outfit.topId === 'AMHAENG_VEST') {
        ctx.fillStyle = '#F7FAFC';
        ctx.fillRect(-4, -15, 8, 2);
        ctx.fillStyle = '#E53E3E';
        ctx.fillRect(-7, -9, 14, 2);
        if (!facingBack) {
          ctx.fillRect(1 + sideSign, -7, 2, 4);
        }
      }

      // 전면 악세사리 (사첼 가방 / 오마패·노리개)
      if (outfit.accessoryId === 'SATCHEL_BAG') {
        ctx.fillStyle = '#744210';
        ctx.fillRect(-5, -15, 3, 4);
        ctx.fillRect(-2, -11, 3, 4);
        ctx.fillRect(1, -7, 3, 3);
        ctx.fillStyle = '#ECC94B';
        ctx.fillRect(-1, -10, 2, 2);
        ctx.fillStyle = '#4A2B13';
        ctx.fillRect(3, -6, 6, 5);
        ctx.fillStyle = '#8C5828';
        ctx.fillRect(4, -5, 4, 3);
      } else if (outfit.accessoryId === 'MAPAE_NORIGAE' && !facingBack) {
        const sway = Math.round(stride * 0.35);
        ctx.fillStyle = '#B7791F';
        ctx.fillRect(1 + sideSign, -6, 5, 5);
        ctx.fillStyle = '#FAF089';
        ctx.fillRect(2 + sideSign, -5, 3, 3);
        ctx.fillStyle = '#E53E3E';
        ctx.fillRect(1 + sideSign + sway, -1, 1, 5);
        ctx.fillStyle = '#38B2AC';
        ctx.fillRect(3 + sideSign + sway, -1, 1, 5);
        ctx.fillStyle = '#ECC94B';
        ctx.fillRect(5 + sideSign + sway, -1, 1, 5);
      }

      // 뒷모습(UP)일 때는 망토·배낭·어보가 등 위에 보이도록 몸통 다음에 렌더링
      if (facingBack) {
        drawBackEquipment();
      }

      // [C] 왼팔 & 황동 등불 (단조 등급별 등불 불빛 반영)
      {
        const armSwingY = Math.round(-stride * 0.45);
        ctx.fillStyle = '#09090D';
        ctx.fillRect(-12, -15 + armSwingY, 5, 10);
        ctx.fillStyle = sleeveCol;
        ctx.fillRect(-11, -14 + armSwingY, 3, 6);
        ctx.fillStyle = topPal.cuff;
        ctx.fillRect(-11, -8 + armSwingY, 3, 1);
        ctx.fillStyle = '#E6B89C';
        ctx.fillRect(-11, -7 + armSwingY, 3, 2);

        const lx = -14;
        const ly = -5 + armSwingY;
        ctx.fillStyle =
          lanternTier === 3 ? '#F6E05E' : lanternTier === 2 ? '#68D391' : '#ECC94B';
        ctx.strokeStyle = '#09090D';
        ctx.lineWidth = 1.2;
        ctx.fillRect(lx, ly, 6, 7);
        ctx.strokeRect(lx, ly, 6, 7);
        ctx.fillStyle = lanternTier === 2 ? '#E6FFFA' : '#FFFBEB';
        ctx.fillRect(lx + 2, ly + 2, 2, 3);
      }

      // [D] 오른팔 & 곡괭이 스윙 / 수색 손 뻗기 모션
      {
        ctx.save();
        ctx.translate(9, -13 - reachOffset);
        ctx.rotate(swingAngleOffset);

        ctx.fillStyle = '#09090D';
        ctx.fillRect(-2, -1, 5, 10);
        ctx.fillStyle = sleeveCol;
        ctx.fillRect(-1, 0, 3, 6);
        ctx.fillStyle = topPal.cuff;
        ctx.fillRect(-1, 6, 3, 1);
        ctx.fillStyle = '#E6B89C';
        ctx.fillRect(-1, 7, 3, 2);

        if (isReaching && !isSwinging) {
          ctx.fillStyle = 'rgba(243, 223, 162, 0.8)';
          ctx.fillRect(-3, -6, 8, 3);
        } else {
          // 픽셀 곡괭이 자루 & 단조 등급별 헤드
          ctx.fillStyle = '#8C5828';
          ctx.fillRect(1, -11, 3, 14);
          const pickColor =
            pickaxeTier === 3
              ? '#F6E05E'
              : pickaxeTier === 2
              ? '#68D391'
              : selectedHotbarIndex === 0
              ? '#63B3ED'
              : '#CBD5E0';
          ctx.fillStyle = pickColor;
          ctx.strokeStyle = '#09090D';
          ctx.lineWidth = 1;
          ctx.fillRect(-5, -14, 15, 4);
          ctx.strokeRect(-5, -14, 15, 4);
          ctx.fillStyle = pickaxeTier === 3 ? '#76E4F7' : pickColor;
          ctx.fillRect(-6, -11, 3, 3);
          ctx.fillRect(8, -11, 3, 3);

          if (isSwinging) {
            ctx.fillStyle =
              pickaxeTier === 3
                ? 'rgba(118, 228, 247, 0.85)'
                : pickaxeTier === 2
                ? 'rgba(154, 230, 180, 0.8)'
                : 'rgba(255, 248, 214, 0.72)';
            ctx.fillRect(-9, -17, 20, 2);
          }
        }
        ctx.restore();
      }

      // [E] 정사각 마인크래프트 머리 큐브 & 성별 헤어 & 6종 모자·관모·투구
      {
        const hy = -28;
        ctx.fillStyle = '#09090D';
        ctx.fillRect(-8, hy - 1, 16, 14);
        ctx.fillStyle = facingBack ? hairCol : '#E6B89C';
        ctx.fillRect(-7, hy, 14, 12);

        if (!facingBack) {
          // 앞머리 & 옆머리
          ctx.fillStyle = hairCol;
          ctx.fillRect(-7, hy, 14, 2);
          if (isFemale) {
            ctx.fillRect(-8, hy + 2, 2, 10);
            ctx.fillRect(6, hy + 2, 2, 10);
          } else {
            ctx.fillRect(-7, hy + 2, 1, 3);
            ctx.fillRect(6, hy + 2, 1, 3);
          }

          // 방향성 눈동자 도트
          const eyeShift = sideSign * 2;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(-5 + eyeShift, hy + 5, 1, 2);
          ctx.fillRect(3 + eyeShift, hy + 5, 1, 2);
          ctx.fillStyle = '#1F2937';
          ctx.fillRect(-4 + eyeShift, hy + 5, 2, 2);
          ctx.fillRect(1 + eyeShift, hy + 5, 2, 2);
        } else if (isFemale) {
          // 뒷모습 여성 긴 머리결
          ctx.fillStyle = '#432318';
          ctx.fillRect(-6, hy + 8, 12, 6);
        }

        // 머리 코스튬 6종 렌더링
        if (outfit.headId === 'EXPLORER_CAP') {
          ctx.fillStyle = '#3B2F26';
          ctx.fillRect(-8, hy - 3, 16, 5);
          ctx.fillStyle = '#261E18';
          ctx.fillRect(-9, hy + 1, 18, 2);
          ctx.fillStyle = '#ECC94B';
          ctx.fillRect(-7, hy, 14, 1);
          if (!facingBack) {
            ctx.fillStyle = '#FAF089';
            ctx.fillRect(-1 + sideSign, hy - 2, 2, 2);
          }
        } else if (outfit.headId === 'IKSEONGWAN') {
          ctx.fillStyle = '#2D2A3B';
          ctx.fillRect(-10, hy - 5, 3, 5);
          ctx.fillRect(7, hy - 5, 3, 5);
          ctx.fillStyle = '#1A1822';
          ctx.fillRect(-6, hy - 6, 12, 4);
          ctx.fillRect(-8, hy - 3, 16, 5);
          ctx.fillStyle = '#ECC94B';
          ctx.fillRect(-7, hy + 1, 14, 1);
          ctx.fillStyle = '#F6E05E';
          ctx.fillRect(-1 + sideSign, hy - 3, 2, 3);
        } else if (outfit.headId === 'GAT') {
          ctx.fillStyle = '#14141B';
          ctx.fillRect(-6, hy - 7, 12, 6);
          ctx.fillStyle = '#0B0B10';
          ctx.fillRect(-14, hy - 1, 28, 2);
          ctx.fillStyle = '#ECC94B';
          ctx.fillRect(-6, hy - 2, 12, 1);
          if (!facingBack) {
            ctx.fillStyle = '#ED8936';
            ctx.fillRect(-6, hy + 8, 1, 4);
            ctx.fillRect(5, hy + 8, 1, 4);
          }
        } else if (outfit.headId === 'DIAMOND_HELMET') {
          ctx.fillStyle = '#234E52';
          ctx.fillRect(-9, hy - 4, 18, 7);
          ctx.fillStyle = '#38B2AC';
          ctx.fillRect(-8, hy - 3, 16, 5);
          ctx.fillStyle = '#81E6D9';
          ctx.fillRect(-6, hy - 3, 12, 2);
          ctx.fillStyle = '#319795';
          ctx.fillRect(-9, hy + 3, 2, 7);
          ctx.fillRect(7, hy + 3, 2, 7);
          if (!facingBack) {
            ctx.fillStyle = '#81E6D9';
            ctx.fillRect(-1 + sideSign, hy + 3, 2, 3);
          }
        } else if (outfit.headId === 'GOLD_CROWN') {
          ctx.fillStyle = '#D69E2E';
          ctx.fillRect(-8, hy - 1, 16, 3);
          ctx.fillStyle = '#ECC94B';
          ctx.fillRect(-7, hy - 7, 2, 6);
          ctx.fillRect(-1, hy - 8, 2, 7);
          ctx.fillRect(5, hy - 7, 2, 6);
          ctx.fillStyle = '#FAF089';
          ctx.fillRect(-8, hy - 5, 4, 1);
          ctx.fillRect(-3, hy - 6, 6, 1);
          ctx.fillRect(4, hy - 5, 4, 1);
          ctx.fillStyle = '#48BB78';
          ctx.fillRect(-6, hy - 3, 2, 1);
          ctx.fillRect(-1, hy - 3, 2, 1);
          ctx.fillRect(4, hy - 3, 2, 1);
        } else if (outfit.headId === 'MINER_HARDHAT') {
          ctx.fillStyle = '#B7791F';
          ctx.fillRect(-9, hy - 3, 18, 5);
          ctx.fillStyle = '#ECC94B';
          ctx.fillRect(-8, hy - 3, 16, 4);
          if (!facingBack) {
            ctx.fillStyle = '#4A5568';
            ctx.fillRect(-3 + sideSign, hy - 3, 6, 4);
            ctx.fillStyle = '#FFFBEB';
            ctx.fillRect(-2 + sideSign, hy - 2, 4, 2);
          }
        }

        // 레드스톤 감정 고글 장착 시 눈가/이마에 고글 표시
        if (outfit.accessoryId === 'REDSTONE_GOGGLES' && !facingBack) {
          const gx = sideSign;
          ctx.fillStyle = '#B7791F';
          ctx.fillRect(-6 + gx, hy + 3, 5, 4);
          ctx.fillRect(1 + gx, hy + 3, 5, 4);
          ctx.fillStyle = '#E53E3E';
          ctx.fillRect(-5 + gx, hy + 4, 3, 2);
          ctx.fillStyle = '#48BB78';
          ctx.fillRect(2 + gx, hy + 4, 3, 2);
        }
      }

      // 인챈트 어보·성광 장착 시 주변을 공전하는 보랏빛·황금 룬 파티클
      if (outfit.accessoryId === 'ENCHANTED_SCROLL') {
        for (let r = 0; r < 4; r++) {
          const ang = nowMs * 0.0032 + (r * Math.PI) / 2;
          const rx = Math.round(Math.cos(ang) * 16);
          const ry = Math.round(-12 + Math.sin(ang * 1.3) * 11);
          ctx.fillStyle = r % 2 === 0 ? '#B794F4' : '#FAF089';
          ctx.fillRect(rx - 1, ry - 1, 3, 3);
        }
      }

      ctx.restore();

      // 8-A2. 2인 협동 동료 탐험가(2P) 2.5D 복셀 아바타 & 위치 핑 렌더링
      if (state.remotePartner && !state.remotePartner.hidingWardrobeId) {
        const rp = state.remotePartner;
        const rScrX = Math.round(toScreenX(rp.x));
        const rScrY = Math.round(toScreenY(rp.y));
        if (rScrX >= -80 && rScrX <= width + 80 && rScrY >= -80 && rScrY <= height + 80) {
          ctx.save();
          const rpTop = resolveTopColors(rp.outfit.topId, rp.gender);
          const jumpPx = Math.round((rp.jumpOffsetZ || 0) * 18);
          const crouchPx = rp.isCrouching ? 4 : 0;

          // 동료 하늘빛 원형 오라
          ctx.strokeStyle = 'rgba(99, 179, 237, 0.85)';
          ctx.fillStyle = 'rgba(99, 179, 237, 0.16)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(rScrX, rScrY + 4, 15, 9, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // 몸체 & 머리
          ctx.fillStyle = rpTop.main;
          ctx.strokeStyle = '#90CDF4';
          ctx.lineWidth = 1.5;
          ctx.fillRect(rScrX - 8, rScrY - 12 - jumpPx + crouchPx, 16, 15 - crouchPx * 0.5);
          ctx.strokeRect(rScrX - 8, rScrY - 12 - jumpPx + crouchPx, 16, 15 - crouchPx * 0.5);

          ctx.fillStyle = '#E6B89C';
          ctx.fillRect(rScrX - 6, rScrY - 22 - jumpPx + crouchPx, 12, 10);
          ctx.fillStyle = rp.gender === 'FEMALE' ? '#5C3324' : '#3B2F26';
          ctx.fillRect(rScrX - 7, rScrY - 24 - jumpPx + crouchPx, 14, 4);

          // 동료 네임태그
          const label = `🤝 ${rp.name}`;
          ctx.font = 'bold 11px "Pretendard", sans-serif';
          const tw = ctx.measureText(label).width + 10;
          ctx.fillStyle = 'rgba(10, 18, 32, 0.88)';
          ctx.strokeStyle = '#63B3ED';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.roundRect(rScrX - tw / 2, rScrY - 40 - jumpPx + crouchPx, tw, 16, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#EBF8FF';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, rScrX, rScrY - 32 - jumpPx + crouchPx);
          ctx.restore();
        }
      }

      // 2인 협동 위치 핑 2.5D 파동 링
      for (const ping of state.coopPings) {
        const age = nowMs - ping.at;
        if (age < 0 || age > 7500) continue;
        const px = Math.round(toScreenX(ping.x));
        const py = Math.round(toScreenY(ping.y));
        const pulse = (age % 1200) / 1200;
        const alpha = Math.max(0.15, (1 - age / 7500) * (1 - pulse * 0.65));
        ctx.save();
        ctx.strokeStyle = `rgba(99, 179, 237, ${alpha.toFixed(2)})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(px, py, 12 + pulse * 36, 0, Math.PI * 2);
        ctx.stroke();
        ctx.font = 'bold 11px "Pretendard", sans-serif';
        ctx.fillStyle = '#EBF8FF';
        ctx.textAlign = 'center';
        ctx.fillText(`📍 ${ping.senderName}`, px, py - 16);
        ctx.restore();
      }

      // 8-B. 지옥·멸망 난이도 2.5D 글리치 괴물 렌더링 (RGB 색수차·찢어진 슬라이스·다중 눈동자)
      if (monster) {
        const mScrX = Math.round(toScreenX(monster.x));
        const mScrY = Math.round(toScreenY(monster.y));
        if (mScrX >= -100 && mScrX <= width + 100 && mScrY >= -100 && mScrY <= height + 100) {
          ctx.save();
          const tick = Math.floor(nowMs / 55);
          const isFleeing = monster.state === 'FLEE';
          const jx = Math.round(Math.sin(tick * 11.3) * 3);

          // 어두운 글리치 오라
          const mAura = ctx.createRadialGradient(mScrX, mScrY - 6, 4, mScrX, mScrY - 6, 48);
          mAura.addColorStop(
            0,
            isFleeing ? 'rgba(0, 245, 255, 0.42)' : 'rgba(255, 0, 110, 0.44)'
          );
          mAura.addColorStop(0.55, 'rgba(18, 0, 32, 0.25)');
          mAura.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = mAura;
          ctx.beginPath();
          ctx.arc(mScrX, mScrY - 6, 48, 0, Math.PI * 2);
          ctx.fill();

          // 수평으로 찢어지는 8개 글리치 슬라이스
          for (let s = 0; s < 8; s++) {
            const sy = mScrY - 26 + s * 5;
            const sw = s < 2 ? 18 : s < 5 ? 26 : 16;
            const tear =
              (tick + s * 3) % 4 === 0 ? Math.sin(tick * 2.7 + s) * 7 : 0;
            const sx = Math.round(mScrX - sw / 2 + jx + tear);

            ctx.fillStyle = 'rgba(0, 245, 255, 0.72)';
            ctx.fillRect(sx - 3, sy, sw, 5);
            ctx.fillStyle = isFleeing ? 'rgba(110, 200, 255, 0.72)' : 'rgba(255, 0, 110, 0.78)';
            ctx.fillRect(sx + 3, sy, sw, 5);
            ctx.fillStyle = '#07040C';
            ctx.fillRect(sx, sy, sw, 5);

            if ((tick + s) % 3 === 0) {
              ctx.fillStyle = s % 2 === 0 ? '#00F5FF' : '#FF006E';
              ctx.fillRect(sx - 5, sy + 1, sw + 10, 2);
            }
          }

          // 번뜩이는 글리치 눈동자
          ctx.fillStyle = isFleeing ? '#00F5FF' : '#FF2A4B';
          ctx.fillRect(mScrX - 6 + jx, mScrY - 20, 4, 3);
          ctx.fillRect(mScrX + 2 + jx, mScrY - 21, 4, 3);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(mScrX - 5 + jx, mScrY - 19, 2, 1);
          ctx.fillRect(mScrX + 3 + jx, mScrY - 20, 2, 1);

          // 머리 위 지능 상태 라벨
          ctx.font = '700 10px Silkscreen, DungGeunMo, monospace';
          const mLabel = monster.thoughtLabel || (isFleeing ? '⚡ 빛에 도주 중!' : '⚠ GLITCH 괴물');
          const tw = ctx.measureText(mLabel).width + 10;
          ctx.fillStyle = 'rgba(12, 4, 16, 0.9)';
          ctx.strokeStyle = isFleeing ? '#00F5FF' : '#FF006E';
          ctx.lineWidth = 1.2;
          ctx.fillRect(Math.round(mScrX - tw / 2), mScrY - 46, tw, 16);
          ctx.strokeRect(Math.round(mScrX - tw / 2), mScrY - 46, tw, 16);
          ctx.fillStyle = isFleeing ? '#7CE8FF' : '#FF5C8A';
          ctx.textAlign = 'center';
          ctx.fillText(mLabel, mScrX, mScrY - 35);
          ctx.restore();
        }
      }

      // 8-C. 26번방 보상 공 [왈순] 2.5D 렌더링 (회전 굴림 · 점프 바운스 그림자 · 근접 차기 안내)
      if (state.walsunBall.isOnMap) {
        const wb = state.walsunBall;
        const bx = Math.round(toScreenX(wb.x));
        const byGround = Math.round(toScreenY(wb.y));
        if (bx >= -70 && bx <= width + 70 && byGround >= -70 && byGround <= height + 70) {
          ctx.save();
          const liftPx = Math.round(wb.z * 26);
          const by = byGround - liftPx;
          const ballR = 15;
          const shadowScale = Math.max(0.42, 1 - wb.z * 0.22);

          // 바닥 타원 그림자
          ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
          ctx.beginPath();
          ctx.ellipse(bx, byGround + 10, ballR * shadowScale, ballR * 0.42 * shadowScale, 0, 0, Math.PI * 2);
          ctx.fill();

          // 회전하는 왈순 공 본체
          ctx.save();
          ctx.translate(bx, by);
          ctx.rotate(wb.spinAngle);
          ctx.beginPath();
          ctx.arc(0, 0, ballR, 0, Math.PI * 2);
          ctx.closePath();
          ctx.fillStyle = '#FFF9F0';
          ctx.fill();
          ctx.clip();
          const img = walsunImgRef.current;
          if (img && img.complete && img.naturalWidth > 0) {
            ctx.drawImage(img, -ballR, -ballR, ballR * 2, ballR * 2);
          } else {
            ctx.fillStyle = '#E53E3E';
            ctx.beginPath();
            ctx.arc(0, 0, ballR * 0.65, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();

          // 외곽 하이라이트 링
          const bDist = Math.hypot(wb.x - playerPos.x, wb.y - playerPos.y);
          ctx.strokeStyle = bDist <= 2.85 ? '#FAF089' : '#F6AD55';
          ctx.lineWidth = bDist <= 2.85 ? 2.4 : 1.6;
          ctx.beginPath();
          ctx.arc(bx, by, ballR, 0, Math.PI * 2);
          ctx.stroke();

          // 공 이름표 & 차기 힌트
          const bLabel = bDist <= 2.85 ? '⚽ 왈순 [Z] 차기' : '⚽ 왈순';
          ctx.font = '700 10px DungGeunMo, monospace';
          const btw = ctx.measureText(bLabel).width + 10;
          ctx.fillStyle = 'rgba(14, 12, 22, 0.88)';
          ctx.strokeStyle = bDist <= 2.85 ? '#F6E05E' : '#FC8181';
          ctx.lineWidth = 1.2;
          ctx.fillRect(Math.round(bx - btw / 2), by - ballR - 22, btw, 16);
          ctx.strokeRect(Math.round(bx - btw / 2), by - ballR - 22, btw, 16);
          ctx.fillStyle = '#FFF3C4';
          ctx.textAlign = 'center';
          ctx.fillText(bLabel, bx, by - ballR - 11);
          ctx.restore();
        }
      }

      // 9. 미궁 공기 중 떠다니는 사각 도트 반딧불/먼지 입자
      ctx.save();
      for (let i = 0; i < 20; i++) {
        const worldMoteX = ((i * 19.7 + nowMs * 0.00035 * ((i % 3) + 1)) % 28) + playerPos.x - 14;
        const worldMoteY = ((i * 13.3 + Math.sin(nowMs * 0.001 + i) * 1.5) % 20) + playerPos.y - 10;
        const mx = Math.round(toScreenX(worldMoteX));
        const my = Math.round(toScreenY(worldMoteY));
        const dPlayer = Math.hypot(mx - pScrX, my - pScrY);
        if (dPlayer < 230) {
          const alpha = (1 - dPlayer / 230) * 0.34;
          ctx.fillStyle = `rgba(250, 232, 165, ${alpha.toFixed(3)})`;
          ctx.fillRect(mx, my, 3, 3);
        }
      }
      ctx.restore();

      // 10. 야간 수장고 어둠 & 등불 조명 (쉬움 모드는 맵 전체가 밝게 유지 + 등불 강화/봉화대/안전 등불 광원!)
      ctx.save();
      const flicker = Math.sin(nowMs * 0.009) * 4 + Math.cos(nowMs * 0.021) * 2;
      const tierLightMult = lanternTier === 3 ? 1.58 : lanternTier === 2 ? 1.28 : 1.0;
      const lanternBoost = (selectedHotbarIndex === 1 ? 1.22 : 1.0) * tierLightMult;
      const lightRadius = 7.4 * PPM * lanternBoost + flicker;

      if (isBrightMap) {
        // 쉬움 모드: 어둠 차단 없이 전체 수장고를 환하고 선명하게 유지!
        ctx.fillStyle = 'rgba(255, 246, 224, 0.05)';
        ctx.fillRect(0, 0, width, height);
      } else {
        const lightGrad = ctx.createRadialGradient(pScrX, pScrY, 20, pScrX, pScrY, lightRadius);
        lightGrad.addColorStop(0, 'rgba(250, 220, 150, 0.08)');
        lightGrad.addColorStop(0.46, 'rgba(16, 15, 22, 0.20)');
        lightGrad.addColorStop(0.85, 'rgba(7, 7, 11, 0.74)');
        lightGrad.addColorStop(1, 'rgba(4, 4, 7, 0.92)');

        ctx.fillStyle = lightGrad;
        ctx.fillRect(0, 0, width, height);

        // 점화된 성화 봉화대 & 황실 안전 등불 주변 어둠 완화 스크린 광원
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        for (const bObj of roomLayout.placedObjects) {
          const isActiveLight =
            bObj.type === 'LANTERN_POST' ||
            (bObj.type === 'BRAZIER' && litBrazierIds.includes(bObj.id));
          if (!isActiveLight) continue;
          const bx = toScreenX(bObj.position.x);
          const by = toScreenY(bObj.position.y);
          if (bx < -240 || bx > width + 240 || by < -240 || by > height + 240) continue;
          const br = (bObj.type === 'LANTERN_POST' ? 6.6 : 6.2) * PPM + flicker * 0.8;
          const bGrad = ctx.createRadialGradient(bx, by, 8, bx, by, br);
          bGrad.addColorStop(0, 'rgba(255, 226, 132, 0.44)');
          bGrad.addColorStop(0.55, 'rgba(200, 130, 50, 0.18)');
          bGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = bGrad;
          ctx.beginPath();
          ctx.arc(bx, by, br, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        const coneGrad = ctx.createRadialGradient(
          pScrX,
          pScrY,
          12,
          pScrX,
          pScrY,
          lightRadius * 1.3
        );
        coneGrad.addColorStop(0, 'rgba(255, 238, 185, 0.16)');
        coneGrad.addColorStop(0.65, 'rgba(235, 198, 120, 0.06)');
        coneGrad.addColorStop(1, 'rgba(255, 235, 180, 0)');

        ctx.fillStyle = coneGrad;
        ctx.beginPath();
        ctx.moveTo(pScrX, pScrY);
        ctx.arc(pScrX, pScrY, lightRadius * 1.3, facingAngle - Math.PI / 5.2, facingAngle + Math.PI / 5.2);
        ctx.closePath();
        ctx.fill();
      }

      // 2.5D 글리치 괴물 근접 경고 스캔라인 & 피격 충격 플래시
      if (monster && monster.state !== 'FLEE' && hidingWardrobeId === null) {
        const mDist = Math.hypot(monster.x - playerPos.x, monster.y - playerPos.y);
        if (mDist < 16) {
          const fear = Math.max(0, Math.min(1, 1 - mDist / 16));
          const gTick = Math.floor(nowMs / 65);
          for (let i = 0; i < Math.ceil(fear * 7); i++) {
            const gy = (gTick * 71 + i * 191) % Math.max(10, Math.floor(height));
            ctx.fillStyle =
              i % 2 === 0
                ? `rgba(255, 0, 110, ${(fear * 0.24).toFixed(2)})`
                : `rgba(0, 245, 255, ${(fear * 0.18).toFixed(2)})`;
            ctx.fillRect(0, gy, width, 3);
          }
          ctx.strokeStyle = `rgba(255, 26, 78, ${(fear * 0.4).toFixed(2)})`;
          ctx.lineWidth = Math.max(4, fear * 14);
          ctx.strokeRect(0, 0, width, height);
        }
      }
      const dmgAge2D = nowMs - lastDamagedAt;
      if (lastDamagedAt > 0 && dmgAge2D >= 0 && dmgAge2D < 520) {
        ctx.fillStyle = `rgba(220, 20, 60, ${((1 - dmgAge2D / 520) * 0.5).toFixed(2)})`;
        ctx.fillRect(0, 0, width, height);
      }

      // 2.5D 공명 소나 파동 링 & 최근접 유물 방향 나침반 화살표
      if (nowMs < radarActiveUntil) {
        const waveProg = ((nowMs % 1600) / 1600);
        const waveR = 24 + waveProg * 280;
        ctx.strokeStyle = `rgba(246, 224, 94, ${(0.72 * (1 - waveProg)).toFixed(2)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(pScrX, pScrY, waveR, 0, Math.PI * 2);
        ctx.stroke();

        let nearestRelic: PlacedRoomObject | null = null;
        let nearestDist = Infinity;
        for (const p of roomLayout.placedObjects) {
          if (!p.isCollected && p.type === 'HISTORICAL_OBJECT') {
            const d = playerPos.distanceTo(p.position);
            if (d < nearestDist) {
              nearestDist = d;
              nearestRelic = p;
            }
          }
        }
        if (nearestRelic && nearestDist > 1.8) {
          const ang = Math.atan2(
            nearestRelic.position.y - playerPos.y,
            nearestRelic.position.x - playerPos.x
          );
          const ax = pScrX + Math.cos(ang) * 44;
          const ay = pScrY + Math.sin(ang) * 44;
          ctx.save();
          ctx.translate(ax, ay);
          ctx.rotate(ang);
          ctx.fillStyle = '#F6E05E';
          ctx.strokeStyle = '#09090D';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(9, 0);
          ctx.lineTo(-6, -6);
          ctx.lineTo(-3, 0);
          ctx.lineTo(-6, 6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }

      ctx.restore();
      } // end TOP_DOWN branch

      // 10-B. 공명 레이더 가동 시 상단 중앙 최근접 미발견 유물 방위 배너 (1인칭 & 2.5D 공통)
      if (nowMs < radarActiveUntil) {
        let nearestObj: PlacedRoomObject | null = null;
        let minRelicDist = Infinity;
        for (const p of roomLayout.placedObjects) {
          if (!p.isCollected && p.type === 'HISTORICAL_OBJECT') {
            const d = playerPos.distanceTo(p.position);
            if (d < minRelicDist) {
              minRelicDist = d;
              nearestObj = p;
            }
          }
        }
        const remainSec = Math.max(1, Math.ceil((radarActiveUntil - nowMs) / 1000));
        let radarMsg = `🧭 공명 레이더 활성 (${remainSec}초)`;
        if (nearestObj) {
          const ang = Math.atan2(
            nearestObj.position.y - playerPos.y,
            nearestObj.position.x - playerPos.x
          );
          radarMsg += ` · 최근접 미발견 보물: ${formatCompassHeading(ang)} ${minRelicDist.toFixed(1)}m`;
        }
        ctx.save();
        ctx.font = '700 11.5px DungGeunMo, "Pretendard Variable", sans-serif';
        const rw = ctx.measureText(radarMsg).width + 28;
        const rx = Math.round(width * 0.5 - rw * 0.5);
        const ry = cameraMode === 'FIRST_PERSON' ? 48 : 18;
        ctx.fillStyle = 'rgba(18, 16, 10, 0.92)';
        ctx.strokeStyle = '#F6E05E';
        ctx.lineWidth = 1.4;
        ctx.fillRect(rx, ry, rw, 26);
        ctx.strokeRect(rx, ry, rw, 26);
        ctx.fillStyle = '#FAF089';
        ctx.textAlign = 'center';
        ctx.fillText(radarMsg, width * 0.5, ry + 17);
        ctx.restore();
      }

      // 11. 하단 근접 상호작용·채굴 프롬프트 바 (1인칭 & 2.5D 공통 액션바)
      if (nearbyInteractive) {
        ctx.save();
        const isSealedBlock =
          (nearbyInteractive.blockEncased && nearbyInteractive.blockEncased.hp > 0) ||
          nearbyInteractive.type === 'MINEABLE_RUBBLE';

        let keyLabel = isSealedBlock ? 'R' : 'V';
        let actionVerb = '조사하기';
        let targetTitle = nearbyInteractive.name;

        if (isSealedBlock) {
          const hpCur = nearbyInteractive.blockEncased?.hp ?? 1;
          const hpMax = nearbyInteractive.blockEncased?.maxHp ?? 3;
          const v = nearbyInteractive.blockEncased?.variant ?? 'STONE';
          actionVerb =
            v === 'ANCIENT_TIMBER' || v === 'BIRCH_TIMBER'
              ? `벌목하기 (${hpCur}/${hpMax})`
              : v === 'CRACKED_BRICK'
              ? `균열 비밀벽 파쇄 (${hpCur}/${hpMax})`
              : `곡괭이로 채굴 (${hpCur}/${hpMax})`;
          if (nearbyInteractive.type === 'HISTORICAL_OBJECT') {
            targetTitle = `${getBlockDisplayName(v)} (내부 보물 미확인)`;
          }
        } else if (nearbyInteractive.type === 'WARDROBE') {
          actionVerb = hidingWardrobeId ? '옷장에서 나오기' : '옷장 안에 숨기 (괴물 회피)';
        } else if (nearbyInteractive.type === 'LANTERN_POST') {
          actionVerb = '안전 등불 확인 (괴물 퇴치 · 활력 회복)';
        } else if (nearbyInteractive.type === 'BRAZIER') {
          const isLit = litBrazierIds.includes(nearbyInteractive.id);
          actionVerb = isLit ? '성화 온기 쬐기 (활력 회복)' : '성화 봉화대 점화 (+3💎 · 활력 완충)';
        } else if (nearbyInteractive.type === 'CRAFTING_MATERIAL') {
          actionVerb = '재료 습득';
        } else if (nearbyInteractive.type === 'CRAFTING_RECIPE') {
          actionVerb = '조합법 도면 습득';
        } else if (nearbyInteractive.type === 'FURNITURE') {
          actionVerb = '가구·사물 수색';
        } else if (nearbyInteractive.type === 'HISTORICAL_OBJECT') {
          const cat = (nearbyInteractive.data as { category?: string } | undefined)?.category;
          actionVerb = '보물·인물 감정';
          targetTitle = `${getMaskedHistoricalTitle(cat)} (정답 시 이름 공개)`;
        } else if (nearbyInteractive.type === 'WORKBENCH') {
          actionVerb = '제작 조립 조작창 열기';
          targetTitle = '장인 도구 제작대';
        } else if (nearbyInteractive.type === 'ALTAR') {
          actionVerb = '시대 복원 제단 열기';
          targetTitle = '10슬롯 연대기 봉안소';
        } else if (nearbyInteractive.type === 'NARROW_GAP') {
          actionVerb = '열쇠 드래그 인양창 열기';
          targetTitle = '도서관 심층 서가 뒤 균열';
        } else if (nearbyInteractive.type === 'BOOKSHELF') {
          actionVerb = '조합법 비전서 열람·해금';
          targetTitle = '황실 공작 비록 서가';
        } else if (nearbyInteractive.type === 'LOCKED_DOOR') {
          actionVerb = '열쇠로 방문 잠금 해제';
          targetTitle = '⑫ 황실 봉인 출구실 잠금문';
        } else if (nearbyInteractive.type === 'SECRET_ROOM_DOOR') {
          actionVerb =
            puzzlePieceCount >= 4
              ? '퍼즐 4조각으로 26번방 개방'
              : `26번방 봉인 확인 (퍼즐 ${puzzlePieceCount}/4)`;
          targetTitle = '26번방 · 비밀의 방 봉인문';
        } else if (nearbyInteractive.type === 'PUZZLE_PIECE') {
          actionVerb = '퍼즐 조각 습득';
        } else if (nearbyInteractive.type === 'EXIT_GATE') {
          actionVerb = '최종 시공간 탈출 시도';
          targetTitle = '출구실 내부 탈출 출구';
        }

        const fullPrompt = `${actionVerb}  —  ${targetTitle}`;
        ctx.font = '700 13px DungGeunMo, "Pretendard Variable", sans-serif';
        const textW = ctx.measureText(fullPrompt).width;
        const boxW = Math.round(textW + 68);
        const boxH = 38;
        const boxX = Math.round(width / 2 - boxW / 2);
        const boxY = height - 138;

        ctx.fillStyle = 'rgba(18, 18, 26, 0.95)';
        ctx.fillRect(boxX, boxY, boxW, boxH);
        ctx.strokeStyle = '#09090D';
        ctx.lineWidth = 2;
        ctx.strokeRect(boxX, boxY, boxW, boxH);
        ctx.strokeStyle = isSealedBlock ? '#63B3ED' : '#E5BE67';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(boxX + 2, boxY + 2, boxW - 4, boxH - 4);

        // 물리 키 배지
        ctx.fillStyle = isSealedBlock ? '#63B3ED' : '#E5BE67';
        ctx.fillRect(boxX + 12, boxY + 9, 22, 20);

        ctx.font = '700 12px Silkscreen, DungGeunMo, monospace';
        ctx.fillStyle = '#0B0B0E';
        ctx.textAlign = 'center';
        ctx.fillText(keyLabel, boxX + 23, boxY + 23);

        ctx.font = '700 13px DungGeunMo, "Pretendard Variable", sans-serif';
        ctx.fillStyle = '#F7F3EA';
        ctx.textAlign = 'left';
        ctx.fillText(fullPrompt, boxX + 44, boxY + 24);
        ctx.restore();
      }

      // 12. 좌측 상단 블록 좌표·방위각 & 구역 명판 (하단 StaminaHud 346px와 좌우 정렬 + 방별 크기 표시)
      {
        ctx.save();
        const activeRoom = roomLayout.rooms?.find(
          (r) =>
            playerPos.x >= r.x &&
            playerPos.x <= r.x + r.w &&
            playerPos.y >= r.y &&
            playerPos.y <= r.y + r.h
        );
        let cleanLoc: string;
        if (activeRoom) {
          const shortTitle = activeRoom.shortLabel.replace(/^[①-⑳]\s*/, '');
          cleanLoc = `${String(activeRoom.roomNumber).padStart(2, '0')}관·${shortTitle} (${activeRoom.w}×${activeRoom.h}m)`;
        } else {
          const rawLoc = (currentRoomName || '황실 수장고 중앙 로비').replace(/^[①-⑳]\s*/, '');
          cleanLoc = rawLoc.length > 14 ? `${rawLoc.slice(0, 14)}…` : rawLoc;
        }
        const headingLabel =
          cameraMode === 'FIRST_PERSON'
            ? `${formatCompassHeading(playerYaw)} · ${playerPos.x.toFixed(0)},${playerPos.y.toFixed(0)}`
            : `XYZ ${playerPos.x.toFixed(0)}/${(64 + jumpOffsetZ).toFixed(0)}/${playerPos.y.toFixed(0)}`;

        const locBoxW = Math.min(346, width - 32);
        ctx.fillStyle = 'rgba(18, 18, 25, 0.92)';
        ctx.fillRect(16, 16, locBoxW, 38);
        ctx.strokeStyle = '#09090D';
        ctx.lineWidth = 2;
        ctx.strokeRect(16, 16, locBoxW, 38);
        ctx.strokeStyle = 'rgba(200, 168, 107, 0.45)';
        ctx.lineWidth = 1;
        ctx.strokeRect(18, 18, locBoxW - 4, 34);

        // 사각 금블록 인장
        ctx.fillStyle = cameraMode === 'FIRST_PERSON' ? '#7FD8A2' : '#E5BE67';
        ctx.fillRect(26, 30, 10, 10);
        ctx.fillStyle = '#FFF6CF';
        ctx.fillRect(27, 31, 4, 4);

        ctx.font = '700 12px DungGeunMo, "Pretendard Variable", sans-serif';
        ctx.fillStyle = '#F4F0E8';
        ctx.textAlign = 'left';
        ctx.fillText(cleanLoc, 43, 39);

        ctx.font = '700 9.5px Silkscreen, DungGeunMo, monospace';
        ctx.fillStyle = '#C8A86B';
        ctx.textAlign = 'right';
        ctx.fillText(headingLabel, 16 + locBoxW - 11, 39);
        ctx.restore();
      }

      // 13. 우측 상단 복셀 지도 미니맵 HUD ([M] 키 또는 클릭 확대/축소, 1인칭 실시간 시야각 연동)
      {
        ctx.save();
        const mmW = isMapExpanded ? Math.min(760, width - 36) : 252;
        const mmH = isMapExpanded ? Math.min(540, height - 36) : 184;
        const mmX = width - mmW - 16;
        const mmY = 16;

        ctx.fillStyle = 'rgba(14, 15, 22, 0.95)';
        ctx.fillRect(mmX, mmY, mmW, mmH);
        ctx.strokeStyle = '#09090D';
        ctx.lineWidth = 2;
        ctx.strokeRect(mmX, mmY, mmW, mmH);
        ctx.strokeStyle = isMapExpanded ? '#E5BE67' : 'rgba(200, 168, 107, 0.48)';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(mmX + 2, mmY + 2, mmW - 4, mmH - 4);

        // 상단 도면 헤더 바
        ctx.fillStyle = 'rgba(200, 168, 107, 0.1)';
        ctx.fillRect(mmX + 2, mmY + 2, mmW - 4, 22);

        const isRadarOn = nowMs < radarActiveUntil;
        ctx.font = '700 9.5px Silkscreen, DungGeunMo, monospace';
        ctx.fillStyle = isRadarOn ? '#FAF089' : '#E5BE67';
        ctx.textAlign = 'left';
        ctx.fillText(
          isRadarOn
            ? '🧭 RELIC SONAR ACTIVE'
            : cameraMode === 'FIRST_PERSON'
            ? '1P RADAR · MAP'
            : 'UNIFIED 10-ERA MAP',
          mmX + 10,
          mmY + 16
        );

        ctx.font = '700 10px DungGeunMo, monospace';
        ctx.fillStyle = '#B5AEA0';
        ctx.textAlign = 'right';
        ctx.fillText(isMapExpanded ? '[M] 축소' : '[M] 확대', mmX + mmW - 10, mmY + 16);

        const legendH = isMapExpanded ? 22 : 0;
        const mmInnerX = mmX + 10;
        const mmInnerY = mmY + 28;
        const mmInnerW = mmW - 20;
        const mmInnerH = mmH - 36 - legendH;

        const mapScaleX = mmInnerW / roomLayout.mapWidthMeters;
        const mapScaleY = mmInnerH / roomLayout.mapHeightMeters;

        if (roomLayout.corridors) {
          for (const c of roomLayout.corridors) {
            ctx.fillStyle = c.isLobby ? 'rgba(78, 34, 38, 0.78)' : 'rgba(28, 30, 42, 0.88)';
            ctx.fillRect(
              mmInnerX + c.x * mapScaleX,
              mmInnerY + c.y * mapScaleY,
              c.w * mapScaleX,
              c.h * mapScaleY
            );
          }
        }

        if (roomLayout.rooms) {
          for (const r of roomLayout.rooms) {
            ctx.fillStyle = r.bgTileColor;
            ctx.fillRect(
              mmInnerX + r.x * mapScaleX,
              mmInnerY + r.y * mapScaleY,
              r.w * mapScaleX,
              r.h * mapScaleY
            );
            if (r.isLockedExitRoom) {
              ctx.strokeStyle = isExitRoomUnlocked ? '#68D391' : '#ECC94B';
              ctx.lineWidth = isMapExpanded ? 2 : 1.4;
              ctx.strokeRect(
                mmInnerX + r.x * mapScaleX,
                mmInnerY + r.y * mapScaleY,
                r.w * mapScaleX,
                r.h * mapScaleY
              );
            } else if (r.isLockedSecretRoom) {
              ctx.strokeStyle = isSecretRoom26Unlocked ? '#68D391' : '#B794F4';
              ctx.lineWidth = isMapExpanded ? 2 : 1.5;
              ctx.strokeRect(
                mmInnerX + r.x * mapScaleX,
                mmInnerY + r.y * mapScaleY,
                r.w * mapScaleX,
                r.h * mapScaleY
              );
            }
          }
        }

        if (roomLayout.walls) {
          for (const w of roomLayout.walls) {
            if (w.kind === 'BLOCKADE') {
              ctx.fillStyle = '#E05A52';
            } else if (w.kind === 'LOW_ARCH') {
              ctx.fillStyle = '#68D391';
            } else if (w.kind === 'INTERNAL') {
              ctx.fillStyle = 'rgba(200, 168, 107, 0.48)';
            } else {
              ctx.fillStyle = 'rgba(200, 168, 107, 0.82)';
            }
            ctx.fillRect(
              mmInnerX + w.x * mapScaleX,
              mmInnerY + w.y * mapScaleY,
              Math.max(1.2, w.w * mapScaleX),
              Math.max(1.2, w.h * mapScaleY)
            );
          }
        }

        // 미채굴 봉인 블록·단축 통로 & 점화 봉화대 & 공명 레이더 유물 위치 미니맵 표시
        for (const p of roomLayout.placedObjects) {
          if (p.isCollected) continue;

          if (p.type === 'BRAZIER' && litBrazierIds.includes(p.id)) {
            ctx.fillStyle = '#F6AD55';
            ctx.fillRect(
              Math.round(mmInnerX + p.position.x * mapScaleX - 2),
              Math.round(mmInnerY + p.position.y * mapScaleY - 2),
              4,
              4
            );
            continue;
          }

          if ((isMapExpanded || isRadarOn) && p.blockEncased && p.blockEncased.hp > 0) {
            ctx.fillStyle =
              p.blockEncased.variant === 'CRACKED_BRICK'
                ? '#F687B3'
                : p.blockEncased.variant === 'CRYSTAL_BEACON'
                ? '#76E4F7'
                : '#63B3ED';
            ctx.fillRect(
              Math.round(mmInnerX + p.position.x * mapScaleX - 2),
              Math.round(mmInnerY + p.position.y * mapScaleY - 2),
              4,
              4
            );
          }

          if (isRadarOn && p.type === 'HISTORICAL_OBJECT') {
            const pulseSz = Math.sin(nowMs * 0.01) > 0 ? 5 : 4;
            ctx.fillStyle = '#FAF089';
            ctx.fillRect(
              Math.round(mmInnerX + p.position.x * mapScaleX - pulseSz / 2),
              Math.round(mmInnerY + p.position.y * mapScaleY - pulseSz / 2),
              pulseSz,
              pulseSz
            );
          }
        }
        if (isRadarOn) {
          for (const f of roomLayout.allFurniture) {
            if (f.hiddenPayload && !f.hiddenPayload.isCollected) {
              ctx.fillStyle = f.hiddenPayload.payloadType === 'HISTORICAL_OBJECT' ? '#FAF089' : '#68D391';
              ctx.fillRect(
                Math.round(mmInnerX + (f.x + f.w * 0.5) * mapScaleX - 2),
                Math.round(mmInnerY + (f.y + f.h * 0.5) * mapScaleY - 2),
                4,
                4
              );
            }
          }
        }

        // 미수집 퍼즐 조각 4개 위치를 미니맵에 보랏빛·황금 점멸 마커로 표시 (26번방 탐색 가이드)
        const puzzleBlink = 0.65 + 0.35 * Math.sin(nowMs * 0.008);
        for (const pObj of roomLayout.placedObjects) {
          if (pObj.type !== 'PUZZLE_PIECE' || pObj.isCollected) continue;
          const px = Math.round(mmInnerX + pObj.position.x * mapScaleX);
          const py = Math.round(mmInnerY + pObj.position.y * mapScaleY);
          const sz = isMapExpanded ? 7 : 5;
          ctx.fillStyle = `rgba(183, 148, 244, ${puzzleBlink.toFixed(2)})`;
          ctx.fillRect(px - Math.floor(sz / 2), py - Math.floor(sz / 2), sz, sz);
          ctx.strokeStyle = '#F6E05E';
          ctx.lineWidth = 1;
          ctx.strokeRect(px - Math.floor(sz / 2), py - Math.floor(sz / 2), sz, sz);
        }

        const isAltarDiscovered = Boolean(
          roomLayout.placedObjects.find((p) => p.id === 'ALTAR')?.isDiscovered
        );
        const isWorkbenchDiscovered = Boolean(
          roomLayout.placedObjects.find((p) => p.id === 'WORKBENCH')?.isDiscovered
        );
        const isGapDiscovered = Boolean(
          roomLayout.placedObjects.find((p) => p.id === 'NARROW_GAP')?.isDiscovered
        );

        if (roomLayout.rooms) {
          for (const r of roomLayout.rooms) {
            const rcx = mmInnerX + (r.x + r.w / 2) * mapScaleX;
            const rcy = mmInnerY + (r.y + r.h / 2) * mapScaleY;
            const numStr = String(r.roomNumber).padStart(2, '0');
            const isUndiscoveredLandmarkRoom =
              (r.id === 'ROOM_CORE_ALTAR' && !isAltarDiscovered) ||
              (r.id === 'ROOM_CORE_WORKSHOP' && !isWorkbenchDiscovered);
            const cleanShort = isUndiscoveredLandmarkRoom
              ? '??? 미탐사 구역'
              : r.shortLabel.replace(/^[①-⑳]\s*/, '');

            if (isMapExpanded) {
              const label = isUndiscoveredLandmarkRoom
                ? '?? 미탐사 구역'
                : `${numStr} ${cleanShort}`;
              const dimLabel = r.isLockedExitRoom
                ? `${r.w}×${r.h}m · ${isExitRoomUnlocked ? '🔓개방' : '🔒열쇠문'}`
                : `${r.w}×${r.h}m`;
              ctx.font = '700 10px DungGeunMo, monospace';
              ctx.textAlign = 'center';
              ctx.strokeStyle = 'rgba(5, 5, 8, 0.94)';
              ctx.lineWidth = 3;
              ctx.strokeText(label, rcx, rcy - 3);
              ctx.fillStyle = isUndiscoveredLandmarkRoom
                ? '#969084'
                : r.isLockedExitRoom
                ? isExitRoomUnlocked
                  ? '#9AE6B4'
                  : '#FAF089'
                : '#F7F3EA';
              ctx.fillText(label, rcx, rcy - 3);

              ctx.font = '700 8.5px Silkscreen, DungGeunMo, monospace';
              ctx.strokeText(dimLabel, rcx, rcy + 10);
              ctx.fillStyle = r.isLockedExitRoom
                ? isExitRoomUnlocked
                  ? '#68D391'
                  : '#ECC94B'
                : '#C8A86B';
              ctx.fillText(dimLabel, rcx, rcy + 10);
            } else {
              ctx.font = '700 8px Silkscreen, DungGeunMo, monospace';
              ctx.textAlign = 'center';
              ctx.fillStyle = isUndiscoveredLandmarkRoom
                ? '#969084'
                : r.isLockedExitRoom
                ? isExitRoomUnlocked
                  ? '#68D391'
                  : '#FAF089'
                : 'rgba(229, 190, 103, 0.85)';
              ctx.fillText(isUndiscoveredLandmarkRoom ? '??' : numStr, rcx, rcy + 3);
            }
          }
        }

        const drawMmSquare = (mx: number, my: number, color: string, sz = 5) => {
          const px = Math.round(mmInnerX + mx * mapScaleX - sz / 2);
          const py = Math.round(mmInnerY + my * mapScaleY - sz / 2);
          ctx.fillStyle = '#09090D';
          ctx.fillRect(px - 1, py - 1, sz + 2, sz + 2);
          ctx.fillStyle = color;
          ctx.fillRect(px, py, sz, sz);
        };

        if (isAltarDiscovered) {
          drawMmSquare(roomLayout.altarPos.x, roomLayout.altarPos.y, '#FAF089', isMapExpanded ? 7 : 5);
        }
        if (isWorkbenchDiscovered) {
          drawMmSquare(roomLayout.workbenchPos.x, roomLayout.workbenchPos.y, '#68D391', isMapExpanded ? 7 : 5);
        }
        if (roomLayout.bookshelfPos) {
          drawMmSquare(roomLayout.bookshelfPos.x, roomLayout.bookshelfPos.y, '#E5BE67', isMapExpanded ? 6 : 4);
        }
        if (isMapExpanded && isGapDiscovered) {
          drawMmSquare(roomLayout.narrowGapPos.x, roomLayout.narrowGapPos.y, '#FC8181', 6);
        }
        if (roomLayout.exitDoorPos) {
          drawMmSquare(
            roomLayout.exitDoorPos.x,
            roomLayout.exitDoorPos.y,
            isExitRoomUnlocked ? '#68D391' : '#ECC94B',
            isMapExpanded ? 7 : 5
          );
        }
        drawMmSquare(roomLayout.exitGatePos.x, roomLayout.exitGatePos.y, '#F56565', isMapExpanded ? 7 : 5);

        // 9개 은신 옷장(보라) & 4기 황실 안전 등불(밝은 금빛) 미니맵 표시
        for (const p of roomLayout.placedObjects) {
          if (p.type === 'WARDROBE') {
            drawMmSquare(p.position.x, p.position.y, '#B794F4', isMapExpanded ? 6 : 4);
          } else if (p.type === 'LANTERN_POST') {
            drawMmSquare(p.position.x, p.position.y, '#FEFCBF', isMapExpanded ? 6 : 4);
          }
        }

        // 9번방·14번방 사이 복도 축구 골대(에메랄드/흰색) 및 공 [왈순](붉은/금색) 미니맵 마커
        if (roomLayout.soccerGoal) {
          const sg = roomLayout.soccerGoal;
          drawMmSquare(sg.x + sg.w * 0.5, sg.y + sg.h * 0.5, '#68D391', isMapExpanded ? 8 : 6);
        }
        if (state.walsunBall.isOnMap) {
          const wbFlash = Math.floor(nowMs / 240) % 2 === 0;
          drawMmSquare(
            state.walsunBall.x,
            state.walsunBall.y,
            wbFlash ? '#FF3B6B' : '#FAF089',
            isMapExpanded ? 7 : 5
          );
        }

        // 글리치 괴물 미니맵 마커 (지옥·멸망 모드)
        if (monster) {
          const mFlash = Math.floor(nowMs / 160) % 2 === 0;
          drawMmSquare(
            monster.x,
            monster.y,
            monster.state === 'FLEE'
              ? '#00F5FF'
              : mFlash
              ? '#FF006E'
              : '#FFFFFF',
            isMapExpanded ? 8 : 6
          );
        }

        // 2인 협동 동료(2P) & 위치 핑 미니맵 마커
        if (state.remotePartner) {
          drawMmSquare(
            state.remotePartner.x,
            state.remotePartner.y,
            '#63B3ED',
            isMapExpanded ? 8 : 6
          );
        }
        for (const ping of state.coopPings) {
          const age = nowMs - ping.at;
          if (age < 0 || age > 7500) continue;
          const pmx = Math.round(mmInnerX + ping.x * mapScaleX);
          const pmy = Math.round(mmInnerY + ping.y * mapScaleY);
          const pulse = (age % 1000) / 1000;
          ctx.strokeStyle = `rgba(99, 179, 237, ${(1 - pulse).toFixed(2)})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(pmx, pmy, 4 + pulse * (isMapExpanded ? 18 : 10), 0, Math.PI * 2);
          ctx.stroke();
        }

        // 플레이어 사각 마커 & 시야 콘 (1인칭일 때 playerYaw 연속 각도 반영!)
        const plMmX = Math.round(mmInnerX + playerPos.x * mapScaleX);
        const plMmY = Math.round(mmInnerY + playerPos.y * mapScaleY);
        const coneCenterRad = cameraMode === 'FIRST_PERSON' ? playerYaw : facingAngle;
        const coneHalfSpan = cameraMode === 'FIRST_PERSON' ? 0.58 : 0.5;

        ctx.fillStyle = 'rgba(127, 216, 162, 0.28)';
        ctx.beginPath();
        ctx.moveTo(plMmX, plMmY);
        ctx.arc(
          plMmX,
          plMmY,
          isMapExpanded ? 18 : 11,
          coneCenterRad - coneHalfSpan,
          coneCenterRad + coneHalfSpan
        );
        ctx.closePath();
        ctx.fill();

        const pSz = isMapExpanded ? 7 : 5;
        ctx.fillStyle = '#09090D';
        ctx.fillRect(plMmX - Math.ceil(pSz / 2) - 1, plMmY - Math.ceil(pSz / 2) - 1, pSz + 2, pSz + 2);
        ctx.fillStyle = '#7FD8A2';
        ctx.fillRect(plMmX - Math.floor(pSz / 2), plMmY - Math.floor(pSz / 2), pSz, pSz);

        if (isMapExpanded) {
          const items: Array<{ color: string; label: string }> = [
            ...(isAltarDiscovered ? [{ color: '#FAF089', label: '복원 제단(발견)' }] : []),
            ...(isWorkbenchDiscovered ? [{ color: '#68D391', label: '제작대(발견)' }] : []),
            { color: '#B794F4', label: '옷장(9)' },
            { color: '#FEFCBF', label: '안전등불' },
            ...(state.remotePartner ? [{ color: '#63B3ED', label: '동료(2P)' }] : []),
            ...(monster ? [{ color: '#FF006E', label: '괴물' }] : []),
            { color: '#63B3ED', label: '채굴블록' },
            {
              color: isExitRoomUnlocked ? '#68D391' : '#ECC94B',
              label: isExitRoomUnlocked ? '출구문(개방)' : '출구문(열쇠)',
            },
            { color: '#7FD8A2', label: '현재위치' },
          ];
          const ly = mmY + mmH - 9;
          let lx = mmX + 16;
          ctx.font = '700 9.5px DungGeunMo, monospace';
          ctx.textAlign = 'left';
          for (const it of items) {
            ctx.fillStyle = it.color;
            ctx.fillRect(lx, ly - 6, 6, 6);
            ctx.fillStyle = '#D4CFC3';
            ctx.fillText(it.label, lx + 9, ly);
            lx += ctx.measureText(it.label).width + 22;
          }
        }

        ctx.restore();
      }

      // 13. 왈순 골인 축하 다연발 폭죽(Fireworks) & GOAL 배너 (1인칭 & 2.5D 공통 최상단 오버레이)
      const fwEvent = state.lastGoalFireworkEvent;
      if (fwEvent && fwEvent.id !== processedGoalEventIdRef.current) {
        processedGoalEventIdRef.current = fwEvent.id;
        goalBannerRef.current = { until: nowMs + 3400, goalCount: fwEvent.goalCount };
        const palettes = [
          ['#FAF089', '#F6AD55', '#FFFFFF'],
          ['#FF3B6B', '#FF85A2', '#FFF3C4'],
          ['#00F5FF', '#63B3ED', '#FFFFFF'],
          ['#68D391', '#9AE6B4', '#FAF089'],
          ['#D6BCFA', '#B794F4', '#FFFFFF'],
          ['#F6E05E', '#FF006E', '#00F5FF'],
          ['#FF6B6B', '#FFD93D', '#6BCB77'],
        ];
        const burstSpecs = [
          { delay: 0, sx: 0.5, sy: 0.28 },
          { delay: 220, sx: 0.28, sy: 0.34 },
          { delay: 420, sx: 0.72, sy: 0.32 },
          { delay: 700, sx: 0.38, sy: 0.22 },
          { delay: 980, sx: 0.64, sy: 0.24 },
          { delay: 1320, sx: 0.24, sy: 0.42 },
          { delay: 1620, sx: 0.76, sy: 0.4 },
          { delay: 1960, sx: 0.5, sy: 0.25 },
        ];
        for (let bi = 0; bi < burstSpecs.length; bi++) {
          const spec = burstSpecs[bi];
          pendingFireworkBurstsRef.current.push({
            triggerAt: nowMs + spec.delay,
            sxRatio: spec.sx,
            syRatio: spec.sy,
            palette: palettes[bi % palettes.length],
          });
        }
      }

      // 예약된 폭죽 폭발 생성
      if (pendingFireworkBurstsRef.current.length > 0) {
        const remainingBursts: typeof pendingFireworkBurstsRef.current = [];
        for (const b of pendingFireworkBurstsRef.current) {
          if (nowMs >= b.triggerAt) {
            const bx = width * b.sxRatio;
            const by = height * b.syRatio;
            const sparkCount = 42;
            for (let si = 0; si < sparkCount; si++) {
              const angle = (Math.PI * 2 * si) / sparkCount + (Math.random() - 0.5) * 0.16;
              const spd = 95 + Math.random() * 210;
              fireworkSparksRef.current.push({
                x: bx,
                y: by,
                vx: Math.cos(angle) * spd,
                vy: Math.sin(angle) * spd - 35,
                color: b.palette[si % b.palette.length],
                bornAt: nowMs,
                lifeMs: 900 + Math.random() * 650,
                size: 2.6 + Math.random() * 2.8,
              });
            }
          } else {
            remainingBursts.push(b);
          }
        }
        pendingFireworkBurstsRef.current = remainingBursts;
      }

      // 활성 폭죽 불꽃 파티클 업데이트 및 렌더링
      if (fireworkSparksRef.current.length > 0) {
        ctx.save();
        const aliveSparks: typeof fireworkSparksRef.current = [];
        for (const sp of fireworkSparksRef.current) {
          const age = nowMs - sp.bornAt;
          if (age > sp.lifeMs) continue;
          const prevX = sp.x;
          const prevY = sp.y;
          sp.x += sp.vx * dtSec;
          sp.y += sp.vy * dtSec;
          sp.vx *= Math.exp(-1.55 * dtSec);
          sp.vy = sp.vy * Math.exp(-1.2 * dtSec) + 210 * dtSec;

          const alpha = Math.max(0, 1 - age / sp.lifeMs);
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = sp.color;
          ctx.lineWidth = sp.size * 0.75;
          ctx.beginPath();
          ctx.moveTo(prevX, prevY);
          ctx.lineTo(sp.x, sp.y);
          ctx.stroke();

          ctx.fillStyle = sp.color;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.size * 0.65, 0, Math.PI * 2);
          ctx.fill();
          aliveSparks.push(sp);
        }
        fireworkSparksRef.current = aliveSparks;
        ctx.restore();
      }

      // 골인 축하 배너
      if (nowMs < goalBannerRef.current.until) {
        ctx.save();
        const remain = goalBannerRef.current.until - nowMs;
        const fade = remain < 500 ? remain / 500 : 1;
        const bounce = Math.sin(nowMs * 0.014) * 4;
        ctx.globalAlpha = Math.max(0, Math.min(1, fade));
        const bannerText = `🎆 GOAL!! 왈순 ${goalBannerRef.current.goalCount}호 골인!! 🎆`;
        ctx.font = '800 22px DungGeunMo, "Pretendard Variable", sans-serif';
        const bw = ctx.measureText(bannerText).width + 44;
        const bh = 48;
        const bx = Math.round(width * 0.5 - bw * 0.5);
        const by = Math.round(86 + bounce);

        ctx.fillStyle = 'rgba(20, 10, 34, 0.92)';
        ctx.strokeStyle = '#FAF089';
        ctx.lineWidth = 3;
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeRect(bx, by, bw, bh);

        ctx.fillStyle = '#FFF3C4';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(bannerText, width * 0.5, by + bh * 0.5 + 1);
        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [hasWorldReady, stageKey]);

  // 2.5D 조감 시점 월드 좌표 오브젝트 피킹 헬퍼
  const pickTopDownObject = (localX: number, localY: number): PlacedRoomObject | null => {
    const state = useGameStore.getState();
    if (!state.roomLayout) return null;

    const PPM = 36.0;
    const worldX = cameraRef.current.x + localX / PPM;
    const worldY = cameraRef.current.y + localY / PPM;

    let best: PlacedRoomObject | null = null;
    let bestScore = Infinity;

    for (const obj of state.roomLayout.placedObjects) {
      if (obj.isCollected) continue;
      if (obj.type === 'LOCKED_DOOR' && state.isExitRoomUnlocked) continue;
      if (obj.type === 'EXIT_GATE' && !state.isExitRoomUnlocked) continue;

      if (
        (obj.type === 'HISTORICAL_OBJECT' ||
          obj.type === 'CRAFTING_MATERIAL' ||
          obj.type === 'CRAFTING_RECIPE') &&
        !obj.isDiscovered &&
        !(obj.blockEncased && obj.blockEncased.hp > 0) &&
        state.playerPos.distanceTo(obj.position) > 8.5
      ) {
        continue;
      }

      if (obj.bounds) {
        const dRect = distanceToRectMeters(worldX, worldY, obj.bounds);
        if (dRect <= 0.42) {
          const score = dRect + (obj.type === 'FURNITURE' ? 0.15 : 0);
          if (score < bestScore) {
            bestScore = score;
            best = obj;
          }
        }
      } else {
        const dPt = Math.hypot(worldX - obj.position.x, worldY - obj.position.y);
        if (dPt <= 0.9) {
          const score = dPt - 0.2;
          if (score < bestScore) {
            bestScore = score;
            best = obj;
          }
        }
      }
    }

    return best;
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const state = useGameStore.getState();
    if (state.activeModal !== 'NONE') return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;

    // 우측 상단 미니맵 클릭 시 확대/축소 토글 (커서 표시 중일 때)
    if (!isPointerLocked && e.button === 0) {
      const mmW = state.isMapExpanded ? Math.min(760, viewportSize.w - 36) : 252;
      const mmH = state.isMapExpanded ? Math.min(540, viewportSize.h - 36) : 184;
      const mmX = viewportSize.w - mmW - 16;
      const mmY = 16;
      if (localX >= mmX && localX <= mmX + mmW && localY >= mmY && localY <= mmY + mmH) {
        toggleMapExpanded();
        return;
      }
    }

    // 우클릭 시 곡괭이 스윙
    if (e.button === 2) {
      e.preventDefault();
      isMouseMiningRef.current = true;
      swingPickaxe();
      return;
    }

    if (e.button !== 0) return;

    if (state.cameraMode === 'FIRST_PERSON') {
      if (isPointerLocked) {
        // Pointer Lock 상태: 정중앙 조준점 레이캐스트 대상 조사 또는 곡괭이 스윙
        const eyeZ = Math.max(
          0.45,
          1.62 - (state.isCrouching ? 0.66 : 0) + state.jumpOffsetZ - state.landingDip * 0.19
        );
        const aimed = state.roomLayout
          ? pickFirstPersonObject(
              0,
              0,
              state.roomLayout,
              state.playerPos,
              state.playerYaw,
              state.playerPitch,
              eyeZ,
              fpRigRef.current.fovDeg,
              viewportSize.w / Math.max(1, viewportSize.h),
              state.isExitRoomUnlocked,
              6.5
            )
          : null;
        const target = aimed ?? state.nearbyInteractive;

        if (
          !target ||
          (target.blockEncased && target.blockEncased.hp > 0) ||
          target.type === 'MINEABLE_RUBBLE'
        ) {
          isMouseMiningRef.current = true;
          swingPickaxe(target?.id);
          return;
        }

        const dist = target.bounds
          ? distanceToRectMeters(state.playerPos.x, state.playerPos.y, target.bounds)
          : state.playerPos.distanceTo(target.position);
        if (dist <= target.interactionDistanceMeters + 0.75) {
          if (target.type === 'CRAFTING_MATERIAL' && !state.isMuted) {
            soundService.playItemPickup();
          }
          interactWithTarget(target.id);
        } else {
          isMouseMiningRef.current = true;
          swingPickaxe();
        }
        return;
      }

      // 커서·터치 모드: 드래그 시점 회전 준비 (멀티터치 안전 포인터 격리, 짧은 탭이면 오브젝트 조사)
      if (!mouseDragLookRef.current.active) {
        canvas.setPointerCapture?.(e.pointerId);
        mouseDragLookRef.current = {
          active: true,
          pointerId: e.pointerId,
          lastX: e.clientX,
          lastY: e.clientY,
          draggedDist: 0,
        };
        setIsDragLooking(true);
      }
      return;
    }

    // 2.5D 시점: 하단 액션 프롬프트 바 클릭 또는 월드 오브젝트 직접 클릭 지원
    if (
      state.nearbyInteractive &&
      localY >= viewportSize.h - 144 &&
      localY <= viewportSize.h - 96 &&
      Math.abs(localX - viewportSize.w * 0.5) <= 230
    ) {
      if (
        (state.nearbyInteractive.blockEncased && state.nearbyInteractive.blockEncased.hp > 0) ||
        state.nearbyInteractive.type === 'MINEABLE_RUBBLE'
      ) {
        isMouseMiningRef.current = true;
        swingPickaxe(state.nearbyInteractive.id);
      } else {
        if (state.nearbyInteractive.type === 'CRAFTING_MATERIAL' && !state.isMuted) {
          soundService.playItemPickup();
        }
        interact();
      }
      return;
    }

    // 2.5D 시점: 공 [왈순] 직접 클릭 시 즉시 차기!
    if (state.walsunBall.isOnMap) {
      const PPM = 36.0;
      const worldClickX = cameraRef.current.x + localX / PPM;
      const worldClickY = cameraRef.current.y + localY / PPM;
      const distClickToBall = Math.hypot(
        worldClickX - state.walsunBall.x,
        worldClickY - state.walsunBall.y
      );
      const distPlayerToBall = Math.hypot(
        state.playerPos.x - state.walsunBall.x,
        state.playerPos.y - state.walsunBall.y
      );
      if (distClickToBall <= 0.95 && distPlayerToBall <= 3.1) {
        state.kickWalsunBall(
          state.walsunBall.x - state.playerPos.x,
          state.walsunBall.y - state.playerPos.y
        );
        return;
      }
    }

    const picked2D = pickTopDownObject(localX, localY);
    if (picked2D) {
      const dist = picked2D.bounds
        ? distanceToRectMeters(state.playerPos.x, state.playerPos.y, picked2D.bounds)
        : state.playerPos.distanceTo(picked2D.position);
      if (dist <= picked2D.interactionDistanceMeters + 0.85) {
        if (
          (picked2D.blockEncased && picked2D.blockEncased.hp > 0) ||
          picked2D.type === 'MINEABLE_RUBBLE'
        ) {
          isMouseMiningRef.current = true;
          swingPickaxe(picked2D.id);
        } else {
          if (picked2D.type === 'CRAFTING_MATERIAL' && !state.isMuted) {
            soundService.playItemPickup();
          }
          interactWithTarget(picked2D.id);
        }
      } else {
        const safeName =
          picked2D.type === 'HISTORICAL_OBJECT'
            ? picked2D.blockEncased && picked2D.blockEncased.hp > 0
              ? getBlockDisplayName(picked2D.blockEncased.variant)
              : getMaskedHistoricalTitle(
                  (picked2D.data as { category?: string } | undefined)?.category
                )
            : picked2D.name;
        state.setNotification(
          `📍 [${safeName}]까지 ${dist.toFixed(1)}m 거리입니다. 가까이 이동해 클릭하거나 [V]를 누르세요!`
        );
      }
      return;
    }

    const currentTarget = state.nearbyInteractive;
    if (
      !currentTarget ||
      (currentTarget.blockEncased && currentTarget.blockEncased.hp > 0) ||
      currentTarget.type === 'MINEABLE_RUBBLE'
    ) {
      isMouseMiningRef.current = true;
      swingPickaxe(currentTarget?.id);
      return;
    }

    if (currentTarget.type === 'CRAFTING_MATERIAL' && !state.isMuted) {
      soundService.playItemPickup();
    }
    interact();
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const state = useGameStore.getState();
    if (isPointerLocked) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;

    if (state.cameraMode !== 'FIRST_PERSON') {
      const hovered2D = pickTopDownObject(localX, localY);
      hoveredObjRef.current = hovered2D;
      const nextHasHover = Boolean(hovered2D);
      if (nextHasHover !== hasHoveredTarget) {
        setHasHoveredTarget(nextHasHover);
      }
      return;
    }

    if (
      mouseDragLookRef.current.active &&
      mouseDragLookRef.current.pointerId === e.pointerId
    ) {
      const dx = e.clientX - mouseDragLookRef.current.lastX;
      const dy = e.clientY - mouseDragLookRef.current.lastY;
      mouseDragLookRef.current.lastX = e.clientX;
      mouseDragLookRef.current.lastY = e.clientY;
      mouseDragLookRef.current.draggedDist += Math.hypot(dx, dy);
      const lookGainX = e.pointerType === 'touch' ? 0.0062 : 0.0042;
      const lookGainY = e.pointerType === 'touch' ? 0.0042 : 0.0032;
      if (dx !== 0 || dy !== 0) {
        rotatePlayerLook(dx * lookGainX, -dy * lookGainY);
      }
      return;
    }

    // 커서 호버 3D 피킹
    if (!state.roomLayout) return;
    const ndcX = (localX / Math.max(1, rect.width)) * 2 - 1;
    const ndcY = (localY / Math.max(1, rect.height)) * 2 - 1;
    const eyeZ = Math.max(0.45, 1.62 - (state.isCrouching ? 0.66 : 0) + state.jumpOffsetZ);
    const hovered3D = pickFirstPersonObject(
      ndcX,
      ndcY,
      state.roomLayout,
      state.playerPos,
      state.playerYaw,
      state.playerPitch,
      eyeZ,
      fpRigRef.current.fovDeg,
      viewportSize.w / Math.max(1, viewportSize.h),
      state.isExitRoomUnlocked,
      9.5
    );
    hoveredObjRef.current = hovered3D;
    const nextHasHover = Boolean(hovered3D);
    if (nextHasHover !== hasHoveredTarget) {
      setHasHoveredTarget(nextHasHover);
    }
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    isMouseMiningRef.current = false;

    const state = useGameStore.getState();
    if (
      state.cameraMode === 'FIRST_PERSON' &&
      !isPointerLocked &&
      mouseDragLookRef.current.active &&
      mouseDragLookRef.current.pointerId === e.pointerId
    ) {
      const dragged = mouseDragLookRef.current.draggedDist;
      mouseDragLookRef.current.active = false;
      mouseDragLookRef.current.pointerId = null;
      setIsDragLooking(false);

      const tapTolerancePx = e.pointerType === 'touch' ? 15 : 6;
      if (dragged < tapTolerancePx && (e.pointerType === 'touch' || e.button === 0) && state.activeModal === 'NONE') {
        const rect = e.currentTarget.getBoundingClientRect();
        const localY = e.clientY - rect.top;
        const localX = e.clientX - rect.left;

        // 하단 상호작용 프롬프트 바 영역 클릭 시 즉시 조사/채굴
        if (
          state.nearbyInteractive &&
          localY >= viewportSize.h - 144 &&
          localY <= viewportSize.h - 96 &&
          Math.abs(localX - viewportSize.w * 0.5) <= 230
        ) {
          if (
            (state.nearbyInteractive.blockEncased && state.nearbyInteractive.blockEncased.hp > 0) ||
            state.nearbyInteractive.type === 'MINEABLE_RUBBLE'
          ) {
            swingPickaxe();
          } else {
            if (state.nearbyInteractive.type === 'CRAFTING_MATERIAL' && !state.isMuted) {
              soundService.playItemPickup();
            }
            interact();
          }
          return;
        }

        // 클릭한 3D 사물이 사거리 이내이면 즉시 조사/채굴, 아니면 마우스 시점 고정(Pointer Lock) 활성화
        if (state.roomLayout) {
          const ndcX = (localX / Math.max(1, rect.width)) * 2 - 1;
          const ndcY = (localY / Math.max(1, rect.height)) * 2 - 1;
          const eyeZ = Math.max(0.45, 1.62 - (state.isCrouching ? 0.66 : 0) + state.jumpOffsetZ);
          const picked = pickFirstPersonObject(
            ndcX,
            ndcY,
            state.roomLayout,
            state.playerPos,
            state.playerYaw,
            state.playerPitch,
            eyeZ,
            fpRigRef.current.fovDeg,
            viewportSize.w / Math.max(1, viewportSize.h),
            state.isExitRoomUnlocked,
            7.0
          );

          if (picked) {
            const dist = picked.bounds
              ? distanceToRectMeters(state.playerPos.x, state.playerPos.y, picked.bounds)
              : state.playerPos.distanceTo(picked.position);
            if (dist <= picked.interactionDistanceMeters + 0.85) {
              if (
                (picked.blockEncased && picked.blockEncased.hp > 0) ||
                picked.type === 'MINEABLE_RUBBLE'
              ) {
                swingPickaxe(picked.id);
              } else {
                if (picked.type === 'CRAFTING_MATERIAL' && !state.isMuted) {
                  soundService.playItemPickup();
                }
                interactWithTarget(picked.id);
              }
              return;
            }
          }
        }

        if (e.pointerType !== 'touch') {
          try {
            canvasRef.current?.requestPointerLock?.();
          } catch {
            // 샌드박스 환경에서 Pointer Lock 미지원 시 드래그 회전 유지
          }
        }
      }
    }
  };

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: '#07070B',
        position: 'relative',
        overflow: 'hidden',
        userSelect: 'none',
        touchAction: 'none',
      }}
    >
      <canvas
        ref={canvasRef}
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={handleCanvasPointerUp}
        onPointerCancel={(e) => {
          isMouseMiningRef.current = false;
          if (mouseDragLookRef.current.pointerId === e.pointerId) {
            mouseDragLookRef.current.active = false;
            mouseDragLookRef.current.pointerId = null;
            setIsDragLooking(false);
          }
        }}
        onPointerLeave={() => {
          isMouseMiningRef.current = false;
          mouseDragLookRef.current.active = false;
          mouseDragLookRef.current.pointerId = null;
          setIsDragLooking(false);
          hoveredObjRef.current = null;
          setHasHoveredTarget(false);
        }}
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
          touchAction: 'none',
          cursor:
            cameraMode === 'FIRST_PERSON' && isDragLooking
              ? 'grabbing'
              : hasNearbyTarget || hasHoveredTarget
              ? 'pointer'
              : 'crosshair',
        }}
      />
    </div>
  );
}
