'use client';

import { useEffect, useRef, useState, type SyntheticEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp, type CartItem } from '@/context/AppContext';
import { formatPrice, getProductById, type Product } from '@/data/products';
import { getProductView } from '@/data/images';
import { contactCta, whatsappHref } from '@/data/site';
import { completeTheLook } from '@/app/shop/shop-data';
import Icon from '@/components/ui/Icon';
import EmptyBag from '@/components/states/EmptyBag';
import SuggestedPieces from '@/components/bag/SuggestedPieces';
import './bag-panel.css';

// Figma "11 · Bag": desktop 38:647 (Panel 38:672, 480 px over a dimmed page),
// phone 38:603 (Sheet 38:604, from the bottom). Empty = Figma state 67:3634.
// Mobbin notes applied: Subtotal, the delivery line and Checkout are pinned
// to the bottom while the pieces scroll; each piece has a size picker, Save
// for later (moves it to Saved) and Remove, and Remove can be undone; a bag
// of one or two pieces suggests two that complete the look.
// Subtotal only: delivery is paid by the customer, and its fees aren't set
// yet ("to confirm"), so the bag says so rather than promising a figure.
// Best Practices pass: − and + are icons in a 1 px circle (44 px targets),
// and the line total sits on the name row, right-aligned.
//
// A native modal <dialog>: focus moves in and stays in, Escape and the dim
// close it, focus goes back to where it was, the page doesn't scroll behind.

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const MAX_QTY = 10;
const CLOSE_MS = 280;
const UNDO_MS = 6000;

type Ghost = { key: string; item: CartItem; kind: 'removed' | 'saved'; wasSaved: boolean };
type Row = { key: string; item: CartItem; ghost?: undefined } | { key: string; ghost: Ghost; item?: undefined };

const keyOf = (i: { id: string; size: string }) => `${i.id}::${i.size}`;

