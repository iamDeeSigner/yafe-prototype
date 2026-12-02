import type { Metadata } from 'next';
import CheckoutView from './CheckoutView';

// Figma "12 · Checkout": desktop 39:627, phone 39:530. One page; payments
// run in test mode (stand-in "payments" in docs/site/STATUS-site-build.md, "Gaps").
// /checkout?demo=payment-failed shows the "Payment failed" state (67:3729).

export const metadata: Metadata = {
  title: 'Checkout',
  robots: { index: false },
};

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { demo } = await searchParams;
  return <CheckoutView demo={typeof demo === 'string' ? demo : undefined} />;
}
