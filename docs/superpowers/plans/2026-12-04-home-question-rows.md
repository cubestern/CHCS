# Home Question Rows Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** In the elegant design, Browse rows on home show only the question (Duo included), and tapping a row on home or on a mood screen shows a short chosen state without the tile before the next screen opens.

**Architecture:** One helper, `chooseRow(el, go)`, wraps the existing inline `onclick` handlers. In elegant it marks the row with `is-chosen` and calls `go` after a 250ms beat. In quiet it calls `go` at once. The look is CSS only, in the elegant layer of `style.css`. The markup keeps the category name, so quiet is untouched. Duo gains one hidden-by-default question element that only elegant shows.

**Tech Stack:** Vanilla JS (`app.js`, one `CHCSApp` class), plain CSS, `node check-ui.js` (vm sandbox) for logic checks, the browser preview (`.claude/launch.json` entry `chcs`, port 8123) for visual checks.

**Spec:** [docs/superpowers/specs/2026-12-04-home-question-rows-design.md](../specs/2026-12-04-home-question-rows-design.md)

## Global Constraints

- **Branch.** Work on `design/home-question-rows`. Never commit on `main`, never push without asking Steven. Leave the untracked `icons/chcs_icon_2.png` alone.
- **No em-dashes** anywhere: code, comments, CSS, docs, commit messages.
- **Strings.**
  - Every user-visible string goes through `t()`; Dutch lives in `data/i18n.js`, and the key must match the English source byte for byte.
  - Never name a variable or arrow parameter `t`.
- **Rendering.** Views paint through `this._screen.innerHTML`; do not touch `#mainContent` directly.
- **Asset paths** in `index.html` stay absolute.
- **Before every commit:** `node check-ui.js` prints `All UI checks passed.` and `node check-data.js` prints `All data files clean.`
- **Commit messages** end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Elegant only.** Quiet must look and behave exactly as today.
- **Values pinned by the spec:**
  - row tile 36px;
  - row min-height 52px;
  - question 16px DM Sans weight 400 in `--text-primary`;
  - Duo copy `What should we pick together?` → `Wat kiezen we samen?`;
  - chosen fill `linear-gradient(180deg, #3A2F24 0%, #211C17 100%)`, inset 4px, visible radius 16px;
  - chosen text `#FFF8F0`;
  - check `#D9B66A`;
  - beat 250ms.

## Review Focus

1. **Back pressed during the beat.** The pending choice must not open its screen afterwards. Pinned by `chooseRow: a row that left the screen does not navigate` (Task 1).
2. **A handler that keeps you on the same screen.** The row must not stay espresso, and later taps must still work. Pinned by `chooseRow: a row still on screen after go() is cleared` (Task 1).
3. **A long question at 320px** (`What should I listen to?`, `Wat kiezen we samen?`). It must stay on one line. Pinned by the 320px measurement in Task 3, Step 6.
4. **Quiet showing the new Duo question.** It must not. Pinned by the quiet rect comparison in Task 2, Step 6 and Task 3, Step 7.
5. **Dark mode making the chosen state invisible.** On graphite the row must invert. Pinned by the dark computed-style check in Task 3, Step 6.

---

### Task 1: `chooseRow` helper

**Files:**
- Modify: `app.js`: add `const CHOSEN_BEAT_MS = 250;` next to `FREE_SWIPE_LIMIT` (line 17), and the method `chooseRow` on `CHCSApp`, placed with the other small helpers near `static tile()` (around line 194).
- Test: `check-ui.js`

**Interfaces:**
- Produces: `CHCSApp.prototype.chooseRow(el: Element, go: () => void): void`. It reads `this.design` and keeps a pending flag on `this._choosing`. The class name is `is-chosen`. Tasks 2 and 3 rely on both names.

- [ ] **Step 1: Write the failing tests.** Add a "Choosing" section to `check-ui.js` before the Report section.

  Before the first check, install fake timers and a fake element in the sandbox:

