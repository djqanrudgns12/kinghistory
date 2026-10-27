// 학습 진행도 레포지토리 인터페이스

import type { PlayerCharacter } from '../entities/PlayerCharacter';

export interface IProgressRepository {
  saveSession(session: PlayerCharacter): Promise<void>;
  loadSession(sessionId: string): Promise<PlayerCharacter | null>;
  getLatestSession(): Promise<PlayerCharacter | null>;
  deleteSession(sessionId: string): Promise<void>;
  getAllSessions(): Promise<PlayerCharacter[]>;
}
