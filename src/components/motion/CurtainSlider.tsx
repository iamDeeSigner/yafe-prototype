'use client';

// Adapted from Annnimate "curtain-slider" (starter pack, free to use).
// Each change plays a staggered curtain: the outgoing photo is cut into
// columns whose clip edges wipe sideways one after another, revealing the
// next photo settling beneath. Title, label and index roll with it.
// YAFE changes: TypeScript; a portrait frame (our photos are full-length);
// no autoplay; reduced motion shortens only this slider's own animations
// (the original sped up every GSAP animation on the page and never reset);
// photos load lazily; arrow micro-motion moved to CSS.

import { useCallback, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { useGSAP } from '@gsap/react';
import './curtain-slider.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(useGSAP, CustomEase);
  if (!CustomEase.get('annnimate')) CustomEase.create('annnimate', 'M0,0 C0.3,0.9 0.1,1 1,1');
  if (!CustomEase.get('annnimateInOut')) CustomEase.create('annnimateInOut', 'M0,0 C0.7,0 0.16,1 1,1');
}

export type CurtainSlide = { src: string; alt: string; title: string; label: string; position?: string };

const STRIP_DUR_RATIO = 0.62;
const INCOMING_SHADE = 0.18;
const OUT_SHADE = 0.3;
const ZOOM_FROM = 1.18;
const TITLE_OUT_DUR = 0.55;
const TITLE_IN_DUR = 0.9;
const LABEL_DUR = 0.5;
const DIGIT_DUR = 0.7;
const SWIPE_THRESHOLD_RATIO = 0.15;

type StripParts = { strips: HTMLDivElement[]; inners: HTMLDivElement[]; shades: HTMLDivElement[] };
type Refs = {
  layers: HTMLDivElement[];
  layerParts: StripParts[];
  labelEl: HTMLElement;
  titleEl: HTMLElement;
  indexEl: HTMLElement;
  progressFill: HTMLElement;
  liveRegion: HTMLElement;
};

const indexLabel = (i: number) => String(i + 1).padStart(2, '0');

function buildCharLine(text: string, lineClass: string, charClass: string) {
  const line = document.createElement('span');
  line.className = lineClass;
  line.setAttribute('aria-hidden', 'true');
  text.split('').forEach((ch) => {
    const span = document.createElement('span');
    span.className = charClass;
    span.textContent = ch === ' ' ? '\xA0' : ch;
    line.appendChild(span);
  });
  return line;
}

function setChars(el: HTMLElement, text: string, lineClass: string, charClass: string) {
  el.innerHTML = '';
  el.appendChild(buildCharLine(text, lineClass, charClass));
}

function swapChars(
  el: HTMLElement,
  text: string,
  lineClass: string,
  charClass: string,
  outVars: gsap.TweenVars,
  inFrom: gsap.TweenVars,
  inTo: gsap.TweenVars,
) {
  const oldLine = el.querySelector<HTMLElement>(`.${lineClass}:not(.cs_line_out)`);
  if (oldLine) {
    oldLine.classList.add('cs_line_out');
    gsap.to(oldLine.querySelectorAll(`.${charClass}`), { ...outVars, onComplete: () => oldLine.remove() });
  }
  const line = buildCharLine(text, lineClass, charClass);
  el.appendChild(line);
  const chars = line.querySelectorAll(`.${charClass}`);
  gsap.set(chars, inFrom);
  gsap.to(chars, inTo);
}

function setIndexDisplay(el: HTMLElement, value: string, total: number) {
  el.innerHTML = '';
  value.split('').forEach((ch) => {
    const wrap = document.createElement('span');
    wrap.className = 'cs_digit_wrap';
    const roller = document.createElement('span');
    roller.className = 'cs_digit_roller';
    for (let d = 0; d <= 9; d++) {
      const s = document.createElement('span');
      s.textContent = String(d);
      roller.appendChild(s);
    }
    wrap.appendChild(roller);
    gsap.set(roller, { y: -parseInt(ch, 10) + 'em' });
    el.appendChild(wrap);
  });
  const divider = document.createElement('span');
  divider.className = 'cs_index_divider';
  divider.textContent = '/';
  el.appendChild(divider);
  const totalEl = document.createElement('span');
  totalEl.textContent = indexLabel(total - 1);
  el.appendChild(totalEl);
}

