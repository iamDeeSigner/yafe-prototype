'use client';

// Adapted from Annnimate "floating-navbar" (starter pack, free to use).
// The header sits wide open at the top of the page and folds into a floating
// pill once you scroll: the background clips in to the pill's bounds while
// each item slides to its docked spot (measured from the real layout, FLIP
// style). Scroll back to the top and it opens up again.
// YAFE changes: TypeScript hook; no wordmark folding (the signature stays
// whole); the demo/inspector and scrub modes are removed; reduced motion
// swaps state instantly.

import { type RefObject } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { CustomEase } from 'gsap/CustomEase';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(useGSAP, ScrollTrigger, CustomEase);
  if (!CustomEase.get('annnimate')) CustomEase.create('annnimate', 'M0,0 C0.3,0.9 0.1,1 1,1');
}

const HYSTERESIS = 24;
const CONTENT_LAG = 0.04;
const LIFT_SCALE = 0.82;
const PILL_PAD = 6;
const MARK_INSET = 18;
const MEASURE_CLASS = 'is-measuring';
const DOCKED_CLASS = 'is-docked';

type Refs = {
  header: RefObject<HTMLElement | null>;
  bg: RefObject<HTMLDivElement | null>;
  nav: RefObject<HTMLElement | null>;
  /** Optional item before the logo (the phone menu button). */
  lead?: RefObject<HTMLElement | null>;
  logo: RefObject<HTMLElement | null>;
  links: RefObject<(HTMLElement | null)[]>;
  cta: RefObject<HTMLElement | null>;
};

/** `layoutKey`: change it when the header shows a different set of items (the
 *  focused checkout header), so the pill is measured again. */
export function useFloatingHeader(refs: Refs, { threshold = 80, duration = 0.42, offset = 12, layoutKey = '' } = {}) {
  useGSAP(
    () => {
      const header = refs.header.current;
      const bg = refs.bg.current;
      const nav = refs.nav.current;
      const logo = refs.logo.current;
      const cta = refs.cta.current;
      const linkEls = (refs.links.current ?? []).filter(Boolean) as HTMLElement[];
      if (!header || !bg || !nav || !logo || !cta) return;

      const lead = refs.lead?.current ?? null;
      const items: HTMLElement[] = [...(lead ? [lead] : []), logo, ...linkEls, cta];
      const RELEASE_AT = Math.max(1, threshold - HYSTERESIS);

      let tl: gsap.core.Timeline | null = null;
      let trigger: ScrollTrigger | null = null;
      let isDocked = false;
      let reduced = false;
      let disposed = false;
      let resizeTimer: ReturnType<typeof setTimeout> | undefined;
      let lastWidth = 0;
      let rafId = 0;

      const isShown = (el: HTMLElement) => el.getClientRects().length > 0;

      // Read the open layout, then the docked layout (one synchronous class
      // swap, never painted), and turn the difference into transforms plus
      // the pill's clip geometry.
      function measure() {
        gsap.set([...items, nav!], { x: 0, y: 0 });
        const width = header!.getBoundingClientRect().width;
        const barH = header!.offsetHeight;
        const bgH = bg!.offsetHeight;
        const tops = items.map((el) => el.getBoundingClientRect().left);
        header!.classList.add(MEASURE_CLASS);
        const docks = items.map((el) => el.getBoundingClientRect());
        const ctaH = cta!.offsetHeight;
        header!.classList.remove(MEASURE_CLASS);

        const shown = docks.filter((_, i) => isShown(items[i]));
        if (shown.length === 0) {
          return { dx: items.map(() => 0), dy: 0, clipX: 0, clipTop: 0, clipBottom: 0, restBottom: Math.max(0, bgH - barH), radius: 0 };
        }
        const rowLeft = shown[0].left;
        const rowRight = shown[shown.length - 1].right;
        const pillW = rowRight - rowLeft + MARK_INSET + PILL_PAD;
        const pillH = ctaH + PILL_PAD * 2;
        const pillX = Math.max(8, (width - pillW) / 2);
        const shift = pillX + MARK_INSET - rowLeft;
        return {
          dx: items.map((el, i) => (isShown(el) ? docks[i].left + shift - tops[i] : 0)),
          dy: offset + pillH / 2 - barH / 2,
          clipX: pillX,
          clipTop: offset,
          clipBottom: Math.max(0, bgH - offset - pillH),
          restBottom: Math.max(0, bgH - barH),
          radius: pillH / 2,
        };
      }

      function build() {
        const geo = measure();
        tl = gsap.timeline({ paused: true });
        const vars = { duration, ease: 'annnimate', force3D: true, immediateRender: false, easeReverse: true };
        tl.fromTo(
          bg,
          { '--fnb-ct': '0px', '--fnb-cx': '0px', '--fnb-cb': geo.restBottom + 'px', '--fnb-cr': '0px', '--fnb-fill': 0 },
          { '--fnb-ct': geo.clipTop + 'px', '--fnb-cx': geo.clipX + 'px', '--fnb-cb': geo.clipBottom + 'px', '--fnb-cr': geo.radius + 'px', '--fnb-fill': 1, ...vars },
          0,
        );
        items.forEach((el, i) => {
          tl!.fromTo(el, { x: 0 }, { x: geo.dx[i], ...vars }, CONTENT_LAG);
        });
        tl.fromTo(nav, { y: 0 }, { y: geo.dy, ...vars, duration: duration * LIFT_SCALE }, CONTENT_LAG);
      }

      function setProgress(p: number) {
        tl!.progress(1, true);
        if (p < 1) tl!.progress(p, true);
      }

      function dock() {
        if (isDocked || !tl) return;
        isDocked = true;
        header!.classList.add(DOCKED_CLASS);
        if (reduced) setProgress(1);
        else tl.play();
      }

      function undock() {
        if (!isDocked || !tl) return;
        isDocked = false;
        header!.classList.remove(DOCKED_CLASS);
        if (reduced) setProgress(0);
        else tl.reverse();
      }

      function setup() {
        if (disposed) return;
        trigger?.kill(false, true);
        tl?.kill();
        build();
        lastWidth = header!.getBoundingClientRect().width;
        const y = window.scrollY;
        isDocked = isDocked ? y >= RELEASE_AT : y >= threshold;
        setProgress(isDocked ? 1 : 0);
        header!.classList.toggle(DOCKED_CLASS, isDocked);
        trigger = ScrollTrigger.create({
          start: 0,
          end: 'max',
          onUpdate: (self) => {
            const sy = self.scroll();
            if (!isDocked && sy >= threshold) dock();
            else if (isDocked && sy < RELEASE_AT) undock();
          },
        });
      }

      function onResize() {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          if (header!.getBoundingClientRect().width === lastWidth) return;
          setup();
        }, 150);
      }
      window.addEventListener('resize', onResize);

      const mm = gsap.matchMedia();
      mm.add({ reduce: '(prefers-reduced-motion: reduce)', motion: '(prefers-reduced-motion: no-preference)' }, (ctx) => {
        reduced = Boolean(ctx.conditions?.reduce);
        rafId = requestAnimationFrame(setup);
      });

      document.fonts?.ready.then(() => setup());

      return () => {
        disposed = true;
        cancelAnimationFrame(rafId);
        clearTimeout(resizeTimer);
        window.removeEventListener('resize', onResize);
        mm.revert();
        trigger?.kill(false, true);
        tl?.kill();
        gsap.set([bg, nav, ...items], { clearProps: 'all' });
        header.classList.remove(DOCKED_CLASS);
      };
    },
    { scope: refs.header, dependencies: [threshold, duration, offset, layoutKey], revertOnUpdate: true },
  );
}
