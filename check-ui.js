// CHCS UI logic check
// Usage: node check-ui.js
// Loads the data files, glyphs.js and app.js into one sandbox without booting
// the app, then checks the small pure helpers the templates are built from.
// Exits non-zero when a check fails.

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const FILES = [
  'data/i18n.js', 'data/meals.js', 'data/movies.js', 'data/travel.js',
  'data/playlists.js', 'data/books.js', 'glyphs.js', 'app.js',
];

// Only what app.js reads at its top level. The app itself is never constructed.
const ctx = vm.createContext({
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  navigator: { language: 'en' },
  console,
});

for (const file of FILES) {
  let code = fs.readFileSync(path.join(__dirname, file), 'utf8');
  if (file === 'app.js') code = code.replace(/^const app = new CHCSApp\(\);\s*$/m, '');
  vm.runInContext(code, ctx, { filename: file });
}

// Evaluates an expression in the sandbox. Objects and arrays come back as plain
// copies, because values from another realm never deep-equal local literals.
function get(expr) {
  const v = vm.runInContext(expr, ctx);
  return v !== null && typeof v === 'object' ? JSON.parse(JSON.stringify(v)) : v;
}

const failures = [];
function check(name, fn) {
  try { fn(); } catch (e) { failures.push(`${name}\n    ${String(e.message).split('\n').join('\n    ')}`); }
}

// ── Glyphs ────────────────────────────────────────────────
check('glyph: unknown name gives empty string', () => assert.strictEqual(get(`glyph('nope')`), ''));
check('glyph: wraps a known body', () => {
  get(`GLYPHS.__probe = '<path d="M0 0h24"/>'`);
  const s = get(`glyph('__probe', 16, 'x')`);
  assert.ok(s.startsWith('<svg class="glyph x"'));
  assert.ok(s.includes('viewBox="0 0 24 24"') && s.includes('aria-hidden="true"'));
  assert.ok(s.includes('width="16" height="16"') && s.includes('<path d="M0 0h24"/>'));
  assert.ok(!get(`glyph('__probe')`).includes('width='));
  get(`delete GLYPHS.__probe`);
});

const REQUIRED_GLYPHS = [
  // categories (keys equal the CATEGORIES ids)
  'food', 'movies', 'music', 'books', 'travel', 'other',
  // moods
  'food-lazy', 'food-normal', 'food-adventurous', 'food-light', 'food-meaty',
  'movies-chill', 'movies-intense', 'movies-think', 'movies-laugh', 'movies-short',
  'music-chill', 'music-energy', 'music-focus', 'music-melancholy',
  'books-gripping', 'books-funny', 'books-fantasy', 'books-moving', 'books-non-fiction',
  'travel-culture', 'travel-adventure', 'travel-unwind', 'travel-romance', 'travel-cozy',
  // states
  'calendar', 'people',
  // navigation
  'home', 'search', 'heart', 'heart-fill', 'person', 'sun', 'moon', 'chevron-left', 'chevron-right',
  // utility
  'close', 'check', 'copy', 'share', 'refresh', 'edit', 'phone', 'info', 'code', 'mail',
  'external', 'plus', 'arrow-right', 'clock',
];
check('glyphs: full set present and non-empty', () => {
  const missing = REQUIRED_GLYPHS.filter(k => !get(`(GLYPHS[${JSON.stringify(k)}] || '').trim()`));
  assert.deepStrictEqual(missing, []);
});

