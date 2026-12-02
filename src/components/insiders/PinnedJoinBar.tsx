'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { INSIDERS_PRICE_LABEL } from '@/data/insiders';

// Phone only (Mobbin pass): "Join · ₦5,000 a month" stays in reach once the
// hero's Join has scrolled away, and steps aside when the closing Join is on
// screen. It watches the two Join buttons by id. The right side is padded by
// --quality-clear so the button stays clear of the Quality launcher.

export default function PinnedJoinBar({ startId, endId }: { startId: string; endId: string }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const start = document.getElementById(startId);
    const end = document.getElementById(endId);
    if (!start || !end) return;
    let frame = 0;
    const check = () => {
      frame = 0;
      const h = window.innerHeight;
      const s = start.getBoundingClientRect();
      const e = end.getBoundingClientRect();
      const startGone = s.bottom < 0;
      const endInView = e.top < h && e.bottom > 0;
      const pastEnd = e.bottom <= 0;
      setVisible(startGone && !endInView && !pastEnd);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [startId, endId]);

  return (
    <div
      inert={!visible}
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 pb-4 pl-(--gutter) pr-[var(--quality-clear)] pt-3 backdrop-blur-md transition-transform duration-200 ease-[var(--ease-out)] lg:hidden ${
        visible ? 'translate-y-0' : 'translate-y-full'
      }`}
    >
      <div className="flex h-12 items-center gap-3">
        <p className="flex shrink-0 flex-col leading-tight">
          <span className="t-small text-muted">Insiders</span>
          <span className="t-body text-ink">{INSIDERS_PRICE_LABEL}</span>
        </p>
        <Link href="/insiders/join" className="btn btn-primary flex-1">
          Join
        </Link>
      </div>
    </div>
  );
}
