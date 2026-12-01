# Strakker Elegant Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the elegant design layer of CHCS with one Apple-style glyph set, porcelain tiles, liquid-glass chrome, a split dagkaart, Kalender fact tiles and a filter on Saved, while quiet keeps its look.

**Architecture:** Glyphs live in a new `glyphs.js` (a `GLYPHS` map of inline SVG bodies plus a `glyph()` helper) loaded before `app.js`. Small pure helpers on `CHCSApp` (static methods) build tiles, fact tiles, deck titles and filter segments, and are tested in Node through a new zero-dependency `check-ui.js`. Everything visual is CSS in the elegant block of `style.css`, with quiet overrides wherever shared markup changes.

**Tech Stack:** Vanilla JS, one CSS file, no build step, no dependencies. Node (built-in `vm` and `assert` only) for logic checks; the built-in browser preview (`chcs` in `.claude/launch.json`, python on port 8123) for visual checks.

**Spec:** `docs/superpowers/specs/2026-12-01-strakker-elegant-design.md` (approved). Read it first; its appendix holds the reference CSS values this plan points to.

## Global Constraints

- Zero dependencies, no build step. Node checks use only `fs`, `vm`, `assert`.
- No em-dashes anywhere (code, comments, CSS, docs, commit messages). Ranges use the en-dash already in the data (`3–5`).
- Every view paints through `this._screen.innerHTML` or `this._paintInto(el, html)`.
- Every new user-visible string goes through `t()` / `tf()`, with its Dutch in `data/i18n.js`, keyed byte for byte.
- Never name a local variable or arrow parameter `t`.
- Asset references in `index.html` stay absolute (`/glyphs.js`, not `glyphs.js`).
- `sw.js` is not touched (`glyphs.js` is cached on first fetch like the data files).
- No copy changes to existing strings. No content or data changes.
- Quiet must look as it does today, except: the new glyphs wherever quiet already shows an icon, the Kalender tiles and filter on Saved (in its greys), and the "Category · Mood" deck title.
- Glass only on: the bottom bar, segmented controls, round back button. Cards and the two decision buttons stay solid.
- The dev server's service worker serves stale assets cache-first. Before every browser check, once per session, run in the page: `(await navigator.serviceWorker.getRegistrations()).forEach(r => r.unregister()); (await caches.keys()).forEach(k => caches.delete(k));` then reload `http://localhost:8123/`. Always start from `/`: the python server has no rewrite, so reloading a deep path 404s.
- Browser checks run at 375×812 (`resize_window` custom size) unless a step says otherwise. Switch design and theme with `app.setDesign('quiet')`, `app.setDesign('elegant')`, `app.setThemeChoice('dark')`, `app.setThemeChoice('light')`.
- Commits go on branch `design/strakker-elegant`. End each commit message with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- `node check-data.js` prints `All data files clean.` and `node check-ui.js` prints `All UI checks passed.` before every commit.

## Review Focus

1. **A travel duration in a format the parser does not know** (a future content batch adds `"2 weeks"`): the Saved row shows the travel glyph tile, never an empty tile, `NaN` or `undefined`. Pinned in Task 11.
2. **A 320px-wide phone with Dutch labels and long titles:** the deck title truncates with an ellipsis, the five-segment Saved filter fits, no screen scrolls sideways. Pinned in Tasks 9 and 11.
3. **A browser without `backdrop-filter`, or with reduced motion on:** glass falls back to a near-opaque fill, and the lens moves without overshoot or squish. Pinned in Task 6.
4. **The selected Saved filter loses its last item** (unsaved on the item page, then back): the filter falls back to All instead of showing an empty list or a missing segment. Pinned in Task 11.
5. **Quiet in dark mode** after markup changes: the hero, swipe card, item page and Saved look as before. Pinned in Tasks 7, 9, 10 and 11 by before/after screenshots in all four design × theme combinations.

---

### Task 1: Logic check harness and glyph module

**Files:**
- Create: `check-ui.js`
- Create: `glyphs.js`
- Modify: `index.html` (add the script tag before `/app.js`)

**Interfaces:**
- Produces: `glyph(name: string, size?: number, cls?: string): string` (global function in `glyphs.js`). Returns `''` for an unknown name. Otherwise `<svg class="glyph[ cls]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"[ width="size" height="size"]>…</svg>`.
- Produces: `GLYPHS: Record<string, string>` (global const): each value is the inner SVG markup only. Outline glyphs carry `fill="none" stroke="currentColor"` on their own elements.
- Produces: `check-ui.js`, which loads `data/meals.js`, `data/movies.js`, `data/travel.js`, `data/playlists.js`, `data/books.js`, `data/i18n.js`, `glyphs.js` and `app.js` into one `vm` context. The `const app = new CHCSApp();` line is stripped from `app.js` before running. It exposes `get(expr)` (`vm.runInContext(expr, ctx)`) and `check(name, fn)`. It exits 1 with the failing names, or prints `All UI checks passed.`
- Stubs in the context: `localStorage` (getItem returns `null`, setItem/removeItem no-op), `navigator` (`{ language: 'en' }`), `console`. Add another stub only if `app.js`'s top level reads it.

- [ ] **Step 1: Write `check-ui.js` with the first checks**

