import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import InviteButton from '@/components/insiders/InviteButton';
import PinnedJoinBar from '@/components/insiders/PinnedJoinBar';
import {
  BILLING_TERMS,
  eventWhen,
  INSIDERS_PRICE_LABEL,
  nextMasterclass,
  perks,
  questions,
  referral,
  sectors,
} from '@/data/insiders';

// Figma "Insiders · Desktop" 58:2112 and "Insiders · Phone" 58:1999.
// Mobbin pass: billing terms under the price and Join, the four benefits as a
// scannable grid with a brand illustration each, the billing question first,
// and a pinned Join bar on phones.

export const metadata: Metadata = {
  title: 'Insiders',
  description:
    'YAFE Insiders, ₦5,000 a month: a career-skills letter every month, 48 hours’ early access to every drop, free quarterly masterclasses and a mentorship circle on WhatsApp.',
};

export default function InsidersPage() {
  return (
    <>
      {/* Hero, on coral tint */}
      <section className="bg-blush-soft">
        <div className="container-site flex flex-col items-start gap-5 py-10 lg:py-20">
          <p className="t-eyebrow text-cobalt">YAFE Insiders</p>
          <h1 className="t-h1 max-w-[760px] text-ink">The wardrobe that grows with your career.</h1>
          <p className="t-price text-ink">{INSIDERS_PRICE_LABEL}</p>
          {/* Billing terms sit right under Join: below it on phones, under the
              Join and How it works row on wider screens. */}
          <div className="flex w-full flex-col items-start gap-x-6 gap-y-2 sm:flex-row sm:flex-wrap sm:items-center">
            <Link id="hero-join" href="/insiders/join" className="btn btn-primary order-1 w-full sm:w-auto">
              Join Insiders <span className="btn-arrow" aria-hidden="true">→</span>
            </Link>
            <p className="t-small order-2 text-ink sm:order-3 sm:basis-full">{BILLING_TERMS}</p>
            <a href="#what-you-get" className="btn btn-text order-3 mt-2 sm:order-2 sm:mt-0">
              How it works
            </a>
          </div>
        </div>
      </section>

      {/* What you get */}
      <section id="what-you-get" aria-labelledby="what-you-get-title" className="scroll-mt-24">
        <div className="container-site flex flex-col gap-6 py-10 lg:py-20">
          <h2 id="what-you-get-title" className="t-h2 text-ink">
            What you get
          </h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-8">
            {perks.map((perk) => (
              <li key={perk.title} className="flex flex-col items-start gap-2">
                <Image
                  src={`/brand/illustrations/${perk.art}.png`}
                  alt=""
                  width={1200}
                  height={1200}
                  sizes="(min-width: 1024px) 96px, 72px"
                  className="size-[72px] lg:size-24"
                />
                <p className="t-body-lg text-ink">{perk.title}</p>
                <p className="t-small text-muted">{perk.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Next masterclass and the circles */}
      <section aria-labelledby="masterclass-circles-title">
        <h2 id="masterclass-circles-title" className="sr-only">
          Masterclasses and mentorship circles
        </h2>
        <div className="container-site grid items-start gap-6 py-10 lg:grid-cols-2 lg:py-20">
          <article className="flex flex-col items-start gap-2.5 rounded-lg bg-mist p-6">
            <p className="t-eyebrow text-cobalt">Next masterclass</p>
            <h3 className="t-h3 text-ink">{nextMasterclass.title}</h3>
            <p className="t-small text-ink">
              {nextMasterclass.detail}
              <br />
              {[eventWhen(nextMasterclass), nextMasterclass.area].filter(Boolean).join(' · ')}
            </p>
            <Link href="/insiders/events" className="btn btn-text">
              Masterclasses and events <span className="btn-arrow" aria-hidden="true">→</span>
            </Link>
          </article>
          <article className="flex flex-col gap-2.5 rounded-lg border border-muted p-6">
            <h3 className="t-h3 text-ink">Mentorship circles</h3>
            <p className="t-small text-muted">
              One mentor, eight women, by sector, on WhatsApp. Pick yours when you join.
            </p>
            <ul className="flex flex-wrap gap-2" aria-label="Join a circle">
              {sectors.map((s) => (
                <li key={s}>
                  <Link href={`/insiders/join?circle=${s.toLowerCase()}`} className="chip" aria-label={`Join the ${s} circle`}>
                    {s}
                  </Link>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      {/* Refer a friend */}
      <section id="invite" aria-labelledby="refer-title" className="scroll-mt-24 bg-mist">
        <div className="container-site flex flex-col items-start gap-3 py-10 lg:py-20">
          <h2 id="refer-title" className="t-h3 text-ink">
            {referral.title}
          </h2>
          <p className="t-body text-ink">{referral.body}</p>
          <InviteButton />
        </div>
      </section>

      {/* Questions */}
      <section id="questions" aria-labelledby="questions-title" className="scroll-mt-24">
        <div className="container-site flex flex-col items-start gap-4 py-10 lg:py-20">
          <h2 id="questions-title" className="t-h3 text-ink">
            Questions
          </h2>
          <div className="w-full">
            {questions.map((item) => (
              <details key={item.q} className="accordion">
                <summary>{item.q}</summary>
                <p className="accordion-body max-w-[720px]">{item.a}</p>
              </details>
            ))}
          </div>
          <p className="t-small text-muted">From year 2: member pricing on Atelier, made-to-measure.</p>
          <Link id="final-join" href="/insiders/join" className="btn btn-primary w-full sm:w-auto">
            Join Insiders · {INSIDERS_PRICE_LABEL} <span className="btn-arrow" aria-hidden="true">→</span>
          </Link>
          <p className="t-small text-muted">{BILLING_TERMS}</p>
        </div>
      </section>

      <PinnedJoinBar startId="hero-join" endId="final-join" />
    </>
  );
}
