# G2 r1 p0: fixer notes

Lane: graphics, at `a66127700` at start. Scratch: the seat's own (`stage scratch G2 --round r1 --part p0 --seat fixer`).
Late notes read at start: LN6 to LN416 (last row LN416). G2 rows: LN399, LN400, LN401, LN402.

## Plan

From the verifier's findings for the fixer:
1. Run bar money under the deck drawer (LN294). `client/views.tsx` run bar.
2. End card's chalk mark cropped. `client/art.tsx` `endCard`.
3. Eight surviving breaks, one regression test each.
4. Acts 1 and 2 pin no boss page beside the stair.
5. Bar names the next act while the last act's closing plays; no caption over Acts 2 and 3 fights.
Plus the integrator's findings 3, 4, 5 (same as 5 above, and SCP-3125's smudge in a fight).

## Log
- Read verifier, integrator, unit-7-look. Late notes re-read: last row LN416, nothing new for G2 beyond LN399 to LN402.
- Causes found: run bar puts prize on the right under the drawer (views.tsx Bar); endCard's mark at plate y 130 to 226
  is cut by `xMinYMax slice` at wide windows (art.tsx); seam's chapter reads o.run.act (dress.tsx DRESS.middle);
  FIGHT_LINES reads Act 1 PIECES alone (dress.tsx); sheet pins a page only in GATE_ACT (grid.tsx SitePlan).
- Order: money, end card, seam chapter, fixture captions, boss page, eight break tests, then the smudge in a fight.
- Done with tests: money left in run bar (run-pages "the prize money in the bar"); end card mark (look "draws the end
  card's one mark whole"); seam chapter (seam "the chapter while a seam plays"); fixture captions and clause beats
  (dress); boss page on every act and past plans (ahead "pins the boss's page"). Each test seen failing without its fix.
- Next: the eight surviving breaks, then the smudge, then loops.
- Eight breaks each have a test now, each seen failing on its break: pick-lift-zero (hand), past-left-gone (history:
  the old test walked past no hard room, vacuous), gate-caught-hidden (rooms), slice-seam-dropped (seam),
  drawer-words-gone (history), read-uncapped and read-any-been (history), behind-any-act (run-pages).
- Next: full client suite and test typecheck, then the smudge, then the loops on one build.
- Smudge in a fight: fight.tsx `lensOn`, `lensSpot` (top left of the stage, clear of figures, intents and captions,
  else under the captions, else none), art.tsx `onLens`, `lensSmudgeSvg`. Test fight "SCP-3125 on his lens".
- Next: suite, typecheck, then pnpm gfx, gfx:input, gate.
- pnpm gfx green (276 s): 160 frames, 176 pictures, 0 failing; facts 26 of 26 plants. Shots read: ending-card mark
  whole, run bar money left, seam-1-2 "ACT 1", boss pages on run-1a and run-act2, the Director's fight with a caption
  and the smudge.
- gfx:input: resize green; rest.spec failed 3 runs alone ("e1 at 0.96"), also with the lens off and with the fixture
  captions off, so it is not this round's change; ask G2-rest-fade. Rerunning the full input loop on the final build,
  then the gate.
- Rest race at the base a66127700 too (patch reversed and reapplied, the diff checked equal). Final: resize and facts
  of build 714269dd6054; rest.spec alone passed once. Gate: 20 of 23 pass; the same three fail on the same faults
  (46 name-cut, 5 glyph, 85 installed-card-unseen). Report written.
