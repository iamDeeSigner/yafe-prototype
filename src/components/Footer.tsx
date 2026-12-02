import Link from 'next/link';
import { YafeSignature } from '@/components/brand/YafeSignature';

const footerColumns = [
  {
    title: 'Shop',
    links: [
      { label: 'Shop all', href: '/shop' },
      { label: 'Drop 01', href: '/collection/power-moves' },
      { label: 'Saved pieces', href: '/wishlist' },
    ],
  },
  {
    title: 'YAFE',
    links: [
      { label: 'Our story', href: '/about' },
      { label: 'Insiders', href: '/insiders' },
      { label: 'Your account', href: '/account' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Size guide', href: '/size-guide' },
      { label: 'Delivery', href: '/shipping' },
      { label: 'Returns', href: '/returns' },
      { label: 'Track an order', href: '/order-tracking' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-ink text-paper">
      {/* The Yafe repeat, mist on ink, as a quiet band along the top. */}
      <div
        aria-hidden="true"
        className="h-24 opacity-[0.18]"
        style={{ backgroundImage: 'url(/brand/pattern-mist-on-ink.svg)', backgroundSize: '200px 200px' }}
      />
      <div className="mx-auto max-w-340 px-5 pb-10 pt-14 sm:px-10">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          {/* Lockup A: signature + place */}
          <div>
            <Link href="/" aria-label="YAFE home" className="inline-block text-paper">
              <YafeSignature decorative className="h-14 w-auto" />
            </Link>
            <p className="eyebrow mt-3 text-paper/70 tracking-[0.24em]">Lagos · Est. 2026</p>
            <p className="mt-8 max-w-[22ch] font-serif text-[28px] leading-[1.15]">
              Built by women, for the women <em className="text-mist">going places.</em>
            </p>
          </div>

          {footerColumns.map((col) => (
            <div key={col.title}>
              <h2 className="eyebrow text-paper/60">{col.title}</h2>
              <ul className="mt-5 flex flex-col gap-3">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-[15px] text-paper/85 transition-colors hover:text-paper">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-paper/15 pt-6 text-[13px] text-paper/60 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {new Date().getFullYear()} YAFE. Fair prices, every day.</p>
          <p>Prices in naira. The price you see is the price.</p>
        </div>
      </div>
    </footer>
  );
}
