'use client';

import { useSyncExternalStore } from 'react';

// The current time to the minute, for working out order progress. Ticks once
// a minute; 0 on the server (pages wait for hydration before using it).

function subscribe(onChange: () => void) {
  const id = window.setInterval(onChange, 30_000);
  return () => window.clearInterval(id);
}

export function useNow(): Date {
  const minute = useSyncExternalStore(
    subscribe,
    () => Math.floor(Date.now() / 60_000),
    () => 0,
  );
  return new Date(minute * 60_000);
}
