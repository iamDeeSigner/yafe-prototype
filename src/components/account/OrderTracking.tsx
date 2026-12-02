'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { formatPrice } from '@/data/products';
import { isWhatsappLive, whatsappHref } from '@/data/site';
import { STORE_KEYS, type StoredOrder } from '@/lib/local-store';
import PreviewNote from '@/components/ui/PreviewNote';
import StateScreen from '@/components/states/StateScreen';
import { firstName, knownName, type Account, type SignUp } from './holder';
import { allOrders, toOrderView, type OrderView } from './orders';
import { useNow } from './useNow';
import { useStored } from './useStored';

// Figma "Account · Order tracking": desktop 65:3289, phone 65:3181. Reads the
// test orders checkout saves in this browser or, while there are none, the
// demo account's past order (fictional, no label: src/data/account.ts).
// Progress is worked out from the time the order was placed.
// Mobbin pass (docs/site/MOBBIN-NOTES.md, #9): steps joined by a line,
// help starting from the order, a Delivery details block, and "How did it
// fit?" only once the order counts as delivered.
// Best Practices pass: after "Place test order", checkout opens this page with
// ?placed=1, and a thank-you block (Insiders welcome style) leads the page
// for her own test orders.

// "Something wrong?" list: each opens WhatsApp with the order number and the
// problem filled in. Until the line opens, each goes to the Help topic for it.
function problems(id: string, delivered: boolean) {
  const list = [
    {
      label: 'Wrong size',
      message: `Hi YAFE, order ${id}: it's the wrong size.`,
      help: '/help#returns',
    },
    {
      label: 'Late',
      message: `Hi YAFE, order ${id} hasn't arrived yet.`,
      help: '/help#delivery',
    },
    {
      label: 'Damaged',
      message: `Hi YAFE, order ${id} arrived damaged.`,
      help: '/help#contact',
    },
    {
      label: 'Return or exchange',
      message: `Hi YAFE, I'd like to return or exchange from order ${id}.`,
      help: '/help#returns',
    },
  ];
  // Once it's delivered, "Late" no longer applies.
  return delivered ? list.filter((p) => p.label !== 'Late') : list;
}

