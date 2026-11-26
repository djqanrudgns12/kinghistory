// 로컬 진행도 레포지토리 구현체 (IndexedDB)

import type { IProgressRepository } from '../../01-domain/repositories/IProgressRepository';
import type { PlayerCharacter } from '../../01-domain/entities/PlayerCharacter';
import { db } from './DexieDatabase';

export class LocalProgressRepository implements IProgressRepository {
  async saveSession(session: PlayerCharacter): Promise<void> {
    try {
      session.updatedAt = Date.now();
      await db.progress.put(session);
    } catch {
      // IndexedDB 잠금 또는 브라우저 제한 시에도 게임 진행이 막히지 않도록 무시
    }
  }

  async loadSession(sessionId: string): Promise<PlayerCharacter | null> {
    try {
      const record = await db.progress.get(sessionId);
      return record ?? null;
    } catch {
      return null;
    }
  }

  async getLatestSession(): Promise<PlayerCharacter | null> {
    try {
      const records = await db.progress.orderBy('updatedAt').reverse().first();
      return records ?? null;
    } catch {
      return null;
    }
  }

  async deleteSession(sessionId: string): Promise<void> {
    try {
      await db.progress.delete(sessionId);
    } catch {
      // 무시
    }
  }

  async getAllSessions(): Promise<PlayerCharacter[]> {
    try {
      return await db.progress.orderBy('updatedAt').reverse().toArray();
    } catch {
      return [];
    }
  }
}
