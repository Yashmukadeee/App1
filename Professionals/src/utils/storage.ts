const memoryStore = new Map<string, string>();

interface WebStorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

function getWebStorage(): WebStorageLike | null {
  try {
    const g = globalThis as unknown as { localStorage?: WebStorageLike };
    return g.localStorage ?? null;
  } catch {
    return null;
  }
}

export function loadStoredJson<T>(key: string): T | null {
  try {
    const storage = getWebStorage();
    const raw = storage ? storage.getItem(key) : (memoryStore.get(key) ?? null);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function saveStoredJson(key: string, value: unknown): void {
  try {
    const raw = JSON.stringify(value);
    const storage = getWebStorage();
    if (storage) {
      storage.setItem(key, raw);
    } else {
      memoryStore.set(key, raw);
    }
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

export function removeStoredKey(key: string): void {
  try {
    const storage = getWebStorage();
    if (storage) {
      storage.removeItem(key);
    } else {
      memoryStore.delete(key);
    }
  } catch {
    // Ignore storage errors.
  }
}
