import type { Metadata } from 'next';
import WelcomeView from '@/components/insiders/WelcomeView';

// Figma "Insiders · Welcome · Desktop" 59:2501 and "· Phone" 59:2422.
// Added: her Insiders card (InsiderCard), drawn from the brand card, with her
// name and Insider code from the join saved in this browser. Without a saved
// join the page says she hasn't joined yet (WelcomeView).

export const metadata: Metadata = {
  title: 'Welcome to Insiders',
  robots: { index: false },
};

export default function InsidersWelcomePage() {
  return <WelcomeView />;
}
