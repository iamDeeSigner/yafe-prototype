'use client';

import { useEffect, useId, useRef, type ReactNode, type RefObject } from 'react';
import Icon from '@/components/ui/Icon';

// Sort and Filter panels (Mobbin notes, Shop): a bottom sheet on phones
// (a modal <dialog>: focus stays inside, Escape or a tap outside closes it)
// and a small menu under its button on desktop (non-modal; Escape, a click
// outside or tabbing away closes it). Focus goes back to the button.

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  triggerRef: RefObject<HTMLElement | null>;
  children: ReactNode;
  footer?: ReactNode;
};

const DESKTOP = '(min-width: 1024px)';

export default function Sheet({ open, onClose, title, triggerRef, children, footer }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      const modal = !window.matchMedia(DESKTOP).matches;
      if (modal) {
        d.showModal();
        document.documentElement.style.overflow = 'hidden';
      } else {
        d.show();
      }
      d.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    } else if (!open && d.open) {
      d.close();
      document.documentElement.style.overflow = '';
      triggerRef.current?.focus();
    }
  }, [open, triggerRef]);

  // Desktop menu: a click outside closes it.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const d = ref.current;
      const t = e.target as Node;
      if (!d || d.matches(':modal')) return;
      if (!d.contains(t) && !triggerRef.current?.contains(t)) onClose();
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open, onClose, triggerRef]);

  useEffect(() => () => {
    document.documentElement.style.overflow = '';
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          onClose();
        }
      }}
      onClick={(e) => {
        // A tap on the backdrop (the dialog box itself, outside the panel).
        if (e.target === e.currentTarget) onClose();
      }}
      onBlur={(e) => {
        const d = ref.current;
        if (!d || d.matches(':modal')) return;
        const next = e.relatedTarget as Node | null;
        if (next && !d.contains(next) && !triggerRef.current?.contains(next)) onClose();
      }}
      className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[85dvh] w-full max-w-none overflow-y-auto rounded-t-xl border-0 bg-paper p-0 text-ink backdrop:bg-ink/40 lg:absolute lg:inset-x-auto lg:bottom-auto lg:right-0 lg:top-full lg:mt-2 lg:max-h-none lg:w-80 lg:overflow-visible lg:rounded-lg lg:border lg:border-solid lg:border-line lg:shadow-[var(--shadow-soft)]"
    >
      <div className="flex flex-col gap-4 p-6 pb-[max(24px,env(safe-area-inset-bottom))] lg:p-5">
        <div className="flex items-center justify-between">
          <h2 id={titleId} className="t-h3 text-ink">
            {title}
          </h2>
          <button type="button" onClick={onClose} aria-label={`Close ${title.toLowerCase()}`} className="-mr-3 grid size-11 place-items-center rounded-full">
            <Icon name="close" />
          </button>
        </div>
        {children}
        {footer}
      </div>
    </dialog>
  );
}
