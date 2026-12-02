import type { Metadata } from 'next';
import Link from 'next/link';
import { Founder } from '@/components/home/Sections';
import PersonFrame from '@/components/home/PersonFrame';

// Figma "8 · Our story" (desktop 64:2968, phone 64:2867): hero, the founder
// section from Home, what YAFE stands on, the makers, and what's next.

export const metadata: Metadata = {
  title: 'Our story',
  description: 'Built by women, for the women going places: workwear sized for Nigerian bodies, made in Lagos, by women.',
};

const PILLARS = [
  { eyebrow: '01 · Fit', title: 'Sized for you', body: 'An 8-question fit quiz that asks where you need room, and a fit note on every piece.' },
  { eyebrow: '02 · Community', title: 'Insiders', body: 'A career-skills letter, masterclasses with senior women, and mentorship circles.' },
  { eyebrow: '03 · Publication', title: 'The Diary', body: 'Real women on their careers, every month, plus YAFE Voice and an annual zine.' },
];

const LABELS = [
  { when: 'Planned · Year 2', title: 'YAFE Studio', body: 'Co-designed drops, 100 pieces each.' },
  { when: 'Planned · Year 2', title: 'YAFE Atelier', body: 'Made-to-measure, from ₦100,000 to ₦250,000.' },
  { when: 'Planned · Year 3', title: 'YAFE Pre-Loved', body: 'Resale, so good pieces keep working.' },
];

export default function OurStoryPage() {
  return (
    <>
      {/* Hero (64:2990) */}
      <section aria-labelledby="story-title" className="container-site flex flex-col items-start gap-5 py-10 lg:py-20">
        <p className="t-eyebrow text-coral-deep">Our story</p>
        <h1 id="story-title" className="t-display max-w-[1000px] text-ink">
          Built by women, for the women going places.
        </h1>
        <p className="t-body-lg measure text-muted">
          Elevated essentials for the woman going places: workwear sized for Nigerian bodies, made in Lagos, by women.
        </p>
      </section>

      {/* Home / Founder (64:2994), without the link back to this page, and
          with its own eyebrow (the hero already says "Our story"). */}
      <Founder showStoryLink={false} eyebrow="The founder" />

      {/* What YAFE stands on (64:3005) */}
      <section aria-labelledby="pillars-title" className="container-site flex flex-col gap-6 py-10 lg:py-20">
        <h2 id="pillars-title" className="t-h2 text-ink">
          What YAFE stands on
        </h2>
        <ul className="grid gap-6 lg:grid-cols-3">
          {PILLARS.map((p) => (
            <li key={p.title} className="flex flex-col gap-2 rounded-lg border border-line p-6">
              <p className="t-eyebrow text-coral-deep">{p.eyebrow}</p>
              <h3 className="t-h3 text-ink">{p.title}</h3>
              <p className="t-small text-muted">{p.body}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* The makers (64:3020). No photo of the makers yet: the people slot
          "story" holds a stand-in, with no label (the copy says names and
          photos are to come). */}
      <section aria-labelledby="makers-title" className="bg-blush-soft">
        <div className="container-site flex flex-col gap-5 py-10 lg:flex-row lg:items-center lg:gap-16 lg:py-20">
          <PersonFrame
            slot="story"
            sizes="(min-width: 1024px) 560px, 90vw"
            className="aspect-[342/260] w-full shrink-0 lg:aspect-[560/420] lg:w-[clamp(400px,38.9vw,560px)]"
          />
          <div className="flex flex-col gap-3">
            <h2 id="makers-title" className="t-h2 text-ink">
              Made in Lagos, by women
            </h2>
            <p className="t-body-lg measure text-ink">
              Every YAFE piece is cut and sewn in Lagos. Meet the women who make them: names and photos to come.
            </p>
          </div>
        </div>
      </section>

      {/* Labels to come (64:3026). Labelled "Planned" so they don't read
          as things to buy (Mobbin notes). */}
      <section aria-labelledby="next-title" className="container-site flex flex-col gap-6 py-10 lg:py-20">
        <h2 id="next-title" className="t-h2 text-ink">
          What’s next for YAFE
        </h2>
        <ul className="grid gap-6 lg:grid-cols-3">
          {LABELS.map((l) => (
            <li key={l.title} className="flex flex-col gap-2 rounded-lg bg-mist p-6">
              <p className="t-eyebrow text-cobalt">{l.when}</p>
              <h3 className="t-h3 text-ink">{l.title}</h3>
              <p className="t-small text-ink">{l.body}</p>
            </li>
          ))}
        </ul>
        <div className="flex flex-col items-start gap-4 lg:flex-row lg:items-center">
          <Link href="/shop" className="btn btn-primary w-full lg:w-auto">
            Shop Drop 01 <span className="btn-arrow" aria-hidden="true">→</span>
          </Link>
          <Link href="/insiders/join" className="btn btn-text">
            Join Insiders <span className="btn-arrow" aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </>
  );
}
