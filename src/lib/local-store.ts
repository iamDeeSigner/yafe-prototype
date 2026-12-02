// What the preview site keeps in the visitor's browser while the real
// services aren't connected (see docs/site/STATUS-site-build.md, "Gaps"). One set of keys, so
// checkout, account, events and /preview read the same records.

export const STORE_KEYS = {
  /** Email sign-ups: [{ email, source, at }]. Mailchimp replaces it. */
  signups: 'yafe_signups',
  /** Test orders from checkout: StoredOrder[]. The shop's order system replaces it. */
  orders: 'yafe_orders',
  /** Event places: [{ eventId, name, email, at }]. The booking tool replaces it. */
  rsvps: 'yafe_rsvps',
  /** The signed-in email: { email, name?, at }. Real sign-in replaces it. */
  account: 'yafe_account',
  /** Fit ratings: [{ productId, size, rating, note?, at }]. */
  fitRatings: 'yafe_fit_ratings',
} as const;

export type StoreKey = (typeof STORE_KEYS)[keyof typeof STORE_KEYS];

export type StoredOrder = {
  id: string; // e.g. 'YF-24817'
  at: string; // ISO time placed
  email: string;
  name?: string;
  phone?: string;
  /** Code typed at checkout; no credit comes off in test mode. */
  referralCode?: string;
  items: { productId: string; size: string; color?: string; quantity: number; price: number }[];
  /** price 0 means the fee isn't set yet: show "Fee to confirm", never "Free". */
  delivery: { method: string; price: number; address?: string; city?: string; state?: string };
  payment: { method: string; test: true };
  total: number;
};

/** Fired on window after every write, so open pages (account, /preview)
 *  update straight away. Other tabs hear the browser's own 'storage' event. */
export const STORE_CHANGE_EVENT = 'yafe-store-change';

const hasStorage = () => typeof window !== 'undefined' && 'localStorage' in window;

export function readValue<T>(key: StoreKey, fallback: T): T {
  if (!hasStorage()) return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeValue<T>(key: StoreKey, value: T | null): void {
  if (!hasStorage()) return;
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage off (private mode) or full: the page still works for this visit.
    return;
  }
  window.dispatchEvent(new Event(STORE_CHANGE_EVENT));
}

export function readList<T>(key: StoreKey): T[] {
  const v = readValue<unknown>(key, []);
  return Array.isArray(v) ? (v as T[]) : [];
}

export function pushItem<T>(key: StoreKey, item: T): T[] {
  const next = [...readList<T>(key), item];
  writeValue(key, next);
  return next;
}
