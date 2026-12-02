# YAFE site: Best Practices review (2 December 2026)

Every screen of the rebuilt YAFE preview site was checked against **all 837 rules** of the Best Practices Library, then fixed. The library is curated for complex desktop apps, so each rule was marked as applying or not to a phone-first consumer shop; rules that only fit enterprise, dashboard or AI-agent software are counted as "doesn't apply", with a reason.

## How it was checked

- **What:** all 28 pages and their states, at phone (390 px) and desktop (1440 px): home, waitlist, shop and search, every product page, fit quiz (start, questions, result), drops, Insiders (home, events, join, welcome), the Diary (home, essays, Voice episodes), our story, account (signed out and in), order tracking, saved, bag, checkout (including errors and a failed payment), rate your fit, help, the 404 and error pages, plus the header, phone menu, search, bag panel and chat menu.
- **How:** four reviewers each took a quarter of the rules and checked a frozen copy of the site in a real browser. They used screenshots, measured contrast and type, walked the keyboard through every page, ran an automated accessibility check, emulated reduced motion, high contrast, slow networks and offline, and walked the main journeys end to end.
- **Source of the rules:** a read-only copy of the Notion Best Practices Library exported on 2 December.

## Results

| Group | Rules | Pass | Broke | Doesn't apply | Couldn't check |
|---|---|---|---|---|---|
| A · Interaction and accessibility | 146 | 79 | 26 | 40 | 1 |
| B · Visual design and reading | 189 | 118 | 34 | 37 | 0 |
| C · Behaviour, flows and content | 235 | 109 | 37 | 33 | 56 |
| D · Agentic, enterprise and data | 267 | 33 | 21 | 213 | 0 |
| **All** | **837** | **339** | **118** | **323** | **57** |

The 118 broken rules came from about 70 separate problems, because one problem often broke several rules. **All of them were fixed**, except the few listed under "Still open" below.

## What broke, and what changed

### Honesty and trust
- **The chat button promised "a real person on WhatsApp, within the hour"**, but there's no WhatsApp line yet. Every contact button now says what it really does ("Ask YAFE · Quick answers on this site", "Contact us"). All of them switch to the WhatsApp wording the moment the number is set. *(UX-557, UX-581, UX-226, UX-551)*
- **Delivery fees were "shown at checkout" everywhere, but checkout never showed one.** Everywhere now says the same true thing: delivery is extra, and fees are still to confirm. The invented ₦2,500 on the demo order is gone. *(UX-579, UX-551, UX-549)*
- **The fit quiz gave sizes with no reason.** The result now explains each size that moved ("Blazers L, a size up from your usual M: jackets feel tight across your back") and says it's a starting point, not a measurement. *(UX-553, UX-488, UX-490)*
- **"Fifteen pieces" in Drop 01** (it has eight), **"the first 100 sign-ups"** (nothing counts them), **a stand-in face above "Hey, I'm Tolani"**, and **a made-up Insiders membership in every account**: all corrected. *(UX-600, UX-608, UX-598)*
- **Product photos are generated**, and a quiet note under each gallery now says so. *(UX-551)*

### One size, everywhere
- **Pages disagreed about her size:** the quiz said blouses S, the shop banner said "L on every piece" and the account said L. Now one rule decides her size for each kind of piece, and every page uses it. *(UX-557, UX-624, UX-533)*

### Accessibility
- **Focus rings** were invisible on the dark footer and header pill. They now turn light there. *(UX-004)*
- **The phone menu let keyboard focus wander** onto the page behind it. It now holds focus. *(UX-007)*
- **Focused controls could hide under the fixed header.** The page now scrolls them clear. *(UX-006)*
- **Small text on the lavender and pink panels** fell under readable contrast. On those panels it's now dark ink, with blue eyebrows. *(UX-001, UX-443)*
- **In Windows high-contrast mode**, icons and selected options disappeared. Both now stay visible. *(UX-002)*
- **Email fields almost vanished** on light pages, and some had only a placeholder for a label. They now have a visible edge and a real label. *(UX-517, UX-211)*
- **Tap targets** under 44 px were enlarged: footer links, Preview labels, hero dots, the ticker, order links and the logo. *(UX-009)*
- **The home headline clipped** when a reader enlarges text spacing. It now wraps. *(UX-424)*
- **Errors** now carry an icon as well as colour. *(UX-127, UX-433)*

### Checkout and forms
- **Typed details now survive** a reload, leaving the page or a failed payment, and fill in from her last order. *(UX-162, UX-236, UX-337)*
- **Errors** clear as she types, with a visible summary above the button. *(UX-206, UX-217)*
- **State is now a list.** Outside Lagos, delivery switches to 24–48 hours on its own, and same-day says "Lagos addresses only". *(UX-205, UX-213, UX-304)*
- **The checkout header is focused:** logo and bag only, no shop menu or footer, as in Figma. *(UX-442, UX-025)*
- **The order ends on a thank-you** with what happens next, not a bare tracking page. *(UX-371, UX-570)*
- **Removing** from the bag or from Saved can be undone. *(UX-199, UX-229)*

### Reading and layout
- **Long lines** on desktop (up to 179 characters) are held to a readable measure. *(UX-422)*
- **Duplicate sign-up forms** on a page, repeated podcast notes and a doubled eyebrow were removed. *(UX-256, UX-459)*
- **"The rail"** led to two different places. It's now "the shop" everywhere. *(UX-334, UX-431)*
- **Settings can now be turned off:** drop alerts, fit answers and the preview data. Wiping the preview data asks first. *(UX-159, UX-385, UX-082)*
- **Privacy:** the account's "Your fit answers" lists what's kept and can delete it. *(UX-549)*

## Kept on purpose (the owner's decisions)

- **Stock photos with fictional names** in "Worn to work, by you", the Diary and Voice. The reviewers flagged this as invented customer proof (UX-574). It stays by the owner's choice of 2 December, made knowing the Pexels and Unsplash licences don't allow implying a pictured model endorses YAFE. There is no on-site disclosure (see the next point).
- **Stand-ins read as the real site** (owner's decision, 2 December, later the same night): payments, sign-in, email, WhatsApp, event booking and podcast audio work simply with no "Preview" labels, and the /preview explanation page and its footer links were removed, so the site reads fully real. The owner chose this knowing a visitor could believe an order, sign-up or message went through. The stand-ins are listed in `docs/site/STATUS-site-build.md`.

## Still open

- **Founder photo:** waiting for Tolani's own photo. A Drop 01 close-up holds her spot so no one else's face stands in for her.
- **Facts to confirm with the founder:** delivery fees and the same-day cut-off, Insiders billing and how to cancel, the Drop 02 date (provisional: 6 March 2027), the WhatsApp number, the mailing list and the payment provider.
- **Spacing tokens (UX-124):** a few one-off spacing values (20, 28, 40 and 80 px) remain inside pages. They're low priority and don't change how pages read.
- **Brand font:** Halichops has no fixed-width numbers. The countdown sits in a fixed box for now; worth asking the foundry. *(UX-090)*
- **Couldn't check (57):** 52 are process rules (research, workshops, metrics) with no record yet; 4 need a real service (genuine reviews, payment trust marks); 1 needs a performance budget. The most useful next step is **UX-099: five phone sessions with women like Amaka** on two journeys: quiz to purchase, and product to checkout.
