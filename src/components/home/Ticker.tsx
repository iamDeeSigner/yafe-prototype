'use client';

import { useEffect, useRef, useState } from 'react';
import Icon from '@/components/ui/Icon';

// Figma "Ticker" (43:176): cobalt band, spaced capitals, bullets between.
// Moves right to left at about 38 px a second, pauses while the pointer is
// over it, and stops for reduced motion. The band itself is not a control:
// a named Pause / Play button sits at its end (44 px on phones), so anyone
// can stop it by touch, keyboard or voice (hidden with reduced motion, when
// the band doesn't move). Screen readers get the lines once, as plain text.

const LINES = [
  'Drop 01 is in the shop',
  'Insiders shop 48 hours early',
  'Take the 8-question fit quiz',
  'Dress for who you’re becoming',
];

const SPEED = 38; // px per second

function Group() {
  return (
    <span className="flex shrink-0 items-center gap-5 pr-5 lg:gap-7 lg:pr-7">
      {LINES.map((line) => (
        <span key={line} className="flex items-center gap-5 lg:gap-7">
          <span>{line}</span>
          <span>•</span>
        </span>
      ))}
    </span>
  );
}

export default function Ticker() {
  const groupRef = useRef<HTMLSpanElement>(null);
  const [duration, setDuration] = useState(40);
  const [paused, setPaused] = useState(false);

  // Time one half's width at ~38 px/s, so the speed holds at every size.
  useEffect(() => {
    const el = groupRef.current;
    if (!el) return;
    const measure = () => setDuration(Math.max(10, el.offsetWidth / SPEED));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      data-paused={paused}
      className="ticker t-eyebrow relative flex h-11 w-full overflow-hidden bg-cobalt text-white lg:h-10"
    >
      <p className="sr-only">{LINES.join('. ')}.</p>
      <div aria-hidden="true" className="relative min-w-0 flex-1 overflow-hidden pl-6">
        {/* Two identical halves; the track slides by one half, then loops. */}
        <span className="ticker-track flex h-full w-max items-center whitespace-nowrap" style={{ animationDuration: `${duration}s` }}>
          <span ref={groupRef} className="flex">
            <Group />
            <Group />
          </span>
          <span className="flex">
            <Group />
            <Group />
          </span>
        </span>
        {/* The words fade out before the button. */}
        <span className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-cobalt to-transparent" />
      </div>
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? 'Play the announcements' : 'Pause the announcements'}
        className="ticker-toggle grid h-full w-11 shrink-0 cursor-pointer place-items-center bg-cobalt text-white motion-reduce:hidden lg:mr-2"
      >
        <span className="grid size-7 place-items-center rounded-full border border-white/60">
          <Icon name={paused ? 'play' : 'pause'} size={14} />
        </span>
      </button>
      <style>{`
        .ticker-track { animation: yafe-ticker linear infinite; }
        .ticker:hover .ticker-track,
        .ticker[data-paused='true'] .ticker-track { animation-play-state: paused; }
        .ticker-toggle:focus-visible { outline: 2px solid #fff; outline-offset: -4px; }
        @keyframes yafe-ticker { to { transform: translateX(-50%); } }
        @media (prefers-reduced-motion: reduce) { .ticker-track { animation: none; } }
      `}</style>
    </div>
  );
}
