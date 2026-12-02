'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Category, Product } from '@/data/products';
import ProductCard from '@/components/ProductCard';
import NoResults from '@/components/states/NoResults';
import Icon from '@/components/ui/Icon';
import { useApp } from '@/context/AppContext';
import Sheet from './Sheet';
import {
  SIZE_SCALE,
  SORTS,
  TYPE_ORDER,
  categoryFromSlug,
  filterProducts,
  quizSizeFor,
  shopHref,
  sizesFromParam,
  sortFromParam,
  suggestions,
  type ShopState,
  type SortKey,
} from './shop-data';

// Figma "2 · Shop" (desktop 36:279, phone 36:106), with the Mobbin layout
// changes (docs/site/MOBBIN-NOTES.md, "Shop, with search"):
// - type chips on one line that scroll sideways on phones;
// - a thin bar under them, "8 pieces · Sort · Filter", pinned under the
//   header while you scroll; Sort and Filter open a bottom sheet (phone) or a
//   menu (desktop);
// - Filter starts with Size, plus "In my size" when the fit quiz is done;
//   applied filters show as chips you can remove, with Clear all;
// - the fit-quiz banner sits after the first row of pieces, or becomes a
//   slim line once her size is known.
// Everything lives in the URL (?q= ?category= ?size= ?mysize= ?sort=), so a
// filtered shop can be shared and Back works.

type View = Required<Pick<ShopState, 'q' | 'category' | 'sort' | 'sizes' | 'mine'>> & {
  q: string;
  category: Category | null;
  sort: SortKey;
};

const DEFAULT_VIEW: View = { q: '', category: null, sort: 'newest', sizes: [], mine: false };

/** Reads the URL. Wrapped in <Suspense> by the page. */
export function ShopFromUrl() {
  const sp = useSearchParams();
  return (
    <ShopView
      q={(sp.get('q') ?? '').trim()}
      category={categoryFromSlug(sp.get('category'))}
      sort={sortFromParam(sp.get('sort'))}
      sizes={sizesFromParam(sp.get('size'))}
      mine={sp.get('mysize') === '1'}
    />
  );
}

export function ShopFallback() {
  return <ShopView {...DEFAULT_VIEW} />;
}

