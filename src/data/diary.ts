// The YAFE Diary and YAFE Voice (Figma "7 · The Diary", screens 61:2588,
// 61:2821, 62:2832).
//
// The plan: a monthly essay (on Substack), shown on the site with the pieces
// in it to shop (slide 24); YAFE Voice, 20-minute conversations with senior
// Nigerian women (11, 24); and a zine once a year.
//
// Fictional content (BUILD-BRIEF, "Fictional content, no 'Sample' labels"):
// the writers, guests and their stories are made up, written in full, and
// carry `fictional: true` so real issues can replace them. The /preview page
// says so; nothing here is labelled on screen. Employers stay generic. They
// talk about their own work and lives; none of it is proof about YAFE. Drop
// 01 is the first drop, so only the December essay mentions a YAFE piece
// she wore: the earlier writers wore their own clothes, and their pages
// suggest pieces "for a day like hers".

import type { PeopleSlot } from '@/data/people';

/** The Diary's Substack. Not set up yet: while null, no Substack links show. */
export const SUBSTACK_URL: string | null = null;

export type Person = { name: string; role: string; city: string };

type Block = { type: 'p'; text: string } | { type: 'h'; text: string } | { type: 'quote'; text: string };

export type Essay = {
  slug: string;
  title: string;
  /** The issue's month, e.g. "December 2026". */
  month: string;
  author: Person;
  /** "By Ireti Lawal, senior associate at an investment firm, Lagos". */
  byline: string;
  /** Opening line on the Diary home and under the title. */
  standfirst: string;
  /** Paragraphs, subheads and one pull quote, in order. */
  body: Block[];
  /** Pieces shown after the essay (product ids). */
  pieces: string[];
  /** "What she wore" when she wore a YAFE piece, else "For a day like hers". */
  piecesTitle: string;
  piecesIntro: string;
  /** Stand-in photo; alt text comes from the slot and never names her. */
  photo: PeopleSlot;
  fictional: true;
};

const p = (text: string): Block => ({ type: 'p', text });
const h = (text: string): Block => ({ type: 'h', text });
const quote = (text: string): Block => ({ type: 'quote', text });

function essay(e: Omit<Essay, 'byline' | 'fictional'>): Essay {
  return { ...e, byline: `By ${e.author.name}, ${e.author.role}, ${e.author.city}`, fictional: true };
}

