'use client';

import ProductCard from '@/components/ProductCard';
import { getProductById, type Product } from '@/data/products';
import { useApp } from '@/context/AppContext';
import { sizeForProduct } from '@/data/fit-quiz';

// Figma "Home / The drop" cards, as a Drop 01 row right under the hero
// (Mobbin notes #7): a strip that scrolls sideways on phones, 4 across on
// desktop. The hero comes to rest on the Ngozi blazer, so the row starts on
// other pieces and never shows the same piece twice in a row.
const PIECES = ['yafe-005', 'yafe-002', 'yafe-003', 'yafe-006'];

export default function DropGrid() {
  const { fitProfile } = useApp();
  const pieces = PIECES.map((id) => getProductById(id)).filter((p): p is Product => Boolean(p));

  return (
    <ul className="hide-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-[var(--gutter)] [scroll-padding-inline:var(--gutter)] lg:mx-auto lg:grid lg:max-w-[1440px] lg:grid-cols-4 lg:gap-x-6 lg:overflow-visible">
      {pieces.map((product) => (
        <li key={product.id} className="w-[40vw] max-w-[220px] shrink-0 snap-start lg:w-auto lg:max-w-none">
          <ProductCard product={product} sizes="(min-width: 1024px) 300px, 40vw" yourSize={sizeForProduct(fitProfile, product)} />
        </li>
      ))}
    </ul>
  );
}
