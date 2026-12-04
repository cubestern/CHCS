# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

CHCS ("Can't Handle Choosing Stuff") is a zero-dependency static web app, no build step, no package manager, no framework. Open `index.html` directly in a browser or serve with any static file server. Deployed via Vercel (config in [vercel.json](vercel.json): one rewrite that sends every path that is not a real file to `index.html`, see Routing). [.vercelignore](.vercelignore) keeps repo-only files off the live site: `docs/`, `routines/`, this file and the `check-*.js` scripts. Add new repo-only files there too.

The one exception to "static" is [api/verify-plus.js](api/verify-plus.js), a single Vercel serverless function that confirms a Stripe payment (see CHCS Plus below). It uses plain `fetch` rather than the `stripe` npm package so the repo stays dependency-free. A plain static file server (`python -m http.server`) will 404 on `/api/*`; that path degrades gracefully in the UI and only matters on Vercel.

## Running the app

```bash
# Any of these work:
npx serve .
python -m http.server 8080
# or just open index.html directly in a browser
```

Cache-busting is manual: bump the `?v=N` query string on `<script>` and `<link>` tags in `index.html` when making CSS/JS/data changes that need to bypass browser cache. Data files (`data/*.js`) are loaded with `?v=N` and are NOT pre-cached by the service worker. Bumping the version string is sufficient. Only bump the `CACHE` constant in [sw.js](sw.js) when the shell file list itself changes (adding/removing entries from `SHELL`).

## Architecture

