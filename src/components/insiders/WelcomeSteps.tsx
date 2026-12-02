'use client';

import { useEffect, useState } from 'react';
import ReservePlace from '@/components/insiders/ReservePlace';
import SignUpField from '@/components/ui/SignUpField';
import PreviewNote from '@/components/ui/PreviewNote';
import { STORE_KEYS, pushItem, readList } from '@/lib/local-store';
import { NEXT_DROP, formatDropDate, isWhatsappLive, whatsappHref } from '@/data/site';
import { eventWhen, nextMasterclass, type InsiderSignUp } from '@/data/insiders';

// Figma "Insiders · Welcome" next steps (59:2527): letter, circle, next
// masterclass, early access. The circle and the alert use the join saved in
// this browser (WelcomeView passes it in).
// Mobbin pass: each card shows a done state after its action. The circle
// can't be confirmed from here (it happens on WhatsApp), so that card says
// WhatsApp opened, not "joined". The masterclass card books in place, with
// the calendar file once the date is set.

type EarlyAlert = { email: string; source: string; at: string };

/** The card's step eyebrow, with a "done" tag once its action is done. */
function CardTop({ step, done }: { step: string; done: string | null }) {
  return (
    <div className="flex w-full flex-wrap items-center justify-between gap-2">
      <p className="t-eyebrow text-coral-deep">{step}</p>
      {done && (
        <p className="t-eyebrow flex items-center gap-1.5 rounded-full bg-cobalt px-2.5 py-1 text-[11px] text-paper">
          <span aria-hidden="true">✓</span> {done}
        </p>
      )}
    </div>
  );
}

export default function WelcomeSteps({ member }: { member: InsiderSignUp | null }) {
  const [alertSet, setAlertSet] = useState(false);
  const [whatsappOpened, setWhatsappOpened] = useState(false);
  const [seatSaved, setSeatSaved] = useState(false);

  useEffect(() => {
    const alerts = readList<EarlyAlert>(STORE_KEYS.signups).filter((s) => s.source === 'early-access');
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading browser storage after mount
    if (member && alerts.some((a) => a.email === member.email)) setAlertSet(true);
  }, [member]);

  const sector = member && member.sector !== 'Other' ? member.sector : null;
  const dropDate = formatDropDate();

  const setAlert = () => {
    if (!member) return;
    pushItem<EarlyAlert>(STORE_KEYS.signups, { email: member.email, source: 'early-access', at: new Date().toISOString() });
    setAlertSet(true);
  };

  const card = (done: boolean) =>
    `flex flex-col items-start gap-2.5 rounded-lg border p-6 transition-colors duration-200 ${
      done ? 'border-cobalt' : 'border-line'
    }`;

  return (
    <ol className="grid items-start gap-6 md:grid-cols-2 xl:grid-cols-4">
      <li className={card(false)}>
        <p className="t-eyebrow text-coral-deep">01 · Your letter</p>
        <h2 className="t-h3 text-ink">The career-skills letter</h2>
        <p className="t-small text-muted">Arrives by email every month.</p>
      </li>

      <li className={card(whatsappOpened)}>
        <CardTop step="02 · Your circle" done={whatsappOpened ? 'Opened' : null} />
        <h2 className="t-h3 text-ink">Join your mentorship circle</h2>
        <p className="t-small text-muted">
          {sector ? `${sector} · one mentor, eight women, on WhatsApp.` : 'One mentor, eight women, by sector, on WhatsApp.'}
        </p>
        {isWhatsappLive() ? (
          <>
            <a
              href={whatsappHref(
                sector
                  ? `Hi YAFE, I've just joined Insiders. Please add me to the ${sector} circle.`
                  : "Hi YAFE, I've just joined Insiders. Please add me to a mentorship circle.",
              )}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setWhatsappOpened(true)}
              className={`btn ${whatsappOpened ? 'btn-soft' : 'btn-primary'}`}
            >
              {whatsappOpened ? 'Open WhatsApp again' : 'Join on WhatsApp'}
            </a>
            {whatsappOpened && (
              <p role="status" className="t-small text-ink">
                WhatsApp opened. Send the message there and we&apos;ll add you to your circle.
              </p>
            )}
          </>
        ) : (
          // WhatsApp isn't connected yet (site.ts), so there's nothing to tap.
          <p className="t-small text-ink">We&apos;ll add you to your circle when it opens.</p>
        )}
      </li>

      <li className={card(seatSaved)}>
        <CardTop step="03 · Next masterclass" done={seatSaved ? 'Seat saved' : null} />
        <h2 className="t-h3 text-ink">{nextMasterclass.title}</h2>
        <p className="t-small text-muted">
          Free for you. {eventWhen(nextMasterclass)} · {nextMasterclass.area}.
        </p>
        <ReservePlace
          event={nextMasterclass}
          variant="soft"
          member={member ? { name: member.name, email: member.email } : null}
          onSaved={() => setSeatSaved(true)}
        />
      </li>

      <li className={card(alertSet)}>
        <CardTop step="04 · Early access" done={alertSet ? 'Alert set' : null} />
        <h2 className="t-h3 text-ink">Shop {NEXT_DROP.name} 48 hours early</h2>
        {dropDate && (
          <p className="t-small text-muted">
            {NEXT_DROP.provisional ? 'Provisional date: ' : ''}
            {dropDate.endsWith('.') ? dropDate : `${dropDate}.`}
          </p>
        )}
        <p className="t-small text-muted">We&apos;ll tell you when early access opens.</p>
        {alertSet ? (
          <div role="status" className="flex flex-col gap-2">
            <p className="t-small text-ink">Alert set{member ? ` for ${member.email}` : ''}.</p>
            <PreviewNote>No email is sent yet: the alert is saved in this browser.</PreviewNote>
          </div>
        ) : member ? (
          <button type="button" onClick={setAlert} className="btn btn-text">
            Set my alert <span className="btn-arrow" aria-hidden="true">→</span>
          </button>
        ) : (
          <SignUpField
            source="early-access"
            label="Email for the early-access alert"
            buttonLabel="Set alert"
            doneMessage="Alert set. We'll tell you when early access opens."
            className="w-full"
            layout="stacked"
          />
        )}
      </li>
    </ol>
  );
}
