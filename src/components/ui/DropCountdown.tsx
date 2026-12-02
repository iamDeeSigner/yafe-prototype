'use client';

import { useEffect, useState } from 'react';
import { NEXT_DROP, formatDropDate } from '@/data/site';

// Figma component "Drop countdown": the time to the next drop, with the
// Insiders line underneath (drops four times a year; Insiders shop 48 hours
// early: plan, slides 12 and 19). The date is provisional until it's
// confirmed (NEXT_DROP.provisional), and the card says so. With no date at
// all it says the date is coming instead of counting to a made-up day.

function parts(ms: number) {
  const m = Math.max(0, Math.floor(ms / 60000));
  return { d: Math.floor(m / 1440), h: Math.floor((m % 1440) / 60), m: m % 60 };
}

export default function DropCountdown({ className = '' }: { className?: string }) {
  const target = NEXT_DROP.opensAt ? new Date(NEXT_DROP.opensAt).getTime() : null;
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    if (!target) return;
    const tick = () => setNow(Date.now());
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, [target]);

  const left = target && now ? parts(target - now) : null;
  // A provisional date only counts days: hours and minutes would claim a
  // precision the date doesn't have yet. Once it's confirmed, the full count.
  const provisional = NEXT_DROP.provisional;
  const count = left
    ? provisional
      ? `${left.d} ${left.d === 1 ? 'day' : 'days'} to go`
      : `${left.d}d · ${String(left.h).padStart(2, '0')}h · ${String(left.m).padStart(2, '0')}m`
    : '…';

  return (
    <div className={`inline-flex flex-col gap-1.5 rounded-lg border border-line bg-white px-6 py-4 ${className}`}>
      <p className="t-eyebrow text-coral-deep">{target ? `${NEXT_DROP.name} opens in` : 'Next drop'}</p>
      <p className="t-h3 text-ink">
        {target ? (
          /* Halichops has no tabular figures, so the count sits in a box that
             doesn't change width as the numbers change. */
          <span className="inline-block min-w-[11ch]">{count}</span>
        ) : (
          `${NEXT_DROP.name}: date coming soon`
        )}
      </p>
      {target && (
        <p className="t-small text-muted">
          {provisional ? 'Provisional date: ' : ''}
          {formatDropDate()} Lagos time
        </p>
      )}
      <p className="t-small text-muted">Insiders shop 48 hours early</p>
    </div>
  );
}
