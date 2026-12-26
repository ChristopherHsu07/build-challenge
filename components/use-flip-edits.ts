import { useSyncExternalStore } from "react";
import { type FlipEdits, NO_EDITS, readEdits } from "@/lib/flip-edits";

const STORAGE_KEY = "flip-edits";

// Kept in memory too, so edits last for the visit if storage is blocked.
let current: FlipEdits | null = null;
const listeners = new Set<() => void>();

/** Maya's edits, saved in this browser. The server always renders without them. */
export function useFlipEdits(): FlipEdits {
  return useSyncExternalStore(subscribe, getEdits, () => NO_EDITS);
}

export function updateFlipEdits(update: (edits: FlipEdits) => FlipEdits): void {
  current = update(getEdits());
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Storage is blocked or full.
  }
  notify();
}

function getEdits(): FlipEdits {
  current ??= load();
  return current;
}

function load(): FlipEdits {
  try {
    return readEdits(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null"));
  } catch {
    return NO_EDITS;
  }
}

function subscribe(listener: () => void): () => void {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

/** Picks up edits made in another tab. */
function onStorage(event: StorageEvent): void {
  if (event.key !== null && event.key !== STORAGE_KEY) return;
  current = load();
  notify();
}

function notify(): void {
  listeners.forEach((listener) => listener());
}
