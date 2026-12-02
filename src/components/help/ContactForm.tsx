'use client';

import { useId, useState, type FormEvent } from 'react';
import PreviewNote from '@/components/ui/PreviewNote';
import { contactSubjects } from '@/data/help';

// The Help page's write-to-us form (#contact). Stand-in: there is no inbox and
// no WhatsApp number yet, so nothing is sent and nothing is stored. The
// Preview note says so before anyone types, and after "Send" the message
// stays on screen with a Copy button so it isn't lost.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactForm() {
  const id = useId();
  const [errors, setErrors] = useState<{ email?: string; message?: string }>({});
  const [result, setResult] = useState<{ text: string; copied: boolean | null } | null>(null);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const email = String(data.get('email') ?? '').trim();
    const message = String(data.get('message') ?? '').trim();
    const next: typeof errors = {};
    if (!EMAIL.test(email)) next.email = 'Check the email address: it needs an @ and a domain, like amaka@email.com.';
    if (message.length < 2) next.message = 'Tell us what you need help with.';
    setErrors(next);
    if (next.email) {
      (e.currentTarget.elements.namedItem('email') as HTMLInputElement | null)?.focus();
      return;
    }
    if (next.message) {
      (e.currentTarget.elements.namedItem('message') as HTMLTextAreaElement | null)?.focus();
      return;
    }
    const name = String(data.get('name') ?? '').trim();
    const subject = String(data.get('subject') ?? '');
    const lines = [`About: ${subject}`, ...(name ? [`From: ${name}`] : []), `Email: ${email}`, '', message];
    const text = lines.join('\n');
    setResult({ text, copied: null });
  };

  const copy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.text);
      setResult({ ...result, copied: true });
    } catch {
      setResult({ ...result, copied: false });
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate aria-labelledby={`${id}-title`} className="flex flex-col gap-4 rounded-lg bg-white p-6 shadow-[var(--shadow-soft)] lg:p-8">
      <h3 id={`${id}-title`} className="t-h3">
        Write to us
      </h3>
      <div className="field">
        <label htmlFor={`${id}-name`} className="field-label">
          Your name <span className="text-muted">(optional)</span>
        </label>
        <input id={`${id}-name`} name="name" autoComplete="given-name" className="input" />
      </div>
      <div className="field">
        <label htmlFor={`${id}-email`} className="field-label">
          Email address
        </label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? `${id}-email-error` : undefined}
          className="input"
        />
        {errors.email && (
          <p id={`${id}-email-error`} className="field-error">
            {errors.email}
          </p>
        )}
      </div>
      <div className="field">
        <label htmlFor={`${id}-subject`} className="field-label">
          What&apos;s it about?
        </label>
        <select id={`${id}-subject`} name="subject" className="input appearance-auto" defaultValue={contactSubjects[0]}>
          {contactSubjects.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor={`${id}-message`} className="field-label">
          Your message
        </label>
        <textarea
          id={`${id}-message`}
          name="message"
          rows={5}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={`${errors.message ? `${id}-message-error ` : ''}${id}-note`}
          className="input resize-y"
        />
        {errors.message && (
          <p id={`${id}-message-error`} className="field-error">
            {errors.message}
          </p>
        )}
      </div>
      <div id={`${id}-note`}>
        <PreviewNote>Messages aren&apos;t sent yet. Until our inbox is connected, nothing you write here leaves this page.</PreviewNote>
      </div>
      <button type="submit" className="btn btn-primary self-start">
        Send message
      </button>
      <div role="status" className="empty:hidden">
        {result && (
          <div className="flex flex-col items-start gap-2 rounded-md bg-paper p-4">
            <p className="t-small text-ink">
              Not sent: this preview can&apos;t send messages yet. Copy it to keep it for when our line opens.
            </p>
            <button type="button" onClick={copy} className="btn btn-soft">
              Copy my message
            </button>
            {result.copied === true && <p className="t-small text-ink">Copied.</p>}
            {result.copied === false && (
              <pre className="t-small w-full whitespace-pre-wrap break-words font-sans text-ink">{result.text}</pre>
            )}
          </div>
        )}
      </div>
    </form>
  );
}