```js
check('glyph: unknown name gives empty string', () => assert.strictEqual(get(`glyph('nope')`), ''));
check('glyph: wraps a known body', () => {
  get(`GLYPHS.__probe = '<path d="M0 0h24"/>'`);
  const s = get(`glyph('__probe', 16, 'x')`);
  assert.ok(s.startsWith('<svg class="glyph x"'));
  assert.ok(s.includes('viewBox="0 0 24 24"') && s.includes('aria-hidden="true"'));
  assert.ok(s.includes('width="16" height="16"') && s.includes('<path d="M0 0h24"/>'));
  assert.ok(!get(`glyph('__probe')`).includes('width='));
});
```

- [ ] **Step 2: Run it and see it fail**

Run: `node check-ui.js`
Expected: failure (`glyphs.js` missing, or `glyph is not defined`).

- [ ] **Step 3: Create `glyphs.js` with an empty `GLYPHS` and `glyph()`, and add `<script src="/glyphs.js?v=1"></script>` directly before the `/app.js` script tag in `index.html`**

- [ ] **Step 4: Run the checks**

Run: `node check-ui.js && node check-data.js`
Expected: `All UI checks passed.` and `All data files clean.`

- [ ] **Step 5: Commit** (`Add glyph module and UI logic checks`)

---

### Task 2: Draw the glyph set and get Steven's go-ahead

**Files:**
- Modify: `glyphs.js`
- Create: `docs/glyph-review.html`
- Modify: `check-ui.js`

**Interfaces:**
- Produces these exact `GLYPHS` keys:
  - categories: `food`, `movies`, `music`, `books`, `travel`, `other` (keys equal the `CATEGORIES` ids; `other` is the dice and also serves "Surprise me");
  - moods: `food-lazy`, `food-normal`, `food-adventurous`, `food-light`, `food-meaty`, `movies-chill`, `movies-intense`, `movies-think`, `movies-laugh`, `movies-short`, `music-chill`, `music-energy`, `music-focus`, `music-melancholy`, `books-gripping`, `books-funny`, `books-fantasy`, `books-moving`, `books-non-fiction`, `travel-culture`, `travel-adventure`, `travel-unwind`, `travel-romance`, `travel-cozy`;
  - states: `calendar`, `people`;
  - navigation: `home`, `search`, `heart`, `heart-fill`, `person`, `sun`, `moon`, `chevron-left`, `chevron-right`;
  - utility: `close`, `check`, `copy`, `share`, `refresh`, `edit`, `phone`, `info`, `code`, `mail`, `external`, `plus`, `arrow-right`, `clock`.

- [ ] **Step 1: Add the failing check**

```js
const REQUIRED_GLYPHS = [ /* every key listed above */ ];
check('glyphs: full set present and non-empty', () => {
  const missing = REQUIRED_GLYPHS.filter(k => !get(`(GLYPHS[${JSON.stringify(k)}] || '').trim()`));
  assert.deepStrictEqual(missing, []);
});
```

- [ ] **Step 2: Run it and see it fail**

Run: `node check-ui.js`
Expected: FAIL listing every key as missing.

- [ ] **Step 3: Draw every glyph in `glyphs.js`**

Follow the spec's Glyph set language:
- 24-unit grid with a 2-unit safe margin, rounded joins.
- Category and mood glyphs are filled shapes with consistent optical weight (compare them side by side at 23px).
- Utility and navigation glyphs may be outlines at about 1.8 stroke if a filled shape is too heavy at 16–18px.
- `heart` is the outline and `heart-fill` the filled version.
- `movies-chill` and `music-chill` may share a path.
- The v2 mockup's `g-food`, `g-film`, `g-music`, `g-book`, `g-plane`, `g-dice` and `n-*` symbols are the starting style, if still in the scratchpad.

- [ ] **Step 4: Build `docs/glyph-review.html`**

A standalone page that loads `/glyphs.js` and shows every glyph, grouped as in the Interfaces list, with its key under it, in four forms:
- a 40px porcelain tile;
- a 64px porcelain tile;
- a 40px graphite tile on the dark background;
- bare at 22px in ink.

Tile CSS is the spec appendix `.pt` / `.dark .pt`. Category and mood glyphs use their category colour from the spec's Materials section.

- [ ] **Step 5: Run the checks**

Run: `node check-ui.js`
Expected: `All UI checks passed.`

- [ ] **Step 6: Show Steven and stop**

Open `http://localhost:8123/docs/glyph-review.html` in the preview, screenshot each group, and ask Steven for a go-ahead. Change glyphs on his feedback and show the page again. **Do not start Task 3 before he approves the set.**

- [ ] **Step 7: Commit** (`Draw the CHCS glyph set`)

---

### Task 3: Replace every Feather icon with the glyph set

**Files:**
- Modify: `app.js` (every inline `<svg>`; `CATEGORIES[*].icon`; constructor)
- Modify: `index.html` (bottom bar)
- Modify: `check-ui.js`

**Interfaces:**
- Consumes: `glyph()`, `GLYPHS` (Tasks 1–2).
- Produces: `CHCSApp#_hydrateGlyphs(root: ParentNode = document): void`. Fills every `[data-glyph]` element with `glyph(el.dataset.glyph, Number(el.dataset.size) || 0)`, and is called once in the constructor before the first render.
- Produces: bottom-bar markup. Each `.nav-item` holds `<span class="nav-glyph" data-glyph="…" data-size="22"></span><span class="nav-label">…</span>`. The theme toggle holds `<span class="sun-icon" data-glyph="sun" data-size="22"></span><span class="moon-icon" data-glyph="moon" data-size="22"></span>`. The existing `.sun-icon` / `.moon-icon` CSS keeps working on the spans.

