'use client';

// Adapted from Annnimate "rotating-words" (starter pack, free to use).
// Changes for YAFE: TypeScript; reports the centre word (onIndexChange) so
// the hero can change the garment with it; left-aligned; no weight stepping
// (Halichops has one weight); dot tap areas are 44 px; reduced motion jumps
// instead of turning; the drum is hidden from screen readers (the heading
// carries the real sentence); words may wrap, and the drum is sized from the
// tallest word and re-measured whenever a word changes size (width, fonts,
// a text-spacing override), so a long moment never clips.

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CustomEase } from 'gsap/CustomEase';
import './moment-wheel.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(useGSAP, ScrollTrigger, CustomEase);
  if (!CustomEase.get('annnimate')) CustomEase.create('annnimate', 'M0,0 C0.3,0.9 0.1,1 1,1');
  if (!CustomEase.get('annnimateInOut')) CustomEase.create('annnimateInOut', 'M0,0 C0.7,0 0.16,1 1,1');
}

const SETTLE_DURATION = 0.6;
const GOTO_DURATION = 0.8;
const DIM = 0.16;
const ITEM_GAP = 1.0;
const PERSPECTIVE = 4;
const DOT_STRETCH = 2.6;
const DOT_DIM = 0.35;
const BLUR_FROM = 0.2;

type Props = {
  words: string[];
  /** Seconds to spin through the list on entry. */
  spin?: number;
  /** Degrees between neighbouring words on the drum. */
  step?: number;
  blur?: number;
  className?: string;
  onIndexChange?: (index: number) => void;
  /** Accessible names for the dots, e.g. "Show the 9 a.m.". */
  dotLabel?: (word: string) => string;
};

