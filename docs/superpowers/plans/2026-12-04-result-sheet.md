# Result Sheet Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** In elegant, the five result pages open as a sticky cover in the category colour with a sheet that rises from below and scrolls over it. Today's pick gets the dagkaart cover.

**Architecture:**
- **Task 1, markup only.** Each `_render…Result` gains a cover (`CHCSApp.cover`) and wraps everything below it in `.result-sheet`. Base CSS hides the cover and sets the sheet to `display: contents`, so both designs look exactly as before. This is proven with element rects.
- **Task 2, elegant styles.** The elegant layer turns the cover and sheet on.
- **Task 3, today's pick.** Adds the dagkaart variant and the docs.

**Tech Stack:** Vanilla JS (`app.js`, one `CHCSApp` class), one stylesheet with design layers (`style.css`), `node check-ui.js` (vm sandbox) for the pure helpers, and the browser preview for layout.

**Spec:** `docs/superpowers/specs/2026-12-04-result-sheet-design.md`

## Global Constraints

- **No em-dashes** anywhere: copy, comments, docs, commits.
- **Elegant only.** Quiet must stay pixel-identical on all five result pages. Checked with element rects against a baseline.
- **Content unchanged.** No new UI strings, so no `data/i18n.js` change. Never name a variable `t`.
- **Views paint through `this._screen.innerHTML`** (already the case on these pages).
- **Versions.**
  - Bump `?v=` in `index.html` once, in Task 1: `style.css?v=34` → `?v=35`, `app.js?v=37` → `?v=38`.
  - Nothing ships between tasks, so later tasks do not bump again.
- **Before every commit:**
  - `node check-ui.js` prints `All UI checks passed.`;
  - `node check-data.js` prints `All data files clean.`
- **Commits.** On branch `design/result-sheet` only. End every message with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Leave the untracked `icons/chcs_icon_2.png` alone.
- **Preview setup.**
  - `.claude/launch.json` entry `chcs` serves on `http://localhost:8123`.
  - There is no SPA rewrite, so load `/` and open pages from the console: `app._openMeal('meal-001')`, `app._openMovie(id)`, `app._openBook(id)`, `app._openTravel(id)`, `app._renderOtherResult('Pizza')`.
  - Set the design and theme via `localStorage` (`chcs_design`, `chcs_theme`), then reload.
- **Stale CSS.** The service worker serves assets cache-first. After a CSS edit, reload the sheet in the page: `document.querySelector('link[href*="style.css"]').href = '/style.css?v=35&t=' + Date.now()`.
- **Hidden pane.** If the preview pane is hidden, CSS animations stand still at time 0. Call `document.getAnimations().forEach(a => a.finish())` before measuring.

## Review Focus

1. **Long content at 320px** (a meal, a trip with map and route planner).
   - The sheet scrolls past the back button, which stays visible and tappable.
   - The last action clears the floating bottom bar.

   Pinned in Task 2, Step 6.
2. **Notched iPhone safe areas.** `.app` and `.app-main` each add `env(safe-area-inset-top)`, so the cover's top margin cancels both. The cover must start at the very top edge and the back button must sit below the status bar. Pinned in Task 2, Step 6 by `top === 0`, and by the code value in Step 3.
3. **Desktop, wider than 480px.** Cover and sheet fill the 480px app column, not the window. Pinned in Task 2, Step 6.
4. **Typing in the trip's departure field.** The route planner input sits inside the sheet. Focus and typing must not jump the page or hide the field under the cover. Pinned in Task 2, Step 6.
5. **Switching theme on a result page** (moon in the bar). The cover, tile and sheet repaint in dark without a reload. Pinned in Task 2, Step 6.

---

### Task 1: Cover and sheet markup, invisible in both designs

**Files:**
- Modify `app.js`:
  - `_dailyPick` (around line 624) returns an `id`;
  - add `_isDailyPick`;
  - add `static cover` after `static slab` (line 216);
  - change `_renderFoodResult` (860), `_renderMovieResult` (1051), `_renderTravelResult` (1340), `_renderBookResult` (1761) and `_renderOtherResult` (2488).
- Modify `style.css`: three base rules after the `.result-branding` block (around line 1612).
- Modify `index.html`: the version bumps.
- Test: `check-ui.js`, a new "Result pages" section before "Report".

