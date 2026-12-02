'use client';

import Link from 'next/link';
import { useId, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import Icon from '@/components/ui/Icon';
import type { HelpGroup } from '@/data/help';
import { STORE_KEYS, type StoredOrder } from '@/lib/local-store';
import { allOrders, toOrderView } from '@/components/account/orders';
import { useNow } from '@/components/account/useNow';
import { useStored } from '@/components/account/useStored';

// The top of the Help page (Figma "14 · Help": 66:3713 / 66:3610) with the
// Mobbin pass (docs/site/MOBBIN-NOTES.md, "Help"):
// - a search field in the hero that filters the questions on the page;
// - the topics as a 2×2 grid on phone, each jumping to its group;
// - the questions grouped under the topics, carrying the anchors other pages
//   link to (#delivery, #returns, #size-guide, #orders);
// - "Help with order YF-…" when this browser has a test order.
// Best Practices pass: ink text and a cobalt eyebrow on the mist hero
// (contrast), and the size guide's letter-to-UK table.

type Props = {
  intro: string;
  whatsapp: { label: string; href: string };
  groups: HelpGroup[];
};

const anchor = 'scroll-mt-28 lg:scroll-mt-36';

/** Lower case, no punctuation; "sizes" also finds "size". */
function words(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}₦]+/gu, ' ')
    .split(' ')
    .filter(Boolean)
    .map((w) => (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w));
}

export default function HelpBrowser({ intro, whatsapp, groups }: Props) {
  const id = useId();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsHeadingRef = useRef<HTMLHeadingElement>(null);

  const terms = words(query);
  const searching = terms.length > 0;
  const shown = groups
    .map((g) => {
      if (!searching) return g;
      const groupText = `${g.title} ${g.text} ${g.keywords}`.toLowerCase();
      return {
        ...g,
        questions: g.questions.filter((item) => {
          const hay = `${groupText} ${item.q} ${item.a}`.toLowerCase();
          return terms.every((t) => hay.includes(t));
        }),
      };
    })
    .filter((g) => g.questions.length > 0);
  const total = shown.reduce((n, g) => n + g.questions.length, 0);
  // A short list of results opens, so the answers show straight away.
  const openResults = searching && total > 0 && total <= 3;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    resultsHeadingRef.current?.focus();
  };

  return (
    <>
      {/* Hero, with search */}
      <section aria-labelledby="help-title" className="bg-mist">
        <div className="container-site flex flex-col items-start gap-4 py-8 lg:py-16">
          <p className="t-eyebrow text-cobalt">Help</p>
          <h1 id="help-title" className="t-h1">
            How can we help?
          </h1>
          <p className="t-body-lg measure text-ink">{intro}</p>
          <form role="search" onSubmit={onSubmit} className="w-full lg:max-w-[560px]">
            <label htmlFor={id} className="sr-only">
              Search help
            </label>
            <div className="relative">
              <Icon name="search" size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
              <input
                ref={inputRef}
                id={id}
                type="search"
                enterKeyHint="search"
                autoComplete="off"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape' && query) {
                    e.preventDefault();
                    setQuery('');
                  }
                }}
                placeholder="Search delivery, returns, sizes…"
                aria-controls="help-questions"
                className="input pl-12 pr-12 [&::-webkit-search-cancel-button]:appearance-none"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  className="absolute right-0.5 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-md text-muted hover:text-ink"
                >
                  <Icon name="close" size={20} />
                </button>
              )}
            </div>
          </form>
          <Link href={whatsapp.href} className="btn btn-primary w-full lg:w-auto">
            {whatsapp.label} <span className="btn-arrow" aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      {/* Order help and topics: put away while searching, so results sit under the search */}
      {!searching && (
        <section aria-label="Help topics" className="container-site flex flex-col gap-3 pt-8 lg:gap-6 lg:pt-16">
          <OrderHelp />
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-6">
            {groups
              .filter((g) => g.topic)
              .map((g) => (
                <li key={g.id}>
                  <a
                    href={`#${g.id}`}
                    className="flex h-full flex-col gap-1.5 rounded-lg border border-line p-4 transition-colors duration-200 hover:border-ink lg:p-6"
                  >
                    <span className="t-h3">{g.title}</span>
                    <span className="t-small text-muted">{g.short}</span>
                  </a>
                </li>
              ))}
          </ul>
        </section>
      )}

      {/* Questions, grouped by topic */}
      <section id="help-questions" aria-labelledby="questions-title" className="container-site flex flex-col gap-8 py-8 lg:gap-12 lg:py-16">
        <div className="flex flex-col gap-2">
          <h2 ref={resultsHeadingRef} id="questions-title" tabIndex={-1} className="t-h2 outline-none">
            Questions
          </h2>
          <p role="status" className="t-small text-muted">
            {searching
              ? total > 0
                ? `${total} ${total === 1 ? 'answer' : 'answers'} for “${query.trim()}”`
                : `No answers for “${query.trim()}”`
              : ''}
          </p>
        </div>

        {searching && total === 0 && (
          <div className="flex flex-col items-start gap-2 rounded-lg border border-line p-6">
            <p className="t-body-lg">Try another word</p>
            <p className="t-small text-muted">Like delivery, size or exchange. Or write to us below.</p>
            <div className="-my-[15px] flex flex-wrap gap-x-6">
              <a href="#contact" className="btn btn-text">
                Write to us <span className="btn-arrow" aria-hidden="true">→</span>
              </a>
              <button
                type="button"
                className="btn btn-text"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
              >
                Clear search
              </button>
            </div>
          </div>
        )}

        {shown.map((g) => (
          <section key={g.id} id={g.id} aria-labelledby={`${g.id}-title`} className={`${anchor} flex flex-col gap-3`}>
            <div className="flex flex-col items-start gap-1.5">
              <h3 id={`${g.id}-title`} className="t-h3">
                {g.title}
              </h3>
              <p className="t-small text-muted">{g.text}</p>
              {g.link && (
                <Link href={g.link.href} className="btn btn-text -my-[15px]">
                  {g.link.label} <span className="btn-arrow" aria-hidden="true">→</span>
                </Link>
              )}
              {g.sizeTable && g.sizeTable.length > 0 && <SizeTable rows={g.sizeTable} />}
              {g.note && <p className="t-small text-muted">{g.note}</p>}
            </div>
            <div className="flex flex-col gap-3">
              {g.questions.map((item) => (
                <details key={item.q} className="accordion" open={openResults ? true : undefined}>
                  <summary>{item.q}</summary>
                  <div className="accordion-body">
                    <p>
                      {item.a}
                      {item.link && (
                        <>
                          {' '}
                          <Link href={item.link.href} className="link-quiet text-cobalt">
                            {item.link.label}
                          </Link>
                        </>
                      )}
                    </p>
                  </div>
                </details>
              ))}
            </div>
          </section>
        ))}
      </section>
    </>
  );
}

