# YAFE site: layout notes from Mobbin

2 December 2026. These notes cover layout and flow only. Each page from the Figma "Screens · v1" designs is compared with real product screens on Mobbin. Keep the Figma look: colours, type, illustrations and tone stay as they are. Each change is tagged **must**, **should** or **could**, and names the section of our page it touches. I left out changes our design already makes.

All links go to Mobbin pages I opened and looked at. Facts stay as the build brief sets them: the Drop 02 date is provisional, and there are no invented reviews, counts or policies. Any wording about cancelling or delivery times must match YAFE's real policy.

---

## The 10 highest-value changes, in order

1. **Product, phone: pin the buy bar.** Once the main Add to bag scrolls away, keep a bar at the bottom with the price, the chosen size (or "Pick a size") and Add to bag. *(On, ZARA)*
2. **Checkout, phone: start with the form, not the summary.** Fold the summary card into one line, "Total ₦X · Show summary". Remove the first Place order. Keep one "Place test order · ₦X" pinned at the bottom. *(ASOS, Blue Apron)*
3. **Product and Fit quiz: find your size without leaving the piece.** "Find my fit" on the product starts the quiz and comes back to that piece with the size already picked. When a fit profile exists, the size row shows "Your size: M" pre-selected. *(ZARA size recommender, UNIQLO)*
4. **Shop: one-line chips and a pinned Sort and Filter bar.** On phone, category chips scroll sideways on one line. Under them, "8 pieces · Sort · Filter" stays pinned while you scroll. Filter starts with Size and an "In my size" switch. Applied filters show as chips you can remove. *(ASOS, Doji, IKEA, Depop)*
5. **Bag panel: pin the total and Checkout.** Pin Subtotal and Checkout to the bottom of the panel and let the items scroll. Give each item "Size M ▾" and "Save for later" next to Remove. *(Dollar Shave Club, Blue Apron, Selfridges, Urban Outfitters)*
6. **Drops: say when, and sign up in place.** Under the countdown, write the date in words: "Provisional date: 6 March 2027, 9 am Lagos". Add "Add to calendar". Open the alert form inside the hero card, then show "You're on the list". *(DoorDash, Public, Luma)*
7. **Home: a way to shop from the first screen.** Add a "Shop Drop 01" button to the hero. Put a Drop 01 product row with prices right under it, before the marquee and the quiz card. *(adidas, Urban Outfitters, lululemon)*
8. **Product, desktop: pin the right-hand column.** The name, price, sizes and Add to bag stay in view while the photos and Complete the look scroll past. *(H&M, adidas)*
9. **Order tracking: make progress readable.** Join the steps with a line filled up to today. Add a delivery details block. Show "How did it fit?" only once the order is delivered. *(Blue Apron, Ro)*
10. **Diary home, phone: show stories before the sign-up.** Move the email sign-up below the featured essay. Make "More essays" compact rows with "Month · X min read" so several fit on one screen. *(Going, NYT, Quartz)*

**Just outside the top 10:**
- Payment failed stays on checkout so she can switch method there.
- Insiders: billing terms next to Join, plus a pinned Join on phone.
- Voice: a pinned player.
- Events: "You're in" with Add to calendar inside the card.
- Help: search, plus questions grouped by topic.

---

## Home (Figma 44:944 desktop / 44:610 phone)

The Figma home still shows the rail hero. If the built home now uses the "Dress for…" hero, the same changes apply.