```js
vm.runInContext(`
  var __timers = [];
  setTimeout = (fn, ms) => { __timers.push({ fn, ms }); return __timers.length; };
  function __el() {
    const s = new Set();
    return { isConnected: true, classList: { add: c => s.add(c), remove: c => s.delete(c), contains: c => s.has(c) } };
  }
`, ctx);
const choose = (body) => get(`(() => { __timers.length = 0; let n = 0; const go = () => n++; ${body} })()`);
```

  The five checks, with their exact assertions:

```js
check('chooseRow: quiet navigates at once, without a chosen state', () => {
  assert.deepStrictEqual(choose(`const el = __el();
    CHCSApp.prototype.chooseRow.call({ design: 'quiet' }, el, go);
    return [n, el.classList.contains('is-chosen'), __timers.length];`), [1, false, 0]);
});
check('chooseRow: elegant marks the row and navigates after the beat', () => {
  assert.deepStrictEqual(choose(`const el = __el();
    CHCSApp.prototype.chooseRow.call({ design: 'elegant' }, el, go);
    const before = [el.classList.contains('is-chosen'), n, __timers.length, __timers[0].ms];
    __timers.shift().fn();
    return [...before, n];`), [true, 0, 1, 250, 1]);
});
check('chooseRow: a second tap during the beat is ignored', () => {
  assert.deepStrictEqual(choose(`const me = { design: 'elegant' }, a = __el(), b = __el();
    CHCSApp.prototype.chooseRow.call(me, a, go);
    CHCSApp.prototype.chooseRow.call(me, b, go);
    const timers = __timers.length;
    __timers.shift().fn();
    return [timers, b.classList.contains('is-chosen'), n];`), [1, false, 1]);
});
check('chooseRow: a row that left the screen does not navigate', () => {
  assert.deepStrictEqual(choose(`const me = { design: 'elegant' }, a = __el();
    CHCSApp.prototype.chooseRow.call(me, a, go);
    a.isConnected = false;
    __timers.shift().fn();
    CHCSApp.prototype.chooseRow.call(me, __el(), go);
    return [n, __timers.length];`), [0, 1]);
});
check('chooseRow: a row still on screen after go() is cleared', () => {
  assert.deepStrictEqual(choose(`const me = { design: 'elegant' }, a = __el();
    CHCSApp.prototype.chooseRow.call(me, a, go);
    __timers.shift().fn();
    return [n, a.classList.contains('is-chosen'), me._choosing];`), [1, false, false]);
});
```

- [ ] **Step 2: Run them and watch them fail.** Run `node check-ui.js`. Expected: `5 UI check(s) failed`, each with `Cannot read properties of undefined (reading 'call')`.

- [ ] **Step 3: Implement `chooseRow(el, go)` in `app.js`.**
  - Quiet, or any design other than `'elegant'`: call `go()` and return.
  - While `this._choosing` is true: return.
  - Otherwise:
    1. set `this._choosing = true` and add `is-chosen` to `el`;
    2. `setTimeout(..., CHOSEN_BEAT_MS)`; inside the timer, reset `this._choosing = false` first;
    3. return without calling `go` if `!el.isConnected`;
    4. call `go()`;
    5. afterwards remove `is-chosen` if `el.isConnected`.
  - Add a two-line comment saying why the beat exists: the chosen state must be seen before the screen changes.

- [ ] **Step 4: Run the checks.** Run `node check-ui.js` and `node check-data.js`. Expected: `All UI checks passed.` and `All data files clean.`

- [ ] **Step 5: Commit.**

```bash
git add app.js check-ui.js
git commit -m "Add chooseRow: a short chosen beat before a row opens its screen"
```

### Task 2: Route the rows through `chooseRow` and give Duo its question

**Files:**
- Modify: `app.js`:
  - `renderHome()`, category-card `onclick` (line 450) and the Duo banner (lines 458-467);
  - the five mood screens' `mood-pill` and `mood-surprise` buttons (lines 673, 679, 957, 963, 1104, 1110, 1244, 1260, 1678, 1684).
