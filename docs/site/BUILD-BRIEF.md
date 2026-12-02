# YAFE site build from Figma: shared brief

Started 2026-12-02. Every page of the site is built **from the Figma "Screens · v1" designs**, with our own images in them. After that, Mobbin references are used to improve layouts, then everything is reviewed against the Best Practices Library, fixed and deployed.

## Source of truth

- Figma file key `IrpCsgNTvbTadN0mgy7cMJ`, page "YAFE · Screens v1" (board `36:3`). Each row has a phone (390) and a desktop (1440) screen.
- Components page board `31:3` (Button, Chip, Text field, Radio option, Accordion row, Product card, Glow block, Drop countdown, WhatsApp button, Header, Footer). Home sections page board `33:3`.
- Figma tools: call `create_session` (fileKey above) first, then load the skill `figma:figma-design-to-code` **before** `get_design_context`, and pass `skillNames: "figma-design-to-code"`. Use `get_screenshot` for the visual target. Download every asset the design uses into `public/` (illustrations → `public/brand/illustrations/<name>.png`), never hot-link Figma URLs.
- Where Figma copy is marked "sample", keep it, keep it in a data file with `sample: true`, and show the muted "Sample" eyebrow the design shows. Never add new invented facts: no reviews, ratings, member counts, sales figures, testimonials or named real-looking people with quotes.

## Code conventions (Next.js 16.2, React 19, Tailwind 4)

- Read `node_modules/next/dist/docs/` for anything you're unsure of. Key changes: `next/image` uses `preload` (not `priority`); page `params` and `searchParams` are Promises in server components (`const { id } = await params`); client components use `useParams` / `useSearchParams` (wrap `useSearchParams` users in `<Suspense>`).
- Header, footer, WhatsApp button and the bag panel are global (in `src/app/layout.tsx` and `src/components/Navbar.tsx`). Pages never add their own.
- `<main>` already has top padding for the fixed header (67 px phone, 93 px desktop).

### Tokens (in `src/app/globals.css`)

| Figma | Code |
|---|---|
| Text styles Display, Display italic, Heading 1–3, Pull quote, Body large, Body, Small, Eyebrow, Navigation, Price, Button | `.t-display` `.t-display-italic` `.t-h1` `.t-h2` `.t-h3` `.t-quote` `.t-body-lg` `.t-body` `.t-small` `.t-eyebrow` `.t-nav` `.t-price` `.t-button` (each scales from the phone size at 390 px to the desktop size at 1440 px) |
| color/bg/page, surface, brand, inverse, tint-cobalt, tint-coral | `bg-paper` `bg-white` `bg-cobalt` `bg-ink` `bg-mist` `bg-blush-soft` |
| color/text/primary, secondary, brand, accent, on-brand, on-inverse | `text-ink` `text-muted` `text-cobalt` `text-coral-deep` `text-white` `text-paper` |
| color/border/default, strong, brand | `border-line` `border-ink` `border-cobalt` |
| Radius sm 2, md 10, lg 12, xl 32, full | `rounded-sm` `rounded-md` `rounded-lg` `rounded-xl` `rounded-full` |
| Spacing 2xs 4 · xs 8 · sm 12 · md 16 · lg 24 · xl 32 · 2xl 48 · 3xl 64 · 4xl 96 · 5xl 120 | Tailwind `1 2 3 4 6 8 12 16 24 30` or `var(--space-*)` |
| Shadow/Soft | `shadow-[var(--shadow-soft)]` |
| Page gutters (phone 24, desktop content 96) | `.container-site` (max 1440, fluid gutter) |
| Product photo wall | `bg-wall` |

Component classes: `.btn` + `.btn-primary` / `.btn-soft` / `.btn-text` (add `<span className="btn-arrow">→</span>` for the Figma arrow), `.chip` (selected via `aria-pressed="true"`, `aria-checked`, or `input:checked + .chip`), `.field` / `.field-label` / `.input` / `.field-hint` / `.field-error`, `.radio-card` + `.radio-dot` (wrap a real radio input), `.accordion` (on `<details>`, with `<summary>` and `.accordion-body`), `.eyebrow`, `.stitch-line`.

### Shared components (import, don't copy)

