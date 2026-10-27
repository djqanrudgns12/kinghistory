// 커스텀 도메인 에러

export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DomainError';
  }
}

/** 5m 거리 제약을 만족하는 스폰 좌표가 부족할 때 발생 */
export class SpawnConstraintError extends DomainError {
  constructor(required: number, available: number) {
    super(`5m 거리 제약을 만족하는 스폰 좌표가 부족합니다. (필요: ${required}, 가용: ${available})`);
    this.name = 'SpawnConstraintError';
  }
}

/** 시대를 대표하지 않는 유물이 제단에 배치되었을 때 발생 */
export class TimeParadoxResetError extends DomainError {
  readonly resetToStage: number;
  
  constructor(resetToStage: number, message?: string) {
    super(message ?? `시공간 왜곡 발생! Stage ${resetToStage}로 리셋됩니다.`);
    this.name = 'TimeParadoxResetError';
    this.resetToStage = resetToStage;
  }
}

/** 퀴즈 80초 타이머 만료 시 발생 */
export class QuizTimeExpiredError extends DomainError {
  readonly objectId: string;
  
  constructor(objectId: string) {
    super(`제한 시간 80초가 경과했습니다. 유물을 다시 조사하여 재도전하세요.`);
    this.name = 'QuizTimeExpiredError';
    this.objectId = objectId;
  }
}

/** 아직 열쇠 재료가 부족할 때 */
export class InsufficientMaterialsError extends DomainError {
  readonly missingMaterials: string[];
  
  constructor(missingMaterials: string[]) {
    super(`재료 3종을 먼저 수집하세요. 부족: ${missingMaterials.join(', ')}`);
    this.name = 'InsufficientMaterialsError';
    this.missingMaterials = missingMaterials;
  }
}

/** 잘못된 게임 상태 전이 시 발생 */
export class InvalidStateTransitionError extends DomainError {
  constructor(from: string, to: string) {
    super(`잘못된 상태 전이: ${from} → ${to}`);
    this.name = 'InvalidStateTransitionError';
  }
}
