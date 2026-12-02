import Image from 'next/image';
import Link from 'next/link';
import SignUpField from '@/components/ui/SignUpField';

// Figma "State · Your size is gone · Phone" (67:3706): the empty hanger, a
// plain line about the size, "Notify me" and "See similar pieces".
// Voice (BRAND-CORE, Sold out): honest, no pressure.
//
// Two reasons, so the words stay true:
// - 'sold-out': the size was made and has gone (needs stock data; the Figma copy).
// - 'not-made': the piece isn't cut in her size this drop. The shop has no
//   stock counts yet, so this is the one the product page can honestly show.
//
// Layout 'page' is the Figma full-screen state; 'inline' is the same content
// as a card that sits under the size chips on the product page.

type Props = {
  productId: string;
  productName: string;
  /** Her size (from the fit quiz). */
  size: string;
  /** The sizes the piece is cut in, for the 'not-made' line ("S to XL"). */
  sizesMade?: string[];
  /** Where "See similar pieces" goes (the piece's type in the shop). */
  similarHref: string;
  reason?: 'sold-out' | 'not-made';
  layout?: 'page' | 'inline';
  headingLevel?: 'h1' | 'h2' | 'h3';
  className?: string;
};

function sizeRange(sizes: string[]): string {
  if (sizes.length === 0) return '';
  if (sizes.length === 1) return sizes[0];
  return `${sizes[0]} to ${sizes[sizes.length - 1]}`;
}

export default function SizeGone({
  productId,
  productName,
  size,
  sizesMade = [],
  similarHref,
  reason = 'sold-out',
  layout = 'page',
  headingLevel = 'h2',
  className = '',
}: Props) {
  const Heading = headingLevel;
  const soldOut = reason === 'sold-out';

  const title = soldOut ? 'Your size is gone' : `No ${size} in this piece`;
  const body = soldOut
    ? `${productName} in ${size} has sold out. We'll tell you if it comes back.`
    : `The ${productName} is cut in ${sizeRange(sizesMade)} this drop, so there's no ${size}, your size from the fit quiz. Want a message if ${size} is added?`;
  const done = soldOut
    ? `You're on the list for the ${productName} in ${size}.`
    : `You're on the list for ${size} in the ${productName}.`;

  const signUp = (
    <SignUpField
      source={`restock-${productId}-${size}`}
      label={soldOut ? `Your email, for a message when ${size} is back` : `Your email, for a message if ${size} is added`}
      buttonLabel="Notify me"
      doneMessage={done}
    />
  );

  if (layout === 'inline') {
    return (
      <section
        aria-labelledby={`size-gone-${productId}`}
        className={`flex flex-col gap-3 rounded-lg border border-line bg-white p-4 ${className}`}
      >
        <div className="flex items-start gap-3">
          <div className="relative size-16 shrink-0">
            <Image src="/brand/illustrations/hanger.png" alt="" fill sizes="64px" className="object-contain" />
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <Heading id={`size-gone-${productId}`} className="t-nav text-ink">
              {title}
            </Heading>
            <p className="t-small text-muted">{body}</p>
          </div>
        </div>
        {signUp}
        <Link href={similarHref} className="btn btn-text self-start">
          See similar pieces
        </Link>
      </section>
    );
  }

  return (
    <section
      aria-labelledby={`size-gone-${productId}`}
      className={`mx-auto flex w-full max-w-105 flex-col items-center gap-4 px-2 pb-12 pt-6 text-center ${className}`}
    >
      <div className="relative size-[220px] shrink-0">
        <Image src="/brand/illustrations/hanger.png" alt="" fill sizes="220px" className="object-contain" />
      </div>
      <Heading id={`size-gone-${productId}`} className="t-h2 text-ink">
        {title}
      </Heading>
      <p className="t-body text-muted">{body}</p>
      <div className="w-full text-left">{signUp}</div>
      <Link href={similarHref} className="btn btn-text">
        See similar pieces
      </Link>
    </section>
  );
}
