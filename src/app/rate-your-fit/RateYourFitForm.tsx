'use client';

import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { getProductById, type Product } from '@/data/products';
import { getProductView } from '@/data/images';
import { demoOrder } from '@/data/account';
import { STORE_KEYS, pushItem, type StoredOrder } from '@/lib/local-store';
import PreviewNote from '@/components/ui/PreviewNote';

// Figma row "13 · Rate your fit" (66:3466 desktop, 66:3333 phone). After an
// order arrives she rates each piece: overall, by area, the size she'd take
// next time, a note and an optional photo.
//
// Stand-ins: ratings are saved in this browser (STORE_KEYS.fitRatings) until
// they feed the real fit notes, and the photo is only previewed on this
// screen; nothing is uploaded. The order is ?order=<id>: one of her test
// orders or the demo account's delivered order (demoOrder in
// src/data/account.ts, fictional like the rest of the demo account; /preview
// says so). Without a match: her latest test order, else the demo order.
//
// Mobbin pass (docs/site/MOBBIN-NOTES.md, "Rate your fit"): a thin progress
// bar for the pieces, "By area" opens on its own when the overall answer is
// too small or too big and folds away when it's just right, the note and
// photo fold under one row, and on phones the send button stays pinned.

type Piece = { productId: string; size: string; color: string };
type OrderToRate = { id: string; fictional: boolean; pieces: Piece[] };

// The demo account's delivered order, from src/data/account.ts (the pieces
// only: colours are the first, photographed colour of each piece).
const DEMO_ORDER: OrderToRate = {
  id: demoOrder.id,
  fictional: true,
  pieces: demoOrder.items
    .filter((it) => getProductById(it.productId))
    .map((it) => ({ productId: it.productId, size: it.size, color: it.color ?? getProductById(it.productId)!.colors[0] })),
};

const OVERALL = [
  { value: 'too-small', label: 'Too small' },
  { value: 'just-right', label: 'Just right' },
  { value: 'too-big', label: 'Too big' },
];

const NEXT_TIME = [
  { value: 'same', label: 'Same size' },
  { value: 'up', label: 'Size up' },
  { value: 'down', label: 'Size down' },
];

// "Just right", not "Right": it reads as the middle of a scale, not a yes.
const SNUG = ['Tight', 'Just right', 'Loose'];
const LONG = ['Short', 'Just right', 'Long'];

// Which areas to ask about for each kind of piece (the Figma shows a blazer).
function areasFor(product: Product): { name: string; choices: string[] }[] {
  switch (product.category) {
    case 'Trousers':
      return [
        { name: 'Waist', choices: SNUG },
        { name: 'Hips', choices: SNUG },
        { name: 'Thighs', choices: SNUG },
        { name: 'Length', choices: LONG },
      ];
    case 'Dresses':
      return [
        { name: 'Shoulders', choices: SNUG },
        { name: 'Bust', choices: SNUG },
        { name: 'Waist', choices: SNUG },
        { name: 'Hips', choices: SNUG },
        { name: 'Length', choices: LONG },
      ];
    default:
      return [
        { name: 'Shoulders', choices: SNUG },
        { name: 'Bust', choices: SNUG },
        { name: 'Waist', choices: SNUG },
        { name: 'Sleeves', choices: LONG },
        { name: 'Length', choices: LONG },
      ];
  }
}

// Her test orders, read from this browser (null on the server and on the
// first render, so the demo order shows until then).
function subscribeToStorage(onChange: () => void) {
  window.addEventListener('storage', onChange);
  return () => window.removeEventListener('storage', onChange);
}
const readOrdersRaw = () => {
  try {
    return localStorage.getItem(STORE_KEYS.orders);
  } catch {
    return null;
  }
};

function fromStoredOrder(o: StoredOrder): OrderToRate {
  return {
    id: o.id,
    fictional: false,
    pieces: o.items
      .filter((it) => getProductById(it.productId))
      .map((it) => ({ productId: it.productId, size: it.size, color: it.color ?? getProductById(it.productId)!.colors[0] })),
  };
}