**References**
- [adidas, hero with two shop buttons, then a New Arrivals / Best Sellers row with View all right under it](https://mobbin.com/screens/e3a4181b-90f7-400b-a6d2-4d4eedc7f0a3)
- [Urban Outfitters, campaign hero with one "Shop the edit" button](https://mobbin.com/screens/b75655a8-1c33-45e7-bb00-3c9557ecd507)
- [lululemon, full-width headline with two buttons: shop what's new, explore](https://mobbin.com/screens/834fb566-5c77-4870-b8b4-62ec90a4776a)
- [H&M, campaign photo with the price pinned on the garment](https://mobbin.com/screens/40b99c23-7ada-45c4-876c-9658f1a51193)
- [Dollar Shave Club, hero with a stock badge and one shop button](https://mobbin.com/screens/0439ef88-2458-4245-8ce6-9778240418f1)

**What they do that we don't**
- Every hero has a direct way into the shop: one or two buttons that say what you'll see. Ours offers "Swipe the rail" and "Find my size", but no "Shop".
- Products with prices come straight after the hero. On ours, the first products after the hero are the single featured piece. The marquee, quiz card, Insiders and Diary all come before any grid.
- The hero says what's happening now, like the stock badge on Dollar Shave Club. Our home never mentions the next drop.

**Changes for our page**
- **must · Hero:** add a primary "Shop Drop 01" button. "Find my size" becomes the second button, and "Swipe the rail" stays as the playful way in.
- **must · New section under the hero:** a "Drop 01" product row using the shop product card with its fit note. On phone it scrolls sideways; on desktop it's 4 across. End it with "See all 8 →" to `/shop`. Place it before the marquee.
- **should · Between the product row and the fit quiz card:** one slim next-drop line: "Drop 02 · Provisional date 6 March 2027 · Get the alert →", linking to `/drops`.

## Waitlist (36:49 / 36:11)

**References**
- [Mercury, email field and button on one line in the hero](https://mobbin.com/screens/0f1077ca-927b-4984-9c90-71f71a2ba777)
- [Public, "Coming soon" pill, and a button that turns into "Waitlisted"](https://mobbin.com/screens/75494b9e-15ae-4420-a7e1-6132eefcb39e)
- [DoorDash, launch countdown in four labelled units under the promise](https://mobbin.com/screens/d078a30c-209b-46a5-921b-d1d3eed1c75c)
- [Cash App, launch screen that leads with the product and a pinned Notify me](https://mobbin.com/screens/7feb145d-1eb8-4360-91c0-994bf9412575)

**What they do that we don't**
- After you sign up, the button changes in place ("Waitlisted"), so you know it worked without looking anywhere else.
- They show the thing that's coming. Our page shows a blazer illustration and three value statements, but none of the Drop 01 pieces.
- They say when, as a countdown or a date, right under the promise.

**Changes for our page**
- **must · Sign-up row:** after sending, replace the field and button with "You're on the list" plus the Preview note. The sign-up is saved locally, so don't say an email was sent.
- **should · Under the value statements:** a "What's coming" strip of 3 Drop 01 photos, with names but no buy buttons.
- **could · Eyebrow "Coming soon · Drop 01":** once a launch date is set, add it in words. Until then, leave it out rather than inventing one.

## Shop, with search (36:249 / 36:89)

**References**
- [ASOS, Sort | Filter bar pinned under the header](https://mobbin.com/screens/86e47d79-a983-45bf-ab70-14c438c7de9e)
- [Doji, category chips on one line that scroll sideways](https://mobbin.com/screens/e5c3c553-3e05-4d8b-8b3a-a2525592157c)
- [IKEA, "Filter and sort (4)" button with removable applied filters and a count](https://mobbin.com/screens/4dde26ea-9f6b-49fd-b642-322316dad78c)
- [H&M web, product count on the left and Filter on the right in one thin bar](https://mobbin.com/screens/f7318da1-fcc3-4a47-b9ab-894e2c868b65)
- [Depop web, Size / Colour / Sort dropdown chips with an applied chip and Clear all](https://mobbin.com/screens/316de2e8-0f0e-438e-b668-589cac3a854c)

**What they do that we don't**
- Sort and Filter are real controls in one thin bar that stays pinned while you scroll. On ours, "Sort: Newest" is plain text and there's no filter.
- On phone, chips stay on one line and scroll sideways. Ours wrap to two lines and push the grid down.
- Size is a filter of its own. We know her size from the fit profile, but the shop doesn't use it.
- Applied filters show as chips you can remove, with the count updating and a Clear all.

**Changes for our page**
- **must · Category chips:** one line that scrolls sideways on phone, with a soft fade at the right edge to show there's more.
- **must · Under the chips:** a bar with "8 pieces" on the left and "Sort ▾ · Filter" on the right. It pins under the header once you scroll. Sort opens a bottom sheet on phone and a menu on desktop.
- **must · Filter:** start with Size. When there's a fit profile, add an "In my size (M)" switch. Applied filters show as chips with × and "Clear all". The count updates.
- **should · Fit quiz banner:** move it below the first row of products (4 cards on phone, 1 row on desktop) so pieces come first. When a fit profile exists, swap it for a slim line: "Showing fit notes for size M · Edit".

## Product (38:431 / 38:299)

**References**
- [On, pinned bottom bar with price and Add to bag](https://mobbin.com/screens/660dc94a-9357-42d3-8b61-d3ecd36d49c2)
- [H&M web, photos scroll on the left while the buy column stays put](https://mobbin.com/screens/993623d3-61b6-4270-a6e9-2b0dcbc31b54)
- [adidas web, fit note right under the sizes, and a pinned buy column while Complete the look scrolls](https://mobbin.com/screens/5e2c2d8c-1fed-499f-b6ca-7eac1f9d3672)
- [lululemon web, thumbnails, "Colour: Ocean Wave", and Size Guide on the size label row](https://mobbin.com/screens/013f6a05-d050-4f9d-a225-2cebc8560981)
- [ASOS, fit scale "Runs small / True to size / Runs large" next to the size picker](https://mobbin.com/screens/984c8bca-91ba-4f25-a5f3-ef179fd4cb58)

**What they do that we don't**
- On phone, buying is always one tap away: a bar with the price and Add to bag pins to the bottom. Ours scrolls away under the accordions and Complete the look.
- On desktop, the buy column stays in place while the photos scroll. Our 2×2 grid is shorter than the column, so both scroll off together.
- The chosen colour is named in the label ("Colour: Ocean Wave"). Size guide sits on the same line as the Size label.
- Photos have thumbnails or a count. On phone we have 4 dots only.

**Changes for our page**
- **must · Phone, whole page:** once the main Add to bag leaves the screen, show a pinned bar: name and price on the left, chosen size and Add to bag on the right. With no size chosen, the button reads "Pick a size" and scrolls back to the sizes.
- **must · Size row:** when a fit profile exists, pre-select her size and label it "Your size: M". When there isn't one, the Fit note card's "Find my fit" starts the quiz and comes back here (see Fit quiz).
- **should · Desktop layout:** pin the right column under the header while the photos and Complete the look scroll. Stack the 5 photo views in one or two columns so the image side is longer than the buy side.
- **should · Colour and size labels:** "Colour: [name]" shows the chosen colour. Move "Size guide" onto the Size label row, aligned right.
- **could · Phone gallery:** add a "1 / 5" count on the photo next to the dots. On desktop, add thumbnails.

## Bag (38:647 / 38:603)

**References**
- [Dollar Shave Club, side panel with Subtotal and Checkout pinned at the bottom, and "You may also like"](https://mobbin.com/screens/6a0a85ab-4e85-41a8-8633-9e0e95dffc28)
- [Blue Apron, side panel with a pinned Continue to checkout](https://mobbin.com/screens/75466651-fab1-456b-a798-5fe378ca1f5b)
- [Selfridges, bag item with Edit for size and Move to wishlist](https://mobbin.com/screens/446e5a11-4693-40f2-913b-949a0da916d8)
- [Urban Outfitters, item actions: Edit, Remove, Save for later](https://mobbin.com/screens/3b34fd09-e6f8-4c98-a5e3-959e4b5bb254)
- [Crumbl, "Item removed · Undo" message](https://mobbin.com/screens/db0351ca-35a3-401b-9187-079d69548848)

**What they do that we don't**
- The total and Checkout are pinned to the bottom of the panel, and the items scroll above them. On ours they come after the list, so with 3 or more pieces Checkout drops out of view.
- You can change the size in place or save the piece for later. Ours only has Remove.
- Remove can be undone.

**Changes for our page**
- **must · Panel footer:** pin Subtotal, "Delivery is calculated at checkout" and Checkout → to the bottom. Continue shopping and the WhatsApp line move into the scrolling area under the items.
- **must · Each item row:** add a "Size M ▾" picker and "Save for later" next to Remove. Save for later moves the piece to Saved.
- **should · Remove:** replace the row for a few seconds with "Removed · Undo".
- **could · Under the items:** when the bag holds 1 or 2 pieces, add 2 small "Complete the look" cards, using the same pairing as the product page.

## Checkout (39:627 / 39:530)

**References**
- [ASOS, "Total to pay" pinned at the top of checkout](https://mobbin.com/screens/7421e6f4-6a6b-47c4-961c-b0300e4c881e)
- [Blue Apron, pinned Place order with the total inside the button, and promo code folded away](https://mobbin.com/screens/496507dc-b2d1-4c02-8ebe-8c9a80b83244)
- [lululemon flow, step numbers, finished sections fold to one line with Edit](https://mobbin.com/flows/0a9a45a0-7b9c-4e1c-b838-faa75bd1e3ed)
- [Shop flow, delivery options appear once the address is in; code field in the summary column](https://mobbin.com/flows/a0e48128-6481-47ca-9f84-8cfac24fabaf)
- [H&M flow, finished sections fold with Edit, and a thank-you page with the order number](https://mobbin.com/flows/d19485c3-1be5-44b2-bd54-5b3e03818c06)

**What they do that we don't**
- On phone, the summary is folded into one line and the form starts at the top. Ours opens with the whole summary card and a Place order button, before she has given any details.
- There's one Place order, pinned at the bottom, with the total inside it.
- Codes sit behind a small "Add a code" link. Ours shows an open referral field to everyone.
- Sections are numbered, and finished ones fold down to one line with Edit.

**Changes for our page**
- **must · Phone, top:** replace the summary card with a slim bar, "Order total ₦X · Show summary ▾", that opens the full summary. Remove the first Place order.
- **must · Phone, bottom:** one pinned button with the total inside, "Place test order · ₦X", with the Preview note under it.
- **should · Referral code:** fold it behind "+ Add a referral code".
- **should · Section headings:** number them (1 Contact, 2 Delivery address, 3 Delivery, 4 Payment). On phone, a finished section folds to one line with Edit.
- **could · Desktop summary column:** pin it while the form scrolls, and add small thumbnails for each piece.

## Fit quiz: start, question, result (54:1590 / 54:1529 · 54:1700 / 54:1664 · 55:1765 / 55:1662)

**References**
- [ZARA flow, size recommender started from the product's size list, returning to the product with "Add size S"](https://mobbin.com/flows/508dddc7-0167-416a-807c-883e4d22f321)
- [UNIQLO flow, fit preference scale, a short "working it out" step, result with size, fit by area and "Estimated based on your input"](https://mobbin.com/flows/60470517-489b-4f4c-8d43-baa5109f4c08)
- [ASOS, fit scale "Runs small / True to size / Runs large" on the product](https://mobbin.com/screens/984c8bca-91ba-4f25-a5f3-ef179fd4cb58)

**What they do that we don't**
- The quiz starts where the question comes up, from the product's size list. It ends back on that product with the size picked. Ours is a separate page, and the result never sends her back to the piece she was looking at.
- The result explains itself: "Estimated based on your input", fit by area, and a way to say whether the size was right.
- There's a way to change one answer without starting again.

**Changes for our page**
- **must · Entry and exit:** when the quiz is started from a product, remember it. On the result, the main button becomes "Back to [piece] in size M", which lands with M pre-selected. "Shop in your size" stays as the second button.
- **should · Result card ("Your size: M"):** add one line under the size, "Worked out from your 8 answers", and an "Edit answers" link beside Retake that jumps to a chosen question.
- **could · Question screen:** for the "how do you like things to sit" question, show the options as one Tight ↔ Loose scale instead of separate cards (as UNIQLO does). Keep it a real radio group.

## Drops (57:1962 / 57:1835)

**References**
- [DoorDash, countdown in four labelled units right under the promise, "We'll notify you when live"](https://mobbin.com/screens/d078a30c-209b-46a5-921b-d1d3eed1c75c)
- [Public, "Coming soon" pill, and a button that turns into "Waitlisted"](https://mobbin.com/screens/75494b9e-15ae-4420-a7e1-6132eefcb39e)
- [Luma flow, "You're in" with Add to calendar](https://mobbin.com/flows/fea2a437-a576-4214-a44f-f1d34f54857d)
- [ASOS, early-access benefit with "How to use this benefit" steps](https://mobbin.com/screens/58829271-01c6-4eff-8a16-09e72755af65)
- [ZARA, product button becomes "Notify me · Coming soon"](https://mobbin.com/screens/5a3d6c65-65e2-4323-814d-fa7335478d61)

**What they do that we don't**
- The date is written out, not only counted down. Ours shows "12d · 04h · 33m" with no date.
- The sign-up is right there, and its button changes to a done state. Our "Get the drop alert" jumps down the page to a separate band.
- There's an Add to calendar.
- Early access comes with a short "how it works".

**Changes for our page**
- **must · Countdown card:** under the numbers, add "Provisional date: 6 March 2027, 9 am Lagos" (from `NEXT_DROP` and `formatDropDate()`) and an "Add to calendar" link. It downloads the same kind of .ics file as events.
- **must · "Get the drop alert":** open the Email | WhatsApp choice and the field inside the hero card instead of jumping to the blush band. After sending, the card shows "You're on the list · Email · Change". The blush band can then go.
- **should · "Insiders shop 48 hours early" line:** link it to the "How drops work" steps, and add one step there for early access.
- **Note for the builder:** the Figma link reads "See all 15 on the rail", but `products.ts` has 8 Drop 01 pieces. Use the real count.

## Insiders (58:2112 / 58:1999)

**References**
- [Uber One, row of four benefits with icons, and billing terms right above Join](https://mobbin.com/screens/679967cd-d71b-4944-ba29-19314c9078ea)
- [Blue Apron+, three benefits with a value line each, a price block and FAQs](https://mobbin.com/screens/17091ad1-a5c1-497c-bd2c-36118567602d)
- [Selfridges+, terms link under the join button](https://mobbin.com/screens/29b8448a-7902-49e1-b7d2-3cf39ba799fc)
- [Podia, plan with a FAQ beside it covering cancelling and refunds](https://mobbin.com/screens/19a3b05c-3b50-43a3-b8f9-82b8b327ae54)
- [Shopee flow, pinned "Join membership now" button](https://mobbin.com/flows/125b2793-7e89-46f0-bac8-b5b4a36b09e9)

**What they do that we don't**
- Billing terms (how often you pay, how to stop) and a terms link sit next to the button. Ours shows the price only.
- Benefits are quick to scan (icon, title, one line) in a row or grid near the price. Ours are a text list.
- On phone, Join stays pinned at the bottom.

**Changes for our page**
- **must · Hero, under "₦5,000 a month" and Join:** one line of billing terms, "Billed monthly" plus how to stop, worded to match the real policy, and a "Membership terms" link. Don't write "Cancel anytime" unless that is the policy.
- **should · What you get:** show the 4 benefits as a 2×2 grid on phone and 4 across on desktop. Each gets a small brand illustration or icon and one line. Place them directly under the hero.
- **should · Phone:** a pinned "Join · ₦5,000 a month" bar that appears once the hero's Join scrolls away and hides when the final Join is on screen.
- **could · Questions:** put the billing and stopping question first.

## Events (58:2328 / 58:2236)

**References**
- [Luma event page, date tile, location row and registration card](https://mobbin.com/flows/28703fea-9a9b-4a8c-aff3-f3946bd89f14)
- [Luma register flow, events grouped by day; "You're In" with Add to Calendar and Invite a friend](https://mobbin.com/flows/fea2a437-a576-4214-a44f-f1d34f54857d)
- [Apple Music, date tile on the photo, grouped under "This week"](https://mobbin.com/screens/22bd5dea-485c-472e-98cc-0b82f26aa701)
- [Swiggy, date tile plus a "Free" tag](https://mobbin.com/screens/8d2e2ffd-0b26-4bbf-ba40-fa30318b7036)
- [ClassPass, Bring a friend · Map · Add to calendar after booking](https://mobbin.com/screens/2aeeb369-3007-4dc5-ade8-e45a478be31e)

**What they do that we don't**
- The date is a small tile (day over month) on the photo, readable at a glance. Ours is in a line of small text.
- Each card carries its access tag ("Free"). We have one "Free for Insiders" band for the whole page.
- After booking, the confirmation sits right where you booked: You're in, Add to calendar, bring a friend.

**Changes for our page**
- **must · After "Reserve a place":** confirm inside the card with "You're in", Add to calendar (the .ics) and "Bring a friend →" (to the invite on Join).
- **should · Event cards:** a date tile in the photo's corner, reading "Date to come" until it's set, and a "Free for Insiders" tag on each card.
- **should · "Coming up" list:** once dates are set, group the cards under month headings.
- **could · Filter chips:** one line that scrolls sideways on phone, matching the shop.

## Join and Welcome (59:2326 / 59:2241 · 59:2501 / 59:2422)

**References**
- [Udemy flow, plan card with "per month, cancel any time" under the button](https://mobbin.com/flows/644ee342-b798-456d-8669-bcc90fe0a869)
- [Medium flow, plan card with price per month and a checklist](https://mobbin.com/flows/c9935fc7-c8d8-47dd-8c75-ea474a3d5500)
- [Shopee flow, after joining: status card and first perk](https://mobbin.com/flows/125b2793-7e89-46f0-bac8-b5b4a36b09e9)
- [OpenTable, "1 alert set" and confirmation rows](https://mobbin.com/screens/86a90572-381c-4caa-a50f-eb7eba0e93d0)

**What they do that we don't**
- A compact plan card (name, price, what's included) stays next to the form, so the choice is never out of sight.
- The steps are shown, so you know there's a payment step and then you're done.
- After joining, each next step shows when it's done ("1 alert set").

**Changes for our page**
- **should · Join, top:** a 3-step line: "1 Your details · 2 Payment · 3 Welcome".
- **should · Join, benefits:** turn the 4 benefits into a compact plan card ("Insiders · ₦5,000 a month" plus 4 ticks). Place it beside the form on desktop and above it on phone. Put the terms link under "Continue to payment".
- **should · Welcome, numbered cards 01–04:** each card changes to a done state after its action ("Circle joined", "Seat saved", "Alert set"). The masterclass card gets Add to calendar.
- **could · Welcome, top:** a small membership card ("Insider since [join date]") built from the saved join.

## Diary home (61:2588 / 61:2469)

**References**
- [Going, one big featured story plus compact rows with "date · read time"](https://mobbin.com/screens/11e20868-bb75-4ff5-92bc-9e7dc5dbc9ff)
- [NYT, list rows with date, kicker, standfirst and a thumbnail on the right](https://mobbin.com/screens/28844f36-ab35-441e-a93b-cb48af285b8e)
- [Quartz, newsletter card placed among the stories](https://mobbin.com/screens/475205af-4c00-492b-b9e5-7c5c35d6046f)
- [Quartz, featured story with "2 min read", then Top Stories with View all](https://mobbin.com/screens/bf726193-cb00-4584-97f9-473165ed24ea)

**What they do that we don't**
- The first screen shows a story. The sign-up comes later, inside the list. On our phone layout the email sign-up comes first, and the featured story starts about 530 px down.
- The stories after the first are compact rows (small photo on the right, date and read time), so 3 or 4 fit on one phone screen. Ours are full-size stacked photo cards.

**Changes for our page**
- **must · Order of sections:** headline and intro, then the featured "This month" essay, then the email sign-up as a contained card. The sign-up moves from above the essay to below it.
- **should · More essays on phone:** compact rows with the photo on the right (about 96 px), eyebrow, title and "Month · X min read". Work out read time from the word count. Desktop keeps 3 columns.
- **should · Voice band:** each episode row gets a play button showing its length.
- **could · Zine band:** add one action, such as "Get the alert when it's out". Don't promise a date.

## Essay (61:2821 / 61:2718)

**References**
- [Going, article header with "date · 12 min read"](https://mobbin.com/screens/0e909421-66f6-4b9d-bbc8-617dfc4811ff)
- [Dollar Shave Club, share icons under the title](https://mobbin.com/screens/9b0ab55f-46cf-4a62-b9ff-8c6b92601e18)
- [Tripadvisor, related stories at the end of the article](https://mobbin.com/screens/2bb9d3f7-a565-4bfb-9bea-153eab2406ee)
- [Quartz, newsletter card placed in the flow](https://mobbin.com/screens/475205af-4c00-492b-b9e5-7c5c35d6046f)

**What they do that we don't**
- The date and read time sit under the title, and Share is near the top. On ours, Share only appears at the end.
- The article ends by leading into the next story with a picture card, not a text link.
- They close with one clear sign-up. Ours ends with four blocks in a row: Substack and Share, Next month, email sign-up, then the Join Insiders band.

**Changes for our page**
- **should · Byline row:** add "Month Year · X min read" (from the word count) and a Share icon.
- **should · End of article:** replace the "Next month" link with a "Next essay" card (photo, title, read time).
- **could · Closing blocks:** keep one closing band. The email sign-up or Join Insiders, not both stacked.

## Voice episode (62:2832 / 62:2738)

**References**
- [Voicenotes, play button under the title and a pinned audio bar at the bottom](https://mobbin.com/screens/b51e3768-be67-4799-914f-d8d206f33a7e)
- [Brink, "▶ 47 min" play button and a mini player that stays on screen](https://mobbin.com/screens/4b26829b-534e-4b91-818e-0234fcfa41e0)
- [Otter, Summary | Transcript tabs with timestamps, player pinned](https://mobbin.com/screens/daf60bad-eac4-4ac3-9365-8afbdbbd0fd9)
- [Finimize, published date, skip 15 seconds and speed](https://mobbin.com/screens/cd165454-e053-4462-bcd9-abb2c8ce389b)
- [Hulu, episode rows with length and air date](https://mobbin.com/screens/e0c660d4-912f-4626-b815-9494eef5dee1)

**What they do that we don't**
- The player stays on screen as you scroll, so you can read and listen at once. Ours scrolls away.
- The words of the episode sit in a tab right next to the player.
- Episode rows show the length and date.

**Changes for our page**
- **should · Player card:** once it scrolls out, show a slim pinned bar at the bottom with play/pause, the title and stop. This works with the read-aloud stand-in too.
- **should · Under the player:** a "Notes | Full text" toggle, so the text the stand-in reads aloud sits right there instead of further down.
- **could · More episodes:** add the length and date to each row. Add skip 15 seconds, speed and topic times only when real audio exists. Don't invent timestamps.

## Our story (64:2968 / 64:2867)

**References**
- [Selfridges, split block: colour panel with heading and intro beside a big photo](https://mobbin.com/screens/d4c934f8-04fc-41e1-bbe1-afac62b7dec1)
- [Dollar Shave Club, story block with the photo on one side and text on the other, ending in a shop button](https://mobbin.com/screens/d013776b-4f6c-4bb8-8439-a49648f063cd)
- [ZARA, editorial grid of numbered photos with short captions](https://mobbin.com/screens/08deb7b1-447c-4f5c-88ce-aa31f3f3eebf)
- [H&M, two photos side by side, each with a label and an Explore link](https://mobbin.com/screens/be6157d7-3b6c-4c82-b12f-8e6859a35ecf)

**What they do that we don't**
- On desktop, the words sit beside the photo, so the face and the story are in one view.
- Each story block ends with something to do right there.

**Changes for our page**
- **must · Founder section:** "Read our story →" links to this same page. Remove it, or point it at a Diary essay.
- **should · Founder section layout:** on desktop, photo on the left with the quote and "Hey, I'm Tolani…" on the right. On phone, crop the tall photo shorter so the quote starts in the first screen.
- **could · Made in Lagos band:** until the photo arrives, use a brand illustration in a GlowBlock instead of an empty frame.
- **could · "What's next" cards:** label them clearly as plans ("Planned · Year 2") so they don't read as things to buy.

## Account (65:3064 / 65:2958)

**References**
- [Instacart, three shortcut tiles: Orders, Settings, Help](https://mobbin.com/screens/3450e221-7ee0-478b-bb4a-77ffb4442a4d)
- [Shop, Saved tile with a product collage, and order rows with thumbnail and status](https://mobbin.com/screens/6395b7ca-f8f0-40a5-a9a3-d449619c5f98)
- [ZARA, favourites strip at the top of the account](https://mobbin.com/screens/ba59ab5f-11b1-410b-a9f9-71bebf5414ea)
- [Yami, shortcut chips and an order card with image and arrival](https://mobbin.com/screens/79e6f283-dd8e-4f2a-b787-28941d427863)

**What they do that we don't**
- Shortcuts at the top go to what people come for: Orders, Saved, Help. Our account doesn't link to Saved at all.
- Order cards show a product photo and the status or arrival. Ours is text only.

**Changes for our page**
- **must · Under "Hi, Amaka":** a shortcut row with Orders · Saved · Fit profile · Help.
- **should · Orders card:** add the first piece's thumbnail and the status line ("On its way · arriving today"), with Track as the main button.
- **could · Card order:** Orders first, then Fit profile, Insiders, Refer a friend, Settings.

## Order tracking (65:3289 / 65:3181)

**References**
- [Blue Apron, four-stop progress across the top with estimated delivery](https://mobbin.com/screens/d1a35bd9-27c7-4dde-b80f-c96699e5a286)
- [ZARA, estimated delivery date in large type at the top](https://mobbin.com/screens/1ed84f7e-cd52-4e20-9e67-a0e8d847b4e7)
- [Ro, vertical timeline with a connecting line, shipping details and Contact us](https://mobbin.com/screens/a4d63257-4ce5-404a-8d75-dda5f782f452)
- [Instacart web, help started from the order with a "What went wrong" list](https://mobbin.com/screens/d9a62c1b-e732-40ce-8600-3d012b2572e0)

**What they do that we don't**
- The steps are joined by a line, so you can see how far along it is. Ours are loose dots.
- Delivery details (address, method, how you paid) are on the page.
- Help with an order starts from the order, as a short list of common problems.
- They don't ask for a review before the parcel arrives. Ours shows "How did it fit?" while the order is still on its way.

**Changes for our page**
- **must · "How did it fit?" band:** show it only once the step is Delivered. Before that, hide it or show "We'll ask how it fits once it arrives".
- **should · Steps:** join the dots with a line filled in cobalt up to the current step and grey after.
- **should · New "Delivery details" block** after the items: address, delivery option and payment method, as chosen in the test checkout.
- **could · "Ask about this order":** offer a short list first (Wrong size · Late · Damaged · Return or exchange). Each opens WhatsApp with the order number and the problem filled in.

## Saved (65:3476 / 65:3408)

**References**
- [ASOS, saved piece with a size picker and "Move to bag"](https://mobbin.com/screens/33426677-f806-4442-a8e1-9748a8bc6f3b)
- [Yami, saved pieces with a "You might also like" grid](https://mobbin.com/screens/26f55ac4-ffab-4805-aa59-d15547760199)
- [ZARA, favourites strip in the account](https://mobbin.com/screens/ba59ab5f-11b1-410b-a9f9-71bebf5414ea)
- [Shop, Saved tile in the account](https://mobbin.com/screens/6395b7ca-f8f0-40a5-a9a3-d449619c5f98)

**What they do that we don't**
- A saved piece can go straight to the bag with the size picked. Ours knows her size but has no Add to bag.
- The grid uses the full width. Ours is one column of narrow cards with an empty gap on the right.

**Changes for our page**
- **must · Layout:** a 2-column grid on phone and 3–4 columns on desktop, using the same product card as the shop.
- **must · Each card:** "Add size M to bag", with the size from the fit profile and changeable. When a piece is gone, keep "Notify me".
- **should · "+ 2 more":** show every saved piece, or use "Show all 6". Don't hide the rest behind a count.

## Rate your fit (66:3466 / 66:3333)

**References**
- [IKEA, one product per step with a progress bar and a pinned "Next" button](https://mobbin.com/screens/8d9b9ce4-bb2b-44b5-910b-efb37e6ce01b)
- [DoorDash, three big choices, highlight chips, an add-photo tile and a pinned Submit](https://mobbin.com/screens/03bfd03d-810e-441d-9dd6-d3487d321d28)
- [AllTrails, chips that follow the rating, optional tips and photos, pinned Submit](https://mobbin.com/screens/165b3b40-aade-441f-ae37-d36a426c7645)
- [Swiggy, optional detailed review folded into a section](https://mobbin.com/screens/85e9bd56-6796-46f4-b7dc-9918d45da1de)
- [Blinkit, each item as a card with thumbnail, rating and photo](https://mobbin.com/screens/56a05622-f768-49ed-a394-9aef2762c280)

**What they do that we don't**
- The send button is always on screen. Ours sits at the end of one long scroll.
- Progress across several items is a bar.
- The optional parts are folded away, and the follow-up questions depend on the first answer.

**Changes for our page**
- **must · Phone:** pin "Send and rate the next piece →" to the bottom.
- **should · Top, "Order YF-1042 · piece 1 of 2":** show it as a thin progress bar above the product row.
- **should · "By area":** open it on its own when Overall is a tight or loose answer. When Overall is the "just right" answer, fold it to "Tell us by area (optional)".
- **could · Note and photo:** fold both under "Add a note or photo (optional)".

## Help (66:3713 / 66:3610)

**References**
- [Zendesk, search in the hero and a 3×2 grid of topics](https://mobbin.com/screens/ad5fed69-5e7c-4eba-98e0-ccbc2c675a8e)
- [Amazon, search plus quick task cards](https://mobbin.com/screens/29ee3038-b4ed-4679-b1b8-8effef391215)
- [GetYourGuide, search plus "browse by topic" rows](https://mobbin.com/screens/260116af-737b-423a-9a94-a2d1c79a4497)
- [Instacart web, help started from the order page](https://mobbin.com/screens/d9a62c1b-e732-40ce-8600-3d012b2572e0)
- [Urban Outfitters, contact options as cards](https://mobbin.com/screens/ef6d5769-d5dc-4320-b54a-46b948f39585)

**What they do that we don't**
- A search field in the hero.
- Topics as a compact grid, with the questions grouped under each topic. Ours has 4 stacked topic cards and then one flat list of 6 questions.
- Help for a recent order is offered first.

**Changes for our page**
- **must · Hero:** add a search field ("Search delivery, returns, sizes…") that filters the questions on the page.
- **should · Topics:** a 2×2 grid on phone instead of 4 stacked cards.
- **should · Questions:** group them under the topic headings, matching the anchors `#delivery`, `#returns`, `#size-guide` and the orders topic.
- **could · Top of page:** when she has an order, add a "Help with order YF-1042" card.

## Empty and error states (phone: Empty bag 67:3634 · No results 67:3657 · Payment failed 67:3729 · 404 67:3611)

**References**
- [ASOS, empty bag followed by "Recently saved items" with Move to bag](https://mobbin.com/screens/33426677-f806-4442-a8e1-9748a8bc6f3b)
- [DoorDash, no results keeps the search in the field and shows other items](https://mobbin.com/screens/4064a196-a5d6-4ffb-8a0c-525dfa365cef)
- [Venmo, failed payment message paired with a list of payment methods](https://mobbin.com/screens/d0ffe99e-703b-4ddf-aaa4-0f5960ea1a1f)
- [Fresha, card error shown on the checkout page with the total and Pay button still there](https://mobbin.com/screens/947d3974-4e93-4fb4-9b81-8f7affad0699)
- [Quartz, no-results page with a real search field and the site's links](https://mobbin.com/screens/8e729926-734d-441b-a1da-daeb630e2952)

**What they do that we don't**
- **Payment failed:** she stays on checkout with her order in view, and the other payment methods are right there. Ours is a separate screen offering only Try again or WhatsApp.
- **Empty bag:** shows saved pieces you can move into the bag.
- **No results:** keeps the search editable and shows other pieces. Ours shows the query as a heading only.
- **404:** gives a search field and a few links.

**Changes for our page**
- **must · Payment failed:** show the message at the top of checkout ("Payment didn't go through. Your bag is saved.") with the summary line and the payment radio cards still there. She can switch to Bank transfer or USSD in place. Pin "Try again · ₦X", with WhatsApp as the second option.
- **should · Empty bag:** under the buttons, add "Your saved pieces" (up to 3, with "Add size M"). With nothing saved, show 4 Drop 01 pieces.
- **should · No results:** an editable search field with the query and ×, then the chips, then "Pieces you might like" (4 cards).
- **could · 404:** add a search field and three links: Shop · Fit quiz · The Diary.
