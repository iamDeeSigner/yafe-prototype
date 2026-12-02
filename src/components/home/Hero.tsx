'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import MomentWheel from '@/components/motion/MomentWheel';
import { products, formatPrice } from '@/data/products';
import { getProductImage } from '@/data/images';

// Home first screen: "Dress for…". Replaces the Figma "Rail scene" (the owner
// asked for a new hero idea). Her week, one moment at a time, each with the
// Drop 01 piece cut for it; the wheel spins through once and lands on the
// brand line. Type, buttons and colours use the Figma tokens (.t-*, .btn).
const MOMENTS = [
  { word: 'the 9 a.m.', productId: 'yafe-005' },
  { word: 'the pitch', productId: 'yafe-002' },
  { word: 'the client lunch', productId: 'yafe-003' },
  { word: 'the commute', productId: 'yafe-007' },
  { word: 'the dinner after', productId: 'yafe-008' },
  { word: 'who you’re becoming.', productId: 'yafe-001' },
];

// The longest moment ("who you're becoming.") should sit on one line, so the
// display size steps down a little from the Figma 46/80 on narrow screens
// (at 46 px it needs 352 px; a 390 phone column is 338). If it still doesn't
// fit (a small phone, larger text, a text-spacing override), the wheel lets
// it wrap and grows to the taller word instead of clipping it.
const WHEEL_SIZE = 'text-[clamp(34px,10.5vw,46px)] lg:text-[clamp(52px,5.8vw,80px)]';

const prices = products.map((p) => p.price);
const priceRange = `${formatPrice(Math.min(...prices))} to ${formatPrice(Math.max(...prices))}`;

// Reduced motion, read so the first client render matches the server HTML
// (no preference on the server), then updated after hydration.
const REDUCE_QUERY = '(prefers-reduced-motion: reduce)';
function subscribeReduce(onChange: () => void) {
  const mq = window.matchMedia(REDUCE_QUERY);
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
}
function useReducedMotionSafe() {
  return useSyncExternalStore(subscribeReduce, () => window.matchMedia(REDUCE_QUERY).matches, () => false);
}

