# Strakker elegant: design

Date: 2026-12-01. Status: approved by Steven on 2026-12-01.

## Intent

Steven wants CHCS to look more striking and, above all, tighter and more
professional ("strakker", "professioneler"). The prompt was a handful of
inspora.design videos, taken as inspiration and not as something to copy:

- the iOS segmented control (a white pill sliding on a grey track) and grouped
  lists with small leading tiles and trailing chevrons;
- strong contrast: a dark gradient panel sitting above a light text panel;
- a clock icon rendered as a physical material (porcelain, graphite), lit from
  above.

He likes the current colours and wants to keep them: cream `#F3EDE5`, card
`#FEFCF9`, espresso, gold `#C4993C`, teal `#1B6B6D`, and the per-category
colours. What should change is the execution: icons that feel "brakjes" (flimsy)
today, emoji everywhere, pills and tiles that feel clunky.

Success: the app reads as one considered, native-feeling product, with the
warmth of the current palette and Fraunces headings intact.

## Goals

1. The **elegant** design layer (the default) gets the new look. Quiet stays.
2. One strict, Apple-style glyph set replaces **every** Feather icon in the app
   and the emoji that carry meaning. No screen mixes the old 2px-stroke icons
   with the new glyphs.
3. Glyphs sit in **porcelain** tiles (light material, glyph in the category
   colour). In dark mode porcelain becomes **graphite**.
4. Floating chrome is **liquid glass**: the bottom bar, segmented controls, and
   small top-bar buttons. In dark mode it becomes smoked glass.
5. The home hero (dagkaart) splits into a dark espresso panel with gold light
   on top and a light panel below.
6. Lists of items use the **Kalender fact tile** (variant A, chosen by Steven).
7. Saved gets a segmented category filter.

## Non-goals

- No new palette. Every colour already exists in `style.css` or is a lighter
  dark-mode variant of a category colour that already exists.
