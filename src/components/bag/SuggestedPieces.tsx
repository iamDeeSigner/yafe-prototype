'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { formatPrice, type Product } from '@/data/products';
import { getProductView } from '@/data/images';
import { quizSizeFor } from '@/app/shop/shop-data';

// A short list of pieces she can add without leaving the bag: her saved
// pieces under the empty bag, "Complete the look" under a small bag
// (Mobbin notes, Bag and Empty states). With a quiz size the piece is cut
// in, "Add size M" puts it straight in the bag; otherwise "Choose a size"
// opens the piece.

type Props = {
  title: string;
  pieces: Product[];
  /** Called after a piece is added (the bag panel moves focus and announces it). */
  onAdded?: (piece: Product, size: string) => void;
  /** Called when a link is followed (the bag panel closes itself). */
  onNavigate?: () => void;
  /** Two columns from 640 px (the checkout page); one column in the panel. */
  wide?: boolean;
  className?: string;
};

export default function SuggestedPieces({ title, pieces, onAdded, onNavigate, wide = false, className = '' }: Props) {
  const { addToCart, fitProfile } = useApp();
  if (pieces.length === 0) return null;

  return (
    <section aria-label={title} className={`w-full text-left ${className}`}>
      <h3 className="t-eyebrow text-muted">{title}</h3>
      <ul className={`mt-3 grid gap-3 ${wide ? 'sm:grid-cols-2 sm:gap-x-6' : ''}`}>
        {pieces.map((p) => {
          const quiz = quizSizeFor(fitProfile, p.category);
          const size = quiz && p.sizes.includes(quiz) ? quiz : null;
          const href = `/shop/${p.id}`;
          return (
            <li key={p.id} className="flex items-center gap-3">
              <Link
                href={href}
                onClick={onNavigate}
                tabIndex={-1}
                aria-hidden="true"
                className="relative h-[75px] w-14 shrink-0 overflow-hidden rounded-md bg-wall"
              >
                <Image src={getProductView(p.id, 'front')} alt="" fill sizes="56px" className="object-cover object-[50%_42%]" />
              </Link>
              <div className="min-w-0 flex-1">
                <p className="t-body text-ink">
                  <Link href={href} onClick={onNavigate} className="hover:text-cobalt">
                    {p.name}
                  </Link>
                </p>
                <p className="t-small text-muted">{formatPrice(p.price)}</p>
              </div>
              {size ? (
                <button
                  type="button"
                  className="btn btn-text shrink-0"
                  aria-label={`Add size ${size}: ${p.name}`}
                  onClick={() => {
                    addToCart({ id: p.id, name: p.name, price: p.price, size, sizeConfidence: 0, image: getProductView(p.id, 'front') });
                    onAdded?.(p, size);
                  }}
                >
                  Add size {size}
                </button>
              ) : (
                <Link href={href} onClick={onNavigate} className="btn btn-text shrink-0" aria-label={`Choose a size: ${p.name}`}>
                  Choose a size
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