- Modify: `data/i18n.js`: add `'What should we pick together?': 'Wat kiezen we samen?',` directly after `'Duo mode': 'Duo-modus',`.
- Modify: `style.css`: one base rule next to `.duo-banner-text p` (around line 2458).
- Test: `check-ui.js`

**Interfaces:**
- Consumes: `chooseRow(el, go)` from Task 1.
- Produces: the element `<p class="duo-banner-q">` inside `.duo-banner-text`, hidden by default. Task 3 shows it in elegant.

- [ ] **Step 1: Capture the quiet baseline.**
  1. Start the preview (`chcs`, port 8123) and set the window to 375x812. Set `chcs_design` to `quiet` and `chcs_theme` to `light` in localStorage, then reload.
  2. On `/` and on `/food`, record the rect of every `.category-card, .duo-banner, .mood-pill, .mood-surprise` and of each of their element children (rounded `x, y, width, height`).
  3. Save the JSON to `<workspace>/quiet-baseline.json`.

  Expected: a non-empty JSON array per screen (home: 7 rows; food: 6).

- [ ] **Step 2: Write the failing checks** in the "Choosing" section of `check-ui.js`:

```js
check('rows: home, Duo and the five mood screens choose through chooseRow', () => {
  assert.strictEqual((appSrc.match(/onclick="app\.select(Food|Movie|Playlist|Travel|Book)Mood\(/g) || []).length, 0);
  assert.strictEqual((appSrc.match(/onclick="app\.chooseRow\(this, \(\) => app\.select(Food|Movie|Playlist|Travel|Book)Mood\(/g) || []).length, 10);
  assert.ok(appSrc.includes('onclick="app.chooseRow(this, () => app.${showFnFor[c.id]}())"'));
  assert.ok(appSrc.includes('onclick="app.chooseRow(this, () => app.showDuo())"'));
});
check('Duo question: element and Dutch string', () => {
  assert.ok(appSrc.includes(`<p class="duo-banner-q">\${t('What should we pick together?')}</p>`));
  assert.strictEqual(get(`I18N_NL['What should we pick together?']`), 'Wat kiezen we samen?');
});
```

- [ ] **Step 3: Run them and watch them fail.** Run `node check-ui.js`. Expected: `2 UI check(s) failed`. The first fails with `10 !== 0` (ten direct mood handlers today); the second with `The expression evaluated to a falsy value`.

- [ ] **Step 4: Rewrite the handlers.**
  - Each `onclick="app.X(...)"` listed under Files becomes `onclick="app.chooseRow(this, () => app.X(...))"`. Keep the inner call exactly as it was, including `'${m.key}'` and `'surprise'`.
  - On home, the category card's conditional `onclick` keeps its `c.active` condition.
  - The Duo banner's `onclick` moves to `chooseRow` the same way.
  - Add `<p class="duo-banner-q">${t('What should we pick together?')}</p>` after the existing `<p>` in `.duo-banner-text`.
  - Add the i18n entry.
  - In `style.css`, add the base rule `.duo-banner-text .duo-banner-q { display: none; }`.

- [ ] **Step 5: Run the checks.** Run `node check-ui.js` and `node check-data.js`. Expected: `All UI checks passed.` and `All data files clean.`

- [ ] **Step 6: Compare quiet.**
  1. Hard-reload the preview in quiet light at 375px.
  2. Re-measure `/` and `/food` exactly as in Step 1 and diff against `quiet-baseline.json`.
  3. Tap a mood row in quiet: the deck opens with no visible delay.

  Expected: identical JSON, and `getComputedStyle(document.querySelector('.duo-banner-q')).display === 'none'`.

- [ ] **Step 7: Commit.**

```bash
git add app.js data/i18n.js style.css check-ui.js
git commit -m "Choose home, Duo and mood rows through chooseRow; add the Duo question"
```

