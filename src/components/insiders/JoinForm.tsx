'use client';

import { useId, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import PreviewNote from '@/components/ui/PreviewNote';
import { STORE_KEYS, pushItem, writeValue } from '@/lib/local-store';
import { BILLING_TERMS, INSIDERS_PRICE_LABEL, joinSectors, type InsiderSignUp, type JoinSector } from '@/data/insiders';

// Figma "Insiders · Join" form (59:2356): name, email, WhatsApp number (for
// the circle and drop alerts), circle sector and an optional invite code.
//
// Stand-in: there is no payment or membership service yet (the plan marks
// the payment provider "to confirm"). Joining works like a sign-up: the
// details are saved in this browser (sign-ups list, source "insiders") and
// the welcome screen opens. No card, bank or password fields, ever.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Errors = Partial<Record<'name' | 'email' | 'whatsapp' | 'sector', string>>;

type Props = {
  /** Circle chosen on the Insiders page (?circle=Tech), pre-selected. */
  initialCircle?: JoinSector | null;
  /** A friend's invite code from her link (?invite=YF-INS-…). */
  initialInvite?: string;
};

export default function JoinForm({ initialCircle = null, initialInvite = '' }: Props) {
  const id = useId();
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('+234 ');
  const [sector, setSector] = useState<JoinSector | null>(initialCircle);
  const [invite, setInvite] = useState(initialInvite);
  const [errors, setErrors] = useState<Errors>({});

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next: Errors = {};
    if (!name.trim()) next.name = 'Add your name.';
    if (!EMAIL.test(email.trim())) next.email = 'Check the email address: it needs an @ and a domain, like amaka@email.com.';
    if (whatsapp.replace(/\D/g, '').length < 10) next.whatsapp = 'Add your WhatsApp number, with the country code, like +234 801 234 5678.';
    if (!sector) next.sector = 'Pick the circle that fits your work.';
    setErrors(next);
    const first = (['name', 'email', 'whatsapp', 'sector'] as const).find((k) => next[k]);
    if (first) {
      const el = e.currentTarget.querySelector<HTMLElement>(`[data-field="${first}"]`);
      el?.focus();
      return;
    }
    const record: InsiderSignUp = {
      email: email.trim(),
      source: 'insiders',
      at: new Date().toISOString(),
      name: name.trim(),
      whatsapp: whatsapp.trim(),
      sector: sector as JoinSector,
      ...(invite.trim() ? { inviteCode: invite.trim() } : {}),
    };
    pushItem(STORE_KEYS.signups, record);
    // Joining signs her in on this browser, so Account shows her membership.
    writeValue(STORE_KEYS.account, { email: record.email, name: record.name, at: record.at });
    router.push('/insiders/welcome');
  };

  const describe = (field: keyof Errors, hint?: string) =>
    [hint, errors[field] ? `${id}-${field}-error` : null].filter(Boolean).join(' ') || undefined;

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-labelledby={`${id}-title`}
      className="flex w-full flex-col gap-4 rounded-lg bg-white p-6 shadow-[var(--shadow-soft)] lg:w-[560px] lg:shrink-0 lg:p-10"
    >
      <h2 id={`${id}-title`} className="sr-only">
        Your details
      </h2>

      <div className="field">
        <label htmlFor={`${id}-name`} className="field-label">
          Full name
        </label>
        <input
          id={`${id}-name`}
          data-field="name"
          className="input"
          autoComplete="name"
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={describe('name')}
        />
        {errors.name && <p id={`${id}-name-error`} className="field-error">{errors.name}</p>}
      </div>

      <div className="field">
        <label htmlFor={`${id}-email`} className="field-label">
          Email address
        </label>
        <input
          id={`${id}-email`}
          data-field="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          className="input"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={describe('email')}
        />
        {errors.email && <p id={`${id}-email-error`} className="field-error">{errors.email}</p>}
      </div>

      <div className="field">
        <label htmlFor={`${id}-whatsapp`} className="field-label">
          WhatsApp number
        </label>
        <input
          id={`${id}-whatsapp`}
          data-field="whatsapp"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          className="input"
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
          aria-invalid={errors.whatsapp ? true : undefined}
          aria-describedby={describe('whatsapp', `${id}-whatsapp-hint`)}
        />
        {errors.whatsapp && <p id={`${id}-whatsapp-error`} className="field-error">{errors.whatsapp}</p>}
      </div>
      <p id={`${id}-whatsapp-hint`} className="t-small -mt-1 text-muted">
        We use WhatsApp for your mentorship circle and drop alerts.
      </p>

      <fieldset aria-describedby={errors.sector ? `${id}-sector-error` : undefined} className="flex flex-col gap-4">
        <legend className="t-eyebrow mb-4 text-ink">Your circle</legend>
        <div className="flex flex-wrap gap-2">
          {joinSectors.map((s, i) => (
            <label key={s} className="relative">
              <input
                type="radio"
                name={`${id}-sector`}
                value={s}
                data-field={i === 0 ? 'sector' : undefined}
                checked={sector === s}
                onChange={() => setSector(s)}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
              <span className="chip min-h-11">{s}</span>
            </label>
          ))}
        </div>
        {errors.sector && <p id={`${id}-sector-error`} className="field-error -mt-2">{errors.sector}</p>}
      </fieldset>

      <div className="field">
        <label htmlFor={`${id}-invite`} className="field-label">
          Invite code (optional)
        </label>
        <input
          id={`${id}-invite`}
          className="input"
          autoComplete="off"
          placeholder="From a friend"
          value={invite}
          onChange={(e) => setInvite(e.target.value)}
        />
      </div>

      <div className="rounded-md border border-line bg-paper px-4 py-3">
        <p className="t-small text-ink">Payment: {INSIDERS_PRICE_LABEL}</p>
        <p className="t-small text-muted">
          Payment isn&apos;t switched on yet: the payment provider is still to confirm. Nothing is charged today.
        </p>
      </div>

      <button type="submit" className="btn btn-primary w-full">
        Join Insiders <span className="btn-arrow" aria-hidden="true">→</span>
      </button>
      <p className="t-small text-muted">{BILLING_TERMS}</p>
      <p className="t-small text-muted">Your welcome, circle invite and first letter follow.</p>
      <PreviewNote>No payment is taken and no email is sent yet. Your details stay in this browser.</PreviewNote>
    </form>
  );
}
