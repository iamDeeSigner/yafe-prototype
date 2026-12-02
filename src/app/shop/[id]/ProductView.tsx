'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { formatPrice, getProductById } from '@/data/products';
import { getProductView, type ProductView as ViewKey } from '@/data/images';
import { contactCta, isWhatsappLive, whatsappHref } from '@/data/site';
import { useApp } from '@/context/AppContext';
import ProductCard from '@/components/ProductCard';
import SizeGone from '@/components/states/SizeGone';
import PreviewNote from '@/components/ui/PreviewNote';
import { SIZE_SCALE, completeTheLook, quizSizeFor, shopHref } from '../shop-data';

// Figma "3 · Product" (desktop 38:453 + 38:523, phone 38:310 + 38:375), with
// the Mobbin layout changes (docs/site/MOBBIN-NOTES.md, "Product"):
// - desktop: the buy column stays in place (sticky) while the photos (the
//   Figma 2×2) and Complete the look scroll past on the left, so the left
//   side is always longer than the buy side. The generated "side" views are
//   left out: they're shot edge-on in a room, off the shared wall;
// - phone: a swipe gallery with dots and "1 / 4", and a pinned bar (name,
//   price, size, Add to bag or "Pick a size") once the main button is off
//   screen, kept clear of the Quality launcher's corner;
// - with a fit profile her size is pre-selected and labelled "Your size: M";
//   "Find my fit" goes to the quiz and comes back here (?return=).
// Only the first colour of each piece is photographed, so only that colour
// can go in the bag; the others show, marked "photos coming". The photos are
// generated from the Drop 01 designs, and one Preview note under the gallery
// says so (nothing on the photos themselves).

const VIEWS: { key: ViewKey; label: string }[] = [
  { key: 'front', label: 'Front' },
  { key: 'three-quarter', label: 'Three-quarter' },
  { key: 'back', label: 'Back' },
  { key: 'detail', label: 'Close-up' },
];

const firstSentence = (s: string) => s.split(/(?<=\.)\s+/)[0] ?? s;

