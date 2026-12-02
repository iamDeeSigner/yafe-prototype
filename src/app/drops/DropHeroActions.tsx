'use client';

import { useId, useRef, useState, useSyncExternalStore } from 'react';
import DropCountdown from '@/components/ui/DropCountdown';
import SignUpField from '@/components/ui/SignUpField';
import PreviewNote from '@/components/ui/PreviewNote';
import { NEXT_DROP, contactCta, whatsappHref, isWhatsappLive } from '@/data/site';
import { STORE_CHANGE_EVENT, STORE_KEYS, readList } from '@/lib/local-store';
import { downloadDropIcs } from './drop-calendar';

// The working part of the Drops hero (Figma 57:1962 / 57:1835, Mobbin pass
// #6 "say when, and sign up in place"): the countdown with its provisional
// date and Add to calendar, then "Get the drop alert", which opens the Email |
// WhatsApp choice right here instead of jumping to a band lower down. Once
// she's on the list (this visit or an earlier one) the hero says so, with
// Change.
//
// Stand-ins: SignUpField keeps the address in this browser (and says so);
// WhatsApp has no number yet, so that choice opens our contact options.

const SOURCE = 'drop-alerts';

type SignUp = { email: string; source: string };

const dropAlertEmails = () => readList<SignUp>(STORE_KEYS.signups).filter((s) => s && s.source === SOURCE).map((s) => String(s.email));

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener(STORE_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(STORE_CHANGE_EVENT, onChange);
  };
}
const latestSaved = () => dropAlertEmails().at(-1) ?? null;

export default function DropHeroActions() {
  const panelId = useId();
  const saved = useSyncExternalStore(subscribe, latestSaved, () => null);
  const [justSaved, setJustSaved] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [changing, setChanging] = useState(false);
  const [how, setHow] = useState<'email' | 'whatsapp'>('email');
  const panelRef = useRef<HTMLDivElement>(null);
  const listedRef = useRef<HTMLDivElement>(null);

  const listed = changing ? null : (justSaved ?? saved);

  const openForm = () => {
    setOpen(true);
    requestAnimationFrame(() => panelRef.current?.querySelector<HTMLInputElement>('input[type="email"], a')?.focus());
  };

  // Once SignUpField has saved the address, swap the form for "You're on the list".
  const afterSignUp = (value: string) => {
    setJustSaved(value);
    setChanging(false);
    setOpen(false);
    requestAnimationFrame(() => listedRef.current?.focus());
  };

  return (
    <>
      <div className="flex flex-col items-start gap-1">
        <DropCountdown />
        {NEXT_DROP.opensAt && (
          <button type="button" onClick={downloadDropIcs} className="btn btn-text">
            Add to calendar
          </button>
        )}
      </div>

      <div className="flex w-full flex-col items-start gap-4 lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-6">
        {listed ? (
          <div ref={listedRef} tabIndex={-1} role="status" className="flex w-full flex-col gap-1 outline-none lg:order-1 lg:basis-full">
            <p className="t-body text-ink">You&apos;re on the list for {NEXT_DROP.name}.</p>
            <div className="flex flex-wrap items-center gap-x-4">
              <p className="t-small text-muted">
                Email · <span className="text-ink">{listed}</span>
              </p>
              <button
                type="button"
                onClick={() => {
                  setChanging(true);
                  openForm();
                }}
                className="btn btn-text"
                aria-label="Change how we tell you"
              >
                Change
              </button>
            </div>
            <PreviewNote>Saved in this browser only, until our mailing list is connected.</PreviewNote>
          </div>
        ) : (
          <>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => (open ? setOpen(false) : openForm())}
              className="btn btn-primary w-full lg:order-1 lg:w-auto"
            >
              Get the drop alert
            </button>
            <div id={panelId} ref={panelRef} hidden={!open} className="w-full lg:order-3 lg:basis-full">
              <div className="flex max-w-[420px] flex-col gap-3 rounded-lg border border-line bg-white p-6">
                <p className="t-small text-muted">
                  We&apos;ll tell you the moment {NEXT_DROP.name} opens. Insiders hear 48 hours earlier.
                </p>
                <div role="radiogroup" aria-label="How should we tell you?" className="flex gap-2">
                  {(
                    [
                      ['email', 'Email'],
                      ['whatsapp', 'WhatsApp'],
                    ] as const
                  ).map(([value, label]) => (
                    <label key={value} className="relative inline-flex cursor-pointer">
                      <input type="radio" name={`${panelId}-how`} checked={how === value} onChange={() => setHow(value)} className="sr-only" />
                      <span className="chip">{label}</span>
                    </label>
                  ))}
                </div>
                {how === 'email' ? (
                  <SignUpField
                    layout="stacked"
                    source={SOURCE}
                    onDone={afterSignUp}
                    label="Email address"
                    buttonLabel="Alert me"
                    doneMessage={`You're on the list. We'll write the moment ${NEXT_DROP.name} opens.`}
                  />
                ) : (
                  <div className="flex flex-col gap-3">
                    <a href={whatsappHref(`Hi YAFE, please send me the ${NEXT_DROP.name} drop alert on WhatsApp.`)} className="btn btn-primary btn-block">
                      {isWhatsappLive() ? 'Message us on WhatsApp' : contactCta().short}
                    </a>
                    {!isWhatsappLive() && <PreviewNote>WhatsApp alerts aren&apos;t connected yet. This opens our contact options for now.</PreviewNote>}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
        <a href="#how-drops-work" className="btn btn-text lg:order-2">
          Insiders shop 48 hours early <span className="btn-arrow" aria-hidden="true">→</span>
        </a>
      </div>
    </>
  );
}
