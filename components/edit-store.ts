import { useSyncExternalStore } from "react";

/** Keeps edits in this browser. The server always renders with `empty`. */
export function createEditStore<T>(
  storageKey: string,
  read: (raw: unknown) => T,
  empty: T,
) {
  // Kept in memory too, so edits last for the visit if storage is blocked.
  let current: T | null = null;
  const listeners = new Set<() => void>();

  function load(): T {
    try {
      return read(JSON.parse(localStorage.getItem(storageKey) ?? "null"));
    } catch {
      return empty;
    }
  }

  function getEdits(): T {
    current ??= load();
    return current;
  }

  function notify(): void {
    listeners.forEach((listener) => listener());
  }

  /** Picks up edits made in another tab. */
  function onStorage(event: StorageEvent): void {
    if (event.key !== null && event.key !== storageKey) return;
    current = load();
    notify();
  }

  function subscribe(listener: () => void): () => void {
    if (listeners.size === 0) window.addEventListener("storage", onStorage);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0) window.removeEventListener("storage", onStorage);
    };
  }

  function useEdits(): T {
    return useSyncExternalStore(subscribe, getEdits, () => empty);
  }

  function updateEdits(update: (edits: T) => T): void {
    current = update(getEdits());
    try {
      localStorage.setItem(storageKey, JSON.stringify(current));
    } catch {
      // Storage is blocked or full.
    }
    notify();
  }

  return { useEdits, updateEdits };
}