### Task 3: Elegant styles: question-only rows and the chosen state

**Files:**
- Modify: `style.css`, elegant layer:
  - the grouped-list block, lines 3672-3795;
  - the Duo block, lines 3979-3988;
  - the reduced-motion block, lines 4198-4202.
- Modify: `index.html`: `style.css?v=33` → `?v=34`, `app.js?v=36` → `?v=37`, `data/i18n.js?v=11` → `?v=12`.

**Interfaces:**
- Consumes: the `is-chosen` class from Task 1, and `.duo-banner-q` from Task 2.
- Produces: nothing later tasks consume.

- [ ] **Step 1: Write the failing measurement.**
  1. In the preview, set elegant light at 375x812 and go to `/`.
  2. Run this in the page:

```js
[...document.querySelectorAll('.category-card, .duo-banner')].map(r => {
  const q = r.querySelector('.category-card > p, .duo-banner-q'), tile = r.querySelector('.category-icon, .duo-banner-icon');
  const cs = getComputedStyle(q);
  return [Math.round(r.getBoundingClientRect().height), Math.round(tile.getBoundingClientRect().width),
          cs.fontSize, cs.fontWeight, Math.round(q.getBoundingClientRect().height) <= 24];
})
```

  Expected now (before the CSS): rows of about 62, tile 40, `12px`. Not yet the target.

- [ ] **Step 2: Question-only rows on home** (elegant only).
  - **`.category-card` and `.duo-banner`**
    - padding `8px 14px 8px 12px`; min-height `52px`.
    - The leading tile (`.category-icon`, `.duo-banner-icon`): `--s: 36px`, glyph `21px`.
    - `.category-card` gets `grid-template-areas: "icon title chev"`.
  - **The question line** (`.category-card > p` and `.duo-banner-q`)
    - `grid-area: title`, `display: block`;
    - `16px` DM Sans, weight 400, `letter-spacing: -0.15px`, `line-height: 1.3`, colour `var(--text-primary)`;
    - `white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0`. Also give `.duo-banner-text` `min-width: 0`, or the ellipsis never triggers inside the flex row.
  - **What gets hidden**
    - `.category-card h4` and `.duo-banner-text h4` are visually hidden but readable by screen readers: `position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap;`.
    - `.duo-banner-text p:not(.duo-banner-q)` gets `display: none`.
  - **Hairlines.** `.category-card + .category-card::before` starts at `left: 61px` (12 padding + 36 tile + 13 gap). `.mood-pill` hairlines stay at `65px`.

- [ ] **Step 3: The chosen state** (elegant, light). It applies to `.category-card.is-chosen, .duo-banner.is-chosen, .mood-pill.is-chosen, .mood-surprise.is-chosen`.
  - **The shape**
    - `background: linear-gradient(180deg, #3A2F24 0%, #211C17 100%)`;
    - `border-radius: 20px`;
    - `box-shadow: inset 0 0 0 4px var(--bg-card)`. This draws the 4px inset without a layout shift, and the visible radius comes out at 16px. For `.duo-banner` and `.mood-surprise`, append their existing outer shadow `0 1px 2px rgba(60, 40, 20, 0.06)`.
  - **Text colours**
    - `.category-card p`, `.duo-banner-q` and `.mood-pill-label` (including `.mood-pill.active .mood-pill-label`): `#FFF8F0`.
    - `.mood-pill-desc`: `#BFAF98`.
  - **The tile leaves**
    - The tile wrappers (`.category-icon`, `.duo-banner-icon`, `.mood-pill-emoji`) go to `width: 0; opacity: 0; transform: scale(0.4)`.
    - The row's `column-gap` (or `gap` on the flex `.duo-banner`) goes to `0`.
    - Give `.mood-pill-emoji` an explicit `width: 40px` in elegant so the width can animate.
  - **Transitions** on the wrappers: `width 0.28s cubic-bezier(0.3, 0.8, 0.3, 1), opacity 0.18s ease, transform 0.22s ease`. On the rows, add `column-gap 0.28s` and `gap 0.28s` next to the existing transition.
  - **The check**
    - The trailing `::after` swaps its chevron mask for the check, at `15px` square with `background: #D9B66A`, animated by a `chosen-check` keyframe (`0.22s ease-out`, from `opacity: 0; transform: scale(0.4)`).
    - `.duo-banner` has no `::after` today: hide its `.mode-arrow` and give it the same `::after`, with `content: ''` and `flex-shrink: 0`.
    - The check mask is exact copy:
      `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='none' stroke='%23000' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round' d='m4.5 12.5 4.8 4.8L19.5 7'/%3E%3C/svg%3E")`
  - **Hairlines.** Hide the chosen row's own `::before` and that of the row right after it.
  - **Hover.** Must not repaint the fill: `.is-chosen:hover` keeps the gradient.

