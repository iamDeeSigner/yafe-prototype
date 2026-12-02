'use client';

import { useState, type ReactNode } from 'react';
import PersonPhoto from '@/components/diary/PersonPhoto';
import ReservePlace from '@/components/insiders/ReservePlace';
import {
  eventDateTile,
  eventFilters,
  eventMonth,
  eventWhen,
  events,
  type EventKind,
  type InsidersEvent,
} from '@/data/insiders';

// Figma "Masterclasses and events" 58:2328 / 58:2236: the filter chips under
// the intro, then "Coming up", three event cards. The chips filter the cards.
// Mobbin pass: a date tile on each photo ("Date to come" until it's set), an
// access tag per card, month headings once events have dates, and the chips
// on one sideways-scrolling line on phones.

function groupByMonth(list: InsidersEvent[]) {
  const groups: { month: string; items: InsidersEvent[] }[] = [];
  const dated = [...list].sort((a, b) => {
    if (!a.startsAt) return b.startsAt ? 1 : 0;
    if (!b.startsAt) return -1;
    return a.startsAt.localeCompare(b.startsAt);
  });
  for (const e of dated) {
    const month = eventMonth(e);
    const g = groups.find((x) => x.month === month);
    if (g) g.items.push(e);
    else groups.push({ month, items: [e] });
  }
  return groups;
}

function EventCard({ event, grouped }: { event: InsidersEvent; grouped: boolean }) {
  const tile = eventDateTile(event);
  const Title = grouped ? 'h4' : 'h3';
  return (
    <li id={event.id} className="flex scroll-mt-28 flex-col items-start gap-3">
      <div className="relative w-full">
        <PersonPhoto
          slot={event.photo}
          sizes="(min-width: 1024px) 400px, 100vw"
          className="h-[200px] w-full lg:h-[240px]"
        />
        <p className="absolute left-3 top-3 flex min-w-14 flex-col items-center rounded-md bg-paper px-2.5 py-1.5 text-center text-ink">
          {tile ? (
            <>
              <span className="font-serif text-[24px] leading-none">{tile.day}</span>
              <span className="t-eyebrow mt-1 text-[11px]">{tile.month}</span>
            </>
          ) : (
            <span className="t-eyebrow text-[11px] leading-[1.3]">
              Date
              <br />
              to come
            </span>
          )}
        </p>
      </div>
      <p className="t-eyebrow rounded-full bg-blush-soft px-2.5 py-1 text-[11px] text-ink">{event.access}</p>
      <p className="t-eyebrow text-coral-deep">{event.eyebrow}</p>
      <Title className="t-h3 text-ink">{event.title}</Title>
      <p className="t-small text-ink">{event.about}</p>
      <div className="flex flex-col gap-0.5">
        <p className="t-small text-muted">{event.detail}</p>
        <p className="t-small text-muted">
          {[eventWhen(event), event.area].filter(Boolean).join(' · ')}
        </p>
      </div>
      <ReservePlace event={event} />
    </li>
  );
}

export default function EventsList({ intro }: { intro: ReactNode }) {
  const [kind, setKind] = useState<EventKind | null>(null);
  const shown = kind ? events.filter((e) => e.kind === kind) : events;
  // Month headings only help once there are dates to sort by.
  const grouped = shown.some((e) => e.startsAt);
  const groups = grouped ? groupByMonth(shown) : [];

  return (
    <>
      <section className="container-site flex flex-col items-start gap-4 py-10 lg:py-20">
        {intro}
        <div
          role="group"
          aria-label="Show"
          className="hide-scrollbar -mx-[var(--gutter)] flex w-[calc(100%+2*var(--gutter))] gap-2 overflow-x-auto px-[var(--gutter)] *:shrink-0 lg:mx-0 lg:w-auto lg:flex-wrap lg:overflow-visible lg:px-0"
        >
          {eventFilters.map((f) => (
            <button
              key={f.label}
              type="button"
              className="chip"
              aria-pressed={kind === f.kind}
              aria-controls="events-list"
              onClick={() => setKind(f.kind)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </section>

      <section aria-labelledby="coming-up-title">
        <div id="events-list" className="container-site flex flex-col gap-6 py-10 lg:py-20">
          <h2 id="coming-up-title" className="t-h2 text-ink">
            Coming up
          </h2>
          {grouped ? (
            // Month by month; on desktop the months sit side by side.
            <div className="grid items-start gap-10 lg:grid-cols-3 lg:gap-6">
              {groups.map((g) => (
                <div key={g.month} className="flex flex-col gap-4">
                  <h3 className="t-eyebrow border-b border-line pb-2 text-ink">{g.month}</h3>
                  <ul className="flex flex-col gap-10">
                    {g.items.map((event) => (
                      <EventCard key={event.id} event={event} grouped />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <ul className="grid items-start gap-6 lg:grid-cols-3">
              {shown.map((event) => (
                <EventCard key={event.id} event={event} grouped={false} />
              ))}
            </ul>
          )}
          <p role="status" className="sr-only">
            {shown.length === 1 ? '1 event shown' : `${shown.length} events shown`}
          </p>
        </div>
      </section>
    </>
  );
}
