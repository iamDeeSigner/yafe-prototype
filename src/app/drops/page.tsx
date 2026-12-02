import type { Metadata } from 'next';
import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import GlowBlock from '@/components/ui/GlowBlock';
import { products, getProductById, type Product } from '@/data/products';
import { currentDrop, howDropsWork, dropShelves } from '@/data/drops';
import DropHeroActions from './DropHeroActions';

// Figma row "5 · Drops" (57:1962 desktop, 57:1835 phone): the current drop,
// the countdown to the next one (provisional date, labelled) with Add to
// calendar and the drop alert in place (DropHeroActions), four pieces from
// the drop, how drops work, and the past drops and planned Studio drops.
// Mobbin pass: the alert opens in the hero, so the Figma blush alert band is
// gone; early access has its own step.

export const metadata: Metadata = {
  title: 'Drops',
  description: 'Four drops a year, cut for the week you’re about to have. Insiders shop 48 hours early.',
};

export default function DropsPage() {
  const shown = currentDrop.shown.map((id) => getProductById(id)).filter((p): p is Product => Boolean(p));

  return (
    <>
      {/* Hero */}
      <section className="container-site flex flex-col gap-5 py-10 lg:flex-row lg:items-center lg:gap-24 lg:py-20">
        <div className="flex flex-1 flex-col items-start gap-5">
          <p className="t-eyebrow text-coral-deep">{currentDrop.eyebrow}</p>
          <h1 className="t-display text-ink">{currentDrop.name}</h1>
          <p className="t-body-lg measure text-muted">{currentDrop.intro}</p>
          <DropHeroActions />
        </div>
        <GlowBlock src="/brand/illustrations/blazer.png" size="large" className="hidden shrink-0 lg:block lg:w-[560px]" />
      </section>

      {/* In this drop */}
      <section aria-labelledby="in-this-drop" className="container-site flex flex-col gap-6 py-10 lg:py-20">
        <div className="flex items-end justify-between gap-6">
          <div className="flex flex-col gap-1">
            <h2 id="in-this-drop" className="t-h2 text-ink">
              In this drop
            </h2>
            <p className="t-small text-muted">
              {products.length} pieces in the shop · {shown.length} shown
            </p>
          </div>
          <Link href="/shop" className="btn btn-text hidden lg:inline-flex">
            See all {products.length} in the shop <span className="btn-arrow" aria-hidden="true">→</span>
          </Link>
        </div>
        <ul className="hide-scrollbar -mx-[var(--gutter)] flex snap-x snap-mandatory scroll-px-[var(--gutter)] gap-4 overflow-x-auto px-[var(--gutter)] pb-2 lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0 lg:pb-0">
          {shown.map((p) => (
            <li key={p.id} className="w-[300px] shrink-0 snap-start lg:w-auto">
              <ProductCard product={p} sizes="(min-width: 1024px) 23vw, 300px" showFitNote={false} />
            </li>
          ))}
        </ul>
        <Link href="/shop" className="btn btn-soft btn-block lg:hidden">
          See all {products.length} in the shop <span className="btn-arrow" aria-hidden="true">→</span>
        </Link>
      </section>

      {/* How drops work */}
      <section id="how-drops-work" aria-labelledby="how-drops-work-title" className="container-site flex scroll-mt-[67px] flex-col gap-6 py-10 lg:scroll-mt-[93px] lg:py-20">
        <h2 id="how-drops-work-title" className="t-h3 text-ink">
          How drops work
        </h2>
        <ol className="flex flex-col gap-6 lg:flex-row">
          {howDropsWork.map((s) => (
            <li key={s.n} className="flex flex-1 flex-col gap-2">
              <p className="t-eyebrow text-coral-deep" aria-hidden="true">
                {s.n}
              </p>
              <h3 className="t-body-lg text-ink">{s.title}</h3>
              <p className="t-small text-muted">{s.text}</p>
              {s.link && (
                <Link href={s.link.href} className="btn btn-text self-start">
                  {s.link.label} <span className="btn-arrow" aria-hidden="true">→</span>
                </Link>
              )}
            </li>
          ))}
        </ol>
      </section>

      {/* Past drops and planned Studio drops. Small text on the mist card is
          ink: muted falls under 4.5:1 there. */}
      <section aria-label="Past and Studio drops" className="container-site flex flex-col gap-6 py-10 lg:flex-row lg:py-20">
        {dropShelves.map((shelf) => {
          const onMist = shelf.tone === 'mist';
          return (
            <div key={shelf.id} className={`flex flex-1 flex-col gap-2 rounded-lg p-6 ${onMist ? 'bg-mist' : 'bg-blush-soft'}`}>
              <h2 className="t-h3 text-ink">{shelf.title}</h2>
              <p className={`t-small ${onMist ? 'text-ink' : 'text-muted'}`}>{shelf.text}</p>
            </div>
          );
        })}
      </section>
    </>
  );
}