function ShopView(view: View) {
  const { q, category, sort, sizes, mine } = view;
  const { fitProfile } = useApp();

  const topSize = quizSizeFor(fitProfile, 'Blazers');
  const bottomSize = quizSizeFor(fitProfile, 'Trousers');
  const hasFit = Boolean(topSize || bottomSize);
  const mySizeFor = (p: Product) => quizSizeFor(fitProfile, p.category);
  const mineOn = mine && hasFit;

  const go = useCallback(
    (next: Partial<View>) => {
      window.history.pushState(null, '', shopHref({ ...view, ...next }));
    },
    [view],
  );

  const list = filterProducts({ q, category, sort, sizes, mine: mineOn, mySizeFor });
  const filterCount = sizes.length + (mineOn ? 1 : 0);
  const countFor = (next: Partial<View>) =>
    filterProducts({ q, category, sort, sizes, mine: mineOn, mySizeFor, ...next }).length;

  // "M" when one size fits every kind of piece, else "M for blazers and
  // blouses, L for trousers and dresses" (the same sizes the cards show).
  const mySizeLabel = (() => {
    const bySize = new Map<string, string[]>();
    for (const c of TYPE_ORDER) {
      const s = quizSizeFor(fitProfile, c);
      if (s) bySize.set(s, [...(bySize.get(s) ?? []), c.toLowerCase()]);
    }
    if (bySize.size <= 1) return [...bySize.keys()][0] ?? '';
    const and = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}` : xs[0]);
    return [...bySize.entries()].map(([s, cs]) => `${s} for ${and(cs)}`).join(', ');
  })();

  // A search with nothing found: the Figma "No results" state, with the
  // search kept editable and pieces to try instead (Mobbin, Empty states).
  if (q && list.length === 0 && filterCount === 0) {
    return (
      <div className="container-site flex flex-col gap-5 pb-16 pt-12 lg:gap-8 lg:pt-16">
        <Title />
        <NoResults
          query={q}
          searchAction="/shop"
          types={TYPE_ORDER.map((c) => ({ label: c, href: shopHref({ category: c }) }))}
          clearHref={shopHref({ category, sort })}
        />
        <section aria-labelledby="might-like" className="flex flex-col gap-5 lg:gap-8">
          <h2 id="might-like" className="t-h2 text-ink">
            Pieces you might like
          </h2>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-7 md:gap-x-6 lg:grid-cols-4 lg:gap-y-12">
            {suggestions().map((p) => {
              const s = mySizeFor(p);
              return (
                <li key={p.id}>
                  <ProductCard
                    product={p}
                    sizes="(min-width: 1440px) 294px, (min-width: 1024px) 22vw, 46vw"
                    yourSize={s && p.sizes.includes(s) ? s : null}
                  />
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    );
  }

  const fitBanner = !hasFit ? (
    <div className="flex flex-col items-start gap-3 rounded-lg bg-mist px-6 py-4 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
      <p className="t-body max-w-[760px] text-ink">
        Know your size before you buy. Take the 8-question fit quiz and we&rsquo;ll show it on every piece.
      </p>
      <Link href="/fit-quiz?return=/shop" className="btn btn-text shrink-0">
        Find my fit <span className="btn-arrow">→</span>
      </Link>
    </div>
  ) : null;

  return (
    <div className="container-site flex flex-col gap-5 pb-12 pt-12 lg:gap-8 lg:pb-16 lg:pt-16">
      <Title />

      <TypeChips category={category} onPick={(c) => go({ category: c })} />
      <ShopBar
          view={view}
          count={list.length}
          filterCount={filterCount}
          hasFit={hasFit}
          mySizeLabel={mySizeLabel}
          mineOn={mineOn}
          go={go}
        countFor={countFor}
      />

      {hasFit && (
        <p className="t-small -mt-1 text-muted lg:-mt-4">
          Showing your size ({mySizeLabel}) on the pieces cut in it ·{' '}
          <Link href="/fit-quiz?return=/shop" className="link-quiet -my-3 inline-block py-3 text-ink">
            Edit
          </Link>
        </p>
      )}

      {list.length === 0 ? (
        <NoResults
          title="No pieces match these filters"
          hint="Remove a filter, or clear them all."
          clearHref={shopHref({ q, category, sort })}
          clearLabel="Clear all filters"
          showIllustration={false}
        />
      ) : (
        <ul className="stagger-children grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-3 md:gap-x-6 md:gap-y-12 lg:grid-cols-4">
          {list.map((product, i) => {
            const size = mySizeFor(product);
            return (
              <li key={product.id} style={{ order: i * 2 }}>
                <ProductCard
                  product={product}
                  sizes="(min-width: 1440px) 294px, (min-width: 1024px) 22vw, (min-width: 768px) 30vw, 46vw"
                  yourSize={size && product.sizes.includes(size) ? size : null}
                  preload={i < 2}
                  headingLevel="h2"
                />
              </li>
            );
          })}
          {/* After the first row: 4 cards on phones (2 rows of 2) and desktop, 3 on tablets. */}
          {fitBanner && <li className="order-7 col-span-full md:order-5 lg:order-7">{fitBanner}</li>}
        </ul>
      )}
    </div>
  );
}

function Title() {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="t-eyebrow text-coral-deep">The Core collection · Drop 01</p>
      <h1 className="t-h1 text-ink">Shop</h1>
    </div>
  );
}

/** Type chips: one line that scrolls sideways on phones, with a fade while there's more. */
function TypeChips({ category, onPick }: { category: Category | null; onPick: (c: Category | null) => void }) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);

  useEffect(() => {
    const el = rowRef.current;
    if (!el) return;
    const check = () => setMore(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    check();
    el.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      el.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, []);

  return (
    <div className="relative -mx-(--gutter) -my-1 lg:mx-0">
      <div
        ref={rowRef}
        role="group"
        aria-label="Filter by type"
        className="hide-scrollbar flex gap-2 overflow-x-auto px-(--gutter) py-1 lg:flex-wrap lg:overflow-visible lg:px-0"
      >
        {[null, ...TYPE_ORDER].map((c) => (
          <button
            key={c ?? 'all'}
            type="button"
            className="chip min-h-11 shrink-0"
            aria-pressed={category === c}
            onClick={() => onPick(c)}
          >
            {c ?? 'All'}
          </button>
        ))}
      </div>
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute right-0 top-1 h-11 w-16 bg-linear-to-l from-paper to-transparent transition-opacity duration-200 lg:hidden ${
          more ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}

type BarProps = {
  view: View;
  count: number;
  filterCount: number;
  hasFit: boolean;
  mySizeLabel: string;
  mineOn: boolean;
  go: (next: Partial<View>) => void;
  countFor: (next: Partial<View>) => number;
};

/** "8 pieces · Sort · Filter", pinned under the floating header, with the applied filters under it. */
function ShopBar({ view, count, filterCount, hasFit, mySizeLabel, mineOn, go, countFor }: BarProps) {
  const { q, sort, sizes } = view;
  const [open, setOpen] = useState<'sort' | 'filter' | null>(null);
  const sortBtn = useRef<HTMLButtonElement>(null);
  const filterBtn = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(null), []);
  const sortLabel = SORTS.find((s) => s.key === sort)?.label ?? 'Newest';

  const toggleSize = (s: string) =>
    go({ sizes: sizes.includes(s) ? sizes.filter((x) => x !== s) : SIZE_SCALE.filter((x) => x === s || sizes.includes(x)) });

  const applied: { label: string; remove: Partial<View> }[] = [
    ...(q ? [{ label: `“${q}”`, remove: { q: '' } }] : []),
    ...sizes.map((s) => ({ label: `Size ${s}`, remove: { sizes: sizes.filter((x) => x !== s) } })),
    ...(mineOn ? [{ label: `In my size (${mySizeLabel})`, remove: { mine: false } }] : []),
  ];

  return (
    <div className="sticky top-19 z-20 -mx-(--gutter) border-y border-line bg-paper/95 px-(--gutter) backdrop-blur-md lg:mx-0 lg:px-0">
      <div className="flex min-h-12 items-center justify-between gap-4">
        <p className="t-small text-muted" aria-live="polite">
          {count} {count === 1 ? 'piece' : 'pieces'}
        </p>
        <div className="flex items-center gap-1">
          <div className="relative">
            <button
              ref={sortBtn}
              type="button"
              aria-haspopup="dialog"
              aria-expanded={open === 'sort'}
              onClick={() => setOpen(open === 'sort' ? null : 'sort')}
              className="t-nav flex min-h-11 items-center gap-1.5 px-2 text-ink"
            >
              <span>
                Sort<span className="hidden text-muted lg:inline">: {sortLabel}</span>
              </span>
              <Chevron />
            </button>
            <Sheet open={open === 'sort'} onClose={close} title="Sort" triggerRef={sortBtn}>
              <fieldset className="flex flex-col gap-2">
                <legend className="sr-only">Sort the pieces</legend>
                {SORTS.map((s, i) => (
                  <label key={s.key} className="radio-card items-center py-3">
                    <input
                      type="radio"
                      name="sort"
                      value={s.key}
                      checked={sort === s.key}
                      data-autofocus={sort === s.key || (i === 0 && !SORTS.some((x) => x.key === sort)) ? '' : undefined}
                      onChange={() => {
                        go({ sort: s.key });
                        close();
                      }}
                    />
                    <span className="radio-dot mt-0" aria-hidden="true" />
                    <span className="t-body text-ink">{s.label}</span>
                  </label>
                ))}
              </fieldset>
            </Sheet>
          </div>
          <span aria-hidden="true" className="text-muted">
            ·
          </span>
          <div className="relative">
            <button
              ref={filterBtn}
              type="button"
              aria-haspopup="dialog"
              aria-expanded={open === 'filter'}
              onClick={() => setOpen(open === 'filter' ? null : 'filter')}
              className="t-nav flex min-h-11 items-center gap-1.5 px-2 text-ink"
            >
              Filter{filterCount ? ` (${filterCount})` : ''}
              <Chevron />
            </button>
            <Sheet
              open={open === 'filter'}
              onClose={close}
              title="Filter"
              triggerRef={filterBtn}
              footer={
                <div className="flex items-center justify-between gap-4 pt-2">
                  <button
                    type="button"
                    className="btn btn-text"
                    disabled={filterCount === 0}
                    onClick={() => go({ sizes: [], mine: false })}
                  >
                    Clear all
                  </button>
                  <button type="button" className="btn btn-primary" onClick={close}>
                    Show {count} {count === 1 ? 'piece' : 'pieces'}
                  </button>
                </div>
              }
            >
              {hasFit && (
                <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
                  <div className="flex flex-col gap-0.5">
                    <p id="in-my-size" className="t-nav text-ink">
                      In my size ({mySizeLabel})
                    </p>
                    <p className="t-small text-muted">Only pieces cut in your fit-quiz size.</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={mineOn}
                    aria-labelledby="in-my-size"
                    data-autofocus=""
                    onClick={() => go({ mine: !mineOn })}
                    className="grid min-h-11 shrink-0 place-items-center"
                  >
                    <span
                      aria-hidden="true"
                      className={`relative block h-7 w-12 rounded-full transition-colors duration-200 ${
                        mineOn ? 'bg-cobalt' : 'bg-white ring-1 ring-muted ring-inset'
                      }`}
                    >
                      <span
                        className={`absolute top-1 left-1 size-5 rounded-full transition-transform duration-200 ease-[var(--ease-out)] ${
                          mineOn ? 'translate-x-5 bg-white' : 'translate-x-0 bg-muted'
                        }`}
                      />
                    </span>
                  </button>
                </div>
              )}
              <fieldset className="flex flex-col gap-3">
                <legend className="t-nav mb-3 text-ink">Size</legend>
                <div className="flex flex-wrap gap-2">
                  {SIZE_SCALE.map((s, i) => {
                    const on = sizes.includes(s);
                    const n = on ? count : countFor({ sizes: [...sizes, s] });
                    return (
                      <button
                        key={s}
                        type="button"
                        aria-pressed={on}
                        aria-label={`${s}, ${n} ${n === 1 ? 'piece' : 'pieces'}`}
                        data-autofocus={!hasFit && i === 0 ? '' : undefined}
                        onClick={() => toggleSize(s)}
                        className="chip min-h-11 min-w-11"
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
                <p className="t-small text-muted">Pieces cut in any of the sizes you pick.</p>
              </fieldset>
            </Sheet>
          </div>
        </div>
      </div>

      {applied.length > 0 && (
        <div className="hide-scrollbar -mx-(--gutter) flex items-center gap-2 overflow-x-auto px-(--gutter) pb-3 lg:mx-0 lg:flex-wrap lg:px-0">
          {applied.map((a) => (
            <button
              key={a.label}
              type="button"
              onClick={() => go(a.remove)}
              aria-label={`Remove ${a.label}`}
              className="chip min-h-11 shrink-0 gap-1.5 pr-3"
            >
              {a.label}
              <Icon name="close" size={16} />
            </button>
          ))}
          <button
            type="button"
            onClick={() => go({ q: '', sizes: [], mine: false })}
            className="btn btn-text shrink-0 px-2"
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}

function Chevron() {
  return (
    <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none" className="shrink-0">
      <path d="M2.5 4.5 6 8l3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
