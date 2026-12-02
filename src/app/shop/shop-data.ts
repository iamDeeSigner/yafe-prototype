import { categories, products, type Category, type Product } from '@/data/products';
import type { FitProfile } from '@/context/AppContext';
import { sizeForCategory } from '@/data/fit-quiz';

// Shared by the shop and product pages: the size scale, the shopper's quiz
// size for a piece, category slugs for the URL (?category=blazers) and search.

export const SIZE_SCALE = ['XS', 'S', 'M', 'L', 'XL', 'XXL'] as const;

/** The order of the type chips in Figma "2 · Shop". */
export const TYPE_ORDER: Category[] = ['Blazers', 'Blouses', 'Trousers', 'Dresses', 'Layers'];

/** Her size from the fit quiz for this kind of piece (one helper for every
 *  page: sizeForCategory in src/data/fit-quiz.ts). It doesn't snap to the
 *  nearest size the piece is cut in: when hers isn't made, the product page
 *  says so (Size gone state). */
export function quizSizeFor(fit: FitProfile, category: Category): string | null {
  return sizeForCategory(fit, category);
}

export function categorySlug(category: Category): string {
  return category.toLowerCase();
}

export function categoryFromSlug(slug: string | null | undefined): Category | null {
  if (!slug) return null;
  const s = slug.trim().toLowerCase();
  return categories.find((c) => c.toLowerCase() === s) ?? null;
}

export type ShopState = {
  q?: string | null;
  category?: Category | null;
  sort?: SortKey | null;
  /** Size filter (any of these), e.g. ['M', 'L']. */
  sizes?: string[];
  /** "In my size": only pieces cut in her fit-quiz size. */
  mine?: boolean;
};

export function shopHref(params: ShopState): string {
  const sp = new URLSearchParams();
  if (params.q) sp.set('q', params.q);
  if (params.category) sp.set('category', categorySlug(params.category));
  if (params.sizes && params.sizes.length) sp.set('size', params.sizes.join(','));
  if (params.mine) sp.set('mysize', '1');
  if (params.sort && params.sort !== 'newest') sp.set('sort', params.sort);
  const s = sp.toString();
  return s ? `/shop?${s.replace(/%2C/g, ',')}` : '/shop';
}

export function sizesFromParam(v: string | null | undefined): string[] {
  if (!v) return [];
  const wanted = v.split(',').map((x) => x.trim().toUpperCase());
  return SIZE_SCALE.filter((s) => wanted.includes(s));
}

export const SORTS = [
  { key: 'newest', label: 'Newest' },
  { key: 'price-asc', label: 'Price, low to high' },
  { key: 'price-desc', label: 'Price, high to low' },
] as const;

export type SortKey = (typeof SORTS)[number]['key'];

export function sortFromParam(v: string | null | undefined): SortKey {
  return SORTS.some((s) => s.key === v) ? (v as SortKey) : 'newest';
}

const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

/** Her words for a kind of piece, mapped to the shop's types: "jacket" finds
 *  the blazers, "pants" the trousers, "gown" the dresses, "top" or "shirt"
 *  the blouses. A garment word matches that type only, so "blazer" doesn't
 *  bring up the trousers whose description says "pair with a blazer". */
const GARMENT_WORDS: Record<string, Category> = {
  blazer: 'Blazers',
  blazers: 'Blazers',
  jacket: 'Blazers',
  jackets: 'Blazers',
  blouse: 'Blouses',
  blouses: 'Blouses',
  top: 'Blouses',
  tops: 'Blouses',
  shirt: 'Blouses',
  shirts: 'Blouses',
  trouser: 'Trousers',
  trousers: 'Trousers',
  pant: 'Trousers',
  pants: 'Trousers',
  dress: 'Dresses',
  dresses: 'Dresses',
  gown: 'Dresses',
  gowns: 'Dresses',
  layer: 'Layers',
  layers: 'Layers',
  coat: 'Layers',
  coats: 'Layers',
  trench: 'Layers',
  waistcoat: 'Layers',
  waistcoats: 'Layers',
  vest: 'Layers',
  gilet: 'Layers',
};