export default function Hero() {
  const reduce = useReducedMotionSafe();
  const [index, setIndex] = useState(MOMENTS.length - 1);

  const pieces = useMemo(
    () =>
      MOMENTS.map((m) => {
        const product = products.find((p) => p.id === m.productId)!;
        return { ...m, product, image: getProductImage(product.id) };
      }),
    [],
  );

  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden">
      {/* Glows at the edges: mist top right, blush bottom left. They fade out
          over the last 120 px, so the hero's edge (now above the fold on
          desktop) isn't a hard line through the blush. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          maskImage: 'linear-gradient(to bottom, #000 calc(100% - 120px), transparent)',
          WebkitMaskImage: 'linear-gradient(to bottom, #000 calc(100% - 120px), transparent)',
        }}
      >
        <div className="glow glow-mist -right-40 top-[38%] h-[300px] w-[300px] opacity-45 lg:-right-48 lg:top-[12%] lg:h-[520px] lg:w-[520px] lg:opacity-55" />
        <div className="glow glow-blush -bottom-40 -left-40 h-[300px] w-[300px] opacity-45 lg:-bottom-56 lg:-left-48 lg:h-[520px] lg:w-[520px] lg:opacity-60" />
        <div
          className="grain"
          style={{
            maskImage:
              'radial-gradient(circle at 100% 0%, #000 0, transparent 38%), radial-gradient(circle at 0% 100%, #000 0, transparent 36%)',
            WebkitMaskImage:
              'radial-gradient(circle at 100% 0%, #000 0, transparent 38%), radial-gradient(circle at 0% 100%, #000 0, transparent 36%)',
          }}
        />
      </div>

      {/* Desktop: the hero stops short of the fold, so the Drop 01 row's
          heading shows below it and says there's more (no false floor). */}
      <div className="container-site relative grid gap-10 pb-12 pt-8 lg:min-h-[calc(100svh-93px-96px)] lg:grid-cols-12 lg:items-center lg:gap-6 lg:py-12">
        {/* Words */}
        <div className="lg:col-span-7">
          <p className="t-eyebrow text-coral-deep">Drop 01</p>

          <h1 id="hero-title" className={`t-display mt-5 text-ink ${WHEEL_SIZE}`}>
            Dress for
            <span className="sr-only"> who you’re becoming.</span>
          </h1>
          <MomentWheel
            words={MOMENTS.map((m) => m.word)}
            onIndexChange={setIndex}
            dotLabel={(w) => `Show the piece for ${w.replace(/\.$/, '')}`}
            className={`t-display-italic -mt-[0.15em] ${WHEEL_SIZE}`}
          />

          <p className="t-body-lg mt-6 max-w-[34ch] text-muted">
            Workwear cut for the week you’re about to have, with a fit note on every piece so you can buy your size the first time.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/shop" className="btn btn-primary">
              Shop Drop 01 <span className="btn-arrow" aria-hidden="true">→</span>
            </Link>
            <Link href="/fit-quiz" className="btn btn-soft">
              Find my size
            </Link>
          </div>
          {/* Delivery is paid by her and the fees aren't set yet, so the line
              doesn't promise the price is all she pays. */}
          <p className="t-small mt-5 text-muted">{priceRange}. One fair price, every day. Delivery extra.</p>
        </div>

        {/* The fitting-room frame: the piece for the moment swings onto its hook. */}
        <div className="relative lg:col-span-5">
          <div className="relative mx-auto aspect-[4/5] w-full max-w-[520px] overflow-hidden rounded-b-lg rounded-t-full bg-wall">
            {pieces.map((piece, i) => {
              const on = i === index;
              return (
                <motion.div
                  key={piece.productId}
                  className="absolute inset-0"
                  style={{ transformOrigin: '50% 9%', zIndex: on ? 2 : 1 }}
                  initial={false}
                  animate={
                    reduce
                      ? { opacity: on ? 1 : 0 }
                      : { opacity: on ? 1 : 0, rotate: on ? 0 : 2.5, scale: 1.06 }
                  }
                  transition={{
                    opacity: { duration: 0.32, ease: [0.23, 1, 0.32, 1] },
                    rotate: { type: 'spring', duration: 0.9, bounce: 0.35 },
                  }}
                >
                  <Image
                    src={piece.image}
                    alt={on ? `${piece.product.name} on its hanger` : ''}
                    fill
                    sizes="(min-width: 1024px) 520px, 90vw"
                    className="object-cover object-[50%_35%]"
                    preload={i === MOMENTS.length - 1}
                    loading="eager"
                    quality={75}
                  />
                </motion.div>
              );
            })}
          </div>

          {/* Fit note: the promise, shown on the piece itself. */}
          <div className="relative z-10 mx-auto -mt-16 w-[88%] max-w-[420px] rounded-lg border border-line bg-white p-5 shadow-[var(--shadow-soft)] sm:p-6 lg:absolute lg:-left-10 lg:bottom-8 lg:mt-0 lg:w-[340px]">
            <div className="flex items-center gap-3">
              <p className="t-eyebrow text-muted">Fit note</p>
              <span aria-hidden="true" className="stitch-line flex-1" />
            </div>
            {/* All notes share one grid cell and crossfade, so the card keeps
                its size and fast changes during the spin can't drop content. */}
            <div className="grid">
              {pieces.map((piece, i) => {
                const on = i === index;
                return (
                  <div
                    key={piece.productId}
                    aria-hidden={!on}
                    inert={!on}
                    className="[grid-area:1/1] transition-[opacity,filter,transform] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-opacity"
                    style={{
                      opacity: on ? 1 : 0,
                      filter: on || reduce ? 'none' : 'blur(4px)',
                      transform: on || reduce ? 'none' : 'translateY(4px)',
                    }}
                  >
                    <p className="t-body mt-3 text-ink">{piece.product.sizeInsight}</p>
                    <Link
                      href={`/shop/${piece.productId}`}
                      className="mt-4 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-t border-line pt-3"
                    >
                      <span className="t-h3 text-ink">{piece.product.name}</span>
                      <span className="t-price shrink-0 text-muted">{formatPrice(piece.product.price)}</span>
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