export default function RateYourFitForm() {
  const params = useSearchParams();
  const wanted = params.get('order');
  const uid = useId();

  const ordersRaw = useSyncExternalStore(subscribeToStorage, readOrdersRaw, () => null);
  const order = useMemo<OrderToRate>(() => {
    let orders: StoredOrder[] = [];
    try {
      const parsed: unknown = ordersRaw ? JSON.parse(ordersRaw) : [];
      if (Array.isArray(parsed)) orders = parsed as StoredOrder[];
    } catch {
      // Unreadable storage: fall back to the demo order.
    }
    if (wanted === DEMO_ORDER.id) return DEMO_ORDER;
    // The order asked for, else her newest test order (they're saved in order).
    const found = (wanted ? orders.find((o) => o.id === wanted) : undefined) ?? orders[orders.length - 1];
    const fromStore = found ? fromStoredOrder(found) : null;
    return fromStore && fromStore.pieces.length > 0 ? fromStore : DEMO_ORDER;
  }, [ordersRaw, wanted]);

  const [pieceIndex, setPieceIndex] = useState(0);
  const [overall, setOverall] = useState<string | null>(null);
  const [areas, setAreas] = useState<Record<string, string>>({});
  const [nextTime, setNextTime] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [photo, setPhoto] = useState<{ url: string; name: string } | null>(null);
  const [areasOpen, setAreasOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const [done, setDone] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);
  const pieceHeadingRef = useRef<HTMLHeadingElement>(null);
  const doneHeadingRef = useRef<HTMLHeadingElement>(null);
  const overallRef = useRef<HTMLInputElement>(null);

  // Let go of the previewed photo when it changes or she leaves.
  useEffect(() => {
    return () => {
      if (photo) URL.revokeObjectURL(photo.url);
    };
  }, [photo]);

  useEffect(() => {
    if (done) doneHeadingRef.current?.focus();
  }, [done]);

  const piece = order.pieces[Math.min(pieceIndex, order.pieces.length - 1)];
  const product = getProductById(piece.productId)!;
  const last = pieceIndex === order.pieces.length - 1;

  const reset = () => {
    setOverall(null);
    setAreas({});
    setNextTime(null);
    setNote('');
    setPhoto(null);
    if (fileRef.current) fileRef.current.value = '';
    setAreasOpen(false);
    setError(null);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!overall) {
      setError('Choose how it fits overall, then send.');
      overallRef.current?.focus();
      return;
    }
    pushItem(STORE_KEYS.fitRatings, {
      productId: piece.productId,
      size: piece.size,
      rating: overall,
      areas,
      nextTime,
      note: note.trim() || undefined,
      orderId: order.id,
      fictional: order.fictional,
      at: new Date().toISOString(),
    });
    if (last) {
      setDone(true);
      return;
    }
    const nextProduct = getProductById(order.pieces[pieceIndex + 1].productId)!;
    reset();
    setPieceIndex(pieceIndex + 1);
    setStatus(`Saved. Now rate the ${nextProduct.name}.`);
    window.scrollTo({ top: 0 });
    requestAnimationFrame(() => pieceHeadingRef.current?.focus({ preventScroll: true }));
  };

  const onPhoto = (file: File | undefined) => {
    if (!file) return;
    setPhoto({ url: URL.createObjectURL(file), name: file.name });
  };

  if (done) {
    return (
      <section className="mx-auto flex w-full max-w-[688px] flex-col gap-5 px-6 py-8 lg:py-16">
        <p className="t-eyebrow text-coral-deep">Rate your fit</p>
        <h1 ref={doneHeadingRef} tabIndex={-1} className="t-h1 text-ink outline-none">
          Thank you. That&apos;s every piece.
        </h1>
        <p className="t-body-lg text-muted">Your ratings help us tell the truth about how each piece runs.</p>
        <PreviewNote>Ratings stay in this browser for now, until they&apos;re connected to our fit notes.</PreviewNote>
        <div className="flex flex-col items-start gap-4 lg:flex-row lg:items-center lg:gap-6">
          <Link href="/shop" className="btn btn-primary w-full lg:w-auto">
            Shop the drop <span className="btn-arrow" aria-hidden="true">→</span>
          </Link>
          <Link href="/account" className="btn btn-text">
            Back to your account
          </Link>
        </div>
      </section>
    );
  }

  const groupId = (name: string) => `${uid}-${name}`;
  // Too small or too big: ask where. Just right: by area is optional.
  const offOverall = overall === 'too-small' || overall === 'too-big';

  const areaRows = (
    <div className="flex flex-col gap-3">
      {areasFor(product).map((area) => (
        <div key={area.name} className="flex flex-col gap-1 lg:flex-row lg:items-center lg:gap-6">
          <p id={groupId(area.name)} className="t-small text-muted lg:w-[120px] lg:shrink-0">
            {area.name}
          </p>
          <div role="radiogroup" aria-labelledby={groupId(area.name)} className="flex flex-wrap gap-2">
            {area.choices.map((c) => (
              <ChipRadio
                key={c}
                name={`${uid}-${area.name}`}
                label={c}
                checked={areas[area.name] === c}
                onChange={() => setAreas((prev) => ({ ...prev, [area.name]: c }))}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="mx-auto flex w-full max-w-[688px] flex-col gap-7 px-6 py-8 lg:py-16">
      <p role="status" className="sr-only">
        {status}
      </p>

      <div className="flex flex-col gap-2">
        <p className="t-eyebrow text-coral-deep">Rate your fit</p>
        <h1 className="t-h1 text-ink">How does it fit?</h1>
        <p className="t-small text-muted">
          Order {order.id} · piece {pieceIndex + 1} of {order.pieces.length}
        </p>
      </div>

      <div className="flex flex-col gap-5">
        <div aria-hidden="true" className="h-1 overflow-hidden rounded-full bg-line">
          <div
            className="h-full origin-left bg-cobalt transition-transform duration-300 ease-[var(--ease-out)]"
            style={{ transform: `scaleX(${(pieceIndex + 1) / order.pieces.length})` }}
          />
        </div>

        <div className="flex items-center gap-4">
          <div className="relative h-[90px] w-[72px] shrink-0 overflow-hidden rounded-lg bg-wall">
            <Image src={getProductView(product.id, 'front')} alt="" fill sizes="72px" className="object-cover object-[50%_35%]" />
          </div>
          <div className="flex flex-col gap-0.5">
            <h2 ref={pieceHeadingRef} tabIndex={-1} className="t-body-lg text-ink outline-none">
              {product.name}
            </h2>
            <p className="t-small text-muted">
              Size {piece.size} · {piece.color}
            </p>
          </div>
        </div>
      </div>

      <fieldset aria-describedby={error ? `${uid}-error` : undefined}>
        <legend className="t-body-lg text-ink">Overall</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {OVERALL.map((o, i) => (
            <ChipRadio
              key={o.value}
              name={`${uid}-overall`}
              label={o.label}
              checked={overall === o.value}
              onChange={() => {
                setOverall(o.value);
                setError(null);
              }}
              inputRef={i === 0 ? overallRef : undefined}
            />
          ))}
        </div>
        <p id={`${uid}-error`} role="alert" className="field-error mt-2 empty:hidden">
          {error ?? ''}
        </p>
      </fieldset>

      {offOverall ? (
        <fieldset>
          <legend className="t-body-lg text-ink">By area</legend>
          <p className="t-small mt-1 text-muted">Where did it feel off?</p>
          <div className="mt-4">{areaRows}</div>
        </fieldset>
      ) : (
        <div className="border-b border-line">
          <button
            type="button"
            aria-expanded={areasOpen}
            aria-controls={`${uid}-areas`}
            onClick={() => setAreasOpen((v) => !v)}
            className="flex min-h-[60px] w-full items-center justify-between gap-4 py-4 text-left t-nav text-ink"
          >
            Tell us by area (optional)
            <span aria-hidden="true" className={`text-[17px] transition-transform duration-200 ease-[var(--ease-out)] ${areasOpen ? 'rotate-45' : ''}`}>
              +
            </span>
          </button>
          <fieldset id={`${uid}-areas`} hidden={!areasOpen} className="pb-6">
            <legend className="sr-only">By area</legend>
            {areaRows}
          </fieldset>
        </div>
      )}

      <fieldset>
        <legend className="t-body-lg text-ink">Next time, would you take the same size?</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {NEXT_TIME.map((o) => (
            <ChipRadio key={o.value} name={`${uid}-next`} label={o.label} checked={nextTime === o.value} onChange={() => setNextTime(o.value)} />
          ))}
        </div>
      </fieldset>

      {/* Optional extras, folded (a fresh, closed row for each piece). */}
      <details key={product.id} className="accordion">
        <summary>Add a note or photo (optional)</summary>
        <div className="accordion-body flex flex-col gap-5">
          <div className="field">
            <label htmlFor={`${uid}-note`} className="field-label">
              Anything else? (optional)
            </label>
            <input
              id={`${uid}-note`}
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. a little more room in the shoulders"
              className="input"
            />
          </div>

          {/* Photo (optional): previewed here only. Nothing is uploaded. */}
          <div className="flex flex-col gap-3 rounded-lg border border-dashed border-line p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="flex flex-1 flex-col gap-0.5">
                <p className="t-body text-ink">Add a photo (optional)</p>
                <p className="t-small text-muted">Wearing it to work? Share it for ‘YAFE on the job’.</p>
              </div>
              <input
                ref={fileRef}
                id={`${uid}-photo`}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => onPhoto(e.target.files?.[0])}
              />
              {!photo && (
                <button type="button" onClick={() => fileRef.current?.click()} className="btn btn-soft self-start lg:self-auto">
                  Add a photo
                </button>
              )}
            </div>
            {photo && (
              <div className="flex items-center gap-4">
                {/* A local preview (blob URL), so a plain img. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.url} alt="Your photo, shown here only" className="h-[90px] w-[72px] shrink-0 rounded-lg object-cover" />
                <div className="flex min-w-0 flex-col items-start">
                  <p className="t-small max-w-full truncate text-ink">{photo.name}</p>
                  <div className="flex gap-4">
                    <button type="button" onClick={() => fileRef.current?.click()} className="btn btn-text">
                      Change
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPhoto(null);
                        if (fileRef.current) fileRef.current.value = '';
                      }}
                      className="btn btn-text"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            )}
            {photo && <PreviewNote>Photos aren&apos;t sent anywhere yet. Yours stays on this screen and goes when you leave.</PreviewNote>}
          </div>
        </div>
      </details>

      <div className="flex flex-col gap-3">
        <p className="t-small text-muted">Your answers sharpen the fit notes for every woman who shops after you.</p>
        <PreviewNote>Ratings stay in this browser for now, until they&apos;re connected to our fit notes.</PreviewNote>
      </div>

      {/* Pinned to the bottom on phones while she scrolls the form. */}
      <div className="sticky bottom-0 z-10 -mx-6 border-t border-line bg-paper px-6 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:p-0">
        <button type="submit" className="btn btn-primary btn-block">
          {last ? 'Send my rating' : 'Send and rate the next piece'} <span className="btn-arrow" aria-hidden="true">→</span>
        </button>
      </div>
    </form>
  );
}

// A Figma "Chip" that is one choice in a group: a real radio input, styled by
// `input:checked + .chip` (the chip itself is a 44 px target).
function ChipRadio({
  name,
  label,
  checked,
  onChange,
  inputRef,
}: {
  name: string;
  label: string;
  checked: boolean;
  onChange: () => void;
  inputRef?: React.Ref<HTMLInputElement>;
}) {
  return (
    <label className="relative inline-flex cursor-pointer">
      <input ref={inputRef} type="radio" name={name} checked={checked} onChange={onChange} className="sr-only" />
      <span className="chip">{label}</span>
    </label>
  );
}
