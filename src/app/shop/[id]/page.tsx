'use client';

import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { products, formatPrice } from '@/data/products';
import { getProductView, productViews } from '@/data/images';
import { useApp } from '@/context/AppContext';
import ProductCard from '@/components/ProductCard';

const ALL_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

export default function ProductDetailPage() {
  const params = useParams();
  const { addToCart, fitProfile, openQuiz, wishlist, toggleWishlist } = useApp();
  const product = products.find((p) => p.id === params.id);
  const yourSize = fitProfile.isComplete ? fitProfile.baseSize : null;

  const [pickedSize, setSelectedSize] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const [needSize, setNeedSize] = useState(false);
  const [slide, setSlide] = useState(0);
  const scrollerRef = useRef<HTMLDivElement>(null);

  if (!product) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-5 text-center">
        <h1 className="font-serif text-[40px]">We can’t find that piece</h1>
        <p className="mt-3 text-[17px] text-muted">It may have moved. The whole drop is in the shop.</p>
        <Link href="/shop" className="btn btn-primary mt-8">
          Back to the shop
        </Link>
      </div>
    );
  }

  // Her quiz size is preselected when this piece comes in it.
  const selectedSize = pickedSize ?? (yourSize && product.sizes.includes(yourSize) ? yourSize : null);
  const saved = wishlist.has(product.id);
  const others = products.filter((p) => p.id !== product.id).slice(0, 4);

  const handleAdd = () => {
    if (!selectedSize) {
      setNeedSize(true);
      return;
    }
    addToCart({ id: product.id, name: product.name, price: product.price, size: selectedSize, sizeConfidence: 0, image: product.image });
    setAdded(true);
    setTimeout(() => setAdded(false), 2400);
  };

  const onGalleryScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    setSlide(Math.round(el.scrollLeft / el.clientWidth));
  };

  const addLabel = added ? 'Added to your bag' : selectedSize ? `Add size ${selectedSize} to bag` : 'Choose a size';

  return (
    <div className="pb-28 lg:pb-24">
      <div className="mx-auto max-w-340 lg:grid lg:grid-cols-12 lg:gap-10 lg:px-10 lg:pt-6">
        {/* Gallery: five views of the same piece, same wall, same light. */}
        <div className="lg:col-span-7">
          {/* One gallery: a swipe row on phones, a grid to scroll past on desktop. */}
          <div className="relative">
            <div
              ref={scrollerRef}
              onScroll={onGalleryScroll}
              className="hide-scrollbar flex snap-x snap-mandatory overflow-x-auto lg:grid lg:grid-cols-2 lg:gap-4 lg:overflow-visible"
              aria-label={`${product.name} photos`}
              role="region"
              tabIndex={0}
            >
              {productViews.map((view, i) => (
                <div
                  key={view.key}
                  className={`relative aspect-[4/5] w-full shrink-0 snap-center overflow-hidden bg-wall lg:w-auto lg:rounded-xl ${i === 0 ? 'lg:col-span-2' : ''}`}
                >
                  <Image
                    src={getProductView(product.id, view.key)}
                    alt={`${product.name}, ${view.label.toLowerCase()} view`}
                    fill
                    sizes={i === 0 ? '(min-width: 1360px) 760px, (min-width: 1024px) 58vw, 100vw' : '(min-width: 1360px) 380px, (min-width: 1024px) 29vw, 100vw'}
                    preload={i === 0}
                    className="object-cover object-[50%_40%]"
                  />
                  <span className="absolute bottom-3 left-3 hidden rounded-full bg-paper/90 px-3 py-1 text-[12px] text-muted lg:block">{view.label}</span>
                </div>
              ))}
            </div>
            <p className="absolute bottom-3 right-3 rounded-full bg-paper/90 px-3 py-1 text-[13px] tabular-nums lg:hidden" aria-hidden="true">
              {slide + 1} / {productViews.length} · {productViews[slide]?.label}
            </p>
          </div>
        </div>

        {/* Details */}
        <div className="px-5 pt-8 sm:px-10 lg:col-span-5 lg:px-0 lg:pt-0">
          <div className="lg:sticky lg:top-[100px]">
            <nav aria-label="Breadcrumb" className="text-[13px] text-muted">
              <Link href="/shop" className="link-quiet">Shop</Link>
              <span className="mx-2" aria-hidden="true">/</span>
              <span>{product.category}</span>
            </nav>

            <div className="mt-4 flex items-start justify-between gap-4">
              <h1 className="font-serif text-[clamp(34px,3.4vw,48px)] leading-[1.05] tracking-[-0.01em]">{product.name}</h1>
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-pressed={saved}
                aria-label={saved ? 'Remove from saved' : 'Save this piece'}
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full ring-1 ring-ink/15"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill={saved ? 'var(--cobalt)' : 'none'} stroke={saved ? 'var(--cobalt)' : 'currentColor'} strokeWidth={1.5} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
                </svg>
              </button>
            </div>
            <p className="mt-3 text-[20px] tabular-nums">{formatPrice(product.price)}</p>
            <p className="mt-1 text-[15px] text-muted">
              {product.colors[0]} · also in {product.colors.slice(1).join(' and ')}
            </p>

            {/* Fit note: precise and kind */}
            <div className="mt-8 rounded-2xl bg-[#F4F0EA] p-5">
              <div className="flex items-center gap-3">
                <p className="eyebrow">Fit note</p>
                <span aria-hidden="true" className="stitch-line flex-1" />
              </div>
              <p className="mt-3 text-[17px] leading-[1.45]">{product.sizeInsight}</p>
            </div>

            {/* Sizes */}
            <fieldset className="mt-8">
              <div className="flex items-baseline justify-between">
                <legend className="eyebrow">Size</legend>
                {yourSize ? (
                  <p className="text-[14px] text-muted">
                    Your size: <span className="text-ink">{yourSize}</span>
                  </p>
                ) : (
                  <button type="button" onClick={openQuiz} className="link-quiet text-[14px] text-cobalt">
                    Find my size
                  </button>
                )}
              </div>
              <div className="mt-4 grid grid-cols-6 gap-2">
                {ALL_SIZES.map((size) => {
                  const available = product.sizes.includes(size);
                  const selected = size === selectedSize;
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={!available}
                      aria-pressed={selected}
                      aria-label={available ? `Size ${size}${size === yourSize ? ', your size' : ''}` : `Size ${size}, not made in this piece`}
                      onClick={() => {
                        setSelectedSize(size);
                        setNeedSize(false);
                      }}
                      className={`relative h-12 rounded-full text-[15px] transition-colors ${
                        !available
                          ? 'cursor-not-allowed text-muted/50 line-through ring-1 ring-ink/10'
                          : selected
                            ? 'bg-ink text-paper'
                            : 'ring-1 ring-ink/20 hover:ring-ink/60'
                      }`}
                    >
                      {size}
                      {size === yourSize && !selected && available && (
                        <span aria-hidden="true" className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-cobalt" />
                      )}
                    </button>
                  );
                })}
              </div>
              <p className={`mt-3 text-[14px] ${needSize ? 'text-coral-deep' : 'text-muted'}`} role={needSize ? 'alert' : undefined}>
                {needSize ? 'Choose a size first.' : <Link href="/size-guide" className="link-quiet">Size guide</Link>}
              </p>
            </fieldset>

            <button type="button" onClick={handleAdd} className="btn btn-primary mt-6 hidden w-full lg:flex">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={addLabel}
                  initial={{ opacity: 0, y: 6, filter: 'blur(3px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, y: -6, filter: 'blur(3px)' }}
                  transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                >
                  {addLabel}
                </motion.span>
              </AnimatePresence>
            </button>

            <p className="mt-8 text-[16px] leading-[1.6] text-muted">{product.description}</p>

            <div className="mt-8 border-t border-line">
              <details className="group border-b border-line">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between text-[16px]">
                  Details and care
                  <span aria-hidden="true" className="text-[20px] leading-none transition-transform duration-200 group-open:rotate-45">+</span>
                </summary>
                <p className="pb-5 text-[15px] leading-[1.6] text-muted">
                  Sizes {product.sizes.join(', ')}. Colours: {product.colors.join(', ')}. Full fabric and care details arrive with the drop.
                </p>
              </details>
              <details className="group border-b border-line">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between text-[16px]">
                  Delivery and returns
                  <span aria-hidden="true" className="text-[20px] leading-none transition-transform duration-200 group-open:rotate-45">+</span>
                </summary>
                <p className="pb-5 text-[15px] leading-[1.6] text-muted">
                  Delivery is paid at checkout, and you’ll see the cost before you pay. Wrong size? See{' '}
                  <Link href="/returns" className="link-quiet text-ink">returns</Link>, or message us and we’ll sort it.
                </p>
              </details>
            </div>
          </div>
        </div>
      </div>

      {/* More from the drop */}
      <section aria-labelledby="more-title" className="mx-auto mt-24 max-w-340 px-5 sm:px-10">
        <h2 id="more-title" className="font-serif text-[32px] leading-tight">
          More from <em className="text-cobalt">Drop 01</em>
        </h2>
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {others.map((p) => (
            <li key={p.id}>
              <ProductCard product={p} sizes="(min-width: 1024px) 25vw, 50vw" yourSize={yourSize} />
            </li>
          ))}
        </ul>
      </section>

      {/* Phone: the bag button stays in reach */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 p-4 backdrop-blur-md lg:hidden">
        <button type="button" onClick={handleAdd} className="btn btn-primary w-full">
          {addLabel} · {formatPrice(product.price)}
        </button>
      </div>
      <p className="sr-only" aria-live="polite">{added ? `${product.name}, size ${selectedSize}, added to your bag.` : ''}</p>
    </div>
  );
}
