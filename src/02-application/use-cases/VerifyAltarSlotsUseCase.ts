// 10대 시대 통합 복원 대제단 검증 및 리셋 페널티 유스케이스

import type { EraId } from '../../01-domain/entities/Era';
import type { HistoricalObject } from '../../01-domain/entities/HistoricalObject';
import type { PlayerCharacter } from '../../01-domain/entities/PlayerCharacter';

export interface UnifiedAltarPedestalSpec {
  slotNumber: number; // 1 ~ 10
  roman: string;
  eraLabel: string;
  requiredEraId?: EraId;
  requiredCategory?: 'ARTIFACT' | 'FIGURE';
  hint: string;
}

export const UNIFIED_ALTAR_PEDESTALS: UnifiedAltarPedestalSpec[] = [
  {
    slotNumber: 1,
    roman: 'I',
    eraLabel: '석기시대',
    requiredEraId: 'ERA_01_STONE',
    hint: '구석기 뗀석기와 신석기 농경·정착 문화를 증명하는 석기시대 진품 사료를 봉안하라',
  },
  {
    slotNumber: 2,
    roman: 'II',
    eraLabel: '고조선',
    requiredEraId: 'ERA_02_GOJOSEON',
    hint: '단군왕검의 건국과 비파형 동검·고인돌로 대표되는 고조선·청동기 진품 사료를 봉안하라',
  },
  {
    slotNumber: 3,
    roman: 'III',
    eraLabel: '삼국·가야',
    requiredEraId: 'ERA_03_THREE_KINGDOMS',
    hint: '고구려·백제·신라·가야가 자웅을 겨루며 꽃피운 삼국시대 진품 유물·인물을 봉안하라',
  },
  {
    slotNumber: 4,
    roman: 'IV',
    eraLabel: '후삼국시대',
    requiredEraId: 'ERA_04_LATER_THREE',
    hint: '후백제·태봉·고려가 삼한 일통을 놓고 격돌한 후삼국 전환기의 진품 사료를 봉안하라',
  },
  {
    slotNumber: 5,
    roman: 'V',
    eraLabel: '고려시대',
    requiredEraId: 'ERA_05_GORYEO',
    hint: '팔만대장경·상감청자·금속활자 등 찬란한 불교·귀족 문화를 이룬 고려 진품 사료를 봉안하라',
  },
  {
    slotNumber: 6,
    roman: 'VI',
    eraLabel: '조선시대',
    requiredEraId: 'ERA_06_JOSEON',
    hint: '훈민정음 창제와 민본 과학·실학 정신이 깃든 조선 왕조의 진품 사료를 봉안하라',
  },
  {
    slotNumber: 7,
    roman: 'VII',
    eraLabel: '대한제국',
    requiredEraId: 'ERA_07_KOREAN_EMPIRE',
    hint: '자주독립 제국 선포와 근대화 개혁을 추진한 대한제국기의 진품 사료를 봉안하라',
  },
  {
    slotNumber: 8,
    roman: 'VIII',
    eraLabel: '일제강점기',
    requiredEraId: 'ERA_08_JAPANESE_OCC',
    hint: '빼앗긴 국권을 되찾기 위해 목숨 바쳐 투쟁한 항일 독립운동 진품 사료를 봉안하라',
  },
  {
    slotNumber: 9,
    roman: 'IX',
    eraLabel: '만고의 위인',
    requiredCategory: 'FIGURE',
    hint: '반만년 역사를 수호하고 겨레를 이끈 진정한 역사 인물(위인)을 봉안하라 (매국·폭군 함정 제외)',
  },
  {
    slotNumber: 10,
    roman: 'X',
    eraLabel: '불멸의 국보',
    requiredCategory: 'ARTIFACT',
    hint: '한반도 문화유산의 정수를 보여주는 진품 역사 유물을 봉안하라 (위조·모조 가짜 유물 제외)',
  },
];

/**
 * 모조품(Stage 10 함정) 또는 역사적 반역·폭군 함정 인물(Stage 09 함정) 여부 판정
 */
