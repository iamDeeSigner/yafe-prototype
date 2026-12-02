# YAFE site build · status

**Last updated:** 2 December 2026. Committed (main, 39df42d) and **live at https://yafe-prototype.vercel.app** (deployed with the Vercel CLI from this Mac, fonts included).

## Now: rebuilding every page from Figma (started 2 Dec, evening)

The owner's correction: the site must be **built from the Figma "Screens · v1" designs** (not a reskin of the old pages), with our own images, then improved with **Mobbin** references, then reviewed against the **Best Practices Library**, fixed and deployed. Shared brief for all builders: `docs/site/BUILD-BRIEF.md`.

- Done by the lead: Figma tokens (14 text roles, spacing, radius, colours) and the Figma components (Button, Chip, Text field, Radio option, Accordion row) in `globals.css`; Figma icons in `public/icons`; header and footer rebuilt to the Figma components (floating pill kept on scroll); Figma product card; glow block; drop countdown; sign-up field; the chat button with its concierge menu; `/preview`.
- Built from Figma (six parallel builders, all done 2 Dec evening): Home (new hero kept, Figma sections below) + Waitlist + Our story · Shop + Product · Fit quiz + Rate your fit + Drops · Insiders ×4 + Diary ×3 · Bag + Checkout + Saved · Account + Order tracking + Help + states + redirects. Every route: 200, one h1, no console errors, no sideways scroll at 390 and 1440; tsc and eslint clean; production build passes.
- Mobbin research done: `docs/site/MOBBIN-NOTES.md` (21 page groups, top-10 list). The builders are applying the must/should changes now.
- Best Practices review done (all 837 rules: 339 pass, 118 broke, 323 don't apply, 57 couldn't check) and every break fixed except the open items in `docs/site/BEST-PRACTICES-REVIEW.md`. Re-checked after the fixes: types, lint, a production build, and all 28 pages at 390 and 1440 (one h1, no console errors, no sideways scroll).
- Placeholder content is now fiction with no "Sample" labels, and no "Preview" labels or /preview page either (owner, 2 Dec night).
- Reading sizes raised (owner, 2 Dec night): Body 18, Body large 21/18, Small 16/15, Eyebrow 14/13 (desktop/phone). Halichops Sans is ~17% narrower than Helvetica, so 16 px read like 14. The Figma text styles still need the same change by hand in the Figma app (scripts can't load the local-only Halichops fonts).
- The shop has all **15 generated Drop 01 pieces** (it had only the old prototype's 8). New category "Layers" (trench, waistcoat) takes the quiz's blazer size. Prices for the 7 new pieces were set by Claude inside the existing ₦28,500–₦42,000 range: Kemi ₦41,000, Bisi ₦28,500, Funmi ₦33,000, Halima ₦42,000, Zainab ₦29,500, Ronke ₦36,500, Tolu ₦34,000 (owner to confirm).
- Next: Tolani's real photo for the founder spot; confirm the "to confirm" facts (delivery fees, cut-off, Insiders billing, Drop 02 date, WhatsApp number); a usability test with five women like Amaka (UX-099).
- Quality comments widget (Quality, `embed.usequality.app`) added to every page's head and deployed on 2 Dec (commit de8d9c2). No CSP exists, so nothing else was needed. Its launcher is a 114 px iframe in the bottom-right corner, so the chat button now stacks above it (`--chat-right` / `--chat-bottom` in `globals.css`). Set them back to 16 px when Quality comes off.

### Gaps, handled with stand-ins (owner's decision, 2 Dec evening)

Every part that needs a service we don't have yet works in a simple way and stays in the visitor's browser (`src/lib/local-store.ts`). **Owner's decision (2 Dec, night): no "Preview" labels and no explanation page** — the site reads as the real thing (checkout says "Place order"). The table below is the record of what's stood in.

| Gap | Stand-in now | To make it real |
|---|---|---|
| WhatsApp number | The chat button opens a concierge menu (size, order, delivery and returns, something else) on this site. | Set `WHATSAPP_NUMBER` in `src/data/site.ts`: every button becomes a WhatsApp link. |
| Next drop date | Drop 02 shows a **provisional** date: Saturday 6 March 2027, 9 am Lagos, labelled "Provisional date". | Put the real date in `NEXT_DROP.opensAt` and set `provisional: false`. |
| Mailchimp | Sign-ups are saved in the browser, with a Preview note. | Connect Mailchimp (needs the owner's account). |
| Payments | Test-mode checkout: method choice, no card fields, a test order saved in the browser. | A Nigerian payment provider (the plan marks it "to confirm"). |
| Sign-in | Email-only sign-in remembered in the browser. | Real accounts. |
| Order tracking | Test orders + one sample order; progress worked out from the order time. | The shop's order system and delivery partner. |
| Events booking | Reserve a place (saved in the browser) + calendar file. | An events tool. |
| Podcast | Play reads the episode notes aloud with the device's voice. | Recorded episodes on a podcast host. |
| Substack Diary | Essays on the site, sample ones labelled "Sample". | Real essays, here or from Substack. |
| Easysize | Our own fit quiz. | A sizing partner, or keep ours. |
| Photos of people | Approved photos first, then free stock at 4K (`src/data/people.ts`; credits on `/preview` and in `~/Documents/YAFE Brand/Photography/People stock/SOURCES.md`). Fictional names sit beside them (owner's choice, 2 Dec, made knowing the Pexels/Unsplash licences don't allow implying a pictured model endorses YAFE). | YAFE's own shoot and customer photos. |
| Founder photo | Tolani is real, so no stand-in face: a Drop 01 close-up (Adaeze blazer) holds her spot. | Tolani's own photo (asked for, 2 Dec). |
| Placeholder content | No "Sample" labels (owner, 2 Dec night): people, essays, Voice episodes, events and the demo order are written as believable fiction; `/preview` says so once for the whole site. Business facts and proof are never invented. | Real stories, guests, events and orders. |

## Earlier pass (2 Dec, morning; superseded by the Figma build)

- **Brand in code.** Paper, ink, cobalt, coral, mist and blush tokens in `src/app/globals.css`. Old colour names are remapped, so pages not yet redesigned follow the palette. Halichops Serif, Italic and Sans load from `public/fonts/` (git-ignored: the licence forbids sharing the files and the repo is public). No faux bold.
- **Logo.** Mostpia "Yafe" outlined to a vector: `src/components/brand/YafeSignature.tsx` (and `public/brand/yafe-signature.svg`). Tab icon = M2 badge (`src/app/icon.png`).
- **New hero: "Dress for…"** (`src/components/home/Hero.tsx`). The italic cobalt wheel turns through her week (the 9 a.m., the pitch, the client lunch, the commute, the dinner after) and lands on "who you're becoming." The matching Drop 01 piece swings onto its hook in an arched frame, with its fit note and price. The Rail is parked.
- **Home sections** (`src/components/home/Sections.tsx`): cobalt ticker, Drop 01 rail of product cards (front turns to three-quarter on hover), fit section with the swing-tag render, "Seven days" curtain slider with the approved photos, Insiders on ink with the card art, "It arrives ready for Monday" with three packaging renders.
- **Header and footer.** Header folds into an ink pill on scroll; phone menu added; skip link. Footer uses Lockup A (Lagos · Est. 2026), the sign-off and the Yafe repeat.
- **Shop and product pages.** Generated Drop 01 set, whole (no cut-outs). Product page: five views, fit note first, sizes XS–XXL, quiz size preselected. Removed invented proof: fake reviews and "4.8 (23)", the made-up "94% confidence", artisan claims, free-returns promise.
- **Copy.** Fit notes rewritten to the brand rules (no "forgiving", "flatters", "most customers").

## Motion sources

- Annnimate starter pack (`~/Downloads/annnimate-starter-pack`), ported to TypeScript in `src/components/motion/`: rotating-words → `MomentWheel`, floating-navbar → `useFloatingHeader`, curtain-slider → `CurtainSlider`, text-reveal → `TextReveal`. Bugs fixed in the ports: text-reveal hid text forever under reduced motion and killed every scroll animation on unmount; curtain-slider sped up every animation on the page under reduced motion.
- Emil Kowalski skills installed in `.claude/skills/` (`npx skills add emilkowalski/skills`); choreograph and emil-design-eng used for timing, easing and press states.

## Images

`node scripts/build-site-images.mjs` rebuilds everything in `public/products/drop01`, `public/photos`, `public/brand` from the generated set and `~/Documents/YAFE Brand`. Folake's close-up crop is overridden (plan.json's box hit the hanger).
Photos used: pexels_1, unsplash_3, pexels_2, pexels_15, burst_1, lummi_8, lummi_9. **Left out:** the 3 Pinterest picks (under 900 px and need the creators' permission) and retna_4 (not downloaded).

## Open

1. **Best Practices review** of everything designed and built, against all 837 rules of the Notion library (asked for, not done yet). Rules already fetched to the session scratchpad; refetch if gone.
2. Halichops draws "1" as a plain stroke in all three faces ("Drop 01" reads close to "Drop OI"). No alternate glyph. Decide: accept, or set numbers in another face.
3. Fonts are not in git, so a git-triggered Vercel build will fall back to Georgia/system fonts. Deploy with the CLI from this machine, or host the fonts privately.
4. The 7 newer pieces (Kemi, Bisi, Funmi, Halima, Zainab, Ronke, Tolu) have images but no prices, so they're not in the shop yet.
5. Pages not redesigned yet: About, Insiders, Collection, Size guide, Checkout, Account and others (they only inherit colours and fonts). Artisans page holds invented claims and is no longer linked.
6. Burst licence terms still to check (SOURCES.md says "check the page's terms").
7. Pre-existing lint errors in `FitQuiz.tsx` and `AppContext.tsx` (not from this work).
