'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import InsiderCard from '@/components/insiders/InsiderCard';
import InviteButton from '@/components/insiders/InviteButton';
import WelcomeSteps from '@/components/insiders/WelcomeSteps';
import PreviewNote from '@/components/ui/PreviewNote';
import { STORE_KEYS, readList } from '@/lib/local-store';
import { INSIDERS_PRICE_LABEL, referral, type InsiderSignUp } from '@/data/insiders';

// Figma "Insiders · Welcome" (59:2501 / 59:2422). It reads the join saved in
// this browser once and hands it to the card and the steps. With no join
// (a direct visit), the same hero says "You haven't joined yet" with a way
// to join, instead of welcoming someone who isn't a member.
// Contrast on mist and blush-soft: body and small text in ink, eyebrows in
// cobalt. The Preview note sits on white, because its muted text fails on
// the tints.

export default function WelcomeView() {
  // undefined while reading storage; null when she hasn't joined here.
  const [member, setMember] = useState<InsiderSignUp | null | undefined>(undefined);

  useEffect(() => {
    const mine = readList<InsiderSignUp>(STORE_KEYS.signups).filter((s) => s.source === 'insiders');
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading browser storage after mount
    setMember(mine[mine.length - 1] ?? null);
  }, []);

  const ready = member !== undefined;
  const joined = Boolean(member);

  return (
    <>
      <section className="bg-mist">
        <div
          aria-busy={!ready}
          className={`container-site grid items-center gap-8 py-10 transition-opacity duration-200 lg:grid-cols-[1fr_400px] lg:gap-16 lg:py-20 ${
            ready ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div className="flex flex-col items-start gap-3">
            <p className="t-eyebrow text-cobalt">{joined ? 'Welcome to Insiders' : 'YAFE Insiders'}</p>
            <h1 className="t-h1 text-ink">{joined || !ready ? 'You’re in.' : 'You haven’t joined yet.'}</h1>
            {joined ? (
              <>
                <p className="t-body-lg text-ink">Here&apos;s what happens next.</p>
                <div className="mt-2 rounded-md bg-white px-3 py-2">
                  <PreviewNote>
                    No payment was taken and no email has been sent. Your details are saved in this browser only.
                  </PreviewNote>
                </div>
              </>
            ) : (
              <>
                <p className="t-body-lg text-ink">
                  Join Insiders for your card, your mentorship circle, free masterclasses and 48 hours&apos; early
                  access to every drop. {INSIDERS_PRICE_LABEL}.
                </p>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  <Link href="/insiders/join" className="btn btn-primary">
                    Join Insiders <span className="btn-arrow" aria-hidden="true">→</span>
                  </Link>
                  <Link href="/insiders" className="btn btn-text">
                    What Insiders get
                  </Link>
                </div>
              </>
            )}
          </div>
          <InsiderCard member={member ?? null} className="max-w-[400px]" />
        </div>
      </section>

      {joined && (
        <>
          <section aria-label="What happens next">
            <div className="container-site py-10 lg:py-20">
              <WelcomeSteps member={member ?? null} />
            </div>
          </section>

          <section aria-labelledby="refer-title" className="bg-blush-soft">
            <div className="container-site flex flex-col items-start gap-3 py-10 lg:py-20">
              <h2 id="refer-title" className="t-h3 text-ink">
                {referral.title}
              </h2>
              <p className="t-body text-ink">{referral.body}</p>
              <InviteButton />
            </div>
          </section>
        </>
      )}
    </>
  );
}