// ── Icons in the templates ────────────────────────────────
const appSrc = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
const htmlSrc = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
check('icons: no inline <svg> left in app.js or index.html', () => {
  assert.strictEqual((appSrc.match(/<svg/g) || []).length, 0);
  assert.strictEqual((htmlSrc.match(/<svg/g) || []).length, 0);
});
check('icons: every referenced glyph exists', () => {
  const names = [...appSrc.matchAll(/glyph\('([^']+)'/g), ...htmlSrc.matchAll(/data-glyph="([^"]+)"/g)].map(m => m[1]);
  assert.deepStrictEqual(names.filter(n => !get(`!!GLYPHS[${JSON.stringify(n)}]`)), []);
});

// ── Materials ─────────────────────────────────────────────
check('tile: markup', () => {
  assert.ok(get(`CHCSApp.tile('movies', 'movies-think')`).startsWith('<span class="tile" data-cat="movies"><svg'));
  assert.ok(get(`CHCSApp.tile('food', 'food', 'lg')`).startsWith('<span class="tile tile-lg" data-cat="food">'));
});
check('FAV_CATEGORY maps favourite types to categories', () => {
  assert.deepStrictEqual(get('FAV_CATEGORY'), { food: 'food', movie: 'movies', book: 'books', travel: 'travel' });
});

// ── Moods ─────────────────────────────────────────────────
const EXPECTED_MOODS = {
  food: ['lazy', 'normal', 'adventurous', 'light', 'meaty'],
  movies: ['chill', 'intense', 'think', 'laugh', 'short'],
  music: ['chill', 'energy', 'focus', 'melancholy'],
  books: ['gripping', 'funny', 'fantasy', 'moving', 'non-fiction'],
  travel: ['culture', 'adventure', 'unwind', 'romance', 'cozy'],
};
check('moods: keys and glyphs', () => {
  for (const [cat, keys] of Object.entries(EXPECTED_MOODS)) {
    const opts = get(`MOOD_OPTIONS[${JSON.stringify(cat)}]`);
    assert.deepStrictEqual(opts.map(o => o.key), keys);
    for (const o of opts) { assert.strictEqual(o.glyph, `${cat}-${o.key}`); assert.ok(get(`!!GLYPHS[${JSON.stringify(o.glyph)}]`)); }
  }
});

// ── Swipe cards ───────────────────────────────────────────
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

// ── Saved ─────────────────────────────────────────────────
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
check('_savedItems skips unknown and inherited types', () => {
  // A hand-edited store or a crafted sync code can carry any key; Saved must
  // still paint the valid ones instead of throwing.
  const keys = ['constructor:x', 'toString:y', 'nope:z', 'food:meal-001', 'book:book-999999'];
  const r = get(`CHCSApp.prototype._savedItems.call({ favorites: new Set(${JSON.stringify(keys)}) }).map(f => f.type + ':' + f.item.id)`);
  assert.deepStrictEqual(r, ['food:meal-001']);
});

// ── Account ───────────────────────────────────────────────
check('avatarHTML: initial, or the person glyph without a name', () => {
  assert.strictEqual(get(`CHCSApp.avatarHTML('steven')`), 'S');
  assert.strictEqual(get(`CHCSApp.avatarHTML('<b')`), '&lt;');
  assert.ok(get(`CHCSApp.avatarHTML('')`).startsWith('<svg class="glyph"'));
  assert.ok(get(`CHCSApp.avatarHTML(null)`).startsWith('<svg class="glyph"'));
});

// ── Choosing ──────────────────────────────────────────────
// Fake timers and a fake row, so chooseRow's beat can be stepped by hand.
vm.runInContext(`
  var __timers = [];
  setTimeout = (fn, ms) => { __timers.push({ fn, ms }); return __timers.length; };
  function __el() {
    const s = new Set();
    return { isConnected: true, classList: { add: c => s.add(c), remove: c => s.delete(c), contains: c => s.has(c) } };
  }
`, ctx);
const choose = (body) => get(`(() => { __timers.length = 0; let n = 0; const go = () => n++; ${body} })()`);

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
check('rows: home, Duo and the five mood screens choose through chooseRow', () => {
  assert.strictEqual((appSrc.match(/onclick="app\.select(Food|Movie|Playlist|Travel|Book)Mood\(/g) || []).length, 0);
  assert.strictEqual((appSrc.match(/onclick="app\.chooseRow\(this, \(\) => app\.select(Food|Movie|Playlist|Travel|Book)Mood\(/g) || []).length, 10);
  assert.ok(appSrc.includes('onclick="app.chooseRow(this, () => app.${showFnFor[c.id]}())"'));
  assert.ok(appSrc.includes('onclick="app.chooseRow(this, () => app.showDuo())"'));
});
check('Duo question: element and Dutch string', () => {
  assert.ok(appSrc.includes(`<p class="duo-banner-q">\${t('What shall we pick together?')}</p>`));
  assert.strictEqual(get(`I18N_NL['What shall we pick together?']`), 'Wat kiezen we samen?');
});

// ── Duo ───────────────────────────────────────────────────
check('_duoConfig: no arrow parameter named t, which would shadow t()', () => {
  const src = get(`CHCSApp.prototype._duoConfig.toString()`);
  assert.deepStrictEqual(src.match(/\bt\s*=>|[(,]\s*t\s*[,)]\s*=>/g) || [], []);
});

// ── Shopping checklist ────────────────────────────────────
// A fake checklist in a fake document, so toggleCheck and clearChecklist can
// run without a browser. It answers only the selectors the checklist uses.
vm.runInContext(`
  function __checklist(names, ticked) {
    const list = { count: { textContent: '' }, clear: { hidden: false }, items: [] };
    for (const name of names) {
      const s = new Set(ticked.includes(name) ? ['checked'] : []);
      list.items.push({ name, closest: sel => sel === '.shopping-checklist' ? list : null, classList: {
        add: c => s.add(c), remove: c => s.delete(c), contains: c => s.has(c),
        toggle: c => s.has(c) ? !s.delete(c) : !!s.add(c) } });
    }
    const all = sel => sel === '.checklist-item' ? list.items
      : sel === '.checklist-item.checked' ? list.items.filter(e => e.classList.contains('checked'))
      : sel === '.shopping-checklist' ? [list] : [];
    list.querySelector = sel => sel === '.checklist-count' ? list.count : sel === '.checklist-clear' ? list.clear : null;
    list.querySelectorAll = all;
    document = { querySelector: sel => list.items.find(e => sel === '[data-item="' + e.name + '"]') || null, querySelectorAll: all };
    CSS = { escape: s => s };
    const app = Object.create(CHCSApp.prototype);
    app.checkedItems = new Set(ticked);
    return { list, app };
  }
`, ctx);

check('checklist: ticking follows the count and the clear button in place', () => {
  assert.deepStrictEqual(get(`(() => {
    const { list, app } = __checklist(['eggs', 'milk', 'rice'], ['eggs']);
    const seen = [];
    for (const item of ['milk', 'eggs', 'milk']) { app.toggleCheck(item); seen.push([list.count.textContent, list.clear.hidden]); }
    return seen;
  })()`), [['2/3', false], ['1/3', false], ['0/3', true]]);
});
check('checklist: Uncheck all resets the count and hides itself', () => {
  assert.deepStrictEqual(get(`(() => {
    const { list, app } = __checklist(['eggs', 'milk'], ['eggs', 'milk']);
    app.clearChecklist();
    return [list.count.textContent, list.clear.hidden, app.checkedItems.size];
  })()`), ['0/2', true, 0]);
});
check('checklist: the clear button is always there, hidden at zero', () => {
  const html = (ticked) => get(`(() => { const a = Object.create(CHCSApp.prototype); a.checkedItems = new Set(${JSON.stringify(ticked)}); return a._checklistHTML(['eggs', 'milk']); })()`);
  assert.ok(html([]).includes('<button class="checklist-clear" hidden'));
  assert.ok(html([]).includes('<span class="checklist-count">0/2</span>'));
  assert.ok(html(['milk']).includes('<button class="checklist-clear" onclick'));
});

// ── Styles ────────────────────────────────────────────────
const cssSrc = fs.readFileSync(path.join(__dirname, 'style.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
// Innermost rules only: a rule inside @media comes back without its wrapper.
const cssRules = (src) => [...src.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  .map(m => ({ sels: m[1].split(',').map(s => s.trim()), body: m[2] }));
// The bodies of every @media block whose query matches.
function mediaBlocks(src, query) {
  const out = [];
  for (let i = src.indexOf('@media'); i !== -1; i = src.indexOf('@media', i + 1)) {
    const open = src.indexOf('{', i);
    if (!query.test(src.slice(i, open))) continue;
    let depth = 1, j = open + 1;
    for (; depth && j < src.length; j++) depth += src[j] === '{' ? 1 : src[j] === '}' ? -1 : 0;
    out.push(src.slice(open + 1, j - 1));
  }
  return out;
}

check('route planner input: 16px wherever it is sized, so iOS does not zoom on focus', () => {
  const sized = cssRules(cssSrc).filter(r => r.sels.some(s => s.includes('.travel-from-input') && !s.includes('::')) && /font-size/.test(r.body));
  assert.ok(sized.length > 0, 'no rule sizes .travel-from-input');
  assert.deepStrictEqual(sized.filter(r => !/font-size\s*:\s*16px\s*(;|$)/.test(r.body)).map(r => r.sels.join(', ')), []);
});
check('reduced motion: every view appears without the fade, in both designs', () => {
  const rules = mediaBlocks(cssSrc, /prefers-reduced-motion:\s*reduce/).flatMap(cssRules);
  assert.ok(rules.some(r => r.sels.includes('.view') && /animation\s*:\s*none\s*!important/.test(r.body)),
    'no `.view { animation: none !important }` under prefers-reduced-motion');
});

// ── Result pages ──────────────────────────────────────────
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
  // A Windows checkout has CRLF line endings; the method's end is found on LF.
  const src = appSrc.replace(/\r\n/g, '\n');
  for (const [name, call] of Object.entries(pages)) {
    const start = src.indexOf(`  _render${name}Result(`);
    const body = src.slice(start, src.indexOf('\n  }\n', start));
    const at = s => body.indexOf(s);
    assert.ok(at('<section class="view result-view"') > 0, name + ': section class');
    assert.strictEqual(body.split('CHCSApp.cover(').length, 2, name + ': one cover');
    assert.strictEqual(body.split('<div class="result-sheet">').length, 2, name + ': one sheet');
    assert.ok(at('this._backBtn(') < at(call) && at(call) < at('<div class="result-sheet"><span class="sheet-grab" aria-hidden="true"></span>'), name + ': order');
    assert.ok(at('class="result-sheet"') < at('class="result-actions"'), name + ': actions inside the sheet');
    assert.ok(/<\/div>\s*<\/section>`/.test(body), name + ': sheet closes the section');
  }
});
// A result page is taller than the screen now, so it must not inherit the
// scroll of the list it was opened from, or the cover is already gone.
check('_go: a new screen starts at the top, the same screen keeps its scroll', () => {
  assert.deepStrictEqual(get(`(() => {
    const calls = [];
    Object.assign(globalThis, {
      location: { pathname: '/search', origin: 'http://x' },
      history: { pushState: (s, title, p) => { location.pathname = p; } },
      document: { querySelector: () => null },
      scrollTo: (x, y) => calls.push([x, y]),
    });
    try {
      const me = Object.create(CHCSApp.prototype); me._path = '/search';
      me._go('/search', 'Search');
      const same = calls.length;
      me._go('/book/book-001', 'A book');
      return [same, calls];
    } finally { for (const k of ['location', 'history', 'document', 'scrollTo']) delete globalThis[k]; }
  })()`), [0, [[0, 0]]]);
});
check('_renderOtherResult: the decision starts at the top', () => {
  assert.deepStrictEqual(get(`(() => {
    const calls = [];
    globalThis.scrollTo = (x, y) => calls.push([x, y]);
    try {
      const me = Object.create(CHCSApp.prototype);
      me.recordChoice = () => {}; me._addHistory = () => {};
      Object.defineProperty(me, '_screen', { value: { set innerHTML(v) {} } });
      me._renderOtherResult('Pizza');
      return calls;
    } finally { delete globalThis.scrollTo; }
  })()`), [[0, 0]]);
});
check('reduced motion: an elegant result page neither fades nor rises', () => {
  // Every reduced-motion block, not just the first: the base styles hold one too.
  const body = mediaBlocks(cssSrc, /prefers-reduced-motion:\s*reduce/).join('\n');
  // The fade is an inline style on the section, so only !important stops it.
  assert.ok(/\[data-design="elegant"\] \.result-view \{ animation: none !important; \}/.test(body), 'the section fade');
  assert.ok(body.includes('[data-design="elegant"] .result-sheet { animation: none; }'), 'the sheet rise');
});

// ── Report ────────────────────────────────────────────────
if (failures.length) {
  console.log(`${failures.length} UI check(s) failed:\n`);
  for (const f of failures) console.log(`  ✗ ${f}`);
  process.exit(1);
}
console.log('All UI checks passed.');
