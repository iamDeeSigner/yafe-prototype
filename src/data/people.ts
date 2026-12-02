// ─── Photos of people (founder, customers, Diary women, guests, events) ──────
// YAFE has no photos of its own people yet. Until the first shoot, each slot
// holds a stand-in: one of the approved photos first (Tolani's picks, 1 Dec
// 2026), then free stock at 4K (3840 px on the long edge or more; the web
// copy is capped at 3840 because that's the largest size next/image serves).
//
// - Approved: /photos/<file>.jpg, one person slot each. pexels_1 (the cobalt
//   jacket) is the home hero, so it is kept out of the person slots.
//   Originals + credits: ~/Documents/YAFE Brand/Photography/Approved/SOURCES.md
// - Stock: /photos/people/<slot>.jpg, all free Pexels photos (Pexels License),
//   originals 3899–6720 px. Every slot is a different woman, and none of the
//   approved models repeat. Untouched originals + credits:
//   ~/Documents/YAFE Brand/Photography/People stock/SOURCES.md
// - width/height are the web copy's real pixels (JPEG q90, sRGB, no metadata).
//
// Rules for pages that use these:
// - Every one is a stand-in. Where the copy names a person or calls the
//   content fictional, show no label: /preview discloses it once for the site.
// - Alt text describes the photo, never claims who the person is.
// - Credits are kept here and listed on /preview.
//
// Swap a stand-in by replacing the file and its entry: pages don't change.

export type PeopleSlot =
  | 'founder'
  | 'story'
  | 'customer-1'
  | 'customer-2'
  | 'customer-3'
  | 'customer-4'
  | 'diary-1'
  | 'diary-2'
  | 'diary-3'
  | 'diary-4'
  | 'diary-5'
  | 'diary-6'
  | 'voice-1'
  | 'voice-2'
  | 'event-1'
  | 'event-2'
  | 'event-3'
  | 'insider-1'
  | 'insider-2';

export type PeoplePhoto = {
  src: string;
  width: number;
  height: number;
  /** Describes the photo; never names the person. */
  alt: string;
  credit: string;
  /** The page the photo came from. */
  source: string;
  /** 'approved' = one of Tolani's picks; 'stock' = free stock picked for this slot. */
  origin: 'approved' | 'stock' | 'yafe';
  /** Where the face sits, for object-position on tight crops (CSS, e.g. '50% 30%'). */
  focus?: string;
};

