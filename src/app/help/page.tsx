import type { Metadata } from 'next';
import Link from 'next/link';
import ContactForm from '@/components/help/ContactForm';
import HelpBrowser from '@/components/help/HelpBrowser';
import { getHelpGroups } from '@/data/help';
import { contactCta, isWhatsappLive, whatsappHref } from '@/data/site';

// Figma "14 · Help": desktop 66:3713, phone 66:3610. Other pages link to
// #delivery, #returns, #size-guide, #orders and #contact. The hero, search,
// topics and grouped questions are in HelpBrowser (Mobbin pass).

export const metadata: Metadata = {
  title: 'Help',
  description: 'Delivery, returns and exchanges, sizing and orders. Same-day in Lagos, 24–48 hours across Nigeria.',
};

const anchor = 'scroll-mt-28 lg:scroll-mt-36';

export default function HelpPage() {
  const live = isWhatsappLive();
  // Contact wording from site.ts: the WhatsApp promise only once the line is live.
  const cta = contactCta();

  return (
    <>
      <HelpBrowser
        intro={
          live
            ? "Most answers are here. For anything else, we're on WhatsApp."
            : 'Most answers are here. For anything else, write to us below; our WhatsApp line opens with the launch.'
        }
        whatsapp={{ label: live ? cta.label : 'Write to us', href: live ? whatsappHref('Hi YAFE, I have a question.') : '#contact' }}
        groups={getHelpGroups()}
      />

      {/* Still stuck: the contact section */}
      <section id="contact" aria-labelledby="contact-title" className={`${anchor} bg-blush-soft`}>
        <div className="container-site grid gap-8 py-8 lg:grid-cols-2 lg:gap-16 lg:py-16">
          <div className="flex flex-col items-start gap-2.5">
            <h2 id="contact-title" className="t-h3">
              Still stuck?
            </h2>
            <p className="t-small text-muted">
              {live
                ? `WhatsApp is the fastest way to reach us. ${cta.detail}.`
                : 'WhatsApp will be the fastest way to reach us. Our line opens with the launch; until then, these topics answer most things, or write to us here.'}
            </p>
            {live && (
              <Link href={whatsappHref('Hi YAFE, I have a question.')} className="btn btn-primary mt-1">
                {cta.short} <span className="btn-arrow" aria-hidden="true">→</span>
              </Link>
            )}
            <ul className="mt-2 flex flex-wrap gap-2" aria-label="Help topics">
              <li>
                <a href="#delivery" className="chip min-h-11">
                  Delivery
                </a>
              </li>
              <li>
                <a href="#returns" className="chip min-h-11">
                  Returns and exchanges
                </a>
              </li>
              <li>
                <a href="#size-guide" className="chip min-h-11">
                  Size guide
                </a>
              </li>
              <li>
                <Link href="/account#orders" className="chip min-h-11">
                  Track an order
                </Link>
              </li>
            </ul>
          </div>
          <ContactForm />
        </div>
      </section>
    </>
  );
}