**Interfaces:**
- **Produces**
  - `CHCSApp.cover(cat: string, daily: boolean) -> string`. Exact markup:
    - porcelain: `<div class="result-cover" data-cat="${cat}" aria-hidden="true">${CHCSApp.tile(cat, cat)}</div>`;
    - daily: `<div class="result-cover is-daily" data-cat="${cat}" aria-hidden="true"><span class="cover-glyph">${glyph(cat)}</span></div>`.
  - `CHCSApp.prototype._isDailyPick(cat: string, id: string) -> boolean`: true only when `this._dailyPick()` has `slot === cat` and `id === id`.
  - `_dailyPick(slot)` results gain `id`: the picked item's id, for every slot.
  - Page structure, inside `<section class="view result-view" …>`, in this order:
    1. the back button;
    2. the cover;
    3. `<div class="result-sheet"><span class="sheet-grab" aria-hidden="true"></span>`, then everything that followed the back button before, then `</div>`, then `</section>`.
- **Consumes:** nothing.

- [ ] **Step 1: Record the baselines.**
  1. In the preview at 375x812, open each of the five pages in **quiet light** and in **elegant light**.
  2. On each page, run the snippet below and save the results to `<workspace>/baseline.json`, keyed `design/page`:

```js
[...document.querySelectorAll('.back-btn, .result-card, .result-card > *, .shopping-checklist, .travel-map-wrap, .route-planner, .result-actions, .result-action-btn')]
  .map(e => { const r = e.getBoundingClientRect(); return [e.className, Math.round(r.x), Math.round(r.y + scrollY), Math.round(r.width), Math.round(r.height)]; })
```

- [ ] **Step 2: Write the failing checks** in `check-ui.js`, under `// ── Result pages ──`:

```js
check('cover: porcelain tile, or the dagkaart glyph for today\'s pick', () => {
  assert.strictEqual(get(`CHCSApp.cover('books', false)`),
    '<div class="result-cover" data-cat="books" aria-hidden="true">' + get(`CHCSApp.tile('books', 'books')`) + '</div>');
  assert.strictEqual(get(`CHCSApp.cover('food', true)`),
    '<div class="result-cover is-daily" data-cat="food" aria-hidden="true"><span class="cover-glyph">' + get(`glyph('food')`) + '</span></div>');
});
check('_dailyPick: every slot names its item', () => {
  assert.deepStrictEqual(get(`(() => { const me = Object.create(CHCSApp.prototype);
    return ['music', 'travel', 'movies', 'books', 'food'].map(s => typeof me._dailyPick(s).id === 'string' && me._dailyPick(s).id.length > 0); })()`),
    [true, true, true, true, true]);
});
check('_isDailyPick: only the pick of the current slot', () => {
  assert.deepStrictEqual(get(`(() => { const me = Object.create(CHCSApp.prototype); me._dailySlot = () => 'books';
    const id = me._dailyPick().id, other = BOOKS.find(b => b.id !== id).id;
    return [me._isDailyPick('books', id), me._isDailyPick('books', other), me._isDailyPick('movies', id)]; })()`),
    [true, false, false]);
});
check('result pages: back button, cover, then the sheet holding the rest', () => {
  const pages = { Food: "CHCSApp.cover('food', this._isDailyPick('food', m.id))",
                  Movie: "CHCSApp.cover('movies', this._isDailyPick('movies', m.id))",
                  Travel: "CHCSApp.cover('travel', this._isDailyPick('travel', tr.id))",
                  Book: "CHCSApp.cover('books', this._isDailyPick('books', b.id))",
                  Other: "CHCSApp.cover('other', false)" };
  for (const [name, call] of Object.entries(pages)) {
    const start = appSrc.indexOf(`  _render${name}Result(`);
    const body = appSrc.slice(start, appSrc.indexOf('\n  }\n', start));
    const at = s => body.indexOf(s);
    assert.ok(at('<section class="view result-view"') > 0, name + ': section class');
    assert.strictEqual(body.split('CHCSApp.cover(').length, 2, name + ': one cover');
    assert.strictEqual(body.split('<div class="result-sheet">').length, 2, name + ': one sheet');
    assert.ok(at('this._backBtn(') < at(call) && at(call) < at('<div class="result-sheet"><span class="sheet-grab" aria-hidden="true"></span>'), name + ': order');
    assert.ok(at('class="result-sheet"') < at('class="result-actions"'), name + ': actions inside the sheet');
    assert.ok(/<\/div>\s*<\/section>`/.test(body), name + ': sheet closes the section');
  }
});
```

- [ ] **Step 3: Run the checks to see them fail.**
  - Run: `node check-ui.js`
  - Expected: 4 UI checks failed, naming the four checks above. The cover check fails with `CHCSApp.cover is not a function`.

- [ ] **Step 4: Implement the JS.**
  1. Add `id` to each of `_dailyPick`'s five return objects.
  2. Add `_isDailyPick(cat, id)` next to `_dailyPick`.
  3. Add `static cover(cat, daily)` after `slab`, with a one-line comment, producing the exact markup in Interfaces.
  4. Restructure the five pages as in Interfaces, using exactly the five `cover` calls from the check. The section keeps its inline `style="animation:…"`.
     - Food and Travel: the checklist, the route planner and the actions move inside the sheet with everything else.
     - Leave every other line of each template as it is.

- [ ] **Step 5: Add the neutral base rules** to `style.css`, after `.result-branding`, with a comment saying that the elegant layer turns these on:

```css
.result-cover,
.sheet-grab { display: none; }
.result-sheet { display: contents; }
```

- [ ] **Step 6: Bump the versions** in `index.html` as listed under Global Constraints.

- [ ] **Step 7: Run the checks.**
  - Run: `node check-ui.js` and `node check-data.js`
  - Expected: `All UI checks passed.` and `All data files clean.`

- [ ] **Step 8: Compare the baselines.**
  - Reload with fresh CSS, then re-run Step 1's snippet on all ten design/page pairs.
  - Expected: identical to `baseline.json`.
  - Also run `read_console_messages`. Expected: no app errors. The `/_vercel/insights` 404 is known and harmless.

- [ ] **Step 9: Commit.**

```bash
git add app.js style.css index.html check-ui.js
git commit -m "Give result pages a cover and a sheet, still invisible"
```

### Task 2: Elegant: the porcelain cover and the rising sheet

**Files:**
- Modify `style.css`:
  - the slab background rules (lines 3883-3908);
  - a new "Result sheet" block after `[data-design="elegant"] .travel-map-wrap` (line 4028);
  - the reduced-motion block (line 4325).

**Interfaces:**
- **Consumes** from Task 1: `.result-view`, `.result-cover` (with `data-cat`), `.result-sheet`, `.sheet-grab`, and the cover's `.tile`.
- **Produces:** the `.result-cover` background rules that Task 3's `.is-daily` overrides by source order.

- [ ] **Step 1: Write the failing measurement.**
  1. Elegant light, 375x812, `app._openBook('book-004')`, finish the animations.
  2. Run:

```js
(() => { const c = document.querySelector('.result-cover'), s = document.querySelector('.result-sheet'),
  b = document.querySelector('.back-btn'), r = e => e.getBoundingClientRect();
  return { coverTop: Math.round(r(c).top), coverH: Math.round(r(c).height), tile: Math.round(r(c.querySelector('.tile')).width),
    sheetTop: Math.round(r(s).top), overlap: Math.round(r(c).bottom - r(s).top), sheetBg: getComputedStyle(s).backgroundColor,
    radius: getComputedStyle(s).borderTopLeftRadius, slabShown: getComputedStyle(document.querySelector('.result-card > .card-slab')).display,
    factsShown: getComputedStyle(document.querySelector('.result-meta-slab')).display, backPos: getComputedStyle(b).position }; })()
