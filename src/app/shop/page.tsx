import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ShopFallback, ShopFromUrl } from './ShopView';

export const metadata: Metadata = {
  title: 'Shop',
  description:
    'The Core collection, Drop 01: blazers, blouses, trousers and dresses for the working week. A fit note on every piece.',
};

// The view reads ?q=, ?category=, ?size=, ?mysize= and ?sort= with useSearchParams, so it sits
// in a Suspense boundary; the fallback is the whole drop, unfiltered.
export default function ShopPage() {
  return (
    <Suspense fallback={<ShopFallback />}>
      <ShopFromUrl />
    </Suspense>
  );
}
