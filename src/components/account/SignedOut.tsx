'use client';

import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import StateScreen from '@/components/states/StateScreen';
import PreviewNote from '@/components/ui/PreviewNote';
import { STORE_KEYS } from '@/lib/local-store';
import { writeStored } from './useStored';

// Figma "State · Signed out" (67:3772) on /account, with the sign-in stand-in:
// email only, remembered in this browser (STORE_KEYS.account). No password
// field and no email is sent; the Preview note says so.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignedOut({ justSignedOut = false, onSignIn }: { justSignedOut?: boolean; onSignIn?: () => void }) {
  const id = useId();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const headingRef = useRef<HTMLSpanElement>(null);

  // After "Sign out", move focus to the new heading so keyboard and screen
  // reader users land somewhere that explains what happened.
  useEffect(() => {
    if (justSignedOut) headingRef.current?.focus();
  }, [justSignedOut]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const value = email.trim();
    if (!EMAIL.test(value)) {
      setError('Check the email address: it needs an @ and a domain, like amaka@email.com.');
      return;
    }
    onSignIn?.();
    writeStored(STORE_KEYS.account, { email: value, at: new Date().toISOString() });
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="flex min-h-[calc(100svh-67px)] items-center lg:min-h-0 lg:block">
      <StateScreen
        illustration="heel-plinth.png"
        preload
        title={
          <span ref={headingRef} tabIndex={-1} className="outline-none">
            {justSignedOut ? "You're signed out" : 'Sign in to your account'}
          </span>
        }
        body={
          <p>
            {justSignedOut
              ? 'Your bag and saved pieces are still here.'
              : 'Your orders, your sizes and your drop alerts, in one place. Your bag and saved pieces are here either way.'}
          </p>
        }
      >
        <form onSubmit={onSubmit} noValidate className="flex w-full flex-col gap-4 text-left lg:w-[420px]">
          <div className="field">
            <label htmlFor={id} className="field-label">
              Email address
            </label>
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
              placeholder="amaka@email.com"
              aria-invalid={error ? true : undefined}
              aria-describedby={`${id}-note${error ? ` ${id}-error` : ''}`}
              className="input"
            />
            <p id={`${id}-error`} role="alert" className="field-error empty:hidden">
              {error ?? ''}
            </p>
          </div>
          <button type="submit" className="btn btn-primary btn-block">
            Sign in <span className="btn-arrow" aria-hidden="true">→</span>
          </button>
          <div id={`${id}-note`}>
            <PreviewNote>No password and no email yet: your address is remembered in this browser only.</PreviewNote>
          </div>
        </form>
      </StateScreen>
    </div>
  );
}
