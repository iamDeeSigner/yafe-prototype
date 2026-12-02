import type { Metadata } from 'next';
import Link from 'next/link';
import PersonPhoto from '@/components/diary/PersonPhoto';
import DiarySignUp from '@/components/diary/DiarySignUp';
import PreviewNote from '@/components/ui/PreviewNote';
import SignUpField from '@/components/ui/SignUpField';
import Icon from '@/components/ui/Icon';
import { episodes, essayMeta, listenMinutes, moreEssays, thisMonth } from '@/data/diary';

// Figma "Diary · Home · Desktop" 61:2588 and "· Phone" 61:2469.
// Mobbin pass: a story first, then the sign-up as a contained card; "More
// essays" as compact rows on phones (photo on the right, month and read
// time from the word count); each Voice row's play button shows its length;
// one action on the zine band. The writers and guests are fictional
// (src/data/diary.ts); /preview says so, so nothing here is labelled.

export const metadata: Metadata = {
  title: 'The Diary',
  description:
    'The YAFE Diary: real women on their careers. A new essay every month, plus YAFE Voice, our podcast, and a zine once a year.',
};

export default function DiaryPage() {
  return (
    <>
      {/* Intro */}
      <section className="container-site flex flex-col items-start gap-4 pt-10 lg:pt-20">
        <p className="t-eyebrow text-coral-deep">The YAFE Diary</p>
        <h1 className="t-h1 text-ink">Real women on their careers</h1>
        <p className="t-body-lg text-muted">
          A new essay every month. Plus YAFE Voice, our podcast, and a zine once a year.
        </p>
      </section>

      {/* This month */}
      <section aria-labelledby="this-month-title">
        <div className="container-site grid items-center gap-5 py-10 lg:grid-cols-[560px_1fr] lg:gap-16 lg:py-16">
          <PersonPhoto
            slot={thisMonth.photo}
            sizes="(min-width: 1024px) 560px, 100vw"
            className="h-[420px] w-full lg:h-[640px]"
          />
          <div className="flex flex-col items-start gap-4">
            <p className="t-eyebrow text-coral-deep">This month · {essayMeta(thisMonth)}</p>
            <h2 id="this-month-title" className="t-quote text-ink">
              “{thisMonth.title}.”
            </h2>
            <p className="t-small text-muted">{thisMonth.byline}</p>
            <p className="t-body text-muted">{thisMonth.standfirst}</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <Link href={`/diary/${thisMonth.slug}`} className="btn btn-primary">
                Read the essay <span className="btn-arrow" aria-hidden="true">→</span>
              </Link>
            </div>
            <PreviewNote>The Diary will also go out on Substack, but it isn&apos;t there yet.</PreviewNote>
          </div>
        </div>
      </section>

      {/* Subscribe, as a contained card after the first story */}
      <section aria-labelledby="subscribe-title" className="container-site">
        <div className="flex flex-col gap-3 rounded-lg border border-line bg-white p-6 lg:flex-row lg:items-end lg:justify-between lg:gap-16 lg:p-10">
          <div className="flex flex-col gap-2">
            <h2 id="subscribe-title" className="t-h3 text-ink">
              Get the Diary by email
            </h2>
            <p className="t-small text-muted">A new essay every month, in your inbox.</p>
          </div>
          <DiarySignUp className="w-full lg:max-w-[586px]" />
        </div>
      </section>

      {/* More essays: compact rows on phones, three columns on desktop */}
      <section aria-labelledby="more-essays-title">
        <div className="container-site flex flex-col gap-6 py-10 lg:py-20">
          <h2 id="more-essays-title" className="t-h2 text-ink">
            More essays
          </h2>
          <ul className="flex flex-col divide-y divide-line border-y border-line lg:grid lg:grid-cols-3 lg:gap-6 lg:divide-y-0 lg:border-0">
            {moreEssays.map((essay) => (
              <li key={essay.slug}>
                <Link
                  href={`/diary/${essay.slug}`}
                  className="group flex flex-row-reverse items-center gap-4 py-4 lg:flex-col lg:items-stretch lg:gap-2.5 lg:py-0"
                >
                  <PersonPhoto
                    slot={essay.photo}
                    sizes="(min-width: 1024px) 400px, 96px"
                    className="size-24 shrink-0 lg:h-[260px] lg:w-full"
                  />
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5 lg:gap-2">
                    <p className="t-eyebrow text-coral-deep">{essayMeta(essay)}</p>
                    <h3 className="t-body-lg text-ink underline-offset-4 group-hover:underline">“{essay.title}.”</h3>
                    <p className="t-small text-muted">
                      {essay.author.name}, {essay.author.city}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* YAFE Voice, on ink */}
      <section aria-labelledby="voice-title" className="bg-ink text-paper">
        <div className="container-site flex flex-col items-start gap-5 py-10 lg:py-20">
          <p className="t-eyebrow">YAFE Voice</p>
          <h2 id="voice-title" className="t-h2">
            Conversations with senior Nigerian women
          </h2>
          <ul className="grid w-full gap-4 lg:grid-cols-3">
            {episodes.map((ep) => (
              <li key={ep.slug}>
                <Link
                  href={`/diary/voice/${ep.slug}`}
                  className="group flex items-center gap-4 rounded-lg border border-paper p-4 transition-colors duration-200 hover:bg-paper/5"
                >
                  <span className="flex h-11 shrink-0 items-center gap-1 rounded-full bg-white pl-2.5 pr-3.5 text-ink">
                    <Icon name="play" size={20} />
                    <span className="t-small whitespace-nowrap">{listenMinutes(ep)} min</span>
                  </span>
                  <div className="flex min-w-0 flex-col gap-1">
                    <p className="t-small">
                      Episode {ep.number} · {ep.guest.name}
                    </p>
                    <h3 className="t-body-lg">{ep.title}</h3>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          <PreviewNote onDark>
            Episodes aren&apos;t recorded yet. Each page has the conversation in writing, and Play reads it aloud.
          </PreviewNote>
        </div>
      </section>

      {/* The zine */}
      <section aria-labelledby="zine-title" className="bg-mist">
        <div className="container-site flex flex-col gap-2 py-10 lg:py-20">
          <h2 id="zine-title" className="t-h3 text-ink">
            The YAFE zine
          </h2>
          <p className="t-small text-ink">Once a year: the best of the Diary, in print.</p>
          <SignUpField
            source="zine"
            label="Email for the zine alert"
            buttonLabel="Get the alert"
            doneMessage="You're on the list. We'll tell you when the zine is out."
            className="mt-2 w-full max-w-[480px]"
            onTint
          />
        </div>
      </section>
    </>
  );
}
