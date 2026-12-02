'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import Icon from '@/components/ui/Icon';

// Figma "State · Offline" (67:3752), as a small notice rather than a whole
// screen: the page someone is reading stays usable. It appears when the
// browser goes offline and leaves by itself when the connection is back.
// Mounted once in src/app/layout.tsx.
//
// The illustration is fetched while the visitor is still online (a small
// 176 px copy, ~8 KB) and kept in memory, because once the connection drops
// it can't be downloaded any more.

const ART = '/brand/illustrations/handbag-spotlight-176.webp';

function subscribe(onChange: () => void) {
  window.addEventListener('online', onChange);
  window.addEventListener('offline', onChange);
  return () => {
    window.removeEventListener('online', onChange);
    window.removeEventListener('offline', onChange);
  };
}

export default function OfflineNotice() {
  const online = useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );
  // Hidden by the visitor for this spell offline; shows again next time.
  const [hidden, setHidden] = useState(false);
  const [stillOffline, setStillOffline] = useState(false);
  const [wasOnline, setWasOnline] = useState(online);
  const [art, setArt] = useState<string | null>(null);

  useEffect(() => {
    let objectUrl: string | null = null;
    let cancelled = false;
    const load = () => {
      fetch(ART)
        .then((r) => (r.ok ? r.blob() : null))
        .then((blob) => {
          if (!blob || cancelled) return;
          objectUrl = URL.createObjectURL(blob);
          setArt(objectUrl);
        })
        .catch(() => {});
    };
    const idle = 'requestIdleCallback' in window;
    const handle = idle ? window.requestIdleCallback(load) : window.setTimeout(load, 2000);
    return () => {
      cancelled = true;
      if (idle) window.cancelIdleCallback(handle);
      else window.clearTimeout(handle);
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  // Reset when the connection changes (React's "adjust state on prop change").
  if (online !== wasOnline) {
    setWasOnline(online);
    setHidden(false);
    setStillOffline(false);
  }

  if (online || hidden) return null;

  const tryAgain = () => {
    if (navigator.onLine) window.location.reload();
    else setStillOffline(true);
  };

  return (
    <div
      role="status"
      aria-labelledby="offline-title"
      className="fixed inset-x-4 bottom-4 z-50 rounded-lg border border-line bg-white p-4 shadow-[var(--shadow-soft)] lg:inset-x-auto lg:bottom-6 lg:left-6 lg:w-[420px] lg:p-6"
    >
      <div className="flex items-start gap-4">
        {art && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={art} alt="" width={88} height={88} className="size-[72px] shrink-0 object-contain lg:size-[88px]" />
        )}
        <div className="min-w-0 flex-1">
          <p id="offline-title" className="t-h3">
            You&apos;re offline
          </p>
          <p className="t-small mt-1 text-muted">Check your connection. Your bag is saved on this device.</p>
          {stillOffline && <p className="t-small mt-1 text-ink">Still offline. This note goes when you&apos;re back.</p>}
        </div>
        <button
          type="button"
          onClick={() => setHidden(true)}
          aria-label="Hide this note"
          className="-m-2 grid size-11 shrink-0 place-items-center rounded-full text-muted hover:text-ink"
        >
          <Icon name="close" size={20} />
        </button>
      </div>
      <button type="button" onClick={tryAgain} className="btn btn-primary btn-block mt-4">
        Try again <span className="btn-arrow" aria-hidden="true">→</span>
      </button>
    </div>
  );
}
