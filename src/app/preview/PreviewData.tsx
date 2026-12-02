'use client';

import { useEffect, useRef, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { STORE_KEYS, readList, readValue, writeValue } from '@/lib/local-store';

// What this browser has saved, so a tester can see that a sign-up, order or
// booking "went through", and clear it all to start again. Clearing asks
// first and says exactly what goes, because it can't be undone.

type Counts = {
  account: string | null;
  signups: number;
  orders: number;
  rsvps: number;
  fitRatings: number;
};

function load(): Counts {
  return {
    account: readValue<{ email?: string } | null>(STORE_KEYS.account, null)?.email ?? null,
    signups: readList(STORE_KEYS.signups).length,
    orders: readList(STORE_KEYS.orders).length,
    rsvps: readList(STORE_KEYS.rsvps).length,
    fitRatings: readList(STORE_KEYS.fitRatings).length,
  };
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export default function PreviewData() {
  const { cartCount, wishlist, fitProfile, hydrated, clearCart, clearWishlist, resetFitProfile } = useApp();
  const [counts, setCounts] = useState<Counts | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [status, setStatus] = useState('');
  const confirmRef = useRef<HTMLButtonElement>(null);
  const clearRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // Read after mount: storage only exists in the browser.
    const id = requestAnimationFrame(() => setCounts(load()));
    return () => cancelAnimationFrame(id);
  }, []);

  const hasFit = Boolean(fitProfile.baseSize);

  const rows = counts
    ? [
        { label: 'Signed in as', value: counts.account ?? 'Not signed in' },
        { label: 'Email sign-ups', value: plural(counts.signups, 'sign-up', 'sign-ups') },
        { label: 'Test orders', value: plural(counts.orders, 'order', 'orders') },
        { label: 'Event places', value: plural(counts.rsvps, 'place', 'places') },
        { label: 'Fit ratings', value: plural(counts.fitRatings, 'rating', 'ratings') },
        { label: 'Fit quiz answers', value: hasFit ? `Kept (your size ${fitProfile.baseSize})` : 'None' },
        { label: 'Bag', value: hydrated ? plural(cartCount, 'piece', 'pieces') : '…' },
        { label: 'Saved pieces', value: hydrated ? plural(wishlist.size, 'piece', 'pieces') : '…' },
      ]
    : [];

  const startClear = () => {
    setConfirming(true);
    setStatus('');
    requestAnimationFrame(() => confirmRef.current?.focus());
  };

  const clearAll = () => {
    Object.values(STORE_KEYS).forEach((k) => writeValue(k, null));
    clearCart();
    clearWishlist();
    resetFitProfile();
    setCounts(load());
    setConfirming(false);
    setStatus('Cleared. This browser is back to a first visit.');
    requestAnimationFrame(() => clearRef.current?.focus());
  };

  const cancel = () => {
    setConfirming(false);
    requestAnimationFrame(() => clearRef.current?.focus());
  };

  return (
    <section aria-labelledby="data-title" className="mt-12 rounded-lg bg-mist/60 p-6 lg:mt-16 lg:p-8">
      <h2 id="data-title" className="t-h2">
        Saved in this browser
      </h2>
      <p className="t-body measure mt-3 text-ink">
        Everything you do through a stand-in stays on this device. Nothing is sent to YAFE yet.
      </p>
      {counts && (
        <dl className="mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
          {rows.map((r) => (
            <div key={r.label}>
              <dt className="t-eyebrow text-ink">{r.label}</dt>
              <dd className="t-body mt-1 break-words">{r.value}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="mt-6 flex flex-col items-start gap-3">
        {!confirming ? (
          <button ref={clearRef} type="button" onClick={startClear} className="btn btn-soft">
            Clear everything
          </button>
        ) : (
          <div role="group" aria-labelledby="clear-confirm" className="flex flex-col gap-3 rounded-lg border border-line bg-white p-5">
            <p id="clear-confirm" className="t-body measure text-ink">
              This clears everything listed above: the sign-in, sign-ups, test orders, event places, fit ratings, fit quiz
              answers, bag and saved pieces. It can&apos;t be undone.
            </p>
            <div className="flex flex-wrap gap-3">
              <button ref={confirmRef} type="button" onClick={clearAll} className="btn btn-primary">
                Yes, clear everything
              </button>
              <button type="button" onClick={cancel} className="btn btn-soft">
                Keep it
              </button>
            </div>
          </div>
        )}
        <p role="status" className="t-small text-ink">
          {status}
        </p>
      </div>
    </section>
  );
}
