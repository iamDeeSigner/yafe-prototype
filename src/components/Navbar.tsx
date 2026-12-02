'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { YafeSignature } from '@/components/brand/YafeSignature';
import { useFloatingHeader } from '@/components/motion/useFloatingHeader';
import Icon from '@/components/ui/Icon';
import { mainNav, whatsappHref, contactCta } from '@/data/site';
import CartDrawer from './CartDrawer';
import './site-header.css';

// Figma component "Header" (Desktop/Phone, Layout=Standard).
// Desktop: logo · Shop Drops Fit quiz Insiders The Diary · search saved account bag.
// Phone: menu · logo · bag (search, saved and account live in the menu).

const menuExtras = [
  { label: 'Our story', href: '/our-story' },
  { label: 'Saved', href: '/saved' },
  { label: 'Account', href: '/account' },
  { label: 'Help', href: '/help' },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { cartCount, wishlist, isBagOpen, openBag, closeBag } = useApp();

  const headerRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const leadRef = useRef<HTMLButtonElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const linkRefs = useRef<(HTMLElement | null)[]>([]);
  const ctaRef = useRef<HTMLDivElement>(null);
  const menuCloseRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchBtnRef = useRef<HTMLButtonElement>(null);

  // Checkout is a focused page (Figma 39:627 / 39:530): logo and bag only, no
  // shop navigation, plus a plain "Test checkout" label (not "Secure": no
  // payment is taken on the preview).
  const focused = pathname.startsWith('/checkout');
  useFloatingHeader(
    { header: headerRef, bg: bgRef, nav: navRef, lead: leadRef, logo: logoRef, links: linkRefs, cta: ctaRef },
    { layoutKey: focused ? 'focused' : 'standard' },
  );

  // Phone menu: focus in, Escape out, focus back to the button, no page scroll.
  // Everything behind it is made inert, so Tab can't wander onto the hidden page.
  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const behind = [headerRef.current, document.getElementById('main'), document.getElementById('footer'), document.getElementById('chat-button')].filter(
      (el): el is HTMLElement => el !== null,
    );
    behind.forEach((el) => (el.inert = true));
    menuCloseRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    const btn = leadRef.current;
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
      behind.forEach((el) => (el.inert = false));
      btn?.focus();
    };
  }, [menuOpen]);

  // Search: a small sheet under the header; Escape closes it.
  useEffect(() => {
    if (!searchOpen) return;
    searchInputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', onKey);
    const btn = searchBtnRef.current;
    return () => {
      window.removeEventListener('keydown', onKey);
      btn?.focus();
    };
  }, [searchOpen]);

  const onSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get('q')?.toString().trim() ?? '';
    setSearchOpen(false);
    setMenuOpen(false);
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  };

  const isCurrent = (href: string) => (pathname === href || pathname.startsWith(href + '/') ? 'page' : undefined);
  const savedCount = wishlist.size;
  const bagLabel = cartCount > 0 ? `Bag, ${cartCount} ${cartCount === 1 ? 'piece' : 'pieces'}` : 'Bag, empty';

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-md focus:bg-ink focus:px-5 focus:py-3 focus:text-paper"
      >
        Skip to content
      </a>

      <header ref={headerRef} className="fnb_wrap" data-focused={focused || undefined}>
        <div className="fnb_rest" aria-hidden="true" />
        <div ref={bgRef} className="fnb_bg" aria-hidden="true" />
        <nav ref={navRef} className="fnb_nav" aria-label="Main">
          <button
            ref={leadRef}
            type="button"
            className="fnb_lead fnb_tool fnb_menu"
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            aria-label="Menu"
            onClick={() => setMenuOpen(true)}
          >
            <Icon name="menu" />
          </button>

          <Link ref={logoRef} href="/" className="fnb_logo" aria-label="YAFE home">
            <YafeSignature decorative />
          </Link>

          <ul className="fnb_links">
            {mainNav.map((link, i) => (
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
          </ul>

          <div ref={ctaRef} className="fnb_cta">
            {focused && <span className="fnb_focus-label t-eyebrow">Test checkout</span>}
            <button
              ref={searchBtnRef}
              type="button"
              className="fnb_tool fnb_desktop-only"
              aria-label="Search"
              aria-expanded={searchOpen}
              aria-controls="site-search"
              onClick={() => setSearchOpen((o) => !o)}
            >
              <Icon name="search" />
            </button>
            <Link
              href="/saved"
              className="fnb_tool fnb_desktop-only"
              aria-label={savedCount > 0 ? `Saved, ${savedCount} ${savedCount === 1 ? 'piece' : 'pieces'}` : 'Saved'}
              aria-current={isCurrent('/saved')}
            >
              <Icon name="saved" />
            </Link>
            <Link href="/account" className="fnb_tool fnb_desktop-only" aria-label="Account" aria-current={isCurrent('/account')}>
              <Icon name="account" />
            </Link>
            <button type="button" className="fnb_tool" onClick={openBag} aria-label={bagLabel}>
              <Icon name="bag" />
              {cartCount > 0 && (
                <span className="fnb_count" aria-hidden="true">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </nav>
      </header>

      {/* Search sheet (desktop header; the phone menu has its own field). */}
      <div
        id="site-search"
        role="search"
        className={`fixed inset-x-0 top-[93px] z-40 border-b border-line bg-paper transition-[opacity,transform] duration-200 ease-[var(--ease-out)] ${
          searchOpen ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-2 opacity-0'
        }`}
        inert={!searchOpen}
      >
        <form onSubmit={onSearch} className="container-site flex items-center gap-3 py-5">
          <label htmlFor="site-search-input" className="sr-only">
            Search the shop
          </label>
          <Icon name="search" className="text-muted" />
          <input
            ref={searchInputRef}
            id="site-search-input"
            name="q"
            type="search"
            autoComplete="off"
            placeholder="Search blazers, dresses, a name…"
            className="t-body-lg min-h-11 min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-muted"
          />
          <button type="submit" className="btn btn-primary">
            Search
          </button>
          <button type="button" className="btn btn-text px-3" onClick={() => setSearchOpen(false)}>
            Close
          </button>
        </form>
      </div>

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
        <div className="flex h-[67px] items-center justify-between border-b border-line px-[var(--gutter-header)]">
          <button
            ref={menuCloseRef}
            type="button"
            onClick={() => setMenuOpen(false)}
            className="fnb_tool -ml-[10px]"
            aria-label="Close menu"
          >
            <Icon name="close" />
          </button>
          <Link href="/" onClick={() => setMenuOpen(false)} aria-label="YAFE home" className="text-ink">
            <YafeSignature decorative className="h-[34px] w-auto" />
          </Link>
          <span className="w-11" aria-hidden="true" />
        </div>
        <nav aria-label="Menu" className="flex flex-1 flex-col overflow-y-auto px-[var(--gutter)] pb-10 pt-6">
          <form onSubmit={onSearch} role="search" className="mb-6 flex items-center gap-2 rounded-md border border-line bg-white px-4">
            <Icon name="search" size={20} className="text-muted" />
            <label htmlFor="menu-search-input" className="sr-only">
              Search the shop
            </label>
            <input
              id="menu-search-input"
              name="q"
              type="search"
              placeholder="Search the shop"
              className="t-body min-h-12 flex-1 bg-transparent outline-none placeholder:text-muted"
            />
          </form>
          <ul className="flex flex-col">
            {mainNav.map((link) => (
              <li key={link.href} className="border-b border-line">
                <Link
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={isCurrent(link.href)}
                  className="t-h2 flex min-h-[64px] items-center justify-between aria-[current=page]:text-cobalt"
                >
                  {link.label}
                  <Icon name="arrow-right" className="text-muted" />
                </Link>
              </li>
            ))}
          </ul>
          <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-1">
            {menuExtras.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={isCurrent(link.href)}
                  className="t-nav flex min-h-11 items-center text-muted aria-[current=page]:text-cobalt"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <a
            href={whatsappHref('Hi YAFE, I have a question.')}
            className="mt-auto flex items-center gap-3 rounded-full bg-ink py-3 pl-4 pr-6 text-paper"
            onClick={() => setMenuOpen(false)}
          >
            <Icon name="chat" />
            <span className="flex flex-col">
              <span className="t-nav">{contactCta().label}</span>
              <span className="t-small opacity-80">{contactCta().detail}</span>
            </span>
          </a>
        </nav>
      </div>

      <CartDrawer isOpen={isBagOpen} onClose={closeBag} />
    </>
  );
}
