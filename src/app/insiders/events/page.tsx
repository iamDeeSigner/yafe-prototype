import type { Metadata } from 'next';
import Link from 'next/link';
import EventsList from '@/components/insiders/EventsList';
import { INSIDERS_PRICE_LABEL } from '@/data/insiders';

// Figma "Masterclasses and events · Desktop" 58:2328 and "· Phone" 58:2236.

export const metadata: Metadata = {
  title: 'Masterclasses and events',
  description: 'Quarterly masterclasses, free for YAFE Insiders, plus pop-ups and the Lagos launch event.',
};

export default function InsidersEventsPage() {
  return (
    <>
      <EventsList
        intro={
          <>
            <p className="t-eyebrow text-coral-deep">Insiders</p>
            <h1 className="t-h1 text-ink">Masterclasses and events</h1>
            <p className="t-body-lg text-muted">
              Quarterly masterclasses, free for Insiders, plus pop-ups and the Lagos launch event.
            </p>
          </>
        }
      />

      <section aria-labelledby="free-title" className="bg-blush-soft">
        <div className="container-site flex flex-col items-start gap-3 py-10 lg:py-20">
          <h2 id="free-title" className="t-h3 text-ink">
            Free for Insiders
          </h2>
          <p className="t-body text-ink">Masterclasses are free with Insiders, {INSIDERS_PRICE_LABEL}.</p>
          <Link href="/insiders/join" className="btn btn-primary">
            Join Insiders <span className="btn-arrow" aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </>
  );
}
