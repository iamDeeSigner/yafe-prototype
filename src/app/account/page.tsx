import type { Metadata } from 'next';
import AccountView from '@/components/account/AccountView';

// Figma "9 · Account" (desktop 65:3064, phone 65:2958). Everything on it lives
// in this browser for now, so the page itself is a client view.

export const metadata: Metadata = {
  title: 'Account',
  description: 'Your orders, your sizes, drop alerts and settings.',
  robots: { index: false },
};

export default function AccountPage() {
  return <AccountView />;
}
