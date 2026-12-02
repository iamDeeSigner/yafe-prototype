'use client';

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type FormEvent,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
  type SelectHTMLAttributes,
} from 'react';
import { flushSync } from 'react-dom';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp, type CartItem } from '@/context/AppContext';
import { formatPrice, getProductById } from '@/data/products';
import { getProductView } from '@/data/images';
import {
  DEFAULT_STATE,
  LAGOS_ONLY_NOTE,
  deliveryOptions,
  matchState,
  nigerianStates,
  orderUpdatesLine,
  paymentOptions,
  type DeliveryOption,
  type PaymentOption,
} from '@/data/checkout';
import { STORE_KEYS, pushItem, readList, readValue, type StoredOrder } from '@/lib/local-store';
import PreviewNote from '@/components/ui/PreviewNote';
import EmptyBag from '@/components/states/EmptyBag';
import PaymentFailed from '@/components/states/PaymentFailed';

// Figma "12 · Checkout" (desktop 39:627, phone 39:530), with the Mobbin
// layout notes applied:
// - Phone: the form comes first. The summary folds into one line ("Order
//   total · Show summary") and one "Place test order · ₦X" is pinned at the
//   bottom. Contact and address fold to one line with Edit once done.
// - Sections are numbered 1–4; the referral code sits behind "+ Add a
//   referral code".
// - Desktop: the form (640) on the left, the summary (448) pinned on the right.
// - Payment failed (?demo=payment-failed) shows at the top of this page, with
//   the order and the payment choices still here, and "Try again · ₦X".
// The Figma "Top bar" (logo + "Secure checkout") isn't repeated: the site
// header stays on every page, and in test mode nothing is secured.
//
// Best Practices pass:
// - What she types is kept for this tab (sessionStorage) through a reload,
//   leaving the page or a failed payment, and cleared once the order is
//   placed. A first visit starts from her newest test order's details.
// - Errors show after the first try; a field's error clears as she types and
//   is checked again when she leaves the field. A visible summary sits above
//   the Place button.
// - State is a picker (36 states and the FCT, Lagos first chosen). Outside
//   Lagos, same-day is switched off ("Lagos addresses only") and delivery
//   moves to 24–48 hours by itself.
// - One Place button at the end of the form on phones and desktop, so the
//   Tab order runs through the form to it.
//
// Test mode: payment methods are radio cards with no card or bank fields.
// "Place test order" saves the order in this browser (STORE_KEYS.orders),
// empties the bag and opens /account/orders/<id>?placed=1.

const FAILED_DEMO_HREF = '/checkout?demo=payment-failed';
const PHONE_QUERY = '(max-width: 1023px)';
/** This tab's checkout details (sessionStorage), until an order is placed. */
const DRAFT_KEY = 'yafe_checkout_draft';

type Fields = {
  email: string;
  phone: string;
  name: string;
  address: string;
  city: string;
  state: string;
  code: string;
};
type FieldName = keyof Fields;
type Errors = Partial<Record<FieldName, string>>;
type FoldKey = 'contact' | 'address';
type Draft = { fields: Fields; deliveryId: DeliveryOption['id']; paymentId: PaymentOption['id'] };

const SECTION_FIELDS: Record<FoldKey, FieldName[]> = {
  contact: ['email', 'phone'],
  address: ['name', 'address', 'city', 'state'],
};

/** The order as checkout saves it: StoredOrder plus the contact details. */
type CheckoutOrder = StoredOrder & {
  name: string;
  phone: string;
  referralCode?: string;
  delivery: StoredOrder['delivery'] & { state: string };
};

// Order of fields on the page, for focusing the first one to fix.
const FIELD_ORDER: FieldName[] = ['email', 'phone', 'name', 'address', 'city', 'state'];

const FIELD_LABELS: Record<FieldName, string> = {
  email: 'Email address',
  phone: 'Phone',
  name: 'Full name',
  address: 'Address',
  city: 'City',
  state: 'State',
  code: 'Referral code',
};