/** Newest first. The first is this month's issue. */
export const essays: Essay[] = [
  essay({
    slug: 'how-i-asked-for-the-raise',
    title: 'How I asked for the raise',
    month: 'December 2026',
    author: { name: 'Ireti Lawal', role: 'senior associate at an investment firm', city: 'Lagos' },
    standfirst:
      'Three years, one new title and almost no new money. Ireti on the review where she finally said her number out loud.',
    body: [
      p('For three years I told myself the money would follow the work. I built the models. I took the 7 a.m. calls with London and the 11 p.m. ones with the client who only remembered things at night. When a director needed someone to stay late on a deal, I was the one who stayed. In my second year they changed my title to senior associate. My salary moved by an amount I won’t write here, because it still embarrasses me.'),
      p('What finally pushed me was a spreadsheet. A friend from university, now at another firm in Lagos, sent me a salary survey her HR team had shared. She didn’t say anything. She just sent it. I sat with it at my kitchen table and did the sum three times. I was being paid like someone two years behind me.'),
      h('The homework'),
      p('I gave myself four weeks. I wrote down every deal I had worked on that year, what it earned the firm and the part I played. Not the part I wished I had played: the real one. It came to a page and a half. Seeing it in one place did something to me. I stopped thinking of the conversation as asking for a favour and started thinking of it as sending an invoice.'),
      p('Then I found my number. I used the survey, asked two people I trust what they were earning, and settled on a figure 30% above my salary. It frightened me. I practised saying it to the bathroom mirror until it stopped sounding like an apology. My sister listened to me on the phone and said, “You keep adding ‘if that’s okay’ at the end. Stop it.” She was right.'),
      p('I also wrote down what I would do if the answer was no. That mattered more than I expected. I didn’t want to resign in anger, and I didn’t want to walk out with nothing. So I chose my fallback before I went in: a date for a second conversation, and a written list of what I would need to see by then.'),
      h('What I wore'),
      p('My review was on a Thursday at 10 a.m. The night before, I laid everything out on the bed as if I was packing for a trip. I knew how I wanted to feel: as if I was the one running the meeting. The stone trousers I wear to client meetings, a navy silk shell that doesn’t crease, and the Adaeze blazer in purple, which I had bought the week before and not yet been brave enough to wear.'),
      quote('“I wore the blazer that made me stand up straighter.”'),
      p('That is the honest reason. I am not tall, and I hunch when I’m nervous. The shoulders on that jacket sit square, and when I put it on I stop folding in on myself. It is a small thing. On a day like that, small things are what you have.'),
      h('The room'),
      p('There were two directors and someone from HR. I had my page and a half printed, three copies, stapled. I let them talk first about my year, which was kind of them, and then I said: “Thank you. I’d like to talk about my pay.” My voice wobbled on the word pay. I kept going anyway.'),
      p('I walked them through the deals, then I said the number. And then I did the hardest thing, which was to stop talking. The silence lasted maybe five seconds. It felt like a full minute. One of the directors wrote something down. The HR manager asked where my figure came from, and I told her: the survey, the market, the work.'),
      p('They didn’t say yes in the room. They said they would come back to me within two weeks. In the old days I would have filled that pause with “Of course, whatever you think is fair.” This time I said, “Thank you. Can we put a date in the diary for that conversation now?” We did.'),
      h('What happened'),
      p('Eleven days later I got 22%, with a review of the rest in six months, written into an email I have saved in three places. It wasn’t the whole number. It was more than I would have got if I had kept waiting to be noticed.'),
      p('If you are where I was, here is what I would pass on. Write down the work, with the money next to it. Choose a number that scares you a little, and say it out loud until it doesn’t. Know your fallback before you walk in. And wear the thing that makes you take up your full height. Nobody else in the room will notice the jacket. You will.'),
    ],
    pieces: ['yafe-005', 'yafe-006', 'yafe-004'],
    piecesTitle: 'What she wore',
    piecesIntro: 'The Adaeze blazer, and pieces to wear with it.',
    photo: 'diary-1',
  }),
  essay({
    slug: 'what-i-wear-to-depositions',
    title: 'What I wear to depositions',
    month: 'November 2026',
    author: { name: 'Adaobi Eze', role: 'disputes lawyer at a law firm', city: 'Lagos' },
    standfirst:
      'Nine hours across a table from the other side, on camera. Adaobi on dressing for the longest day in litigation.',
    body: [
      p('Most people in Lagos have never heard the word deposition, and until four years ago neither had I. My firm works on disputes that cross borders. When a court in New York or Houston needs evidence from a witness in Nigeria, the lawyers fly in, book a conference room in Victoria Island, and everyone sits around a table while a court reporter takes down every word. Often there is a video camera too. I am usually the one sitting beside our witness, making sure the questions stay fair.'),
      p('A deposition can last a whole day. The longest I have sat through started at 9 a.m. and finished a little after 6 p.m., with forty minutes for lunch. You don’t move much. You listen very hard. And you are on camera, which changes how you think about clothes.'),
      h('The camera sets the dress code'),
      p('On video, the frame is roughly from the waist up. Busy prints dance on screen and distract whoever watches the recording later, so I keep to plain colours: navy, charcoal, camel, cream. Nothing shiny under the lights. No jewellery that clinks when I put my hand on the table, because the microphone picks up everything. I learnt that the hard way with a stack of bangles in my second year. The court reporter gave me a look I still think about.'),
      p('I also dress for the witness. Most of the people I sit beside have never been in a room like that. They are nervous, and they watch me to see how nervous they should be. If I look settled, they settle. So I wear things I have worn before, never something new that I will fidget with.'),
      h('My uniform'),
      p('After a few years I have stopped deciding. It is almost always the same: a single-breasted blazer in camel or navy, a silk or crepe blouse with a high neck, and straight trousers with a proper waistband. Trousers, because I am up and down to the printer, kneeling to plug in laptops, carrying boxes of exhibits. A pencil skirt and a long day of that do not get along.'),
      p('The blazer matters most. It is the only thing the camera really sees. I want shoulders that hold their shape when I lean forward to object, and sleeves I can push up a little while I write notes without the whole thing losing its line. Pockets, for the pen I am always losing.'),
      p('Shoes are flat or a low block. Nobody sees them on screen, and I am on my feet before and after. I keep a pair of heels under the desk in case we go to dinner with the other side, which happens more often than you would think. We argue all day and share suya at night. That is the job.'),
      h('The bag'),
      p('What is in my bag matters as much as what I wear. Two pens, highlighters in three colours, a phone charger, a small towel, paracetamol, a cardigan for air conditioning that is always set to arctic, and something to eat that doesn’t crunch. Plantain chips are banned. I learnt that one in my second year too.'),
      quote('“My clothes are the one thing in the day I have already decided.”'),
      h('Why it matters'),
      p('None of this is about looking expensive. It is about removing every small thing that might take my attention off the witness. When I don’t have to think about my clothes for nine hours, I can think about every word that is said in the room, which is what my client pays for.'),
      p('There is a moment in most depositions, usually around 3 p.m., when everyone is tired and the questions get sharper. That is when a witness is most likely to say something they don’t mean. I want to be the calmest person at that table, and my clothes are part of how I get there.'),
    ],
    pieces: ['yafe-001', 'yafe-004', 'yafe-006'],
    piecesTitle: 'For a day like hers',
    piecesIntro: 'A blazer that holds its shape, a plain silk shell and straight trousers.',
    photo: 'diary-2',
  }),
  essay({
    slug: 'my-first-board-meeting',
    title: 'My first board meeting',
    month: 'October 2026',
    author: { name: 'Halima Bello', role: 'product manager at a fintech', city: 'Lagos' },
    standfirst:
      'Ten minutes, eight board members and a slide she rewrote at 2 a.m. Halima on the first time she presented to the board.',
    body: [
      p('I found out I would be presenting to the board on a Monday. The meeting was on the Friday. Our head of product had been called away to a family emergency in Kano, and the roadmap update was mine to give. “Ten minutes,” she said on the phone. “Keep it simple. They will ask about the numbers.”'),
      p('I had been at the company for two years and a product manager for one. I knew the roadmap better than anyone because I had written most of it. I had never stood in front of the eight people who decide whether it gets funded.'),
      h('Monday to Thursday'),
      p('I made the mistake everyone makes: too many slides. My first draft had 23. I showed it to our finance lead on Tuesday, and she scrolled through without a word, then asked, “What do you want them to remember when they get in their cars?” I didn’t have an answer. That was the problem.'),
      p('By Wednesday I had it down to six slides and one sentence: we should spend the next quarter making payments faster for small shops, not adding features for big companies. Everything else was evidence for that sentence. I rehearsed it on my flatmate, on my mother over video, and twice to an empty meeting room with the door shut.'),
      p('On Thursday night I rewrote slide four at 2 a.m., because I realised it answered a question nobody would ask. Then I made myself go to sleep.'),
      h('What I wore'),
      p('Our office in Yaba is a hoodie kind of place, and I like that about it. But the board meets in a hotel boardroom on the Island, and the people around that table wear suits. I didn’t want to look as if I was in costume, and I didn’t want to look as if I had wandered in from the office kitchen either.'),
      p('I settled on my best pale blazer, a black knit dress I have had since my NYSC year, and low heels I could walk in from the car park without thinking. I wore my work lanyard on the way in and took it off in the lift, because I wanted to walk in as myself, not as a visitor badge. My one rule was nothing I would need to adjust. When you are presenting, every tug at a sleeve is a little signal that you are unsure.'),
      h('The ten minutes'),
      p('I was on fourth, after the audit report. The chair said my name, I stood up, and my mouth went dry. I had a glass of water within reach, which was the best advice anyone gave me that week. I drank, said my one sentence, and the room went quiet in a way I could feel.'),
      p('The questions came early. A board member I had never met asked why we were slowing down on the corporate product when that was where the money was. I had a slide for that. I didn’t use it. I told him what I had seen myself: shop owners in Mushin waiting two days for their money to settle and borrowing to cover the gap. He nodded and wrote something down.'),
      quote('“The room should be looking at your idea, and so should you.”'),
      p('I went two minutes over. Nobody seemed to mind.'),
      h('Afterwards'),
      p('In the car back to Yaba I shook for about ten minutes, the way you do after a near miss on Third Mainland Bridge. Then I laughed, alone in the back seat, and the driver asked if I was fine. I said I was better than fine.'),
      p('The board approved the quarter’s plan the following week. I won’t pretend that was all down to me. But I learnt three things I use every week now. Know your one sentence. Cut every slide that answers a question nobody will ask. And dress so that you never have to think about yourself once you stand up.'),
    ],
    pieces: ['yafe-005', 'yafe-002', 'yafe-003'],
    piecesTitle: 'For a day like hers',
    piecesIntro: 'A pale blazer over a dress, with nothing to adjust.',
    photo: 'diary-3',
  }),
  essay({
    slug: 'moving-my-career-to-abuja',
    title: 'Moving my career to Abuja',
    month: 'September 2026',
    author: { name: 'Uduak Etim', role: 'policy analyst at a think tank', city: 'Abuja' },
    standfirst:
      'She left a Lagos consultancy for a policy job in Abuja. Uduak on the move, the money and what changed in her wardrobe.',
    body: [
      p('I was born in Uyo, went to university in Lagos and stayed for eight years. Lagos was where careers happened, I thought. Abuja was where my uncles went to wait outside offices. So when a recruiter called about a policy role at a think tank in Maitama, I nearly didn’t pick up.'),
      p('I’m glad I did. A year in, I want to write down what nobody told me before I moved, for anyone thinking of doing the same.'),
      h('The money'),
      p('The salary was about the same as my consulting pay in Lagos. On paper, it looked like a sideways move. In practice, it wasn’t. My rent in Lagos was eating more than a third of what I earned, for a one-bedroom flat in Yaba with a generator that had opinions. In Abuja I pay a little less for a bigger place in Wuse 2, and my commute went from 90 minutes each way to 20.'),
      p('That time came back to me as real money. I stopped buying breakfast on the go and paying for rides when I was too tired to sit in traffic. I started saving properly for the first time in my life. If you are comparing two offers, compare what each city costs you, not just what each job pays.'),
      h('The work'),
      p('Abuja runs on meetings: ministries, agencies, development partners, embassies. In consulting I was used to a client who wanted answers by Friday. Now I write briefs that may sit on a desk for months before anyone acts on them. I had to learn patience, and I had to learn to write shorter. The people who read my work have 40 other papers on the same desk.'),
      p('I also had to learn that relationships are the job. In Lagos I could be good at my work and keep to myself. Here, the person you sat next to at a workshop in Jabi is the one who picks up your call when you need a meeting at a ministry.'),
      quote('“It wasn’t the job. It was getting my evenings back.”'),
      h('The wardrobe'),
      p('This was the part I didn’t expect. Lagos office dress is quick and practical, because you will sweat through it in traffic. Abuja is more formal. Government offices still expect a jacket, and people notice. In my first month I went to a ministry meeting in a sleeveless dress and kept my cardigan on the whole time, feeling as if I had come to the wrong party.'),
      p('So I rebuilt my work clothes around three things: wide trousers that look sharp but let me sit through a three-hour workshop, blouses with sleeves, and one good blazer that goes over everything. The harmattan here is real, dry and dusty from November, so I wear more layers than I ever did in Lagos. I keep a scarf in my bag for the early mornings.'),
      p('Weekends are different too. Abuja is quieter. I hike Katampe Hill with a group of women I met through work, and on Sundays I actually rest. I didn’t know I needed that until I had it.'),
      h('What I would tell you'),
      p('If you are thinking of moving, spend a working week there first. Sit in the traffic, such as it is. Go to the market. Ask three people what they pay in rent. Count what you will lose: for me it was my friends, my church and the energy of a city that never sleeps. Count what you will gain: for me it was time, savings and work that shapes decisions.'),
      p('I still miss Lagos. I visit once a month and come back tired and happy. But moving was the best career decision I have made, and the reason is the one I least expected.'),
    ],
    pieces: ['yafe-007', 'yafe-003', 'yafe-001'],
    piecesTitle: 'For a day like hers',
    piecesIntro: 'Wide trousers, a blouse with sleeves and one blazer over everything.',
    photo: 'diary-4',
  }),
];

