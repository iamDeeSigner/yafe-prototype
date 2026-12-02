'use client';

import Link from 'next/link';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Icon from '@/components/ui/Icon';
import PreviewNote from '@/components/ui/PreviewNote';
import { contactCta, isWhatsappLive, whatsappHref } from '@/data/site';

// Figma component "WhatsApp button": on every page, bottom right. Expanded on
// first load ("Chat on WhatsApp · A real person, within the hour", plan
// slide 14), then it folds to the round button after a few seconds or the
// first scroll, and stays folded for the rest of the visit.
//
// Stand-in: no WhatsApp number is set yet (src/data/site.ts). Until it is, the
// button opens a short menu of answers on this site instead of a dead link.
// Setting the number turns it back into a straight link to WhatsApp.

const SEEN_KEY = 'yafe_whatsapp_seen';
// Hidden on focused pages, where it would sit over the form she's filling in.
const HIDDEN_ON = ['/checkout', '/insiders/join', '/rate-your-fit', '/fit-quiz', '/waitlist'];

const topics = [
  { label: 'Help me find my size', href: '/fit-quiz' },
  { label: "Where's my order?", href: '/account' },
  { label: 'Delivery and returns', href: '/help#delivery' },
  { label: 'Something else', href: '/help#contact' },
];

const pillClass =
  'flex items-center overflow-hidden rounded-full bg-ink text-paper shadow-[0_6px_18px_rgba(14,18,56,0.18)] transition-[transform] duration-150 ease-[var(--ease-out)] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt';

export default function WhatsAppButton() {
  const pathname = usePathname();
  const [expanded, setExpanded] = useState(false);
  // Remember which page the menu was opened on, so it closes when the page changes.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn !== null && openOn === pathname;
  const panelId = useId();
  const titleId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const live = isWhatsappLive();
  const cta = contactCta();

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === '1';
    } catch {}
    if (seen) return;
    const show = requestAnimationFrame(() => setExpanded(true));
    const fold = () => {
      setExpanded(false);
      try {
        sessionStorage.setItem(SEEN_KEY, '1');
      } catch {}
    };
    const timer = setTimeout(fold, 6000);
    window.addEventListener('scroll', fold, { once: true, passive: true });
    return () => {
      cancelAnimationFrame(show);
      clearTimeout(timer);
      window.removeEventListener('scroll', fold);
    };
  }, []);

  const close = useCallback((returnFocus = true) => {
    setOpenOn(null);
    if (returnFocus) buttonRef.current?.focus();
  }, []);

  // Close on Escape, on a click outside, and when the page changes.
  useEffect(() => {
    if (!open) return;
    const first = panelRef.current?.querySelector<HTMLElement>('a, button');
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!panelRef.current?.contains(t) && !buttonRef.current?.contains(t)) close(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [open, close]);

  if (HIDDEN_ON.some((p) => pathname.startsWith(p))) return null;

  const label = (
    <>
      <span className="grid h-14 w-14 shrink-0 place-items-center">
        <Icon name="chat" />
      </span>
      <span
        aria-hidden="true"
        className={`grid transition-[grid-template-columns,opacity] duration-300 ease-[var(--ease-out)] ${
          expanded && !open ? 'grid-cols-[1fr] opacity-100' : 'grid-cols-[0fr] opacity-0'
        }`}
      >
        <span
          className={`flex min-w-0 flex-col gap-0.5 overflow-hidden whitespace-nowrap text-left transition-[padding] duration-300 ease-[var(--ease-out)] ${
            expanded && !open ? 'pr-6' : 'pr-0'
          }`}
        >
          <span className="t-nav">{cta.label}</span>
          <span className="t-small">{cta.detail}</span>
        </span>
      </span>
    </>
  );

  if (live) {
    return (
      <a
        id="chat-button"
        href={whatsappHref('Hi YAFE, I have a question.')}
        aria-label={`${cta.label}. ${cta.detail}.`}
        className={`fixed bottom-[var(--chat-bottom)] right-[var(--chat-right)] z-40 ${pillClass}`}
      >
        {label}
      </a>
    );
  }

  return (
    <div id="chat-button" className="fixed bottom-[var(--chat-bottom)] right-[var(--chat-right)] z-40 flex flex-col items-end gap-3">
      <div
        ref={panelRef}
        id={panelId}
        role="dialog"
        aria-modal="false"
        aria-labelledby={titleId}
        hidden={!open}
        className="w-[min(340px,calc(100vw-var(--chat-right)-16px))] origin-bottom-right rounded-lg border border-line bg-white p-5 text-ink shadow-[0_12px_32px_rgba(14,18,56,0.2)] motion-safe:animate-[concierge-in_180ms_var(--ease-out)]"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="t-eyebrow text-coral-deep">Concierge</p>
            <h2 id={titleId} className="t-h3 mt-1">
              How can we help?
            </h2>
          </div>
          <button
            type="button"
            onClick={() => close()}
            aria-label="Close"
            className="-mr-2 -mt-2 grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-paper focus-visible:outline-2 focus-visible:outline-cobalt"
          >
            <Icon name="close" size={20} />
          </button>
        </div>
        <ul className="mt-3 divide-y divide-line border-y border-line">
          {topics.map((t) => (
            <li key={t.href}>
              <Link
                href={t.href}
                onClick={() => close(false)}
                className="flex min-h-12 items-center justify-between gap-3 py-2 t-body hover:text-cobalt focus-visible:text-cobalt focus-visible:underline"
              >
                {t.label}
                <Icon name="arrow-right" size={18} />
              </Link>
            </li>
          ))}
        </ul>
        <PreviewNote className="mt-4">
          Our WhatsApp line isn&apos;t live yet, so these open answers on this site.
        </PreviewNote>
      </div>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`${cta.label}. ${cta.detail}.`}
        onClick={() => setOpenOn(open ? null : pathname)}
        className={pillClass}
      >
        {label}
      </button>
    </div>
  );
}
