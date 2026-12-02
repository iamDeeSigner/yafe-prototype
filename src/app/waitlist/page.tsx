import type { Metadata } from 'next';
import Image from 'next/image';
import GlowBlock from '@/components/ui/GlowBlock';
import SignUpField from '@/components/ui/SignUpField';
import { formatPrice, getProductById, products, type Product } from '@/data/products';
import { getProductView } from '@/data/images';

// Figma "0 · Waitlist landing page" (desktop 36:49, phone 36:11): Hero and
// Promises. The design's own top bar and mini footer are left out: the
// site's global header and footer wrap every page. Mobbin notes: the
// sign-up turns into "You're on the list" in place (SignUpField does this,
// with its Preview note), and a "What's coming" strip shows three Drop 01
// pieces, names only, no buy buttons.

export const metadata: Metadata = {
  title: 'Join the waitlist',
  description:
    'YAFE is workwear made in Lagos, by women, and sized for Nigerian bodies. Join the waitlist to shop Drop 01 before anyone else.',
};

// Three pieces, one each of blazer, dress and trousers.
const COMING = ['yafe-005', 'yafe-008', 'yafe-007']
  .map((id) => getProductById(id))
  .filter((p): p is Product => Boolean(p));

// The price range comes from the Drop 01 pieces themselves, so it stays true.
const prices = products.map((p) => p.price);
const PRICE_RANGE = `${formatPrice(Math.min(...prices))} to ${formatPrice(Math.max(...prices))}`;

const PROMISES = [
  { title: 'Sized for you', body: 'An 8-question fit quiz. No tape measure.' },
  { title: 'Made in Lagos, by women', body: 'Small drops, four times a year.' },
  { title: 'Priced for your career', body: `Core pieces from ${PRICE_RANGE}.` },
];

export default function WaitlistPage() {
  return (
    <>
      <section aria-labelledby="waitlist-title" className="container-site flex flex-col items-center gap-7 overflow-x-clip py-12 text-center lg:gap-8 lg:py-16">
        <div className="flex w-full max-w-[342px] justify-center lg:max-w-[560px]">
          <GlowBlock src="/brand/illustrations/blazer.png" alt="" preload />
        </div>
        <p className="t-eyebrow text-coral-deep">Coming soon · Drop 01</p>
        <h1 id="waitlist-title" className="flex flex-col items-center">
          <span className="t-display text-ink">Dress for who</span>{' '}
          <span className="t-display-italic text-cobalt">you’re becoming.</span>
        </h1>
        <p className="t-body-lg max-w-[620px] text-muted">
          YAFE is workwear made in Lagos, by women, and sized for Nigerian bodies. Join the waitlist to shop Drop 01 before anyone else.
        </p>
        <SignUpField
          source="waitlist"
          buttonLabel="Sign up"
          doneMessage="You’re on the list."
          className="w-full max-w-[460px]"
        />
      </section>

      <section aria-label="What YAFE promises" className="bg-white">
        <ul className="container-site flex flex-col gap-5 py-8 lg:flex-row lg:justify-center lg:gap-12 lg:py-12">
          {PROMISES.map((p) => (
            <li key={p.title} className="flex flex-col gap-1.5 lg:w-[320px]">
              <h2 className="t-h3 text-ink">{p.title}</h2>
              <p className="t-body text-muted">{p.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="coming-title" className="py-12 lg:py-16">
        <div className="container-site mb-6 flex flex-col gap-2 lg:mb-10 lg:items-center lg:text-center">
          <p className="t-eyebrow text-coral-deep">Drop 01</p>
          <h2 id="coming-title" className="t-h2 text-ink">
            What’s coming
          </h2>
        </div>
        {/* Phones: a strip that scrolls sideways. Wider: three across. */}
        <ul className="hide-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-[var(--gutter)] [scroll-padding-inline:var(--gutter)] sm:mx-auto sm:grid sm:max-w-[1026px] sm:grid-cols-3 sm:gap-6 sm:overflow-visible">
          {COMING.map((piece) => (
            <li key={piece.id} className="w-[40vw] max-w-[220px] shrink-0 snap-start sm:w-auto sm:max-w-none">
              <figure className="flex flex-col gap-2">
                <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-wall">
                  <Image
                    src={getProductView(piece.id, 'front')}
                    alt={`${piece.name} in ${piece.colors[0].toLowerCase()}, on a hanger`}
                    fill
                    sizes="(min-width: 640px) 300px, 40vw"
                    className="object-cover object-[50%_42%]"
                  />
                </div>
                <figcaption className="flex flex-col gap-1">
                  <span className="t-eyebrow text-muted">{piece.category}</span>
                  <span className="t-h3 text-ink">{piece.name}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
