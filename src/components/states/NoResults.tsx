import Image from 'next/image';
import Link from 'next/link';
import Form from 'next/form';
import Icon from '@/components/ui/Icon';

// Figma "State · No results · Phone" (67:3657): the hand mirror and swatch
// illustration, what was searched for, a hint, the types to browse instead,
// and a clear way back. With `searchAction`, the search stays editable in a
// field with × to clear it (Mobbin notes, Empty states). Used by the shop;
// reusable anywhere a list comes back empty.

type TypeLink = { label: string; href: string };

type Props = {
  /** What she searched for. Leave empty when a filter, not a search, came back empty. */
  query?: string;
  /** Overrides the heading (e.g. for an empty filter). */
  title?: string;
  /** The line under the heading. */
  hint?: string;
  /** Where the editable search field submits (?q=). Shown only with a query. */
  searchAction?: string;
  /** Types to browse instead (chips). */
  types?: TypeLink[];
  /** The way back: where "Clear search" (or ×) goes. */
  clearHref?: string;
  clearLabel?: string;
  showIllustration?: boolean;
  /** Heading level, so the state fits the page's outline. */
  headingLevel?: 'h1' | 'h2';
  className?: string;
};

export default function NoResults({
  query,
  title,
  hint = 'Try a shorter word, or browse by type.',
  searchAction,
  types = [],
  clearHref = '/shop',
  clearLabel = 'Clear search',
  showIllustration = true,
  headingLevel = 'h2',
  className = '',
}: Props) {
  const Heading = headingLevel;
  const heading = title ?? (query ? `No pieces match “${query}”` : 'No pieces here yet');
  const withField = Boolean(searchAction && query);

  return (
    <section
      aria-live="polite"
      className={`mx-auto flex w-full max-w-120 flex-col items-center gap-4 px-2 pb-12 pt-6 text-center ${className}`}
    >
      {showIllustration && (
        <div className="relative size-[220px] shrink-0">
          <Image src="/brand/illustrations/mirror.png" alt="" fill sizes="220px" className="object-contain" />
        </div>
      )}
      <Heading className="t-h2 text-ink">{heading}</Heading>
      {hint ? <p className="t-body text-muted">{hint}</p> : null}

      {withField && (
        <Form action={searchAction!} role="search" className="flex w-full gap-2 text-left">
          <label htmlFor="no-results-q" className="sr-only">
            Search the shop
          </label>
          <div className="relative min-w-0 flex-1">
            <input
              id="no-results-q"
              name="q"
              type="search"
              defaultValue={query}
              autoComplete="off"
              enterKeyHint="search"
              className="input pr-12 [&::-webkit-search-cancel-button]:hidden"
            />
            <Link
              href={clearHref}
              aria-label={clearLabel}
              className="absolute right-0.5 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full text-muted hover:text-ink"
            >
              <Icon name="close" size={20} />
            </Link>
          </div>
          <button type="submit" className="btn btn-soft shrink-0 px-4" aria-label="Search">
            <Icon name="search" size={20} />
          </button>
        </Form>
      )}

      {types.length > 0 ? (
        <ul className="flex flex-wrap justify-center gap-2" aria-label="Browse by type">
          {types.map((t) => (
            <li key={t.href}>
              <Link href={t.href} className="chip min-h-11">
                {t.label}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}

      {!withField && (
        <Link href={clearHref} className="btn btn-text">
          {clearLabel}
        </Link>
      )}
    </section>
  );
}
