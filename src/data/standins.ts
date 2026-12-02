// Stand-ins on the preview site: parts that need another service (payments,
// sign-in, email, WhatsApp, booking, the podcast) work here in a simple,
// clearly labelled way until the real service is connected. /preview lists
// them, with what replaces each one and where it shows.

export type StandIn = {
  id: string;
  /** What the visitor can do. */
  title: string;
  /** How the preview does it today. */
  now: string;
  /** What replaces it, from the business plan or the gaps list. */
  later: string;
  /** Where it shows on the site. */
  where: { label: string; href: string }[];
};

export const standIns: StandIn[] = [
  {
    id: 'payments',
    title: 'Paying for an order',
    now: 'Checkout runs in test mode: you pick a payment method, but no card details are asked for and nothing is charged. The order is saved in this browser.',
    later: 'A Nigerian payment provider (card, bank transfer, USSD). The plan marks the provider "to confirm".',
    where: [{ label: 'Checkout', href: '/checkout' }],
  },
  {
    id: 'sign-in',
    title: 'Signing in',
    now: 'You sign in with just your email address, and it is remembered in this browser. No password, no email is sent.',
    later: 'Email sign-in links (or a password), with the account kept on our side.',
    where: [{ label: 'Account', href: '/account' }],
  },
  {
    id: 'orders',
    title: 'Order tracking',
    now: 'Test orders from checkout show here, and their progress is worked out from the time they were placed. Until you place one, the demo account shows a fictional past order.',
    later: 'Live order status from the shop and the delivery partner.',
    where: [{ label: 'Your orders', href: '/account' }],
  },
  {
    id: 'email',
    title: 'Email sign-ups: drop alerts, the waitlist, the Insiders letter, early access, the Diary and the zine',
    now: 'Sign-ups are saved in this browser only. No email is sent yet.',
    later: 'Mailchimp, with one list for drop alerts, the waitlist and the Insiders letter.',
    where: [
      { label: 'Waitlist', href: '/waitlist' },
      { label: 'Footer sign-up', href: '/#footer' },
    ],
  },
  {
    id: 'whatsapp',
    title: 'WhatsApp concierge',
    now: 'The chat button opens a short menu of answers (sizing, delivery, returns, orders) on this site. Our WhatsApp number is not set yet.',
    later: 'Our WhatsApp Business line: "a real person, within the hour". Setting the number switches every button over.',
    where: [{ label: 'Chat button, every page', href: '/' }],
  },
  {
    id: 'next-drop',
    title: 'Next drop date',
    now: 'Drop 02 shows a provisional date (Saturday 6 March 2027, 9 am Lagos time), labelled as provisional.',
    later: 'The confirmed date.',
    where: [
      { label: 'Drops', href: '/drops' },
      { label: 'Home', href: '/' },
    ],
  },
  {
    id: 'insiders',
    title: 'Joining Insiders',
    now: 'Joining saves your details in this browser and takes you to the welcome page. No payment is taken, your Insider code is made in this browser, and invites are only counted when a friend joins in the same browser, so the invite credit can\'t be added yet.',
    later: 'Paid membership through the payment provider, real Insider numbers, and invite credit tracked for both of you.',
    where: [
      { label: 'Join Insiders', href: '/insiders/join' },
      { label: 'Welcome', href: '/insiders/welcome' },
    ],
  },
  {
    id: 'events',
    title: 'Booking a masterclass or event',
    now: 'Reserving a place saves it in this browser and gives you a calendar file. The events, hosts and dates are fictional examples. Places are not limited or confirmed by email.',
    later: 'An events tool that holds the guest list and sends confirmations.',
    where: [{ label: 'Masterclasses and events', href: '/insiders/events' }],
  },
  {
    id: 'podcast',
    title: 'Listening to Voice episodes',
    now: 'Episodes are not recorded yet. The player reads the episode notes aloud with your device\'s own voice, and the full text is on the page.',
    later: 'The recorded episode, from a podcast host.',
    where: [{ label: 'The Diary', href: '/diary' }],
  },
  {
    id: 'diary',
    title: 'The Diary',
    now: 'Essays and Voice episodes live on this site. The writers, guests and their stories are fictional, written to show how the Diary will read. The Substack buttons are left out until there is a Substack.',
    later: 'Real essays, written here or sent from Substack (set SUBSTACK_URL in src/data/diary.ts).',
    where: [{ label: 'The Diary', href: '/diary' }],
  },
  {
    id: 'fit-quiz',
    title: 'Finding your size',
    now: 'Our own fit quiz: a few questions, then your size for every piece, kept in this browser.',
    later: 'The same quiz with a sizing partner behind it (Easysize was suggested), or ours kept as it is.',
    where: [{ label: 'Fit quiz', href: '/fit-quiz' }],
  },
  {
    id: 'product-photos',
    title: 'Product photos',
    now: 'Every Drop 01 photo is made from the designs: the same wall, hanger and light for each piece. Only the first colour of each piece is shown.',
    later: 'Studio photos from YAFE\'s first shoot, in every colour.',
    where: [{ label: 'Shop', href: '/shop' }],
  },
  {
    id: 'people-photos',
    title: 'Photos of people',
    now: 'The founder, customers, Diary women, guests and events use approved photos first, then free stock photos at 4K. They stand in for YAFE\'s own photos.',
    later: 'YAFE\'s own shoot and photos customers send in.',
    where: [{ label: 'Our story', href: '/our-story' }],
  },
];
