export interface Product {
  id: string;
  name: string;
  price: number;
  category: Category;
  description: string;
  sizes: string[];
  colors: string[];
  /** Old prototype fields: invented, never shown. Not set on newer pieces. */
  artisanName?: string;
  artisanYears?: number;
  image: string;
  sizeInsight: string;
  /** The short fit note under the product card (Figma "2 · Shop" cards). */
  fitShort: string;
}

export const products: Product[] = [
  {
    id: 'yafe-001',
    name: 'Ngozi Boyfriend Blazer',
    price: 36000,
    category: 'Blazers',
    description:
      'A relaxed, oversized blazer with rolled cuffs and patch pockets. Crafted in bold ankara-print fabric that commands attention. Soft unstructured shoulders for effortless Lagos chic.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Ankara Print', 'Camel', 'Slate Grey'],
    artisanName: 'Mama Nkechi Tailoring',
    artisanYears: 14,
    image: '/products/drop01/yafe-001/front.jpg',
    sizeInsight:
      'Cut oversized on purpose. Take your usual size for a relaxed drape.',
    fitShort: 'Intentionally oversized',
  },
  {
    id: 'yafe-002',
    name: 'Oluwaseun Pencil Dress',
    price: 42000,
    category: 'Dresses',
    description:
      'A sophisticated draped midi pencil dress with an asymmetric neckline. Fully lined with stretch for all-day comfort. The perfect boardroom-to-dinner transition piece.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Wine Red', 'Black', 'Deep Teal'],
    artisanName: 'House of Funke',
    artisanYears: 18,
    image: '/products/drop01/yafe-002/front.jpg',
    sizeInsight:
      'Close-fitting, with stretch. Prefer room through the hips? Go up a size.',
    fitShort: 'Body-skimming: size up for ease',
  },
  {
    id: 'yafe-003',
    name: 'Chidinma Peplum Blouse',
    price: 29000,
    category: 'Blouses',
    description:
      'A statement peplum blouse with dramatic balloon sleeves and a cinched waist tie. The structured peplum adds polish to any trouser or skirt combination.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Black & White Print', 'Emerald', 'Blush'],
    artisanName: 'Zainab Couture Studio',
    artisanYears: 7,
    image: '/products/drop01/yafe-003/front.jpg',
    sizeInsight:
      'Fitted at the bust, relaxed through the peplum. Take your usual size.',
    fitShort: 'Fitted at the bust',
  },
  {
    id: 'yafe-004',
    name: 'Amina Silk Shell Blouse',
    price: 31000,
    category: 'Blouses',
    description:
      'A minimalist off-shoulder shell blouse in airy silk-blend fabric. Clean enough to stand alone, polished enough to layer under blazers. French seam finishing throughout.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Navy', 'Ivory', 'Soft Lilac'],
    artisanName: 'Zainab Couture Studio',
    artisanYears: 7,
    image: '/products/drop01/yafe-004/front.jpg',
    sizeInsight:
      'Relaxed through the body. For a neater tuck, go down a size.',
    fitShort: 'Relaxed through the body',
  },
  {
    id: 'yafe-005',
    name: 'Adaeze Structured Blazer',
    price: 38500,
    category: 'Blazers',
    description:
      'A sharp, tailored blazer with clean lines and a nipped waist with belt detail. Crafted in rich jewel tones.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Royal Purple', 'Navy', 'Charcoal'],
    artisanName: 'Mama Nkechi Tailoring',
    artisanYears: 14,
    image: '/products/drop01/yafe-005/front.jpg',
    sizeInsight:
      'Runs slightly fitted through the shoulders. Between sizes? Go up.',
    fitShort: 'Runs slightly fitted at the shoulders',
  },
  {
    id: 'yafe-006',
    name: 'Folake Tailored Pants',
    price: 32000,
    category: 'Trousers',
    description:
      'Slim straight-leg trousers with pressed creases and belt loops. A wardrobe essential cut from mid-weight suiting fabric with just enough stretch for comfort.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Stone', 'Black', 'Navy'],
    artisanName: 'Stitches by Amara',
    artisanYears: 9,
    image: '/products/drop01/yafe-006/front.jpg',
    sizeInsight:
      'True to size at the waist. Slim through the thigh with a straight leg. Ankle-length cut sits just above the shoe.',
    fitShort: 'True to size at the waist',
  },
  {
    id: 'yafe-007',
    name: 'Ifeoma Wide Leg Pants',
    price: 28500,
    category: 'Trousers',
    description:
      'Elegant wide-leg trousers in bold adire-inspired print with a high waist and flowing silhouette. Pairs beautifully with a solid blazer for a polished look.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Green Print', 'Black', 'Cream'],
    artisanName: 'Stitches by Amara',
    artisanYears: 9,
    image: '/products/drop01/yafe-007/front.jpg',
    sizeInsight:
      'Generous through the hip. True to size at the waist. Inseam is 32 inches, ideal for pairing with heels.',
    fitShort: 'Generous through the hip',
  },
  {
    id: 'yafe-008',
    name: 'Yetunde Wrap Dress',
    price: 39500,
    category: 'Dresses',
    description:
      'A classic wrap dress with a V-neckline and tie waist. The draped fabric moves with you. Three-quarter sleeves add coverage for air-conditioned offices.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Midnight Blue', 'Wine', 'Forest Green'],
    artisanName: 'House of Funke',
    artisanYears: 18,
    image: '/products/drop01/yafe-008/front.jpg',
    sizeInsight:
      'The wrap adjusts at the waist. Take your usual size for the best fit at the shoulders and sleeves.',
    fitShort: 'Adjustable wrap',
  },
  {
    id: 'yafe-009',
    name: 'Kemi Double-Breasted Blazer',
    price: 41000,
    category: 'Blazers',
    description:
      'A longline double-breasted blazer in cream crepe, with sharp peak lapels, six buttons and two flap pockets. Structured shoulders make it the statement jacket of the drop.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Cream', 'Ivory', 'Camel'],
    image: '/products/drop01/yafe-009/front.jpg',
    sizeInsight:
      'Structured shoulders and a longline cut. Take your usual size; size up to wear it over knitwear.',
    fitShort: 'Structured shoulders, true to size',
  },
  {
    id: 'yafe-010',
    name: 'Bisi Crisp Shirt',
    price: 28500,
    category: 'Blouses',
    description:
      'A crisp long-sleeve shirt in white cotton poplin, with a soft point collar, buttoned cuffs and a curved hem. The base layer under every blazer.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    colors: ['White', 'Ivory', 'Cobalt'],
    image: '/products/drop01/yafe-010/front.jpg',
    sizeInsight:
      'A classic, slightly relaxed fit with room to tuck in. Take your usual size.',
    fitShort: 'Classic fit, made to tuck',
  },
  {
    id: 'yafe-011',
    name: 'Funmi Shift Dress',
    price: 33000,
    category: 'Dresses',
    description:
      'A clean short-sleeve shift dress in coral crepe, with a round neck and a hem just above the knee. Desk to dinner in one colour.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Coral', 'Black', 'Cobalt'],
    image: '/products/drop01/yafe-011/front.jpg',
    sizeInsight:
      'A straight shift with darts at the bust. True to size; size up if you need room through the hips.',
    fitShort: 'Straight cut: size up for hips',
  },
  {
    id: 'yafe-012',
    name: 'Halima Belted Trench',
    price: 42000,
    category: 'Layers',
    description:
      'A knee-length trench in camel cotton gabardine: double-breasted, with wide lapels, shoulder epaulettes and a tie belt. The commute layer over everything.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Camel', 'Stone', 'Navy'],
    image: '/products/drop01/yafe-012/front.jpg',
    sizeInsight:
      'Cut roomy to go over a blazer. Take your usual size; the belt does the shaping.',
    fitShort: 'Roomy, to layer over blazers',
  },
  {
    id: 'yafe-013',
    name: 'Zainab Tailored Waistcoat',
    price: 29500,
    category: 'Layers',
    description:
      'A fitted double-breasted waistcoat in grey check wool, with peak lapels, six buttons and welt pockets. Wear it on its own or under the blazers.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Grey Check', 'Black', 'Camel'],
    image: '/products/drop01/yafe-013/front.jpg',
    sizeInsight:
      'Fitted close to the body. Between sizes? Go up, especially to wear it over a shirt.',
    fitShort: 'Fitted: between sizes, go up',
  },
  {
    id: 'yafe-014',
    name: 'Ronke Sleeveless Day Dress',
    price: 36500,
    category: 'Dresses',
    description:
      'A sleeveless fit-and-flare day dress in navy cotton eyelet, with a high round neck, a fitted bodice and a full skirt to the knee.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Navy', 'Cobalt', 'Black'],
    image: '/products/drop01/yafe-014/front.jpg',
    sizeInsight:
      'Fitted bodice, full skirt. Choose by your bust and waist; the skirt gives room at the hip.',
    fitShort: 'Fitted bodice, full skirt',
  },
  {
    id: 'yafe-015',
    name: 'Tolu Flutter-Sleeve Shift Dress',
    price: 34000,
    category: 'Dresses',
    description:
      'An easy shift dress in black crepe with short flutter sleeves and a round neck. Straight through the body, with a hem just above the knee.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Black', 'Navy', 'Cobalt'],
    image: '/products/drop01/yafe-015/front.jpg',
    sizeInsight:
      'An easy, straight shift with room through the body. Take your usual size.',
    fitShort: 'Easy fit through the body',
  },
];

export const categories = ['Blazers', 'Trousers', 'Blouses', 'Dresses', 'Layers'] as const;

export type Category = (typeof categories)[number];

export function getProductsByCategory(category: Category): Product[] {
  return products.filter((p) => p.category === category);
}

export function getProductById(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
  }).format(price);
}
