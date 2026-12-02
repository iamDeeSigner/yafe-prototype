import PersonPhoto from '@/components/diary/PersonPhoto';
import type { Episode } from '@/data/diary';

// Figma "Cover" (62:2855): the guest's stand-in photo where the episode has
// one (people.ts voice-1, voice-2), otherwise a typographic cover on cobalt
// tint. No photo stands in for a guest without a slot.

export default function EpisodeCover({ episode, className = '' }: { episode: Episode; className?: string }) {
  if (episode.photo) {
    return (
      <PersonPhoto
        slot={episode.photo}
        sizes="(min-width: 1024px) 400px, 100vw"
        className={`aspect-square w-full ${className}`}
        preload
      />
    );
  }
  return (
    <div
      aria-hidden="true"
      className={`flex aspect-square w-full flex-col justify-between rounded-lg bg-mist p-6 lg:p-8 ${className}`}
    >
      <p className="t-eyebrow text-ink">YAFE Voice</p>
      <p className="font-serif text-[120px] leading-none text-cobalt lg:text-[160px]">{episode.number}</p>
      <p className="t-small text-ink">{episode.title}</p>
    </div>
  );
}
