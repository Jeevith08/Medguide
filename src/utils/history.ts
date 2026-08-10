import type { NormalizedPrescriptionOutput } from '../lib/api';

const MAX_HISTORY_ITEMS = 3;

export interface HistoryItem {
  id: string;
  fileName: string;
  language: string;
  patientName?: string;
  createdAt: string;
  lastAccessedAt: number;
  output: NormalizedPrescriptionOutput;
}

function getCurrentUserId(): string {
  if (typeof window === 'undefined') return 'guest';
  try {
    const raw = localStorage.getItem('mediguide-user') || localStorage.getItem('user');
    if (raw) {
      const u = JSON.parse(raw);
      return u.id || u.email || 'guest';
    }
  } catch { /* ignore */ }
  return 'guest';
}

function getStorageKey(userId?: string): string {
  const targetId = userId || getCurrentUserId();
  return `mediguide-lru-history-${targetId}`;
}

/**
 * Gets the LRU list of audio & explanation outputs for the logged-in user.
 */
export function getHistory(userId?: string): HistoryItem[] {
  if (typeof window === 'undefined') return [];
  try {
    // Purge old unscoped global key if present
    localStorage.removeItem('mediguide-lru-history');

    const key = getStorageKey(userId);
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const items: HistoryItem[] = JSON.parse(raw);
    return items.sort((a, b) => b.lastAccessedAt - a.lastAccessedAt);
  } catch {
    return [];
  }
}

/**
 * Adds an output to the LRU history for the logged-in user.
 */
export function saveToHistory(output: NormalizedPrescriptionOutput, userId?: string): HistoryItem[] {
  if (typeof window === 'undefined' || !output) return [];

  try {
    const key = getStorageKey(userId);
    let items = getHistory(userId);
    const id = output.outputId || `${output.fileName}_${Date.now()}`;
    const now = Date.now();

    const existingIndex = items.findIndex((i) => i.id === id || (i.fileName === output.fileName && i.createdAt === output.createdAt));

    if (existingIndex >= 0) {
      items[existingIndex].lastAccessedAt = now;
      items[existingIndex].output = output;
    } else {
      const newItem: HistoryItem = {
        id,
        fileName: output.fileName || 'Prescription_Document.pdf',
        language: output.language || 'English',
        patientName: output.patientName,
        createdAt: output.createdAt || new Date().toISOString(),
        lastAccessedAt: now,
        output,
      };
      items.unshift(newItem);
    }

    items.sort((a, b) => b.lastAccessedAt - a.lastAccessedAt);

    if (items.length > MAX_HISTORY_ITEMS) {
      items = items.slice(0, MAX_HISTORY_ITEMS);
    }

    localStorage.setItem(key, JSON.stringify(items));
    return items;
  } catch (err) {
    console.error('Failed to save to history:', err);
    return getHistory(userId);
  }
}

/**
 * Touches an item to update its LRU status.
 */
export function touchHistoryItem(id: string, userId?: string): void {
  const key = getStorageKey(userId);
  const items = getHistory(userId);
  const item = items.find((i) => i.id === id);
  if (item) {
    item.lastAccessedAt = Date.now();
    localStorage.setItem(key, JSON.stringify(items.sort((a, b) => b.lastAccessedAt - a.lastAccessedAt)));
  }
}

/**
 * Clears an item from history for the logged-in user.
 */
export function removeFromHistory(id: string, userId?: string): HistoryItem[] {
  const key = getStorageKey(userId);
  const items = getHistory(userId).filter((i) => i.id !== id);
  localStorage.setItem(key, JSON.stringify(items));
  return items;
}

export function clearHistory(userId?: string): void {
  if (typeof window !== 'undefined') {
    const key = getStorageKey(userId);
    localStorage.removeItem(key);
    localStorage.removeItem('mediguide-lru-history');
  }
}
