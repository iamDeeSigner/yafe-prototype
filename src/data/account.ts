// The demo account behind /account and /account/orders/[id] (Figma "9 ·
// Account": 65:3064, 65:2958; order tracking 65:3289, 65:3181).
//
// Fictional content, no "Sample" labels (docs/site/BUILD-BRIEF.md, the
// owner's decision of 2 Dec): the demo account belongs to a fictional
// customer, and the footer's "About this preview site" (/preview) says so.
// Nothing here is shown with a label. Real data from this browser always
// wins: her own name (from her Insiders join or a test order), her own test
// orders (the past order below then goes away), her fit quiz.
//
// Still never invented: prices (pieces come from products.ts at their real
// price), delivery fees (the plan sets none, so "Fee to confirm"), member or
// order counts. Order and Insider numbers are codes, not counts.

import type { StoredOrder } from '@/lib/local-store';

/** The fictional customer the demo account belongs to (BRAND-CORE's Amaka). */
export const demoCustomer = {
  fictional: true,
  name: 'Amaka Okafor',
  /** Her mentorship circle (she works in financial services). */
  circle: 'Finance',
  /** Shown as "Phone ending 4217": never a full number. */
  phoneEnding: '4217',
} as const;

/** Her past order: delivered same-day in Lagos in November 2026. Shown only
 *  while this browser has no test orders of its own. Items, colours and
 *  prices are filled from products.ts; the name is the account holder's. */
export const demoOrder: StoredOrder & { fictional: true } = {
  fictional: true,
  id: 'YF-38461',
  at: '2026-11-19T08:40:00+01:00',
  email: '',
  name: demoCustomer.name,
  phone: demoCustomer.phoneEnding,
  items: [
    { productId: 'yafe-005', size: 'M', quantity: 1, price: 0 },
    { productId: 'yafe-006', size: 'M', quantity: 1, price: 0 },
  ],
  // A real Lekki street; the house number is made up.
  delivery: { method: 'Same-day · Lagos', price: 0, address: '22 Fola Osibo Road', city: 'Lekki Phase 1', state: 'Lagos' },
  payment: { method: 'Card', test: true },
  total: 0,
};

/** "YF-INS-7K2Q": a code made from her email, the same every visit. A code,
 *  not a member number, so it says nothing about how many Insiders there are. */
export function insiderCode(email: string): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let h = 2166136261;
  for (const ch of email.trim().toLowerCase()) {
    h ^= ch.codePointAt(0) ?? 0;
    h = Math.imul(h, 16777619) >>> 0;
  }
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += alphabet[h % alphabet.length];
    h = Math.floor(h / alphabet.length);
  }
  return `YF-INS-${code}`;
}

/** Figma "Insiders" card. ₦5,000 a month is the plan's price (BRAND-CORE §4). */
export const insidersPlan = 'Member · ₦5,000 a month';

/** Figma "Refer a friend" card (plan, slide 19). Progress is counted from
 *  this browser: Insiders joins that used her code. */
export const referral = {
  offer: 'Invite two friends, get ₦5,000 credit plus a free month',
  goal: 2,
} as const;
