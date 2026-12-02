import type { Metadata } from 'next';
import SavedView from './SavedView';

// Figma "10 · Saved" (was Wishlist): desktop 65:3476, phone 65:3408.
// Nothing saved = state 67:3686.

export const metadata: Metadata = {
  title: 'Saved',
};

export default function SavedPage() {
  return <SavedView />;
}