export default function MomentWheel({
  words,
  spin = 2.2,
  step = 36,
  blur = 6,
  className = '',
  onIndexChange,
  dotLabel = (w) => `Show ${w}`,
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const dotRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const goToRef = useRef<((i: number) => void) | null>(null);
  const onIndexRef = useRef(onIndexChange);
  useEffect(() => {
    onIndexRef.current = onIndexChange;
  });

  useGSAP(
    (_ctx, contextSafe) => {
      const root = rootRef.current;
      const list = listRef.current;
      const items = itemRefs.current.slice(0, words.length).filter(Boolean) as HTMLLIElement[];
      const dots = dotRefs.current.slice(0, words.length).filter(Boolean) as HTMLButtonElement[];
      if (!root || !list || items.length < 2) return;

      const last = items.length - 1;
      const drum = { p: 0 };
      let radius = 0;
      let reduced = false;
      let reported = -1;
      let tl: gsap.core.Timeline | null = null;
      let st: ScrollTrigger | null = null;
      let goTween: gsap.core.Tween | null = null;
      let ready = false;
      let frame = 0;

      function layout() {
        // The tallest word sets the spacing, so a word that wraps to two
        // lines never overlaps its neighbours.
        const itemH = Math.max(...items.map((el) => el.offsetHeight)) || 1;
        radius = (itemH * ITEM_GAP) / (2 * Math.sin((step * Math.PI) / 360));
        list!.style.height = Math.round(radius * 2) + 'px';
        list!.style.perspective = Math.round(radius * PERSPECTIVE) + 'px';
        render();
      }

      function render() {
        const p = drum.p;
        for (let i = 0; i < items.length; i++) {
          const el = items[i];
          const d = i - p;
          const a = d * step;
          if (Math.abs(a) >= 90) {
            el.style.visibility = 'hidden';
            continue;
          }
          const near = Math.max(0, 1 - Math.abs(d));
          const fade = 1 - Math.abs(a) / 90;
          el.style.visibility = '';
          el.style.transform = `translateZ(${-radius}px) rotateX(${-a}deg) translateZ(${radius}px)`;
          el.style.opacity = String(DIM * fade + (1 - DIM) * near);
          if (blur) {
            const depth = Math.max(0, (Math.abs(a) / 90 - BLUR_FROM) / (1 - BLUR_FROM));
            const b = Math.round(blur * depth * depth * 2) / 2;
            el.style.filter = b > 0 ? `blur(${b}px)` : '';
          }
        }
        const current = Math.round(p);
        dots.forEach((dot, k) => {
          const near = Math.max(0, 1 - Math.abs(k - p));
          dot.style.setProperty('--mw-dot', String(1 + (DOT_STRETCH - 1) * near));
          dot.style.opacity = String(DOT_DIM + (1 - DOT_DIM) * near);
          if (k === current) dot.setAttribute('aria-current', 'true');
          else dot.removeAttribute('aria-current');
        });
        if (current !== reported) {
          reported = current;
          onIndexRef.current?.(current);
        }
      }

      function goTo(i: number) {
        if (tl) tl.pause();
        if (goTween) goTween.kill();
        if (reduced) {
          drum.p = i;
          render();
          return;
        }
        goTween = gsap.to(drum, { p: i, duration: GOTO_DURATION, ease: 'annnimateInOut', onUpdate: render });
      }
      goToRef.current = contextSafe ? (contextSafe(goTo) as (i: number) => void) : goTo;

      function build() {
        layout();
        tl = gsap.timeline({ paused: true });
        tl.fromTo(drum, { p: 0 }, { p: last + 0.15, duration: spin, ease: 'annnimate', onUpdate: render }, 0);
        tl.to(drum, { p: last, duration: SETTLE_DURATION, ease: 'annnimateInOut', onUpdate: render }, spin);
        st = ScrollTrigger.create({ trigger: root, start: 'top 85%', once: true, animation: tl });
        gsap.set(root, { autoAlpha: 1 });
        ready = true;
      }

      function showStatic() {
        drum.p = last;
        layout();
        gsap.set(root, { autoAlpha: 1 });
        ready = true;
      }

      const fontsReady = document.fonts?.ready ?? Promise.resolve();

      // Re-measure when any word changes size: a new column width, a late
      // font, or a reader's own text spacing. Height-only window changes
      // (a phone's address bar) don't touch the words, so they don't fire.
      const ro = new ResizeObserver(() => {
        if (!ready || frame) return;
        frame = requestAnimationFrame(() => {
          frame = 0;
          layout();
        });
      });
      items.forEach((el) => ro.observe(el));
      root.classList.add('mw_is-built');

      const mm = gsap.matchMedia();
      mm.add(
        { motion: '(prefers-reduced-motion: no-preference)', reduce: '(prefers-reduced-motion: reduce)' },
        (ctx) => {
          reduced = Boolean(ctx.conditions?.reduce);
          let alive = true;
          if (reduced) {
            fontsReady.then(() => alive && showStatic());
          } else {
            drum.p = 0;
            gsap.set(root, { autoAlpha: 0 });
            fontsReady.then(() => alive && build());
          }
          return () => {
            alive = false;
            st?.kill();
            tl?.kill();
            goTween?.kill();
            st = null;
            tl = null;
          };
        },
      );

      return () => {
        ro.disconnect();
        if (frame) cancelAnimationFrame(frame);
        mm.revert();
        goToRef.current = null;
        root.classList.remove('mw_is-built');
        items.forEach((el) => el.removeAttribute('style'));
        dots.forEach((el) => {
          el.removeAttribute('style');
          el.removeAttribute('aria-current');
        });
        list.removeAttribute('style');
      };
    },
    { scope: rootRef, dependencies: [words.join('\n'), spin, step, blur], revertOnUpdate: true },
  );

  return (
    <div ref={rootRef} className={`mw_wheel ${className}`.trim()}>
      <ul ref={listRef} className="mw_list" aria-hidden="true">
        {words.map((word, i) => (
          <li
            key={word}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            className="mw_item"
          >
            {word}
          </li>
        ))}
      </ul>
      {/* Each dot's button is a 44 px tap area (the drawn dot is unchanged);
          the row is pulled up and left by the extra 10 and 16 px so the dots
          sit where they did. Classes are !important because the wheel's CSS
          is unlayered. */}
      <div className="mw_nav -mt-[calc(0.45em+10px)]! -ml-4!" role="group" aria-label="Moments">
        {words.map((word, i) => (
          <button
            key={word}
            ref={(el) => {
              dotRefs.current[i] = el;
            }}
            type="button"
            className="mw_dot h-11! min-h-11! w-11!"
            aria-label={dotLabel(word)}
            onClick={() => goToRef.current?.(i)}
          />
        ))}
      </div>
    </div>
  );
}
