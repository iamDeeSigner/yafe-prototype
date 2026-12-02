'use client';

import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { products, type Product } from '@/data/products';
import SuggestedPieces from '@/components/bag/SuggestedPieces';
import StateScreen from './StateScreen';

// Figma "State · Empty bag · Phone" (67:3634): the shopping bag with its
// ribbon, "Your bag is empty", a way to the shop and to the fit quiz.
// Under it (Mobbin notes, Empty states): up to 3 saved pieces she can add in
// her size, or 4 Drop 01 pieces when nothing is saved.
// Used in the bag panel (inline) and on /checkout with nothing in the bag
// (page).

type Props = {
  size?: 'page' | 'inline';
  titleAs?: 'h1' | 'h2';
  /** Called when a link is followed (the bag panel closes itself). */
  onNavigate?: () => void;
  /** Called after a suggested piece is added to the bag. */
  onAdded?: (piece: Product, size: string) => void;
  className?: string;
};

export default function EmptyBag({ size = 'page', titleAs = 'h1', onNavigate, onAdded, className = '' }: Props) {
  const { wishlist, hydrated } = useApp();
  const page = size === 'page';
  const saved = products.filter((p) => wishlist.has(p.id)).slice(0, 3);
  const suggestions = saved.length > 0 ? saved : products.slice(0, 4);

  return (
    <div className={className}>
      <StateScreen
        illustration="shopping-bag.png"
        title="Your bag is empty"
        titleAs={titleAs}
        body={<p>Your size is waiting in the shop.</p>}
        size={size}
      >
        <Link href="/shop" onClick={onNavigate} className={`btn btn-primary w-full ${page ? 'lg:w-auto' : ''}`}>
          Shop Drop 01 <span className="btn-arrow" aria-hidden="true">→</span>
        </Link>
        <Link href="/fit-quiz" onClick={onNavigate} className="btn btn-text">
          Take the fit quiz
        </Link>
      </StateScreen>
      {hydrated && (
        <SuggestedPieces
          title={saved.length > 0 ? 'Your saved pieces' : 'From Drop 01'}
          pieces={suggestions}
          onAdded={onAdded}
          onNavigate={onNavigate}
          wide={page}
          className={page ? 'mx-auto max-w-[720px] px-6 pb-16 lg:-mt-8 lg:px-0' : 'mx-auto mt-8 max-w-[420px]'}
        />
      )}
    </div>
  );
}
