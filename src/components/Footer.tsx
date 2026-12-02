'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { YafeSignature } from '@/components/brand/YafeSignature';
import SignUpField from '@/components/ui/SignUpField';
import { contactCta, footerNav, whatsappHref } from '@/data/site';

// Figma component "Footer" (Device=Phone/Desktop), on ink: logo lockup
// (Lagos · Est. 2026), the drop-alerts sign-up, three link columns from the
// site map, and the sign-off line.
//
// Checkout is a focused page (Figma: no footer). Pages that already carry
// their own sign-up skip the footer's, so a page never asks twice.
const NO_FOOTER = ['/checkout'];
const OWN_SIGNUP = ['/waitlist', '/drops', '/account', '/insiders/welcome'];

export default function Footer() {
  const pathname = usePathname();
  if (NO_FOOTER.some((p) => pathname.startsWith(p))) return null;
  const showSignUp = !OWN_SIGNUP.some((p) => pathname.startsWith(p));

  return (
    <footer id="footer" className="bg-ink text-paper">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-10 px-[var(--gutter-header)] py-12 lg:gap-16 lg:py-16">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex flex-col items-start gap-2.5">
            <Link href="/" aria-label="YAFE home" className="inline-flex min-h-11 items-center text-paper">
              <YafeSignature decorative className="h-[34px] w-auto lg:h-[44px]" />
            </Link>
            <p className="t-eyebrow">Lagos · Est. 2026</p>
          </div>
          {showSignUp && (
            <div className="flex w-full flex-col gap-3 lg:w-[460px]">
              <h2 className="t-h3 text-paper">Drop alerts and news</h2>
              <SignUpField source="footer" label="Email address" layout="label-above" onDark />
            </div>
          )}
        </div>

        <nav aria-label="Footer" className="flex flex-wrap gap-x-10 gap-y-8 lg:gap-x-[120px]">
          {footerNav.map((col) => (
            <div key={col.title} className="flex flex-col gap-1">
              <h2 className="t-eyebrow mb-1">{col.title}</h2>
              <ul className="flex flex-col">
                {col.links.map((link) => (
                  <li key={link.label}>
                    {link.href === 'whatsapp' ? (
                      <a href={whatsappHref('Hi YAFE, I have a question.')} className="t-nav flex min-h-11 items-center text-paper hover:underline hover:underline-offset-4">
                        {contactCta().footer}
                      </a>
                    ) : (
                      <Link href={link.href} className="t-nav flex min-h-11 items-center text-paper hover:underline hover:underline-offset-4">
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <p className="t-small">© 2026 YAFE · Made in Lagos, by women</p>
          <div className="flex flex-wrap gap-x-6">
            <Link href="/preview#privacy" className="t-small link-quiet inline-flex min-h-11 items-center text-paper/80 hover:text-paper">
              Privacy
            </Link>
            <Link href="/preview" className="t-small link-quiet inline-flex min-h-11 items-center text-paper/80 hover:text-paper">
              About this preview site
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