```

  Expected now: `coverH` is `0` (the cover is hidden), and `slabShown` is `flex`.

- [ ] **Step 2: Share the slab backgrounds with the cover.**
  - Split the `background` declarations out of `[data-design="elegant"] .card-slab` into their own rule.
  - Add `[data-design="elegant"] .result-cover` to that rule and to the food and dark rules beside it, with `.result-cover[data-cat="food"]` next to `.card-slab[data-cat="food"]`.
  - The slab's layout properties must not reach the cover.

- [ ] **Step 3: Write the "Result sheet" block** (elegant). Values from the spec and the mockup:

  **Back button** (`.result-view > .back-btn`)
  - `position: sticky; top: calc(28px + env(safe-area-inset-top, 0px)); z-index: 3; margin-bottom: -42px`.

  **Cover** (`.result-cover`)
  - `display: grid; place-items: center; position: sticky; top: 0; z-index: 0`.
  - `height: clamp(250px, 40vh, 340px)`.
  - `margin: calc(-28px - 2 * env(safe-area-inset-top, 0px)) -26px 0`.
  - `padding-top: calc(16px + env(safe-area-inset-top, 0px))`.
  - The cover's tile: `--s: 96px`, with its `.glyph` at 55px square.

  **Sheet** (`.result-sheet`)
  - `display: block; position: relative; z-index: 1`.
  - `margin: -28px -26px calc(-84px - env(safe-area-inset-bottom, 0px))`.
  - `min-height: calc(100vh - 112px)`.
  - `padding: 10px 26px calc(96px + env(safe-area-inset-bottom, 0px))`.
  - `background: var(--bg-card); border-radius: 28px 28px 0 0`.
  - `box-shadow: 0 -10px 28px -8px rgba(40, 30, 20, 0.18)`.
  - `animation: sheetRise 0.55s cubic-bezier(0.2, 0.9, 0.25, 1.04) both`, with `@keyframes sheetRise { from { transform: translateY(60%); } }`.
  - Dark: `box-shadow: 0 -10px 28px -8px rgba(0, 0, 0, 0.6), 0 -0.5px 0 rgba(255, 255, 255, 0.06)`.

  **Grab handle** (`.sheet-grab`)
  - `display: block; width: 36px; height: 5px; border-radius: 3px; margin: 0 auto 18px`.
  - `background: #DDD5CA`; dark `#3A3631`.

  **Inside the sheet**
  - `.result-card` goes flat: `background: none; box-shadow: none; border-radius: 0; padding: 0; margin: 0 0 22px; overflow: visible; animation: none`. Place it after the dark `.result-card` rule, which it must beat.
  - `.result-card > .card-slab`: `display: none`.
  - `.result-meta-slab`: `display: block`.
  - `.travel-map-wrap`: `margin: 0 -26px`.
  - `.result-action-btn`, `.shopping-checklist` and `.route-planner`: `background: var(--bg); border-color: transparent; box-shadow: none`.
  - **The CHCS mark goes last**, as the spec orders. Its markup sits inside the card, and moving it would change quiet. So in elegant:
    - `.result-sheet .result-branding` gets `display: none`;
    - `.result-sheet::after` takes over with `content: 'CHCS'; display: block; margin-top: 26px; text-align: center`, in the base `.result-branding` type: `0.62rem` DM Sans 700, `letter-spacing: 3px`, `var(--text-tertiary)` at `opacity: 0.4`.
    - Elegant only: quiet's `display: contents` sheet must not get the pseudo-element.

  **Comment.** Open the block with a comment that says what the cover and sheet are, and why the margins cancel `.app` and `.app-main` padding.