- **`app.js`**: the entire application. One class (`CHCSApp`) that renders all views by setting `#mainContent.innerHTML`. No routing library, no virtual DOM. Categories: Food, Movies, Music (playlists), Travel. Plus Favorites, Search, Account, and a week planner.
- **`index.html`**: shell with a `#mainContent` mount point and a fixed bottom bar. There is deliberately **no header**: the bottom bar carries everything, including the theme toggle as its fifth item (a control, so it has no `id` and `_updateNav()` never marks it active). `.app-main` supplies the top padding the header used to.
- **`style.css`**: all styles. CSS custom properties handle light/dark theming via `[data-theme]` on `<html>`.
- **`data/*.js`**: content as top-level `const` arrays. Loaded via `<script>` tags in `index.html` so each global is available to `app.js`.
- **`glyphs.js`**: the CHCS glyph set. `GLYPHS` maps a name to inner SVG markup on a 24-unit grid, and `glyph(name, size, cls)` wraps one in an `<svg>`. Loaded before `app.js`. Every icon in the app, in every design, comes from here: category and mood glyphs (`food`, `movies-think`, …), navigation and utility glyphs. There is no inline `<svg>` left in `app.js` or `index.html`; `index.html` marks its slots with `data-glyph`.
- **`check-ui.js`**: loads the data files, `glyphs.js` and `app.js` into a sandbox without booting the app and checks the pure helpers the templates are built from (the glyph set, `MOOD_OPTIONS`, tiles, the deck title, the slab, Saved's facts and filter, `chooseRow`'s beat with fake timers, the result cover and the five result pages' structure). Run **`node check-ui.js`** before committing; output must be `All UI checks passed.`
- **`images/`**: content images referenced from the app (as opposed to `icons/`, which is app iconography and the OG image). Cache-busted with `?v=N` like everything else, and not in the service worker `SHELL`: any same-origin asset is cached on first fetch anyway.
- **`sw.js`** + **`manifest.json`**: PWA support. Service worker is network-first for HTML (so deploys are visible immediately) and cache-first for assets.

### Data

Content lives in four data files, each exporting a top-level `const`:

| File | Global | Schema |
|---|---|---|
| [data/meals.js](data/meals.js) | `MEALS` | `{ id, name, cuisine, effort, prepTime, dietary, description, ingredients }` |
| [data/movies.js](data/movies.js) | `MOVIES` | `{ id, title, year, genre, mood, runtime, pitch, streaming }` |
| [data/travel.js](data/travel.js) | `TRAVEL` | `{ id, name, country, continent, mood, type, budget, duration, best_season, pitch }` |
| [data/playlists.js](data/playlists.js) | `PLAYLISTS` | `{ id, name, curator, mood, vibe, tags, spotifyUrl, trackCount, featured }` |
| [data/books.js](data/books.js) | `BOOKS` | `{ id, title, author, year, mood, pages, pitch }` |
| [data/i18n.js](data/i18n.js) | `I18N_NL` | UI translations: English source string → Dutch |

IDs follow the pattern `<type>-NNN`, sequential, no gaps. The running app reads from these arrays directly, there are no separate JSON files anymore.

After any data edit, run **`node check-data.js`** to verify no duplicate IDs, no numbering gaps, no missing required fields, and no sparse-array holes (stray commas). Output must be `All data files clean.` before committing.

### Writing style

**No em-dashes anywhere**, in UI copy, comments or docs. Use a colon, a full stop or a comma instead. This is a standing preference of Steven's and the repo was swept clean of them once already; don't reintroduce them.

### Languages (i18n)

UI is bilingual (English/Dutch). English strings in `app.js`/`index.html` are the source of truth; `data/i18n.js` maps them verbatim to Dutch (`I18N_NL`). Every user-visible string in a render method must go through `t('…')` (exact-match lookup, falls back to English) or `tf('… {n} …', { n })` for interpolation. Language is `chcs_lang` in localStorage, auto-detected from `navigator.language` on first visit, switchable under Account. **Gotcha:** dictionary keys must match the source string byte-for-byte, including curly vs straight apostrophes. Never name a local variable or arrow parameter `t` in a scope that calls `t()` (the travel code uses `tr` for this reason). Content data (meal names, pitches) is not translated, UI only.

### State

All persistent state is `localStorage`:
- `chcs_theme`: `'light'` or `'dark'`
- `chcs_design`: `'elegant'` or `'quiet'` (see Theming; unknown values fall back to `'elegant'`)
- `chcs_stats`: `{ choices, weekPlans, streak, lastDate }`
- `chcs_checked`: JSON array of checked shopping list item strings
- `chcs_lang`: `'en'` or `'nl'` (see Languages)
- `chcs_plus`: `'1'` once CHCS Plus is unlocked
- Plus favorites and last-selected-mood per category

### Routing

Real paths, not hashes: [vercel.json](vercel.json) rewrites anything that is not a real file to `index.html`, and `_routeFromLocation()` reads `location.pathname` on boot and on `popstate`. Screens call `this._go(path, title)`, which pushes history and rewrites `document.title`, the canonical `<link>` and `og:url` so each deep link stops claiming to be the home page.

Routes: `/`, `/food`, `/movies`, `/music`, `/books`, `/travel`, `/other`, `/duo`, `/search`, `/saved`, `/account`, `/about`, `/plus`, plus item pages `/meal/<id>`, `/movie/<id>`, `/book/<id>`, `/trip/<id>`, `/playlist/<id>`. Unknown paths fall back to home via `_notFound()`.

Two deliberate omissions: **swipe decks do not get a path** (one history entry per swipe would ruin the back button, and "the card I am on" is not worth linking to), and **link previews stay generic** because scrapers do not run JS, so a shared `/meal/x` shows the site-wide OG card.

**Because the app can now be served from any path, every asset reference in [index.html](index.html) must stay absolute** (`/app.js`, not `app.js`), or a deep link will 404 on its own scripts.

### Daily pick (the home hero)

`_dailySlot()` maps the clock to a category: music 06–11, travel 11–16, food 16–20, movies 20–23, books otherwise, and `_dailyPick()` selects one item from that category by hashing `slot + local date`. Two properties are deliberate, not accidental: the pick is **stable for the whole day** (so the hero does not shuffle on every re-render) and **identical for every user** (so "today's pick" means the same thing to two people). It is derived, never stored. `_dailyPick()` also returns the item's `id`, which is how a result page knows it shows today's pick (`_isDailyPick`) and opens on the dagkaart cover.

This is the app's retention mechanic and it is intentionally **not** a streak: Steven dislikes streaks and home-screen stat tiles, so returning users are rewarded with something new rather than punished for missing a day. Don't add streak counters, badges or "don't break the chain" mechanics.

### CHCS Plus (payments)

Free users get `FREE_SWIPE_LIMIT` "nah, next" swipes per day; accepting a pick is always free. Plus removes the limit and is stored as `chcs_plus` in localStorage (and travels in sync codes).

Two ways in:

1. **Friend codes**: djb2 hashes in `PLUS_CODE_HASHES`; plaintext codes are deliberately not in the repo.
2. **Paying**: a Stripe Payment Link (`PLUS_BUY_URL`, empty until set) returns the buyer to `/?plus=<checkout session id>`. On boot `_redeemPlusSession()` asks [api/verify-plus.js](api/verify-plus.js) whether that session was actually paid; the function calls Stripe with `STRIPE_SECRET_KEY` (a Vercel env var) and answers `{ok:true|false}`. **Nothing is stored server-side, the paid session in Stripe is the only record.**

Because there is no storage, a session id cannot be marked as redeemed; `MAX_SESSION_AGE_DAYS` in the function is what stops a shared `?plus=…` URL from working forever. Buyers moving to another device use the sync code. Deliberate trade-off, do not add a database without discussing it, the zero-maintenance property is the point.

`/api/*` is excluded from the service worker cache in [sw.js](sw.js); a cached activation answer would be wrong for the next visitor.

### Theming

Two themes driven by `data-theme="light|dark"` on `<html>`. CSS variables are defined in `:root` (light) and `[data-theme="dark"]`. The header uses hardcoded `rgba()` values for backdrop-filter glass effect, if the light-mode background colour `--bg` ever changes from `#F3EDE5`, update `style.css` line ~185 manually.

Independently of theme, `data-design="elegant|quiet"` on `<html>` selects a **design layer**, both are override blocks at the bottom of [style.css](style.css), stacked on the base styles, and both work in either theme:

- **elegant** (default): refined and editorial, made "strakker" in December 2026 (spec: [docs/superpowers/specs/2026-12-01-strakker-elegant-design.md](docs/superpowers/specs/2026-12-01-strakker-elegant-design.md)). Its vocabulary:
  - **Porcelain tiles** (graphite in dark): a squircle lit from above, glyph in the category colour. `--c` comes from a `data-cat` attribute; `CHCSApp.tile(cat, glyph, size)` builds one, 40px in lists and 64px (`tile-lg`) in headers.
  - **Liquid glass** on exactly three things: the bottom bar, segmented controls (`.seg`) and the round back button. Blur, saturation, inset highlights and a masked rim; no real refraction, because Safari on iOS cannot filter a backdrop through SVG. Selection is a `.lens` that `_placeLens()` springs to the active item, and `_placeLenses()` re-seats every lens after each paint, on resize and once fonts load.
  - **The split dagkaart**: an espresso top with gold light (`.hero-top`) over a card-coloured body (`.hero-body`).
  - **Grouped lists**: Browse, the mood screens and Saved are inset cards of rows (tile, title over meta, chevron) with hairlines that start after the tile. On home the rows show **only the question** (36px tile, 52px rows; spec: [docs/superpowers/specs/2026-12-04-home-question-rows-design.md](docs/superpowers/specs/2026-12-04-home-question-rows-design.md)). The category name stays in the markup, visually hidden, for quiet and for screen readers. Duo's one-line question is `.duo-banner-q`, hidden in every design but elegant. A question that does not fit wraps rather than taking an ellipsis (English at 320px).
  - **The chosen beat**: rows on home and on the five mood screens open their screen through `chooseRow(el, go)`. In elegant it marks the row `is-chosen` (espresso inset 4px, the tile shrinks away, a gold check replaces the chevron; inverted to a light fill in dark) and calls `go` after `CHOSEN_BEAT_MS`. A second tap during the beat is ignored, and a row that left the screen (back pressed) never navigates. In quiet `chooseRow` calls `go` at once.
  - **Slabs**: swipe cards open with a tinted category slab, `CHCSApp.slab(cat, facts)`. Swipe screens get a deck bar titled "Category · Mood" (`CHCSApp.deckTitle`). Item pages carry the slab's markup too, but in elegant they hide it and open on the cover instead (below).
  - **The result sheet**: the five result pages (meal, movie, book, trip, other) open with `CHCSApp.cover(cat, daily)`: the slab tint with a 96px tile, or the dagkaart (espresso, gold glyph) when `_isDailyPick(cat, id)` says the page shows today's pick, so the dagkaart stays unique to it. Below the cover sits a `.result-sheet` with a grab handle (decorative, not draggable) that rises on open and scrolls over the sticky cover; the back button floats above both. Quiet hides the cover and the handle and sets the sheet to `display: contents`, so its result pages are unchanged.
  - **Kalender fact tiles** lead the rows on Saved: a small label over one number (`MIN`, `PAGES`, `DAYS`) from `CHCSApp.factFor()`. Saved also gets a category filter (`setSavedFilter`), which is screen state only: not in the URL, not stored.
- **quiet**: monochrome iOS, built from the "turn 3" Claude Design concepts. **It does not share elegant's palette**: it redefines the colour variables to pure greyscale in both themes and collapses `--teal` and `--gold` to a single ink (black in light, white in dark), so the only emphatic thing on a screen is the act of choosing. Also **no emoji**.

  Quiet's vocabulary, and the reasons it deviates from the base styles:
  - **System sans** (`-apple-system` / `system-ui`) replaces DM Sans for everything structural. This is what makes the layer read as native rather than as a web page.
  - **Source Serif 4 italic** replaces Fraunces as `--font-display`, and only ever sets the single largest line on a screen (greeting, hero title, result title, swipe-card title). Fraunces is deliberately wonky and reads as a display face; the concepts want a quiet book italic. Small headings that use `--font-display` in the base styles (`.category-card h4`, `.mood-pill-label`, `.duo-banner-text h4`, `.stat-number`) are pushed back to the sans.
  - **Browse becomes a grouped list**, not a 2-column grid: `.category-grid` goes to one column and `.category-card` becomes a `grid-template-areas` row (circular outlined glyph badge, title over detail, chevron). The chevron is a `::after` on the card, which works because a grid pseudo-element is a grid item, so no markup changed.
  - **One shadow** (`0 1px 2px rgba(0,0,0,0.05)`) in light, none in dark, where the hairline border carries the edge. Quiet used to have no shadow at all; the concepts do use this hairline lift on white cards.
  - **Ink fill marks the chosen thing**: hero slab, `.btn-primary`, `.action-accept`, `.mood-pill.active`, `.filter-chip.active`.
  - The bottom bar drops its bordered circles for plain glyphs, and `body::before`'s tinted radial washes are switched off (they are the last hue in the app).

  Quiet's icons come from the same glyph set, in ink, wherever quiet already showed an icon. The rest of elegant's new pieces (glass and lens, mood and header tiles, slabs) are hidden or neutralised in quiet's block. What quiet does show: the Kalender tiles and the filter on Saved, in its own greys, and the deck bar title.

  Two base rules need a manual flip whenever they are touched: `.hero-btn` and `.hero-label` read `--gold` directly, which is ink in quiet and would go black-on-black on the ink slab, so quiet overrides both. Same for `.action-accept`'s hardcoded white label, which has to follow `--teal` when it inverts to white in dark.

Emoji removal is not CSS, and it runs in **every design**: emoji sit in the templates and in some playlist titles. Every view paints through `this._screen.innerHTML` (or `_paintInto(el, html)` for the search results, the share card and the Saved list) rather than touching `#mainContent` directly, and that choke point calls `CHCSApp.stripEmoji()` and then `_placeLenses()`. It walks text nodes, so attributes, URLs and ids are never touched. Monochrome marks that read as typography are kept via `EMOJI_KEEP` (♥ ♡; ✓ ✗ → ✦ are not pictographic and never match). Wrapper elements that only held an emoji are hidden in the CSS layers so they don't leave gaps; where an emoji carried meaning, elegant shows a glyph tile instead. **When adding a view, assign to `this._screen.innerHTML`, not to `#mainContent` directly**, or it will keep its emoji and its lenses will sit in the wrong place.

The valid values live in the `DESIGNS` array in [app.js](app.js); `CHCSApp.resolveDesign()` maps anything else back to `'elegant'`, which is how the retired `'classic'` option is migrated. Adding a design means adding it to `DESIGNS`, adding a `[data-design="…"]` block, and adding a button in `renderAccount()`.

## Design language

Visual decisions follow the **steven-design** skill (`~/.claude/skills/steven-design/`). Key constraints:
- Fonts: Fraunces (display/serif) + DM Sans (body), loaded from Google Fonts. Source Serif 4 is loaded from the same stylesheet but is used **only** by the quiet design layer, so it costs nothing while elegant is active (the browser fetches font files only for families a page actually renders).
- Note: `--font-display` in `:root` names `'Cormorant Garamond'`, which the app never loads, so the elegant layer's display type currently resolves to the Georgia fallback rather than to Fraunces. Pre-existing, left alone here because fixing it would change elegant's look.
- Colours: warm cream bg, teal primary, gold accent, all via CSS custom properties
- Radius: `--radius-xl: 20px` (cards), `--radius-pill: 50px` (buttons)
- Shadows: warm-tinted, never harsh

## Adding content

**New meal**: add to the `MEALS` array in [data/meals.js](data/meals.js):
```js
{ id: "meal-NNN", name: "…", cuisine: "…", effort: "easy|medium|involved",
  prepTime: 30, dietary: "vegetarian|fish|meat|vegan",
  description: "…", ingredients: ["…"] }
```

**New movie**: add to `MOVIES` in [data/movies.js](data/movies.js):
```js
{ id: "movie-NNN", title: "…", year: 2024, genre: "…",
  mood: "light|intense|thought-provoking|funny",
  runtime: 110, pitch: "…", streaming: ["Netflix"] }
```

**New travel destination**: add to `TRAVEL` in [data/travel.js](data/travel.js):
```js
{ id: "travel-NNN", name: "…", country: "…", continent: "Europe|Asia|…",
  mood: "culture|adventure|unwind|romance|cozy", type: "city trip|beach & coast|nature|road trip",
  budget: "budget|moderate|expensive", duration: "…", best_season: "spring|summer|autumn|winter",
  pitch: "…" }
```

**New playlist**: add to `PLAYLISTS` in [data/playlists.js](data/playlists.js):
```js
{ id: "playlist-NNN", name: "…", curator: "…", mood: "chill|energy|focus|melancholy|light",
  vibe: "…", tags: ["…"], spotifyUrl: "https://open.spotify.com/playlist/…",
  trackCount: 100, featured: false }
```

After any addition: bump the `?v=N` for that data file in [index.html](index.html), run `node check-data.js`, and confirm `All data files clean.`

## Routines

The monthly content-batch routine prompt lives in [routines/monthly-content-batch.md](routines/monthly-content-batch.md). Activated via the `schedule` skill / `/schedule` command.

## Key rendering methods

| Method | What it renders |
|---|---|
| `renderHome()` | Daily-pick hero, category grid, duo banner |
| `renderFoodMoodScreen()` / `renderMovieMoodScreen()` / `renderMusicMoodScreen()` / `renderTravelMoodScreen()` | Mood selection per category, built from `MOOD_OPTIONS` (key, label, description and glyph `<category>-<key>` per mood, in screen order; also feeds the deck title) |
| `renderMealCard()` / `renderMovieCard()` / `renderPlaylistCard()` / `renderTravelCard()` | Individual swipe cards / result cards |
| `renderFavorites()` | Saved items across categories |
| `renderSearch()` | Cross-category search |
| `renderWeekPlan()` | 5-day meal plan builder |
| `renderAccount()` | Stats and settings |
| `renderOnboarding(step)` | First-run slides. Slide 0 is the figure slide (see below); the rest carry an emoji |
| `renderAbout()` | Why the app exists, who made it, the privacy statement, contact, reached from Account |

### The citation

Onboarding opens on a screenshot of a post about food decision fatigue
([images/decision-fatigue-post.jpg](images/decision-fatigue-post.jpg)) and links out to
`PAPER_URL`: Wansink & Sobal, "Mindless Eating: The 200 Daily Food Decisions We Overlook",
*Environment and Behavior* 39(1), 2007. `renderAbout()` tells the same story at length.

The paper's headline number (people estimate 14 food decisions a day, count 226) is **contested**:
the Max Planck Institute for Human Development published a critique arguing the gap is the
subadditivity effect, not a finding about eating. The About copy states the number and the
dispute together on purpose. If you edit that section, do not quietly promote 226 to a fact.

An onboarding slide carries either `emoji` or `figure`, never both, and `figure` slides get
`has-figure` on `.ob-body`. That slide is sized to clear the fixed bottom nav on a small phone
without scrolling, so check the Next button still fits if you add to it.

The share image feature uses `html2canvas` (loaded from CDN in `index.html`) to screenshot a hidden `.share-card` div, then `navigator.share()` with fallback to direct download.
