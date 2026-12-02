'use client';

// Adapted from Annnimate "text-reveal" (starter pack, free to use).
// Fixes for YAFE: text is never hidden before the script is ready, and with
// reduced motion it simply shows (the original left it hidden for good); cleanup kills only this reveal's own trigger
// (the original killed every ScrollTrigger on the page); renders the heading
// element you ask for, so the page outline stays correct.

import { useRef, type ElementType, type ReactNode } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);
}

type Props = {
  as?: ElementType;
  className?: string;
  children: ReactNode;
  start?: string;
  duration?: number;
  stagger?: number;
};

export default function TextReveal({
  as: Tag = 'h2',
  className = '',
  children,
  start = 'top 85%',
  duration = 0.9,
  stagger = 0.06,
}: Props) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      // Text stays visible until the split is ready, so it never goes
      // missing if the script fails. Use this below the fold only.
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      let split: SplitText | null = null;
      let tween: gsap.core.Tween | null = null;
      let alive = true;
      (document.fonts?.ready ?? Promise.resolve()).then(() => {
        if (!alive) return;
        split = new SplitText(el, { type: 'lines,words', mask: 'lines', linesClass: 'tr-line', wordsClass: 'tr-word' });
        gsap.set(split.words, { yPercent: 110 });
        tween = gsap.to(split.words, {
          yPercent: 0,
          duration,
          stagger,
          ease: 'expo.out',
          scrollTrigger: { trigger: el, start, once: true },
          onComplete: () => split?.revert(),
        });
      });
      return () => {
        alive = false;
        tween?.scrollTrigger?.kill();
        tween?.kill();
        split?.revert();
      };
    },
    { scope: ref, dependencies: [start, duration, stagger] },
  );

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
