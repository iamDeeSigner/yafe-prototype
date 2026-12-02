import type { Metadata } from 'next';
import Link from 'next/link';
import StateScreen from '@/components/states/StateScreen';
import StateSearch from '@/components/states/StateSearch';

// Figma "State · Page not found": desktop 67:3855, phone 67:3611. Shows for
// any address that doesn't match a page, inside the normal header and footer.

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false },
};

export default function NotFound() {
  return (
    <div className="flex min-h-[calc(100svh-67px)] items-center lg:block lg:min-h-0">
      <StateScreen
        illustration="broken-arch.png"
        title="We can't find that page"
        preload
        footer={<StateSearch />}
        body={
          <p>
            It may have moved, or the link has a typo.
            <span className="hidden lg:inline"> Drop 01 is still in the shop.</span>
          </p>
        }
      >
        <Link href="/shop" className="btn btn-primary w-full lg:w-auto">
          Back to the shop <span className="btn-arrow" aria-hidden="true">→</span>
        </Link>
      </StateScreen>
    </div>
  );
}
