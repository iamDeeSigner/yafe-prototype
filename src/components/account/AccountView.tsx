'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Fragment, useEffect, useId, useRef, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { formatPrice } from '@/data/products';
import { insiderCode, insidersPlan, referral } from '@/data/account';
import { nextMasterclass } from '@/data/insiders';
import { isWhatsappLive, NEXT_DROP } from '@/data/site';
import { STORE_KEYS, readList, writeValue, type StoredOrder } from '@/lib/local-store';
import PreviewNote from '@/components/ui/PreviewNote';
import SignUpField from '@/components/ui/SignUpField';
import StateScreen from '@/components/states/StateScreen';
import SignedOut from './SignedOut';
import { firstName, insiderJoin, joinCircle, knownName, type Account, type SignUp } from './holder';
import { allOrders, formatDay, toOrderView } from './orders';
import { useNow } from './useNow';
import { useStored, writeStored } from './useStored';
import { fitQuizQuestions, sizeForCategory } from '@/data/fit-quiz';

// Figma "9 · Account": desktop 65:3064, phone 65:2958. There is no real
// sign-in yet: signed out shows the Signed-out state with the email-only
// stand-in; signed in shows the account with the visitor's own data from this
// browser (test orders, fit quiz, saved pieces, drop alerts). Where there is
// none yet, the demo account's fictional past order fills in, with no label
// (src/data/account.ts). Mobbin pass (docs/site/MOBBIN-NOTES.md): shortcuts
// under the greeting, and the Orders card first, with a photo.
// Best Practices pass: "Signed in as …" under the greeting, her name only
// when she has given it, her real Insiders state, dated order rows, and
// settings she can change (drop alerts off, fit answers deleted).

// Short names for what the fit quiz keeps, in quiz order (src/data/fit-quiz.ts).
const FIT_ANSWER_LABELS: Record<string, string> = {
  height: 'Height',
  weight: 'Weight',
  fit: 'How you like it to fit',
  'usual-size': 'Usual size',
  shape: 'Body shape',
  room: 'Where you need room',
  shoulders: 'Shoulders',
  age: 'Age range',
};

export default function AccountView() {
  const account = useStored<Account>(STORE_KEYS.account);
  // Focus follows the swap between the two states (set only by the visitor's
  // own sign in / sign out, never on page load).
  const [justSignedOut, setJustSignedOut] = useState(false);
  const [justSignedIn, setJustSignedIn] = useState(false);

  // Before hydration: hold the space, don't flash the wrong state.
  if (account === undefined) return <div className="min-h-[calc(100svh-67px)]" aria-busy="true" />;

  if (!account?.email) return <SignedOut justSignedOut={justSignedOut} onSignIn={() => setJustSignedIn(true)} />;

  return (
    <SignedIn
      account={account}
      justSignedIn={justSignedIn}
      onSignOut={() => {
        setJustSignedIn(false);
        setJustSignedOut(true);
        writeStored(STORE_KEYS.account, null);
        window.scrollTo({ top: 0 });
      }}
    />
  );
}

