import Dexie, { type Table } from 'dexie';
import type { StateStorage } from 'zustand/middleware';

const STATE_KEY = 'dostea-pos-storage-v2';

interface AppStateRecord {
  key: string;
  value: string;
  updatedAt: string;
}

class DosteaPosDatabase extends Dexie {
  appState!: Table<AppStateRecord, string>;

  constructor() {
    super('dostea-pos-db');
    this.version(1).stores({
      appState: '&key, updatedAt',
    });
  }
}

export const posDb = new DosteaPosDatabase();

export const dexieStorage: StateStorage = {
  getItem: async (name) => {
    const record = await posDb.appState.get(name);
    return record?.value ?? null;
  },
  setItem: async (name, value) => {
    await posDb.appState.put({
      key: name,
      value,
      updatedAt: new Date().toISOString(),
    });
  },
  removeItem: async (name) => {
    await posDb.appState.delete(name);
  },
};

export const clearPosDatabase = async () => {
  await dexieStorage.removeItem(STATE_KEY);
};