- `@/components/ui/Icon`: `<Icon name="bag|search|account|saved|saved-filled|menu|arrow-right|chat|play|close" />`, the Figma Lucide icons, takes the text colour.
- `@/components/ProductCard`: `<ProductCard product sizes yourSize? showFitNote? preload? headingLevel? />`. Save toggle is built in.
- `@/components/ui/SignUpField`: email + button (`source` required).
- `@/components/ui/GlowBlock`: illustration in grainy glows (`src`, `alt`, `size="large|small"`).
- `@/components/ui/DropCountdown`: next-drop card (no date is set yet; it says so).
- `@/context/AppContext` → `useApp()`: `cartItems, addToCart, removeFromCart, updateQuantity, clearCart, cartTotal, cartCount, wishlist (Set), toggleWishlist, isWishlisted, fitProfile, updateFitProfile, resetFitProfile, isBagOpen, openBag, closeBag`.
- `@/components/motion/TextReveal` (line reveal on scroll), `CurtainSlider`, `MomentWheel` exist for motion; use motion sparingly (Emil Kowalski rules: ease-out, under 300 ms for UI, transform/opacity only, honour reduced motion).

### Data

- `src/data/products.ts`: the 8 Drop 01 pieces (`name, price, category, description, sizes, colors, sizeInsight, fitShort`), `getProductById`, `formatPrice`. Ignore `artisanName` / `artisanYears` (invented; don't show them).
- `src/data/images.ts`: `getProductView(id, 'front'|'three-quarter'|'side'|'back'|'detail')` (generated Drop 01 photos, 1600×2400, only the first colour of each piece is photographed); `approvedPhotos` (the 7 approved photos on the site, with `alt` and `credit`).
- `src/data/site.ts`: `mainNav`, `footerNav`, `whatsappHref(message)` (no WhatsApp number yet: it opens `/help#contact`), `NEXT_DROP` (Drop 02, **provisional** date 6 March 2027, 9 am Lagos; `NEXT_DROP.provisional` is true) and `formatDropDate()`. Wherever you show the date, say "Provisional date" while `provisional` is true.
- `src/data/people.ts`: `personPhoto(slot)` → `{ src, width, height, alt, credit, source, origin, focus }` for every photo of a person. Slots: `founder`, `story`, `customer-1…4`, `diary-1…6`, `voice-1…2`, `event-1…3`, `insider-1…2`. Use `next/image` with `fill` + `sizes` (or width/height), and `style={{ objectPosition: photo.focus }}` on tight crops.
- `src/data/standins.ts`: the list of stand-ins (see below). `src/lib/local-store.ts`: `STORE_KEYS`, `readList`, `pushItem`, `readValue`, `writeValue`, `StoredOrder`. Use these keys, never your own.
- `@/components/ui/PreviewNote`: `<PreviewNote>No card is charged.</PreviewNote>`: the one way to label a stand-in (links to `/preview`).

## Images

- Product images: only the generated Drop 01 set (`/products/drop01/<id>/<view>.jpg`).
- **Photos of people (updated 2 Dec, the user's decision):** the founder, customers, Diary women, Voice guests, event and Insider photos use stock. Approved photos first, then free stock at 4K. Take them only from `personPhoto(slot)` in `src/data/people.ts`; never hot-link or add your own. A helper is filling the slots with 4K files now; the slots already render (they start on approved photos), so build against them and don't wait.
- Where the copy names a person or the content is sample (the Figma "Photo · sample" frames), keep the visible "Sample" label. Alt text describes the photo ("A woman in a white suit by the water"), never names the person.
- Other photography (heroes, mood): `approvedPhotos` in `src/data/images.ts`.
- Brand illustrations (cobalt + coral, grainy) come from Figma; download the ones your screens use into `public/brand/illustrations/` (many are already there: bell, blazer, broken-arch, gift-box, handbag-spotlight, hanger, heel-plinth, mannequin, mirror, scarf-hanger, sewing-kit, shopping-bag).

## Stand-ins for services that aren't connected yet (the user's decision, 2 Dec)

Anything that needs another service gets a simple, working stand-in, labelled with `<PreviewNote>`. Never fake the real thing (no card number fields, no "email sent" when none is). Full list in `src/data/standins.ts`; the lead builds `/preview`, which explains them all.

| Need | Stand-in | Owner |
|---|---|---|
| Payments | Checkout in test mode: delivery + payment-method choice (card, bank transfer, USSD as radio cards), no card fields, "Place test order" saves a `StoredOrder` to `STORE_KEYS.orders`, clears the bag and opens the order page. A "Payment failed" state reachable with `?demo=payment-failed`. | Bag + checkout builder |
| Sign-in | Email-only sign-in on `/account` saved to `STORE_KEYS.account`; "Sign out" clears it. Signed-out state when empty. | Account builder |
| Order tracking | `/account/orders/[id]` reads `STORE_KEYS.orders` + one built-in sample order (`sample: true`, labelled). Progress steps worked out from the order time. | Account builder |
| Email (Mailchimp) | `SignUpField` already saves locally and shows a Preview note. Just use it with a `source`. | everyone |
| WhatsApp | The global chat button opens a concierge menu (done by the lead). Inline "Chat on WhatsApp" links keep using `whatsappHref()`. | lead |
| Events booking | "Reserve a place" form (name + email) saves to `STORE_KEYS.rsvps`, then offers an `.ics` calendar download. No seat counts. | Insiders + Diary builder |
| Podcast audio | Voice player: Play reads the episode notes aloud with the browser's speech (`speechSynthesis`), with pause/stop and a Preview note; the full text sits under it. Hide Play if speech isn't available. | Insiders + Diary builder |
| Substack Diary | Essays live in a data file (`sample: true`), with a "Get the Diary by email" `SignUpField source="diary"`. | Insiders + Diary builder |
| Easysize | Our own fit quiz is the stand-in; no third-party script. | Fit quiz builder |

## Fictional content, no "Sample" labels (the owner's decision, 2 Dec, night)

The owner doesn't want to see "Sample" anywhere real content belongs. Every placeholder becomes complete, believable **fictional** content, with no visible label. One disclosure covers the whole site: the footer link "About this preview site" → `/preview` says the people, stories, events and demo account are fictional.

- **Remove every visible "Sample"/"sample"**: pills, eyebrow suffixes ("· sample"), "(sample)", "Sample photo" tags, "SAMPLE CARD", "Sample area, not a real address", "This essay isn't written yet".
- **Write it for real.** Essays in full (600–900 words, YAFE voice: `docs/brand/BRAND-CORE.md`). Voice episodes with full show notes and a written conversation (the player reads it aloud). Events with titles, hosts, dates (Jan–May 2027; Drop 02 is 6 March 2027) and a Lagos area ("a studio in Ikoyi"). The demo account's past order is a delivered order with an address.
- **People are fictional:** Nigerian names, believable jobs (lawyer, banker, product manager, doctor, consultant, journalist, engineer), Lagos, Abuja, Port Harcourt. Never a real person or a real company. Employers stay generic ("a Lagos law firm", "a fintech in Yaba"). Real street or area names are fine; house numbers are made up.
- **Still never invented, because these are claims about the real business or proof:**
  - star ratings, review counts, member or sales numbers, "X sold", press, awards
  - quotes praising YAFE's quality
  - company history (past drops before Drop 01), prices, partners, and policies (billing, returns: still "to confirm")
  - Fictional people may talk about their own work and lives, and say which YAFE piece they wore.
- **Insider numbers** are codes, not counts: "YF-INS-7K2Q", not "No. 0142", so they don't hint at a member total.
- **Code:** rename `sample: true` to `fictional: true` (kept in data so real content can replace it later). Rename components such as `SamplePhoto`, or keep the name, but show no label.
- **Leave alone:**
  - The **Preview** notes on stand-ins (test-mode checkout, sign-in, sign-ups, WhatsApp). They describe what a button really does, not fake content.
  - **Photos:** don't change any photo slot. Captions and bylines carry the fictional name and role; the lead may swap the photo behind a name later.
  - **The founder** is real (Tolani). Keep her real words, and don't make anything up about her.

## Routes (site map v1)

`/` home · `/waitlist` · `/shop` (+ `?q=` search, `?category=`) · `/shop/[id]` · `/fit-quiz` · `/drops` · `/insiders` · `/insiders/events` · `/insiders/join` · `/insiders/welcome` · `/diary` · `/diary/[slug]` · `/diary/voice/[slug]` · `/our-story` · `/account` · `/account/orders/[id]` · `/saved` · `/checkout` · `/rate-your-fit` · `/help` (anchors `#size-guide`, `#delivery`, `#returns`, `#contact`) · `not-found`. Old routes are redirected in `next.config.ts`.

## Checking your work

- One shared preview runs at `http://localhost:3000` (dev tools off). Don't start another dev server and don't run `next build`.
- Screenshot: `node /private/tmp/claude-501/-Users-user-Developer-yafe-prototype/29606b80-796a-4bc5-98ab-95335479bde0/scratchpad/tools/shot.mjs <url> <390|1440> <out.png> --full`. Compare with the Figma screenshot of the same screen and fix what differs.
- Type-check with `npx tsc --noEmit` and lint your own files with `npx eslint <files>`.
- Quality floor: one `h1` per page and headings in order; every field labelled; visible focus; touch targets ≥ 44 px; real alt text (empty for decoration); works at 390 px with no sideways scroll; reduced motion respected; no console errors.

## Never

- Commit, push or deploy (the lead does that). Commit or copy font files (licence).
- Edit shared files (`globals.css`, `Navbar.tsx`, `Footer.tsx`, `ProductCard.tsx`, `src/components/ui/*`, `AppContext.tsx`, `products.ts`, `images.ts`, `people.ts`, `site.ts`, `standins.ts`, `local-store.ts`, `layout.tsx`, `next.config.ts`) unless your brief says you own it. Ask for a change in your report instead.