function rollIndex(el: HTMLElement, value: string, k: number) {
  const cols = Array.from(el.querySelectorAll<HTMLElement>('.cs_digit_roller'));
  value.split('').forEach((d, i) => {
    if (cols[i]) gsap.to(cols[i], { y: -parseInt(d, 10) + 'em', duration: DIGIT_DUR * k, ease: 'expo.inOut', overwrite: true });
  });
}

function layoutStrips(stage: HTMLElement, layerParts: StripParts[], columns: number) {
  const w = stage.clientWidth || 1;
  const edges: number[] = [];
  for (let c = 0; c <= columns; c++) edges.push(Math.round((c * w) / columns));
  layerParts.forEach((parts) => {
    for (let c = 0; c < columns; c++) {
      const overlap = c < columns - 1 ? 1 : 0;
      parts.strips[c].style.left = edges[c] + 'px';
      parts.strips[c].style.width = edges[c + 1] - edges[c] + overlap + 'px';
      parts.inners[c].style.left = -edges[c] + 'px';
      parts.inners[c].style.width = w + 'px';
    }
  });
}

function clearStripClips(parts: StripParts) {
  parts.strips.forEach((s) => {
    s.style.clipPath = 'none';
    s.style.removeProperty('--csc');
  });
}

type Props = {
  slides: CurtainSlide[];
  duration?: number;
  columns?: number;
  stagger?: number;
  className?: string;
  label?: string;
};