function lockPageScroll(): () => void {
  const { body, documentElement } = document;
  const prev = { overflow: body.style.overflow, paddingRight: body.style.paddingRight };
  const scrollbar = window.innerWidth - documentElement.clientWidth;
  body.style.overflow = 'hidden';
  if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
  return () => {
    body.style.overflow = prev.overflow;
    body.style.paddingRight = prev.paddingRight;
  };
}

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { cartItems, addToCart, removeFromCart, updateQuantity, changeCartItemSize, cartTotal, cartCount, isWishlisted, toggleWishlist } = useApp();
  const pathname = usePathname();

  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const unlockRef = useRef<(() => void) | null>(null);
  const lastPathRef = useRef(pathname);
  const timersRef = useRef(new Map<string, number>());
  /** A row whose control should take focus once it renders (after Remove or a size change). */
  const focusRef = useRef<string | null>(null);

  // `entered` turns on a frame after the dialog opens, so the panel slides in.
  const [entered, setEntered] = useState(false);
  const [status, setStatus] = useState('');
  // Removed or saved pieces show "Removed · Undo" in their place for a while.
  const [ghosts, setGhosts] = useState<Ghost[]>([]);
  // The order rows were shown in, so a size change or Undo keeps a piece in place.
  const [order, setOrder] = useState<string[]>([]);

  // Open: show the modal dialog, lock the page, slide in.
  // Close: slide out, then close the dialog (its close event tidies up).
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        dialog.showModal();
        closeBtnRef.current?.focus();
        unlockRef.current?.();
        unlockRef.current = lockPageScroll();
      }
      let inner = 0;
      const outer = requestAnimationFrame(() => {
        inner = requestAnimationFrame(() => setEntered(true));
      });
      return () => {
        cancelAnimationFrame(outer);
        cancelAnimationFrame(inner);
      };
    }

    if (!dialog.open) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(() => dialog.close(), reduce ? 0 : CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  // Following a link to another page closes the bag.
  useEffect(() => {
    if (lastPathRef.current === pathname) return;
    lastPathRef.current = pathname;
    if (isOpen) onClose();
  }, [pathname, isOpen, onClose]);

  // Never leave the page locked or timers running if the header unmounts.
  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      unlockRef.current?.();
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const clearTimer = (key: string) => {
    const t = timersRef.current.get(key);
    if (t !== undefined) window.clearTimeout(t);
    timersRef.current.delete(key);
  };
  const dropGhost = (key: string) => {
    clearTimer(key);
    setGhosts((g) => g.filter((x) => x.key !== key));
  };
  const startTimer = (key: string) => {
    clearTimer(key);
    timersRef.current.set(
      key,
      window.setTimeout(() => dropGhost(key), UNDO_MS),
    );
  };

  const handleCancel = (e: SyntheticEvent<HTMLDialogElement>) => {
    // Escape: animate out instead of vanishing.
    e.preventDefault();
    onClose();
  };

  const handleDialogClose = () => {
    unlockRef.current?.();
    unlockRef.current = null;
    setEntered(false);
    setStatus('');
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current.clear();
    setGhosts([]);
    const back = returnFocusRef.current;
    returnFocusRef.current = null;
    if (back?.isConnected) back.focus({ preventScroll: true });
    // Closed by the browser itself (e.g. a second Escape): keep state in step.
    if (isOpen) onClose();
  };

  // Rows in the order she has been seeing them; new pieces go at the end.
  const rows: Row[] = [
    ...cartItems.map((item) => ({ key: keyOf(item), item })),
    ...ghosts.map((ghost) => ({ key: ghost.key, ghost })),
  ];
  const rank = (key: string) => {
    const i = order.indexOf(key);
    return i === -1 ? Number.MAX_SAFE_INTEGER : i;
  };
  rows.sort((a, b) => rank(a.key) - rank(b.key));
  const shownKeys = rows.map((r) => r.key);

  const restoreItem = (item: CartItem) => {
    addToCart({ id: item.id, name: item.name, price: item.price, size: item.size, sizeConfidence: item.sizeConfidence, image: item.image });
    if (item.quantity > 1) updateQuantity(item.id, item.size, item.quantity);
  };

  const changeQty = (item: CartItem, next: number) => {
    updateQuantity(item.id, item.size, next);
    setStatus(`${item.name}, size ${item.size}: ${next} in your bag.`);
  };

  const changeSize = (item: CartItem, size: string) => {
    if (size === item.size) return;
    const oldKey = keyOf(item);
    const newKey = keyOf({ id: item.id, size });
    // The piece keeps its place (here and in the checkout summary); a line
    // already in that size joins it.
    setOrder(shownKeys.filter((k) => k !== newKey).map((k) => (k === oldKey ? newKey : k)));
    changeCartItemSize(item.id, item.size, size, MAX_QTY);
    focusRef.current = `size:${newKey}`;
    setStatus(`${item.name} is now size ${size}.`);
  };

  const takeOut = (item: CartItem, kind: Ghost['kind']) => {
    const key = keyOf(item);
    const wasSaved = isWishlisted(item.id);
    setOrder(shownKeys);
    removeFromCart(item.id, item.size);
    if (kind === 'saved' && !wasSaved) toggleWishlist(item.id);
    setGhosts((g) => [...g.filter((x) => x.key !== key), { key, item, kind, wasSaved }]);
    startTimer(key);
    focusRef.current = `undo:${key}`;
    setStatus(
      kind === 'saved'
        ? `Moved ${item.name} to Saved. Undo is next to it.`
        : `Removed ${item.name}, size ${item.size}. Undo is next to it.`,
    );
  };

  const undo = (ghost: Ghost) => {
    dropGhost(ghost.key);
    restoreItem(ghost.item);
    if (ghost.kind === 'saved' && !ghost.wasSaved) toggleWishlist(ghost.item.id);
    focusRef.current = `size:${ghost.key}`;
    setStatus(`${ghost.item.name} is back in your bag.`);
  };

  const onAdded = (piece: Product, size: string) => {
    setStatus(`Added ${piece.name}, size ${size}, to your bag.`);
    titleRef.current?.focus();
  };

  /** Ref callback: focus a row's control when it was asked for. */
  const focusIfPending = (id: string) => (el: HTMLElement | null) => {
    if (el && focusRef.current === id) {
      focusRef.current = null;
      el.focus();
    }
  };

  const hasItems = cartItems.length > 0;
  const inBag = new Set(cartItems.map((i) => i.id));
  const look =
    cartItems.length > 0 && cartItems.length <= 2
      ? completeTheLook(cartItems[0].id)
          .filter((p) => !inBag.has(p.id))
          .slice(0, 2)
      : [];

  return (
    <dialog
      ref={dialogRef}
      className="bag-dialog"
      aria-labelledby="bag-title"
      data-shown={isOpen && entered}
      onCancel={handleCancel}
      onClose={handleDialogClose}
    >
      <div className="bag-dim" onClick={onClose} aria-hidden="true" />

      <div className="bag-panel">
        {/* Top: title and close (Figma "Top", 40 px). */}
        <div className="flex h-10 shrink-0 items-center justify-between">
          <h2 id="bag-title" ref={titleRef} tabIndex={-1} className="t-h3 text-ink outline-none">
            {hasItems ? `Your bag (${cartCount})` : 'Your bag'}
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className="-mr-[10px] grid h-11 w-11 place-items-center rounded-full text-ink"
            aria-label="Close bag"
          >
            <Icon name="close" />
          </button>
        </div>

        <p className="sr-only" role="status" aria-live="polite">
          {status}
        </p>

        {hasItems || ghosts.length > 0 ? (
          <>
            <div className="bag-scroll flex flex-col gap-5">
              <ul className="flex flex-col gap-5" aria-label="Pieces in your bag">
                {rows.map((row) =>
                  row.item ? (
                    <BagLine
                      key={row.key}
                      item={row.item}
                      onNavigate={onClose}
                      onQty={(n) => changeQty(row.item, n)}
                      onSize={(s) => changeSize(row.item, s)}
                      onRemove={() => takeOut(row.item, 'removed')}
                      onSave={() => takeOut(row.item, 'saved')}
                      sizeRef={focusIfPending(`size:${row.key}`)}
                    />
                  ) : (
                    <li
                      key={`ghost-${row.key}`}
                      className="flex min-h-16 items-center justify-between gap-4 rounded-lg border border-line px-4 py-2"
                      // While she is on Undo, it doesn't time out.
                      onFocus={() => clearTimer(row.key)}
                      onBlur={(e) => {
                        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) startTimer(row.key);
                      }}
                    >
                      <p className="t-small min-w-0 text-ink">
                        {row.ghost.kind === 'saved' ? (
                          <>
                            Moved to{' '}
                            <Link href="/saved" onClick={onClose} className="link-quiet">
                              Saved
                            </Link>
                          </>
                        ) : (
                          'Removed'
                        )}
                        <span className="text-muted"> · {row.ghost.item.name}</span>
                      </p>
                      <button
                        ref={focusIfPending(`undo:${row.key}`)}
                        type="button"
                        onClick={() => undo(row.ghost)}
                        className="btn btn-text shrink-0"
                        aria-label={`Undo: put ${row.ghost.item.name} back in your bag`}
                      >
                        Undo
                      </button>
                    </li>
                  ),
                )}
              </ul>

              {look.length > 0 && <SuggestedPieces title="Complete the look" pieces={look} onAdded={onAdded} onNavigate={onClose} />}

              <button type="button" onClick={onClose} className="btn btn-text -my-[15px] self-start">
                Continue shopping
              </button>
              <p className="t-small text-ink">
                Not sure about a size?{' '}
                <a href={whatsappHref('Hi YAFE, I’m not sure about a size.')} className="link-quiet" onClick={onClose}>
                  {contactCta().short}
                </a>
                .
              </p>
            </div>

            {/* Pinned: subtotal, delivery line and Checkout. */}
            {hasItems && (
              <div className="flex shrink-0 flex-col gap-5">
                <div className="h-px bg-line" aria-hidden="true" />
                <div className="flex items-start justify-between gap-4">
                  <p className="t-body-lg text-ink">Subtotal</p>
                  <p className="t-price text-ink">{formatPrice(cartTotal)}</p>
                </div>
                <p className="t-small -mt-2 text-muted">Delivery is extra. Fees are still to confirm.</p>
                <Link href="/checkout" onClick={onClose} className="btn btn-primary btn-block">
                  Checkout <span className="btn-arrow" aria-hidden="true">→</span>
                </Link>
              </div>
            )}
          </>
        ) : (
          <div className="bag-empty">
            <EmptyBag size="inline" titleAs="h2" onNavigate={onClose} onAdded={onAdded} />
          </div>
        )}
      </div>
    </dialog>
  );
}

