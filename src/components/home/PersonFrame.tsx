import Image from 'next/image';
import { personPhoto, type PeopleSlot } from '@/data/people';

// A photo of a person from src/data/people.ts in a rounded frame (Figma
// "Live photo", radius lg). No label on the photo: captions and bylines
// carry who she is, and the footer's "About this preview site" covers the
// fictional people site-wide (owner's decision, 2 Dec).

type Props = {
  slot: PeopleSlot;
  /** next/image sizes. */
  sizes: string;
  /** Tailwind classes for the frame: size or aspect ratio. */
  className?: string;
  preload?: boolean;
};

export default function PersonFrame({ slot, sizes, className = '', preload = false }: Props) {
  const photo = personPhoto(slot);
  return (
    <div className={`relative overflow-hidden rounded-lg bg-mist ${className}`}>
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        sizes={sizes}
        preload={preload}
        className="object-cover"
        style={{ objectPosition: photo.focus ?? '50% 30%' }}
      />
    </div>
  );
}
