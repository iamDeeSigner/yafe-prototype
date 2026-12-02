'use client';

import { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import TextReveal from '@/components/motion/TextReveal';
import CurtainSlider, { type CurtainSlide } from '@/components/motion/CurtainSlider';
import { products } from '@/data/products';
import { approvedPhotos } from '@/data/images';
import { useApp } from '@/context/AppContext';

/* ─── Ticker ───────────────────────────────────────────────────────────── */

const TICKER = [
  'Drop 01 is on the rail',
  'Insiders shop 48 hours early',
  'Take the 8-question fit quiz',
  'Dress for who you’re becoming',
];

export function Ticker() {
  const line = TICKER.join('  ·  ') + '  ·  ';
  return (
    <div className="ticker relative overflow-hidden bg-cobalt py-3.5 text-paper">
      <p className="sr-only">{TICKER.join('. ')}.</p>
      <div aria-hidden="true" className="ticker-track flex w-max">
        {[0, 1].map((k) => (
          <span key={k} className="whitespace-pre pr-0 font-serif text-[17px] italic tracking-[0.02em]">
            {line.repeat(3)}
          </span>
        ))}
      </div>
      <style>{`
        .ticker-track { animation: ticker 60s linear infinite; }
        .ticker:hover .ticker-track { animation-play-state: paused; }
        @keyframes ticker { to { transform: translateX(-50%); } }
        @media (prefers-reduced-motion: reduce) { .ticker-track { animation: none; } }
      `}</style>
    </div>
  );
}

/* ─── Drop 01: the rail of pieces ──────────────────────────────────────── */

export function DropRail() {
  const { fitProfile, wishlist, toggleWishlist } = useApp();
  const railRef = useRef<HTMLUListElement>(null);
  const yourSize = fitProfile.isComplete ? fitProfile.baseSize : null;

  const scrollBy = (dir: 1 | -1) => {
    const el = railRef.current;
    if (!el) return;
    const card = el.querySelector('li');
    const step = card ? card.getBoundingClientRect().width + 20 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step * 2, behavior: 'smooth' });
  };

  return (
    <section aria-labelledby="drop-title" className="py-20 sm:py-28">
      <div className="mx-auto max-w-340 px-5 sm:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Drop 01 · New desk</p>
            <TextReveal as="h2" className="mt-4 font-serif text-[clamp(36px,4.4vw,64px)] leading-[1.05] tracking-[-0.015em]">
              <span id="drop-title">
                Cut for the week <em className="text-cobalt">you’re about to have.</em>
              </span>
            </TextReveal>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/shop" className="link-quiet mr-3 text-[15px]">
              Shop all {products.length} pieces
            </Link>
            <button type="button" onClick={() => scrollBy(-1)} aria-label="Scroll back" className="hidden h-11 w-11 place-items-center rounded-full ring-1 ring-ink/15 sm:grid">
              <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden="true"><path d="M10 3L5 8L10 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <button type="button" onClick={() => scrollBy(1)} aria-label="Scroll on" className="hidden h-11 w-11 place-items-center rounded-full ring-1 ring-ink/15 sm:grid">
              <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden="true"><path d="M6 3L11 8L6 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          </div>
        </div>
      </div>

      <ul
        ref={railRef}
        className="hide-scrollbar mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-5 px-5 pb-2 sm:scroll-px-10 sm:px-10 min-[1440px]:px-[max(40px,calc((100vw-1280px)/2))]"
      >
        {products.map((product) => (
          <li key={product.id} className="w-[72vw] shrink-0 snap-start sm:w-[300px] lg:w-[320px]">
            <ProductCard
              product={product}
              sizes="(min-width: 1024px) 320px, (min-width: 640px) 300px, 72vw"
              yourSize={yourSize}
              saved={wishlist.has(product.id)}
              onToggleSaved={() => toggleWishlist(product.id)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ─── Fit you can trust ────────────────────────────────────────────────── */

const FIT_STEPS = [
  { title: 'Take the fit quiz', body: 'Eight questions about how you like your clothes to sit. No tape measure.' },
  { title: 'See your size on every piece', body: 'Your size shows on each product, worked out for its cut.' },
  { title: 'Read the fit note', body: 'Every piece tells you how it runs, before you buy it.' },
  { title: 'Rate your fit', body: 'Tell us how it fits once it arrives. The next drop gets better for it.' },
];

export function FitSection() {
  const { openQuiz, fitProfile } = useApp();
  return (
    <section aria-labelledby="fit-title" className="relative overflow-hidden bg-[#F4F0EA] py-20 sm:py-28">
      <div className="mx-auto grid max-w-340 gap-14 px-5 sm:px-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6">
          <p className="eyebrow">Fit first</p>
          <TextReveal as="h2" className="mt-4 font-serif text-[clamp(36px,4.4vw,64px)] leading-[1.05] tracking-[-0.015em]">
            <span id="fit-title">
              Eight questions, no tape measure. <em className="text-cobalt">Your size in every piece.</em>
            </span>
          </TextReveal>

          <ol className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {FIT_STEPS.map((step, i) => (
              <li key={step.title} className="border-t border-ink/15 pt-4">
                <p className="text-[13px] tabular-nums text-muted">0{i + 1}</p>
                <h3 className="mt-2 font-serif text-[22px] leading-tight">{step.title}</h3>
                <p className="mt-2 text-[15px] leading-[1.5] text-muted">{step.body}</p>
              </li>
            ))}
          </ol>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <button type="button" onClick={openQuiz} className="btn btn-primary">
              {fitProfile.isComplete ? 'Retake the fit quiz' : 'Find my size'}
            </button>
            {fitProfile.isComplete && (
              <p className="text-[15px] text-muted">
                Your size: <span className="text-ink">{fitProfile.baseSize}</span>
              </p>
            )}
          </div>
        </div>

        <figure className="lg:col-span-6">
          <div className="relative aspect-[3/2] overflow-hidden rounded-xl">
            <Image
              src="/brand/mockups/pk-03-swing-tags.jpg"
              alt="Two YAFE swing tags: the cobalt front with the signature, and the back with the Adaeze Structured Blazer's fit note"
              fill
              sizes="(min-width: 1024px) 640px, 100vw"
              className="object-cover"
            />
          </div>
          <figcaption className="mt-3 text-[14px] text-muted">The fit note travels with the piece, on its swing tag.</figcaption>
        </figure>
      </div>
    </section>
  );
}

/* ─── The week: approved photography in the curtain slider ─────────────── */

const WEEK: CurtainSlide[] = [
  { ...approvedPhotos.stripedSuit, label: 'Monday', title: 'Into the week, sharp', position: '50% 25%' },
  { ...approvedPhotos.blueJacket, label: 'Tuesday', title: 'Cobalt, on purpose', position: '50% 30%' },
  { ...approvedPhotos.printSkirt, label: 'Wednesday', title: 'Print for the long lunch', position: '50% 25%' },
  { ...approvedPhotos.redSuit, label: 'Thursday', title: 'Red for the big pitch', position: '58% 40%' },
  { ...approvedPhotos.whiteSuit, label: 'Friday', title: 'White, off the clock', position: '50% 30%' },
  { ...approvedPhotos.pleatedSkirt, label: 'Saturday', title: 'Colour, all weekend', position: '50% 30%' },
  { ...approvedPhotos.redGround, label: 'Sunday', title: 'Rest. Then Monday.', position: '50% 25%' },
];

export function WeekSection() {
  return (
    <section aria-labelledby="week-title" className="py-20 sm:py-28">
      <div className="mx-auto grid max-w-340 gap-12 px-5 sm:px-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <p className="eyebrow">The woman going places</p>
          <TextReveal as="h2" className="mt-4 font-serif text-[clamp(36px,4.4vw,64px)] leading-[1.05] tracking-[-0.015em]">
            <span id="week-title">
              Seven days. <em className="text-cobalt">One wardrobe that keeps up.</em>
            </span>
          </TextReveal>
          <p className="mt-6 max-w-[38ch] text-[18px] leading-[1.5] text-muted">
            Pieces for a career, not a season. Swipe through a week of how we see her dressing: sharp on Monday, easy by Friday.
          </p>
          <p className="mt-8 text-[13px] text-muted">Use the arrows, swipe, or the arrow keys.</p>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <CurtainSlider slides={WEEK} label="A week of looks" />
        </div>
      </div>
    </section>
  );
}

/* ─── Insiders ─────────────────────────────────────────────────────────── */

const PERKS = [
  'First look at every drop, 48 hours early',
  'The monthly letter',
  'Masterclasses with women further along',
  'The Circles: mentorship on WhatsApp',
  'The YAFE Summit, once a year',
];

export function InsidersSection() {
  return (
    <section aria-labelledby="insiders-title" className="relative overflow-hidden bg-ink py-20 text-paper sm:py-28">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="glow -right-32 top-10 h-[420px] w-[420px] bg-blush opacity-30" />
        <div className="glow -bottom-40 left-1/3 h-[380px] w-[380px] bg-mist opacity-25" />
      </div>
      <div className="relative mx-auto grid max-w-340 gap-14 px-5 sm:px-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6">
          <p className="eyebrow text-paper/70">YAFE Insiders</p>
          <TextReveal as="h2" className="mt-4 font-serif text-[clamp(36px,4.4vw,64px)] leading-[1.05] tracking-[-0.015em]">
            <span id="insiders-title">
              Your career has <em className="text-blush">a circle now.</em>
            </span>
          </TextReveal>
          <ul className="mt-10 border-t border-paper/15">
            {PERKS.map((perk) => (
              <li key={perk} className="flex items-baseline gap-4 border-b border-paper/15 py-4 text-[17px]">
                <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 translate-y-[-3px] rounded-full bg-blush" />
                {perk}
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-wrap items-center gap-5">
            <Link href="/insiders" className="btn btn-light">
              Become an Insider
            </Link>
            <p className="text-[15px] text-paper/75">₦5,000 a month. Leave whenever you like.</p>
          </div>
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <div className="relative mx-auto max-w-[520px] rotate-[-4deg] rounded-[22px] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.6)] transition-transform duration-500 ease-[var(--ease-out)] [@media(hover:hover)]:hover:rotate-[-2deg]">
            <Image
              src="/brand/insiders-card.png"
              alt="The YAFE Insiders card: the signature, the word Insiders and Insider no. 0001"
              width={1400}
              height={906}
              sizes="(min-width: 1024px) 520px, 90vw"
              className="h-auto w-full rounded-[22px]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── How it arrives: the packaging mockups ────────────────────────────── */

const ARRIVES = [
  { src: '/brand/mockups/pk-06-garment-bag.jpg', alt: 'A cobalt YAFE garment bag on a brass rail beside an empty wooden hanger', caption: 'The garment bag, for the pieces that hang.' },
  { src: '/brand/mockups/pk-01-mailer-open.jpg', alt: 'An open YAFE mailer box lined with the Yafe repeat, tissue folded inside', caption: 'The mailer, lined with the Yafe repeat.' },
  { src: '/brand/mockups/pk-10-flat-lay.jpg', alt: 'A flat lay of the YAFE mailer, bag, swing tags, thank-you card and business card', caption: 'Tissue, a thank-you card and the fit note, tucked in.' },
];

export function ArrivesSection() {
  return (
    <section aria-labelledby="arrives-title" className="py-20 sm:py-28">
      <div className="mx-auto max-w-340 px-5 sm:px-10">
        <p className="eyebrow">Made to keep</p>
        <TextReveal as="h2" className="mt-4 max-w-[18ch] font-serif text-[clamp(36px,4.4vw,64px)] leading-[1.05] tracking-[-0.015em]">
          <span id="arrives-title">
            It arrives <em className="text-cobalt">ready for Monday.</em>
          </span>
        </TextReveal>
        <div className="mt-12 grid gap-5 md:grid-cols-12">
          {ARRIVES.map((item, i) => (
            <figure key={item.src} className={i === 0 ? 'md:col-span-7' : i === 1 ? 'md:col-span-5' : 'md:col-span-12'}>
              <div className={`relative overflow-hidden rounded-xl ${i === 2 ? 'aspect-[21/9]' : 'aspect-[3/2] md:aspect-auto md:h-[420px]'}`}>
                <Image src={item.src} alt={item.alt} fill sizes={i === 2 ? '100vw' : '(min-width: 768px) 60vw, 100vw'} className="object-cover" />
              </div>
              <figcaption className="mt-3 text-[14px] text-muted">{item.caption}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
