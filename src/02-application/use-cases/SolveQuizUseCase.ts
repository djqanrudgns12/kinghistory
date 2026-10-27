// 80초 퀴즈 풀이 유스케이스

import type { Quiz } from '../../01-domain/entities/Quiz';
import type { HistoricalObject } from '../../01-domain/entities/HistoricalObject';
import type { PlayerCharacter, QuizLog } from '../../01-domain/entities/PlayerCharacter';

export interface SolveQuizResult {
  isCorrect: boolean;
  isTimeout: boolean;
  correctAnswer: string;
  explanationText: string;
  obtainedObject?: HistoricalObject;
}

export class SolveQuizUseCase {
  execute(params: {
    quiz: Quiz;
    targetObject: HistoricalObject;
    selectedAnswer: 'A' | 'B' | 'C' | 'D' | null;
    timeTakenSeconds: number;
    player: PlayerCharacter;
  }): SolveQuizResult {
    const { quiz, targetObject, selectedAnswer, timeTakenSeconds, player } = params;

    const isTimeout = timeTakenSeconds >= 80 || selectedAnswer === null;
    const isCorrect = !isTimeout && selectedAnswer === quiz.correctAnswer;

    // 퀴즈 로그 기록
    const log: QuizLog = {
      quizId: quiz.quizId,
      objectId: targetObject.objectId,
      stageId: quiz.stageId,
      isCorrect,
      timeTakenSeconds,
      timestamp: Date.now(),
    };
    player.quizLogs.push(log);

    if (isCorrect) {
      // 인벤토리에 오브젝트 추가 (중복 방지)
      const existing = player.inventory.find((i) => i.itemId === targetObject.objectId);
      if (!existing) {
        player.inventory.push({
          itemId: targetObject.objectId,
          itemType: 'HISTORICAL_OBJECT',
          nameKo: targetObject.nameKo,
          stageId: targetObject.stageId,
        });
      }

      // 도감 수집 목록에 등록
      if (!player.collectedObjectIds.includes(targetObject.objectId)) {
        player.collectedObjectIds.push(targetObject.objectId);
      }
    }

    return {
      isCorrect,
      isTimeout,
      correctAnswer: quiz.correctAnswer,
      explanationText: quiz.explanationText,
      obtainedObject: isCorrect ? targetObject : undefined,
    };
  }
}

export const solveQuizUseCase = new SolveQuizUseCase();
