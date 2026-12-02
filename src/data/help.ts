// Help page content (Figma "14 · Help": desktop 66:3713, phone 66:3610).
// Facts come from the business plan (slides 14 and 26) and BRAND-CORE:
// same-day delivery in Lagos, 24–48 hours elsewhere in Nigeria, delivery paid
// by the customer, no free-returns promise. The returns policy and the
// contact email are still "to confirm", so neither is stated as final here.
// Payment methods are the ones checkout offers (src/data/checkout.ts), in
// test mode.
//
// Mobbin pass (docs/site/MOBBIN-NOTES.md, "Help"): the questions are grouped
// under the topics. Each group carries the anchor other pages link to
// (#delivery, #returns, #size-guide, #orders), and the topic cards at the
// top jump to them.
//
// Best Practices pass: delivery fees are "to confirm" (no fee is set yet), the
// size guide shows the letter-to-UK sizes the fit quiz uses (fit-quiz.ts),
// and WhatsApp is only promised once the line is live.

import { fitQuizQuestions } from '@/data/fit-quiz';
import { formatDropDate, isWhatsappLive, NEXT_DROP, whatsappHref } from '@/data/site';

export type HelpLink = { label: string; href: string };

export type HelpQuestion = {
  q: string;
  /** Plain text, so the page search can read it. */
  a: string;
  link?: HelpLink;
};

export type HelpGroup = {
  id: string;
  title: string;
  /** One line for the topic card. */
  short: string;
  /** The group's opening line. */
  text: string;
  link?: HelpLink;
  /** A size table under the opening line: our letters and their UK sizes. */
  sizeTable?: { size: string; uk: string }[];
  /** A short line under the table. */
  note?: string;
  /** Extra words people search with (not shown). */
  keywords: string;
  /** Shown as a topic card at the top. */
  topic: boolean;
  questions: HelpQuestion[];
};

/** Our size letters with their UK sizes, as the fit quiz lists them. */
function sizeTable(): { size: string; uk: string }[] {
  const usual = fitQuizQuestions.find((q) => q.id === 'usual-size');
  return (usual?.options ?? []).map((o) => ({ size: o.label, uk: (o.detail ?? '').replace(/^UK\s*/i, '') }));
}

/** Built per request: the drop date and WhatsApp links come from site.ts. */
export function getHelpGroups(): HelpGroup[] {
  const dropDate = formatDropDate();
  const live = isWhatsappLive();
  return [
    {
      id: 'delivery',
      title: 'Delivery',
      short: 'Same-day in Lagos',
      text: 'Same-day in Lagos. 24–48 hours across Nigeria. Delivery is extra; fees are still to confirm with our delivery partner.',
      keywords: 'shipping ship deliver arrive arrival when how long lagos nigeria fee cost price rider courier late',
      topic: true,
      questions: [
        {
          q: 'When will my order arrive?',
          a: 'Same-day in Lagos. 24–48 hours anywhere else in Nigeria. You can follow each step in your account.',
          link: { label: 'Track an order', href: '/account#orders' },
        },
        {
          q: 'How much is delivery?',
          a: 'Delivery is extra, paid by you. Fees are still to confirm with our delivery partner.',
        },
        {
          q: 'Do you deliver outside Lagos?',
          a: 'Yes, across Nigeria, in 24–48 hours. Same-day delivery is for Lagos addresses.',
        },
      ],
    },
    {
      id: 'returns',
      title: 'Returns and exchanges',
      short: 'Wrong size? Message us',
      text: "Wrong size? Message us and we'll sort an exchange or return. Full policy to confirm.",
      link: { label: 'Message us', href: whatsappHref("Hi YAFE, I'd like to exchange a size.") },
      keywords: 'return refund exchange swap change wrong size too small too big send back damaged',
      topic: true,
      questions: [
        {
          q: 'Can I exchange a size?',
          a: "Message us and we'll sort an exchange or a return. The full returns policy is still to confirm, and it will be here before launch.",
        },
        {
          q: 'How do I start an exchange?',
          a: "Message us with your order number (it starts with YF-) and the size you'd like. Your order number is in your account.",
          link: { label: 'Message us', href: whatsappHref("Hi YAFE, I'd like to exchange a size.") },
        },
      ],
    },
    {
      id: 'size-guide',
      title: 'Size guide',
      short: 'The 8-question fit quiz',
      text: 'Take the 8-question fit quiz, or read the fit note on each piece.',
      link: { label: 'Take the fit quiz', href: '/fit-quiz' },
      sizeTable: sizeTable(),
      note: 'Body measurements for each size are to come.',
      keywords: 'size sizes sizing fit fitting measure measurements chart table uk conversion quiz xs small medium large xl xxl',
      topic: true,
      questions: [
        {
          q: 'How does the fit quiz work?',
          a: 'Eight questions, no tape measure. We do the maths and show your size in every piece, with a fit note on each one.',
          link: { label: 'Take the fit quiz', href: '/fit-quiz' },
        },
        {
          q: 'Where do I see my size?',
          a: 'After the quiz, your size shows on every piece and in your account, under Fit profile.',
          link: { label: 'Your fit profile', href: '/account#fit-profile' },
        },
      ],
    },
    {
      id: 'orders',
      title: 'Orders',
      short: 'Track an order',
      text: live
        ? 'Track your order in your account. Updates come on WhatsApp.'
        : 'Track your order in your account. WhatsApp updates start when our line opens.',
      link: { label: 'Track an order', href: '/account#orders' },
      keywords: 'order orders track tracking where status pay payment card bank transfer ussd account',
      topic: true,
      questions: [
        {
          q: 'Where is my order?',
          a: 'Open your account and pick the order. It shows each step, from packed to delivered.',
          link: { label: 'Track an order', href: '/account#orders' },
        },
        {
          q: 'How can I pay?',
          a: 'By card, bank transfer or USSD, chosen at checkout. On this preview site, orders are test orders and no money is taken.',
        },
      ],
    },
    {
      id: 'drops-insiders',
      title: 'Drops and Insiders',
      short: 'Drops and Insiders',
      text: 'Drops come four times a year. Insiders shop 48 hours early.',
      keywords: 'drop drops next launch date new collection insiders member membership circle circles masterclass letter',
      topic: false,
      questions: [
        {
          q: 'When is the next drop?',
          a: dropDate
            ? `${NEXT_DROP.name} opens ${dropDate}, Lagos time${NEXT_DROP.provisional ? ' (provisional date)' : ''}. Drops come four times a year.`
            : `${NEXT_DROP.name} has no date yet. Drops come four times a year.`,
          link: dropDate ? { label: 'See the drops', href: '/drops' } : { label: 'Get the drop alert', href: '/drops' },
        },
        {
          q: 'What do Insiders get?',
          a: 'First look at every drop (Insiders shop 48 hours early), the monthly letter, the masterclasses and mentorship circles. Membership is ₦5,000 a month.',
          link: { label: 'About Insiders', href: '/insiders' },
        },
      ],
    },
  ];
}

export const contactSubjects = ['An order', 'Delivery', 'Returns and exchanges', 'Sizing and fit', 'Insiders', 'Something else'] as const;
