import type { PlannerData } from '@/types';
import { STORAGE_KEY, createInitialData } from './defaults';
import { normalizePlannerData } from './io';

/**
 * Local Storage is the only persistence layer. Reads are defensive: a corrupt
 * or hand-edited payload falls back to a fresh plan rather than a blank screen.
 */
export function loadData(): PlannerData {
  if (typeof window === 'undefined') return createInitialData();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialData();
    return normalizePlannerData(JSON.parse(raw));
  } catch {
    return createInitialData();
  }
}

export function saveData(data: PlannerData) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function readJsonFile(file: File): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        resolve(JSON.parse(String(reader.result)));
      } catch {
        reject(new Error("That file isn't valid JSON. Export a fresh copy and try again."));
      }
    };
    reader.onerror = () => reject(new Error("The file couldn't be read. Check that it isn't open elsewhere."));
    reader.readAsText(file);
  });
}
