// 10칸 제단 슬롯 엔티티

export interface AltarSlot {
  slotIndex: number;     // 1 ~ 10
  hint: string;          // 각 슬롯별 고유 역사 힌트 텍스트
  placedObjectId: string | null;
  isCorrect: boolean | null;  // null: 미검증, true: 정답, false: 오답
}

export interface AltarState {
  slots: AltarSlot[];
  isVerified: boolean;
  verificationResult: 'PENDING' | 'SUCCESS' | 'FAILURE';
}

export function createEmptyAltarState(hints: string[]): AltarState {
  return {
    slots: hints.map((hint, i) => ({
      slotIndex: i + 1,
      hint,
      placedObjectId: null,
      isCorrect: null,
    })),
    isVerified: false,
    verificationResult: 'PENDING',
  };
}
