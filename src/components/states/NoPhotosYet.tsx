import Image from 'next/image';
import Link from 'next/link';
import { whatsappHref } from '@/data/site';

// Figma state "No photos yet" (phone 67:3792): the empty "YAFE on the job"
// wall. The brand rail-and-drape illustration, a heading, one line and one
// action. Not on Home for now (stand-in photos fill that section); kept for
// when the section shows only real customer photos.

type Props = {
  /** Where "Share a photo" goes. Until a photo upload exists, the concierge. */
  href?: string;
  /** Keep the page outline in order. */
  headingLevel?: 'h2' | 'h3';
  className?: string;
};

export default function NoPhotosYet({
  href = whatsappHref('Hi YAFE, I’d like to share a photo of me wearing YAFE to work.'),
  headingLevel = 'h2',
  className = '',
}: Props) {
  const Heading = headingLevel;
  return (
    <div className={`mx-auto flex w-full max-w-[420px] flex-col items-center gap-4 px-8 pb-12 pt-6 text-center ${className}`}>
      <div className="relative aspect-square w-[220px]">
        <Image src="/brand/illustrations/rail-drape.png" alt="" fill sizes="220px" className="object-contain" />
      </div>
      <Heading className="t-h2 text-ink">No photos yet</Heading>
      <p className="t-body text-muted">Wearing YAFE to work? Share a photo and you could appear in ‘YAFE on the job’.</p>
      <Link href={href} className="btn btn-primary w-full">
        Share a photo <span className="btn-arrow" aria-hidden="true">→</span>
      </Link>
    </div>
  );
}
