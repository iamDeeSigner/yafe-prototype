import Image from 'next/image';
import Link from 'next/link';
import Icon from '@/components/ui/Icon';
import DropGrid from '@/components/home/DropGrid';
import PersonFrame from '@/components/home/PersonFrame';
import { products } from '@/data/products';
import PreviewNote from '@/components/ui/PreviewNote';
import { NEXT_DROP, formatDropDate, isWhatsappLive, whatsappHref } from '@/data/site';
import { episodes, listenMinutes, nextEssay, readMinutes, thisMonth } from '@/data/diary';
import { pieceShortName, wornToWork } from '@/data/worn-to-work';

// Home sections from the Figma "Home sections" page (board 33:3), in the
// order of the home screen "1 · Home · The Rail" (desktop 44:944, phone
// 44:610), with the Mobbin layout notes applied (docs/site/MOBBIN-NOTES.md):
// the Drop 01 row moves up under the hero, then a slim next-drop line. Each
// section sits on the page gutters, 48 px top and bottom on phones and 96 px
// on desktop, as in the design.

function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="btn btn-text">
      {children} <span className="btn-arrow" aria-hidden="true">→</span>
    </Link>
  );
}

/* ─── The drop (33:184): a Drop 01 row right under the hero ──────────── */

export function TheDrop() {
  return (
    <section aria-labelledby="drop-title" className="pb-12 pt-4 lg:pb-16 lg:pt-8">
      <div className="container-site mb-6 flex items-end justify-between gap-4 lg:mb-10">
        <div className="flex flex-col gap-2">
          <p className="t-eyebrow text-coral-deep">Drop 01</p>
          <h2 id="drop-title" className="t-h2 text-ink">
            The Core Collection
          </h2>
        </div>
        <Link href="/shop" className="btn btn-text shrink-0" aria-label={`See all ${products.length} pieces`}>
          See all {products.length} <span className="btn-arrow" aria-hidden="true">→</span>
        </Link>
      </div>
      <DropGrid />
    </section>
  );
}

/* ─── Next drop: one slim line (Mobbin notes, Home "should") ─────────── */
// The date is provisional (src/data/site.ts) and says so.

export function NextDropLine() {
  const date = formatDropDate();
  return (
    <section aria-label="Next drop" className="container-site pt-8 lg:pt-12">
      <div className="flex flex-col items-start gap-1 border-y border-line py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-6">
        <p className="t-nav text-ink">
          {NEXT_DROP.name}
          <span aria-hidden="true"> · </span>
          <span className="text-muted">
            {date ? (NEXT_DROP.provisional ? `Provisional date: ${date}` : date) : 'Date coming soon'}
          </span>
        </p>
        <TextLink href="/drops">Get the alert</TextLink>
      </div>
    </section>
  );
}

/* ─── Fit quiz prompt (33:84) ───────────────────────────────────────────── */

