import type { CSSProperties } from 'react';

// Figma Icon/* (Lucide, 24 px, 1.5 px stroke). The exported SVGs in
// public/icons are used as masks, so an icon always takes the colour of the
// text around it (ink on paper, paper on the ink footer or docked header).
export type IconName =
  | 'bag'
  | 'search'
  | 'account'
  | 'saved'
  | 'saved-filled'
  | 'menu'
  | 'arrow-right'
  | 'chat'
  | 'play'
  | 'pause'
  | 'minus'
  | 'plus'
  | 'alert'
  | 'stop'
  | 'close';

type Props = {
  name: IconName;
  className?: string;
  /** Pixel size; the Figma icons are 24. */
  size?: number;
};

export default function Icon({ name, className = '', size = 24 }: Props) {
  return (
    <span
      aria-hidden="true"
      className={`icon ${className}`}
      style={{ '--icon': `url(/icons/${name}.svg)`, width: size, height: size } as CSSProperties}
    />
  );
}