function BagLine({
  item,
  onNavigate,
  onQty,
  onSize,
  onRemove,
  onSave,
  sizeRef,
}: {
  item: CartItem;
  onNavigate: () => void;
  onQty: (next: number) => void;
  onSize: (size: string) => void;
  onRemove: () => void;
  onSave: () => void;
  sizeRef: (el: HTMLSelectElement | null) => void;
}) {
  const product = getProductById(item.id);
  // Only the first colour of each piece is photographed and sold in Drop 01.
  const colour = product?.colors[0];
  const sizes = product?.sizes ?? [item.size];
  const href = `/shop/${item.id}`;
  const sizeId = `bag-size-${item.id}-${item.size}`;

  return (
    <li className="flex gap-4">
      <Link
        href={href}
        onClick={onNavigate}
        tabIndex={-1}
        aria-hidden="true"
        className="relative h-32 w-24 shrink-0 overflow-hidden rounded-lg bg-wall"
      >
        <Image src={getProductView(item.id, 'front')} alt="" fill sizes="96px" className="object-cover object-[50%_42%]" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        {/* Name, with the line total on the same row (right-aligned). */}
        <div className="flex items-start justify-between gap-3">
          <h3 className="t-body-lg min-w-0 text-ink">
            <Link href={href} onClick={onNavigate} className="hover:text-cobalt">
              {item.name}
            </Link>
          </h3>
          <p className="t-price shrink-0 text-right text-ink">{formatPrice(item.price * item.quantity)}</p>
        </div>
        {(colour || item.quantity > 1) && (
          <p className="t-small text-muted">
            {colour}
            {colour && item.quantity > 1 && ' · '}
            {item.quantity > 1 && `${formatPrice(item.price)} each`}
          </p>
        )}

        {/* Size and quantity. 44 px targets; the negative margin keeps the rhythm. */}
        <div className="-mt-[11px] flex items-center justify-between gap-3">
          {/* The visible "Size M ▾" with the native picker laid over it. */}
          <div className="relative inline-flex h-11 items-center gap-1.5 rounded-sm text-ink has-[select:focus-visible]:outline-2 has-[select:focus-visible]:outline-offset-2 has-[select:focus-visible]:outline-cobalt">
            <span className="t-nav" aria-hidden="true">
              Size {item.size}
            </span>
            <span aria-hidden="true" className="text-[12px] text-muted">
              ▾
            </span>
            <label htmlFor={sizeId} className="sr-only">
              Size of {item.name}
            </label>
            <select
              ref={sizeRef}
              id={sizeId}
              value={item.size}
              onChange={(e) => onSize(e.target.value)}
              className="absolute inset-0 cursor-pointer appearance-none opacity-0"
            >
              {sizes.map((s) => (
                <option key={s} value={s}>
                  Size {s}
                </option>
              ))}
            </select>
          </div>
          <div role="group" aria-label={`Quantity of ${item.name}`} className="-mr-3 flex items-center">
            <button
              type="button"
              onClick={() => onQty(item.quantity - 1)}
              disabled={item.quantity <= 1}
              aria-label={`One fewer ${item.name}`}
              className="group/qty grid h-11 w-11 place-items-center rounded-full text-ink disabled:cursor-not-allowed disabled:text-muted/60"
            >
              <span className="grid h-8 w-8 place-items-center rounded-full border border-line transition-colors duration-150 group-enabled/qty:group-hover/qty:border-ink">
                <Icon name="minus" size={16} />
              </span>
            </button>
            <span className="t-nav min-w-4 text-center tabular-nums text-ink">{item.quantity}</span>
            <button
              type="button"
              onClick={() => onQty(item.quantity + 1)}
              disabled={item.quantity >= MAX_QTY}
              aria-label={`One more ${item.name}`}
              className="group/qty grid h-11 w-11 place-items-center rounded-full text-ink disabled:cursor-not-allowed disabled:text-muted/60"
            >
              <span className="grid h-8 w-8 place-items-center rounded-full border border-line transition-colors duration-150 group-enabled/qty:group-hover/qty:border-ink">
                <Icon name="plus" size={16} />
              </span>
            </button>
          </div>
        </div>

        <div className="-mb-[11px] -mt-1.5 flex items-center gap-5">
          <button type="button" onClick={onRemove} className="btn btn-text" aria-label={`Remove ${item.name}, size ${item.size}`}>
            Remove
          </button>
          <button type="button" onClick={onSave} className="btn btn-text" aria-label={`Save for later: ${item.name}`}>
            Save for later
          </button>
        </div>
      </div>
    </li>
  );
}