export function FitQuizPrompt() {
  return (
    <section aria-labelledby="quiz-title" className="container-site py-12 lg:py-24">
      <div className="flex flex-col items-center gap-6 rounded-xl bg-mist px-6 py-8 lg:flex-row lg:gap-16 lg:p-16">
        <div className="relative aspect-square w-[220px] shrink-0 lg:w-[clamp(240px,25vw,360px)]">
          <Image
            src="/brand/illustrations/mannequin.png"
            alt=""
            fill
            sizes="(min-width: 1024px) 360px, 220px"
            className="object-contain"
          />
        </div>
        <div className="flex w-full flex-col items-start gap-[18px] lg:max-w-[640px]">
          <p className="t-eyebrow text-cobalt">Fit quiz</p>
          <h2 id="quiz-title" className="t-h2 text-ink">
            Find your fit in 8 questions
          </h2>
          <p className="t-body-lg measure text-ink">
            No tape measure. You get your size and a fit note for each piece, like ‘runs small’ or ‘longer torso’.
          </p>
          <Link href="/fit-quiz" className="btn btn-primary w-full lg:w-auto">
            Take the fit quiz <span className="btn-arrow" aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ─── Insiders (33:241) ─────────────────────────────────────────────────── */

const PERKS = [
  { title: 'A career-skills letter, every month', note: '“How to negotiate your first promotion.”' },
  { title: '48 hours’ early access to every drop', note: 'Before anyone else.' },
  { title: 'Quarterly masterclasses, free', note: 'With senior Nigerian women in finance, tech, media and policy.' },
  { title: 'Mentorship circles on WhatsApp', note: 'One mentor, eight women, by sector.' },
];

export function InsidersPrompt() {
  return (
    <section aria-labelledby="insiders-title" className="container-site py-12 lg:py-24">
      <div className="grid gap-7 rounded-xl bg-blush-soft px-6 py-8 lg:grid-cols-2 lg:gap-24 lg:p-16">
        <div className="flex flex-col items-start gap-[18px]">
          <p className="t-eyebrow text-cobalt">YAFE Insiders</p>
          <h2 id="insiders-title" className="t-h2 max-w-[520px] text-ink">
            The wardrobe that grows with your career.
          </h2>
          <p className="t-h3 text-cobalt">₦5,000 a month</p>
          <div className="flex w-full flex-col items-start gap-3 lg:w-auto lg:flex-row lg:items-center">
            <Link href="/insiders/join" className="btn btn-primary w-full lg:w-auto">
              Join Insiders <span className="btn-arrow" aria-hidden="true">→</span>
            </Link>
            <TextLink href="/insiders">How it works</TextLink>
          </div>
        </div>
        <ul className="flex flex-col gap-3.5 lg:gap-5">
          {PERKS.map((perk) => (
            <li key={perk.title} className="flex flex-col gap-1">
              <p className="t-body-lg text-ink">
                <span aria-hidden="true">—&nbsp; </span>
                {perk.title}
              </p>
              <p className="t-small text-muted">{perk.note}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ─── The Diary (34:163) ────────────────────────────────────────────────── */
// This month's essay from src/data/diary.ts (fictional writer, written in
// full), with its byline and read time, and the latest YAFE Voice episode.
// The Voice card promises no set length: it shows the latest episode's own
// listening time (listenMinutes, as on the Diary).

export function DiaryPrompt() {
  const essay = thisMonth;
  const minutes = readMinutes(essay);
  const next = nextEssay(essay.slug);
  const episode = episodes[0];
  return (
    <section aria-labelledby="diary-title" className="container-site py-12 lg:py-24">
      <div className="mb-6 flex flex-col gap-2 lg:mb-10">
        <p className="t-eyebrow text-coral-deep">The YAFE Diary</p>
        <h2 id="diary-title" className="t-h2 text-ink">
          Real women on their careers
        </h2>
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-8">
        <article className="relative flex flex-col gap-4 rounded-lg border border-line bg-white p-6 xl:flex-row xl:gap-10">
          <PersonFrame
            slot={essay.photo}
            sizes="(min-width: 1280px) 340px, (min-width: 1024px) 50vw, 90vw"
            className="aspect-[294/360] w-full shrink-0 xl:aspect-auto xl:h-[420px] xl:w-[340px]"
          />
          <div className="flex flex-col items-start gap-3.5">
            <p className="t-eyebrow text-muted">{minutes ? `This month · ${minutes} min read` : 'This month'}</p>
            <h3 className="t-quote max-w-[360px] text-ink">“{essay.title}”</h3>
            {essay.byline && <p className="t-small max-w-[360px] text-ink">{essay.byline}</p>}
            {next && <p className="t-small max-w-[360px] text-muted">Next: “{next.title}”</p>}
            <Link
              href={`/diary/${essay.slug}`}
              className="btn btn-text after:absolute after:inset-0 after:rounded-lg after:content-['']"
            >
              Read the essay <span className="btn-arrow" aria-hidden="true">→</span>
            </Link>
          </div>
        </article>
        <article className="relative flex flex-col justify-between gap-4 rounded-lg bg-ink px-6 py-8 text-paper lg:min-h-full">
          <div className="flex flex-col gap-2.5">
            <p className="t-eyebrow">YAFE Voice</p>
            <h3 className="t-h3 max-w-[316px]">Conversations with senior Nigerian women</h3>
          </div>
          <Link
            href={episode ? `/diary/voice/${episode.slug}` : '/diary'}
            className="group flex items-center gap-3 after:absolute after:inset-0 after:rounded-lg after:content-['']"
          >
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white text-ink transition-transform duration-150 ease-[var(--ease-out)] group-active:scale-[0.97]">
              <Icon name="play" />
            </span>
            <span className="t-nav">
              Listen to the latest episode
              {episode && <span className="text-paper/80"> · {listenMinutes(episode)} min</span>}
            </span>
          </Link>
        </article>
      </div>
    </section>
  );
}

/* ─── YAFE on the job (34:238) ──────────────────────────────────────────── */
// Fictional women (src/data/worn-to-work.ts): name, job, city and the Drop 01
// piece she wore, under a stand-in photo from the people slots. No label;
// /preview discloses the fictional people. Photos are shared on the WhatsApp
// line, so "Share yours" shows only once it's live; until then a Preview
// note says when sharing opens (a link to the Help page would promise more
// than it does).

export const SHARE_PHOTO_HREF = whatsappHref('Hi YAFE, I’d like to share a photo of me wearing YAFE to work.');

export function OnTheJob() {
  const shareLive = isWhatsappLive();
  return (
    <section aria-labelledby="job-title" className="py-12 lg:py-24">
      <div className="container-site mb-6 flex items-end justify-between gap-4 lg:mb-10">
        <div className="flex flex-col gap-2">
          <p className="t-eyebrow text-coral-deep">YAFE on the job</p>
          <h2 id="job-title" className="t-h2 text-ink">
            Worn to work, by you
          </h2>
        </div>
        {shareLive && (
          <div className="hidden lg:block">
            <TextLink href={SHARE_PHOTO_HREF}>Share yours</TextLink>
          </div>
        )}
      </div>
      {/* Phones: a strip that scrolls sideways, focusable so the keyboard
          can scroll it too. Desktop: four across. */}
      <ul
        tabIndex={0}
        aria-label="Women wearing YAFE to work"
        className="hide-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-[var(--gutter)] [scroll-padding-inline:var(--gutter)] lg:mx-auto lg:grid lg:max-w-[1440px] lg:grid-cols-4 lg:gap-6 lg:overflow-visible"
      >
        {wornToWork.map((woman) => {
          const piece = pieceShortName(woman.pieceId);
          return (
            <li key={woman.slot} className="w-[160px] shrink-0 snap-start lg:w-auto">
              <figure className="flex flex-col gap-2">
                <PersonFrame
                  slot={woman.slot}
                  sizes="(min-width: 1024px) 300px, 160px"
                  className="aspect-[150/200] w-full lg:aspect-[294/380]"
                />
                <figcaption className="flex flex-col">
                  <span className="t-nav text-ink">{woman.name}</span>
                  <span className="t-small text-muted">
                    {woman.role}, {woman.city}
                  </span>
                  {piece && (
                    <span className="t-small text-muted">
                      in{' '}
                      <Link href={`/shop/${woman.pieceId}`} className="link-quiet text-ink">
                        {piece}
                      </Link>
                    </span>
                  )}
                </figcaption>
              </figure>
            </li>
          );
        })}
      </ul>
      {shareLive ? (
        <div className="container-site mt-4 lg:hidden">
          <TextLink href={SHARE_PHOTO_HREF}>Share yours</TextLink>
        </div>
      ) : (
        <div className="container-site mt-4 lg:mt-6">
          <PreviewNote>Photo sharing opens with our WhatsApp line.</PreviewNote>
        </div>
      )}
    </section>
  );
}

/* ─── Founder (34:190) ──────────────────────────────────────────────────── */
// Tolani is real: her own words only. The photo is the people slot
// "founder", with no label. On phones the photo is cropped short so the
// quote follows it on the same screen. The Our story page passes its own
// eyebrow, so "Our story" isn't said twice there.

export function Founder({ showStoryLink = true, eyebrow = 'Our story' }: { showStoryLink?: boolean; eyebrow?: string }) {
  return (
    <section aria-labelledby="founder-title" className="container-site py-12 lg:py-24">
      <div className="flex flex-col items-center gap-6 lg:flex-row lg:gap-20">
        <PersonFrame
          slot="founder"
          sizes="(min-width: 1024px) 480px, 90vw"
          className="aspect-[342/260] w-full shrink-0 lg:aspect-[480/580] lg:w-[clamp(360px,33.33vw,480px)]"
        />
        <div className="flex w-full flex-col items-start gap-5 lg:max-w-[560px]">
          <p className="t-eyebrow text-coral-deep">{eyebrow}</p>
          <h2 id="founder-title" className="t-quote text-ink">
            “Built by women who knew what was missing.”
          </h2>
          <p className="t-body-lg measure text-muted">
            Hey, I’m Tolani. YAFE started with a gap: workwear that falls apart after two wears, or costs a week’s salary.
          </p>
          {showStoryLink && <TextLink href="/our-story">Read our story</TextLink>}
        </div>
      </div>
    </section>
  );
}
