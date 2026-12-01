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

const GLYPHS = {};

// glyph('food', 22) -> an inline <svg> in the current text colour.
// Unknown names give '' so a typo never paints a broken box.
function glyph(name, size, cls) {
  const body = GLYPHS[name];
  if (!body) return '';
  const dims = size ? ` width="${size}" height="${size}"` : '';
  return `<svg class="glyph${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"${dims}>${body}</svg>`;
}
