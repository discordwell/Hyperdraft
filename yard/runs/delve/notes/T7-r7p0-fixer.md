# T7 r7 p0 fixer notes

- Start. Lane: yard-trunk-lanes/graphics at 3842eef27, clean. Late notes LN1..LN43 read (LN42, LN43 added after launch; both placed A2).
- Scratch: fx7/ = session scratchpad fx7/.
- Findings to take: rules 1-5, screen 1-5, first-timer F1-F8. Band (art.screens 15/20 out) is the round's main work: cause is the laid course in the figure band.
- Band probe (fx7/probe.ts + fx7/bandof.py, CSS variants on the compose frames; base reproduces the gate exactly):
  run bar in the band ink lifts hall-8 hues 3.56-3.79 -> 3.97-4.19; dark plates (fill near the panel's luma) -2.0 at
  1024; laid-card window light -1.0; hand band's sky top line -? at 1280/1920; with all four only salt-1024 is over
  (12.27 vs 12.1); hiding fire marks -0.44 more. Plan: B1 bar ink, B2 dark plates (skin), B3 light window on laid cards,
  B4 no sky line on the hand band, B5 fire mark only where the row changes the card (tier raised or fires twice).
- Then the findings: R1-R5, S2-S4, F1-F8 (S5 belongs to ask T7-screens-build).
- Done (uncommitted, lane tree): B1 bar ink (bar.tsx BAR_INK), B2 plates in INK.plate (skin), B3 LAID_WINDOW (course.tsx),
  B4 no sky line on the hand band (fight.tsx), B5 marksShown (table.tsx), ON_PLATE (statuses and after tags frameless on
  plates), hall-8 composed from hall-8-row (facts.tsx). Proof screens fx7/screens2: 0 of 20 out, salt-1024 11.62.
  hall-8-row composed: 11.10 at 1024, hues >= 4.06.
- Done: R1 sentences (partsOf/flagParts/intentLine/justInLine), R2 just-in chips then next move (nextChips), R3 WALL_LINE,
  R4 void glyph for `nothing`, R5 no width on a card never laid. Four pinned tests updated. 252 pass.
- Next: S2 discard, S3 boss warning, S4 keyboard lay, F1-F8; then new regression tests; asks; loops; screens; gate; cold read.
- Done: S2 pile opens only while it holds a card; S3+F8 nextWords(Next) and FORGE_FIRST by the forge (DelveObs.next is
  now {name, boss, act}); F7 boss opening over "Act one's last fight"; S4 hand cards focusable (Enter/Space picks, focus
  to first block that takes it); F1 darkActing + darkWords on Wren's tag; F4 "N health left, and N Guard." + GUARD_LINE
  (tag, keyword, card said line); F2 stonedNow; F3 dug on the run bar (VALUE.dug); F5 offerWords + TileGlyph names; F6
  FoeStamp in fight cells. Asks filed: T7-wall-mend-words (gameplay), T7-screens-stamp (harness). 252 tests pass.
- Next: regression tests for each, build, loops, screens into final, gate, cold read, report.
- Regression tests: 16 new (look.test 2, rendered.test 14) + 6 updated; 27 mutations each fail their test
  (fx7/mutate.py, fx7/mutate.log). 268 tests pass, tsc clean on client and client/test.
- Next: pnpm gfx, look at frames by eye at 1024/1440 (dark plates, laid windows, run cells, forge, just-in chips),
  gfx:input, screens into final, gate, cold read, report.
- Late notes now LN1..LN47: LN44 (A3), LN45 (A4), LN46 (A1), LN47 (G1) added while I worked; none is T7's. LN46's run
  layer is A1's; my fight cells' foe stamps (F6) do not conflict with it.
- pnpm gfx green (fx7/gfx.log): 52 frames, 260 pages, 24 of 24 plants.
- Looked by eye at fight, fell-told, salt-row, tor, reward, run at 1024 and 1440 (fx7/look/): dark plates read, Wren's
  "->70 ?" tag on the Fell, "+3" dug on the bar, foe pictures in the run cells, forge offers.
- pnpm gfx:input green (fx7/gfx-input.log): 20 of 20, resize sweep, play.spec seed 11 title to ending.
- Screens composed into art-runs/yard-delve/final/print/screens (fx7/screens.log): 0 of 20 out; hall-8 now laid.
- Gate (fx7/gate.log, --runs fx7/runs): every gate passes, art.screens (band) passes on 20; cold-read-list examined 0.
- Cold read running (fx7/coldread.log).
- LN48 added (T6: theme and look redone, voxel figures); not mine this round.
- Cold read: 193 lines, no reader seated (all four pass the speech plant). Report written: results/T7/r7/p0/fixer.md.
