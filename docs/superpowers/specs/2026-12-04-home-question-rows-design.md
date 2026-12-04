# Home question rows: design

Date: 2026-12-04. Status: approved by Steven on 2026-12-04, amended during the build (see the end).

## Intent

Steven likes the elegant Browse list on home: it reads like an Apple menu, and
the porcelain tiles stay. What bothers him is that each row is full, a name over
a question. He wants only the question, Duo included, so the whole list gets
slimmer. And when a row is chosen, its porcelain tile should leave.

The chosen state takes its cue from a Voicenotes onboarding screen, where the
selected option turns black and shows a check.

Success: Browse reads as a calm list of six questions plus Duo. Tapping one
visibly says "this one" before the next screen opens.

## Goals

1. **Question only.** Every Browse row on home shows tile, question, chevron: one line.
2. **Duo too.** Duo becomes the same one-line row in its own group, with a new question.
3. **Chosen state.** Tapping a row shows a chosen state, without the tile, before navigating.

## Non-goals

- **Quiet** stays exactly as it is: its own list, title over detail, no chosen beat.
- **The bottom sheet** ("kaart van onder") gets its own design round later. So do the swipe decks, the mood screen headers and the result pages.
- **No copy changes** beyond the one Duo question.

## Anti-goals

- **Losing the Apple-menu feel.** Separate pills were tried and set aside for exactly this.
- **A slow app.** The chosen beat must stay short enough that nobody waits for it.

## Approaches

1. **Separate rounded pills** (mockup v1: one line, with question, or two columns). Rounder and closest to Voicenotes, but it gives up the grouped list. Steven kept the list.
2. **Grouped list, question only, semibold** (v2 A).
3. **Grouped list, question with the differing word in bold** (v2 B, "Wat ga ik **eten**?"). Borrowed from a recipe-app reference for faster scanning.
4. **Picked by Steven: B without the emphasis** (v3). The whole question is set in B's regular weight, with no bold word. The tile carries the difference between rows.

## Design (elegant layer only)

**Rows**

- **Size.** Each row has a 36px porcelain tile (was 40px) and a minimum height of 52px (was about 62px).
- **Question.** 16px DM Sans, regular weight (400), in `--text-primary`.
- **Chevron.** Unchanged.
- **Hairlines.** They still start after the tile.
- **The category name is not shown.** Quiet still shows it, so it stays in the markup. Elegant hides it visually but keeps it available to screen readers.
- **Copy.** The questions are the existing strings with their Dutch translations ("Wat ga ik eten?" through "Help me kiezen").

**Duo**

- **Same anatomy.** Duo uses the same row: the `people` tile, the question, a chevron. It stays in its own group below the list, as today.
- **New string.** `What should we pick together?` → `Wat kiezen we samen?`. Elegant only. Quiet keeps "Duo mode" with its sentence.

**Chosen state**

- **The shape.** The tapped row becomes a rounded espresso shape, inset 4px inside its group, radius 16px. The fill is the dagkaart gradient (`#3A2F24` to `#211C17`) and the question turns cream (`#FFF8F0`).
- **The tile leaves.** It shrinks to zero width while fading and scaling down. The gap closes, so the question slides into the tile's place.
- **The check arrives.** The chevron fades out and the `check` glyph fades in, in gold (`#D9B66A`).
- **Hairlines.** The hairlines touching the row hide.
- **Timing.** The next screen opens after about 250ms. Taps during that beat are ignored. With reduced motion, the state switches without movement and the beat stays.
- **Dark (my call, to verify in the browser).** On graphite, espresso would disappear. In dark the chosen row inverts instead: `--text-primary` fill, `--bg` text, gold check.

**Mood lists (my call, easy to strike)**

The same chosen state also applies to the rows on the five mood screens. They are the same kind of grouped list with tiles. That way choosing feels the same at both steps.

Those rows keep their 40px tile and their two lines. Their existing "last picked" colour mark stays.

## Left to the builder

- **Wiring.** How the chosen class and the beat are wired: one shared helper that marks the row and then calls the existing handler. The current `onclick` targets must keep working.
- **Hiding the name.** How the hidden name stays readable to assistive tech.
- **Checks.** Which `check-ui.js` checks cover the change. At least: the new Dutch string exists, and the helper ignores a second tap.

## Verification

- `node check-ui.js` and `node check-data.js` pass.
- Browser, elegant, light and dark, at 375px and 320px:
  - every question fits on one line;
  - the chosen state shows on home and on a mood screen;
  - reduced motion works;
  - no console errors.
- Quiet is unchanged on home and on the mood screens, checked with before/after element rects.
- `?v=` is bumped on `style.css`, `app.js` and `data/i18n.js`.

## Amendments during build

Two measurements in the browser did not fit the design above. Both were settled during the build and are open for Steven to overrule.

- **The Duo string is "What shall we pick together?"** In English, "What should we pick together?" measured 225px against 222px of room at 375px, so it could not stay on one line. "Shall" fits (209px) and reads the same. The Dutch "Wat kiezen we samen?" is unchanged. The alternative was tighter letter-spacing on that one row.
- **A question that does not fit wraps.** At 320px in English, "What should I listen to?" and the Duo question are a few pixels too wide. They wrap onto two balanced lines (`text-wrap: balance`, 58px rows) instead of taking an ellipsis, because an ellipsis would hide words of a question. Everything else, and all of Dutch at 320px, stays on one line at 52px.
