'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import StateScreen from '@/components/states/StateScreen';
import { contactCta, whatsappHref } from '@/data/site';

// Figma "State · Back shortly" (67:3832): shows when a page fails to load.
// Next.js keeps the header and footer around it. "Try again" re-renders the
// page; the bag lives in this browser, so it is safe either way.

export default function ErrorPage({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[calc(100svh-67px)] items-center lg:min-h-[640px]">
      <StateScreen
        illustration="sewing-kit.png"
        title="Back shortly"
        body={<p>This page didn&apos;t load, and it&apos;s on us. Your bag is safe; try again in a moment.</p>}
      >
        <button type="button" onClick={() => unstable_retry()} className="btn btn-soft w-full lg:w-auto">
          Try again
        </button>
        <Link href={whatsappHref('Hi YAFE, a page on the site would not load.')} className="btn btn-text -my-[15px] lg:my-0">
          {contactCta().short}
        </Link>
      </StateScreen>
    </div>
  );
}
