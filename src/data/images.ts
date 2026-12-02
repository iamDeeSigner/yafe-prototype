// ─── Product images: the generated Drop 01 set ──────────────────────────────
// Every piece on the same wall, on the same hanger, in the same light. Five
// views each, kept whole (no cut-outs). Built by scripts/build-site-images.mjs.

export type ProductView = 'front' | 'three-quarter' | 'side' | 'back' | 'detail';

export const productViews: { key: ProductView; label: string }[] = [
  { key: 'front', label: 'Front' },
  { key: 'three-quarter', label: 'Three-quarter' },
  { key: 'side', label: 'Side' },
  { key: 'back', label: 'Back' },
  { key: 'detail', label: 'Close-up' },
];

export function getProductView(productId: string, view: ProductView): string {
  return `/products/drop01/${productId}/${view}.jpg`;
}

export function getProductImage(productId: string): string {
  return getProductView(productId, 'front');
}

export function getProductGallery(productId: string): string[] {
  return productViews.map((v) => getProductView(productId, v.key));
}

// ─── Approved photography (Tolani's picks, 1 Dec 2026) ──────────────────────
// Only these go on the site. Credits are in docs/brand and the Approved folder.

export const approvedPhotos = {
  blueJacket: { src: '/photos/pexels_1.jpg', alt: 'A woman in a cobalt jacket, hand at her temple', credit: 'Bigshow Lamar Campton, Pexels' },
  redGround: { src: '/photos/unsplash_3.jpg', alt: 'A woman in a black blazer against a red wall', credit: 'Lola Azizada, Unsplash' },
  stripedSuit: { src: '/photos/pexels_2.jpg', alt: 'A woman in a navy pinstripe suit, hands on hips', credit: 'Oscar Steiner, Pexels' },
  whiteSuit: { src: '/photos/pexels_15.jpg', alt: 'A woman with long braids in a white suit by the water', credit: 'cottonbro studio, Pexels' },
  redSuit: { src: '/photos/burst_1.jpg', alt: 'A woman in a red trouser suit seated on a red set', credit: 'Shopify Burst' },
  pleatedSkirt: { src: '/photos/lummi_8.jpg', alt: 'A woman in a red jacket and pleated skirt against blue and orange walls', credit: 'Pablo Stanley, Lummi (AI-generated)' },
  printSkirt: { src: '/photos/lummi_9.jpg', alt: 'A woman with braids in a navy top and a printed skirt', credit: 'Semihan Dosunmu, Lummi (AI-generated)' },
} as const;

// ─── Hero & section images ─────────────────────────────────────────────────

export const heroImage = approvedPhotos.blueJacket.src;

export const aboutHeroImage = approvedPhotos.redGround.src;

export const collectionHeroImages: Record<string, string> = {
  'power-moves': approvedPhotos.redSuit.src,
  'weekend-edit': approvedPhotos.whiteSuit.src,
};

// Legacy (pages not redesigned yet). Not approved photography: replace when
// those pages are redesigned.
export const artisanHeroImage = 'https://images.unsplash.com/photo-1686628101920-990fec5e6fbc?auto=format&fit=crop&w=500&q=80';

export const artisanImages = [
  'https://images.unsplash.com/photo-1686628101920-990fec5e6fbc?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1717218335271-9c6ff39e1193?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1730140322846-e6be13da2ce1?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1687052034884-391a9e5ea8dd?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1687052093309-7a14efa58ecb?auto=format&fit=crop&w=400&q=80',
];

export const insidersVoteImages = {
  vneck: '/products/vneck.jpeg',
  mandarin: '/products/mandarin.jpeg',
};
