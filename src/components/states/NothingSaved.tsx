import Link from 'next/link';
import StateScreen from './StateScreen';

// Figma "State · Nothing saved · Phone" (67:3686): the scarf on a hanger,
// "Nothing saved yet", how saving works, and the way to the shop.

type Props = {
  size?: 'page' | 'inline';
  titleAs?: 'h1' | 'h2';
  className?: string;
};

export default function NothingSaved({ size = 'page', titleAs = 'h1', className = '' }: Props) {
  return (
    <StateScreen
      illustration="scarf-hanger.png"
      title="Nothing saved yet"
      titleAs={titleAs}
      body={<p>Tap the heart on any piece to keep it here, with your size.</p>}
      size={size}
      className={className}
    >
      <Link href="/shop" className={`btn btn-primary w-full ${size === 'page' ? 'lg:w-auto' : ''}`}>
        Shop Drop 01 <span className="btn-arrow" aria-hidden="true">→</span>
      </Link>
    </StateScreen>
  );
}
