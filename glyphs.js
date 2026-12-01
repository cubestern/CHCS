// ============================================================
// CHCS glyph set
// ============================================================
// One icon language for the whole app: a 24-unit grid with a 2-unit safe
// margin and rounded joins. Category and mood glyphs are filled shapes (they
// sit in porcelain tiles); small navigation and utility glyphs may be outlines
// at about 1.8 stroke, carried on their own elements.
//
// Each value is the inner SVG markup only; glyph() wraps it. The markup is
// inline on purpose: html2canvas renders <use href> sprites unreliably.

// Outline attributes for stroked parts. The <svg> itself fills with currentColor.
const _O = 'fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';

const _HEART = 'M12 20.6c-.3 0-.6-.1-.8-.3C6.9 16.8 3 13.6 3 9.4 3 6.4 5.3 4 8.2 4c1.6 0 2.9.7 3.8 1.9C12.9 4.7 14.2 4 15.8 4 18.7 4 21 6.4 21 9.4c0 4.2-3.9 7.4-8.2 10.9-.2.2-.5.3-.8.3z';
const _LAUGH = '<path fill-rule="evenodd" d="M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 1 0 0-19zM7.7 9.6a1.3 1.6 0 1 0 2.6 0 1.3 1.6 0 1 0-2.6 0zm6 0a1.3 1.6 0 1 0 2.6 0 1.3 1.6 0 1 0-2.6 0zM7.2 13.3h9.6c-.3 2.7-2.3 4.6-4.8 4.6s-4.5-1.9-4.8-4.6z"/>';
const _DICE = '<path fill-rule="evenodd" d="M6.5 3h11A3.5 3.5 0 0 1 21 6.5v11a3.5 3.5 0 0 1-3.5 3.5h-11A3.5 3.5 0 0 1 3 17.5v-11A3.5 3.5 0 0 1 6.5 3zM7 8.5a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0zm7 0a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0zM10.5 12a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0zM7 15.5a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0zm7 0a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0z"/>';

