// 퀴즈 레포지토리 구현체

import type { IQuizRepository } from '../../01-domain/repositories/IQuizRepository';
import type { Quiz } from '../../01-domain/entities/Quiz';
import type { StageId } from '../../01-domain/entities/Stage';
import { ALL_QUIZZES, ALL_STAGE_QUIZZES } from '../storage/seed-objects';

export class LocalQuizRepository implements IQuizRepository {
  async getQuizByObjectId(objectId: string): Promise<Quiz | null> {
    const quiz = ALL_QUIZZES.find((q) => q.objectId === objectId);
    return quiz ?? null;
  }

  async getQuizzesByStage(stageId: StageId): Promise<Quiz[]> {
    return ALL_STAGE_QUIZZES[stageId] ? [...ALL_STAGE_QUIZZES[stageId]] : [];
  }

  async getAllQuizzes(): Promise<Quiz[]> {
    return [...ALL_QUIZZES];
  }
}

export const quizRepository = new LocalQuizRepository();
