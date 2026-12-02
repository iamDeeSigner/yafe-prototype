'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import Image from 'next/image';
import { useApp } from '@/context/AppContext';
import { contactCta, whatsappHref } from '@/data/site';

// Figma "State · Payment failed · Phone" (67:3729): the gift box, "Payment
// didn't go through" and a calm line that the bag is safe. Following the
// Mobbin notes (Venmo, Fresha), it sits at the top of checkout rather than
// on a screen of its own: her order and the payment choices stay in view,
// she can switch method in place, and the pinned button says "Try again".
// While payments are in test mode, /checkout?demo=payment-failed shows it.
// "Your bag is saved" only shows when there's something in the bag.

type Props = {
  /** Moves her to the payment choices. */
  onPayAnotherWay: () => void;
  /** A line under the actions (checkout adds its test-mode note). */
  note?: ReactNode;
  className?: string;
};

export default function PaymentFailed({ onPayAnotherWay, note, className = '' }: Props) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const { cartItems } = useApp();
  const bagSaved = cartItems.length > 0;

  // Land on the message, so it is read out first.
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <section
      aria-labelledby="payment-failed-title"
      className={`grid grid-cols-[64px_minmax(0,1fr)] items-center gap-x-4 gap-y-2 rounded-lg bg-blush-soft p-4 sm:grid-cols-[112px_minmax(0,1fr)] sm:items-start sm:gap-x-6 sm:p-6 ${className}`}
    >
      <div className="relative size-16 sm:row-span-4 sm:size-28">
        <Image src="/brand/illustrations/gift-box.png" alt="" fill sizes="(min-width: 640px) 112px, 64px" className="object-contain" />
      </div>
      <h2 id="payment-failed-title" ref={headingRef} tabIndex={-1} className="t-h3 text-ink outline-none">
        Payment didn’t go through
      </h2>
      <p className="t-body col-span-2 text-ink sm:col-span-1 sm:col-start-2">
        {bagSaved ? 'Your bag is saved. ' : ''}Check your details and try again, or pay another way.
      </p>
      <div className="col-span-2 flex flex-wrap gap-x-6 sm:col-span-1 sm:col-start-2">
        <button type="button" onClick={onPayAnotherWay} className="btn btn-text">
          Pay another way
        </button>
        <a href={whatsappHref('Hi YAFE, my payment didn’t go through. Can you help?')} className="btn btn-text">
          {contactCta().short}
        </a>
      </div>
      {note && <div className="col-span-2 sm:col-span-1 sm:col-start-2">{note}</div>}
    </section>
  );
}
