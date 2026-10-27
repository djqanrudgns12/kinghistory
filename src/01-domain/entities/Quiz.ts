// 80초 퀴즈 엔티티
// 각 역사 오브젝트와 1:1 매핑

import type { StageId } from './Stage';

export type QuizType = 'MULTIPLE_CHOICE' | 'SHORT_ANSWER';

export interface QuizOption {
  label: string;  // 'A', 'B', 'C', 'D'
  text: string;
}

export interface Quiz {
  quizId: string;
  objectId: string;          // 연결된 역사 오브젝트
  stageId: StageId;
  timeLimitSeconds: number;  // 고정 80초
  questionText: string;
  quizType: QuizType;
  options: QuizOption[];     // 4지선다
  correctAnswer: string;     // 정답 라벨 또는 텍스트
  explanationText: string;   // 정오답 후 교육용 해설
}

export const QUIZ_TIME_LIMIT = 80;
