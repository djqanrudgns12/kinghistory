// 퀴즈 레포지토리 인터페이스

import type { Quiz } from '../entities/Quiz';
import type { StageId } from '../entities/Stage';

export interface IQuizRepository {
  getQuizByObjectId(objectId: string): Promise<Quiz | null>;
  getQuizzesByStage(stageId: StageId): Promise<Quiz[]>;
  getAllQuizzes(): Promise<Quiz[]>;
}