- [ ] **Step 1: Add the failing checks**

```js
const appSrc = fs.readFileSync('app.js', 'utf8'), htmlSrc = fs.readFileSync('index.html', 'utf8');
check('icons: no inline <svg> left in app.js or index.html', () => {
  assert.strictEqual((appSrc.match(/<svg/g) || []).length, 0);
  assert.strictEqual((htmlSrc.match(/<svg/g) || []).length, 0);
});
check('icons: every referenced glyph exists', () => {
  const names = [...appSrc.matchAll(/glyph\('([^']+)'/g), ...htmlSrc.matchAll(/data-glyph="([^"]+)"/g)].map(m => m[1]);
  assert.deepStrictEqual(names.filter(n => !get(`!!GLYPHS[${JSON.stringify(n)}]`)), []);
});
```

- [ ] **Step 2: Run it and see it fail**

Run: `node check-ui.js`
Expected: FAIL (51 `<svg` in app.js, 6 in index.html).

- [ ] **Step 3: Swap each inline `<svg>` for `glyph(name, size)`**

- Keep each icon's current width/height as `size`, so layout does not move. An icon with no size attribute gets none.
- Set `CATEGORIES[x].icon` to `glyph(x, 22)`.
- Rebuild the bottom bar as described in Interfaces and call `_hydrateGlyphs()` in the constructor.

Mapping: cross→`close`, tick→`check`, back arrow→`chevron-left`, `.mode-arrow`→`chevron-right`, duo→`people`, Goodreads search→`search`, pick again→`refresh`, the decision-button book→`books`, heart→`heart` / `heart-fill` (filled when active, as today), route arrow→`arrow-right`, prep-time clock→`clock`, checklist tick→`check`.

- [ ] **Step 4: Run the checks**

Run: `node check-ui.js`
Expected: `All UI checks passed.`

- [ ] **Step 5: Browser check in both designs, light and dark**

Visit home, a mood screen, a meal swipe card, a meal item page, Saved and Account.
- On each, `[...document.querySelectorAll('svg.glyph')].filter(s => !s.innerHTML.trim()).length` returns `0`.
- Screenshot each. Icons sit where the old ones sat, at the same size.
- In quiet, the only visible change is the icon shapes.

- [ ] **Step 6: Commit** (`Replace Feather icons with the CHCS glyph set`)

---

### Task 4: Materials: porcelain and graphite tiles, Kalender tile, type

**Files:**
- Modify: `style.css` (base tokens near the category icon colours; elegant block; quiet block)
- Modify: `app.js` (static helper; top-level const)
- Modify: `index.html` (Google Fonts URL)
- Modify: `check-ui.js`

**Interfaces:**
- Produces: `FAV_CATEGORY = { food: 'food', movie: 'movies', book: 'books', travel: 'travel' }` (top-level const in `app.js`).
- Produces: `CHCSApp.tile(cat: string, glyphName: string, size?: 'lg'): string` returns `<span class="tile[ tile-lg]" data-cat="${cat}">${glyph(glyphName)}</span>`.
- Produces CSS:
  - `[data-cat="food|movies|music|books|travel|other"]` sets `--c` to the spec's category colours (light, and dark under `[data-theme="dark"]`). Quiet sets `--c` to its ink.
  - `.tile`: 40px porcelain, glyph 23px. `.tile-lg`: 64px, glyph 37px. Graphite in dark. Values from the spec appendix `.pt`.
  - `.fact-tile`: the spec appendix `.t-cal` with porcelain / graphite, plus `.fact-tile b.long`.
  - In quiet, `.tile` and `.fact-tile` are flat: card background, hairline border, no gradient, no shadow.

- [ ] **Step 1: Add the failing check**

```js
check('tile: markup', () => {
  assert.ok(get(`CHCSApp.tile('movies', 'movies-think')`).startsWith('<span class="tile" data-cat="movies"><svg'));
  assert.ok(get(`CHCSApp.tile('food', 'food', 'lg')`).startsWith('<span class="tile tile-lg" data-cat="food">'));
});
```

- [ ] **Step 2: Run it and see it fail**

Run: `node check-ui.js`
Expected: FAIL (`CHCSApp.tile is not a function`).

- [ ] **Step 3: Implement `CHCSApp.tile` and `FAV_CATEGORY`; write the CSS listed in Interfaces; change the DM Sans part of the fonts URL to `family=DM+Sans:opsz,wght@9..40,300..700`**

- [ ] **Step 4: Run the checks, then check in the browser**

Run: `node check-ui.js`, expecting `All UI checks passed.`

Then, in elegant and light:
- Run `document.body.insertAdjacentHTML('beforeend', '<div id="probe">' + CHCSApp.tile('food','food','lg') + '<span class="fact-tile" data-cat="books"><i>PAGES</i><b>422</b></span></div>')`.
- `getComputedStyle(document.querySelector('#probe .tile')).backgroundImage` contains `linear-gradient`.
- After `app.setThemeChoice('dark')`, the same value contains `rgb(58, 53, 48)`.
- `getComputedStyle(document.querySelector('#probe .fact-tile b')).fontWeight` is `350`.
- Screenshot the probe in both themes, then remove it.