export function isCounterfeitOrVillainTrap(obj: HistoricalObject): boolean {
  if ((obj.stageId === 'STAGE_09' || obj.stageId === 'STAGE_10') && !obj.isStageAnswer) {
    return true;
  }
  const n = obj.nameKo;
  if (n.includes('가짜') || n.includes('위조') || n.includes('모조') || n.includes('매국노')) {
    return true;
  }
  return false;
}

/**
 * 특정 통합 제단 좌대(1~10)에 적합한 진품 유물·인물인지 판정
 */
export function isObjectValidForUnifiedSlot(slotNumber: number, obj: HistoricalObject): boolean {
  if (isCounterfeitOrVillainTrap(obj)) return false;

  const spec = UNIFIED_ALTAR_PEDESTALS[slotNumber - 1];
  if (!spec) return false;

  if (spec.requiredEraId) {
    return obj.actualEraId === spec.requiredEraId;
  }
  if (spec.requiredCategory) {
    return obj.category === spec.requiredCategory;
  }
  return false;
}

export interface AltarVerificationResult {
  isFullyCorrect: boolean;
  correctCount: number;
  wrongCount: number;
  emptyCount: number;
  hasKey: boolean;
  isStageCleared: boolean;
  isGameOverReset: boolean;
  message: string;
  incorrectSlotIndices: number[];
}

export class VerifyAltarSlotsUseCase {
  execute(params: {
    stageId: string;
    stageNumber: number;
    slots: (HistoricalObject | null)[]; // 10칸 (인덱스 0~9, 슬롯번호 1~10)
    player: PlayerCharacter;
  }): AltarVerificationResult {
    const { stageId, slots, player } = params;

    let correctCount = 0;
    let wrongCount = 0;
    let emptyCount = 0;
    const incorrectSlotIndices: number[] = [];
    const seenObjectIds = new Set<string>();

    for (let i = 0; i < 10; i++) {
      const obj = slots[i];
      const slotIndexNumber = i + 1;

      if (!obj) {
        emptyCount++;
        incorrectSlotIndices.push(slotIndexNumber);
      } else if (
        !seenObjectIds.has(obj.objectId) &&
        isObjectValidForUnifiedSlot(slotIndexNumber, obj)
      ) {
        seenObjectIds.add(obj.objectId);
        correctCount++;
      } else {
        wrongCount++;
        incorrectSlotIndices.push(slotIndexNumber);
      }
    }

    const hasKey = player.inventory.some(
      (item) => item.itemType === 'KEY' && item.stageId === stageId
    );
    const isFullyCorrect = correctCount === 10 && emptyCount === 0 && wrongCount === 0;
    const isStageCleared = false;

    let isGameOverReset = false;
    let message = '';

    if (isFullyCorrect && hasKey) {
      message =
        '✨ 10대 시대 통합 대제단이 완벽히 복원되었습니다! 이제 보유한 마스터 열쇠로 중앙 남쪽 [황실 봉인 출구실]의 잠금문을 열고 탈출하세요!';
    } else if (isFullyCorrect && !hasKey) {
      message =
        '✨ 10대 시대 통합 대제단이 모두 올바르게 봉안되었습니다! 이제 황실 심층 도서관 틈새에서 [마스터 탈출 열쇠]를 인양해 남쪽 [황실 봉인 출구실]을 여세요!';
    } else {
      player.resetCount++;

      if (player.difficulty === 'APOCALYPSE') {
        isGameOverReset = true;
        player.currentStageNumber = 1;
        player.inventory = [];
        message = `[멸망 모드 페널티 발동!] 잘못된 사료가 제단에 봉안되어 통합 대미궁의 고대 봉인이 작동했습니다! 수장고 전체가 초기화됩니다. (오류 좌대: ${incorrectSlotIndices.join(', ')})`;
      } else {
        message = `통합 제단 검증 실패: 적합 ${correctCount}칸 / 부적합 ${wrongCount}칸 / 미배치 ${emptyCount}칸 (확인 필요 좌대: ${incorrectSlotIndices.join(', ')}). 제단 배치가 초기화되었습니다.`;
      }
    }

    return {
      isFullyCorrect,
      correctCount,
      wrongCount,
      emptyCount,
      hasKey,
      isStageCleared,
      isGameOverReset,
      message,
      incorrectSlotIndices,
    };
  }
}

export const verifyAltarSlotsUseCase = new VerifyAltarSlotsUseCase();
