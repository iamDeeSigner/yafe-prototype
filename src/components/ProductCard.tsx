'use client';

import Image from 'next/image';
import Link from 'next/link';
import { formatPrice, type Product } from '@/data/products';
import { getProductView } from '@/data/images';

type Props = {
  product: Product;
  sizes: string;
  /** Shown as a small chip on the photo when the shopper has taken the quiz. */
  yourSize?: string | null;
  saved?: boolean;
  onToggleSaved?: () => void;
  className?: string;
};

// The piece hangs front-on; on hover it turns to three-quarter (a nod to the
// rail: the garment turns when you reach for it). Touch screens keep the front.
export default function ProductCard({ product, sizes, yourSize, saved, onToggleSaved, className = '' }: Props) {
  const colour = product.colors[0];
  return (
    <article className={`group relative flex flex-col ${className}`}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-wall">
        <Image
          src={getProductView(product.id, 'front')}
          alt={`${product.name} in ${colour.toLowerCase()}, front`}
          fill
          sizes={sizes}
          className="object-cover object-[50%_40%] transition-opacity duration-300 ease-out [@media(hover:hover)]:group-hover:opacity-0"
        />
        <Image
          src={getProductView(product.id, 'three-quarter')}
          alt=""
          aria-hidden="true"
          fill
          sizes={sizes}
          className="object-cover object-[50%_40%] opacity-0 transition-opacity duration-300 ease-out [@media(hover:hover)]:group-hover:opacity-100"
        />
        {yourSize && (
          <span className="absolute bottom-3 left-3 rounded-full bg-paper/95 px-3 py-1.5 text-[12px] text-ink">
            Your size: {yourSize}
          </span>
        )}
        {onToggleSaved && (
          <button
            type="button"
            onClick={onToggleSaved}
            aria-pressed={saved}
            aria-label={saved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
            className="absolute right-2 top-2 z-10 grid h-11 w-11 place-items-center rounded-full text-ink"
          >
            <span className="grid h-9 w-9 place-items-center rounded-full bg-paper/90">
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill={saved ? 'var(--cobalt)' : 'none'} stroke={saved ? 'var(--cobalt)' : 'currentColor'} strokeWidth={1.5} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
              </svg>
            </span>
          </button>
        )}
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-3">
        <h3 className="font-serif text-[19px] leading-tight">
          <Link href={`/shop/${product.id}`} className="after:absolute after:inset-0 after:content-['']">
            {product.name}
          </Link>
        </h3>
        <p className="shrink-0 text-[15px] tabular-nums text-muted">{formatPrice(product.price)}</p>
      </div>
      <p className="mt-1 text-[14px] text-muted">{colour}</p>
    </article>
  );
}