const listWords = (items: string[]) =>
  items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function ProductView({ productId }: { productId: string }) {
  const product = getProductById(productId)!;
  const { fitProfile, addToCart, openBag, isWishlisted, toggleWishlist } = useApp();

  const quizSize = quizSizeFor(fitProfile, product.category);
  const quizSizeMade = quizSize ? product.sizes.includes(quizSize) : false;
  const [picked, setPicked] = useState<string | null>(null);
  const size = picked ?? (quizSize && quizSizeMade ? quizSize : null);
  const [needSize, setNeedSize] = useState(false);
  const [announce, setAnnounce] = useState('');

  const saved = isWishlisted(product.id);
  const colour = product.colors[0];
  const otherColours = product.colors.slice(1);
  const typeHref = shopHref({ category: product.category });
  const quizHref = `/fit-quiz?return=/shop/${product.id}`;
  const look = completeTheLook(product.id);
  const sizesMade = SIZE_SCALE.filter((s) => product.sizes.includes(s));
  // Struck-through chips get a reason: "Cut in S to XL this drop." (Not
  // shown when the Size gone card already says it.)
  const cutLine =
    sizesMade.length < SIZE_SCALE.length && !(quizSize && !quizSizeMade)
      ? `Cut in ${sizesMade.length > 1 ? `${sizesMade[0]} to ${sizesMade[sizesMade.length - 1]}` : sizesMade[0]} this drop.`
      : null;

  const sizeLabelId = useId();
  const sizeMsgId = useId();
  const sizesRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const addToBag = () => {
    if (!size) {
      setNeedSize(true);
      const group = sizesRef.current;
      group?.scrollIntoView({ block: 'center', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      group?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus({ preventScroll: true });
      return;
    }
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      size,
      sizeConfidence: 0,
      image: getProductView(product.id, 'front'),
    });
    setAnnounce(`${product.name}, size ${size}, added to your bag.`);
    openBag();
  };

  // Phone: the bottom bar shows once the main Add to bag row has scrolled up
  // off the screen, and steps aside at the end of the page (never on the footer).
  const [barVisible, setBarVisible] = useState(false);
  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      const a = actionsRef.current?.getBoundingClientRect();
      const end = endRef.current?.getBoundingClientRect();
      if (!a || !end) return;
      const h = window.innerHeight;
      const scrolledPast = a.bottom < 0;
      const pastEnd = end.top < h;
      setBarVisible(scrolledPast && !pastEnd);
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

  return (
    <div>
      <div className="lg:mx-auto lg:grid lg:max-w-360 lg:grid-cols-[minmax(0,744fr)_minmax(0,440fr)] lg:gap-x-16 lg:gap-y-16 lg:px-(--gutter) lg:pb-16 lg:pt-12">
        <div className="lg:col-start-1 lg:row-start-1">
          <Gallery productId={product.id} name={product.name} colour={colour} />
        </div>

        {/* Details: on desktop they stay in place while the left side scrolls. */}
        <div className="flex flex-col gap-5 px-(--gutter) pb-6 pt-6 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start lg:px-0 lg:py-0">
          <nav aria-label="Breadcrumb">
            <ol className="t-small flex items-center gap-1.5 text-muted">
              <li>
                <Link href="/shop" className="-my-3 inline-block py-3 hover:text-ink">
                  Shop
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href={typeHref} className="-my-3 inline-block py-3 hover:text-ink">
                  {product.category}
                </Link>
              </li>
            </ol>
          </nav>

          <div className="flex flex-col gap-2">
            <p className="t-eyebrow text-coral-deep">{product.category} · Drop 01</p>
            <h1 className="t-h1 text-wrap text-ink">{product.name}</h1>
            <p className="t-price text-ink">{formatPrice(product.price)}</p>
          </div>

          <p className="t-body text-muted">{firstSentence(product.description)}</p>

          {/* Colour: only the first is photographed, so only it can be chosen. */}
          <div className="flex flex-col gap-2.5">
            <p className="t-small text-ink">Colour: {colour}</p>
            <div role="group" aria-label="Colour" className="flex flex-wrap gap-2">
              <button type="button" className="chip min-h-11" aria-pressed="true">
                {colour}
              </button>
              {otherColours.map((c) => (
                <button
                  key={c}
                  type="button"
                  disabled
                  aria-label={`${c}, photos coming, not available to order yet`}
                  className="chip min-h-11 border-dashed no-underline opacity-100"
                >
                  {c}
                </button>
              ))}
            </div>
            {otherColours.length > 0 && (
              <p className="t-small text-muted">
                Photos of {listWords(otherColours)} are coming. Until then, {colour} is the one you can order.
              </p>
            )}
          </div>

          {/* Size */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <p id={sizeLabelId} className="t-small text-ink">
                Size{size ? `: ${size}` : ''}
              </p>
              <Link href="/help#size-guide" className="btn btn-text">
                Size guide
              </Link>
            </div>
            <div
              ref={sizesRef}
              role="group"
              aria-labelledby={sizeLabelId}
              aria-describedby={sizeMsgId}
              className="flex flex-wrap gap-2"
            >
              {SIZE_SCALE.map((s) => {
                const made = product.sizes.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    disabled={!made}
                    aria-pressed={made ? size === s : undefined}
                    aria-label={made ? (s === quizSize ? `${s}, your size` : s) : `${s}, not made in this piece`}
                    onClick={() => {
                      setPicked(s);
                      setNeedSize(false);
                    }}
                    className="chip min-h-11 min-w-11"
                  >
                    {s}
                  </button>
                );
              })}
            </div>
            <div id={sizeMsgId} className="flex flex-col gap-1">
              {cutLine && <p className="t-small text-muted">{cutLine}</p>}
              {needSize ? (
                <p role="alert" className="t-small text-coral-deep">
                  Choose a size first.
                </p>
              ) : quizSize && quizSizeMade ? (
                <p className="t-small text-muted">
                  <span className="text-ink">Your size: {quizSize}</span>, from your fit quiz ·{' '}
                  <Link
                    href={quizHref}
                    aria-label={`Why? See how your fit quiz chose ${quizSize}`}
                    className="link-quiet -my-3 inline-block py-3 text-ink"
                  >
                    Why?
                  </Link>
                </p>
              ) : null}
            </div>
            {quizSize && !quizSizeMade && (
              <SizeGone
                layout="inline"
                reason="not-made"
                productId={product.id}
                productName={product.name}
                size={quizSize}
                sizesMade={sizesMade}
                similarHref={typeHref}
              />
            )}
          </div>

          {/* Fit note */}
          <div className="flex flex-col items-start gap-2 rounded-lg bg-mist p-4">
            <p className="t-eyebrow text-cobalt">Fit note</p>
            <p className="t-body text-ink">{product.sizeInsight}</p>
            <Link href={quizHref} className="btn btn-text">
              Not sure? Find my fit <span className="btn-arrow">→</span>
            </Link>
          </div>

          {/* Actions */}
          <div ref={actionsRef} className="flex gap-2.5">
            <button type="button" onClick={addToBag} className="btn btn-primary flex-1">
              Add to bag
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-pressed={saved}
              aria-label={saved ? `Saved. Remove the ${product.name} from saved` : `Save the ${product.name}`}
              className="btn btn-soft"
            >
              {saved ? 'Saved' : 'Save'}
            </button>
          </div>
          <p className="sr-only" aria-live="polite">
            {announce}
          </p>

          <p className="t-small text-ink">
            Questions about fit?{' '}
            <a
              href={whatsappHref(`Hi YAFE, I have a question about the fit of the ${product.name}.`)}
              className="link-quiet -my-3 inline-block py-3"
            >
              {contactCta().short}
            </a>
            {isWhatsappLive() ? '. A real person replies within the hour.' : '.'}
          </p>
          <p className="t-small text-muted">
            Same-day delivery in Lagos, 24–48 hours nationwide. Delivery is extra; fees are still to confirm.
          </p>

          <div>
            <details className="accordion">
              <summary>Description</summary>
              <div className="accordion-body flex flex-col gap-3">
                <p>{product.description}</p>
                <p>
                  Photographed in {colour}. Cut in {listWords(sizesMade)}.
                </p>
              </div>
            </details>
            <details className="accordion">
              <summary>Made in Lagos, by women</summary>
              <div className="accordion-body">
                <p>
                  YAFE is a Lagos label, built by women for the women going places. The workshop that makes this
                  piece will be named here once it&rsquo;s confirmed.
                </p>
              </div>
            </details>
            <details className="accordion">
              <summary>Delivery and returns</summary>
              <div className="accordion-body flex flex-col gap-3">
                <p>Same-day delivery in Lagos, 24–48 hours across Nigeria. Delivery is extra; fees are still to confirm.</p>
                <p>
                  Wrong size? Message us and we&rsquo;ll help you sort it. How returns work is in{' '}
                  <Link href="/help#returns" className="link-quiet text-ink">
                    Help
                  </Link>
                  .
                </p>
              </div>
            </details>
          </div>
        </div>

        {/* Complete the look: under the photos on desktop, after the details on phones. */}
        <section
          aria-labelledby="complete-the-look"
          className="flex flex-col gap-5 px-(--gutter) pb-12 pt-8 lg:col-start-1 lg:row-start-2 lg:gap-8 lg:p-0"
        >
          <h2 id="complete-the-look" className="t-h2 text-ink">
            Complete the look
          </h2>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-7 lg:gap-x-4 lg:gap-y-12">
          {look.map((p) => {
            const s = quizSizeFor(fitProfile, p.category);
            return (
              <li key={p.id}>
                <ProductCard
                  product={p}
                  sizes="(min-width: 1440px) 364px, (min-width: 1024px) 26vw, 46vw"
                  yourSize={s && p.sizes.includes(s) ? s : null}
                />
              </li>
            );
          })}
          </ul>
        </section>
      </div>
      <div ref={endRef} aria-hidden="true" />

      {/* Phone: buying stays one tap away. The right side is kept clear of the
          Quality comments launcher (--quality-clear). */}
      <div
        inert={!barVisible}
        aria-label={`Buy the ${product.name}`}
        role="region"
        className={`fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 pb-[max(16px,env(safe-area-inset-bottom))] pl-(--gutter) pr-(--quality-clear) pt-3 backdrop-blur-md transition-transform duration-200 ease-[var(--ease-out)] lg:hidden ${
          barVisible ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <div className="flex min-h-14 items-center gap-3">
          <div className="flex min-w-0 flex-1 flex-col">
            <p className="t-small truncate text-ink">{product.name}</p>
            <p className="t-small whitespace-nowrap text-muted">
              <span className="text-ink">{formatPrice(product.price)}</span>
              {size ? ` · ${size}` : ''}
            </p>
          </div>
          <button type="button" onClick={addToBag} className="btn btn-primary shrink-0 px-4">
            {size ? 'Add to bag' : 'Pick a size'}
          </button>
        </div>
      </div>
    </div>
  );
}

function Gallery({ productId, name, colour }: { productId: string; name: string; colour: string }) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const onScroll = useCallback(() => {
    const el = scrollerRef.current;
    if (!el || el.clientWidth === 0) return;
    setIndex(Math.round(el.scrollLeft / el.clientWidth));
  }, []);

  return (
    <div className="flex flex-col items-center gap-2.5 lg:block">
      {/* Phone: a swipe row (arrow keys scroll it once focused). Desktop: the Figma 2×2. */}
      <div
        ref={scrollerRef}
        onScroll={onScroll}
        role="region"
        aria-label={`Photos of the ${name}, ${VIEWS.length} views`}
        tabIndex={0}
        className="hide-scrollbar flex w-full snap-x snap-mandatory overflow-x-auto focus-visible:-outline-offset-2 lg:grid lg:grid-cols-2 lg:gap-4 lg:overflow-visible"
      >
        {VIEWS.map((v, i) => (
          <div
            key={v.key}
            className="relative aspect-3/4 w-full shrink-0 snap-center overflow-hidden bg-wall lg:rounded-lg"
          >
            <Image
              src={getProductView(productId, v.key)}
              alt={
                v.key === 'detail'
                  ? `Close-up of the ${name} in ${colour.toLowerCase()}`
                  : `The ${name} in ${colour.toLowerCase()} on a hanger, ${v.label.toLowerCase()} view`
              }
              fill
              sizes="(min-width: 1440px) 364px, (min-width: 1024px) 30vw, 100vw"
              preload={i === 0}
              className={`object-cover ${v.key === 'detail' ? 'object-center' : 'object-[50%_42%]'}`}
            />
          </div>
        ))}
      </div>
      {/* Phone: where you are, as Figma's "● ○ ○ ○" plus "1 / 4". */}
      <div className="flex items-center gap-2.5 lg:hidden" aria-hidden="true">
        {VIEWS.map((v, i) => (
          <span
            key={v.key}
            className={`block size-2 rounded-full border border-muted transition-colors duration-200 ${
              index === i ? 'bg-muted' : 'bg-transparent'
            }`}
          />
        ))}
        <span className="t-small ml-1 tabular-nums text-muted">
          {index + 1} / {VIEWS.length}
        </span>
      </div>
      <p className="sr-only" aria-live="polite">
        {`Photo ${index + 1} of ${VIEWS.length}: ${VIEWS[index]?.label.toLowerCase() ?? ''}`}
      </p>
      <PreviewNote className="w-full px-(--gutter) text-center lg:mt-3 lg:px-0 lg:text-left">
        These photos are made from the Drop 01 designs. Studio photos come with the shoot.
      </PreviewNote>
    </div>
  );
}
