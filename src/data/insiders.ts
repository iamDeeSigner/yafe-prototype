// YAFE Insiders: the membership (Figma "6 · Insiders", screens 58:2112,
// 58:2328, 59:2326, 59:2501).
//
// Facts here come from the business plan, as the Figma notes give them:
// ₦5,000 a month; a career-skills letter every month, 48 hours' early access
// to every drop, free quarterly masterclasses and WhatsApp mentorship circles
// (slides 19, 23); member pricing on Atelier from year 2; invite two friends
// for ₦5,000 credit and a free month (19). The events below are fictional.

import type { PeopleSlot } from '@/data/people';

export const INSIDERS_PRICE = 5000;
export const INSIDERS_PRICE_LABEL = '₦5,000 a month';

/** Each perk has a small brand illustration (public/brand/illustrations). */
export const perks = [
  { title: 'A career-skills letter, every month', detail: 'Like “How to negotiate your first promotion.”', art: 'sewing-kit' },
  { title: "48 hours' early access to every drop", detail: 'Shop before anyone else.', art: 'shopping-bag' },
  { title: 'Quarterly masterclasses, free', detail: 'With senior Nigerian women in finance, tech, media and policy.', art: 'blazer' },
  { title: 'Mentorship circles on WhatsApp', detail: 'One mentor, eight women, by sector.', art: 'mirror' },
] as const;

/** Billing terms next to every Join. The plan gives the price and that it is
 *  monthly; how to stop and the full terms aren't set yet, so they say so.
 *  Never "cancel anytime" until that is the policy. */
export const BILLING_TERMS = 'Billed monthly. How to stop, and the full membership terms: to confirm.';

/** Mentorship circles are grouped by sector. "Other" only on the join form. */
export const sectors = ['Finance', 'Tech', 'Media', 'Policy'] as const;
export const joinSectors = [...sectors, 'Other'] as const;
export type JoinSector = (typeof joinSectors)[number];

/** Answers use only the facts above. */
export const questions = [
  {
    q: 'How does billing work?',
    a: "₦5,000 a month, billed monthly. How to stop, and the full membership terms, are still to confirm. Payment isn't switched on yet, so nothing is charged today.",
  },
  {
    q: 'What arrives each month?',
    a: 'The career-skills letter, by email: practical lessons like how to negotiate your first promotion. Masterclasses run every quarter, and your mentorship circle talks on WhatsApp all month.',
  },
  {
    q: 'When do Insiders shop a drop?',
    a: '48 hours before everyone else, for every drop. We tell you when early access opens.',
  },
  {
    q: 'How do the mentorship circles work?',
    a: 'One mentor and eight women, grouped by sector: finance, tech, media or policy. You pick your sector when you join, and the circle meets on WhatsApp.',
  },
  {
    q: 'What changes in year 2?',
    a: 'From year 2, Insiders get member pricing on YAFE Atelier, our made-to-measure line, by appointment.',
  },
] as const;

export const referral = {
  title: 'Bring two friends',
  body: 'Invite two friends to Insiders and get ₦5,000 credit plus a free month.',
  shareText:
    'Join me in YAFE Insiders: ₦5,000 a month for a career-skills letter, early access to every drop, free masterclasses and a mentorship circle on WhatsApp.',
} as const;

// ─── Masterclasses and events (fictional) ───────────────────────────────────
// Titles, hosts, dates and venues are fictional (BUILD-BRIEF, "Fictional
// content"), set between January and May 2027, with `fictional: true` so
// real events can replace them. The hosts are made-up people with generic
// employers. Access is a policy, not fiction: masterclasses are free for
// Insiders (plan); entry to the others is still to confirm.

export type EventKind = 'Masterclass' | 'Pop-up' | 'Event';

export type InsidersEvent = {
  id: string;
  kind: EventKind;
  title: string;
  /** One line on what it is. */
  about: string;
  host: { name: string; role: string };
  /** "With" for a masterclass speaker, "Hosted by" for the rest. */
  hostLabel: 'With' | 'Hosted by';
  /** "With Ronke Adeyemi, head of people at a Lagos bank". */
  detail: string;
  /** The venue as shown: "A studio in Ikoyi". */
  area: string;
  /** Venue for the calendar file. */
  place: string;
  /** ISO start time with the Lagos offset. */
  startsAt: string | null;
  /** Length in minutes, for the calendar file. */
  minutes: number;
  /** The eyebrow: the kind (the date is on the photo's tile). */
  eyebrow: string;
  /** Figma's button: a seat for masterclasses, a reminder for the rest. */
  action: 'Save my seat' | 'Remind me';
  access: 'Free for Insiders' | 'Entry to confirm';
  photo: PeopleSlot;
  fictional: true;
};

