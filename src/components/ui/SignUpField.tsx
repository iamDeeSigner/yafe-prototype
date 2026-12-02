'use client';

import { useId, useState, type FormEvent } from 'react';
import PreviewNote from '@/components/ui/PreviewNote';
import { STORE_KEYS, readList, writeValue } from '@/lib/local-store';

// Figma component "Sign-up field": email + one primary button. Used for the
// waitlist, drop alerts and the Insiders letter (plan, slides 15 and 19).
// Stand-in: not connected to Mailchimp yet. The address stays in this browser
// only (src/lib/local-store.ts), and the thank-you says so in a Preview note.

type Props = {
  /** Read by screen readers; the visible prompt sits above the field. */
  label?: string;
  placeholder?: string;
  buttonLabel?: string;
  /** Where the sign-up came from, kept with the address (waitlist, footer…). */
  source: string;
  doneMessage?: string;
  className?: string;
  /** On the ink footer the hint and messages turn paper. */
  onDark?: boolean;
  /** On mist or blush panels: error and notes in ink (coral and muted fall under 4.5:1 there). */
  onTint?: boolean;
  /** 'row': field and button side by side, label for screen readers only
   *  (default). 'stacked': a visible label, the field, then a full-width
   *  button (Figma Drops alert). 'label-above': a visible label, then field
   *  and button side by side, with the button dropping under the field,
   *  full width, on phones (Figma Diary subscribe). */
  layout?: 'row' | 'stacked' | 'label-above';
  /** Called with the address once it's saved (after the thank-you shows). */
  onDone?: (email: string) => void;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignUpField({
  label = 'Your email address',
  placeholder = 'Your email address',
  buttonLabel = 'Sign up',
  source,
  doneMessage = "You're on the list. We'll write when the next drop is close.",
  className = '',
  onDark = false,
  onTint = false,
  layout = 'row',
  onDone,
}: Props) {
  const stacked = layout === 'stacked';
  const labelVisible = layout !== 'row';
  const rowClass = stacked ? 'flex flex-col gap-3' : layout === 'label-above' ? 'flex flex-col gap-3 sm:flex-row sm:gap-2' : 'flex gap-2';
  const id = useId();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const value = email.trim();
    if (!EMAIL.test(value)) {
      setError('Check the email address: it needs an @ and a domain, like amaka@email.com.');
      return;
    }
    setError(null);
    type SignUp = { email: string; source: string; at: string };
    const list = readList<SignUp>(STORE_KEYS.signups);
    if (!list.some((x) => x.email === value && x.source === source)) {
      writeValue(STORE_KEYS.signups, [...list, { email: value, source, at: new Date().toISOString() }]);
    }
    setDone(true);
    onDone?.(value);
  };

  const msgTone = onDark ? 'text-paper' : 'text-ink';
  // Errors use the .field-error alert icon as a second cue; on tints they turn ink.
  const errTone = onDark ? 'text-blush' : onTint ? 'text-ink' : 'text-coral-deep';

  if (done) {
    return (
      <div role="status" className={className}>
        <p className={`t-body ${msgTone}`}>{doneMessage}</p>
        <PreviewNote onDark={onDark} onTint={onTint} className="mt-2">
          Saved in this browser only, until our mailing list is connected.
        </PreviewNote>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className={className}>
      <label htmlFor={id} className={labelVisible ? `field-label mb-2 block ${onDark ? 'text-paper' : ''}` : 'sr-only'}>
        {label}
      </label>
      <div className={rowClass}>
        <input
          id={id}
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError(null);
          }}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`input min-w-0 ${onDark ? 'border-[#F4F2F7]' : ''} ${stacked ? 'w-full' : 'flex-1'}`}
        />
        <button
          type="submit"
          className={`btn btn-primary shrink-0 ${stacked ? 'btn-block' : layout === 'label-above' ? 'max-sm:w-full' : ''}`}
        >
          {buttonLabel}
        </button>
      </div>
      <p id={`${id}-error`} role="alert" className={`field-error mt-2 empty:hidden ${errTone}`}>
        {error ?? ''}
      </p>
    </form>
  );
}
