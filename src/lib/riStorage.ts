import { RI_STORAGE_KEY } from '../data/roofIntelligence';

export interface StoredRiSummary {
  text: string;
  label: string;
  savedAt: number;
}

export function saveRiSummary(summary: StoredRiSummary) {
  try {
    window.sessionStorage.setItem(RI_STORAGE_KEY, JSON.stringify(summary));
  } catch {
    // Session storage can be blocked (private mode, embedded views). The tool still works.
  }
}

export function readRiSummary(): StoredRiSummary | null {
  try {
    const raw = window.sessionStorage.getItem(RI_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === 'object' &&
      typeof (parsed as StoredRiSummary).text === 'string' &&
      typeof (parsed as StoredRiSummary).label === 'string'
    ) {
      return parsed as StoredRiSummary;
    }
  } catch {
    // Ignore malformed or blocked storage.
  }
  return null;
}

export function clearRiSummary() {
  try {
    window.sessionStorage.removeItem(RI_STORAGE_KEY);
  } catch {
    // Ignore blocked storage.
  }
}
