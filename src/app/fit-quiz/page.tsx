import type { Metadata } from 'next';
import { getProductById } from '@/data/products';
import FitQuizFlow, { type ReturnTo } from './FitQuizFlow';

export const metadata: Metadata = {
  title: 'Fit quiz',
  description: 'Eight questions, no tape measure. Get your size for every YAFE piece, with a fit note on each one.',
};

// Started from a piece ("Find my fit" on /shop/<id>), the quiz is opened as
// /fit-quiz?return=/shop/<id> and the result sends her back to that piece.
// Only /shop/<id> paths for a piece we sell are accepted, so the link can't
// point anywhere else.
const RETURN_PATH = /^\/shop\/([A-Za-z0-9_-]+)$/;

export default async function FitQuizPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const raw = (await searchParams).return;
  const match = typeof raw === 'string' ? RETURN_PATH.exec(raw) : null;
  const product = match ? getProductById(match[1]) : undefined;
  const returnTo: ReturnTo | null = product && match ? { href: match[0], productId: product.id, name: product.name } : null;

  return <FitQuizFlow returnTo={returnTo} />;
}
