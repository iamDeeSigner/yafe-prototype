import type { StoredOrder } from '@/lib/local-store';

// Who the account belongs to. Sign-in only asks for an email, so her name
// comes from what she has told us in this browser: her account (joining
// Insiders also signs her in with her name), her Insiders join, then her
// newest test order. Until she has told us, pages greet her without a name
// rather than borrow the demo customer's. Every screen uses the same name, so
// the greeting, the Insiders card and the order always match.

export type Account = { email: string; name?: string; at: string };
export type SignUp = {
  email: string;
  source: string;
  at: string;
  name?: string;
  /** Her circle on the Insiders join form ("Finance", "Tech", … or "Other"). */
  sector?: string;
  circle?: string;
  inviteCode?: string;
};

/** Her latest Insiders join in this browser, if any. */
export function insiderJoin(signups: unknown): SignUp | undefined {
  const list = Array.isArray(signups) ? (signups as SignUp[]) : [];
  return list.filter((s) => s && s.source === 'insiders').at(-1);
}

/** The circle she picked when she joined, if any. */
export function joinCircle(join: SignUp | undefined): string | null {
  const circle = (join?.sector ?? join?.circle ?? '').trim();
  return circle || null;
}

/** Her name, when she has given it in this browser; otherwise null. */
export function knownName(account: Account | null | undefined, signups: unknown, orders: unknown): string | null {
  const latestOrder = (Array.isArray(orders) ? (orders as StoredOrder[]) : [])
    .filter((o) => o && o.name?.trim())
    .sort((a, b) => (Date.parse(b.at) || 0) - (Date.parse(a.at) || 0))[0];
  return account?.name?.trim() || insiderJoin(signups)?.name?.trim() || latestOrder?.name?.trim() || null;
}

export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? '';