- [ ] **Step 5: Commit** (`Add porcelain tiles and the Kalender fact tile`)

---

### Task 5: Emoji out of elegant, glyph tiles into the emoji slots

**Files:**
- Modify: `app.js` (`_paintInto`, the toast at the `el.textContent = this.design === 'quiet'` line, mood lists, every emoji wrapper)
- Modify: `style.css` (elegant: hide `.ob-emoji`)
- Modify: `check-ui.js`

**Interfaces:**
- Consumes: `CHCSApp.tile` (Task 4).
- Produces: `MOOD_OPTIONS` (top-level const in `app.js`). It holds `{ food: [...], movies: [...], music: [...], books: [...], travel: [...] }`, each entry `{ key, glyph, label, desc }`, with `glyph === \`${cat}-${key}\``. Keys, labels and descs are exactly today's, in today's order. The five mood render methods read from it. (`MOODS` is already taken by the movie mood set, so do not reuse that name.)
- Emoji stripping runs in every design (drop the `design === 'quiet'` conditions in `_paintInto` and the toast).
- Slot contents:
  - `.mood-header-icon`: `CHCSApp.tile(cat, cat, 'lg')`. Other screen: `other`. Duo screen: `people`.
  - `.mood-pill-emoji`: `CHCSApp.tile(cat, option.glyph)`. Surprise: `CHCSApp.tile(cat, 'other')`.
  - `.accepted-icon`: `CHCSApp.tile('food', 'calendar', 'lg')`.
  - `.history-icon`: `CHCSApp.tile(FAV_CATEGORY[type], FAV_CATEGORY[type])` for food, movie, book and travel. Then `playlist` gets `tile('music', 'music')`, `other` gets `tile('other', 'other')`, `week` gets `tile('food', 'calendar')` and `duo` gets `tile('other', 'people')`.
  - `.swipe-card-emoji`, `.result-emoji` and `.share-card-emoji` stay for Tasks 9–10. They are emptied by stripping in the meantime, so hide them in elegant until then.

- [ ] **Step 1: Add the failing checks**

```js
const EXPECTED_MOODS = {
  food: ['lazy','normal','adventurous','light','meaty'],
  movies: ['chill','intense','think','laugh','short'],
  music: ['chill','energy','focus','melancholy'],
  books: ['gripping','funny','fantasy','moving','non-fiction'],
  travel: ['culture','adventure','unwind','romance','cozy'],
};
check('moods: keys and glyphs', () => {
  for (const [cat, keys] of Object.entries(EXPECTED_MOODS)) {
    const opts = get(`MOOD_OPTIONS[${JSON.stringify(cat)}]`);
    assert.deepStrictEqual(opts.map(o => o.key), keys);
    for (const o of opts) { assert.strictEqual(o.glyph, `${cat}-${o.key}`); assert.ok(get(`!!GLYPHS[${JSON.stringify(o.glyph)}]`)); }
  }
});
```

- [ ] **Step 2: Run it and see it fail**

Run: `node check-ui.js`
Expected: FAIL (`MOOD_OPTIONS is not defined`).

- [ ] **Step 3: Implement as listed in Interfaces**

- [ ] **Step 4: Run the checks**

Run: `node check-ui.js`
Expected: `All UI checks passed.`

- [ ] **Step 5: Browser sweep for emoji in elegant**

Visit, in elegant:
- onboarding (`localStorage.removeItem('chcs_onboarded')`, reload);
- home and all five mood screens;
- one swipe card per category, and one item page per category;
- Saved, Account, Other, Duo.

On each screen, `(document.body.innerText.match(EMOJI_RE) || []).filter(m => !EMOJI_KEEP.has(m))` returns `[]`. Mood screens show glyph tiles.

Then repeat home and one mood screen in quiet: they match the before screenshots.

- [ ] **Step 6: Commit** (`Drop emoji from elegant and put glyph tiles in their place`)

---

### Task 6: Liquid glass, the lens and the round back button

**Files:**
- Modify: `style.css` (elegant: glass, lens, floating bar, round back button, segmented control; quiet: hide `.lens`, keep its bar, back button and `.seg` as today)
- Modify: `index.html` (a `<span class="lens" aria-hidden="true"></span>` as the first child of `.app-nav`)
- Modify: `app.js` (`_backBtn`, `_updateNav`, `_paintInto`, the `.seg` blocks in `renderAccount`, constructor)

**Interfaces:**
- Produces: `CHCSApp#_placeLens(group: Element, target: Element | null, animate: boolean): void`.
  - Sets the group's `.lens` `left` / `width` from `target.offsetLeft` / `offsetWidth`.
  - With `animate`, adds `squish` for 220ms.
  - With `target === null`, adds `lens-off` (opacity 0).
  - Does nothing if the group has no `.lens`.