function checkField(name: FieldName, value: string): string | undefined {
  const v = value.trim();
  switch (name) {
    case 'email':
      if (!v) return 'Add your email address.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'That email doesn’t look right. Check it has an @ and a dot.';
      return undefined;
    case 'phone': {
      const digits = value.replace(/\D/g, '');
      if (!v) return 'Add a phone number for delivery updates.';
      if (digits.length < 10 || digits.length > 14) return 'Check the number, e.g. 0803 123 4567 or +234 803 123 4567.';
      return undefined;
    }
    case 'name':
      return v ? undefined : 'Add the name for the parcel.';
    case 'address':
      return v ? undefined : 'Add your street and house number.';
    case 'city':
      return v ? undefined : 'Add your city or town.';
    case 'state':
      return v ? undefined : 'Choose your state.';
    default:
      return undefined;
  }
}

function validate(f: Fields): Errors {
  const e: Errors = {};
  for (const name of FIELD_ORDER) {
    const message = checkField(name, f[name]);
    if (message) e[name] = message;
  }
  return e;
}

/** The errors with one field's message set, or removed when undefined. */
function withMessage(errors: Errors, name: FieldName, message: string | undefined): Errors {
  const next = { ...errors };
  if (message) next[name] = message;
  else delete next[name];
  return next;
}

const isLagos = (state: string) => state === 'Lagos';

/** Same-day is for Lagos addresses: anywhere else gets 24–48 hours. */
function deliveryFor(chosenId: DeliveryOption['id'], state: string): DeliveryOption {
  const chosen = deliveryOptions.find((o) => o.id === chosenId) ?? deliveryOptions[0];
  if (chosen.lagosOnly && !isLagos(state)) return deliveryOptions.find((o) => !o.lagosOnly) ?? chosen;
  return chosen;
}

function newOrderId(): string {
  const taken = new Set(readList<StoredOrder>(STORE_KEYS.orders).map((o) => o.id));
  let id = '';
  do {
    id = `YF-${Math.floor(10000 + Math.random() * 90000)}`;
  } while (taken.has(id));
  return id;
}

function readDraft(): Draft | null {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    const d = raw ? (JSON.parse(raw) as Partial<Draft>) : null;
    if (!d || typeof d !== 'object' || !d.fields || typeof d.fields !== 'object') return null;
    const f = d.fields as Partial<Record<FieldName, unknown>>;
    const text = (k: FieldName) => (typeof f[k] === 'string' ? (f[k] as string) : '');
    return {
      fields: {
        email: text('email'),
        phone: text('phone'),
        name: text('name'),
        address: text('address'),
        city: text('city'),
        state: matchState(text('state')) ?? DEFAULT_STATE,
        code: text('code'),
      },
      deliveryId: deliveryOptions.some((o) => o.id === d.deliveryId) ? (d.deliveryId as DeliveryOption['id']) : deliveryOptions[0].id,
      paymentId: paymentOptions.some((o) => o.id === d.paymentId) ? (d.paymentId as PaymentOption['id']) : paymentOptions[0].id,
    };
  } catch {
    return null;
  }
}

function writeDraft(draft: Draft | null) {
  try {
    if (draft) sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    else sessionStorage.removeItem(DRAFT_KEY);
  } catch {
    // Storage off: the form still works for this visit.
  }
}

/** Where checkout starts: this tab's draft, else her newest test order's
 *  details (and her signed-in email), else blank with Lagos. The form only
 *  shows once the bag has loaded in the browser, so reading storage here
 *  never changes the server's HTML. */
function startingDraft(): Draft {
  const blank: Draft = {
    fields: { email: '', phone: '', name: '', address: '', city: '', state: DEFAULT_STATE, code: '' },
    deliveryId: deliveryOptions[0].id,
    paymentId: paymentOptions[0].id,
  };
  if (typeof window === 'undefined') return blank;
  const draft = readDraft();
  if (draft) return draft;

  const account = readValue<{ email?: string } | null>(STORE_KEYS.account, null);
  const newest = readList<StoredOrder>(STORE_KEYS.orders).reduce<StoredOrder | null>(
    (latest, o) => (o && typeof o.at === 'string' && (!latest || o.at > latest.at) ? o : latest),
    null,
  );
  const state = matchState(newest?.delivery?.state) ?? DEFAULT_STATE;
  return {
    ...blank,
    fields: {
      ...blank.fields,
      email: account?.email ?? newest?.email ?? '',
      phone: newest?.phone ?? '',
      name: newest?.name ?? '',
      address: newest?.delivery?.address ?? '',
      city: newest?.delivery?.city ?? '',
      state,
    },
  };
}

