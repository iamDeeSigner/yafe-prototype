import Image from 'next/image';
import { personPhoto, type PeopleSlot } from '@/data/people';

// A Figma "Photo" frame filled with its stand-in photo of a person
// (src/data/people.ts). No label on the photo: the people on the site are
// fictional, and the /preview page says so. The alt text describes the photo
// and never names anyone; names go in bylines and captions. Rounded 12 px
// frame, cover crop on the face.

type Props = {
  slot: PeopleSlot;
  /** next/image sizes. */
  sizes: string;
  className?: string;
  preload?: boolean;
};

export default function PersonPhoto({ slot, sizes, className = '', preload = false }: Props) {
  const photo = personPhoto(slot);
  return (
    <div className={`relative overflow-hidden rounded-lg bg-wall ${className}`}>
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        sizes={sizes}
        preload={preload}
        className="object-cover"
        style={{ objectPosition: photo.focus }}
      />
    </div>
  );
}
