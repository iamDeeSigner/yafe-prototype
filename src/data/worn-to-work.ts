// "YAFE on the job · Worn to work, by you" on Home (Figma 34:238).
// The women here are fictional (the owner's decision, 2 Dec: no "Sample"
// labels; one disclosure on /preview covers the whole site). Each has a first
// name, a believable job and city, and the Drop 01 piece she wore; nothing
// else is claimed (no quotes, no ratings). The photos come from the people
// slots and may be swapped behind a name later. Replace with real customers
// as they share photos.

import type { PeopleSlot } from '@/data/people';
import { getProductById } from '@/data/products';

export type WornToWork = {
  slot: PeopleSlot;
  name: string;
  /** Her job, with a generic employer: never a real company. */
  role: string;
  city: 'Lagos' | 'Abuja' | 'Port Harcourt';
  /** The Drop 01 piece she wore (product id). */
  pieceId: string;
  fictional: true;
};

export const wornToWork: WornToWork[] = [
  { slot: 'customer-1', name: 'Temi', role: 'Associate at a law firm', city: 'Lagos', pieceId: 'yafe-005', fictional: true },
  { slot: 'customer-2', name: 'Nneka', role: 'Product manager at a fintech', city: 'Lagos', pieceId: 'yafe-007', fictional: true },
  { slot: 'customer-3', name: 'Hauwa', role: 'Policy consultant', city: 'Abuja', pieceId: 'yafe-004', fictional: true },
  { slot: 'customer-4', name: 'Ebiere', role: 'Engineer at an energy firm', city: 'Port Harcourt', pieceId: 'yafe-003', fictional: true },
];

const GARMENT: Record<string, string> = { Blazers: 'blazer', Trousers: 'trousers', Blouses: 'blouse', Dresses: 'dress' };

/** "the Adaeze blazer": the piece's first name and garment, as people say it. */
export function pieceShortName(pieceId: string): string | null {
  const p = getProductById(pieceId);
  if (!p) return null;
  return `the ${p.name.split(' ')[0]} ${GARMENT[p.category] ?? p.category.toLowerCase()}`;
}
