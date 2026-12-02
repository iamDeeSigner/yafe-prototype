// Copy for /drops (Figma row "5 · Drops", 57:1962 / 57:1835).
// Drops come four times a year, 15 pieces each, and Insiders shop 48 hours
// early (plan, slides 12 and 19; BRAND-CORE: "Fifteen pieces a drop").
// Drop 01 has all 15 pieces in the shop (since 2 Dec 2026). This is company
// history and plans, so
// nothing here is fictional: Drop 01 is the first drop, and Studio is the
// plan's year-2 label (BRAND-CORE: "YAFE Studio · Year 2 · co-designed
// drops"). No earlier drops, no run sizes the plan doesn't give.

export const currentDrop = {
  name: 'Drop 01',
  eyebrow: 'Drops · Drop 01',
  intro: 'Fifteen pieces: blazers, blouses, trousers, dresses and the layers that go over them, for the woman going places. Four drops a year.',
  /** Pieces shown under "In this drop" (ids in src/data/products.ts). */
  shown: ['yafe-005', 'yafe-006', 'yafe-008', 'yafe-003'],
};

// The hero's "Insiders shop 48 hours early" links here, so early access has
// its own step with the way in (Mobbin pass, Drops).
export const howDropsWork: { n: string; title: string; text: string; link?: { label: string; href: string } }[] = [
  { n: '01', title: 'Four drops a year', text: 'Fifteen pieces a drop: blazers, blouses, trousers, dresses and layers.' },
  {
    n: '02',
    title: 'Join Insiders for early access',
    text: 'Insiders get a first look at every drop.',
    link: { label: 'See Insiders', href: '/insiders' },
  },
  { n: '03', title: 'Insiders shop first', text: 'Members get 48 hours before everyone else.' },
  { n: '04', title: 'Drop day', text: 'Everyone else shops on the day. Get the alert by email or WhatsApp.' },
];

/** Past drops (Drop 01 is the first) and Studio drops (planned for year 2). */
export const dropShelves = [
  {
    id: 'past',
    title: 'Past drops',
    text: "Drop 01 is the first. Each drop will live here once it's gone.",
    tone: 'mist',
  },
  {
    id: 'studio',
    title: 'Studio drops · planned for year 2',
    text: "Co-designed drops: YAFE Studio × a guest collaborator. They'll live here, inside Drops.",
    tone: 'blush',
  },
] as const;