- No copy changes. Mockup wording ("Deze", "Laat zien", "Elke dag een nieuwe
  pick") was illustration; existing strings stay. Only new UI strings are added
  (see i18n).
- No content or data changes.
- Search results, the week planner, Duo, Other, Account, About, Plus and
  onboarding get no bespoke redesign. They inherit the new materials (cards,
  buttons, glass back button, glyph tiles where an emoji wrapper was) and
  nothing more.
- No glass refraction or lens distortion (see Constraints).
- The Account "Days streak" stat is out of scope here; it is a separate question.

## Anti-goals

These would make it a failure even if it technically works:

- **Glass everywhere.** Glass is for chrome that floats over content. Cards and
  the two decision buttons ("Nah, next" / "This one!") stay solid, so the act of
  choosing remains the heaviest thing on the screen.
- **A generic iOS clone.** Fraunces display type, espresso and gold are what
  make this CHCS. Do not swap them for system fonts or system blue.
- **Quiet drifting.** Quiet was just rebuilt (PR #10). It must look the same
  after this work, apart from the short list under "What quiet sees".
- **Streaks, badges or stat tiles** of any kind (standing preference).
- **Emoji creeping back** into elegant via templates.

## Constraints

From the repo (see `CLAUDE.md`):

- Zero dependencies, no build step, plain `app.js` / `style.css` / `index.html`.
- Every view paints through `this._screen.innerHTML` or `_paintInto(el, html)`.
- Every user-visible string goes through `t()` / `tf()`, with the Dutch in
  `data/i18n.js`, matched byte for byte.
- Asset references in `index.html` stay absolute. Bump `?v=N` on `style.css` and
  `app.js` (and `index.html`'s font link change needs nothing extra). `sw.js`
  `CACHE` only changes if `SHELL` changes, which this work does not need.
- No em-dashes anywhere: copy, comments, this document. Ranges such as `3–5`
  use the en-dash that is already in the data.
- Markup is shared between elegant and quiet. Any template change shows up in
  quiet unless quiet's CSS hides it.

From the platform:

- True liquid-glass refraction needs SVG displacement filters in
  `backdrop-filter`, which Safari on iOS does not support. The glass is built
  from `backdrop-filter: blur() saturate()`, inset highlights and a masked
  gradient rim, so it looks the same on an iPhone and on desktop.
- Where `backdrop-filter` is unsupported, glass falls back to a near-opaque
  fill of the same tint, so text stays legible.
- The lens animation (springy overshoot) respects `prefers-reduced-motion`:
  with reduced motion it moves without overshoot or squish.
- The share card is rasterised by `html2canvas`. Glyphs must be inline SVG
  paths in the markup, not `<use href>` references to a sprite, which
  `html2canvas` renders unreliably.

## Approaches

1. **Evolve elegant in place (chosen).** The new look becomes the elegant layer
   and therefore the default. Quiet stays as the second choice. Most of the work
   is CSS in the elegant block at the bottom of `style.css`, plus a handful of
   template changes. Trade-off: template changes reach quiet, so quiet needs a
   few hide rules and a before/after check.
2. **A third design next to elegant.** Safe for side-by-side comparison, but
   three layers to maintain, the shared-markup problem remains anyway, and the
   default would have to switch to it.
3. **Replace elegant and drop quiet.** Least code, but throws away a layer that
   was rebuilt from scratch one PR ago.

Steven picked 1 because he wants this as the main look, and a third layer only
adds maintenance.

## The design, as decided

Values below come from the approved mockups; exact CSS is in the appendix.

### Materials

- **Porcelain tile** (light): squircle, radius about 24% of its size, vertical
  gradient `#FFFFFF` to `#F0EAE1`, a white inset top highlight, a hairline inset
  edge, and a soft warm two-layer shadow. The glyph is filled, in the category
  colour.
- **Graphite tile** (dark): same shape, gradient `#3A3530` to `#26231F`, faint
  white inset highlight, black shadows. The glyph uses the lighter dark variant
  of its category colour.
- **Category colours on porcelain** (light / dark): food `#B8882A` / `#D9B05A`,
  movies `#1B6B6D` / `#3FC2C0`, music `#5A8A4A` / `#8DBA78`, books `#4A7AB5` /
  `#7FA6DA`, travel `#3A8A96` / `#5FBCC8`, other `#8A5096` / `#BC8AC8`. Food is a
  slightly deeper gold than `--gold` so the glyph holds up on near-white.

### Glyph set

One set, drawn in a strict Apple (SF Symbols-like) language: consistent optical
weight, rounded joins, 24-unit grid. Category and mood glyphs are filled shapes
(they sit in tiles). Small utility icons inside buttons may use the outlined
form at Apple's regular weight where a filled shape would be too heavy; the
review page settles this.

- **Categories (6):** food (fork and knife), movies (film strip), music (note),
  books (book), travel (aeroplane), other (dice).
- **Moods (24) plus surprise (dice):** food: lazy, normal, adventurous, light,
  meaty. Movies: chill, intense, make me think, make me laugh, under 2 hours
  (timer). Music: chill, energy, focus, melancholy. Books: gripping, funny,
  fantasy, moving, non-fiction. Travel: culture, adventure, unwind, romance,
  cozy.
- **Other places an emoji carried meaning:** the "week is set" state and the
  week history row (calendar), the duo history row and Duo header (two people).
  The tonight / this-week mode cards in `_renderFoodModeScreen` are not drawn:
  nothing calls that screen.
- **Navigation:** home, search, heart (outline and filled), person, sun, moon,
  chevron left and right.
- **Every other icon now drawn with Feather,** so the set is complete:
  - decision buttons: cross, tick, and the book and heart variants;
  - result-page actions: copy, share, pick again, search (Goodreads), edit;
  - back arrow and row chevrons (`.mode-arrow`);
  - Duo banner (two people);
  - Account and About rows: phone, info, code, mail, external link;
  - add (+), route arrow, clock, checklist tick.

That is roughly 60 glyphs. **Step 1 ends with a review page showing the whole
set to Steven before any of it goes into the app.**

### Home

- **Greeting** stays: small daypart line, Fraunces title with gold
  *deciding*.
- **Dagkaart (hero):** two panels in one rounded card.
  - Top, about 180px: espresso gradient lit by gold from above (radial gold
    glow at top centre over a `#4A3B2A` to `#120F0C` vertical gradient). Holds
    the small gold label (`#D9B66A`) and the Fraunces title in `#FFF8F0`,
    centred, bottom-aligned.
  - Bottom: the card colour. Holds the description, then one row with the
    "A new pick every day" note on the left and a solid gold "Show me" pill on
    the right (gold fill, espresso text).
  - In dark mode the top panel keeps its gold light; the bottom panel is the
    dark card colour.
- **Browse** becomes an inset grouped list instead of the 2-column grid: each
  row is a porcelain category tile, the category name over its question, and a
  chevron. Hairline separators start after the tile.
- The Duo banner, install hint and footer hint keep their place and pick up the
  new card and chevron styling.

### Mood screens

- Header: a large porcelain tile with the category glyph replaces the header
  emoji, above the existing title and subtitle.
- Moods become an inset grouped list: porcelain mood tile, label over
  description, chevron. The last-selected mood is marked (category colour on
  the label or a check, builder's call within the language).
- "Surprise me" is its own single-row group below, with the dice tile.

### Swipe and result cards

- The card gets a **colour slab** across its top: a light tint of the category
  colour, lit from above (food: `#F2DFB5` to `#E4C27F`; derive the other
  categories the same way from their colour). In the slab: the porcelain
  category tile on the left, and the key facts as small right-aligned text on
  the right (for a meal: cuisine, then prep time).
- Below the slab, on the card colour: Fraunces title, description, chips
  (effort, dietary and so on) on the track colour.
- The swipe screen gets a top bar: a round glass back button on the left and a
  centred title "Category · Mood" (for example "Food · Lazy").
- Decision buttons stay solid: "Nah, next" on the track colour, "This one!" in
  teal with a white label.
- "Plan this mood for the week" becomes a quiet text link with a trailing
  chevron instead of a button with an emoji.

**Item pages** (`/meal/…`, `/movie/…`, `/book/…`, `/trip/…`, the result
screens) get the same slab and materials, and keep their structure:

- the card gets the category-tinted slab with the porcelain category tile and
  the fact line, exactly as on the swipe card;
- the label line, Fraunces title, description, detail rows, ingredients and
  checklist, travel map and action row stay where they are;
- detail rows lose their leading emoji and stay as plain text rows;
- action buttons keep their pill shape and get the new glyphs;
- the heart toggle (`_favBtn`) stays clearly visible: it is now the only way
  to remove a saved item.

**The share image** (`html2canvas`) only swaps its emoji for a flat glyph in
the category colour. It gets no glass, porcelain shadows or slab:
`html2canvas` cannot draw `backdrop-filter` or masked rims.

### Lists and the Kalender tile

Wherever saved items are listed, the leading tile is a **Kalender fact tile**
(variant A), modelled on the iOS Calendar icon:

- porcelain (graphite in dark), 44px, same squircle;
- top: a small, half-bold label in the category colour, uppercase
  (`MIN`, `PAGES` / `BLZ`, `DAYS` / `DAGEN`);
- below it, filling the rest: a large, light-weight number (weight about 350)
  with tabular lining figures, slightly tight tracking (`-0.025em`);
- ranges (`3–5`, `10–14`) automatically drop to a smaller size.

Values per type: meal `MIN` + `prepTime`; movie `MIN` + `runtime`; book
`PAGES` + `pages`; travel `DAYS` + a number parsed from `duration`
(`"3–5 days"` gives `3–5`, `"1 day"` gives `1`, `"weekend"` gives `2`).

The Kalender tile is for lists. The cards themselves keep the fact line in the
slab (see above).

### Saved

- Title, then a **glass segmented control**: "All" plus one segment per category
  that has saved items, in the fixed order food, movies, books, travel. Hidden
  when everything saved is in one category.
- One inset grouped list: Kalender tile, title, meta line, chevron. Order as
  today.
- The × remove button goes. Removing happens on the item page, where the heart
  toggle already exists.
- Empty state unchanged (the ♡ and its two lines).
- The filter is screen state only: not in the URL and not persisted.

### Liquid glass

Used for exactly three things: the bottom bar, segmented controls (Saved, and
the theme / language / design switches in Account), and small top-bar buttons
(the back button everywhere, the swipe-screen top bar).

- Milk glass in light (warm white gradient, blur 14px, saturate 185%, inset
  white highlights, hairline outer edge, soft shadow, masked diagonal gradient
  rim). Smoked glass in dark (warm dark gradient, faint highlights, dimmer rim).
- Selection is a **lens**: a brighter pill inside the glass that slides to the
  chosen item with a springy overshoot and a brief squish.
- **Bottom bar:** a floating glass pill, icons only (labels visually hidden,
  `aria-label`s kept). The lens sits behind the active destination; the theme
  toggle never gets it.
- **Back button:** a round glass button with a chevron; the "Back" text is
  visually hidden but stays for screen readers.

### Emoji in elegant

Elegant no longer shows emoji, the same as quiet. The emoji that carried
meaning become glyphs (see Glyph set); the rest (inline emoji in toasts, meta
lines, streaming providers, onboarding) simply go. Monochrome marks that read as
typography stay, as in quiet: ♥ ♡ ✓ ✗ ✦.

### Dark mode

Porcelain becomes graphite, milk glass becomes smoked glass, the dagkaart keeps
its gold light, and category glyphs switch to their lighter variants. Text and
background tokens are the existing dark tokens.

### What quiet sees

Quiet must look the same as today except for:

- the **new glyph set wherever quiet already shows an icon**: category badges,
  tab bar, decision and action buttons, chevrons, Account rows. All in ink.
  Quiet gains no icon where it has none today: mood tiles, header tiles and
  slab tiles stay hidden;
- the **Kalender tiles** and the **filter** on Saved, in its own greys;
- the **"Category · Mood" title** on the swipe screen.

Everything else new (mood tiles, header tiles, card slab glyphs, glass, lens) is
hidden or neutralised by quiet's CSS.

## Build order

Three steps, each one reviewable on its own:

1. **Glyphs.** Draw the full set and show it to Steven on a review page. Only
   after his go-ahead do they go into the app.
2. **Foundation.** Porcelain and graphite tiles, liquid glass and the lens
   (bottom bar, segmented controls, back button), dark mode, the DM Sans weight
   range.
3. **Screens.** Dagkaart, browse list, mood screens, swipe and result cards,
   Saved with the filter and Kalender tiles.

Each step is checked in the browser at phone width, in light and dark, in both
elegant and quiet, with before/after screenshots of quiet.

## Calls Claude made (for Steven to check)

1. **No emoji in elegant at all,** not just on the mood screens. The v3 mockup
   already took them out of buttons and labels either way; going all the way is
   what makes the result consistent.
2. **Kalender tiles only in lists.** Cards keep a fact line in the slab, as in
   the mockup. (An earlier message said "result cards with Kalender tiles"; this
   corrects that.)
3. **No "12 / 25" counter** in the swipe top bar. A permanent free-swipe meter
   would push the paywall on every card. The existing "n free swipes left" hint
   stays as it is, appearing only near the limit.
4. **Bottom bar shows icons only,** as in the mockup.
5. **One icon set for the whole app, quiet included.** Every Feather icon is
   redrawn, not only categories and moods, so no screen mixes thin strokes with
   the new glyphs. The icons live in shared markup, so quiet gets the new ones
   wherever it already shows an icon. The alternative, two icon sets per slot,
   is worse to maintain, and the new glyphs suit quiet's iOS intent.
6. **The Saved filter shows only categories you have saved,** and disappears
   when there is one.
7. **Account's existing switches become glass segmented controls,** so there is
   one segmented style in the app.
8. **Item pages get the slab and the new materials, not a new layout.** Their
   structure stays; a full restyle was never mocked up.
9. **The share image only swaps emoji for a flat glyph.**

## Left to the builder

- Exact glyph paths, within the language above, and whether movie and music
  "chill" share a glyph.
- How emoji stop rendering in elegant: extending the existing paint-time strip
  to both designs is the smallest change; removing them from templates is the
  cleaner one. Either is fine as long as quiet's behaviour is unchanged.
- How glyphs are stored (an inline-SVG map in `app.js`, matching how
  `CATEGORIES[x].icon` works today, is the expected route).
- The slab tints for the non-food categories.
- How the last-selected mood is marked.
- Hairline insets, spacing and type sizes not given here, kept consistent with
  the appendix.

## Appendix: reference CSS from the mockups

```css
/* Porcelain glyph tile (40px in lists, 64px large) */
.pt { width: 40px; height: 40px; border-radius: 10px; display: grid; place-items: center;
  color: var(--c);
  background: linear-gradient(180deg, #FFFFFF 0%, #F0EAE1 100%);
  box-shadow: inset 0 1px 0 #fff, inset 0 0 0 .5px rgba(60,40,20,.07),
              0 1px 1.5px rgba(40,30,20,.10), 0 4px 10px -3px rgba(40,30,20,.18); }
.pt > span { display: block; width: 23px; height: 23px; }       /* 37px in the 64px tile */
.dark .pt { background: linear-gradient(180deg, #3A3530 0%, #26231F 100%);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.10), inset 0 0 0 .5px rgba(255,255,255,.05),
              0 1px 1.5px rgba(0,0,0,.4), 0 4px 10px -3px rgba(0,0,0,.6); }

/* Kalender fact tile (variant A); same porcelain / graphite material as .pt */
.t-cal { --s: 44px; width: var(--s); height: var(--s); border-radius: calc(var(--s) * .24);
  display: flex; flex-direction: column; align-items: center; overflow: hidden; }
.t-cal i { font-style: normal; font-size: calc(var(--s) * .17); font-weight: 600;
  letter-spacing: .03em; line-height: 1; color: var(--c);
  margin-top: calc(var(--s) * .15); text-transform: uppercase; }
.t-cal b { flex: 1; display: grid; place-items: center; width: 100%;
  font-size: calc(var(--s) * .44); font-weight: 350; letter-spacing: -.025em; line-height: 1;
  padding-bottom: calc(var(--s) * .05); font-variant-numeric: tabular-nums lining-nums; }
.t-cal b.long { font-size: calc(var(--s) * .34); letter-spacing: -.04em; }
/* Needs DM Sans as a variable range: family=DM+Sans:opsz,wght@9..40,300..700 */

/* Dagkaart */
.hero { border-radius: 24px; overflow: hidden; background: var(--card); }
.hero .night { height: 182px; color: #FFF8F0; text-align: center; display: flex;
  flex-direction: column; justify-content: flex-end; padding: 0 20px 18px;
  background: radial-gradient(90% 62% at 50% -6%, rgba(236,200,128,.62) 0%,
              rgba(196,153,60,.30) 34%, rgba(196,153,60,0) 66%),
              linear-gradient(180deg, #4A3B2A 0%, #2A2420 38%, #1A1714 74%, #120F0C 100%); }
.dark .hero .night { background: radial-gradient(90% 62% at 50% -6%, rgba(236,200,128,.5) 0%,
              rgba(196,153,60,.22) 34%, rgba(196,153,60,0) 66%),
              linear-gradient(180deg, #3A2E21 0%, #1E1A16 40%, #0F0D0A 80%, #0A0907 100%); }
.hero .night small { font-size: 11px; font-weight: 600; color: #D9B66A; }
.hero .night h2 { font-family: 'Fraunces', serif; font-weight: 500; font-size: 27px; }
.btn-gold { background: var(--gold); color: #2A2420; font-weight: 600; border-radius: 50px;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.3); }

/* Inset grouped list */
.list { background: var(--card); border-radius: 20px; overflow: hidden;
  box-shadow: 0 1px 2px rgba(60,40,20,.06); }
.dark .list { box-shadow: 0 0 0 .5px rgba(255,255,255,.05); }
.li { display: flex; align-items: center; gap: 13px; padding: 11px 14px 11px 12px; }
.li + .li::before { /* hairline from the text column, not under the tile */
  content: ''; position: absolute; top: 0; left: 65px; right: 0; height: .5px; background: var(--hair); }

/* Swipe card slab (food) */
.card .top { height: 96px; padding: 14px 16px; display: flex; justify-content: space-between;
  background: radial-gradient(100% 90% at 50% -20%, rgba(255,255,255,.5), transparent 60%),
              linear-gradient(180deg, #F2DFB5 0%, #E4C27F 100%); }
.card .top .facts { text-align: right; font-size: 11.5px; font-weight: 600;
  color: rgba(42,36,32,.62); line-height: 1.5; }

/* Liquid glass */
.glass { position: relative; isolation: isolate;
  background: linear-gradient(180deg, rgba(255,252,247,.58) 0%, rgba(255,252,247,.34) 100%);
  backdrop-filter: blur(14px) saturate(185%);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.95), inset 0 -1px 0 rgba(255,255,255,.35),
              0 0 0 .5px rgba(60,40,20,.10), 0 8px 24px rgba(60,40,20,.13), 0 1px 3px rgba(60,40,20,.07); }
.glass::before { content: ''; position: absolute; inset: 0; border-radius: inherit; padding: 1.2px;
  pointer-events: none; z-index: 2;
  background: linear-gradient(135deg, #fff 0%, rgba(255,255,255,.2) 32%, rgba(255,255,255,0) 52%,
              rgba(255,255,255,.25) 78%, rgba(255,255,255,.9) 100%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude; }
.dark .glass { background: linear-gradient(180deg, rgba(52,47,42,.62) 0%, rgba(30,27,24,.48) 100%);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.14), inset 0 -1px 0 rgba(255,255,255,.04),
              0 0 0 .5px rgba(255,255,255,.08), 0 8px 24px rgba(0,0,0,.5); }
.dark .glass::before { background: linear-gradient(135deg, rgba(255,255,255,.35) 0%,
              rgba(255,255,255,.05) 32%, rgba(255,255,255,0) 52%, rgba(255,255,255,.05) 78%,
              rgba(255,255,255,.25) 100%); }

/* Lens: the selection inside a glass control */
.lens { position: absolute; top: 4px; bottom: 4px; border-radius: 99px; z-index: 0;
  background: linear-gradient(180deg, rgba(255,255,255,.97) 0%, rgba(255,255,255,.74) 100%);
  box-shadow: inset 0 1px 1px #fff, inset 0 -1.5px 3px rgba(60,40,20,.05),
              0 0 0 .5px rgba(60,40,20,.07), 0 3px 10px rgba(60,40,20,.16);
  transition: left .5s cubic-bezier(.34,1.5,.5,1), width .5s cubic-bezier(.34,1.5,.5,1),
              transform .25s ease; }
.lens.squish { transform: scale(1.12, .9); }   /* for 220ms on change */
.dark .lens { background: linear-gradient(180deg, rgba(255,255,255,.20) 0%, rgba(255,255,255,.09) 100%);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.28), 0 0 0 .5px rgba(255,255,255,.10),
              0 3px 10px rgba(0,0,0,.35); }

/* Round glass back button and segmented control */
.round { width: 42px; height: 42px; border-radius: 50%; display: grid; place-items: center; }
.seg { display: flex; border-radius: 99px; padding: 4px; }
.seg button { flex: 1; font-size: 13px; font-weight: 500; padding: 9px 0; }
.seg button.on { font-weight: 600; }
```

The mockups themselves (`strakker-v2.html` to `strakker-v4.html`) live in the
session scratchpad and may not survive; everything needed from them is above.