const GLYPHS = {
  // ── Categories ──────────────────────────────────────────
  food: '<rect x="5.5" y="2" width="1.6" height="7.5" rx=".8"/><rect x="8.2" y="2" width="1.6" height="7.5" rx=".8"/><rect x="10.9" y="2" width="1.6" height="7.5" rx=".8"/><path d="M5.5 8.5h7v.6c0 1.4-.9 2.6-2.2 3V21a1.3 1.3 0 0 1-2.6 0v-8.9c-1.3-.4-2.2-1.6-2.2-3z"/><path d="M18.2 2.2c-2.3 1-3.6 3.6-3.6 6.9v4.4h2.3V21a1.3 1.3 0 0 0 2.6 0V3.1c0-.7-.7-1.2-1.3-.9z"/>',
  movies: '<path fill-rule="evenodd" d="M5.5 3h13A2.5 2.5 0 0 1 21 5.5v13a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5v-13A2.5 2.5 0 0 1 5.5 3zM5 6v2h2V6zm0 5v2h2v-2zm0 5v2h2v-2zm12-10v2h2V6zm0 5v2h2v-2zm0 5v2h2v-2zM9.5 5.5h5a.5.5 0 0 1 .5.5v12a.5.5 0 0 1-.5.5h-5a.5.5 0 0 1-.5-.5V6a.5.5 0 0 1 .5-.5z"/>',
  music: '<circle cx="7.5" cy="17.5" r="3"/><circle cx="16.5" cy="15.5" r="3"/><path d="M8.5 17.5V6.3l11-2.7v11.9h-2V8.1l-7 1.7v7.7z"/>',
  books: '<path d="M11.2 6.4C9.5 4.9 7.3 4.2 4.4 4.2c-.8 0-1.4.6-1.4 1.4v11.6c0 .8.6 1.4 1.4 1.4 2.9 0 4.9.6 6.8 2.1z"/><path d="M12.8 6.4c1.7-1.5 3.9-2.2 6.8-2.2.8 0 1.4.6 1.4 1.4v11.6c0 .8-.6 1.4-1.4 1.4-2.9 0-4.9.6-6.8 2.1z"/>',
  travel: '<path transform="translate(.5 0)" d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/>',
  other: _DICE,

  // ── Food moods ──────────────────────────────────────────
  'food-lazy': `<path d="M20.2 14.6A8.6 8.6 0 0 1 9.4 3.8a.6.6 0 0 0-.8-.7A9.2 9.2 0 1 0 20.9 15.4a.6.6 0 0 0-.7-.8z"/><path ${_O} stroke-width="1.7" d="M15.5 3.5h4l-4 4.5h4"/>`,
  'food-normal': `<path d="M3.2 11.5h17.6c.5 0 .8.4.8.8-.2 3.8-2.9 6.9-6.5 7.8l-.3.9c-.1.4-.5.7-1 .7h-3.6c-.5 0-.9-.3-1-.7l-.3-.9C5.3 19.2 2.6 16.1 2.4 12.3c0-.4.3-.8.8-.8z"/><path ${_O} stroke-width="1.7" d="M8.2 3.5c-.9.9-.9 1.9 0 2.8s.9 1.9 0 2.8M12 3.5c-.9.9-.9 1.9 0 2.8s.9 1.9 0 2.8M15.8 3.5c-.9.9-.9 1.9 0 2.8s.9 1.9 0 2.8"/>`,
  'food-adventurous': '<path d="M10 3.5c.3 0 .5.2.6.5l1.1 3.7a5 5 0 0 0 3.4 3.4l3.7 1.1c.6.2.6 1 0 1.2l-3.7 1.1a5 5 0 0 0-3.4 3.4L10.6 21.6c-.2.6-1 .6-1.2 0l-1.1-3.7a5 5 0 0 0-3.4-3.4l-3.7-1.1c-.6-.2-.6-1 0-1.2l3.7-1.1a5 5 0 0 0 3.4-3.4L9.4 4c.1-.3.3-.5.6-.5z"/><path d="M18.5 1.8c.2 0 .3.1.4.3l.4 1.3c.2.6.6 1 1.2 1.2l1.3.4c.4.1.4.6 0 .7l-1.3.4c-.6.2-1 .6-1.2 1.2l-.4 1.3c-.1.4-.6.4-.7 0l-.4-1.3c-.2-.6-.6-1-1.2-1.2l-1.3-.4c-.4-.1-.4-.6 0-.7l1.3-.4c.6-.2 1-.6 1.2-1.2l.4-1.3c0-.2.2-.3.3-.3z"/>',
  'food-light': '<path fill-rule="evenodd" d="M20.3 3.2c.3 0 .5.2.5.5.1 4.2-.7 8.6-3.3 11.6-2.3 2.6-5.6 3.6-8.9 3.1l-3.3 3.3a1 1 0 1 1-1.4-1.4l3.3-3.3c-.6-3.6.5-7.1 3.3-9.6 2.8-2.6 6.3-4.1 9.8-4.2zM16 7.2a.9.9 0 0 0-1.2 0l-6.3 6.3a.9.9 0 1 0 1.3 1.3L16 8.5a.9.9 0 0 0 0-1.3z"/>',
  'food-meaty': '<path fill-rule="evenodd" d="M12.6 2.2c-.4-.3-1-.1-1 .4-.3 2.6-1.6 4.4-3.1 6.1C7 10.4 5.5 12.2 5.5 14.9a6.5 6.5 0 0 0 13 0c0-2.4-1-4.4-2.3-5.7-.4-.4-1-.1-1 .4-.1 1.1-.6 2-1.3 2.6-.1-3.7-.9-7.4-1.3-10zM12 21.2a2.8 2.8 0 0 1-2.8-2.8c0-1.8 1.6-2.6 2.3-4.4.1-.3.5-.3.6 0 .8 1.5 2.7 2.6 2.7 4.4a2.8 2.8 0 0 1-2.8 2.8z"/>',

  // ── Movie moods ─────────────────────────────────────────
  'movies-chill': '<path d="M5.2 10.2c-.4-1.6.6-3.2 2.2-3.4.3-2 2-3.5 4-3.4 1.3 0 2.4.7 3 1.7 1.8-.4 3.6.8 3.8 2.6 1.1.4 1.6 1.5 1.3 2.5z"/><path d="M4.8 11H9l.8 10H8.3c-.5 0-.9-.4-1-.9z"/><path d="M9.9 11h4.2l-.8 10h-2.6z"/><path d="M15 11h4.2l-2.5 9.1c-.1.5-.5.9-1 .9h-1.5z"/>',
  'movies-intense': '<path stroke="currentColor" stroke-width="1.2" stroke-linejoin="round" d="M12 2.4l2.1 3 3.5-1.2v3.7l3.5 1.1-2.2 3 2.2 3-3.5 1.1v3.7l-3.5-1.2-2.1 3-2.1-3-3.5 1.2v-3.7L2.9 15l2.2-3-2.2-3 3.5-1.1V4.2l3.5 1.2z"/>',
  'movies-think': '<path d="M12 2.3a7.3 7.3 0 0 0-4.3 13.2c.6.5 1.1 1.2 1.1 2v.3h6.4v-.3c0-.8.5-1.5 1.1-2A7.3 7.3 0 0 0 12 2.3z"/><rect x="8.8" y="18.6" width="6.4" height="1.5" rx=".75"/><path d="M9.9 20.9h4.2c-.2.9-1 1.5-2.1 1.5s-1.9-.6-2.1-1.5z"/>',
  'movies-laugh': _LAUGH,
  'movies-short': '<path fill-rule="evenodd" d="M12 5.5a8 8 0 1 0 0 16 8 8 0 1 0 0-16zm0 2.9c.5 0 .9.4.9.9v4.4a.9.9 0 0 1-1.8 0V9.3c0-.5.4-.9.9-.9z"/><rect x="9.8" y="2" width="4.4" height="2.2" rx="1.1"/><rect x="11.2" y="3.5" width="1.6" height="2.5"/><rect x="17.3" y="6.1" width="2.4" height="1.8" rx=".7" transform="rotate(45 18.5 7)"/>',

  // ── Music moods ─────────────────────────────────────────
  'music-chill': `<path d="M4 10h12v5.5a4.5 4.5 0 0 1-4.5 4.5h-3A4.5 4.5 0 0 1 4 15.5z"/><path ${_O} stroke-width="1.9" d="M16 11.6h1.1a2.5 2.5 0 0 1 0 5H16"/><path ${_O} stroke-width="1.6" d="M7.5 3.3c-.8.8-.8 1.6 0 2.4s.8 1.6 0 2.4M10 3.3c-.8.8-.8 1.6 0 2.4s.8 1.6 0 2.4M12.5 3.3c-.8.8-.8 1.6 0 2.4s.8 1.6 0 2.4"/>`,
  'music-energy': '<path d="M13.4 2.3 4.6 13.3c-.4.5 0 1.2.6 1.2H11l-1.2 7c-.1.6.6.9 1 .4l8.8-11c.4-.5 0-1.2-.6-1.2H13l1.2-7c.1-.6-.6-.9-1-.4z"/>',
  'music-focus': '<path fill-rule="evenodd" d="M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 1 0 0-19zm0 2.2a7.3 7.3 0 1 1 0 14.6 7.3 7.3 0 1 1 0-14.6zm0 2.1a5.2 5.2 0 1 0 0 10.4 5.2 5.2 0 1 0 0-10.4zm0 2.1a3.1 3.1 0 1 1 0 6.2 3.1 3.1 0 1 1 0-6.2zm0 1.8a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 1 0 0-2.6z"/>',
  'music-melancholy': `<path d="M6.8 13.5h10.6a3.6 3.6 0 0 0 .3-7.2A5.6 5.6 0 0 0 6.9 7.8a2.9 2.9 0 0 0-.1 5.7z"/><path ${_O} stroke-width="1.8" d="M8.6 16.3 7.4 19.6M12.6 16.3l-1.2 3.3M16.6 16.3l-1.2 3.3"/>`,

  // ── Book moods ──────────────────────────────────────────
  'books-gripping': '<path fill-rule="evenodd" d="M12 5.5c-4.7 0-8.2 3.1-9.6 5.9a1.3 1.3 0 0 0 0 1.2c1.4 2.8 4.9 5.9 9.6 5.9s8.2-3.1 9.6-5.9a1.3 1.3 0 0 0 0-1.2c-1.4-2.8-4.9-5.9-9.6-5.9zm0 2.3a4.2 4.2 0 1 0 0 8.4 4.2 4.2 0 1 0 0-8.4zm0 1.8a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 1 1 0-4.8z"/>',
  'books-funny': _LAUGH,
  'books-fantasy': '<rect x="6.5" y="9.9" width="3" height="12.2" rx="1.5" transform="rotate(45 8 16)"/><path d="M15.8 2.4c.5 3.3 2.9 5.7 6.2 6.2-3.3.5-5.7 2.9-6.2 6.2-.5-3.3-2.9-5.7-6.2-6.2 3.3-.5 5.7-2.9 6.2-6.2z"/><path d="M5.8 3c.25 1.3 1.2 2.25 2.5 2.5-1.3.25-2.25 1.2-2.5 2.5-.25-1.3-1.2-2.25-2.5-2.5 1.3-.25 2.25-1.2 2.5-2.5z"/>',
  'books-moving': '<path d="M12 2.8c-.3 0-.6.2-.8.5C9.4 6 5.5 11 5.5 14.6a6.5 6.5 0 0 0 13 0c0-3.6-3.9-8.6-5.7-11.3-.2-.3-.5-.5-.8-.5z"/>',
  'books-non-fiction': '<path fill-rule="evenodd" d="M10.5 3.5a7 7 0 1 0 0 14 7 7 0 1 0 0-14zm0 2.6a4.4 4.4 0 1 1 0 8.8 4.4 4.4 0 1 1 0-8.8z"/><rect x="15.9" y="13.6" width="3.2" height="8" rx="1.6" transform="rotate(-45 17.5 17.6)"/>',

  // ── Travel moods ────────────────────────────────────────
  'travel-culture': '<path d="M11.5 2.6 3.3 7a1 1 0 0 0 .5 1.9h16.4a1 1 0 0 0 .5-1.9l-8.2-4.4a1 1 0 0 0-1 0z"/><rect x="4.9" y="10.1" width="2.2" height="7.4" rx=".6"/><rect x="8.9" y="10.1" width="2.2" height="7.4" rx=".6"/><rect x="12.9" y="10.1" width="2.2" height="7.4" rx=".6"/><rect x="16.9" y="10.1" width="2.2" height="7.4" rx=".6"/><rect x="3" y="18.5" width="18" height="2.4" rx=".8"/>',
  'travel-adventure': '<path d="M8.7 4.9c.4-.6 1.3-.6 1.7 0l4.4 7.1 1.4-2.2c.4-.6 1.3-.6 1.7 0l4.1 7c.6 1-.1 2.3-1.3 2.3H3.3c-1.2 0-1.9-1.3-1.3-2.3z"/>',
  'travel-unwind': '<g transform="rotate(-14 12 13)"><path d="M12 3C7.3 3 3.5 6.5 3 11h18c-.5-4.5-4.3-8-9-8z"/><rect x="11.1" y="10" width="1.8" height="10.2" rx=".9"/></g><rect x="4" y="19.6" width="16" height="1.8" rx=".9"/>',
  'travel-romance': `<path transform="translate(.6 3.4) scale(.8)" d="${_HEART}"/><path d="M18.5 2c.2 1.6 1.4 2.8 3 3-1.6.2-2.8 1.4-3 3-.2-1.6-1.4-2.8-3-3 1.6-.2 2.8-1.4 3-3z"/>`,
  'travel-cozy': '<path fill-rule="evenodd" d="M11.2 3.3a1.2 1.2 0 0 1 1.6 0l8 7c.5.5.2 1.3-.5 1.3H19v7.9c0 .8-.6 1.5-1.4 1.5H6.4c-.8 0-1.4-.7-1.4-1.5v-7.9H3.7c-.7 0-1-.8-.5-1.3zM12 18.2c-1.9-1.4-3-2.5-3-3.9 0-1 .7-1.8 1.6-1.8.6 0 1.1.3 1.4.8.3-.5.8-.8 1.4-.8.9 0 1.6.8 1.6 1.8 0 1.4-1.1 2.5-3 3.9z"/><rect x="15.6" y="4" width="2.4" height="5" rx=".5"/>',

  // ── States ──────────────────────────────────────────────
  calendar: '<path fill-rule="evenodd" d="M7 2.5c.6 0 1 .4 1 1V5h8V3.5a1 1 0 1 1 2 0V5h.5A2.5 2.5 0 0 1 21 7.5v11a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5v-11A2.5 2.5 0 0 1 5.5 5H6V3.5c0-.6.4-1 1-1zM5 10v8.5c0 .3.2.5.5.5h13c.3 0 .5-.2.5-.5V10z"/><rect x="7" y="12" width="2.4" height="2.2" rx=".5"/><rect x="10.8" y="12" width="2.4" height="2.2" rx=".5"/><rect x="14.6" y="12" width="2.4" height="2.2" rx=".5"/><rect x="7" y="15.6" width="2.4" height="2.2" rx=".5"/><rect x="10.8" y="15.6" width="2.4" height="2.2" rx=".5"/>',
  people: '<circle cx="9" cy="8" r="3.6"/><path d="M2.5 18.6c0-3 2.9-5.2 6.5-5.2s6.5 2.2 6.5 5.2c0 .8-.6 1.4-1.4 1.4H3.9c-.8 0-1.4-.6-1.4-1.4z"/><circle cx="16.6" cy="8.6" r="2.9"/><path d="M17.2 13.3c2.6.3 4.5 2.2 4.5 4.6 0 .6-.5 1.1-1.1 1.1H17c.1-.4.1-.8.1-1.2 0-1.8-.8-3.4-2-4.5z"/>',

  // ── Navigation ──────────────────────────────────────────
  home: '<path d="M11.3 2.8a1.1 1.1 0 0 1 1.4 0l8.4 7.1c.6.5.2 1.4-.5 1.4H19v8.2c0 .8-.6 1.5-1.4 1.5h-3.1v-5.6a1 1 0 0 0-1-1h-3a1 1 0 0 0-1 1V21H6.4c-.8 0-1.4-.7-1.4-1.5v-8.2H3.4c-.7 0-1.1-.9-.5-1.4z"/>',
  search: `<circle cx="10.5" cy="10.5" r="6.4" ${_O} stroke-width="2.4"/><path ${_O} stroke-width="2.6" d="m15.4 15.4 5.1 5.1"/>`,
  heart: `<path ${_O} stroke-width="2" d="${_HEART}"/>`,
  'heart-fill': `<path d="${_HEART}"/>`,
  person: '<circle cx="12" cy="7.6" r="4.2"/><path d="M4 19.6c0-3.6 3.6-6.1 8-6.1s8 2.5 8 6.1c0 .8-.6 1.4-1.4 1.4H5.4c-.8 0-1.4-.6-1.4-1.4z"/>',
  sun: `<circle cx="12" cy="12" r="4.3"/><path ${_O} stroke-width="2.2" d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M5.3 18.7l1.5-1.5M17.2 6.8l1.5-1.5"/>`,
  moon: '<path d="M20.2 14.6A8.6 8.6 0 0 1 9.4 3.8a.6.6 0 0 0-.8-.7A9.2 9.2 0 1 0 20.9 15.4a.6.6 0 0 0-.7-.8z"/>',
  'chevron-left': `<path ${_O} stroke-width="2.6" d="m14.5 5.5-6.5 6.5 6.5 6.5"/>`,
  'chevron-right': `<path ${_O} stroke-width="2.6" d="m9.5 5.5 6.5 6.5-6.5 6.5"/>`,

  // ── Utility ─────────────────────────────────────────────
  close: `<path ${_O} stroke-width="2.2" d="M6 6l12 12M18 6 6 18"/>`,
  check: `<path ${_O} stroke-width="2.4" d="m4.5 12.5 4.8 4.8L19.5 7"/>`,
  copy: `<rect x="4" y="8" width="12" height="12" rx="2.2" ${_O} stroke-width="1.9"/><path ${_O} stroke-width="1.9" d="M8 8V5.8A1.8 1.8 0 0 1 9.8 4h8.4A1.8 1.8 0 0 1 20 5.8v8.4a1.8 1.8 0 0 1-1.8 1.8H16"/>`,
  share: `<path ${_O} stroke-width="1.9" d="M8.5 9.5H7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-1.5M12 14V3.2M8.5 6.5 12 3l3.5 3.5"/>`,
  refresh: `<path ${_O} stroke-width="2" d="M17.1 7.9A7.2 7.2 0 1 1 12 5.8"/><path stroke="currentColor" stroke-width="1.2" stroke-linejoin="round" d="M11.4 3v5.6l4-2.8z"/>`,
  edit: `<path ${_O} stroke-width="1.9" d="M15.2 4.8a2 2 0 0 1 2.8 0l1.2 1.2a2 2 0 0 1 0 2.8L9 19l-4.5 1 1-4.5zM13.5 6.5l4 4"/>`,
  phone: '<path d="M4.1 6.6c0-.8.5-1.6 1.3-1.9l2.1-.7c.6-.2 1.2 0 1.5.5l1.9 3.1c.3.5.2 1.2-.2 1.6l-1.3 1.2c1 1.6 2.6 3.2 4.2 4.2l1.2-1.3c.4-.4 1.1-.5 1.6-.2l3.1 1.9c.5.3.7.9.5 1.5l-.7 2.1c-.3.8-1.1 1.3-1.9 1.3C10.3 19.9 4.1 13.7 4.1 6.6z"/>',
  info: `<circle cx="12" cy="12" r="9" ${_O} stroke-width="1.8"/><path ${_O} stroke-width="2" d="M12 11v5.5"/><circle cx="12" cy="7.6" r="1.2"/>`,
  code: `<path ${_O} stroke-width="1.9" d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 4.5l-3 15"/>`,
  mail: `<rect x="3" y="5" width="18" height="14" rx="2.5" ${_O} stroke-width="1.8"/><path ${_O} stroke-width="1.8" d="m3.8 7 8.2 6 8.2-6"/>`,
  external: `<path ${_O} stroke-width="1.8" d="M10.5 4.5H7A2.5 2.5 0 0 0 4.5 7v10A2.5 2.5 0 0 0 7 19.5h10a2.5 2.5 0 0 0 2.5-2.5v-3.5M14 4.5h5.5V10M19.5 4.5 11 13"/>`,
  plus: `<path ${_O} stroke-width="2.2" d="M12 5v14M5 12h14"/>`,
  'arrow-right': `<path ${_O} stroke-width="2" d="M4.5 12h15M13.5 6l6 6-6 6"/>`,
  clock: `<circle cx="12" cy="12" r="9" ${_O} stroke-width="1.8"/><path ${_O} stroke-width="1.9" d="M12 7v5l3.2 2"/>`,
};

// glyph('food', 22) -> an inline <svg> in the current text colour.
// Unknown names give '' so a typo never paints a broken box.
function glyph(name, size, cls) {
  const body = GLYPHS[name];
  if (!body) return '';
  const dims = size ? ` width="${size}" height="${size}"` : '';
  return `<svg class="glyph${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"${dims}>${body}</svg>`;
}