export const peoplePhotos: Record<PeopleSlot, PeoplePhoto> = {
  // ── Approved photos ────────────────────────────────────────────────────────
  // Tolani is real, so no stand-in face: one of our own Drop 01 close-ups
  // holds her spot until the owner sends her photo (asked 2 Dec 2026).
  founder: {
    src: '/products/drop01/yafe-005/detail.jpg', width: 1200, height: 1500,
    alt: 'The Adaeze blazer up close: the lapel, one button and the tie belt, in royal purple',
    credit: 'YAFE',
    source: '/shop/yafe-005',
    origin: 'yafe', focus: '50% 40%',
  },
  'customer-1': {
    src: '/photos/pexels_2.jpg', width: 3000, height: 3750,
    alt: 'A woman in a navy pinstripe suit and red heels, hands on hips',
    credit: 'Oscar Steiner, Pexels',
    source: 'https://www.pexels.com/photo/fashionable-woman-in-striped-suit-posing-confidently-36957128/',
    origin: 'approved', focus: '44% 16%',
  },
  'customer-2': {
    src: '/photos/pexels_15.jpg', width: 2333, height: 3500,
    alt: 'A woman with long braids in a white suit by the water',
    credit: 'cottonbro studio, Pexels',
    source: 'https://www.pexels.com/photo/a-woman-with-braided-long-hair-wearing-a-white-suit-9836627/',
    origin: 'approved', focus: '40% 32%',
  },
  'customer-3': {
    src: '/photos/burst_1.jpg', width: 3840, height: 2561,
    alt: 'A woman in a red trouser suit seated on a red set',
    credit: 'Shopify Burst',
    source: 'https://burst.shopify.com/photos/model-poses-in-red-pansuit',
    origin: 'approved', focus: '64% 22%',
  },
  'customer-4': {
    src: '/photos/retna_4.jpg', width: 2560, height: 3840,
    alt: 'A woman in a red and black zebra-print trouser suit holding a white bag',
    credit: 'Bolarinwa Olasunkanmi, Retna',
    source: 'https://retna.io/photos/woman-wearing-a-zebra-print-black-and-red-suit-OJoyg1',
    origin: 'approved', focus: '46% 32%',
  },

  // ── Free stock (Pexels), one woman per slot ────────────────────────────────
  story: {
    src: '/photos/people/story.jpg', width: 2560, height: 3840,
    alt: 'A woman with braided hair laying out fabric on a cutting table in a tailoring studio',
    credit: 'Ron Lach, Pexels',
    source: 'https://www.pexels.com/photo/portrait-of-woman-working-with-fabrics-9849636/',
    origin: 'stock', focus: '37% 36%',
  },
  'diary-1': {
    src: '/photos/people/diary-1.jpg', width: 3840, height: 2560,
    alt: 'A woman in a white shirt sitting by a window, chin resting on her hands, deep in thought',
    credit: 'Thirdman, Pexels',
    source: 'https://www.pexels.com/photo/pensive-woman-in-white-dress-shirt-sitting-by-the-table-7236844/',
    origin: 'stock', focus: '69% 24%',
  },
  'diary-2': {
    src: '/photos/people/diary-2.jpg', width: 2560, height: 3840,
    alt: 'A woman in a camel blazer reading through papers on a bench outdoors',
    credit: 'Ono Kosuki, Pexels',
    source: 'https://www.pexels.com/photo/concentrated-black-woman-reading-documents-5999850/',
    origin: 'stock', focus: '51% 27%',
  },
  'diary-3': {
    src: '/photos/people/diary-3.jpg', width: 2560, height: 3840,
    alt: 'A woman in a pale blazer and work lanyard walking down a stairway with her bag',
    credit: 'Mizuno K, Pexels',
    source: 'https://www.pexels.com/photo/woman-in-a-hurry-12911182/',
    origin: 'stock', focus: '46% 32%',
  },
  'diary-4': {
    src: '/photos/people/diary-4.jpg', width: 2560, height: 3840,
    alt: 'A woman sipping coffee at a café table beside her laptop',
    credit: 'Mike Jones, Pexels',
    source: 'https://www.pexels.com/photo/a-woman-drinking-coffee-while-sitting-at-a-table-9051646/',
    origin: 'stock', focus: '38% 30%',
  },
  'diary-5': {
    src: '/photos/people/diary-5.jpg', width: 3840, height: 2560,
    alt: 'A woman getting ready at a lit dressing-room mirror',
    credit: 'Entdecker Fuchs, Pexels',
    source: 'https://www.pexels.com/photo/woman-in-dressing-room-with-mirror-reflection-36688207/',
    origin: 'stock', focus: '37% 30%',
  },
  'diary-6': {
    src: '/photos/people/diary-6.jpg', width: 2560, height: 3840,
    alt: 'A woman in a black suit and blue headwrap talking through work with two colleagues around a laptop',
    credit: 'cottonbro studio, Pexels',
    source: 'https://www.pexels.com/photo/women-talking-to-each-other-7805050/',
    origin: 'stock', focus: '65% 37%',
  },
  'voice-1': {
    src: '/photos/people/voice-1.jpg', width: 2560, height: 3840,
    alt: 'A woman in headphones smiling as she speaks into a studio microphone',
    credit: 'kaboompics, Pexels',
    source: 'https://www.pexels.com/photo/woman-in-headphones-and-with-microphone-5399029/',
    origin: 'stock', focus: '47% 24%',
  },
  'voice-2': {
    src: '/photos/people/voice-2.jpg', width: 2563, height: 3840,
    alt: 'A woman in a lilac suit speaking into a microphone',
    credit: 'Mikhail Nilov, Pexels',
    source: 'https://www.pexels.com/photo/woman-in-pink-blazer-holding-microphone-8872490/',
    origin: 'stock', focus: '50% 20%',
  },
  'event-1': {
    src: '/photos/people/event-1.jpg', width: 3840, height: 2560,
    alt: 'Three women in print dresses and tops talking through notes on a sofa',
    credit: 'PICHA Stock, Pexels',
    source: 'https://www.pexels.com/photo/women-talking-to-each-other-3894383/',
    origin: 'stock', focus: '52% 28%',
  },
  'event-2': {
    src: '/photos/people/event-3.jpg', width: 3840, height: 2560,
    alt: 'A woman in a yellow dress being measured at a fitting while another woman takes notes',
    credit: 'Thirdman, Pexels',
    source: 'https://www.pexels.com/photo/a-woman-wearing-straw-hat-measuring-a-woman-in-yellow-dress-8483560/',
    origin: 'stock', focus: '45% 30%',
  },
  'event-3': {
    src: '/photos/people/event-2.jpg', width: 3840, height: 2564,
    alt: 'A woman in a dark blazer speaking with a microphone to a small seated audience',
    credit: 'Pavel Danilyuk, Pexels',
    source: 'https://www.pexels.com/photo/a-businesswoman-talking-to-a-speaker-at-a-business-conference-8761554/',
    origin: 'stock', focus: '84% 24%',
  },
  'insider-1': {
    src: '/photos/people/insider-1.jpg', width: 3840, height: 2560,
    alt: 'Two women sharing coffee at a café table',
    credit: 'Gustavo Fring, Pexels',
    source: 'https://www.pexels.com/photo/women-having-a-cup-of-coffee-8770090/',
    origin: 'stock', focus: '52% 32%',
  },
  'insider-2': {
    src: '/photos/people/insider-2.jpg', width: 3840, height: 2560,
    alt: 'Two friends laughing together with shopping bags on a city street',
    credit: 'Gustavo Fring, Pexels',
    source: 'https://www.pexels.com/photo/women-with-shopping-bags-4971885/',
    origin: 'stock', focus: '57% 24%',
  },
};

export function personPhoto(slot: PeopleSlot): PeoplePhoto {
  return peoplePhotos[slot];
}
