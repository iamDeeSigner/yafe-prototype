'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { STORE_CHANGE_EVENT, writeValue, type StoreKey } from '@/lib/local-store';

// Reads a record kept in this browser (src/lib/local-store.ts) and re-renders
// when it changes, here or in another tab. Before hydration it returns
// `undefined`, so pages can hold their space instead of flashing the wrong
// state (signed out, then signed in).

const CHANGE_EVENT = STORE_CHANGE_EVENT;

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function readRaw(key: StoreKey): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** The parsed value, `null` when nothing is stored, `undefined` before hydration. */
export function useStored<T>(key: StoreKey): T | null | undefined {
  const raw = useSyncExternalStore(
    subscribe,
    () => readRaw(key),
    () => undefined,
  );
  return useMemo(() => {
    if (raw === undefined) return undefined;
    if (raw === null) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }, [raw]);
}

/** Write (or clear, with null). writeValue tells every reader on the page. */
export function writeStored<T>(key: StoreKey, value: T | null) {
  writeValue(key, value);
}