/** Keep `anchor` where it is on screen while the layout above it changes. */
function holdPosition(anchor: Element | null, change: () => void) {
  const before = anchor?.getBoundingClientRect().top;
  flushSync(change);
  if (anchor && before !== undefined) {
    const delta = anchor.getBoundingClientRect().top - before;
    if (Math.abs(delta) > 1) window.scrollBy({ top: delta, behavior: 'instant' });
  }
}

export default function CheckoutView({ demo }: { demo?: string }) {
  const router = useRouter();
  const { cartItems, cartTotal, clearCart, hydrated } = useApp();
  const failed = demo === 'payment-failed';

  const [start] = useState(startingDraft);
  const [fields, setFields] = useState<Fields>(start.fields);
  // Her delivery choice; outside Lagos, same-day gives way to 24–48 hours.
  const [deliveryId, setDeliveryId] = useState<DeliveryOption['id']>(start.deliveryId);
  const [paymentId, setPaymentId] = useState<PaymentOption['id']>(start.paymentId);
  const [errors, setErrors] = useState<Errors>({});
  const [tried, setTried] = useState(false);
  const [alert, setAlert] = useState('');
  const [status, setStatus] = useState('');
  const [placedId, setPlacedId] = useState<string | null>(null);
  // Phone: sections that start complete (a saved draft or her last order)
  // start folded to one line.
  const [folded, setFolded] = useState<Record<FoldKey, boolean>>(() => {
    if (typeof window === 'undefined' || !window.matchMedia(PHONE_QUERY).matches) return { contact: false, address: false };
    const found = validate(start.fields);
    return {
      contact: SECTION_FIELDS.contact.every((n) => !found[n]),
      address: SECTION_FIELDS.address.every((n) => !found[n]),
    };
  });
  const [codeOpen, setCodeOpen] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const paymentRef = useRef<HTMLElement>(null);

  const delivery = deliveryFor(deliveryId, fields.state);
  const payment = paymentOptions.find((o) => o.id === paymentId) ?? paymentOptions[0];

  // Keep what she's typed for this tab, until the order is placed.
  useEffect(() => {
    if (!placedId) writeDraft({ fields, deliveryId, paymentId });
  }, [fields, deliveryId, paymentId, placedId]);

  const setValue = (name: FieldName, value: string) => {
    setFields((f) => ({ ...f, [name]: value }));
    // Her fix clears the message straight away; it's checked again on leaving the field.
    if (errors[name]) setErrors((prev) => withMessage(prev, name, undefined));
  };

  const set = (name: FieldName) => (e: ChangeEvent<HTMLInputElement>) => setValue(name, e.target.value);

  const recheck = (name: FieldName) => (e: FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (!tried) return;
    const message = checkField(name, e.target.value);
    setErrors((prev) => withMessage(prev, name, message));
  };

  const chooseState = (e: ChangeEvent<HTMLSelectElement>) => {
    const state = e.target.value;
    const before = deliveryFor(deliveryId, fields.state);
    const after = deliveryFor(deliveryId, state);
    setValue('state', state);
    if (before.id !== after.id) {
      setStatus(
        isLagos(state)
          ? 'Delivery is back to same-day.'
          : 'Delivery changed to 24–48 hours. Same-day is for Lagos addresses only.',
      );
    }
  };

  // Phone: when she leaves a finished section, it folds to one line.
  const foldWhenDone = (key: FoldKey) => (e: FocusEvent<HTMLElement>) => {
    const next = e.relatedTarget as Element | null;
    if (e.currentTarget.contains(next)) return;
    if (!window.matchMedia(PHONE_QUERY).matches) return;
    const found = validate(fields);
    if (SECTION_FIELDS[key].some((n) => found[n])) return;
    holdPosition(next ?? e.currentTarget.nextElementSibling, () => setFolded((f) => ({ ...f, [key]: true })));
  };

  const unfold = (key: FoldKey) => {
    flushSync(() => setFolded((f) => ({ ...f, [key]: false })));
    document.getElementById(`co-${SECTION_FIELDS[key][0]}`)?.focus();
  };

  /** Open the field's section if it's folded, then go to the field. */
  const goToField = (name: FieldName) => {
    flushSync(() =>
      setFolded((f) => ({
        contact: f.contact && !SECTION_FIELDS.contact.includes(name),
        address: f.address && !SECTION_FIELDS.address.includes(name),
      })),
    );
    document.getElementById(`co-${name}`)?.focus();
  };

  const goToPayment = () => {
    const first = paymentRef.current?.querySelector<HTMLInputElement>('input:checked, input');
    paymentRef.current?.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    first?.focus({ preventScroll: true });
  };

  const openCode = () => {
    flushSync(() => setCodeOpen(true));
    document.getElementById('co-code')?.focus();
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTried(true);
    const found = validate(fields);
    setErrors(found);
    const first = FIELD_ORDER.find((k) => found[k]);
    if (first) {
      const count = Object.keys(found).length;
      setAlert(`Check ${count === 1 ? 'the highlighted field' : `the ${count} highlighted fields`} before placing your order.`);
      // Open any folded section that needs fixing, then go to the first field.
      flushSync(() =>
        setFolded((f) => ({
          contact: f.contact && !SECTION_FIELDS.contact.some((n) => found[n]),
          address: f.address && !SECTION_FIELDS.address.some((n) => found[n]),
        })),
      );
      document.getElementById(`co-${first}`)?.focus();
      return;
    }

    const id = newOrderId();
    const order: CheckoutOrder = {
      id,
      at: new Date().toISOString(),
      email: fields.email.trim(),
      name: fields.name.trim(),
      phone: fields.phone.trim(),
      ...(fields.code.trim() ? { referralCode: fields.code.trim() } : {}),
      items: cartItems.map((item) => ({
        productId: item.id,
        size: item.size,
        color: getProductById(item.id)?.colors[0],
        quantity: item.quantity,
        price: item.price,
      })),
      // No delivery fees in the plan yet: 0 means "fee to confirm", not free.
      delivery: {
        method: delivery.label,
        price: 0,
        address: fields.address.trim(),
        city: fields.city.trim(),
        state: fields.state,
      },
      payment: { method: payment.label, test: true },
      total: cartTotal,
    };
    pushItem<CheckoutOrder>(STORE_KEYS.orders, order);
    writeDraft(null);
    setPlacedId(id);
    setAlert('');
    clearCart();
    router.push(`/account/orders/${id}?placed=1`);
  };

  if (placedId) {
    return (
      <div className="container-site flex min-h-[60vh] flex-col justify-center gap-4 py-16">
        <h1 className="t-h2 text-ink">Test order {placedId} placed</h1>
        <p className="t-body text-muted">Nothing was charged. Opening your order now…</p>
        <Link href={`/account/orders/${placedId}?placed=1`} className="btn btn-text self-start">
          Open your order
        </Link>
      </div>
    );
  }

  if (!hydrated) {
    return (
      <div className="container-site min-h-[70vh] py-8 lg:py-16" aria-busy="true">
        <p className="sr-only">Loading your bag…</p>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="flex min-h-[calc(100svh-67px)] flex-col justify-center lg:min-h-[calc(100svh-93px)]">
        <EmptyBag />
      </div>
    );
  }

  const fieldProps = (name: FieldName) => ({
    id: `co-${name}`,
    name,
    value: fields[name],
    onChange: set(name),
    onBlur: recheck(name),
    error: errors[name],
  });

  const total = formatPrice(cartTotal);
  const action = failed ? 'Try again' : 'Place test order';
  const toFix = tried ? FIELD_ORDER.filter((k) => errors[k]) : [];
  const inLagos = isLagos(fields.state);
  const wrongSizeLine = (
    <p className="t-small text-ink">
      Wrong size?{' '}
      <Link href="/help#returns" className="link-quiet">
        Message us with your order number
      </Link>{' '}
      and we&apos;ll help.
    </p>
  );

  return (
    <div className="container-site pt-8 lg:py-16">
      <form
        noValidate
        onSubmit={onSubmit}
        className="lg:grid lg:grid-cols-[minmax(0,640px)_minmax(320px,448px)] lg:items-start lg:gap-x-[clamp(40px,5.5vw,80px)]"
      >
        <div className="flex flex-col gap-8 lg:col-start-1 lg:row-start-1 lg:gap-10">
          <h1 className="t-h1 text-ink">Checkout</h1>

          <p className="sr-only" role="alert">
            {alert}
          </p>
          <p className="sr-only" role="status">
            {status}
          </p>

          {failed && (
            <PaymentFailed
              onPayAnotherWay={goToPayment}
              note={<PreviewNote onTint>Test mode: this is how a failed payment looks. Nothing was charged.</PreviewNote>}
            />
          )}

          {/* Phone: the summary folded to one line. */}
          <div className="rounded-lg border border-line bg-white lg:hidden">
            <button
              type="button"
              aria-expanded={summaryOpen}
              aria-controls="co-summary-phone"
              onClick={() => setSummaryOpen((o) => !o)}
              className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-3 text-left"
            >
              <span className="flex flex-col">
                <span className="t-small text-muted">Order total</span>
                <span className="t-price text-ink">{total} + delivery</span>
              </span>
              <span className="t-small flex items-center gap-1.5 text-cobalt">
                {summaryOpen ? 'Hide summary' : 'Show summary'}
                <span aria-hidden="true" className={`inline-block transition-transform duration-200 ${summaryOpen ? 'rotate-180' : ''}`}>
                  ▾
                </span>
              </span>
            </button>
            <div id="co-summary-phone" hidden={!summaryOpen} className="flex flex-col gap-4 border-t border-line p-4">
              <SummaryDetails items={cartItems} total={total} deliveryLabel={delivery.label} />
              <p className="t-small text-muted">{orderUpdatesLine}</p>
              {wrongSizeLine}
            </div>
          </div>

          <Section
            n={1}
            id="contact"
            title="Contact"
            folded={folded.contact}
            summary={`${fields.email.trim()} · ${fields.phone.trim()}`}
            onEdit={() => unfold('contact')}
            onBlur={foldWhenDone('contact')}
          >
            <TextField label="Email address" type="email" autoComplete="email" placeholder="you@example.com" {...fieldProps('email')} />
            <TextField
              label="Phone (for delivery updates)"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+234 …"
              {...fieldProps('phone')}
            />
          </Section>

          <Section
            n={2}
            id="address"
            title="Delivery address"
            folded={folded.address}
            summary={[fields.name, fields.address, fields.city, fields.state].map((s) => s.trim()).join(', ')}
            onEdit={() => unfold('address')}
            onBlur={foldWhenDone('address')}
          >
            <TextField label="Full name" autoComplete="name" placeholder="As it should appear on the parcel" {...fieldProps('name')} />
            <TextField label="Address" autoComplete="address-line1" placeholder="Street and house number" {...fieldProps('address')} />
            <TextField label="City or town" autoComplete="address-level2" placeholder={inLagos ? 'e.g. Ikeja' : 'e.g. Port Harcourt'} {...fieldProps('city')} />
            <SelectField
              id="co-state"
              name="state"
              label="State"
              autoComplete="address-level1"
              value={fields.state}
              onChange={chooseState}
              onBlur={recheck('state')}
              error={errors.state}
              hint={
                inLagos
                  ? 'Same-day delivery is for Lagos addresses only.'
                  : 'Outside Lagos, delivery takes 24–48 hours. Same-day is for Lagos addresses only.'
              }
            >
              {nigerianStates.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </SelectField>
          </Section>

          <Section n={3} id="delivery" title="Delivery">
            <div role="radiogroup" aria-labelledby="co-delivery-h" className="flex flex-col gap-3.5">
              {deliveryOptions.map((o) => {
                const off = o.lagosOnly && !inLagos;
                return (
                  <RadioCard
                    key={o.id}
                    id={`co-delivery-${o.id}`}
                    name="delivery"
                    value={o.id}
                    checked={delivery.id === o.id}
                    disabled={off}
                    onChange={() => setDeliveryId(o.id)}
                    title={o.label}
                    detail={off ? LAGOS_ONLY_NOTE : o.detail}
                  />
                );
              })}
            </div>
            <PreviewNote>Delivery fees come with our delivery partner.</PreviewNote>
          </Section>

          <Section n={4} id="payment" title="Payment" sectionRef={paymentRef}>
            <div role="radiogroup" aria-labelledby="co-payment-h" className="flex flex-col gap-3.5">
              {paymentOptions.map((o) => (
                <RadioCard
                  key={o.id}
                  id={`co-payment-${o.id}`}
                  name="payment"
                  value={o.id}
                  checked={paymentId === o.id}
                  onChange={() => setPaymentId(o.id)}
                  title={o.label}
                  detail={o.detail}
                />
              ))}
            </div>
            <PreviewNote>
              Test mode: pick any method. No card or bank details are asked for.
              {!failed && (
                <>
                  {' '}
                  <Link href={FAILED_DEMO_HREF} className="link-quiet text-ink">
                    Try the failed-payment screen
                  </Link>
                </>
              )}
            </PreviewNote>
            {codeOpen || fields.code ? (
              <TextField
                label="Referral code"
                autoComplete="off"
                autoCapitalize="characters"
                placeholder="Got a code from a friend? Add it here."
                hint={fields.code.trim() ? 'Codes are checked once payments go live. In test mode no credit comes off.' : undefined}
                {...fieldProps('code')}
              />
            ) : (
              <button type="button" onClick={openCode} aria-expanded={false} className="btn btn-text self-start">
                + Add a referral code
              </button>
            )}
          </Section>
        </div>

        {/* One order button at the end of the form. Phone: pinned to the
            bottom while the form scrolls; its right side stays clear of the
            Quality launcher. */}
        <div className="sticky bottom-0 z-20 -mx-[var(--gutter)] mt-10 border-t border-line bg-paper pb-[max(12px,env(safe-area-inset-bottom))] pl-[var(--gutter)] pr-[var(--quality-clear)] pt-3 lg:static lg:col-start-1 lg:row-start-2 lg:mx-0 lg:border-0 lg:bg-transparent lg:p-0">
          {toFix.length > 0 && (
            <p className="field-error mb-2.5">
              Check {toFix.length === 1 ? 'one field' : `${toFix.length} fields`} before placing your order:{' '}
              {toFix.map((name, i) => (
                <span key={name}>
                  {i > 0 && ', '}
                  <button type="button" onClick={() => goToField(name)} className="underline underline-offset-2">
                    {FIELD_LABELS[name]}
                  </button>
                </span>
              ))}
              .
            </p>
          )}
          <button type="submit" className="btn btn-primary btn-block h-auto flex-col gap-1 py-2.5 lg:min-h-[52px] lg:flex-row lg:gap-2">
            <span>{action}</span>
            <span aria-hidden="true" className="hidden lg:inline">
              ·
            </span>
            <span className="t-small normal-case tracking-normal lg:text-[14px]">{total} + delivery</span>
          </button>
          <div className="mt-2">
            <PreviewNote>Test mode: no payment is taken.</PreviewNote>
          </div>
        </div>

        {/* Desktop: the summary, pinned while the form scrolls. It comes
            after the Place button in the page, so Tab goes from the last
            field to the button. */}
        <aside
          aria-labelledby="co-summary"
          className="hidden flex-col gap-4 rounded-lg border border-line bg-white p-6 lg:sticky lg:top-[120px] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:flex"
        >
          <h2 id="co-summary" className="t-h3 text-ink">
            Order summary
          </h2>
          <SummaryDetails items={cartItems} total={total} deliveryLabel={delivery.label} />
          <p className="t-small text-muted">{orderUpdatesLine}</p>
          {wrongSizeLine}
        </aside>
      </form>
    </div>
  );
}

/** Items, subtotal, delivery and total (Figma "Order summary"). */
function SummaryDetails({ items, total, deliveryLabel }: { items: CartItem[]; total: string; deliveryLabel: string }) {
  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col gap-4">
        {items.map((item) => {
          const colour = getProductById(item.id)?.colors[0];
          return (
            <li key={`${item.id}-${item.size}`} className="flex items-center gap-3">
              <div className="relative h-[72px] w-14 shrink-0 overflow-hidden rounded-md bg-wall">
                <Image src={getProductView(item.id, 'front')} alt="" fill sizes="56px" className="object-cover object-[50%_42%]" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="t-body text-ink">{item.name}</p>
                <p className="t-small text-muted">
                  {colour ? `${colour} · ` : ''}
                  {item.size} · ×{item.quantity}
                </p>
              </div>
              <p className="t-price shrink-0 text-ink">{formatPrice(item.price * item.quantity)}</p>
            </li>
          );
        })}
      </ul>
      <div className="t-body flex items-start justify-between gap-4 text-ink">
        <p>Subtotal</p>
        <p>{total}</p>
      </div>
      <div className="flex items-start justify-between gap-4">
        <p className="t-body text-ink">Delivery</p>
        <p className="t-small text-right text-muted">
          {deliveryLabel}
          <br />
          Fee to confirm
        </p>
      </div>
      <div className="flex items-start justify-between gap-4 text-ink">
        <p className="t-body-lg">Total</p>
        <p className="t-price text-right">{total} + delivery</p>
      </div>
    </div>
  );
}