export const thisMonth = essays[0];
export const moreEssays = essays.slice(1);

export function getEssay(slug: string): Essay | undefined {
  return essays.find((e) => e.slug === slug);
}

/** The essay after this one, for the "Next essay" card (wraps round). */
export function nextEssay(slug: string): Essay | undefined {
  const i = essays.findIndex((e) => e.slug === slug);
  if (i < 0 || essays.length < 2) return undefined;
  return essays[(i + 1) % essays.length];
}

function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

/** Reading time from the essay's own word count, at 200 words a minute. */
export function readMinutes(essay: Essay): number | null {
  const words = essay.body.reduce((n, b) => n + countWords(b.text), 0);
  return words ? Math.max(1, Math.round(words / 200)) : null;
}

/** "December 2026 · 4 min read". */
export function essayMeta(essay: Essay): string {
  const minutes = readMinutes(essay);
  return [essay.month, minutes ? `${minutes} min read` : null].filter(Boolean).join(' · ');
}

// ─── YAFE Voice ─────────────────────────────────────────────────────────────
// The plan's format is 20-minute conversations. No recording exists yet, so
// each page carries an edited written version, which Play reads aloud (a
// Preview note says so). The length shown is that read-aloud length, from
// the word count at about 150 words a minute, not the plan's 20 minutes. The interviewer is "YAFE Voice", not
// a named person: we don't invent YAFE staff.

