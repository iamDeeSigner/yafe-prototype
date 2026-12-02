'use client';

import { useEffect, useRef, useState } from 'react';
import Icon from '@/components/ui/Icon';

// Figma "Player" (62:2861): play button, progress track, times.
// Stand-in: no episode is recorded yet, so Play reads the episode notes aloud
// with the browser's own speech (speechSynthesis), with pause and stop. The
// track follows the words as they're read. Where speech isn't available the
// Play button is hidden and the card says so; the conversation is on the page
// either way. It never pretends to be the recording.
// Mobbin pass: once the card scrolls out, a slim bar pinned to the bottom
// keeps play/pause, the title and stop in reach. It steps aside at the very
// end of the page (so the footer's last line shows) unless it's playing. Its right side is padded by
// --quality-clear, clear of the Quality launcher.

type Status = 'idle' | 'playing' | 'paused';

export default function VoicePlayer({ text, title }: { text: string; title: string }) {
  const [supported, setSupported] = useState<boolean | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [progress, setProgress] = useState(0);
  const [cardGone, setCardGone] = useState(false);
  const [atEnd, setAtEnd] = useState(false);
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- feature check needs the browser
    setSupported(typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window);
    return () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

  // Is the card above the screen, and has she reached the end of the page?
  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      const card = cardRef.current?.getBoundingClientRect();
      const footer = document.querySelector('footer')?.getBoundingClientRect();
      if (card) setCardGone(card.bottom < 0);
      // The very end of the page: the footer's last line is on screen.
      setAtEnd(Boolean(footer && footer.bottom <= window.innerHeight + 1));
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
  }, []);

  const play = () => {
    const synth = window.speechSynthesis;
    if (status === 'paused') {
      synth.resume();
      setStatus('playing');
      return;
    }
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-GB';
    u.rate = 1;
    u.onboundary = (e) => setProgress(Math.min(1, (e.charIndex + (e.charLength ?? 0)) / text.length));
    u.onend = () => {
      setStatus('idle');
      setProgress(0);
    };
    u.onerror = () => {
      setStatus('idle');
      setProgress(0);
    };
    utterance.current = u;
    synth.speak(u);
    setStatus('playing');
    setProgress(0);
  };

  const pause = () => {
    window.speechSynthesis.pause();
    setStatus('paused');
  };

  const stop = () => {
    window.speechSynthesis.cancel();
    setStatus('idle');
    setProgress(0);
  };

  const statusText =
    supported === false
      ? 'Read-aloud isn’t available in this browser. The conversation is written out below.'
      : status === 'playing'
        ? 'Reading the conversation aloud'
        : status === 'paused'
          ? 'Paused'
          : 'Play reads the conversation aloud';

  const toggleLabel = status === 'playing' ? 'Pause' : status === 'paused' ? 'Resume' : `Play: read the conversation from ${title} aloud`;
  const barVisible = Boolean(supported) && cardGone && (!atEnd || status !== 'idle');

  return (
    <>
      <div ref={cardRef} className="flex w-full items-center gap-4 rounded-lg bg-white py-4 pl-4 pr-5 shadow-[var(--shadow-soft)]">
        {supported && (
          <button
            type="button"
            onClick={status === 'playing' ? pause : play}
            aria-label={toggleLabel}
            className="grid size-[52px] shrink-0 place-items-center rounded-full bg-mist text-ink transition-colors duration-200 hover:bg-[#b3baff]"
          >
            <Icon name={status === 'playing' ? 'pause' : 'play'} />
          </button>
        )}
        {supported === null && <span aria-hidden="true" className="size-[52px] shrink-0 rounded-full bg-mist" />}

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div
            className="h-1 w-full overflow-hidden rounded-full bg-line"
            role="progressbar"
            aria-label="Read-aloud progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
          >
            <div
              className="h-full origin-left rounded-full bg-cobalt transition-transform duration-300 ease-out"
              style={{ transform: `scaleX(${progress})` }}
            />
          </div>
          <div className="flex flex-wrap items-start justify-between gap-x-3">
            <p className="t-small text-muted" aria-live="polite">
              {statusText}
            </p>
            <p className="t-small text-muted">Recording to come</p>
          </div>
        </div>

        {supported && status !== 'idle' && (
          <button
            type="button"
            onClick={stop}
            aria-label="Stop"
            className="grid size-11 shrink-0 place-items-center rounded-full border border-line text-ink transition-colors duration-200 hover:border-ink"
          >
            <Icon name="stop" size={18} />
          </button>
        )}
      </div>

      {/* Pinned mini player, once the card has scrolled away */}
      {supported && (
        <div
          inert={!barVisible}
          aria-label="Read-aloud player"
          role="region"
          className={`fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 pb-3 pl-(--gutter) pr-[var(--quality-clear)] pt-3 backdrop-blur-md transition-transform duration-200 ease-[var(--ease-out)] ${
            barVisible ? 'translate-y-0' : 'translate-y-full'
          }`}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={status === 'playing' ? pause : play}
              aria-label={toggleLabel}
              className="grid size-11 shrink-0 place-items-center rounded-full bg-mist text-ink transition-colors duration-200 hover:bg-[#b3baff]"
            >
              <Icon name={status === 'playing' ? 'pause' : 'play'} size={20} />
            </button>
            <div className="flex min-w-0 flex-1 flex-col">
              <p className="t-small truncate text-ink">{title}</p>
              <p className="t-small truncate text-muted">{status === 'idle' ? 'Read the conversation aloud' : statusText}</p>
            </div>
            {status !== 'idle' && (
              <button
                type="button"
                onClick={stop}
                aria-label="Stop"
                className="grid size-11 shrink-0 place-items-center rounded-full border border-line text-ink transition-colors duration-200 hover:border-ink"
              >
                <Icon name="stop" size={18} />
              </button>
            )}
          </div>
          <div className="absolute inset-x-0 top-0 h-0.5 bg-transparent" aria-hidden="true">
            <div
              className="h-full origin-left bg-cobalt transition-transform duration-300 ease-out"
              style={{ transform: `scaleX(${progress})` }}
            />
          </div>
        </div>
      )}
    </>
  );
}
