// 로컬 진행도 레포지토리 구현체 (IndexedDB)

import type { IProgressRepository } from '../../01-domain/repositories/IProgressRepository';
import type { PlayerCharacter } from '../../01-domain/entities/PlayerCharacter';
import { db } from './DexieDatabase';

export class LocalProgressRepository implements IProgressRepository {
  async saveSession(session: PlayerCharacter): Promise<void> {
    session.updatedAt = Date.now();
    await db.progress.put(session);
  }

  async loadSession(sessionId: string): Promise<PlayerCharacter | null> {
    const record = await db.progress.get(sessionId);
    return record ?? null;
  }

  async getLatestSession(): Promise<PlayerCharacter | null> {
    const records = await db.progress.orderBy('updatedAt').reverse().first();
    return records ?? null;
  }

  async deleteSession(sessionId: string): Promise<void> {
    await db.progress.delete(sessionId);
  }

  async getAllSessions(): Promise<PlayerCharacter[]> {
    return db.progress.orderBy('updatedAt').reverse().toArray();
  }
}
