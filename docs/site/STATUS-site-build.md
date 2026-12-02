# YAFE site build · status

**Last updated:** 2 December 2026. Committed (main, 39df42d) and **live at https://yafe-prototype.vercel.app** (deployed with the Vercel CLI from this Mac, fonts included).

## What changed (2 Dec)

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
