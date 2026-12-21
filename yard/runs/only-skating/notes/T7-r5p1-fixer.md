# T7 r5 p1 fixer notes

Started 2026-12-20. Lane: graphics (`yard-trunk-lanes/only-skating/graphics`), head 10c0ea97c with the p0 fixer's
work uncommitted. Late notes read at start: 239 rows, LN257 to LN669.

## Findings to take (from the three lookers)

(triage follows as I work)

## Triage (worst first; mine unless an ask)

- W3 debt cost hidden (first-timer 1): terms Debt/Bailiff + debt chip + reward page "most health" line.
- W3/W2 Shop removal at rest (all three): ask T7-removal-back (frames runner refuses hidden legal actions). Mine: the row
  cut mid-card at 1024/1280 with no scroll cue (screen 1).
- W2 LN496 clicks: foe plate page e:<id>, hero plate t:health, figure anchors, terms dues/coin/health/draw/discard,
  act term, map key stop kinds, gift held page. Intent chips: shell lacks a page (ask).
- W2 net glyph (rules 2). W2 held no-foe card lights nothing (rules 3, screen 8). W2 endings bare (rules 4, screen 2).
- W2 Handplant cut 9-card hand 1024 (screen 3). W2 phone: ring mark over number, fanned names 750x340, key over map foot.
- W2 bought card stays on shelf; Bailiff bonus said twice; key Fight faces drop; a1-home order/picture; hard-fight part
  page no heading.
- W1s: kind explains itself again, +N chip under points, words list, secret recipe in rules, -0 float, fix page diff,
  bar number vs hit, two ways out, 16:9 bands, smallest phone last fight, pop-in, 2D fallback, intro 2/3 flat.

## Work log

- Codex c1 started (background): panel.intro_zine, panel.intro_road, scene.a4-down, scene.a4-free, scene.a1-home redraw.
  Render service from my scratch (serve-shots.mjs).
- Code (uncommitted, lane): net glyph (MECH_GLYPH net/mark); debt cut said (offer debtMeans CUT_WORDS, terms Debt short,
  reward FightWon with cut on every reward page via slice wonOf, phone too); LN496: foe plate page e:<id>, hero t:health,
  FigureAnchor over each figure (desk), new terms health/coin/draw-pile/discard-pile/dues/fight/hard-fight/stash/shop/boss,
  bar titles "Health N"/"Coin N", act useTermTip, key stop kinds anchor terms, stops carry kind page, gift page t:<god>,
  line anchors data-term (own name plain); stage lit while no-foe card dragged (desk+phone); endings: slice endingOf +
  bibleScene, views storyEnding over the won page + ending name, ENDING_TAG frames ending-secret/ending-down; phone
  ending uses lossLine; desk hand fans under CARD_W_LEAST 106; more chip reserves its width; phone ring crack outside;
  phone short names on narrow spines; phone key sized to rows + map ScrollMore, glyph-only stop kinds; removal row whole
  rows + ScrollMore; sold cards/parts leave empty places; Leave/Walk on tips; secret recipe off popout; Rest short;
  bible lines a1-home/a2-home/a3-early (+synthesis amended); line ×times beside points.
- Late notes re-read: 239 rows, unchanged.
- Codex c1 done (1698 s): panel.intro_zine, panel.intro_road, scene.a4-down, scene.a4-free, scene.a1-home redrawn (Velvet on
  her board). Opened all five; kept as finals by keep.py. Preservation: 240 PNGs byte-identical. Render service stopped.
- Asks filed: T7-intent-page, T7-blocked-pop (harness); T7-hit-counted, T7-price-words, T7-pack-words, T7-one-way-seen
  (gameplay); T7-people-pages, T7-foe-pages (words). T5-story-seams closed (two lines rewritten; the third is map placement).
- More code: key's Fight faces for any fight-worded kind (first/again); stopTerm maps again/last; fix page tips (fixWords);
  PlaceBehind (act's place darkened) behind Rest/reward/Shop/fix on desk and phone.
- Tests: client/test/fixer-r5p1.test.tsx, 28, every fix mutation-checked (mutate.py in scratch: all caught).
- Art handoff written: run/results/T7/r5/p1/fixer-art-handoff.{json,md} (4 finals gained, no key change).
- Game suite: 697 pass, 1 fail hub.test.ts promise 24 (no gameplay file changed in the lane: the base's).
- Late notes re-read: 239 rows, unchanged.
- gfx-1: frames 5 failing (3 T7-covered-words, 2 my endings' words under the panel) -> ending words wait under the panel.
- gfx-2: frames 3 failing (T7-covered-words only); client tests, facts ok; phone play by touch passed in chromium (18.5 m).
  Gate on gfx-2's facts: clipping "Handplant" in last-velvet @1024 (fanned 74 px spine) -> desk spines keep a name only
  where it fits (table.tsx nameInSight/nameNeeds, desk form with the shell's syllables); phone-fits and phone-press-size
  the asks' faults; resize-sweep needs the sweep on the build.
- gfx-3 started on the final tree.
- gfx-3 (final tree but the ending-seen tag): client 400 tests pass, frames 3 failing (T7-covered-words), facts ok; phone
  play chromium timed out at 20 min under load (passed on gfx-2), WebKit half stopped for the slot.
- Resize sweep on the build: ok. Gate-3: 28 of 33 pass (clipping and resize-sweep pass now); phone-fits and
  phone-press-size fail on the asks' faults only; art.screens band reads an earlier build's screens.
- Screens composed (screens-1.log): art check FAIL (25 of 35 screens out, 48 of 210 scenes out; ending pages tagged scene:n
  drew nothing over themselves) -> facts.tsx ENDING_SEEN_TAG for the bare won page. gfx-4 started; screens to compose again.
- Cold read run 1: 120 of 425 changed lines; runs 2+ going.
- Late notes re-read: 239 rows, unchanged.
- gfx-4 (ending-seen tag): client tests pass, frames 3 failing (T7-covered-words), facts ok; phone half stopped for the slot.
  Resize sweep on it: ok. Screens composed again (screens-2): the ending pages' problem gone; band still out on its
  measures (the band round's). Gate-5: 28 of 33; blocking phone-fits, phone-press-size (asks' faults); art.screens reads
  an earlier build's screens in the lane.
- Cold read: runs 1 and 2 filed 453 answers; run 2 ended on a codex timeout; run 3 idle 30 min, stopped. List saved to
  run/results/T7/r5/p1/fixer-cold-read-list.txt. Bailiff god-mark line reworded (collectsFor) after the last loop.
- All my processes stopped (render service, loops, Playwright workers, cold read). Report written. Late notes re-read:
  239 rows, unchanged.
