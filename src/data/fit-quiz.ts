// The fit quiz on /fit-quiz (Figma row "4 · Fit quiz").
//
// Our working quiz. The plan puts a sizing partner behind the quiz (Easysize
// was suggested), and that partner may later set the question list and the
// sizing model. Until then this quiz is the stand-in (docs/site/STATUS-site-build.md, "Gaps",
// id "fit-quiz", with a Preview note on the result): the 8 questions follow
// the Figma row note (height · weight, optional · how you like workwear to
// fit · usual size · body shape · where you need room · shoulders · age
// range, optional), and the sizing below is a simple, readable rule set, not a
// body-data model. Swap both if the partner's list arrives; the page reads
// everything from here.

import { products, type Product } from '@/data/products';
import type { FitCategory, FitProfile } from '@/context/AppContext';

export type QuizOption = { value: string; label: string; detail?: string };

export type QuizQuestion = {
  id: string;
  title: string;
  help: string;
  optional?: boolean;
  /** A short line shown above the help, e.g. that the answer isn't used yet. */
  tag?: string;
  options: QuizOption[];
};

/** Weight and age are asked (the Figma row lists them) but the size rules
 *  below don't use either yet, so both are optional and say so. */
const NOT_USED_YET = 'Optional · not used in your size yet';

/** Size letters in order, with the UK size from the size guide. */
export const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', 'XXL'] as const;
const UK: Record<(typeof SIZE_ORDER)[number], string> = { XS: 'UK 6', S: 'UK 8', M: 'UK 10', L: 'UK 12', XL: 'UK 14', XXL: 'UK 16' };

export const fitQuizQuestions: QuizQuestion[] = [
  {
    id: 'height',
    title: 'How tall are you?',
    help: 'Roughly is fine. No tape measure needed.',
    options: [
      { value: 'under-160', label: 'Under 160 cm', detail: 'Under 5 ft 3' },
      { value: '160-167', label: '160 to 167 cm', detail: '5 ft 3 to 5 ft 6' },
      { value: '168-175', label: '168 to 175 cm', detail: '5 ft 6 to 5 ft 9' },
      { value: 'over-175', label: 'Over 175 cm', detail: '5 ft 9 and taller' },
    ],
  },
  {
    id: 'weight',
    title: 'What do you weigh?',
    help: "Skip it if you'd rather. It stays on this device with the rest of your answers.",
    optional: true,
    tag: NOT_USED_YET,
    options: [
      { value: 'under-60', label: 'Under 60 kg' },
      { value: '60-74', label: '60 to 74 kg' },
      { value: '75-89', label: '75 to 89 kg' },
      { value: '90-plus', label: '90 kg or more' },
    ],
  },
  {
    id: 'fit',
    title: 'How do you like your workwear to fit?',
    help: 'Fit notes depend on how you like to wear things, not only on your measurements.',
    options: [
      { value: 'close', label: 'Close to the body', detail: 'Tailored, with little room to spare.' },
      { value: 'just-right', label: 'Just right', detail: 'Room to move at the desk and on the commute.' },
      { value: 'relaxed', label: 'Relaxed', detail: 'Easy, with extra room through the body.' },
    ],
  },
  {
    id: 'usual-size',
    title: 'What size do you usually take?',
    help: 'Think of a brand you know well, for tops and jackets.',
    options: SIZE_ORDER.map((s) => ({ value: s, label: s, detail: UK[s] })),
  },
  {
    id: 'shape',
    title: 'Which shape is closest to yours?',
    help: "Go with your first instinct. There's no wrong answer.",
    options: [
      { value: 'straight', label: 'Straight', detail: 'Bust, waist and hips are about the same.' },
      { value: 'pear', label: 'Pear', detail: 'Hips wider than your bust.' },
      { value: 'hourglass', label: 'Hourglass', detail: 'Bust and hips about the same, with a defined waist.' },
      { value: 'apple', label: 'Apple', detail: 'Fullest through the middle.' },
      { value: 'inverted', label: 'Inverted triangle', detail: 'Shoulders or bust wider than your hips.' },
    ],
  },
  {
    id: 'room',
    title: 'Where do you usually need more room?',
    help: "We'll point you to the pieces that give it.",
    options: [
      { value: 'hips', label: 'Hips and thighs' },
      { value: 'bust', label: 'Bust' },
      { value: 'waist', label: 'Waist and tummy' },
      { value: 'arms', label: 'Shoulders and arms' },
      { value: 'none', label: 'Nowhere in particular' },
    ],
  },
  {
    id: 'shoulders',
    title: 'How do jackets sit on your shoulders?',
    help: 'Think of the last blazer you tried on.',
    options: [
      { value: 'narrow', label: 'Often too wide', detail: 'The seam sits past the edge of my shoulder.' },
      { value: 'average', label: 'Usually right', detail: 'Most jackets sit where they should.' },
      { value: 'broad', label: 'Often tight', detail: 'I feel it across the back when I reach forward.' },
    ],
  },
  {
    id: 'age',
    title: "What's your age range?",
    help: "Skip it if you'd rather. It stays on this device with the rest of your answers.",
    optional: true,
    tag: NOT_USED_YET,
    options: [
      { value: '18-24', label: '18 to 24' },
      { value: '25-34', label: '25 to 34' },
      { value: '35-44', label: '35 to 44' },
      { value: '45-plus', label: '45 and over' },
    ],
  },
];

