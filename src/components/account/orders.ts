import { getProductById } from '@/data/products';
import { getProductView } from '@/data/images';
import { demoOrder } from '@/data/account';
import type { StoredOrder } from '@/lib/local-store';

// Turns the test orders saved by checkout (STORE_KEYS.orders), or the demo
// account's past order while there are none, into what the Account and
// Order tracking screens show.
// Stand-in: there is no delivery partner yet, so progress is worked out from
// the time the order was placed (same-day Lagos, 24–48 hours elsewhere:
// business plan, slide 26).

export type StepState = 'done' | 'now' | 'next';

export type OrderView = {
  id: string;
  /** The demo account's past order (fictional; no label on the page). */
  fictional: boolean;
  items: {
    key: string;
    productId: string;
    name: string;
    image: string | null;
    size: string;
    color?: string;
    quantity: number;
    price: number;
  }[];
  piecesTotal: number;
  deliveryLabel: string;
  deliveryPrice: number;
  /** Checkout saves 0 while the plan sets no fees: show "Fee to confirm", never "Free". */
  deliveryFeeKnown: boolean;
  total: number;
  /** "On its way" */
  status: string;
  /** "Same-day Lagos · arriving today" */
  summary: string;
  /** "On its way · arriving today": the account's Orders card. */
  statusLine: string;
  /** The "Delivery details" block, as chosen at checkout. */
  details: { deliverTo: string[]; method: string; payment: string };
  /** "Placed today" or "Placed Tuesday 2 December" */
  placedLabel: string;
  /** "Placed Tuesday 2 December": always the date, for the orders list. */
  placedDate: string;
  steps: { label: string; detail: string; state: StepState }[];
  delivered: boolean;
  /** Same-day Lagos delivery (else 24–48 hours across Nigeria). */
  sameDay: boolean;
  /** "arriving today", "expected by Friday 4 December", "delivered today" */
  eta: string;
};

const STEP_LABELS = ['Ordered', 'Packed', 'On its way', 'Delivered'] as const;
const STATUS = ['Order placed', 'Packed', 'On its way', 'Delivered'] as const;
const TZ = 'Africa/Lagos';
const HOUR = 3_600_000;

/** "9 a.m.", "11:40 a.m." (brand: times as "9 a.m."). */
export function formatTime(d: Date): string {
  const parts = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: TZ }).formatToParts(d);
  const hour = parts.find((p) => p.type === 'hour')?.value ?? '';
  const minute = parts.find((p) => p.type === 'minute')?.value ?? '00';
  const pm = (parts.find((p) => p.type === 'dayPeriod')?.value ?? '').toLowerCase().startsWith('p');
  return `${hour}${minute === '00' ? '' : `:${minute}`} ${pm ? 'p.m.' : 'a.m.'}`;
}

/** "Friday 6 March" (brand date style), in Lagos time. */
export function formatDay(d: Date): string {
  return new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: TZ }).format(d);
}

function sameLagosDay(a: Date, b: Date) {
  const f = new Intl.DateTimeFormat('en-GB', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: TZ });
  return f.format(a) === f.format(b);
}

function when(d: Date, now: Date) {
  return sameLagosDay(d, now) ? formatTime(d) : `${formatDay(d)}, ${formatTime(d)}`;
}

function isSameDayLagos(method: string) {
  return /same[- ]?day|lagos/i.test(method);
}

function itemsOf(order: StoredOrder): OrderView['items'] {
  return (Array.isArray(order.items) ? order.items : []).map((it, i) => {
    const product = getProductById(it.productId);
    return {
      key: `${it.productId}-${it.size}-${i}`,
      productId: it.productId,
      name: product?.name ?? 'A YAFE piece',
      image: product ? getProductView(product.id, 'front') : null,
      size: it.size,
      color: it.color ?? product?.colors[0],
      quantity: Math.max(1, Number(it.quantity) || 1),
      price: Number(it.price) || product?.price || 0,
    };
  });
}

/** "Phone ending 4217": the page never shows a whole number. */
function phoneLine(phone?: string) {
  const digits = (phone ?? '').replace(/\D/g, '');
  return digits.length >= 4 ? `Phone ending ${digits.slice(-4)}` : null;
}

