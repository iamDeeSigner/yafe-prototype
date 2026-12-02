'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { YafeSignature } from '@/components/brand/YafeSignature';
import { useFloatingHeader } from '@/components/motion/useFloatingHeader';
import CartDrawer from './CartDrawer';
import FitQuiz from './FitQuiz';
import './site-header.css';

const links = [
  { label: 'Shop', href: '/shop' },
  { label: 'Insiders', href: '/insiders' },
  { label: 'Our story', href: '/about' },
];

const menuExtras = [
  { label: 'Size guide', href: '/size-guide' },
  { label: 'Delivery', href: '/shipping' },
  { label: 'Returns', href: '/returns' },
  { label: 'Saved pieces', href: '/wishlist' },
  { label: 'Your account', href: '/account' },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { cartCount, isQuizOpen, openQuiz, closeQuiz, updateFitProfile } = useApp();

  const headerRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const linkRefs = useRef<(HTMLElement | null)[]>([]);
  const ctaRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const menuCloseRef = useRef<HTMLButtonElement>(null);

  useFloatingHeader({ header: headerRef, bg: bgRef, nav: navRef, logo: logoRef, links: linkRefs, cta: ctaRef });

  // Phone menu: focus in, Escape out, focus back to the button, no page scroll.
  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    menuCloseRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    const btn = menuBtnRef.current;
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
      btn?.focus();
    };
  }, [menuOpen]);

  const handleQuizComplete = (profile: { baseSize: string; bottomSize: string; fitPreference: string; problemAreas: string[]; styleContext: string }) => {
    updateFitProfile({
      baseSize: profile.baseSize,
      bottomSize: profile.bottomSize,
      fitPreference: profile.fitPreference as 'fitted' | 'regular' | 'relaxed',
      problemAreas: profile.problemAreas,
      styleContext: profile.styleContext,
    });
    router.push('/shop');
  };

  const isCurrent = (href: string) => (pathname === href || pathname.startsWith(href + '/') ? 'page' : undefined);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-paper"
      >
        Skip to content
      </a>

      <header ref={headerRef} className="fnb_wrap">
        <div ref={bgRef} className="fnb_bg" aria-hidden="true" />
        <nav ref={navRef} className="fnb_nav" aria-label="Main">
          <Link ref={logoRef} href="/" className="fnb_logo" aria-label="YAFE home">
            <YafeSignature decorative />
          </Link>

          <ul className="fnb_links">
            {links.map((link, i) => (
              <li key={link.href}>
                <Link
                  ref={(el) => {
                    linkRefs.current[i] = el;
                  }}
                  href={link.href}
                  className="fnb_link"
                  aria-current={isCurrent(link.href)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <button
                ref={(el) => {
                  linkRefs.current[links.length] = el;
                }}
                type="button"
                className="fnb_link"
                onClick={openQuiz}
              >
                Fit quiz
              </button>
            </li>
          </ul>

          <div ref={ctaRef} className="fnb_cta">
            <button
              ref={menuBtnRef}
              type="button"
              className="fnb_pillbtn fnb_menu"
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              onClick={() => setMenuOpen(true)}
            >
              Menu
            </button>
            <button
              type="button"
              className="fnb_pillbtn"
              onClick={() => setCartOpen(true)}
              aria-label={cartCount > 0 ? `Bag, ${cartCount} ${cartCount === 1 ? 'piece' : 'pieces'}` : 'Bag, empty'}
            >
              Bag
              {cartCount > 0 && (
                <span className="fnb_count" aria-hidden="true">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </nav>
      </header>

      {/* Phone menu */}
      <div
        id="site-menu"
        className="site-menu"
        data-open={menuOpen}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        inert={!menuOpen}
      >
        <div className="flex h-[72px] items-center justify-between px-5">
          <Link href="/" onClick={() => setMenuOpen(false)} aria-label="YAFE home" className="text-ink">
            <YafeSignature decorative className="h-[34px] w-auto" />
          </Link>
          <button
            ref={menuCloseRef}
            type="button"
            onClick={() => setMenuOpen(false)}
            className="inline-flex h-10 items-center rounded-full px-4 text-[15px] text-ink ring-1 ring-ink/15"
          >
            Close
          </button>
        </div>
        <nav aria-label="Menu" className="flex flex-1 flex-col justify-between overflow-y-auto px-5 pb-10 pt-6">
          <ul className="flex flex-col gap-2">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={isCurrent(link.href)}
                  className="block py-1 font-serif text-[44px] leading-[1.1] text-ink"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  openQuiz();
                }}
                className="block py-1 text-left font-serif text-[44px] italic leading-[1.1] text-cobalt"
              >
                Find my size
              </button>
            </li>
          </ul>
          <ul className="mt-10 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-line pt-6">
            {menuExtras.map((link) => (
              <li key={link.href}>
                <Link href={link.href} onClick={() => setMenuOpen(false)} className="text-[15px] text-muted">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
      <FitQuiz isOpen={isQuizOpen} onClose={closeQuiz} onComplete={handleQuizComplete} />
    </>
  );
}