function event(e: Omit<InsidersEvent, 'detail' | 'place' | 'eyebrow' | 'fictional'>): InsidersEvent {
  return {
    ...e,
    detail: `${e.hostLabel} ${e.host.name}, ${e.host.role}`,
    place: `${e.area}, Lagos`,
    eyebrow: e.kind,
    fictional: true,
  };
}

export const events: InsidersEvent[] = [
  event({
    id: 'negotiating-your-first-promotion',
    kind: 'Masterclass',
    title: 'Negotiating your first promotion',
    about:
      'How promotions are really decided, how to build your case and how to ask, from someone who sits on the other side of the table.',
    host: { name: 'Ronke Adeyemi', role: 'head of people at a Lagos bank' },
    hostLabel: 'With',
    area: 'A studio in Ikoyi',
    startsAt: '2027-01-23T10:00:00+01:00',
    minutes: 120,
    action: 'Save my seat',
    access: 'Free for Insiders',
    photo: 'event-1',
  }),
  event({
    id: 'try-drop-01-on',
    kind: 'Pop-up',
    title: 'Try Drop 01 on',
    about: 'Try the Drop 01 pieces on, with a stylist on hand to help with fit.',
    host: { name: 'Ebun Coker', role: 'stylist' },
    hostLabel: 'With',
    area: 'A gallery in Victoria Island',
    startsAt: '2027-02-13T11:00:00+01:00',
    minutes: 300,
    action: 'Remind me',
    access: 'Entry to confirm',
    photo: 'event-2',
  }),
  event({
    id: 'yafe-lagos-launch',
    kind: 'Event',
    title: 'The YAFE Lagos launch',
    about: 'An evening of conversation and music to celebrate YAFE in Lagos.',
    host: { name: 'Toyin Bankole', role: 'broadcaster' },
    hostLabel: 'Hosted by',
    area: 'A rooftop in Lekki Phase 1',
    startsAt: '2027-05-08T18:00:00+01:00',
    minutes: 180,
    action: 'Remind me',
    access: 'Entry to confirm',
    photo: 'event-3',
  }),
];

export const eventFilters = [
  { label: 'All', kind: null },
  { label: 'Masterclasses', kind: 'Masterclass' },
  { label: 'Pop-ups', kind: 'Pop-up' },
  { label: 'Events', kind: 'Event' },
] as const satisfies readonly { label: string; kind: EventKind | null }[];

export const nextMasterclass = events[0];

const LAGOS = 'Africa/Lagos';

/** Day and short month for the date tile, or null while the date is to come. */
export function eventDateTile(event: InsidersEvent): { day: string; month: string } | null {
  if (!event.startsAt) return null;
  const d = new Date(event.startsAt);
  return {
    day: d.toLocaleDateString('en-GB', { day: 'numeric', timeZone: LAGOS }),
    month: d.toLocaleDateString('en-GB', { month: 'short', timeZone: LAGOS }),
  };
}

/** "Saturday 23 January · 10 a.m.", Lagos time (BRAND-CORE date and time style). */
export function eventWhen(event: InsidersEvent): string | null {
  if (!event.startsAt) return null;
  const d = new Date(event.startsAt);
  const day = d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: LAGOS });
  const [hh, mm] = d
    .toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: LAGOS })
    .split(':')
    .map(Number);
  const h12 = hh % 12 || 12;
  const time = `${h12}${mm ? `.${String(mm).padStart(2, '0')}` : ''} ${hh < 12 ? 'a.m.' : 'p.m.'}`;
  return `${day.replace(',', '')} · ${time}`;
}

/** "March 2027", or "Date to come": the month headings on the events list. */
export function eventMonth(event: InsidersEvent): string {
  if (!event.startsAt) return 'Date to come';
  return new Date(event.startsAt).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: LAGOS });
}

export function getEvent(id: string): InsidersEvent | undefined {
  return events.find((e) => e.id === id);
}

/** What the join form keeps (in the sign-ups list, source "insiders"). */
export type InsiderSignUp = {
  email: string;
  source: 'insiders';
  at: string;
  name: string;
  whatsapp: string;
  sector: JoinSector;
  inviteCode?: string;
};

/** An event place: the shape STORE_KEYS.rsvps holds. */
export type EventRsvp = { eventId: string; name: string; email: string; at: string };