export default function OrderTracking({ id }: { id: string }) {
  const stored = useStored<StoredOrder[]>(STORE_KEYS.orders);
  const account = useStored<Account>(STORE_KEYS.account);
  const signups = useStored<SignUp[]>(STORE_KEYS.signups);
  const now = useNow();
  const justPlaced = useSearchParams().get('placed') === '1';

  if (stored === undefined) return <div className="min-h-[calc(100svh-67px)]" aria-busy="true" />;

  const name = knownName(account, signups, stored);
  const order = allOrders(stored, name).find((o) => o.id.toLowerCase() === id.toLowerCase());

  if (!order) {
    return (
      <div className="flex min-h-[calc(100svh-67px)] items-center lg:block lg:min-h-0">
        <StateScreen
          illustration="shopping-bag.png"
          title="We can't find that order"
          body={
            <p>
              {`Order ${id} isn't in this browser. Test orders are kept in the browser they were placed in, so try the one you checked out on.`}
            </p>
          }
        >
          <Link href="/account#orders" className="btn btn-primary w-full lg:w-auto">
            Back to your orders{' '}
            <span className="btn-arrow" aria-hidden="true">
              →
            </span>
          </Link>
          <Link href="/help#contact" className="btn btn-text -my-[15px] lg:my-0">
            Get help
          </Link>
        </StateScreen>
      </div>
    );
  }

  const view = toOrderView(order, now);
  const live = isWhatsappLive();
  // The thank-you only for her own test orders, never the demo account's.
  const thanks = justPlaced && !view.fictional;
  const Status = thanks ? 'h2' : 'h1';

  return (
    <div>
      {thanks && <PlacedThanks view={view} name={order.name?.trim() || name} live={live} />}

      {/* Order */}
      <header className="container-site flex flex-col items-start gap-2 pb-8 pt-8 lg:pb-16 lg:pt-16">
        <Link href="/account#orders" className="btn btn-text -my-[15px]">
          All orders
        </Link>
        <p className="t-eyebrow text-coral-deep">Order {view.id}</p>
        <Status className={thanks ? 't-h2' : 't-h1'}>{view.status}</Status>
        <p className="t-body-lg text-muted">{view.summary}</p>
      </header>

      {/* Progress: dots joined by a line, cobalt up to the current step, grey after */}
      <section aria-label="Progress" className="container-site pb-8 lg:pb-16">
        <ol className="flex flex-col lg:flex-row">
          {view.steps.map((step, i) => {
            const next = view.steps[i + 1];
            return (
              <li
                key={step.label}
                aria-current={step.state === 'now' ? 'step' : undefined}
                className="relative flex items-start gap-3 pb-6 last:pb-0 lg:flex-1 lg:flex-col lg:pb-0"
              >
                {next && (
                  <span
                    aria-hidden="true"
                    className={`absolute left-[7px] top-[26px] -bottom-[2px] w-0.5 rounded-full lg:bottom-auto lg:left-5 lg:right-1 lg:top-[7px] lg:h-0.5 lg:w-auto ${
                      next.state === 'next' ? 'bg-line' : 'bg-cobalt'
                    }`}
                  />
                )}
                <span
                  aria-hidden="true"
                  className={`mt-[6px] size-4 shrink-0 rounded-full border-2 border-cobalt lg:mt-0 ${
                    step.state === 'next' ? 'bg-paper' : 'bg-cobalt'
                  } ${step.state === 'now' ? 'shadow-[0_0_0_4px_var(--mist)]' : ''}`}
                />
                <div className="flex flex-col gap-0.5 lg:pr-6">
                  <p className={`t-body-lg ${step.state === 'next' ? 'text-muted' : 'text-ink'}`}>
                    {step.label}
                    <span className="sr-only">
                      {step.state === 'done' ? ', done' : step.state === 'now' ? ', now' : ', still to come'}
                    </span>
                  </p>
                  <p className="t-small text-muted">{step.detail}</p>
                </div>
              </li>
            );
          })}
        </ol>
        <PreviewNote className="mt-6">
          Progress is worked out from the time the order was placed. Live tracking comes with our delivery partner.
        </PreviewNote>
      </section>

      {/* WhatsApp updates, and help that starts from the order */}
      <section aria-label="Updates and help" className="bg-mist">
        <div className="container-site flex flex-col gap-6 py-8 lg:flex-row lg:items-center lg:gap-16 lg:py-16">
          <div className="flex flex-col gap-1 lg:flex-1">
            <p className="t-body-lg">Updates on WhatsApp{live ? ' · On' : ''}</p>
            <p className="t-small text-ink">
              {live
                ? 'We message you when it leaves and when it arrives.'
                : 'Once our WhatsApp line opens with the launch, we message you when it leaves and when it arrives.'}
            </p>
          </div>
          <div className="flex flex-col gap-2 lg:flex-1">
            <p id="order-help-title" className="t-small text-ink">
              Something wrong with this order?
            </p>
            <ul aria-labelledby="order-help-title" className="flex flex-wrap gap-2">
              {problems(view.id, view.delivered).map((p) => (
                <li key={p.label}>
                  <Link href={live ? whatsappHref(p.message) : p.help} className="chip">
                    {p.label}
                  </Link>
                </li>
              ))}
            </ul>
            {!live && (
              <p className="t-small text-ink">Each one opens the help for it, until our WhatsApp line opens.</p>
            )}
            <Link
              href={whatsappHref(`Hi YAFE, a question about order ${view.id}.`)}
              className="btn btn-text -my-[15px] self-start"
            >
              Ask about this order <span className="btn-arrow" aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* In this order */}
      <section aria-labelledby="items-title" className="container-site flex flex-col gap-4 py-8 lg:py-16">
        <h2 id="items-title" className="t-h3">
          In this order
        </h2>
        <ul className="flex flex-col gap-4">
          {view.items.map((it) => (
            <li key={it.key} className="flex items-center gap-4">
              <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-wall">
                {it.image && <Image src={it.image} alt="" fill sizes="64px" className="object-cover" />}
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <p className="t-body">
                  <Link href={`/shop/${it.productId}`} className="-my-2.5 inline-block py-2.5 hover:underline">
                    {it.name}
                  </Link>
                </p>
                <p className="t-small text-muted">
                  {[it.color, `size ${it.size}`, it.quantity > 1 ? `${it.quantity} pieces` : null]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </div>
              <p className="t-price shrink-0">{formatPrice(it.price * it.quantity)}</p>
            </li>
          ))}
        </ul>
        <dl className="flex flex-col gap-4">
          <div className="t-small flex justify-between gap-4">
            <dt className="text-muted">Pieces</dt>
            <dd>{formatPrice(view.piecesTotal)}</dd>
          </div>
          <div className="t-small flex justify-between gap-4">
            <dt className="text-muted">{view.deliveryLabel}</dt>
            <dd>{view.deliveryFeeKnown ? formatPrice(view.deliveryPrice) : 'Fee to confirm'}</dd>
          </div>
          <div className="flex items-start justify-between gap-4">
            <dt className="t-body-lg">{view.deliveryFeeKnown ? 'Total' : 'Total before delivery'}</dt>
            <dd className="t-price">{formatPrice(view.total)}</dd>
          </div>
        </dl>
      </section>

      {/* Delivery details, as chosen at checkout */}
      <section aria-labelledby="details-title" className="container-site flex flex-col gap-4 pb-8 lg:pb-16">
        <h2 id="details-title" className="t-h3">
          Delivery details
        </h2>
        <dl className="grid gap-4 border-t border-line pt-4 lg:grid-cols-3 lg:gap-8">
          <div className="flex flex-col gap-1">
            <dt className="t-small text-muted">Deliver to</dt>
            <dd className="t-body">
              {view.details.deliverTo.length > 0 ? (
                view.details.deliverTo.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))
              ) : (
                <span className="block">No address given</span>
              )}
            </dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="t-small text-muted">Delivery option</dt>
            <dd className="t-body">{view.details.method}</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="t-small text-muted">Payment</dt>
            <dd className="t-body">{view.details.payment}</dd>
          </div>
        </dl>
        {!view.delivered && <p className="t-small text-muted">We&apos;ll ask how it fits once it arrives.</p>}
      </section>

      {/* Rate your fit: only once the order counts as delivered */}
      {view.delivered && (
        <section aria-labelledby="rate-title" className="bg-blush-soft">
          <div className="container-site flex flex-col items-start gap-2 py-8 lg:py-16">
            <h2 id="rate-title" className="t-h3">
              How did it fit?
            </h2>
            <p className="t-small text-muted">
              It&apos;s arrived: rate the fit. It sharpens the fit notes for every woman who shops after you.
            </p>
            <Link href={`/rate-your-fit?order=${encodeURIComponent(view.id)}`} className="btn btn-text -my-[15px]">
              Rate your fit{' '}
              <span className="btn-arrow" aria-hidden="true">
                →
              </span>
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}

/** The thank-you after "Place test order" (?placed=1), in the Insiders
 *  welcome style: mist ground, the shopping-bag illustration, what happens
 *  next, and the test-mode note. */
function PlacedThanks({ view, name, live }: { view: OrderView; name: string | null; live: boolean }) {
  const first = name ? firstName(name) : '';
  const pieces = view.items.reduce((n, it) => n + it.quantity, 0);
  const next = [
    `We pack your ${pieces === 1 ? 'piece' : 'pieces'}.`,
    `${view.sameDay ? 'A rider' : 'A courier'} brings it to you, ${view.eta}.`,
    live ? 'We message you on WhatsApp when it leaves and when it arrives.' : 'Each step shows on this page as it happens.',
    'Once it’s with you, tell us how it fits.',
  ];

  return (
    <section aria-labelledby="thanks-title" className="bg-mist">
      <div className="container-site grid items-center gap-6 py-8 lg:grid-cols-[1fr_320px] lg:gap-16 lg:py-16">
        <div className="flex flex-col items-start gap-3">
          <div className="flex w-full items-start justify-between gap-4">
            <div className="flex flex-col gap-3">
              <p className="t-eyebrow text-cobalt">Test order placed</p>
              <h1 id="thanks-title" className="t-h1 text-ink">
                {first ? (
                  <>
                    <span className="whitespace-nowrap">Thank you,</span> {first}.
                  </>
                ) : (
                  'Thank you.'
                )}
              </h1>
            </div>
            <div aria-hidden="true" className="relative -mt-2 size-24 shrink-0 lg:hidden">
              <Image src="/brand/illustrations/shopping-bag.png" alt="" fill sizes="96px" className="object-contain" />
            </div>
          </div>
          <p className="t-body-lg text-ink">Order {view.id} is in. Here&apos;s what happens next.</p>
          <ol className="measure mt-1 flex flex-col gap-2">
            {next.map((line, i) => (
              <li key={line} className="t-body flex gap-3 text-ink">
                <span aria-hidden="true" className="t-eyebrow w-6 shrink-0 pt-[0.2em] text-cobalt">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span>{line}</span>
              </li>
            ))}
          </ol>
          <PreviewNote className="mt-2 text-ink!">
            This was a test order: nothing was charged, and nothing will be packed or sent. The steps below move on as a real
            order would.
          </PreviewNote>
        </div>
        <div aria-hidden="true" className="relative mx-auto hidden size-[320px] lg:block">
          <Image src="/brand/illustrations/shopping-bag.png" alt="" fill sizes="320px" className="object-contain" />
        </div>
      </div>
    </section>
  );
}
