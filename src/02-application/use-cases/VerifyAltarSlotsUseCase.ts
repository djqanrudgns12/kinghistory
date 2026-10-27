// 10슬롯 시대 복원 제단 검증 및 리셋 페널티 유스케이스

import type { HistoricalObject } from '../../01-domain/entities/HistoricalObject';
import type { PlayerCharacter } from '../../01-domain/entities/PlayerCharacter';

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
    const { stageId, stageNumber, slots, player } = params;

    let correctCount = 0;
    let wrongCount = 0;
    let emptyCount = 0;
    const incorrectSlotIndices: number[] = [];

    for (let i = 0; i < 10; i++) {
      const obj = slots[i];
      const slotIndexNumber = i + 1;

      if (!obj) {
        emptyCount++;
        incorrectSlotIndices.push(slotIndexNumber);
      } else if (obj.isStageAnswer && obj.altarSlotIndex === slotIndexNumber) {
        correctCount++;
      } else {
        wrongCount++;
        incorrectSlotIndices.push(slotIndexNumber);
      }
    }

    const hasKey = player.inventory.some((item) => item.itemType === 'KEY' && item.stageId === stageId);
    const isFullyCorrect = correctCount === 10 && emptyCount === 0 && wrongCount === 0;
    const isStageCleared = isFullyCorrect && hasKey;

    let isGameOverReset = false;
    let message = '';

    if (isStageCleared) {
      // 스테이지 클리어 처리
      if (player.unlockedStageMax <= stageNumber) {
        player.unlockedStageMax = Math.min(10, stageNumber + 1);
      }
      message = `축하합니다! 제단 10칸이 완벽히 복원되고 열쇠로 문을 열어 [Stage ${stageNumber}]를 탈출했습니다!`;
    } else if (isFullyCorrect && !hasKey) {
      message = '제단 10칸은 모두 올바르게 봉안되었습니다! 이제 협소한 틈새에서 [탈출 열쇠]를 인양해 문을 여세요.';
    } else {
      // 오답 또는 빈 칸 발생 시 리셋 페널티 적용
      player.resetCount++;

      if (player.difficulty === 'CHALLENGE') {
        // [수장고 도전 모드]: Stage 1 전체 리셋
        isGameOverReset = true;
        player.currentStageNumber = 1;
        player.inventory = [];
        message = `[도전 수장고 모드 페널티 발동!] 잘못된 유물이 제단에 안치되어 수장고의 고대 트랩이 가동되었습니다! Stage 1로 전체 리셋됩니다. (틀린 슬롯: ${incorrectSlotIndices.join(', ')})`;
      } else {
        // [일반 학습 모드]: 현재 스테이지 제단 리셋
        message = `제단 봉안 검증 실패: 정답 ${correctCount}칸 / 오답 ${wrongCount}칸 / 미배치 ${emptyCount}칸. (오답 슬롯: ${incorrectSlotIndices.join(', ')}). 제단이 초기화되었습니다.`;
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