- Produces: `CHCSApp#_placeLenses(root: ParentNode = document): void`. For every `.lens` in `root`, places it under its parent's `.active` child without animation. Called at the end of `_paintInto`, on window `resize`, and after `setLang`.
- Produces: `_updateNav(view)` calls `_placeLens(nav, activeEl, lensAlreadyPlaced)`. The theme toggle never becomes the target.
- Produces: `_backBtn(action)` returns `<button class="back-btn" onclick="${action}" aria-label="${t('Back')}">${glyph('chevron-left', 16)}<span class="back-btn-label">${t('Back')}</span></button>`.
- Produces: each Account `.seg` gets a lens span as its first child. The click handlers that switch `.active` call `_placeLens(seg, btn, true)`.
- CSS (values from the spec appendix):
  - `.app-nav`, `.seg` and `.back-btn` take the `.glass` treatment. The lens uses `.lens`, `.lens.squish` and the dark variants.
  - The bar floats as a centred pill at `bottom: calc(14px + env(safe-area-inset-bottom, 0px))`.
  - `.nav-label` and `.back-btn-label` are visually hidden (clip pattern, not `display: none`).
  - The back button is a 42px circle.
  - `@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))` gives `.app-nav, .seg, .back-btn` a fill of `rgba(255,252,247,.94)`, or `rgba(30,27,24,.94)` in dark.
  - `@media (prefers-reduced-motion: reduce)` makes the lens transition `left .2s ease, width .2s ease` with no squish.
  - `.app-main` bottom padding clears the floating bar.

- [ ] **Step 1: Write the browser check and see it fail**

Run in elegant on home:

```js
const nav = document.querySelector('.app-nav'), lens = nav.querySelector('.lens'), on = document.getElementById('nav-home');
[getComputedStyle(nav).backdropFilter.includes('blur(14px)'), Math.abs(lens.offsetLeft - on.offsetLeft) <= 1,
 ...['prefers-reduced-motion', 'backdrop-filter'].map(c => [...document.styleSheets].flatMap(s => [...s.cssRules]).some(r => r.conditionText && r.conditionText.includes(c)))]
```

Expected now: not `[true, true, true, true]`.

- [ ] **Step 2: Implement as listed in Interfaces**

- [ ] **Step 3: Run the browser check again**

Expected: `[true, true, true, true]`.

Then check:
- Click Search: the lens slides under Search with overshoot.
- Click the theme toggle: the lens stays put.
- On Account, switch Light/Dark and English/Nederlands: each lens follows, and still sits correctly after the language re-render.
- On a long screen (Account), the last row is fully visible above the bar.

- [ ] **Step 4: Check quiet, and both themes in elegant**

- Quiet, light and dark: home, Account and a mood screen match the before screenshots, apart from glyph shapes. No lens is visible.
- Elegant: screenshot the bar, a back button and Account's switches in both themes.

- [ ] **Step 5: Run the checks and commit**

Run: `node check-ui.js`, expecting `All UI checks passed.`

Commit: `Add liquid glass chrome with a sliding lens`

---

### Task 7: Home: split dagkaart and browse list

**Files:**
- Modify: `app.js` (`renderHome` hero markup)
- Modify: `style.css` (elegant: hero, category list; quiet: keep its hero)

**Interfaces:**
- Produces this hero markup:

```html
<div class="hero-card">
  <div class="hero-top">label, title</div>
  <div class="hero-body">
    desc
    <div class="hero-row">note, button</div>
  </div>
</div>
```

  The existing classes stay on the label, title, desc, note and button.
- Quiet keeps today's look: `.hero-top, .hero-body, .hero-row { display: contents; }`, plus `order` on the note and button to restore today's order (button before note).
- Elegant CSS:
  - `.hero-top` is the spec's dagkaart top panel (about 180px, appendix `.hero .night`, dark variant included).
  - `.hero-body` is on the card colour. `.hero-btn` is the solid gold pill (appendix `.btn-gold`).
  - `.category-grid` becomes one inset grouped list (appendix `.list` / `.li`). `.category-icon` becomes a porcelain tile coloured by the card's category (`--c` from the existing `cat-*` class). The chevron is a `::after` on the row. The name sits over the question.
  - `.duo-banner` becomes a one-row group in the same style: its icon in a porcelain tile (`--c` of `other`), title over text, chevron.

- [ ] **Step 1: Take before screenshots of the quiet home, light and dark**

- [ ] **Step 2: Implement the markup and CSS**

- [ ] **Step 3: Check in the browser**

- Elegant: `getComputedStyle(document.querySelector('.hero-top')).backgroundImage` contains `radial-gradient`.
- Elegant: `getComputedStyle(document.querySelector('.category-grid')).gridTemplateColumns` is a single track.
- Screenshot elegant light and dark.
- Quiet light and dark match the step 1 screenshots.

- [ ] **Step 4: Run the checks and commit**

Run: `node check-ui.js`

Commit: `Split the dagkaart and turn Browse into a grouped list`

---

### Task 8: Mood screens as grouped lists

**Files:**
- Modify: `style.css` (elegant only)

**Interfaces:**
- Consumes: the mood tiles from Task 5.
- Elegant CSS:
  - `.mood-grid` becomes one inset grouped list. `.mood-pill` becomes a row: tile, label over desc, chevron `::after`.
  - `.mood-surprise` is its own one-row group below.
  - `.mood-pill.active .mood-pill-label` takes `color: var(--c)` and weight 600, with `--c` from the screen's category.
  - `.mood-header-icon` centres the large tile above the title.

- [ ] **Step 1: Take before screenshots of the quiet food and books mood screens**

