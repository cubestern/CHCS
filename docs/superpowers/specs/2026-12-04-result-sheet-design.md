# Result page as a cover with a sheet: design

Date: 2026-12-04. Status: approved by Steven on 2026-12-04.

## Intent

Steven liked the "kaart van onder" in a Bookshelf detail screen: a cover across the top, and a white card with a grab handle that slides up over it. He wants that **form** in CHCS. It is not about adding content: the page keeps what it shows today.

The place is the result page after "yes". It is also the page a deep link, Saved or Search opens (`/meal/…`, `/movie/…`, `/book/…`, `/trip/…`). Today it is one card with a tinted band, the title and two facts, and a lot of empty screen below.

Success: opening a result feels like a reveal, with a cover in the category's colour and a sheet rising from below. The page reads as one calm object instead of a card floating on the background.

## Goals

1. **Cover.** The top of the page is a cover in the category colour with one large porcelain tile.
2. **Sheet.** Everything else sits on a card-coloured sheet with rounded top corners and a grab handle. On scroll it slides over the cover.
3. **Entrance.** On open, the sheet rises from below.

## Non-goals

- **No new content.** In particular, the pitch stays where it is: on the swipe card only.
- **No dragging.** The sheet does not snap and cannot be dragged. It moves with normal page scroll.
- **Untouched pages and designs.**
  - Quiet stays exactly as it is.
  - The swipe cards and the playlist page are unchanged. A playlist opens in its swipe card, which is not a result page.

## Anti-goals

- **Gesture trouble on iOS.** Nothing may fight the page scroll or the system back-swipe.
- **A slow page.** The entrance must not delay reading or tapping.

## Approaches

**How the form moves** (picked by Steven: 1)

1. **Sticky cover, sheet scrolls over it.**
   - Plain page scroll with a sticky cover, and an entrance animation.
   - Robust, and close to Bookshelf.
   - With little content the sheet only moves a short way.
2. **A real draggable sheet** that snaps at half and full height.
   - The most iOS of the three.
   - But there is nothing to reveal with CHCS's short content, and drag-versus-scroll is fragile on iOS Safari.
3. **The layered shape only.** No sticky cover, no entrance. Simplest, but it loses "van onder".

**The cover** (mockup `omslag-v1`, picked by Steven: A)

- **A. Porcelain.** Today's slab tint, enlarged into the cover, with a 96px porcelain tile and the category glyph. One rule for all categories.
- **B. An object per category.** A typographic book cover, a plate, and so on. Charming, but five objects to design and maintain.
- **C. Dagkaart.** Espresso with gold light and a gold glyph. Steven found it very striking. Used everywhere, it would make every result look like the daily pick, and drop the category colour.

## Design (elegant layer only)

**Pages.** The five result pages: food, movie, book, trip and "other". Each is rendered by its `_render…Result` method.

**Cover**

- **Placement.** Full width of the app column and sticky at the top. About 40% of the viewport high; the builder clamps it so it works from 320px to desktop.
- **Background.** The `.card-slab` background in both themes, including food's exact pair and the dark mix into the card colour.
- **The tile.** A centred 96px porcelain tile (graphite in dark), built with `CHCSApp.tile`.
- **What is no longer in the cover.** The slab's stacked facts leave the cover. The facts line under the title (`.result-meta-slab`, hidden in elegant today) shows again, so no information is lost.

**Today's pick gets C (my call, easy to strike).** When the item on the page is today's daily pick, its cover is the dagkaart instead: the `.hero-top` gradient, and the category glyph in gold with a soft glow. The hero on home is espresso, and the page it opens continues that. Every other result gets A, so the dagkaart stays unique to the one pick of the day. The test is "this item is today's pick", not "opened from the hero": the pick is the same for everyone all day.

**Sheet**

- **Shape.**
  - Card colour, top radius 28px, overlapping the cover by 28px.
  - A soft upward shadow; in dark, a black shadow plus a faint top hairline.
- **Handle.** A 36x5px grab handle at the top. It is decoration only: `aria-hidden`, not draggable.
- **Content.** The same as today, in the same order, all inside the sheet:
  - label, title, facts;
  - divider, details;
  - the page's extras: ingredients and checklist, the map and route planner;
  - the action buttons;
  - the CHCS mark last.
- **Short content.** The sheet's minimum height lets it rise until just below the back button. So even a short page has a little travel.
- **Long content** (meal, trip): the sheet scrolls on past the back button.
- **The bottom bar.** The fixed bottom bar must never cover the last action. Give the sheet enough bottom padding.

**Back button.** The existing round glass back button floats over the cover. It stays in view when the sheet scrolls under it. It keeps its standard glass on the dagkaart cover too: the light-on-dark glass from the mockup would vanish against the card colour once a long sheet scrolls under it (amended while planning).

**Entrance.**

- **Motion.** On render the sheet rises from below, about 0.55s with a slight overshoot.
- **No delay.** The content is in place and tappable at once.
- **Reduced motion.** No rise and no fade; the page simply appears.

**Dark.** Covers, tile, sheet and handle as in the mockup's dark mode.

## Left to the builder

- **Markup.** How the page's markup is restructured into cover plus sheet.
  - Ideally one shared helper builds the cover, for example `CHCSApp.cover(cat, isDaily)`, so the five pages do not each repeat it.
  - Quiet must still get markup it can style as today.
- **The daily test.** How "is today's pick" is determined; `_dailyPick()` already knows the id.
- **The sticky technique.** Plain `position: sticky`. Check the page's existing top padding (`.app-main`) so the cover reaches the top edge.
- **Checks.** Which `check-ui.js` checks cover the change. At least:
  - the cover helper picks the dagkaart only for today's pick;
  - every result page carries one cover and one sheet.

## Verification

- `node check-ui.js` and `node check-data.js` pass.
- Browser, elegant, light and dark, at 375px and 320px, for each of the five pages:
  - the cover and sheet render;
  - the sheet slides over the cover on scroll;
  - the back button stays reachable;
  - the last action clears the bottom bar;
  - today's pick shows the dagkaart cover and another item shows A;
  - reduced motion shows no rise;
  - no console errors.
- Quiet is unchanged on all five pages, checked with before/after element rects.
- `?v=` is bumped on every changed file.