export type Line = { speaker: 'host' | 'guest'; text: string };

export type Episode = {
  slug: string;
  number: string;
  title: string;
  guest: Omit<Person, 'city'> & { city?: string };
  /** One line under the title. */
  summary: string;
  /** Show notes. */
  notes: string;
  topics: string[];
  conversation: Line[];
  /** Guest photo slot; episodes without one get a typographic cover. */
  photo?: PeopleSlot;
  fictional: true;
};

const Q = (text: string): Line => ({ speaker: 'host', text });
const A = (text: string): Line => ({ speaker: 'guest', text });

export const episodes: Episode[] = [
  {
    slug: 'a-career-in-lagos-finance',
    number: '01',
    title: 'A career in Lagos finance',
    guest: { name: 'Chioma Nwachukwu', role: 'director of corporate banking at a Lagos bank' },
    summary: 'With Chioma Nwachukwu, director of corporate banking at a Lagos bank.',
    notes:
      'Chioma came to Lagos at 22 with one suitcase and a place on a bank’s graduate programme. Today she leads a corporate banking team. She talks about learning money at a branch counter, sitting silently at the back of the credit meeting until someone asked her a question, the promotion she didn’t get, and what she wears when a client’s board is listening.',
    topics: ['Her first job in Lagos', 'Asking for a seat at the table', 'What she wears to the big meetings'],
    conversation: [
      Q('Chioma, thank you for coming in. Take us back to your first job in Lagos.'),
      A('I came to Lagos at 22 with one suitcase and a letter from a bank’s graduate programme. I grew up in Enugu, and Lagos frightened me: the traffic, the noise, the speed people talked at. My first posting was a branch in Ikeja, counting cash and opening accounts. I remember thinking, I have a degree in economics, why am I counting naira notes? It took me years to see it was the best training I ever had. You learn how money actually moves, who has it and who doesn’t, and how people feel when they walk into a bank.'),
      Q('When did you move from the branch to corporate banking?'),
      A('After three years, and because I asked. A relationship manager role came up in the corporate team, and the advert said five years’ experience. I had three. I wrote to the head of the team anyway. I said, here is what I have done at the branch, here are the four business clients I brought in, and here is what I would do with yours. She called me in. She told me later she hired me because I was the only one who sent numbers instead of adjectives.'),
      Q('Numbers instead of adjectives. That’s a good line.'),
      A('It’s the best advice I can give anyone in finance. Don’t tell me you are hardworking. Tell me what changed because you were there.'),
      Q('Let’s talk about the seat at the table. You had to ask for that one too.'),
      A('Literally. There was a weekly credit meeting where the big loan decisions were made. Relationship managers presented their clients, then left while the seniors decided. One day I didn’t leave. I asked if I could stay and listen. There was a pause, and then the chair said, “Sit down, then, but don’t talk.” So I sat at the back for six months and didn’t say a word. I learnt more in that room than in my MBA.'),
      Q('And when did you start talking?'),
      A('When someone asked a question I could answer better than anyone else in the room. It was about a manufacturer in Agbara whose cash flow I knew inside out. I answered, and after that they kept asking. That is how a seat becomes yours. First you ask for it. Then you earn it, one question at a time.'),
      Q('Was there a moment you nearly gave up?'),
      A('In my seventh year. A promotion I wanted went to a man I had trained. I went home and cried in the shower so my husband wouldn’t hear. Then I asked my boss for a meeting and asked her straight: what would I have needed to do? She told me. I had been brilliant with clients and invisible to senior management. It was hard to hear. I fixed it the next year, and I got the next promotion.'),
      Q('What do you wear to the big meetings?'),
      A('When I meet a client’s board, I want them to listen to me, not look at me. So a dark suit, usually navy, and a white or cream blouse. One piece of jewellery, often my late mother’s gold earrings, because they remind me who I am doing this for. And always trousers I can sit in properly for three hours. You can’t negotiate a loan while you are thinking about your waistband.'),
      Q('Has that changed as you’ve become more senior?'),
      A('I take more risks now, mostly with colour. A red jacket on a Monday. When you are junior, you dress so nobody can fault you. When you are senior, you can dress so people remember you. Both are strategies.'),
      Q('What would you say to a woman in her first year at a Lagos bank?'),
      A('Learn the numbers better than anyone. Ask to sit in the meeting you are not invited to. Find a woman two steps ahead of you and buy her lunch once a quarter. And save. Women in finance spend all day managing other people’s money and forget to manage their own. Don’t be that woman.'),
      Q('Chioma Nwachukwu, thank you.'),
      A('Thank you for having me.'),
    ],
    photo: 'voice-1',
    fictional: true,
  },
  {
    slug: 'running-a-newsroom',
    number: '02',
    title: 'Running a newsroom',
    guest: { name: 'Zainab Musa', role: 'editor-in-chief of a Lagos news website' },
    summary: 'With Zainab Musa, editor-in-chief of a Lagos news website.',
    notes:
      'Zainab started as a court reporter in Abuja and became an editor at 34. She talks about cutting the morning meeting to 20 minutes, how she decides on a difficult story at 11 p.m., what a newsroom needs from the person in charge, and the list a TV producer gave her after her first time on screen.',
    topics: ['Becoming editor at 34', 'The 11 p.m. decision', 'Dressing for television'],
    conversation: [
      Q('Zainab, you became an editor at 34. How did that happen?'),
      A('Faster than I was ready for. I started as a reporter covering the courts in Abuja, which teaches you two things: patience and shorthand. I moved to Lagos to cover business and became business editor at 30. When our editor left suddenly, the board asked me to step in for three months while they looked for someone. At the end of the three months, they stopped looking.'),
      Q('What was the first thing you changed?'),
      A('The morning meeting. It used to run for an hour and a half, with everyone reading out their stories. I cut it to 20 minutes, standing up, and every editor had to say one thing: what is the story our readers will be talking about tonight? Some people hated it. Six months later, nobody wanted to go back.'),
      Q('You’ve talked about the 11 p.m. decision. What does one look like?'),
      A('A reporter has a story about a powerful person. The facts are strong, but one source has gone quiet. The lawyer says it is defensible. The reporter says if we wait, someone else will publish. It is 11 p.m., I am in my kitchen in a wrapper with my laptop on the counter, and the decision is mine. Those are the nights you earn your salary.'),
      Q('How do you make the call?'),
      A('I ask three questions. Is it true? Is it fair to the person we are writing about? Do our readers need it? If the answer to any of them is “mostly”, we wait. I have held stories that another site then ran first. That stings. But I have never had to publish a correction I could have avoided by waiting a day.'),
      Q('What does a newsroom need from its editor that people don’t expect?'),
      A('Calm. When news breaks, the newsroom takes its temperature from you. If I shout, everyone shouts. If I speak slowly and give clear jobs, people move fast without panicking. I learnt that from my first editor in Abuja, a woman who never raised her voice and was terrifying anyway.'),
      Q('You’re on television a lot now.'),
      A('More than I would like. Whenever there is a big story, a TV station wants an editor to explain it. The first time, I wore a patterned blouse I loved, and on screen it shimmered like a broken set. A producer took me aside afterwards and gave me a list. Solid colours. No thin stripes. Nothing close to the green or blue of the studio wall. A jacket with structure, because the camera softens everything. I still follow it.'),
      Q('So what’s in the TV wardrobe?'),
      A('Three jackets I rotate: lilac, cobalt and black. A few silk tops in plain colours. Small earrings. And a lip colour that makes me look awake at 7 a.m., because breakfast television starts early. I keep a jacket on the back of my office door in case I am called in at short notice. It has happened at 6 a.m., the morning after an election.'),
      Q('What’s the hardest part of the job?'),
      A('Being the person who says no. No to a story that isn’t ready. No to an advertiser who wants coverage. No to a friend who wants a favour. People think editing is about choosing what to publish. Half of it is choosing what not to.'),
      Q('Any advice for a young woman who wants to run a newsroom one day?'),
      A('Report first. Learn to find a story and check it before you learn to manage the people who do. Ask to edit, even at weekends when nobody else wants to. And find out how the business side works, because a newsroom that can’t pay its reporters can’t do journalism. The editors I admire understand the money as well as the stories.'),
      Q('Zainab Musa, thank you.'),
      A('My pleasure.'),
    ],
    photo: 'voice-2',
    fictional: true,
  },
  {
    slug: 'from-analyst-to-partner',
    number: '03',
    title: 'From analyst to partner',
    guest: { name: 'Bisola Adebayo', role: 'partner at a Lagos consulting firm' },
    summary: 'With Bisola Adebayo, partner at a Lagos consulting firm.',
    notes:
      'Bisola joined her firm as an analyst at 23 and made partner 14 years later. She talks about the client meeting where she was asked, without warning, to present her own model, the two times she nearly left, what changes when other people’s careers are your job, and how she dresses for the room she is walking into.',
    topics: ['Presenting without warning', 'The two times she nearly left', 'Dressing for the room'],
    conversation: [
      Q('Bisola, you joined your firm as an analyst, and you’re now a partner. How long did that take?'),
      A('Fourteen years. Which sounds long, until you remember there were years in there when I wasn’t sure I would stay another month.'),
      Q('What did the first year look like?'),
      A('Spreadsheets, mostly. I was 23, building models for clients I never met, and working until midnight more often than I would admit to my mother. It wasn’t glamorous, but I was good at it, and I learnt that being reliable is its own reputation. If you give a partner the model at 8 a.m. that you promised for 8 a.m., and it is right, they remember.'),
      Q('When did the job change for you?'),
      A('In my fourth year. A partner took me to a client meeting and, halfway through, turned to me and said, “Bisola built this, she’ll walk you through it.” No warning. My hands were shaking. But I knew that model better than anyone, so I talked. Afterwards, the client asked for me by name on the next project. That was when I understood the job wasn’t the spreadsheet. It was the conversation about the spreadsheet.'),
      Q('You’ve said there were times you nearly left.'),
      A('Two. The first was when I had my son. I came back from maternity leave and felt as if everyone had moved on without me. Projects I had started had been handed to others. On my first day back I sat in my car in the office car park for 20 minutes, thinking about resigning. I didn’t, because a senior manager, a woman, knocked on my window and said, “I did this too. Come up, I’ve saved you a project.” I have never forgotten that.'),
      Q('And the second?'),
      A('When I was passed over for partner the first time. I had done everything I thought was required. What I hadn’t done was bring in clients of my own. Partners sell work, and I had been so busy delivering that I hadn’t built relationships. So I spent the next two years doing something that felt unnatural: going to events, following up, asking former colleagues who had moved to client companies how I could help. It felt like hustling. It turned out to be the job.'),
      Q('What’s different about being a partner?'),
      A('You are responsible for other people’s careers. Nobody prepares you for that. When an analyst is struggling, it is my job to notice. When a project goes wrong, it is my name on it. And you think about money differently: not just the fees, but whether the firm can pay salaries in a bad quarter.'),
      Q('How did your work wardrobe change on the way up?'),
      A('As an analyst, I wore what everyone wore: black trousers, a shirt and flat shoes, because I was running between floors. As a manager, I bought my first good blazer, because I was in front of clients. As a partner, I dress for the room I am walking into. A government client in Abuja: a full suit. A start-up in Yaba: no jacket, or they will think I have come to audit them. A board: a dress and a blazer, so I look as if I belong at the head of the table.'),
      Q('Do you have a uniform?'),
      A('For pitch days, yes. A wrap dress in a dark colour, a structured blazer and heels I can stand in all afternoon. I have won more work in that outfit than in anything else, which I know is superstition. But superstition is useful when you are nervous. It is one decision you don’t have to make.'),
      Q('What would you tell an analyst listening now?'),
      A('Be reliable first; it buys you everything else. Learn to explain your work out loud, not just do it. Build relationships before you need them. And when you see a woman sitting in her car in the car park, go and knock on the window.'),
      Q('Bisola Adebayo, thank you.'),
      A('Thank you.'),
    ],
    fictional: true,
  },
];

export function getEpisode(slug: string): Episode | undefined {
  return episodes.find((e) => e.slug === slug);
}

/** Who said a line, as shown in the written conversation. */
export function speakerName(ep: Episode, line: Line): string {
  return line.speaker === 'host' ? 'YAFE Voice' : ep.guest.name.split(' ')[0];
}

/** Read-aloud length of what Play reads, at about 150 words a minute. */
export function listenMinutes(ep: Episode): number {
  return Math.max(1, Math.round(countWords(episodeScript(ep)) / 150));
}

/** What Play reads aloud: an introduction, then the conversation. */
export function episodeScript(ep: Episode): string {
  const intro = `YAFE Voice, episode ${Number(ep.number)}: ${ep.title}. ${ep.summary}`;
  return [intro, ...ep.conversation.map((l) => l.text)].join(' ');
}