function detailsOf(order: StoredOrder, method: string): OrderView['details'] {
  const d = order.delivery ?? { method, price: 0 };
  const city = d.city?.trim();
  const state = d.state?.trim();
  const place = [city, state && state.toLowerCase() !== city?.toLowerCase() ? state : null].filter(Boolean).join(', ');
  const paid = order.payment?.method?.trim();
  return {
    deliverTo: [order.name?.trim(), d.address?.trim(), place, phoneLine(order.phone)].filter((l): l is string => Boolean(l)),
    method,
    // Test orders say so; the demo account's past order reads as paid.
    payment: (order as { fictional?: boolean }).fictional
      ? paid || 'Card'
      : paid
        ? `${paid} · test order, nothing charged`
        : 'Test order, nothing charged',
  };
}

export function toOrderView(order: StoredOrder & { fictional?: boolean }, now: Date): OrderView {
  const items = itemsOf(order);
  const piecesTotal = items.reduce((sum, it) => sum + it.price * it.quantity, 0);
  const method = order.delivery?.method?.trim() || 'Delivery';
  const deliveryPrice = Number(order.delivery?.price) || 0;
  const total = Number(order.total) || piecesTotal + deliveryPrice;

  // Worked out from the time placed: packed, handed to the rider or courier,
  // delivered (same day in Lagos, within 48 hours elsewhere).
  const placed = new Date(order.at);
  const valid = !Number.isNaN(placed.getTime());
  const at = valid ? placed : now;
  const lagos = isSameDayLagos(method);
  const offsets = lagos ? [0, 2, 3, 6] : [0, 3, 18, 48];
  const times = offsets.map((h) => new Date(at.getTime() + h * HOUR));
  let reached = 0;
  times.forEach((t, i) => {
    if (now >= t) reached = i;
  });
  const delivered = reached === 3;

  const steps = STEP_LABELS.map((label, i) => {
    const state: StepState = i < reached || delivered ? 'done' : i === reached ? 'now' : 'next';
    let detail: string;
    if (i <= reached) {
      detail = i === 2 && !delivered ? (lagos ? 'With the rider' : 'With the courier') : when(times[i], now);
    } else if (i === 3) {
      detail = sameLagosDay(times[3], now) ? 'Expected today' : `Expected by ${formatDay(times[3])}`;
    } else {
      detail = 'Coming up';
    }
    return { label, detail, state };
  });

  const deliveredOn = sameLagosDay(times[3], now) ? 'today' : formatDay(times[3]);
  let eta: string;
  if (delivered) eta = `delivered ${deliveredOn}`;
  else if (lagos) eta = sameLagosDay(times[3], now) ? 'arriving today' : `arriving ${formatDay(times[3])}`;
  else eta = `expected by ${formatDay(times[3])}`;

  return {
    id: order.id,
    fictional: Boolean(order.fictional),
    items,
    piecesTotal,
    deliveryLabel: `Delivery · ${method} · paid by you`,
    deliveryPrice,
    deliveryFeeKnown: deliveryPrice > 0,
    total,
    status: STATUS[reached],
    summary: `${method} · ${!lagos && !delivered ? '24–48 hours · ' : ''}${eta}`,
    statusLine: delivered ? `Delivered ${deliveredOn}` : `${STATUS[reached]} · ${eta}`,
    details: detailsOf(order, method),
    placedLabel: `Placed ${sameLagosDay(at, now) ? 'today' : formatDay(at)}`,
    placedDate: `Placed ${formatDay(at)}`,
    steps,
    delivered,
    sameDay: lagos,
    eta,
  };
}

/** The visitor's test orders, newest first. With none, the demo account's
 *  past order, carrying the account holder's name when she has given one (and
 *  no name otherwise, so it never shows someone else's). */
export function allOrders(stored: unknown, holderName?: string | null): (StoredOrder & { fictional?: boolean })[] {
  const list = Array.isArray(stored) ? (stored as StoredOrder[]) : [];
  const real = list
    .filter((o) => o && typeof o.id === 'string')
    .slice()
    .sort((a, b) => (Date.parse(b.at) || 0) - (Date.parse(a.at) || 0));
  return real.length ? real : [{ ...demoOrder, name: holderName?.trim() || undefined }];
}