export type QuizAnswers = Record<string, string>;

const clampIndex = (i: number) => Math.max(0, Math.min(SIZE_ORDER.length - 1, i));
const step = (n: number) => Math.max(-1, Math.min(1, n)); // one size either way at most

const FIT_PREFERENCE: Record<string, FitProfile['fitPreference']> = {
  close: 'fitted',
  'just-right': 'regular',
  relaxed: 'relaxed',
};

// Room she asked for, in her words (question 6).
const ROOM_REASON: Record<string, string> = {
  hips: 'you need room through the hips and thighs',
  waist: 'you need room at the waist and tummy',
  bust: 'you need room at the bust',
  arms: 'you need room through the shoulders and arms',
};

type Rule = { move: number; because: string[] };

/** How far each kind of piece moves from her usual size, and why. One size
 *  either way at most. computeFit and fitReasons both read this, so the
 *  reasons always match the sizes. */
function sizeRules(a: QuizAnswers): Record<FitCategory, Rule> {
  const room = a.room;
  const shape = a.shape;
  const relaxed = a.fit === 'relaxed';
  const roomReason = ROOM_REASON[room];

  // Blazers: up for broad shoulders or room in the arms; down when jackets
  // sit wide on her and she likes them close.
  const blazersUp = [
    a.shoulders === 'broad' ? 'jackets feel tight across your back' : null,
    room === 'arms' ? roomReason : null,
  ];
  const blazersDown = a.shoulders === 'narrow' && a.fit === 'close' ? ['jackets sit wide on your shoulders and you like them close'] : [];

  // Blouses: up for room at the bust, an inverted triangle or a relaxed fit;
  // down for a pear shape that wants nothing extra up top.
  const blousesUp = [
    room === 'bust' ? roomReason : null,
    shape === 'inverted' ? 'your shoulders or bust are wider than your hips' : null,
    relaxed ? 'you like a relaxed fit' : null,
  ];
  const blousesDown = shape === 'pear' && room !== 'bust' && !relaxed ? ['your bust is narrower than your hips'] : [];

  // Trousers: up for room at the hips or waist, or a pear or apple shape.
  const trousersUp = [
    room === 'hips' || room === 'waist' ? roomReason : null,
    shape === 'pear' ? 'your hips are wider than your bust' : null,
    shape === 'apple' ? 'you’re fullest through the middle' : null,
  ];

  // Dresses: up for room at the hips, waist or bust, or a relaxed fit.
  const dressesUp = [room === 'hips' || room === 'waist' || room === 'bust' ? roomReason : null, relaxed ? 'you like a relaxed fit' : null];

  const rule = (up: (string | null)[], down: string[] = []): Rule => {
    const ups = up.filter((r): r is string => Boolean(r));
    const move = step((ups.length ? 1 : 0) - (down.length ? 1 : 0));
    return { move, because: move > 0 ? ups : move < 0 ? down : [] };
  };

  return {
    Blazers: rule(blazersUp, blazersDown),
    Blouses: rule(blousesUp, blousesDown),
    Trousers: rule(trousersUp),
    Dresses: rule(dressesUp),
  };
}

const usualIndex = (a: QuizAnswers) => Math.max(0, SIZE_ORDER.indexOf((a['usual-size'] ?? 'M') as (typeof SIZE_ORDER)[number]));

/** Sizes from the answers (the rules described at the top). */
export function computeFit(a: QuizAnswers): Partial<FitProfile> {
  const base = usualIndex(a);
  const rules = sizeRules(a);
  const room = a.room;

  const sizes = Object.fromEntries(
    (Object.keys(rules) as FitCategory[]).map((c) => [c, SIZE_ORDER[clampIndex(base + rules[c].move)]]),
  ) as Record<FitCategory, string>;

  // The headline size is the one most of her sizes share; on a tie, her usual size.
  const counts = new Map<string, number>();
  Object.values(sizes).forEach((s) => counts.set(s, (counts.get(s) ?? 0) + 1));
  const top = Math.max(...counts.values());
  const tied = [...counts.entries()].filter(([, n]) => n === top).map(([s]) => s);
  const usual = SIZE_ORDER[base];
  const baseSize = tied.includes(usual) ? usual : tied[0];

  const heightOption = fitQuizQuestions[0].options.find((o) => o.value === a.height);

  return {
    baseSize,
    bottomSize: sizes.Trousers,
    sizes,
    height: heightOption ? heightOption.label : null,
    fitPreference: FIT_PREFERENCE[a.fit] ?? null,
    problemAreas: room && room !== 'none' ? [room] : [],
    answers: a,
    completedAt: new Date().toISOString(),
  };
}