- [ ] **Step 4: Reduced motion.** In the existing `prefers-reduced-motion` block, add `[data-design="elegant"] .result-sheet { animation: none; }`.

- [ ] **Step 5: Measure.** Fresh CSS, re-run Step 1's snippet.
  - Expected: `coverTop: 0` and `coverH: 325` (40vh of 812).
  - Expected: `tile: 96`, `overlap: 28` and `radius: '28px'`.
  - Expected: `sheetBg: 'rgb(254, 252, 249)'`, `slabShown: 'none'`, `factsShown: 'block'` and `backPos: 'sticky'`.
  - Also: `getComputedStyle(document.querySelector('.result-sheet'), '::after').content` is `'"CHCS"'`, and the in-card `.result-branding` is `display: none`.

- [ ] **Step 6: Check every page and the Review Focus.** At 375x812 and 320x568, in light and dark, on all five pages:
  1. **Short pages** (book, other). Scroll to the end: the sheet's top stops at least 8px below the back button's bottom.
  2. **Long pages** (meal, trip).
     - Scroll to the end: the back button is still in view and `document.elementFromPoint` at its centre returns the button or its child.
     - The last `.result-action-btn`'s bottom is at least 12px above the `.app-nav`'s top.
  3. **Desktop.** Reset the viewport to desktop: the cover's and sheet's widths equal `.app`'s width (480).
  4. **Trip.** Focus `#travelFrom` and type `Utrecht`.
     - The input's rect is fully inside the viewport.
     - `document.elementFromPoint` at its centre returns the input, not the back button or the bar.
     - The value reads `Utrecht`.
  5. **Theme.** Click the theme toggle on a result page: the cover's `backgroundImage` changes to the dark mix and the sheet's `backgroundColor` to `rgb(28, 26, 23)`, without a reload.
  6. **Look at it.** Take a screenshot of the book page, light and dark, and compare it with mockup `omslag-v1`, option A.
  7. **Console.** `read_console_messages`: no app errors.

- [ ] **Step 7: Quiet unchanged.** Re-run Task 1's Step 1 snippet for the five quiet pages.
  - Expected: identical to `baseline.json`.

- [ ] **Step 8: Run the checks and commit.** Run the checks as in Global Constraints, then:

```bash
git add style.css
git commit -m "Elegant: result pages open as a cover with a rising sheet"
```

### Task 3: Today's pick gets the dagkaart cover, and the docs