function SignedIn({ account, justSignedIn, onSignOut }: { account: Account; justSignedIn: boolean; onSignOut: () => void }) {
  const { fitProfile, resetFitProfile, wishlist } = useApp();
  const storedOrders = useStored<StoredOrder[]>(STORE_KEYS.orders);
  const signups = useStored<SignUp[]>(STORE_KEYS.signups);
  const now = useNow();
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Signing in swaps the form for the account: put focus on the greeting.
  useEffect(() => {
    if (justSignedIn) headingRef.current?.focus();
  }, [justSignedIn]);

  const name = knownName(account, signups, storedOrders);
  const orders = allOrders(storedOrders, name).map((o) => ({ order: o, view: toOrderView(o, now) }));
  const latest = orders[0];
  const hasTestOrders = orders.some((o) => !o.view.fictional);
  const lastAddress = orders.find((o) => o.order.delivery?.address)?.order.delivery;
  const alertSignup = (Array.isArray(signups) ? signups : []).find((s) => s.source === 'drop-alerts');

  const hasFit = Boolean(fitProfile.baseSize);
  // The same per-kind sizes the quiz result, shop and product pages show.
  const fitSizes = hasFit
    ? (['Blazers', 'Blouses', 'Trousers', 'Dresses'] as const).map((category) => ({
        category,
        size: sizeForCategory(fitProfile, category),
      }))
    : [];

  // Insiders: only what she did in this browser. Her join (name, circle) and
  // her code (made from her email, not a member count), or "Not an Insider
  // yet". Friends counted are Insiders joins here that used her code.
  const join = insiderJoin(signups);
  const circle = joinCircle(join);
  const code = insiderCode(join?.email ?? account.email);
  const friendsJoined = (Array.isArray(signups) ? signups : []).filter(
    (s) =>
      s.source === 'insiders' &&
      s.inviteCode?.trim().toUpperCase() === code &&
      s.email !== account.email &&
      s.email !== join?.email,
  ).length;

  const shortcuts = [
    {
      label: 'Orders',
      href: '#orders',
      detail: `${orders.length} ${orders.length === 1 ? 'order' : 'orders'}`,
    },
    { label: 'Saved', href: '/saved', detail: wishlist.size ? `${wishlist.size} ${wishlist.size === 1 ? 'piece' : 'pieces'}` : 'Nothing yet' },
    { label: 'Fit profile', href: '#fit-profile', detail: hasFit ? `Size ${fitProfile.baseSize}` : 'Take the quiz' },
    { label: 'Help', href: '/help', detail: 'Delivery, returns' },
  ];

  return (
    <div>
      {/* Greeting */}
      <header className="container-site pb-8 pt-8 lg:pb-16 lg:pt-16">
        <p className="t-eyebrow text-coral-deep">Account</p>
        <h1 ref={headingRef} tabIndex={-1} className="t-h1 mt-2 outline-none">
          {name ? `Hi, ${firstName(name)}` : 'Hi there'}
        </h1>
        <p className="t-small mt-2 break-words text-muted">Signed in as {account.email}</p>
        {/* Shortcuts to what people come here for */}
        <nav aria-label="Account shortcuts" className="mt-6 lg:mt-8">
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-6">
            {shortcuts.map((c) => (
              <li key={c.label}>
                <Link
                  href={c.href}
                  className="flex min-h-11 flex-col justify-center gap-0.5 rounded-lg border border-line bg-white px-4 py-3 transition-colors duration-200 hover:border-ink"
                >
                  <span className="t-body">{c.label}</span>
                  <span className="t-small text-muted">{c.detail}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      {/* Overview cards */}
      <section aria-label="Overview" className="container-site pb-8 lg:pb-16">
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <article className="flex flex-col items-start gap-4 rounded-lg border border-line p-6">
            <h2 className="t-eyebrow text-coral-deep">Orders</h2>
            <div className="flex items-center gap-4">
              <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-wall">
                {latest.view.items[0]?.image && (
                  <Image src={latest.view.items[0].image} alt="" fill sizes="64px" className="object-cover" />
                )}
              </div>
              <div className="flex min-w-0 flex-col gap-0.5">
                <p className="t-body-lg">Order {latest.view.id}</p>
                <p className="t-small text-muted">{latest.view.statusLine}</p>
              </div>
            </div>
            <div className="flex w-full flex-col items-stretch gap-2 lg:w-auto lg:flex-row lg:items-center lg:gap-6">
              <Link href={`/account/orders/${encodeURIComponent(latest.view.id)}`} className="btn btn-primary">
                Track order <span className="btn-arrow" aria-hidden="true">→</span>
              </Link>
              <Link href="#orders" className="btn btn-text">
                All orders
              </Link>
            </div>
          </article>

          <article id="fit-profile" className="flex scroll-mt-28 flex-col items-start gap-2.5 rounded-lg bg-mist p-6 lg:scroll-mt-36">
            <h2 className="t-eyebrow text-cobalt">Fit profile</h2>
            {hasFit ? (
              <>
                <p className="t-h2">Your size: {fitProfile.baseSize}</p>
                {/* Each size opens the shop at that kind of piece. */}
                <ul className="flex flex-wrap gap-2" aria-label="Your size by category">
                  {fitSizes.map((c) => (
                    <li key={c.category}>
                      <Link href={`/shop?category=${c.category.toLowerCase()}`} className="chip">
                        <span className="sr-only">Shop </span>
                        {c.category} · {c.size ?? 'no size yet'}
                      </Link>
                    </li>
                  ))}
                </ul>
                <p className="t-small text-ink">From your fit quiz</p>
              </>
            ) : (
              <>
                <p className="t-h2">Find your size</p>
                <p className="t-small text-ink">Eight questions, no tape measure. Then your size shows on every piece.</p>
              </>
            )}
            <Link href="/fit-quiz" className="btn btn-text -my-[15px]">
              {hasFit ? 'Retake the quiz' : 'Take the fit quiz'} <span className="btn-arrow" aria-hidden="true">→</span>
            </Link>
          </article>

          {/* Insiders: her join in this browser, or the way to join. */}
          <article className="flex flex-col items-start gap-2.5 rounded-lg bg-blush-soft p-6">
            <h2 className="t-eyebrow text-cobalt">Insiders</h2>
            {join ? (
              <>
                <p className="t-body-lg">{insidersPlan}</p>
                <p className="t-small text-ink">
                  {join.name?.trim() || name || 'Insider'} · Insider code <span className="whitespace-nowrap">{code}</span>
                </p>
                <p className="t-small text-ink">
                  {circle ? `Your circle: ${circle}` : 'Circle to pick'} · next masterclass:{' '}
                  {nextMasterclass?.startsAt ? formatDay(new Date(nextMasterclass.startsAt)) : 'date to come'}
                </p>
                <Link href="/insiders" className="btn btn-text -my-[15px]">
                  Manage membership <span className="btn-arrow" aria-hidden="true">→</span>
                </Link>
              </>
            ) : (
              <>
                <p className="t-body-lg">Not an Insider yet</p>
                <p className="t-small text-ink">
                  The career-skills letter, early access to every drop, free masterclasses and a mentorship circle. ₦5,000 a
                  month.
                </p>
                <Link href="/insiders/join" className="btn btn-text -my-[15px]">
                  Join Insiders <span className="btn-arrow" aria-hidden="true">→</span>
                </Link>
              </>
            )}
          </article>

          <ReferCard code={code} joined={friendsJoined} />
        </div>
      </section>

      {/* All orders (the "All orders" link lands here) */}
      <section id="orders" aria-labelledby="orders-title" className="container-site scroll-mt-28 py-8 lg:scroll-mt-36 lg:py-12">
        <h2 id="orders-title" className="t-h3">
          Your orders
        </h2>
        <ul className="mt-4 flex flex-col">
          {orders.map(({ view }) => (
            <li key={view.id} className="flex items-center gap-4 border-b border-line py-4">
              <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-wall">
                {view.items[0]?.image && (
                  <Image src={view.items[0].image} alt="" fill sizes="64px" className="object-cover" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="t-body">{view.placedDate}</p>
                <p className="t-small text-muted">
                  {view.id} · {view.status} · {view.items.reduce((n, it) => n + it.quantity, 0)}{' '}
                  {view.items.reduce((n, it) => n + it.quantity, 0) === 1 ? 'piece' : 'pieces'} · {formatPrice(view.total)}
                  {!view.deliveryFeeKnown && ' + delivery'}
                </p>
              </div>
              <Link
                href={`/account/orders/${encodeURIComponent(view.id)}`}
                className="btn btn-text shrink-0"
                aria-label={`Track order ${view.id}`}
              >
                Track <span className="btn-arrow" aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
        {!hasTestOrders && (
          <PreviewNote className="mt-4">Test orders you place at checkout show here, kept in this browser.</PreviewNote>
        )}
        {wishlist.size > 0 && (
          <p className="t-small mt-6 text-muted">
            {wishlist.size} saved {wishlist.size === 1 ? 'piece' : 'pieces'} ·{' '}
            <Link href="/saved" className="link-quiet text-cobalt">
              See saved pieces
            </Link>
          </p>
        )}
      </section>

      {/* Drop alerts: Figma "State · No alerts yet" (67:3812) when none */}
      <section id="alerts" aria-labelledby="alerts-title" className="container-site scroll-mt-28 py-8 lg:scroll-mt-36 lg:py-12">
        {alertSignup ? (
          <div className="rounded-lg border border-line p-6">
            <h2 id="alerts-title" className="t-h3">
              Drop alerts · on
            </h2>
            <p className="t-small mt-2 text-muted">
              We&apos;ll email {alertSignup.email} the moment {NEXT_DROP.name} opens.
            </p>
            <PreviewNote className="mt-3">Saved in this browser only. No email is sent until our mailing list is connected.</PreviewNote>
          </div>
        ) : (
          <div className="rounded-lg border border-line px-4 py-10 lg:py-12">
            <StateScreen
              size="inline"
              titleAs="h2"
              titleId="alerts-title"
              illustration="bell.png"
              title={<span className="t-h2">No alerts yet</span>}
              body={<p>Turn on drop alerts and we&apos;ll tell you the moment the next drop opens.</p>}
            >
              <SignUpField
                source="drop-alerts"
                label="Email for drop alerts"
                buttonLabel="Turn on"
                doneMessage="Drop alerts are on. We'll tell you the moment the next drop opens."
                className="w-full text-left"
              />
            </StateScreen>
          </div>
        )}
      </section>

      {/* Settings */}
      <section aria-labelledby="settings-title" className="container-site py-8 lg:py-16">
        <h2 id="settings-title" className="t-h3">
          Settings
        </h2>
        <div className="mt-3 flex flex-col gap-3">
          <details className="accordion">
            <summary>Addresses</summary>
            <div className="accordion-body">
              {lastAddress?.address ? (
                <p>
                  {[lastAddress.address, lastAddress.city, lastAddress.state].filter(Boolean).join(', ')}. From your last order.
                </p>
              ) : (
                <p>No address saved yet. You add one at checkout, and it shows here.</p>
              )}
            </div>
          </details>
          <details className="accordion">
            <summary>WhatsApp delivery updates{isWhatsappLive() ? ' · On' : ''}</summary>
            <div className="accordion-body">
              <p>We message you when an order leaves and when it arrives.</p>
              {!isWhatsappLive() && (
                <PreviewNote className="mt-2">Our WhatsApp line opens with the launch, so no messages are sent yet.</PreviewNote>
              )}
            </div>
          </details>
          <DropAlertsSetting email={alertSignup?.email ?? null} />
          <FitAnswersSetting answers={fitProfile.answers} hasFit={hasFit} onDelete={resetFitProfile} />
          <details className="accordion">
            <summary>Password and sign-in</summary>
            <div className="accordion-body">
              <p>Signed in as {account.email}.</p>
              <PreviewNote className="mt-2">
                There&apos;s no password yet. In this preview, signing in just remembers your email in this browser.
              </PreviewNote>
            </div>
          </details>
          <div>
            <button type="button" onClick={onSignOut} className="btn btn-text">
              Sign out
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

function ReferCard({ code, joined }: { code: string; joined: number }) {
  const [copied, setCopied] = useState<'yes' | 'no' | null>(null);
  const [link, setLink] = useState('');

  const copy = async () => {
    const url = `${window.location.origin}/insiders/join?invite=${code}`;
    setLink(url);
    try {
      await navigator.clipboard.writeText(url);
      setCopied('yes');
    } catch {
      setCopied('no');
    }
  };

  return (
    <article className="flex flex-col items-start gap-2.5 rounded-lg border border-line p-6">
      <h2 className="t-eyebrow text-coral-deep">Refer a friend</h2>
      <p className="t-body-lg">{referral.offer}</p>
      <p className="t-small text-muted">
        {joined > 0
          ? `${Math.min(joined, referral.goal)} of ${referral.goal} friends joined`
          : 'No friends have joined with your link yet'}
      </p>
      <button type="button" onClick={copy} className="btn btn-soft">
        Copy my invite link
      </button>
      <div role="status" className="empty:hidden">
        {copied === 'yes' && <p className="t-small text-ink">Link copied.</p>}
        {copied === 'no' && (
          <p className="t-small text-ink">
            Copy this link: <span className="select-all break-all">{link}</span>
          </p>
        )}
        {copied && (
          <PreviewNote className="mt-1">Friends who join in this browser with your code count here. No credit is added in this preview.</PreviewNote>
        )}
      </div>
    </article>
  );
}

/** Settings · Drop alerts: says where they go, and turns them off (removes her
 *  drop-alerts sign-ups from this browser). */
function DropAlertsSetting({ email }: { email: string | null }) {
  const [turnedOff, setTurnedOff] = useState(false);
  const statusRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (turnedOff) statusRef.current?.focus();
  }, [turnedOff]);

  const turnOff = () => {
    const rest = readList<SignUp>(STORE_KEYS.signups).filter((s) => s?.source !== 'drop-alerts');
    writeValue(STORE_KEYS.signups, rest);
    setTurnedOff(true);
  };

  return (
    <details className="accordion">
      <summary>Drop alerts · {email ? 'Email' : 'Off'}</summary>
      <div className="accordion-body">
        {email ? (
          <>
            <p>By email, to {email}.</p>
            <button type="button" onClick={turnOff} className="btn btn-text">
              Turn off drop alerts
            </button>
          </>
        ) : (
          <>
            <p ref={statusRef} tabIndex={-1} role="status" className="outline-none">
              {turnedOff ? 'Drop alerts are off. We won’t email you about drops.' : 'Off.'}
            </p>
            <a href="#alerts" className="btn btn-text">
              Turn on drop alerts
            </a>
          </>
        )}
      </div>
    </details>
  );
}

/** Settings · Your fit answers: what the fit quiz keeps in this browser, and a
 *  way to delete it (resetFitProfile), with one step to confirm. */
function FitAnswersSetting({
  answers,
  hasFit,
  onDelete,
}: {
  answers: Record<string, string> | undefined;
  hasFit: boolean;
  onDelete: () => void;
}) {
  const id = useId();
  const [confirming, setConfirming] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const statusRef = useRef<HTMLParagraphElement>(null);
  const yesRef = useRef<HTMLButtonElement>(null);
  const deleteRef = useRef<HTMLButtonElement>(null);
  // Where focus goes once the confirm row opens or closes (the button that
  // was pressed is gone by then).
  const focusAfter = useRef<'yes' | 'delete' | null>(null);

  useEffect(() => {
    if (focusAfter.current === 'yes') yesRef.current?.focus();
    if (focusAfter.current === 'delete') deleteRef.current?.focus();
    focusAfter.current = null;
  }, [confirming]);

  const rows = fitQuizQuestions
    .map((q) => {
      const value = answers?.[q.id];
      if (!value) return null;
      return { id: q.id, label: FIT_ANSWER_LABELS[q.id] ?? q.title, value: q.options.find((o) => o.value === value)?.label ?? value };
    })
    .filter((r): r is { id: string; label: string; value: string } => r !== null);
  const kept = rows.length > 0 || hasFit;

  useEffect(() => {
    if (deleted) statusRef.current?.focus();
  }, [deleted]);

  return (
    <details className="accordion">
      <summary>Your fit answers{kept ? '' : ' · None kept'}</summary>
      <div className="accordion-body">
        {kept ? (
          <>
            <p>What the fit quiz keeps, in this browser only:</p>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1">
              {rows.map((r) => (
                <Fragment key={r.id}>
                  <dt className="text-muted">{r.label}</dt>
                  <dd className="text-ink">{r.value}</dd>
                </Fragment>
              ))}
            </dl>
            <p className="mt-3">And the sizes worked out from them, under Fit profile.</p>
            {confirming ? (
              <div role="group" aria-labelledby={`${id}-confirm`} className="mt-3 flex flex-col items-start gap-3">
                <p id={`${id}-confirm`} className="text-ink">
                  Delete your fit answers and sizes? Your size stops showing on pieces until you take the quiz again.
                </p>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                  <button
                    ref={yesRef}
                    type="button"
                    className="btn btn-soft"
                    onClick={() => {
                      onDelete();
                      setConfirming(false);
                      setDeleted(true);
                    }}
                  >
                    Yes, delete them
                  </button>
                  <button
                    type="button"
                    className="btn btn-text"
                    onClick={() => {
                      focusAfter.current = 'delete';
                      setConfirming(false);
                    }}
                  >
                    Keep them
                  </button>
                </div>
              </div>
            ) : (
              <button
                ref={deleteRef}
                type="button"
                className="btn btn-text"
                onClick={() => {
                  focusAfter.current = 'yes';
                  setConfirming(true);
                }}
              >
                Delete my fit answers
              </button>
            )}
          </>
        ) : (
          <>
            <p ref={statusRef} tabIndex={-1} role="status" className="outline-none">
              {deleted ? 'Your fit answers and sizes are deleted from this browser.' : 'None kept. The fit quiz keeps your answers here, in this browser only.'}
            </p>
            <Link href="/fit-quiz" className="btn btn-text">
              {deleted ? 'Take the quiz again' : 'Take the fit quiz'} <span className="btn-arrow" aria-hidden="true">→</span>
            </Link>
          </>
        )}
      </div>
    </details>
  );
}