export type FitReason = {
  category: FitCategory;
  /** Her size for this kind of piece. */
  size: string;
  /** The size she usually takes (question 4). */
  usual: string;
  direction: 'up' | 'down';
  /** Lower-case, no full stop: "jackets feel tight across your back". */
  reason: string;
};

/** Why a kind of piece moved from her usual size, for the result page.
 *  Kinds that stay at her usual size (or can't move past XS or XXL) have
 *  no reason. */
export function fitReasons(a: QuizAnswers): FitReason[] {
  const base = usualIndex(a);
  const usual = SIZE_ORDER[base];
  const rules = sizeRules(a);
  return (Object.keys(rules) as FitCategory[]).flatMap((category) => {
    const { move, because } = rules[category];
    const size = SIZE_ORDER[clampIndex(base + move)];
    if (size === usual || because.length === 0) return [];
    return [{ category, size, usual, direction: move > 0 ? 'up' : 'down', reason: because.slice(0, 2).join(', and ') } as FitReason];
  });
}

/** Her quiz size for a kind of piece (XS–XXL): the quiz's size for that
 *  category first, else her bottoms size for trousers and her usual size for
 *  the rest. Every page that shows "your size" uses this, so they agree. */
export function sizeForCategory(
  profile: Pick<FitProfile, 'sizes' | 'baseSize' | 'bottomSize'>,
  category: Product['category'],
): string | null {
  // Layers (the trench, the waistcoat) go on over or under the blazers, so
  // they take her blazer size.
  const key = (category === 'Layers' ? 'Blazers' : category) as FitCategory;
  const raw =
    profile.sizes?.[key] ??
    (category === 'Trousers' ? (profile.bottomSize ?? profile.baseSize) : profile.baseSize);
  return raw && (SIZE_ORDER as readonly string[]).includes(raw) ? raw : null;
}

/** Her quiz size for one piece. It never moves to a size the piece comes in:
 *  when hers isn't made, pages say so (see isCutIn). */
export function sizeForProduct(profile: Pick<FitProfile, 'sizes' | 'baseSize' | 'bottomSize'>, product: Product): string | null {
  return sizeForCategory(profile, product.category);
}

/** Whether the piece is made in that size. */
export const isCutIn = (product: Product, size: string | null) => Boolean(size && product.sizes.includes(size));

// How each Drop 01 piece is cut, read from its fit note (products.ts).
const CUT: Record<string, 0 | 1 | 2> = {
  'yafe-001': 2, // oversized on purpose
  'yafe-009': 1, // structured, true to size
  'yafe-010': 1, // classic, made to tuck
  'yafe-011': 1, // straight shift
  'yafe-012': 2, // roomy, to layer
  'yafe-013': 0, // fitted
  'yafe-014': 1, // fitted bodice, full skirt
  'yafe-015': 2, // easy through the body
  'yafe-002': 0, // close-fitting
  'yafe-003': 1, // fitted at the bust, relaxed peplum
  'yafe-004': 2, // relaxed through the body
  'yafe-005': 0, // slightly fitted at the shoulders
  'yafe-006': 1, // true to size, slim leg
  'yafe-007': 2, // generous through the hip
  'yafe-008': 1, // wrap adjusts
};

// Pieces that give room (or are snug) where she said she needs it.
const ROOM: Record<string, Record<string, number>> = {
  hips: { 'yafe-007': 1, 'yafe-008': 1, 'yafe-002': -1 },
  bust: { 'yafe-004': 1, 'yafe-008': 1, 'yafe-003': -1 },
  waist: { 'yafe-008': 1, 'yafe-004': 1, 'yafe-002': -1 },
  arms: { 'yafe-001': 1, 'yafe-005': -1 },
};

/** Four pieces whose cut matches how she likes to wear things, at most two per category. */
export function pickForFit(a: QuizAnswers, count = 4): Product[] {
  const want = a.fit === 'close' ? 0 : a.fit === 'relaxed' ? 2 : 1;
  const scored = products
    .map((p, order) => {
      const d = Math.abs((CUT[p.id] ?? 1) - want);
      const score = (d === 0 ? 3 : d === 1 ? 1 : 0) + (ROOM[a.room]?.[p.id] ?? 0);
      return { p, score, order };
    })
    .sort((x, y) => y.score - x.score || x.order - y.order);

  const picked: Product[] = [];
  const perCategory = new Map<string, number>();
  for (const { p } of scored) {
    if ((perCategory.get(p.category) ?? 0) >= 2) continue;
    picked.push(p);
    perCategory.set(p.category, (perCategory.get(p.category) ?? 0) + 1);
    if (picked.length === count) break;
  }
  return picked;
}
