import Link from 'next/link';

// The 404's ways on (Figma 67:3855 / 67:3611, with the Mobbin pass in
// docs/site/MOBBIN-NOTES.md): a search field that's always there (it goes to
// the shop, /shop?q=…, like the header search) and three links.

const places = [
  { label: 'Shop', href: '/shop' },
  { label: 'Fit quiz', href: '/fit-quiz' },
  { label: 'The Diary', href: '/diary' },
];

export default function StateSearch() {
  return (
    <>
      <form role="search" action="/shop" className="flex w-full gap-2">
        <label htmlFor="not-found-search" className="sr-only">
          Search the shop
        </label>
        <input id="not-found-search" name="q" type="search" placeholder="Search the shop" className="input min-w-0 flex-1" />
        <button type="submit" className="btn btn-soft shrink-0">
          Search
        </button>
      </form>
      <nav aria-label="Other places to go">
        <ul className="-my-[15px] flex flex-wrap justify-center gap-x-6">
          {places.map((p) => (
            <li key={p.href}>
              <Link href={p.href} className="btn btn-text">
                {p.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
