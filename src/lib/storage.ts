import { openDB } from 'idb';
import type { AppData } from '../types';
import { createDefaultData, normalizeData } from './model';

const DB_NAME = 'moi-dengi-db';
const STORE = 'app';
const KEY = 'state';
const FALLBACK_KEY = 'moi-dengi-state-v1';

async function db() {
  return openDB(DB_NAME, 1, {
    upgrade(database) {
      if (!database.objectStoreNames.contains(STORE)) database.createObjectStore(STORE);
    },
  });
}

export async function loadData(): Promise<AppData> {
  try {
    const database = await db();
    const stored = await database.get(STORE, KEY);
    if (stored) return normalizeData(stored as AppData);
  } catch (error) {
    console.warn('IndexedDB unavailable, using localStorage', error);
  }
  try {
    const fallback = localStorage.getItem(FALLBACK_KEY);
    if (fallback) return normalizeData(JSON.parse(fallback) as AppData);
  } catch (error) {
    console.warn('Unable to load fallback state', error);
  }
  return createDefaultData();
}

export async function saveData(data: AppData): Promise<void> {
  const serialized = JSON.stringify(data);
  localStorage.setItem(FALLBACK_KEY, serialized);
  try {
    const database = await db();
    await database.put(STORE, data, KEY);
  } catch (error) {
    console.warn('IndexedDB save failed; localStorage copy remains', error);
  }
}

export async function clearData(): Promise<void> {
  localStorage.removeItem(FALLBACK_KEY);
  try {
    const database = await db();
    await database.delete(STORE, KEY);
  } catch (error) {
    console.warn('IndexedDB clear failed', error);
  }
}
