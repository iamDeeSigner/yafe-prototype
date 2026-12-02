'use client';

import { useCallback, useRef, useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { products, type Product } from '@/data/products';
import { getProductView } from '@/data/images';
import { quizSizeFor } from '@/app/shop/shop-data';
import ProductCard from '@/components/ProductCard';
import NothingSaved from '@/components/states/NothingSaved';

// Figma "10 · Saved": the heading, a count line, then the saved pieces as
// product cards. Mobbin notes (ASOS): the same grid as the shop (two across
// on phones, four on desktop), and each piece goes straight to the bag in
// her size, which she can change. Figma's "in stock / gone · Notify me"
// lines need live stock, which the preview doesn't have, so they're left
// out rather than guessed.
// Best Practices pass: un-saving with the heart leaves a "Removed · Undo"
// frame in the piece's place until she leaves the page.

export default function SavedView() {
  const { wishlist, fitProfile, hydrated, toggleWishlist } = useApp();
  const saved = products.filter((p) => wishlist.has(p.id));

  // Every piece shown on this visit, in order, so a removed one keeps its
  // place (as a Removed frame) until she leaves the page.
  const [shownIds, setShownIds] = useState<string[]>([]);
  const [status, setStatus] = useState('');
  const gridRef = useRef<HTMLUListElement>(null);
  const newlySaved = saved.filter((p) => !shownIds.includes(p.id)).map((p) => p.id);
  if (hydrated && newlySaved.length > 0) setShownIds([...shownIds, ...newlySaved]);
  const shown = products.filter((p) => shownIds.includes(p.id) || wishlist.has(p.id));
  const removed = shown.filter((p) => !wishlist.has(p.id));

  // Say so when a piece is removed (the heart is on the shared card).
  const removedIds = removed.map((p) => p.id).join();
  const [knownRemoved, setKnownRemoved] = useState('');
  if (removedIds !== knownRemoved) {
    const before = knownRemoved.split(',');
    const fresh = removed.filter((p) => !before.includes(p.id));
    setKnownRemoved(removedIds);
    if (fresh.length > 0) setStatus(`Removed ${fresh[fresh.length - 1].name} from Saved. Undo is in its place.`);
  }

  // Removed with the heart: that button is gone, so Undo takes focus when it
  // appears (only if focus had dropped to the page, i.e. it was on that card).
  const focusUndo = useCallback((el: HTMLButtonElement | null) => {
    if (el && (document.activeElement === document.body || document.activeElement === null)) el.focus();
  }, []);

  const undo = (product: Product) => {
    toggleWishlist(product.id);
    setStatus(`${product.name} is back in Saved.`);
    // Back on the card's heart once it renders again.
    requestAnimationFrame(() =>
      gridRef.current?.querySelector<HTMLButtonElement>(`[data-piece="${product.id}"] button[aria-pressed]`)?.focus(),
    );
  };

  if (!hydrated) {
    return (
      <div className="container-site min-h-[70vh] py-8 lg:py-16" aria-busy="true">
        <h1 className="t-h1 text-ink">Saved</h1>
      </div>
    );
  }

  if (shown.length === 0) {
    return (
      <div className="flex min-h-[calc(100svh-67px)] flex-col justify-center lg:min-h-[calc(100svh-93px)]">
        <NothingSaved />
      </div>
    );
  }

  const count = `${saved.length} ${saved.length === 1 ? 'piece' : 'pieces'}`;

  return (
    <div className="container-site flex flex-col gap-6 py-8 lg:py-16">
      <h1 className="t-h1 text-ink">Saved</h1>
      <p className="sr-only" role="status">
        {status}
      </p>
      <p className="t-small text-muted">
        {saved.length === 0 ? (
          <>
            Nothing saved now ·{' '}
            <Link href="/shop" className="link-quiet text-ink">
              Shop Drop 01
            </Link>
          </>
        ) : fitProfile.isComplete ? (
          `${count} · sizes from your fit profile`
        ) : (
          <>
            {count} ·{' '}
            <Link href="/fit-quiz" className="link-quiet text-ink">
              Take the fit quiz
            </Link>{' '}
            to see your size on each one
          </>
        )}
      </p>
      <ul ref={gridRef} className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4 lg:gap-x-4 lg:gap-y-8">
        {shown.map((product, i) => {
          if (!wishlist.has(product.id)) {
            return (
              <li key={product.id} className="flex flex-col">
                <div className="flex aspect-[3/4] flex-col items-center justify-center gap-1 rounded-lg border border-line p-4 text-center">
                  <p className="t-small text-ink">
                    Removed<span className="text-muted"> · {product.name}</span>
                  </p>
                  <button
                    ref={focusUndo}
                    type="button"
                    onClick={() => undo(product)}
                    className="btn btn-text"
                    aria-label={`Undo: save ${product.name} again`}
                  >
                    Undo
                  </button>
                </div>
              </li>
            );
          }
          const quiz = quizSizeFor(fitProfile, product.category);
          const yourSize = quiz && product.sizes.includes(quiz) ? quiz : null;
          return (
            <li key={product.id} data-piece={product.id} className="flex flex-col">
              <ProductCard
                product={product}
                sizes="(min-width: 1024px) 300px, (min-width: 768px) 33vw, 50vw"
                yourSize={yourSize}
                headingLevel="h2"
                preload={i < 2}
              />
              <AddFromSaved product={product} yourSize={yourSize} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Size (her quiz size first, changeable) and Add to bag, under each card. */
function AddFromSaved({ product, yourSize }: { product: Product; yourSize: string | null }) {
  const { addToCart, openBag } = useApp();
  const [picked, setPicked] = useState(yourSize ?? '');
  const [needSize, setNeedSize] = useState(false);
  const selectId = `saved-size-${product.id}`;

  const add = () => {
    if (!picked) {
      setNeedSize(true);
      document.getElementById(selectId)?.focus();
      return;
    }
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      size: picked,
      sizeConfidence: 0,
      image: getProductView(product.id, 'front'),
    });
    openBag();
  };

  return (
    <div className="mt-auto flex flex-col gap-2 pt-4 lg:flex-row lg:flex-wrap lg:items-center">
      <label htmlFor={selectId} className="sr-only">
        Size for {product.name}
      </label>
      <div className="relative">
        <select
          id={selectId}
          value={picked}
          onChange={(e) => {
            setPicked(e.target.value);
            setNeedSize(false);
          }}
          aria-invalid={needSize || undefined}
          aria-describedby={needSize ? `${selectId}-error` : undefined}
          className="t-nav min-h-11 w-full cursor-pointer appearance-none rounded-full border border-line bg-white pl-4 pr-9 text-ink aria-[invalid=true]:border-coral-deep lg:w-auto"
        >
          {!picked && <option value="">Choose size</option>}
          {product.sizes.map((s) => (
            <option key={s} value={s}>
              Size {s}
              {s === yourSize ? ' (yours)' : ''}
            </option>
          ))}
        </select>
        <span aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted">
          ▾
        </span>
      </div>
      <button
        type="button"
        onClick={add}
        className="btn btn-soft min-h-11 px-4 lg:flex-1"
        aria-label={picked ? `Add to bag: ${product.name}, size ${picked}` : `Add to bag: ${product.name}`}
      >
        Add to bag
      </button>
      {needSize && (
        <p id={`${selectId}-error`} className="field-error lg:basis-full">
          Pick a size first.
        </p>
      )}
    </div>
  );
}
