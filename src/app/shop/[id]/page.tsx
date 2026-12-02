import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProductById, products } from '@/data/products';
import { getProductView } from '@/data/images';
import ProductView from './ProductView';

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return products.map((p) => ({ id: p.id }));
}

const firstSentence = (s: string) => s.split(/(?<=\.)\s+/)[0] ?? s;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = getProductById(id);
  if (!product) return { title: 'Piece not found' };
  const description = `${firstSentence(product.description)} ${product.sizeInsight}`;
  return {
    title: product.name,
    description,
    openGraph: {
      title: `${product.name} · YAFE`,
      description,
      images: [{ url: getProductView(product.id, 'front'), width: 1600, height: 2400, alt: `${product.name} on a hanger` }],
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const product = getProductById(id);
  if (!product) notFound();
  return <ProductView productId={product.id} />;
}