export default function CurtainSlider({ slides, duration = 1.1, columns = 12, stagger = 0.0125, className = '', label = 'Photo story' }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const labelElRef = useRef<HTMLDivElement>(null);
  const titleElRef = useRef<HTMLParagraphElement>(null);
  const indexElRef = useRef<HTMLDivElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const liveRegionRef = useRef<HTMLDivElement>(null);

  const currentRef = useRef(0);
  const refsRef = useRef<Refs | null>(null);
  const zTopRef = useRef(0);
  const seqRef = useRef(0);
  const inFlightRef = useRef<{ tl: gsap.core.Timeline; outIndex: number } | null>(null);
  const lastGoToRef = useRef(0);
  const dragStartRef = useRef<number | null>(null);
  const reducedRef = useRef(false);

  const announce = useCallback(() => {
    const refs = refsRef.current;
    if (!refs) return;
    const s = slides[currentRef.current];
    refs.liveRegion.textContent = `${currentRef.current + 1} of ${slides.length}: ${s.label}, ${s.title}`;
  }, [slides]);

  const goTo = useCallback(
    (newIndex: number, direction: 1 | -1) => {
      const refs = refsRef.current;
      if (!refs || newIndex === currentRef.current) return;
      const now = performance.now();
      if (now - lastGoToRef.current < 150) return;
      lastGoToRef.current = now;
      const k = reducedRef.current ? 0.05 : 1;

      if (inFlightRef.current && newIndex === inFlightRef.current.outIndex) {
        inFlightRef.current.tl.progress(1);
        inFlightRef.current = null;
      }

      const outIndex = currentRef.current;
      currentRef.current = newIndex;
      const slide = slides[newIndex];
      const seq = ++seqRef.current;
      const tl = gsap.timeline({
        onComplete: () => {
          if (inFlightRef.current?.tl === tl) inFlightRef.current = null;
        },
      });
      inFlightRef.current = { tl, outIndex };

      const outLayer = refs.layers[outIndex];
      const inLayer = refs.layers[newIndex];
      const outParts = refs.layerParts[outIndex];
      const inParts = refs.layerParts[newIndex];

      zTopRef.current += 2;
      outLayer.style.zIndex = String(slides.length + zTopRef.current + 1);
      inLayer.style.zIndex = String(slides.length + zTopRef.current);
      outLayer.style.visibility = '';
      inLayer.style.visibility = '';

      gsap.killTweensOf([...inParts.strips, inLayer, ...inParts.shades]);
      clearStripClips(inParts);
      gsap.set(inLayer, { scale: reducedRef.current ? 1 : ZOOM_FROM, transformOrigin: '50% 50%', force3D: true });
      gsap.set(inParts.shades, { opacity: INCOMING_SHADE });

      const dur = duration * k;
      const stripDur = dur * STRIP_DUR_RATIO;
      const stripStagger = (dur - stripDur) / Math.max(1, columns - 1);

      gsap.killTweensOf(outParts.strips);
      outParts.strips.forEach((s) => {
        s.style.clipPath = direction > 0 ? 'inset(0% 0% 0% var(--csc, 0%))' : 'inset(0% var(--csc, 0%) 0% 0%)';
      });
      gsap.set(outParts.strips, { '--csc': '0%' });
      tl.to(outParts.strips, { '--csc': '105%', duration: stripDur, ease: 'annnimate', stagger: direction > 0 ? stripStagger : -stripStagger, overwrite: true }, 0);
      gsap.killTweensOf(outParts.shades);
      tl.to(outParts.shades, { opacity: OUT_SHADE, duration: stripDur * 0.8, ease: 'power1.in', stagger: direction > 0 ? stripStagger : -stripStagger, overwrite: 'auto' }, 0);
      tl.to(inLayer, { scale: 1, duration: dur * 1.05, ease: 'annnimate', force3D: true }, 0);
      tl.to(inParts.shades, { opacity: 0, duration: dur * 1.05, ease: 'annnimate' }, 0);

      tl.call(
        () => {
          if (seq !== seqRef.current) return;
          refs.layers.forEach((layer, i) => {
            const parts = refs.layerParts[i];
            gsap.killTweensOf([...parts.strips, layer, ...parts.shades]);
            clearStripClips(parts);
            gsap.set(layer, { scale: 1 });
            gsap.set(parts.shades, { opacity: 0 });
            layer.style.visibility = i === newIndex ? '' : 'hidden';
            layer.style.zIndex = i === newIndex ? String(slides.length) : String(i);
          });
        },
        undefined,
        dur,
      );

      const sgn = direction > 0 ? 1 : -1;
      swapChars(
        refs.titleEl,
        slide.title,
        'cs_title_line',
        'cs_char',
        { yPercent: -120 * sgn, duration: TITLE_OUT_DUR * k, ease: 'annnimateInOut', stagger: stagger * sgn * k, overwrite: true },
        { yPercent: 120 * sgn },
        { yPercent: 0, duration: TITLE_IN_DUR * k, ease: 'annnimateInOut', stagger: stagger * sgn * k, overwrite: true },
      );
      swapChars(
        refs.labelEl,
        slide.label,
        'cs_label_line',
        'cs_char',
        { yPercent: -110 * sgn, duration: LABEL_DUR * 0.7 * k, ease: 'annnimateInOut', overwrite: true },
        { yPercent: 110 * sgn },
        { yPercent: 0, duration: LABEL_DUR * k, ease: 'annnimateInOut', overwrite: true },
      );
      rollIndex(refs.indexEl, indexLabel(newIndex), k);
      tl.to(refs.progressFill, { scaleX: (newIndex + 1) / slides.length, duration: dur * 0.8, ease: 'annnimate', overwrite: 'auto' }, 0);
      announce();
    },
    [slides, duration, columns, stagger, announce],
  );

  const next = useCallback(() => goTo((currentRef.current + 1) % slides.length, 1), [goTo, slides.length]);
  const prev = useCallback(() => goTo((currentRef.current - 1 + slides.length) % slides.length, -1), [goTo, slides.length]);

  useGSAP(
    () => {
      const stage = stageRef.current;
      if (!stage) return;
      stage.innerHTML = '';
      const wrap = document.createElement('div');
      wrap.className = 'cs_layers';
      const layerParts: StripParts[] = [];
      const layers = slides.map((slide, i) => {
        const layer = document.createElement('div');
        layer.className = 'cs_layer';
        layer.style.zIndex = String(i);
        layer.style.visibility = i === currentRef.current ? '' : 'hidden';
        const parts: StripParts = { strips: [], inners: [], shades: [] };
        for (let c = 0; c < columns; c++) {
          const strip = document.createElement('div');
          strip.className = 'cs_strip';
          const inner = document.createElement('div');
          inner.className = 'cs_strip_inner';
          const img = document.createElement('img');
          img.className = 'cs_img';
          img.src = slide.src;
          img.alt = c === 0 ? slide.alt : '';
          img.loading = 'lazy';
          img.decoding = 'async';
          if (slide.position) img.style.objectPosition = slide.position;
          const shade = document.createElement('div');
          shade.className = 'cs_shade';
          inner.appendChild(img);
          strip.appendChild(inner);
          strip.appendChild(shade);
          layer.appendChild(strip);
          parts.strips.push(strip);
          parts.inners.push(inner);
          parts.shades.push(shade);
        }
        layerParts.push(parts);
        wrap.appendChild(layer);
        return layer;
      });
      const scrim = document.createElement('div');
      scrim.className = 'cs_scrim';
      stage.appendChild(wrap);
      stage.appendChild(scrim);

      refsRef.current = {
        layers,
        layerParts,
        labelEl: labelElRef.current!,
        titleEl: titleElRef.current!,
        indexEl: indexElRef.current!,
        progressFill: progressFillRef.current!,
        liveRegion: liveRegionRef.current!,
      };
      layoutStrips(stage, layerParts, columns);

      const s = slides[currentRef.current];
      setChars(refsRef.current.titleEl, s.title, 'cs_title_line', 'cs_char');
      setChars(refsRef.current.labelEl, s.label, 'cs_label_line', 'cs_char');
      setIndexDisplay(refsRef.current.indexEl, indexLabel(currentRef.current), slides.length);
      gsap.set(refsRef.current.progressFill, { scaleX: (currentRef.current + 1) / slides.length, transformOrigin: 'left center' });
      announce();

      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: reduce)', () => {
        reducedRef.current = true;
        return () => {
          reducedRef.current = false;
        };
      });

      return () => {
        mm.revert();
        inFlightRef.current?.tl.kill();
        layerParts.forEach((p) => gsap.killTweensOf([...p.strips, ...p.shades]));
        gsap.killTweensOf(layers);
      };
    },
    { scope: containerRef, dependencies: [slides, columns] },
  );

  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    const onResize = () => {
      clearTimeout(t);
      t = setTimeout(() => {
        if (refsRef.current && stageRef.current) layoutStrips(stageRef.current, refsRef.current.layerParts, columns);
      }, 150);
    };
    window.addEventListener('resize', onResize);
    return () => {
      clearTimeout(t);
      window.removeEventListener('resize', onResize);
    };
  }, [columns]);

  return (
    <div
      ref={containerRef}
      className={`cs_wrap ${className}`.trim()}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') next();
        else if (e.key === 'ArrowLeft') prev();
      }}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('.cs_pill')) return;
        dragStartRef.current = e.clientX;
      }}
      onPointerUp={(e) => {
        const start = dragStartRef.current;
        dragStartRef.current = null;
        if (start === null || !stageRef.current) return;
        const delta = e.clientX - start;
        if (Math.abs(delta) < stageRef.current.clientWidth * SWIPE_THRESHOLD_RATIO) return;
        if (delta < 0) next();
        else prev();
      }}
    >
      <div className="cs_stage" ref={stageRef} />
      <div className="cs_progress" aria-hidden="true">
        <div className="cs_progress_fill" ref={progressFillRef} />
      </div>
      <div className="cs_caption">
        <div className="cs_label" ref={labelElRef} />
        <p className="cs_title" ref={titleElRef} />
      </div>
      <div className="cs_pill">
        <div className="cs_index" ref={indexElRef} aria-hidden="true" />
        <button type="button" className="cs_arrow" aria-label="Previous photo" onClick={prev}>
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M10 3L5 8L10 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <button type="button" className="cs_arrow" aria-label="Next photo" onClick={next}>
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M6 3L11 8L6 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
      <div className="sr-only" aria-live="polite" ref={liveRegionRef} />
    </div>
  );
}
