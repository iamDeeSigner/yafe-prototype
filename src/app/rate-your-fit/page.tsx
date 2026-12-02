import type { Metadata } from 'next';
import { Suspense } from 'react';
import RateYourFitForm from './RateYourFitForm';

export const metadata: Metadata = {
  title: 'Rate your fit',
  description: 'Tell us how each piece fits. Your answers sharpen the fit notes for every woman who shops after you.',
};

export default function RateYourFitPage() {
  return (
    <Suspense>
      <RateYourFitForm />
    </Suspense>
  );
}
