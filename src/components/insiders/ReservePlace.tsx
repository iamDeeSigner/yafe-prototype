'use client';

import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import PreviewNote from '@/components/ui/PreviewNote';
import { STORE_KEYS, pushItem, readList } from '@/lib/local-store';
import type { EventRsvp, InsidersEvent } from '@/data/insiders';

// Events booking stand-in (BUILD-BRIEF "Stand-ins"): the Figma button
// ("Save my seat" or "Remind me") opens a short form for name and email. The
// place is saved in this browser (STORE_KEYS.rsvps) and a calendar file is
// offered, built here from the event's date, time and place. While an event's
// date is "to come" there is nothing to put in a calendar, so it says so
// instead. No seat counts, and no "email sent".

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function icsDate(d: Date) {
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function icsEscape(s: string) {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

/** An .ics file for the event, or null while its date isn't set. */
export function buildIcs(event: InsidersEvent): string | null {
  if (!event.startsAt) return null;
  const start = new Date(event.startsAt);
  const end = new Date(start.getTime() + event.minutes * 60000);
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//YAFE//Insiders events//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${event.id}@yafe`,
    `DTSTAMP:${icsDate(new Date())}`,
    `DTSTART:${icsDate(start)}`,
    `DTEND:${icsDate(end)}`,
    `SUMMARY:${icsEscape(`YAFE ${event.kind}: ${event.title}`)}`,
    `LOCATION:${icsEscape(event.place)}`,
    `DESCRIPTION:${icsEscape(event.detail)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

function downloadIcs(event: InsidersEvent) {
  const ics = buildIcs(event);
  if (!ics) return;
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `yafe-${event.id}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

type Props = {
  event: InsidersEvent;
  /** Primary for the masterclass seat, Soft for reminders (as in Figma). */
  variant?: 'primary' | 'soft';
  /** Known name and email (the Welcome screen, after joining): the button
   *  saves the place straight away instead of asking again. */
  member?: { name: string; email: string } | null;
  /** Called when a place is saved, or found saved from an earlier visit. */
  onSaved?: (rsvp: EventRsvp) => void;
};

export default function ReservePlace({
  event,
  variant = event.action === 'Save my seat' ? 'primary' : 'soft',
  member = null,
  onSaved,
}: Props) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState<EventRsvp | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  // Where focus goes after the view changes: the "You're in" line after
  // saving, or back to the button after Cancel.
  const [focusNext, setFocusNext] = useState<'status' | 'trigger' | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const statusRef = useRef<HTMLParagraphElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (focusNext === 'status') statusRef.current?.focus();
    if (focusNext === 'trigger') triggerRef.current?.focus();
  }, [focusNext]);

  // A place saved on an earlier visit shows as saved.
  useEffect(() => {
    const mine = readList<EventRsvp>(STORE_KEYS.rsvps).filter((r) => r.eventId === event.id);
    if (mine.length) {
      setSaved(mine[mine.length - 1]);
      onSaved?.(mine[mine.length - 1]);
    }
    // Only on mount and when the event changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event.id]);

  const seat = event.action === 'Save my seat';

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!name.trim()) next.name = 'Add your name, so we know who to expect.';
    if (!EMAIL.test(email.trim())) next.email = 'Check the email address: it needs an @ and a domain, like amaka@email.com.';
    setErrors(next);
    if (next.name || next.email) {
      (next.name ? nameRef : emailRef).current?.focus();
      return;
    }
    save(name.trim(), email.trim());
  };

  const save = (who: string, address: string) => {
    const rsvp: EventRsvp = { eventId: event.id, name: who, email: address, at: new Date().toISOString() };
    pushItem(STORE_KEYS.rsvps, rsvp);
    setSaved(rsvp);
    setOpen(false);
    setFocusNext('status');
    onSaved?.(rsvp);
  };

  const cancel = () => {
    setOpen(false);
    setErrors({});
    setFocusNext('trigger');
  };

  // "You're in", right where she booked: the calendar file (once the event
  // has a date) and a way to bring a friend.
  if (saved) {
    const hasDate = Boolean(event.startsAt);
    return (
      <div role="status" className="flex w-full flex-col items-start gap-3 rounded-lg border border-cobalt bg-white p-4">
        <p ref={statusRef} tabIndex={-1} className="t-h3 text-ink">
          {seat ? 'You’re in.' : 'Reminder saved.'}
        </p>
        <p className="t-small text-ink">
          {seat ? `Seat saved for ${saved.name}.` : `We’ll remind ${saved.name} when it’s close.`}{' '}
          {hasDate ? '' : 'The date isn’t set yet, so there’s no calendar file to add. It appears here once there is.'}
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {hasDate && (
            <button type="button" onClick={() => downloadIcs(event)} className="btn btn-soft">
              Add to calendar
            </button>
          )}
          <Link href="/insiders#invite" className="btn btn-text">
            Bring a friend <span className="btn-arrow" aria-hidden="true">→</span>
          </Link>
        </div>
        <PreviewNote>Places aren&apos;t confirmed by email yet, and no reminder is sent. This is saved in this browser only.</PreviewNote>
      </div>
    );
  }

  if (!open) {
    return (
      <button
        ref={triggerRef}
        type="button"
        onClick={() => (member ? save(member.name, member.email) : setOpen(true))}
        aria-expanded={member ? undefined : false}
        className={`btn ${variant === 'primary' ? 'btn-primary' : 'btn-soft'}`}
      >
        {event.action}
      </button>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex w-full flex-col gap-3" aria-label={`${event.action}: ${event.title}`}>
      <div className="field">
        <label htmlFor={`${id}-name`} className="field-label">
          Your name
        </label>
        <input
          ref={nameRef}
          id={`${id}-name`}
          className="input"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? `${id}-name-error` : undefined}
          // The form opens on purpose, so the first field takes focus.
          autoFocus
        />
        {errors.name && (
          <p id={`${id}-name-error`} role="alert" className="field-error">
            {errors.name}
          </p>
        )}
      </div>
      <div className="field">
        <label htmlFor={`${id}-email`} className="field-label">
          Email address
        </label>
        <input
          ref={emailRef}
          id={`${id}-email`}
          type="email"
          inputMode="email"
          autoComplete="email"
          className="input"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? `${id}-email-error` : undefined}
        />
        {errors.email && (
          <p id={`${id}-email-error`} role="alert" className="field-error">
            {errors.email}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <button type="submit" className={`btn ${variant === 'primary' ? 'btn-primary' : 'btn-soft'}`}>
          {seat ? 'Save my seat' : 'Save my reminder'}
        </button>
        <button type="button" onClick={cancel} className="btn btn-text">
          Cancel
        </button>
      </div>
      <PreviewNote>Places aren&apos;t confirmed by email yet. Your details stay in this browser.</PreviewNote>
    </form>
  );
}
