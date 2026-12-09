# T7 r1 p0 integrator notes

- Start 2026-12-09. Lane graphics at 1158de378, branch yard/delve/T7. Read worker.md, brief, architect + 9 unit reports, late notes LN1..LN35 (no new rows).
- Units' work all uncommitted in the lane. Plan: tsc + client tests green, commit a checkpoint per unit, then gfx, gfx:input, screens, gate, asks.
- Checkpoints committed: architect aef2dfdf1, units 41ecdb33c..5a35b7c85. Client tsc split: test/tsconfig.json (node types); vitest React alias. 71 tests green.
- gfx run 1: frames ok (49), facts FAILED only on 10 plants needing a pending-choice frame (delve has none) -> harness ask.
- gate run 1: clipping (aim sr-only label cut; deck drawer scroller), glyphs (unread stamp has no chip, 150), resize-sweep (needs gfx:input), art.screens (needs screens tool).
- Fixed + tests (each fails without fix): wolves sized by aspect/slot (fight.test), hidden intent = unread glyph chip, rowShown after Work turn (motion finding 1), engine names w/o ids (engine.test), deck drawer scroller, aim span; keep.py wolf rows; art tsconfig. Late notes reread: LN1..LN35, none new.
- gfx:input run 1 (port clash 4838, start spec fail: foe slid aside as others walked in -> fixed 5620c9e8b with test). Run 2 (YARD_GFX_PORT=4951): 10/11 pass; play.spec fails: at OFF it clicks settings 2.5 s after Work, delve's Work replay is 2.8-3.8 s (3 wolves, 12 card beats), App swallows the click as a skip -> harness ask (spec should await still). Plants: harness ask. Next: screens tool, gate.
- screens run 1: art.screens fail: hues 1.2-2.8 (night-blue UI ground C*41.6 led every screen). Fix: ground/band on muted slate (C*<20), households sea-glass, splinter light on Fell; dropped run from COMPOSED. screens run 2: fell/salt/hall-6 hues 4.0-5.1 pass; hall-8 3.57-3.76 (under 3.83); busyness over line: salt all sizes, hall-6 all sizes, fell 1024; outline: wolf pair + Wren on Fell 15-27% edge under 10. Left as band findings for the fix round.
- Final build at 10efc1b14 (screens committed 7737df31d): gfx FAILED on plants only; gfx:input 10/11 (play.spec OFF step); screens: art.screens band FAIL 16 of 20; gate: every gate passes (clipping, glyphs, hand-veiled, pending-choice, resize-sweep 6, text-size, words-at-rest-fight), art.screens band fails.
- Asks filed: T7-plants-no-choice, T7-play-off-still, T7-unread-chip, T7-delve-typecheck. Answered T3-course-screen, T3-course-screen-r2.
- Scripted run on the served build (port 4952, logs in scratchpad) recorded and replayed by pnpm sim:runlog: 1 run, 4 decisions, 0 refused. Server closed.
- Late notes reread before report: LN1..LN35, none new. Writing report.
