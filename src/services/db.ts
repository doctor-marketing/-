/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import Dexie, { Table } from 'dexie';

export interface UserProfileEntry {
  id: string;
  name: string;
  avatar: string;
  salt: string; // Base64
  passwordHash: string; // Hex
  encryptedVault: string; // Hex (AES-GCM)
  lastActive: number;
}

export class MiraDatabase extends Dexie {
  profiles!: Table<UserProfileEntry>;

  constructor() {
    super('MiraDatabase');
    this.version(1).stores({
      profiles: 'id, name'
    });
  }
}

export const db = new MiraDatabase();
