import type { Metadata } from 'next';
import { Suspense } from 'react';
import OrderTracking from '@/components/account/OrderTracking';

// Figma "Account · Order tracking" (desktop 65:3289, phone 65:3181). Orders
// live in this browser for now (STORE_KEYS.orders), so the view is client-side.
// It reads ?placed=1 (set by checkout) with useSearchParams, so it sits in
// a Suspense boundary.

type Props = { params: Promise<{ id: string }> };

function decode(id: string) {
  try {
    return decodeURIComponent(id);
  } catch {
    return id;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: `Order ${decode(id)}`, robots: { index: false } };
}

export default async function OrderPage({ params }: Props) {
  const { id } = await params;
  return (
    <Suspense fallback={<div className="min-h-[calc(100svh-67px)]" aria-busy="true" />}>
      <OrderTracking id={decode(id)} />
    </Suspense>
  );
}