**Files:**
- Modify `style.css`, after Task 2's "Result sheet" block.
- Modify `CLAUDE.md`:
  - the elegant vocabulary list (after "Slabs");
  - the "Daily pick" section;
  - the `check-ui.js` description in Architecture.

**Interfaces:**
- **Consumes**
  - From Task 1: `.result-cover.is-daily`, `.cover-glyph`, `_isDailyPick`, `_dailyPick().id`.
  - From Task 2: the `.result-cover` background rules, which this block follows in source order.
- **Produces:** nothing.

- [ ] **Step 1: Write the failing measurement.**
  1. Elegant light, 375x812.
  2. In the page, `app._dailySlot = () => 'books'; Function(app._dailyPick().open)();`, then finish the animations.
  3. Run:

```js
(() => { const c = document.querySelector('.result-cover'), g = c.querySelector('.cover-glyph'), cs = getComputedStyle(c);
  return { daily: c.classList.contains('is-daily'), bg: cs.backgroundImage.includes('rgb(74, 59, 42)'),
    glyph: g && Math.round(g.querySelector('.glyph').getBoundingClientRect().width), colour: g && getComputedStyle(g).color }; })()
```

  Expected now: `daily: true`, `bg: false` (the porcelain tint), and `glyph` is not `64`: there is no default size for an unsized `.glyph`, so the width depends on the browser.

- [ ] **Step 2: The dagkaart cover** (elegant).
  - **`.result-cover.is-daily`**, light: background exactly as `[data-design="elegant"] .hero-top`:
    `radial-gradient(90% 62% at 50% -6%, rgba(236, 200, 128, 0.62) 0%, rgba(196, 153, 60, 0.30) 34%, rgba(196, 153, 60, 0) 66%), linear-gradient(180deg, #4A3B2A 0%, #2A2420 38%, #1A1714 74%, #120F0C 100%)`.
  - **Dark**: the dark `.hero-top` background:
    `radial-gradient(90% 62% at 50% -6%, rgba(236, 200, 128, 0.5) 0%, rgba(196, 153, 60, 0.22) 34%, rgba(196, 153, 60, 0) 66%), linear-gradient(180deg, #3A2E21 0%, #1E1A16 40%, #0F0D0A 80%, #0A0907 100%)`.
  - **`.cover-glyph`**: `line-height: 0; color: #E2C27E; filter: drop-shadow(0 0 18px rgba(236, 200, 128, 0.45))`, with its `.glyph` at 64px square.
  - **Back button**: keeps its standard glass here, as the spec says.
  - **Comment**: one line saying that only today's pick gets this, so the dagkaart stays unique.

- [ ] **Step 3: Measure.** Fresh CSS, re-run Step 1.
  - Expected: `daily: true`, `bg: true`, `glyph: 64` and `colour: 'rgb(226, 194, 126)'`.
  - Then open a book that is not today's pick: `.is-daily` is absent and the porcelain tile shows.
  - Repeat both in dark. Expected: the dark gradient (`rgb(58, 46, 33)` in `backgroundImage`).
  - Check that the back button over the espresso is readable, and that a meal that is today's pick (`app._dailySlot = () => 'food'`) scrolls with the back button readable over the sheet. Take one screenshot of each.

- [ ] **Step 4: Document it** in `CLAUDE.md`.
  - **A new elegant vocabulary bullet, "The result sheet".**
    - The five result pages open with `CHCSApp.cover(cat, daily)`: the slab tint with a 96px tile, or the dagkaart when `_isDailyPick(cat, id)` says the item is today's pick.
    - Below it sits a `.result-sheet` with a grab handle, which rises on open and scrolls over the sticky cover.
    - Quiet hides the cover and sets the sheet to `display: contents`, so its result pages are unchanged.
  - **In "Daily pick":** `_dailyPick()` also returns the item's `id`, and that is how a result page knows it shows today's pick.
  - **In the `check-ui.js` line:** add "the result cover and the five result pages' structure".

- [ ] **Step 5: Run the checks.**
  1. `grep -c $'\xe2\x80\x94' CLAUDE.md style.css app.js check-ui.js docs/superpowers/plans/2026-12-04-result-sheet.md`
  2. `node check-ui.js`
  3. `node check-data.js`

  Expected: every count `0`, `All UI checks passed.` and `All data files clean.`

- [ ] **Step 6: Quiet unchanged.** Re-run Task 1's Step 1 snippet on the five quiet pages. Expected: identical to `baseline.json`.

- [ ] **Step 7: Commit.**

```bash
git add style.css CLAUDE.md
git commit -m "Today's pick opens on the dagkaart cover; document the result sheet"
```
