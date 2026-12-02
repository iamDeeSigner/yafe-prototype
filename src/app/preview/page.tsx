import type { Metadata } from 'next';
import Link from 'next/link';
import { standIns } from '@/data/standins';
import { peoplePhotos } from '@/data/people';
import { approvedPhotos } from '@/data/images';
import PreviewData from './PreviewData';

// "About this preview site": what works for real, what is standing in for a
// service that isn't connected yet, what replaces it, and the photo credits.
// For the YAFE team and anyone they share the link with.

export const metadata: Metadata = {
  title: 'About this preview',
  description: 'What on the YAFE preview site is working, what is standing in for a service that is not connected yet, and the photo credits.',
  robots: { index: false, follow: false },
};

export default function PreviewPage() {
  // One credit line per photo file, whatever slots it fills.
  const credits = new Map<string, { credit: string; source?: string }>();
  for (const p of Object.values(peoplePhotos)) if (p.origin !== 'yafe') credits.set(p.src, { credit: p.credit, source: p.source });
  for (const p of Object.values(approvedPhotos)) if (!credits.has(p.src)) credits.set(p.src, { credit: p.credit });

  return (
    <div className="container-site py-12 lg:py-24">
      <header className="max-w-[720px]">
        <p className="t-eyebrow text-coral-deep">About this preview</p>
        <h1 className="t-h1 mt-3">What works, and what&apos;s standing in</h1>
        <p className="t-body-lg mt-4 text-muted">
          This is a working preview of the YAFE site. The pieces, prices and fit notes are YAFE&apos;s own. The people, stories,
          events, podcast guests and the demo account&apos;s order are fictional, written to show how the site will feel. You can
          shop, check out, sign in and book events, but a few parts need a service that isn&apos;t connected yet. Those parts
          work in a simple way for now, and each one carries a{' '}
          <span className="whitespace-nowrap rounded-full border border-line bg-white px-2 text-[11px] font-medium uppercase tracking-[0.12em] text-ink">
            Preview
          </span>{' '}
          label that links here.
        </p>
      </header>

      <section aria-labelledby="standins-title" className="mt-12 lg:mt-16">
        <h2 id="standins-title" className="t-h2">
          Stand-ins
        </h2>
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {standIns.map((s) => (
            <li key={s.id} id={s.id} className="scroll-mt-28 rounded-lg border border-line bg-white p-6">
              <h3 className="t-h3">{s.title}</h3>
              <dl className="mt-4 grid gap-3">
                <div>
                  <dt className="t-eyebrow text-muted">Now</dt>
                  <dd className="t-body mt-1">{s.now}</dd>
                </div>
                <div>
                  <dt className="t-eyebrow text-muted">Later</dt>
                  <dd className="t-body mt-1">{s.later}</dd>
                </div>
              </dl>
              <p className="t-small mt-4 flex flex-wrap gap-x-4">
                {s.where.map((w) => (
                  <Link key={w.href + w.label} href={w.href} className="inline-flex min-h-11 items-center text-cobalt underline underline-offset-4">
                    {w.label}
                  </Link>
                ))}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <PreviewData />

      <section id="privacy" aria-labelledby="privacy-title" className="mt-12 scroll-mt-28 lg:mt-16">
        <h2 id="privacy-title" className="t-h2">
          Privacy on this preview
        </h2>
        <div className="measure mt-3 flex flex-col gap-3">
          <p className="t-body text-ink">
            The preview keeps what you enter in your own browser only: the email you sign in or sign up with, test orders
            (name, phone and delivery address), event places, fit ratings, your bag and saved pieces, and your fit quiz
            answers (height, weight and age range if you gave them, body shape, where you need room, and how jackets sit).
          </p>
          <p className="t-body text-ink">
            None of it is sent to YAFE or anyone else, and it stays until you clear it above or clear your browser. The
            comments tool on this preview (Quality) is separate and only saves the comments you choose to leave.
          </p>
          <p className="t-body text-ink">The live site will have a full privacy policy before anything is collected.</p>
        </div>
      </section>

      <section aria-labelledby="credits-title" className="mt-12 lg:mt-16">
        <h2 id="credits-title" className="t-h2">
          Photo credits
        </h2>
        <p className="t-body mt-3 max-w-[720px] text-muted">
          Product photos are YAFE&apos;s own generated set. Photos of people are stand-ins until YAFE&apos;s own shoot. The
          people in them are models, not YAFE customers, staff or the people named beside them.
        </p>
        <ul className="mt-6 grid gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
          {[...credits.entries()].map(([src, c]) => (
            <li key={src} className="t-small">
              {c.source ? (
                <a href={c.source} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4">
                  {c.credit}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                <span className="inline-flex min-h-11 items-center">{c.credit}</span>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