- [ ] **Step 2: Implement the CSS**

- [ ] **Step 3: Check in the browser**

- Elegant: all five mood screens and the Other and Duo headers, light and dark.
- `getComputedStyle(document.querySelector('.mood-grid')).gridTemplateColumns` is a single track.
- The last-picked mood's label is in the category colour.
- Quiet matches step 1.

- [ ] **Step 4: Commit** (`Turn mood screens into grouped lists`)

---

### Task 9: Swipe cards: slab, deck bar and plan link

**Files:**
- Modify: `app.js` (`_swipeMealInner`, `_swipeMovieInner`, `_swipePlaylistInner`, `_swipeTravelInner`, `_swipeBookInner`, the five swipe screens, `renderMealCard`'s plan button)
- Modify: `style.css` (elegant: slab, deck bar, card type, plan link; quiet: hide `.card-slab`, `.plan-week-chev`)
- Modify: `check-ui.js`

**Interfaces:**
- Consumes: `CHCSApp.tile`, `MOOD_OPTIONS`, `_backBtn`.
- Produces: `CHCSApp.slab(cat: string, facts: string[]): string` returns `<div class="card-slab" data-cat="${cat}">${CHCSApp.tile(cat, cat)}<span class="slab-facts">${facts.join('<br>')}</span></div>`.
- Produces: `CHCSApp.deckTitle(cat: string, moodKey: string | null): string` returns `t(CATEGORIES[cat].name)`, followed by ` <span class="deck-mood">· ${t(label)}</span>` when `moodKey` names an option in `MOOD_OPTIONS[cat]`.
- Produces: `CHCSApp#_deckBar(backAction: string, cat: string, moodKey: string | null): string` returns `<div class="deck-bar">${this._backBtn(backAction)}<span class="deck-title">${CHCSApp.deckTitle(cat, moodKey)}</span></div>`. It replaces the `_backBtn(...)` call at the top of each swipe screen.
- The slab replaces the `.swipe-card-emoji` div. `facts` are the parts of that card's existing `.swipe-card-meta` text split on `' · '`.
  - Elegant hides `.swipe-card-meta`. Quiet hides `.card-slab` and keeps the meta line.
- The plan button keeps class `plan-week-btn`, loses its `📅`, and gains `<span class="plan-week-chev">${glyph('chevron-right', 13)}</span>`. Elegant styles it as the spec's text link (appendix `.link`).
- Slab tint:
  - Light: food is exactly `linear-gradient(180deg, #F2DFB5 0%, #E4C27F 100%)` under the appendix's white radial. Other categories use `color-mix(in srgb, var(--c) 30%, #FFFFFF)` to `color-mix(in srgb, var(--c) 55%, #FFFFFF)`, tuned by eye against food.
  - Dark: `color-mix(in srgb, var(--c) 30%, var(--bg-card))` to `color-mix(in srgb, var(--c) 16%, var(--bg-card))`.
- `.deck-title` is centred, 14px, weight 600; `.deck-mood` is in the tertiary text colour. It truncates with an ellipsis.
- Card body in elegant (appendix `.card`):
  - the Fraunces title at 25px / 500;
  - chips on the track colour;
  - `.action-reject` solid on the track colour, `.action-accept` solid teal with a white label. No glass on either.

- [ ] **Step 1: Add the failing checks**

```js
check('deck title', () => {
  assert.strictEqual(get(`CHCSApp.deckTitle('food', 'lazy')`), 'Food <span class="deck-mood">· Lazy</span>');
  assert.strictEqual(get(`CHCSApp.deckTitle('food', 'surprise')`), 'Food');
  assert.strictEqual(get(`CHCSApp.deckTitle('movies', null)`), 'Movies');
  assert.ok(get(`CHCSApp.deckTitle('movies', 'short')`).includes('· Under 2 hours'));
});
check('slab', () => {
  const s = get(`CHCSApp.slab('food', ['Mediterranean', '15 min'])`);
  assert.ok(s.startsWith('<div class="card-slab" data-cat="food"><span class="tile" data-cat="food">'));
  assert.ok(s.endsWith('<span class="slab-facts">Mediterranean<br>15 min</span></div>'));
});
```

- [ ] **Step 2: Run it and see it fail**

Run: `node check-ui.js`
Expected: FAIL (`CHCSApp.deckTitle is not a function`).

- [ ] **Step 3: Take before screenshots of a quiet meal swipe card, light and dark**

- [ ] **Step 4: Implement as listed in Interfaces**

- [ ] **Step 5: Run the checks and check in the browser**

Run: `node check-ui.js`, expecting `All UI checks passed.`

Then in the browser:
- Elegant: one swipe card per category, light and dark. Swiping still works (drag the card).
- Elegant: the week-plan flow still shows its progress bar under the deck bar.
- At 320×640 with `app.setLang('nl')`, on the travel deck with the Adventure mood: `document.documentElement.scrollWidth <= innerWidth` is `true`, and the deck title is one line.
- Quiet matches step 3 apart from the deck title.

- [ ] **Step 6: Commit** (`Give swipe cards a category slab and a deck bar`)

---

### Task 10: Item pages and the share image

**Files:**
- Modify: `app.js` (`_renderFoodResult`, the movie, travel, book and playlist result renders, the Other result, the share-card builders)
- Modify: `style.css` (elegant: result slab bleeding to the card edge, detail rows; quiet: hide `.card-slab`)

**Interfaces:**
- Consumes: `CHCSApp.slab`, `glyph`.
- On each item page, the `.result-emoji` div is removed and `CHCSApp.slab(cat, facts)` becomes the first child of `.result-card`. `facts` are the parts of that page's first `.result-meta` line split on `' · '`.
  - That first `.result-meta` gets the extra class `result-meta-slab`, hidden in elegant.
  - The slab spans the full card width (negative margins equal to the card's padding).
- Everything else on the page keeps its order. Detail rows lose their emoji through stripping. `_favBtn` stays in the action row.
- `.share-card-emoji` holds `glyph(cat, 40)` with an inline `style="color:…"` set to the light category colour from the spec. The colour is inline because `html2canvas` may not resolve CSS variables. No tile, no shadow.

- [ ] **Step 1: Take before screenshots of a quiet meal item page and travel item page, light and dark**

- [ ] **Step 2: Implement as listed in Interfaces**

- [ ] **Step 3: Check in the browser**

- Elegant: each item page type in light and dark. The slab sits at the top edge and the heart is visible.
- Unsave and re-save from the heart, then check Saved reflects it.
- Run `html2canvas(document.querySelector('.share-card'))` on a meal page. First make the share card render without sharing: it is built in the `_paintInto(div, …)` calls next to the `share-card-emoji` markup, which `shareResult()` drives. Append the canvas to the page and screenshot it: the glyph is visible in gold.
- Quiet matches step 1.

- [ ] **Step 4: Run the checks and commit**

Run: `node check-ui.js`

Commit: `Bring the slab to item pages and a flat glyph to the share image`

---

### Task 11: Saved: Kalender tiles and the category filter

**Files:**
- Modify: `app.js` (`renderFavorites`, new statics, `setSavedFilter`)
- Modify: `data/i18n.js` (`'All': 'Alles'`, `'PAGES': 'BLZ'`, `'DAYS': 'DAGEN'`)
- Modify: `style.css` (elegant: Saved list, filter; quiet: fact tile in greys, filter in its `.seg` style)
- Modify: `check-ui.js`

**Interfaces:**
- Consumes: `FAV_CATEGORY`, `CHCSApp.tile`, the `.fact-tile` CSS, `_placeLens`, `.seg` glass.
- Produces: `CHCSApp.factFor(type: 'food'|'movie'|'book'|'travel', item): { label: 'MIN'|'PAGES'|'DAYS', value: string, long: boolean } | null`.
  - food: `prepTime`; movie: `runtime`; book: `pages`; travel: parsed `duration`.
  - `long` is true when the value contains `–`.
  - Returns `null` when the number is missing or the duration format is unknown.
- Produces: `CHCSApp.factTileHTML(type, item): string`. With a fact, it returns `<span class="fact-tile" data-cat="${FAV_CATEGORY[type]}"><i>${t(label)}</i><b${long ? ' class="long"' : ''}>${value}</b></span>`. Otherwise it returns `CHCSApp.tile(FAV_CATEGORY[type], FAV_CATEGORY[type])`.
- Produces: `CHCSApp.savedSegments(types: string[]): string[]`. Returns `['all', ...]` with the distinct types in the order food, movie, book, travel, or `[]` when there are fewer than two distinct types.
- Produces: `CHCSApp.resolveSegment(selected: string, segments: string[]): string` returns `selected` if it is in `segments`, else `'all'`.
- Produces: `this.savedFilter` (instance property, initial `'all'`).
- Produces: `CHCSApp#setSavedFilter(seg: string): void`. It:
  - sets `savedFilter`;
  - moves `.active` to the matching `.seg-btn`;
  - calls `_placeLens(segEl, btn, true)`;
  - repaints only `#savedList` via `_paintInto`, so the lens animates instead of being re-created.
- Markup:
  - The title, then, when segments exist, `<div class="seg seg-filter"><span class="lens" aria-hidden="true"></span>…buttons…</div>`. Labels are `t('All')` and `t(CATEGORIES[FAV_CATEGORY[s]].name)`.
  - Then `<div id="savedList" class="fav-list">`. Each row is `.fav-item`: `factTileHTML`, `.fav-info` (title over meta, as today), `glyph('chevron-right', 13)`.
  - The `.fav-remove` button and the `.fav-icon` div are gone. The empty state is unchanged.

- [ ] **Step 1: Add the failing checks**

```js
check('factFor', () => {
  const f = (type, item) => get(`CHCSApp.factFor(${JSON.stringify(type)}, ${JSON.stringify(item)})`);
  assert.deepStrictEqual(f('food', { prepTime: 15 }), { label: 'MIN', value: '15', long: false });
  assert.deepStrictEqual(f('movie', { runtime: 128 }), { label: 'MIN', value: '128', long: false });
  assert.deepStrictEqual(f('book', { pages: 422 }), { label: 'PAGES', value: '422', long: false });
  assert.deepStrictEqual(f('travel', { duration: '3–5 days' }), { label: 'DAYS', value: '3–5', long: true });
  assert.deepStrictEqual(f('travel', { duration: '10–14 days' }), { label: 'DAYS', value: '10–14', long: true });
  assert.deepStrictEqual(f('travel', { duration: '1 day' }), { label: 'DAYS', value: '1', long: false });
  assert.deepStrictEqual(f('travel', { duration: 'weekend' }), { label: 'DAYS', value: '2', long: false });
  assert.strictEqual(f('travel', { duration: '2 weeks' }), null);
  assert.strictEqual(f('movie', {}), null);
});
check('factFor: every travel duration in the data parses', () => {
  const bad = get(`TRAVEL.filter(x => !CHCSApp.factFor('travel', x)).map(x => x.id + ' ' + x.duration)`);
  assert.deepStrictEqual(bad, []);
});
check('factTileHTML falls back to the glyph tile', () => {
  assert.ok(get(`CHCSApp.factTileHTML('travel', { duration: '2 weeks' })`).startsWith('<span class="tile" data-cat="travel">'));
  assert.strictEqual(get(`CHCSApp.factTileHTML('book', { pages: 307 })`), '<span class="fact-tile" data-cat="books"><i>PAGES</i><b>307</b></span>');
});
check('savedSegments and resolveSegment', () => {
  assert.deepStrictEqual(get(`CHCSApp.savedSegments(['book','food','book'])`), ['all','food','book']);
  assert.deepStrictEqual(get(`CHCSApp.savedSegments(['travel','movie','food','book'])`), ['all','food','movie','book','travel']);
  assert.deepStrictEqual(get(`CHCSApp.savedSegments(['movie','movie'])`), []);
  assert.deepStrictEqual(get(`CHCSApp.savedSegments([])`), []);
  assert.strictEqual(get(`CHCSApp.resolveSegment('book', ['all','food','book'])`), 'book');
  assert.strictEqual(get(`CHCSApp.resolveSegment('book', ['all','food','movie'])`), 'all');
  assert.strictEqual(get(`CHCSApp.resolveSegment('book', [])`), 'all');
});
```

- [ ] **Step 2: Run it and see it fail**

Run: `node check-ui.js`
Expected: FAIL (`CHCSApp.factFor is not a function`).

- [ ] **Step 3: Seed favourites and take before screenshots of quiet Saved, light and dark**

Seed with `localStorage.setItem('chcs_favorites', JSON.stringify(['food:meal-128','movie:movie-105','book:book-001','travel:travel-007','travel:travel-001','book:book-034','movie:movie-007']))` and reload.

- [ ] **Step 4: Implement as listed in Interfaces, and add the three i18n entries**

- [ ] **Step 5: Run the checks**

Run: `node check-ui.js`
Expected: `All UI checks passed.`

- [ ] **Step 6: Check in the browser**

- Elegant: the filter shows All, Food, Movies, Books, Travel.
- Tap Books: only the two books show, and the lens slides under Books.
- Open Gone Girl, unsave it with the heart, go back to Saved. Then open Klara and the Sun, unsave it, go back. The filter now lacks Books and All is active.
- At 320×640 with `app.setLang('nl')`: `document.documentElement.scrollWidth <= innerWidth` is `true`, and every `.seg-filter .seg-btn` has `scrollWidth <= clientWidth`.
- Light and dark screenshots.
- Quiet: the Kalender tiles are grey and the filter uses quiet's switch style. Everything else matches step 3.
- Clear the seed afterwards.

- [ ] **Step 7: Commit** (`Add Kalender tiles and a category filter to Saved`)

---

### Task 12: Versions, docs and the full sweep

**Files:**
- Modify: `index.html` (`?v=` +1 on `/style.css` and `/app.js`)
- Modify: `CLAUDE.md`

**Interfaces:**
- Consumes: everything above.

- [ ] **Step 1: Bump the versions**

Increment the current `?v=` numbers on `/style.css` and `/app.js` by one. `/glyphs.js` stays at `?v=1`.

- [ ] **Step 2: Update `CLAUDE.md`**

- **Architecture:** add `glyphs.js` (the glyph set and `glyph()`) and `check-ui.js` (`node check-ui.js` must print `All UI checks passed.` before committing).
- **Theming:**
  - Rewrite the elegant bullet: porcelain and graphite tiles, liquid glass on the bar, the segmented controls and the back button, the split dagkaart, grouped lists, Kalender tiles.
  - Emoji stripping now runs in every design, not only quiet.
  - Quiet's icons come from the same glyph set.
- **Key rendering methods:** mention `MOOD_OPTIONS`.
- No em-dashes.

- [ ] **Step 3: Run the full checks**

Run: `node check-data.js && node check-ui.js && git diff origin/main --name-only | LC_ALL=C.UTF-8 xargs grep -nP '\x{2014}'`
Expected:
- `All data files clean.`
- `All UI checks passed.`
- no em-dash matches (grep exits 1).

- [ ] **Step 4: Run the full browser sweep**

Cover home, every mood screen, one swipe card and one item page per category, Saved (seeded), Search, Account, About, Plus, Other, Duo and onboarding.

Run each in elegant light, elegant dark, quiet light and quiet dark, at 375×812, plus elegant light at 320×640. On each:
- no console errors (`read_console_messages` with `onlyErrors`);
- the emoji check from Task 5 returns `[]` in elegant;
- `document.documentElement.scrollWidth <= innerWidth`.

Screenshot the elegant set for Steven.

- [ ] **Step 5: Commit** (`Document the strakker elegant layer and bump asset versions`)
