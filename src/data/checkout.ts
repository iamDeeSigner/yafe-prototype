// Checkout choices (Figma "12 · Checkout"). Delivery follows the business
// plan: same-day in Lagos, 24–48 hours nationwide, paid by the customer
// (slides 14 and 26). The plan gives no delivery fees and no same-day
// cut-off time, so neither is shown: both are "to confirm", and the fees
// come with the delivery partner.
// Payment runs in test mode (see docs/site/STATUS-site-build.md, "Gaps", "payments"): the
// customer picks a method, no card or bank details are asked for and
// nothing is charged. The provider is "to confirm" in the plan.

export type DeliveryOption = {
  id: 'same-day-lagos' | 'nationwide';
  /** Shown on the radio card and saved on the order. */
  label: string;
  detail: string;
  /** Only for addresses in Lagos. */
  lagosOnly: boolean;
};

export const deliveryOptions: DeliveryOption[] = [
  {
    id: 'same-day-lagos',
    label: 'Same-day · Lagos',
    detail: 'Order early, get it today. Cut-off time to confirm.',
    lagosOnly: true,
  },
  {
    id: 'nationwide',
    label: '24–48 hours · rest of Nigeria',
    detail: 'To any address in Nigeria.',
    lagosOnly: false,
  },
];

/** Shown on the same-day card when the address isn't in Lagos. */
export const LAGOS_ONLY_NOTE = 'Lagos addresses only';

/** The state checkout starts on: most orders are in Lagos (plan). */
export const DEFAULT_STATE = 'Lagos';

/** Nigeria's 36 states and the FCT, for the State picker. */
export const nigerianStates = [
  'Abia',
  'Abuja (FCT)',
  'Adamawa',
  'Akwa Ibom',
  'Anambra',
  'Bauchi',
  'Bayelsa',
  'Benue',
  'Borno',
  'Cross River',
  'Delta',
  'Ebonyi',
  'Edo',
  'Ekiti',
  'Enugu',
  'Gombe',
  'Imo',
  'Jigawa',
  'Kaduna',
  'Kano',
  'Katsina',
  'Kebbi',
  'Kogi',
  'Kwara',
  'Lagos',
  'Nasarawa',
  'Niger',
  'Ogun',
  'Ondo',
  'Osun',
  'Oyo',
  'Plateau',
  'Rivers',
  'Sokoto',
  'Taraba',
  'Yobe',
  'Zamfara',
] as const;

/** The state as the picker names it, from free text ("Lagos State", "FCT"). */
export function matchState(text: string | undefined | null): string | null {
  if (!text) return null;
  const t = text.trim().toLowerCase().replace(/\s+state$/, '');
  if (!t) return null;
  if (t === 'fct' || t === 'abuja' || t.includes('federal capital')) return 'Abuja (FCT)';
  return nigerianStates.find((s) => s.toLowerCase() === t) ?? null;
}

export type PaymentOption = {
  id: 'card' | 'bank-transfer' | 'ussd';
  label: string;
  detail: string;
};

export const paymentOptions: PaymentOption[] = [
  { id: 'card', label: 'Card', detail: 'Payment provider to confirm' },
  { id: 'bank-transfer', label: 'Bank transfer', detail: 'To confirm' },
  { id: 'ussd', label: 'USSD', detail: 'To confirm' },
];

/** Figma's order-updates line, made true for now: neither email nor
 *  WhatsApp is connected yet (see docs/site/STATUS-site-build.md, "Gaps"). */
export const orderUpdatesLine = 'We’ll send order updates by email and WhatsApp once they’re connected.';
