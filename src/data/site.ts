// Site-wide settings: navigation (site map v1, Figma "Site map" page),
// footer links (Figma component "Footer") and contact details.

export const mainNav = [
  { label: 'Shop', href: '/shop' },
  { label: 'Drops', href: '/drops' },
  { label: 'Fit quiz', href: '/fit-quiz' },
  { label: 'Insiders', href: '/insiders' },
  { label: 'The Diary', href: '/diary' },
] as const;

export const footerNav = [
  {
    title: 'Shop',
    links: [
      { label: 'All pieces', href: '/shop' },
      { label: 'Drops', href: '/drops' },
      { label: 'Fit quiz', href: '/fit-quiz' },
    ],
  },
  {
    title: 'YAFE',
    links: [
      { label: 'Our story', href: '/our-story' },
      { label: 'The Diary', href: '/diary' },
      { label: 'Insiders', href: '/insiders' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Help', href: '/help' },
      { label: 'Account', href: '/account' },
      { label: 'WhatsApp', href: 'whatsapp' },
    ],
  },
] as const;

// The WhatsApp concierge line ("a real person, within the hour": business
// plan, slide 14). No number has been given yet, so every WhatsApp link opens
// the Help page's contact section instead. Set the number (country code, no
// plus or spaces, e.g. '2348000000000') and every link switches to WhatsApp.
export const WHATSAPP_NUMBER: string | null = null;

export function whatsappHref(message?: string): string {
  if (!WHATSAPP_NUMBER) return '/help#contact';
  const text = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${WHATSAPP_NUMBER}${text}`;
}

export const isWhatsappLive = () => WHATSAPP_NUMBER !== null;

/** The words on every contact button. While the WhatsApp line isn't live they
 *  promise only what the site does today (answers here, a way to write to us);
 *  setting WHATSAPP_NUMBER switches them all to the WhatsApp promise. */
export function contactCta() {
  return isWhatsappLive()
    ? { label: 'Chat on WhatsApp', detail: 'A real person, within the hour', short: 'WhatsApp us', footer: 'WhatsApp' }
    : { label: 'Ask YAFE', detail: 'Quick answers on this site', short: 'Contact us', footer: 'Contact us' };
}

// The next drop. Drops come four times a year and Insiders shop 48 hours
// early (plan, slides 12 and 19). The date below is PROVISIONAL (set 2 Dec
// 2026 so the countdown can be seen working): three months after Drop 01, on a
// Saturday morning, Lagos time. While `provisional` is true, every place that
// shows the date says so. Put the confirmed date in and set it to false.
export const NEXT_DROP: { name: string; opensAt: string | null; provisional: boolean } = {
  name: 'Drop 02',
  opensAt: '2027-03-06T09:00:00+01:00',
  provisional: true,
};

/** "Saturday 6 March 2027 · 9 a.m." in Lagos time (the brand's date and time
 *  style, BRAND-CORE), or null when no date is set. */
export function formatDropDate(iso: string | null = NEXT_DROP.opensAt): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  const part = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { ...o, timeZone: 'Africa/Lagos' }).format(d);
  const day = `${part({ weekday: 'long' })} ${part({ day: 'numeric' })} ${part({ month: 'long' })} ${part({ year: 'numeric' })}`;
  const [h, m] = part({ hour: 'numeric', minute: '2-digit', hour12: true }).replace(/\s/g, ' ').split(/[: ]/);
  const ampm = /pm/i.test(part({ hour: 'numeric', hour12: true })) ? 'p.m.' : 'a.m.';
  const time = m && m !== '00' ? `${h}:${m} ${ampm}` : `${h} ${ampm}`;
  return `${day} · ${time}`;
}
