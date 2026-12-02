'use client';

import Image from 'next/image';
import Link from 'next/link';
import { formatPrice, type Product } from '@/data/products';
import { getProductView } from '@/data/images';
import { useApp } from '@/context/AppContext';
import Icon from '@/components/ui/Icon';

// Figma component "Product card": photo (3:4, radius lg) with the save button
// top right, then category (eyebrow), name (Heading 3), price, and the fit
// note in deep coral. The photo is the generated Drop 01 front view; on
// hover-capable screens it turns to the three-quarter view (the garment
// turns when you reach for it).

type Props = {
  product: Product;
  /** next/image sizes for the photo. */
  sizes: string;
  /** The shopper's size from the fit quiz, shown before the fit note. */
  yourSize?: string | null;
  /** Hide the fit note line (Figma property "Show fit note"). */
  showFitNote?: boolean;
  /** Load the photo first (only for cards in the first screen). */
  preload?: boolean;
  /** Heading level for the name, so cards fit the page's outline. */
  headingLevel?: 'h2' | 'h3';
  className?: string;
};

export default function ProductCard({
  product,
  sizes,
  yourSize,
  showFitNote = true,
  preload = false,
  headingLevel = 'h3',
  className = '',
}: Props) {
  const { isWishlisted, toggleWishlist } = useApp();
  const saved = isWishlisted(product.id);
  const colour = product.colors[0];
  const Heading = headingLevel;

  return (
    <article className={`group relative flex flex-col gap-2 ${className}`}>
      <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-wall">
        <Image
          src={getProductView(product.id, 'front')}
          alt={`${product.name} in ${colour.toLowerCase()}, on a hanger`}
          fill
          sizes={sizes}
          preload={preload}
          className="object-cover object-[50%_42%] transition-opacity duration-300 ease-out [@media(hover:hover)]:group-hover:opacity-0"
        />
        <Image
          src={getProductView(product.id, 'three-quarter')}
          alt=""
          aria-hidden="true"
          fill
          sizes={sizes}
          className="object-cover object-[50%_42%] opacity-0 transition-opacity duration-300 ease-out [@media(hover:hover)]:group-hover:opacity-100"
        />
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-pressed={saved}
          aria-label={saved ? `Saved: ${product.name}. Remove from saved` : `Save ${product.name}`}
          className="absolute right-1 top-1 z-10 grid h-12 w-12 place-items-center rounded-full"
        >
          <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-ink shadow-[0_1px_2px_rgba(14,18,56,0.06)]">
            <Icon name={saved ? 'saved-filled' : 'saved'} className={saved ? 'text-cobalt' : ''} />
          </span>
        </button>
      </div>
      <p className="t-eyebrow mt-2 text-muted">{product.category}</p>
      <Heading className="t-h3 text-ink">
        <Link href={`/shop/${product.id}`} className="after:absolute after:inset-0 after:content-['']">
          {product.name}
        </Link>
      </Heading>
      <p className="t-price text-ink">{formatPrice(product.price)}</p>
      {showFitNote && (
        <p className="t-small text-coral-deep">
          {yourSize ? <span className="text-ink">Your size {yourSize} · </span> : null}
          {product.fitShort}
        </p>
      )}
    </article>
  );
}