- [ ] **Step 4: Dark and reduced motion.**
  - **Dark** (`[data-design="elegant"][data-theme="dark"]`): the chosen fill becomes `var(--text-primary)`, the texts `var(--bg)`, `.mood-pill-desc` `#6B6359`, and the check `#A07A2C`.
  - **Reduced motion:** inside the existing `prefers-reduced-motion` block, the chosen rows and their tile wrappers get `transition: none`, and the check gets `animation: none`.

- [ ] **Step 5: Bump the versions** in `index.html` as listed under Files.

- [ ] **Step 6: Measure.**
  1. Hard-reload and run the Step 1 snippet again on `/` at 375px, then at 320px. Expected for all 7 rows: `[52, 36, '16px', '400', true]`.
  2. To check the chosen state, run `document.querySelectorAll('.category-card')[1].classList.add('is-chosen')`.
     - After 400ms, its `.category-icon` width is `0`.
     - `getComputedStyle(row).backgroundImage` contains `rgb(58, 47, 36)`.
  3. Repeat in dark: `backgroundColor` is `rgb(240, 235, 228)`.
  4. On `/food`, tap a mood row for real: the espresso row appears, the tile leaves, the check comes in, and the deck opens about a quarter second later. Press back on home during the beat: home stays.
  5. `read_console_messages` shows no app errors.

- [ ] **Step 7: Compare quiet.** Re-run Task 2, Step 6 against `quiet-baseline.json`. Expected: identical.

- [ ] **Step 8: Run the checks and commit.** Run `node check-ui.js` and `node check-data.js` (expected as in the Global Constraints), then:

```bash
git add style.css index.html
git commit -m "Elegant: question-only rows on home and a chosen state without the tile"
```

### Task 4: Document it

**Files:**
- Modify: `CLAUDE.md`, in the elegant vocabulary list (the "Grouped lists" bullet, line 108).

- [ ] **Step 1: Update the docs.**
  - Rewrite the "Grouped lists" bullet so it says three things:
    - Browse rows on home show only the question (36px tile, 52px rows), with the name kept in the markup for quiet and screen readers;
    - Duo's elegant question is `.duo-banner-q`;
    - rows on home and the five mood screens choose through `chooseRow(el, go)`, which in elegant shows `is-chosen` (espresso, tile gone, gold check) for `CHOSEN_BEAT_MS` before navigating, and in quiet navigates at once.
  - Add `chooseRow` to the "Key rendering methods" table only if it fits there. Otherwise one sentence in the bullet is enough.

- [ ] **Step 2: Check for em-dashes and run the checks.**

  Run:
  1. `grep -c $'\xe2\x80\x94' CLAUDE.md docs/superpowers/plans/2026-12-04-home-question-rows.md app.js style.css check-ui.js data/i18n.js`
  2. `node check-ui.js`
  3. `node check-data.js`

  Expected: every count `0`, `All UI checks passed.`, `All data files clean.`

- [ ] **Step 3: Commit.**

```bash
git add CLAUDE.md
git commit -m "Document question-only rows and the chosen beat"
```