/** A numbered checkout section. Contact and address fold to one line on phones. */
function Section({
  n,
  id,
  title,
  folded = false,
  summary,
  onEdit,
  onBlur,
  sectionRef,
  children,
}: {
  n: number;
  id: string;
  title: string;
  folded?: boolean;
  summary?: string;
  onEdit?: () => void;
  onBlur?: (e: FocusEvent<HTMLElement>) => void;
  sectionRef?: Ref<HTMLElement>;
  children: ReactNode;
}) {
  const headingId = `co-${id}-h`;
  return (
    <section ref={sectionRef} aria-labelledby={headingId} onBlur={onBlur} className="flex scroll-mt-28 flex-col gap-3.5">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id={headingId} className="t-h3 text-ink">
          <span className="mr-3 text-muted tabular-nums">{n}</span>
          {title}
        </h2>
        {folded && onEdit && (
          <button type="button" onClick={onEdit} className="btn btn-text -my-3 shrink-0" aria-label={`Edit ${title.toLowerCase()}`}>
            Edit
          </button>
        )}
      </div>
      {folded ? <p className="t-small -mt-1.5 break-words text-muted">{summary}</p> : children}
    </section>
  );
}

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> & {
  id: string;
  label: string;
  error?: string;
  hint?: string;
};

function describedBy(id: string, hint?: string, error?: string) {
  return [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(' ') || undefined;
}

/** Figma "Text field" (35:35): label above, input below. */
function TextField({ id, label, error, hint, ...input }: TextFieldProps) {
  return (
    <div className="field">
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <input id={id} className="input py-4" aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, hint, error)} {...input} />
      {hint && (
        <p id={`${id}-hint`} className="field-hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}

type SelectFieldProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'> & {
  id: string;
  label: string;
  error?: string;
  hint?: string;
};

/** The text field's look, with a native picker (the phone's own list). */
function SelectField({ id, label, error, hint, children, ...select }: SelectFieldProps) {
  return (
    <div className="field">
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          className="input cursor-pointer appearance-none py-4"
          // Room for the ▾ (.input's own padding outranks utilities).
          style={{ paddingRight: 44 }}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, hint, error)}
          {...select}
        >
          {children}
        </select>
        <span aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[12px] text-muted">
          ▾
        </span>
      </div>
      {hint && (
        <p id={`${id}-hint`} className="field-hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}

/** Figma "Radio option" (35:62): a real radio inside a card. */
function RadioCard({
  id,
  name,
  value,
  checked,
  disabled = false,
  onChange,
  title,
  detail,
}: {
  id: string;
  name: string;
  value: string;
  checked: boolean;
  disabled?: boolean;
  onChange: () => void;
  title: string;
  detail: string;
}) {
  return (
    <label htmlFor={id} className={`radio-card ${disabled ? 'cursor-not-allowed! bg-transparent!' : ''}`}>
      <input id={id} type="radio" name={name} value={value} checked={checked} disabled={disabled} onChange={onChange} />
      <span className={`radio-dot ${disabled ? 'border-line!' : ''}`} aria-hidden="true" />
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className={`t-body ${disabled ? 'text-muted' : 'text-ink'}`}>{title}</span>
        <span className="t-small text-muted">{detail}</span>
      </span>
    </label>
  );
}
