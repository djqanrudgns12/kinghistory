// Dexie.js IndexedDB 데이터베이스 정의

import Dexie, { type EntityTable } from 'dexie';
import type { PlayerCharacter } from '../../01-domain/entities/PlayerCharacter';

export interface ProgressRecord extends PlayerCharacter {}

export class ObsidianVaultDB extends Dexie {
  progress!: EntityTable<ProgressRecord, 'sessionId'>;

  constructor() {
    super('ObsidianVaultDB');
    
    this.version(1).stores({
      progress: 'sessionId, learnerName, updatedAt',
    });
  }
}

export const db = new ObsidianVaultDB();
