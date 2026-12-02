import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import EpisodeCover from '@/components/diary/EpisodeCover';
import EpisodeText from '@/components/diary/EpisodeText';
import ShareButton from '@/components/diary/ShareButton';
import VoicePlayer from '@/components/diary/VoicePlayer';
import PreviewNote from '@/components/ui/PreviewNote';
import Icon from '@/components/ui/Icon';
import { episodeScript, episodes, getEpisode, listenMinutes, speakerName } from '@/data/diary';

// Figma "Diary · YAFE Voice episode · Desktop" 62:2832 and "· Phone" 62:2738.
// Mobbin pass: the player pins to the bottom once it scrolls away (in
// VoicePlayer), and "Notes | Conversation" sits right under it, so Figma's
// "In this episode" topics move up into the Notes tab. The guests are
// fictional (src/data/diary.ts); /preview says so.

export const dynamicParams = false;

export function generateStaticParams() {
  return episodes.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const ep = getEpisode(slug);
  return ep ? { title: `${ep.title} · YAFE Voice` } : {};
}

export default async function EpisodePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ep = getEpisode(slug);
  if (!ep) notFound();

  const conversation = ep.conversation.map((line) => ({
    speaker: speakerName(ep, line),
    text: line.text,
    host: line.speaker === 'host',
  }));
  const others = episodes.filter((e) => e.slug !== ep.slug);

  return (
    <>
      {/* Episode */}
      <section className="container-site grid items-start gap-6 py-10 lg:grid-cols-[400px_1fr] lg:gap-16 lg:py-20">
        <div className="lg:sticky lg:top-28">
          <EpisodeCover episode={ep} className="max-w-[400px]" />
        </div>
        <div className="flex min-w-0 flex-col items-start gap-4">
          <p className="t-eyebrow text-coral-deep">
            YAFE Voice · Episode {ep.number} · {listenMinutes(ep)} min
          </p>
          <h1 className="t-h1 text-ink">{ep.title}</h1>
          <p className="t-body-lg text-muted">{ep.summary}</p>
          <VoicePlayer text={episodeScript(ep)} title={ep.title} />
          <PreviewNote>
            The recorded episode comes later. For now, Play reads the written conversation aloud in your device&apos;s
            own voice.
          </PreviewNote>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <button type="button" className="btn btn-soft" disabled aria-describedby={`${ep.slug}-app-note`}>
              Listen in your podcast app
            </button>
            <ShareButton title={`${ep.title} · YAFE Voice`} />
          </div>
          <p id={`${ep.slug}-app-note`} className="t-small -mt-2 text-muted">
            In podcast apps once the first episode is recorded.
          </p>
          <div className="mt-4 w-full">
            <EpisodeText notes={ep.notes} topics={ep.topics} conversation={conversation} />
          </div>
        </div>
      </section>

      {/* More episodes */}
      <section aria-labelledby="more-episodes-title" id="more-episodes">
        <div className="container-site flex flex-col gap-4 py-10 lg:py-20">
          <h2 id="more-episodes-title" className="t-h3 text-ink">
            More episodes
          </h2>
          <ul className="grid gap-4 lg:grid-cols-2">
            {others.map((o) => (
              <li key={o.slug}>
                <Link
                  href={`/diary/voice/${o.slug}`}
                  className="flex items-center gap-4 rounded-lg border border-line p-4 transition-colors duration-200 hover:border-ink"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-mist text-ink">
                    <Icon name="play" />
                  </span>
                  <div className="flex min-w-0 flex-col gap-1">
                    <p className="t-small text-muted">
                      Episode {o.number} · {o.guest.name} · {listenMinutes(o)} min
                    </p>
                    <h3 className="t-body-lg text-ink">{o.title}</h3>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Join Insiders */}
      <section aria-labelledby="meet-title" className="bg-blush-soft">
        <div className="container-site flex flex-col items-start gap-3 py-10 lg:py-20">
          <h2 id="meet-title" className="t-h3 text-ink">
            Meet women like her in person
          </h2>
          <p className="t-body text-ink">
            Insiders get free quarterly masterclasses with senior Nigerian women, and a mentorship circle on WhatsApp.
          </p>
          <Link href="/insiders/join" className="btn btn-primary">
            Join Insiders <span className="btn-arrow" aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </>
  );
}
