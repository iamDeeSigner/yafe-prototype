import Image from 'next/image';
import type { ReactNode } from 'react';

// Figma "15 · Empty and error states": one brand illustration, a heading, a
// line of help and a way forward, centred. Two sizes:
// - page: a whole screen (404 desktop 67:3855: 320 px illustration, Heading 1,
//   Body large, actions in a row; phone 67:3611: 220 px, Heading 2, Body,
//   full-width primary with a text link under it).
// - inline: the same state inside a page section (Signed out 67:3772, No
//   alerts yet 67:3812), phone proportions at every width.

type Props = {
  /** File in public/brand/illustrations. */
  illustration: string;
  /** Empty: the illustration is decoration; the heading says it all. */
  illustrationAlt?: string;
  title: ReactNode;
  /** h1 when the state is the page, h2 when it sits inside one. */
  titleAs?: 'h1' | 'h2';
  titleId?: string;
  body?: ReactNode;
  /** Buttons and links, in Figma order (primary first). */
  children?: ReactNode;
  /** More ways on, under the actions (the 404's search and links). */
  footer?: ReactNode;
  size?: 'page' | 'inline';
  className?: string;
  preload?: boolean;
};

export default function StateScreen({
  illustration,
  illustrationAlt = '',
  title,
  titleAs = 'h1',
  titleId,
  body,
  children,
  footer,
  size = 'page',
  className = '',
  preload = false,
}: Props) {
  const Heading = titleAs;
  const page = size === 'page';

  return (
    <div
      className={`mx-auto flex w-full flex-col items-center text-center ${
        page
          ? 'max-w-[390px] justify-center gap-4 px-8 pb-12 pt-6 lg:max-w-[560px] lg:gap-5 lg:px-0 lg:pb-24 lg:pt-16'
          : 'max-w-[420px] gap-4'
      } ${className}`}
    >
      <div className={`relative shrink-0 ${page ? 'size-[220px] lg:size-[320px]' : 'size-[220px]'}`}>
        <Image
          src={`/brand/illustrations/${illustration}`}
          alt={illustrationAlt}
          fill
          sizes={page ? '(min-width: 1024px) 320px, 220px' : '220px'}
          preload={preload}
          className="object-contain"
        />
      </div>
      <Heading
        id={titleId}
        className={page ? 'w-full font-serif text-[30px] leading-[1.15] text-ink lg:text-[56px] lg:leading-[1.1]' : 't-h2 w-full text-ink'}
      >
        {title}
      </Heading>
      {body && <div className={`t-body w-full text-muted ${page ? 'lg:text-[21px] lg:leading-[1.55]' : ''}`}>{body}</div>}
      {children && (
        <div
          className={`flex w-full flex-col items-center gap-4 ${
            page ? 'lg:w-auto lg:flex-row lg:justify-center lg:gap-6' : ''
          }`}
        >
          {children}
        </div>
      )}
      {footer && <div className="flex w-full flex-col items-center gap-4 lg:mt-2 lg:max-w-[420px]">{footer}</div>}
    </div>
  );
}
