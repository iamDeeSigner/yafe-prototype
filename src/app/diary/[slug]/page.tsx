import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ProductCard from '@/components/ProductCard';
import PersonPhoto from '@/components/diary/PersonPhoto';
import ShareButton from '@/components/diary/ShareButton';
import DiarySignUp from '@/components/diary/DiarySignUp';
import PreviewNote from '@/components/ui/PreviewNote';
import { getProductById, type Product } from '@/data/products';
import { essayMeta, essays, getEssay, nextEssay, readMinutes } from '@/data/diary';

// Figma "Diary · Essay · Desktop" 61:2821 and "· Phone" 61:2718. The essays
// and their writers are fictional (src/data/diary.ts), written in full.
// Mobbin pass: read time (from the word count) and Share under the title; a
// "Next essay" card at the end; one closing band (the Diary by email, with
// Insiders as the second option) instead of two.

export const dynamicParams = false;

export function generateStaticParams() {
  return essays.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const essay = getEssay(slug);
  return essay ? { title: `${essay.title} · The Diary` } : {};
}

export default async function EssayPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const essay = getEssay(slug);
  if (!essay) notFound();

  const pieces = essay.pieces.map((id) => getProductById(id)).filter((p): p is Product => Boolean(p));
  const next = nextEssay(essay.slug);
  const minutes = readMinutes(essay);

  return (
    <>
      <article>
        {/* Article header */}
        <header className="container-site">
          {/* Text column at the reading measure (29em of body-lg); the photo stays wide. */}
          <div className="t-body-lg measure mx-auto flex w-full flex-col gap-4 pb-6 pt-10 lg:pb-8 lg:pt-20">
            <p className="t-eyebrow text-coral-deep">The YAFE Diary · {essay.month}</p>
            <h1 className="t-h1 text-ink">{essay.title}</h1>
            <p className="t-body-lg text-muted">{essay.standfirst}</p>
            <p className="t-small text-ink">{essay.byline}</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {minutes && <p className="t-small text-muted">{minutes} min read</p>}
              <ShareButton title={`${essay.title} · The YAFE Diary`} />
            </div>
          </div>
        </header>

        {/* Hero photo */}
        <div className="container-site">
          <PersonPhoto
            slot={essay.photo}
            sizes="(min-width: 1440px) 1248px, 100vw"
            className="h-[300px] w-full lg:h-[560px]"
            preload
          />
        </div>

        {/* The essay */}
        <div className="container-site">
          <div className="t-body-lg measure mx-auto flex w-full flex-col gap-6 py-12">
            {essay.body.map((block, i) =>
              block.type === 'quote' ? (
                <blockquote key={i} className="border-l-[3px] border-coral-deep py-2 pl-6">
                  <p className="t-quote text-ink">{block.text}</p>
                </blockquote>
              ) : block.type === 'h' ? (
                <h2 key={i} className="t-h3 mt-4 text-ink">
                  {block.text}
                </h2>
              ) : (
                <p key={i} className="t-body-lg text-ink">
                  {block.text}
                </p>
              ),
            )}
          </div>
        </div>
      </article>

      {/* What she wore */}
      {pieces.length > 0 && (
        <section aria-labelledby="wore-title">
          <div className="container-site flex flex-col gap-5 py-10 lg:py-20">
            <h2 id="wore-title" className="t-h3 text-ink">
              {essay.piecesTitle}
            </h2>
            <p className="t-small text-muted">{essay.piecesIntro}</p>
            <ul className="hide-scrollbar -mx-[var(--gutter)] flex snap-x snap-mandatory scroll-px-[var(--gutter)] gap-4 overflow-x-auto px-[var(--gutter)] pb-1">
              {pieces.map((p) => (
                <li key={p.id} className="w-[300px] shrink-0 snap-start">
                  <ProductCard product={p} sizes="300px" showFitNote={false} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* After the essay: Share again, and the next essay as a card */}
      <section aria-label="After the essay">
        <div className="container-site flex flex-col items-start gap-6 py-10 lg:py-20">
          <div className="flex flex-col items-start gap-3">
            <ShareButton title={`${essay.title} · The YAFE Diary`} />
            <PreviewNote>The Diary isn&apos;t on Substack yet, so there&apos;s nowhere to comment for now.</PreviewNote>
          </div>
          {next && (
            <Link
              href={`/diary/${next.slug}`}
              className="group grid w-full max-w-[720px] items-center gap-4 rounded-lg border border-line p-4 transition-colors duration-200 hover:border-ink sm:grid-cols-[200px_1fr] sm:gap-6"
            >
              <PersonPhoto
                slot={next.photo}
                sizes="(min-width: 640px) 200px, 100vw"
                className="h-[160px] w-full sm:h-[140px]"
              />
              <div className="flex min-w-0 flex-col gap-1.5">
                <p className="t-eyebrow text-coral-deep">Next essay</p>
                <h2 className="t-h3 text-ink underline-offset-4 group-hover:underline">“{next.title}.”</h2>
                <p className="t-small text-muted">
                  {next.author.name} · {essayMeta(next)}
                </p>
              </div>
            </Link>
          )}
        </div>
      </section>

      {/* One closing band: the Diary by email, with Insiders as the second option */}
      <section aria-labelledby="letter-title" className="bg-blush-soft">
        <div className="container-site flex flex-col items-start gap-4 py-10 lg:py-20">
          <h2 id="letter-title" className="t-h3 text-ink">
            Get the Diary by email
          </h2>
          <p className="t-body text-ink">A new essay every month, in your inbox.</p>
          <DiarySignUp className="w-full max-w-[586px]" />
          <p className="t-small text-ink">
            Want the career-skills letter too?{' '}
            <Link href="/insiders/join" className="link-quiet text-ink">
              Join Insiders, ₦5,000 a month
            </Link>
            : the letter, early access to drops, free masterclasses and a mentorship circle.
          </p>
        </div>
      </section>
    </>
  );
}