const words = (s: string) => fold(s).split(/[^a-z0-9]+/).filter(Boolean);

/** Every word she typed has to match: a garment word matches its type; any
 *  other word has to start a word in the name, type, the colour she can
 *  order (only the first colour is photographed, so the others don't match)
 *  or the description. Word starts, so "red" finds Wine Red, not "tailored". */
export function matchesQuery(p: Product, q: string): boolean {
  const typed = words(q);
  if (typed.length === 0) return true;
  const hay = words([p.name, p.category, p.colors[0] ?? '', p.description].join(' '));
  return typed.every((w) => {
    const type = GARMENT_WORDS[w];
    if (type) return p.category === type;
    return hay.some((h) => h.startsWith(w));
  });
}

export function filterProducts(
  opts: ShopState & {
    /** Her quiz size for a piece (for "In my size"). */
    mySizeFor?: (p: Product) => string | null;
  },
): Product[] {
  let list = products.filter((p) => (opts.category ? p.category === opts.category : true));
  if (opts.q) list = list.filter((p) => matchesQuery(p, opts.q!));
  if (opts.sizes && opts.sizes.length) list = list.filter((p) => opts.sizes!.some((s) => p.sizes.includes(s)));
  if (opts.mine && opts.mySizeFor) {
    list = list.filter((p) => {
      const s = opts.mySizeFor!(p);
      return s ? p.sizes.includes(s) : true;
    });
  }
  if (opts.sort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
  if (opts.sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
  return list;
}

/** "Pieces you might like" under No results: the first piece of each type. */
export function suggestions(): Product[] {
  return TYPE_ORDER.map((c) => products.find((p) => p.category === c)).filter((p): p is Product => Boolean(p));
}

// "Complete the look": four pieces that go with each one (Figma 38:523 shows
// the Adaeze blazer with the Folake trousers, Amina blouse, Yetunde dress and
// Ngozi blazer). A styling choice, not a sales claim.
const LOOKS: Record<string, string[]> = {
  'yafe-001': ['yafe-004', 'yafe-006', 'yafe-002', 'yafe-005'],
  'yafe-002': ['yafe-005', 'yafe-001', 'yafe-008', 'yafe-004'],
  'yafe-003': ['yafe-006', 'yafe-007', 'yafe-005', 'yafe-004'],
  'yafe-004': ['yafe-006', 'yafe-005', 'yafe-007', 'yafe-003'],
  'yafe-005': ['yafe-006', 'yafe-004', 'yafe-008', 'yafe-001'],
  'yafe-006': ['yafe-010', 'yafe-005', 'yafe-013', 'yafe-012'],
  'yafe-007': ['yafe-010', 'yafe-009', 'yafe-013', 'yafe-005'],
  'yafe-008': ['yafe-005', 'yafe-001', 'yafe-002', 'yafe-004'],
  'yafe-009': ['yafe-010', 'yafe-006', 'yafe-013', 'yafe-007'],
  'yafe-010': ['yafe-009', 'yafe-006', 'yafe-013', 'yafe-012'],
  'yafe-011': ['yafe-009', 'yafe-012', 'yafe-005', 'yafe-001'],
  'yafe-012': ['yafe-010', 'yafe-006', 'yafe-015', 'yafe-008'],
  'yafe-013': ['yafe-010', 'yafe-006', 'yafe-009', 'yafe-007'],
  'yafe-014': ['yafe-009', 'yafe-012', 'yafe-005', 'yafe-001'],
  'yafe-015': ['yafe-012', 'yafe-009', 'yafe-005', 'yafe-013'],
};

export function completeTheLook(id: string): Product[] {
  const ids = LOOKS[id] ?? [];
  const picked = ids.map((x) => products.find((p) => p.id === x)).filter((p): p is Product => Boolean(p));
  for (const p of products) {
    if (picked.length >= 4) break;
    if (p.id !== id && !picked.includes(p)) picked.push(p);
  }
  return picked.slice(0, 4);
}
