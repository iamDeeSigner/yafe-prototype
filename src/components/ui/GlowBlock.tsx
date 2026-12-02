import Image from 'next/image';

// Figma component "Glow block" (Size=Large 560×480 / Small 342×300): one of
// the brand illustrations floating in grainy cobalt and coral glows (the
// Prediko reference). The glows are the Figma exports (blurred circles with
// the noise effect), in public/brand/glow.

type Props = {
  /** An illustration from public/brand/illustrations. */
  src: string;
  /** Empty when the illustration is decoration next to text that says it all. */
  alt?: string;
  size?: 'large' | 'small';
  className?: string;
  preload?: boolean;
};

export default function GlowBlock({ src, alt = '', size = 'large', className = '', preload = false }: Props) {
  const large = size === 'large';
  // Positions are the Figma percentages of the block, so it scales with its box.
  return (
    <div className={`relative w-full ${large ? 'aspect-[560/480] max-w-[560px]' : 'aspect-[342/300] max-w-[342px]'} ${className}`}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute"
        style={
          large
            ? { left: '12%', top: '2%', width: '75%', aspectRatio: '1' }
            : { left: '12%', top: '2%', width: '70.2%', aspectRatio: '1' }
        }
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/brand/glow/cobalt-${large ? 'large' : 'small'}.svg`}
          alt=""
          className="absolute max-w-none"
          style={{ inset: large ? '-28.57%' : '-25%', width: large ? '157.14%' : '150%', height: large ? '157.14%' : '150%' }}
        />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute"
        style={
          large
            ? { left: '42%', top: '38%', width: '53.57%', aspectRatio: '1' }
            : { left: '42%', top: '38%', width: '49.7%', aspectRatio: '1' }
        }
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/brand/glow/coral-${large ? 'large' : 'small'}.svg`}
          alt=""
          className="absolute max-w-none"
          style={{ inset: large ? '-40%' : '-35.29%', width: large ? '180%' : '170.58%', height: large ? '180%' : '170.58%' }}
        />
      </div>
      <div
        className="absolute"
        style={large ? { left: '13.125%', top: '6.98%', width: '73.75%', aspectRatio: '1' } : { left: '12.28%', top: '7%', width: '75.44%', aspectRatio: '1' }}
      >
        <Image src={src} alt={alt} fill sizes={large ? '(min-width: 1024px) 420px, 80vw' : '260px'} preload={preload} className="object-contain" />
      </div>
    </div>
  );
}