/** "Help with order YF-…": only for test orders placed in this browser. */
function OrderHelp() {
  const stored = useStored<StoredOrder[]>(STORE_KEYS.orders);
  const now = useNow();
  const latest = stored ? allOrders(stored).find((o) => !o.fictional) : undefined;
  const hasCard = Boolean(latest);

  // The card arrives after the page has loaded, so it pushes the groups down.
  // If the visitor came for an anchor (/help#delivery), keep that in view.
  useLayoutEffect(() => {
    if (!hasCard || !window.location.hash) return;
    const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
    target?.scrollIntoView({ block: 'start' });
  }, [hasCard]);

  if (!latest) return null;
  const view = toOrderView(latest, now);
  return (
    <div className="flex flex-col items-start gap-1 rounded-lg bg-blush-soft p-4 lg:flex-row lg:items-center lg:gap-6 lg:p-6">
      <div className="flex flex-col gap-0.5 lg:flex-1">
        <p className="t-body-lg">Help with order {view.id}</p>
        <p className="t-small text-muted">{view.statusLine}</p>
      </div>
      <Link href={`/account/orders/${encodeURIComponent(view.id)}`} className="btn btn-text -my-[15px] lg:my-0">
        Open the order <span className="btn-arrow" aria-hidden="true">→</span>
      </Link>
    </div>
  );
}

/** Size guide: our size letters and their UK sizes (from the fit quiz). */
function SizeTable({ rows }: { rows: { size: string; uk: string }[] }) {
  return (
    <table className="mt-4 w-full max-w-[480px] table-fixed border-collapse text-center">
      <caption className="t-small mb-2 text-left text-muted">Our sizes and their UK sizes</caption>
      <thead>
        <tr className="border-b border-line">
          <th scope="col" className="t-small w-14 py-2 pr-3 text-left font-normal text-muted">
            Size
          </th>
          {rows.map((r) => (
            <th key={r.size} scope="col" className="t-body py-2 font-normal text-ink">
              {r.size}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        <tr className="border-b border-line">
          <th scope="row" className="t-small py-2 pr-3 text-left font-normal text-muted">
            UK
          </th>
          {rows.map((r) => (
            <td key={r.size} className="t-body py-2 text-ink">
              {r.uk}
            </td>
          ))}
        </tr>
      </tbody>
    </table>
  );
}
