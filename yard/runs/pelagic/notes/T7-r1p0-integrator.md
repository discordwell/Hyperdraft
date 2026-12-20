# T7 r1 p0 integrator notes

- 2026-12-20: started. Lane is the graphics lane of pelagic. Read the brief, the architect's report. Reading late notes and unit reports next.
- Read late notes (91 rows, LN2001..LN2091, none new), the 8 unit reports. Nothing of T7 was committed at start.
- Checkpoints committed in the lane, one per seat: architect 688d16438, engine e99203adb, fight 252f9440d, run 1fc24e65b, stops ec6a7f616, look 94f02e457, frames 466e01e63, words 4402d0e8e, screens 78f21a67f. No tracked file shrank by half.
- tsc clean on both client configs at the joined tree.
- Integrator's list from the units: shape.tsx PgAction `never` fix + pending-draft comment + VALUE.deck; vitest alias three; game.json art.screens; fight.tsx data-card-uid/zone on followers and sources (installed-card-seen), END TURN tip on fight-scry, scry press claim.
- Join 1 committed: PgAction fixed (engine casts gone), pending-draft comment, VALUE.deck, three alias in client vitest config, game.json art.screens, fight.tsx data-card-uid/zone on follower anchors + source tokens, END TURN reason when no key (scry), PgObs.scry (each scry answer's unseen count from the pack's own step) + claim on each scry press; regression test in fight.test.tsx. Note: Pelagic puts let-go scry cards at the bottom (cardop.ts), so BOTTOM is right.
- Client suite: 200/201; sweep-sample timed out at 300 s in parallel and alone (380 s alone, load ~5). The loop reruns a timed-out file alone at 4x its timeout.
- Art handoff rewritten to scratch with --since the architect's: 0 added/dropped/renamed/reworded, finals unchanged; content unchanged in the lane since 16f04d8c7, so the architect's handoff stands.
- stage-sample written: run/results/T7/r1/p0/stage-sample.json (4 figures at both sizes; no multi-target or multi-hit action in 121 tried).
- Next: pnpm gfx (timed), pnpm gfx:input, screens, gate, cold read, asks.
- pnpm gfx --game pelagic run 1 (after join 1): FAILED in 1576.4 s (26 min 17 s wall), on a machine at load 4 to 9. Typecheck ok; build 74 s; shell tests 79 s; frames 84 frames/100 pictures, 4 failing (shop @3 sizes: removeCard:N not on page, LN2089; shop-removal @1440: buyCard and leaveFence behind the open list, same LN2089 family); client tests: sweep-sample timed out in parallel (317 s), passed alone 277 s; facts ok (84 frames, 5 sizes, phone 4 sizes, 33/33 plants), 671 s; phone run FAILED 702 s.
- Phone run failures: (1) fold mismatch 'the presented deck differ' on setting/button steps (module emits no cardGained/cardRemoved) -> ask T7-setting-events to gameplay; (2) step-aside timed out: derivePlan (play-plan, ~10 min here) is inside its 300 s timeout -> ask T7-plan-timeout to harness; (3) WebKit not installed -> ask T7-webkit to harness. FINDING phone frames median 66.7 ms > 33 ms (screen.phone-frame).
- Late notes re-read: still 91 rows.
- pnpm gfx:input run 1: resize sweep FAILED (fight: 14 jumps at 1101x754, hand cards 118->81 px: the shell's handRow rule 2 takes over from the fan). Fixed in table.tsx (ROW_RULE wholeMost 0: fan straight), regression test in hand.test.tsx (fails without: 4 px jump at 1100-1102). Join 2 committed. The scry test was also proven to fail without its fix.
- Next: gfx and gfx:input again on one build.

## Late notes LN2092, LN2093 (read 2026-12-20)

- LN2093 corrects LN2092: round 1's integrator works on the shell this lane has. The lane has no shell Words or bench-wiki, so no terms or wiki card face are given here; LN2092 is for a fix round's fixer after the stage's end merges the trunk.

## gfx:input run 2 read, join 3 (2026-12-20)

- gfx:input run 2: resize sweep ok (196 s); input specs 48 passed, 9 skipped, 7 failed, 941.6 s.
- Mended in the client (checkpoint 'integrator join 3', 57bf908e4):
  - hand.spec, touch at 1024x768 and 1440x900: a hand card no play takes was a disabled button, so a tap never reached it and no peek opened (Bosun). client/fight.tsx AimButton marks it aria-disabled, not disabled. Test: client/test/fight.test.tsx 'lets a tap and the keys reach a hand card no play takes' (fails without the fix: 'Nip ... not to match /\sdisabled=/').
  - fill.spec: Glow Source's words ran past its 96x134 face in the gang drawer (fight-gang, 1024x768). client/gang.tsx DRAWER_CARD is the hand's desk face, 120x170. Test: client/test/gang.test.tsx 'draws the deck's faces in the drawer no smaller than the hand's on a desk' (fails without: 'expected 96 to be >= 120').
- Harness asks filed: T7-wide-card-face (wide-card.spec reads .card-text in every [data-card-uid]; a follower figure and a source token carry data-card-uid for screen.installed-card-seen), T7-ink-face (fonts.check('12px Rockwell') is true with no Rockwell), T7-start-flow (spec asks a draw and a discard at the first END TURN; Pelagic's turn 1 end moves no card).
- Already mended on the trunk, not in this lane until the stage's end merge (LN2093): T7-setting-events (play.spec and phone-play fold mismatch, seed 15) and T7-plan-timeout (step-aside spec).

## gfx run 2, join 4 (2026-12-20)

- pnpm gfx run 2 (on join 3): frames 84, 62 failing; 61 of them on React's 'two children with the same key' (key 0), first seen in this run. Cause: client/skin.tsx mark() keyed every mark 0 by default, and a follower's band sets its strike and toughness marks side by side. Every page drawing a follower's face failed.
- Mended: mark() takes a key only where it stands in a list (checkpoint 'integrator join 4', 22d314749). Test: client/test/cards.test.tsx 'draws its face's parts with no two children of one element under one key' (fails without: 'grouper at tier 0').
- T4-snow-word, T4-settings-client, T4-fall-view, T4-card-head answered (closed) with pnpm yard ask.

## gfx run 3 (on join 4)

- pnpm gfx --game pelagic: FAILED in 1553.8 s (25 m 54 s wall). typecheck ok, build 10.8 s, shell unit tests 9.3 s, frames 84 frames / 100 pictures, 4 failing (shop at 1024x768, 1280x720, 1440x900 and shop-removal at 1440x900: removeCard and the list's controls not on the page, LN2089), client tests ok 177.0 s, facts ok 487.5 s, phone run FAILED 994.9 s: phone frames median 16.7 ms (no finding this run; run 2 read 33.3 ms, run 1 66.7 ms, same build size, machine load differs), 11 passed, 1 skipped, 4 failed: phone-play 'runs played' and 'step aside' in touch-chromium and touch-webkit.
- 'runs played': seed 15's first action is the button (mech:fall:button); the replay never ends on the step's view ('the presented deck differ', reproduced in the store). T7-setting-events, mended on the trunk, not in this lane.
- 'step aside': page.goto times out inside the 300 s test while the plan is derived (T7-plan-timeout, mended on the trunk).
- WebKit runs on this machine now (run 1 found no executable); T7-webkit stays open as filed.

## gfx:input run 3 (same build as gfx run 3)

- pnpm gfx:input --game pelagic: FAILED in 729.4 s. Resize sweep ok (8 screens, 3 plants, 131.3 s). Input specs 51 passed, 9 skipped, 4 failed: ink.spec (T7-ink-face), start.spec card flow (T7-start-flow), wide-card.spec (T7-wide-card-face), play.spec seed 15 action 1 'the presented deck differ' (T7-setting-events, mended on the trunk). hand.spec touch and fill.spec pass now.
- Next: client build, then node games/pelagic/art/screens.ts.

## Screens (on the client build of join 4)

- pnpm client:build --game pelagic, then node games/pelagic/art/screens.ts: 45 screens and 15 scenes of 12 frames at the five grid sizes into art-runs/yard-pelagic/final/lime-mat (not committed), 82 s.
- Stage frame (36 frames, software GL): 12.0 to 22.0 ms at 1024x768, 27.1 to 39.5 ms at 2560x1440; T6 measured 24 to 47 and 48 to 66 ms. No worse (LN2048, LN2056).
- art check FAIL: screens 30 of 45 out (home 1.0 hues: the title page draws no picture; run 2.7 to 2.9 and gang 3.1 to 3.4 hues under 3.83; the busiest fights' figure band over the accepted line at some sizes: fight-blue, boss-carmine, boss-glim at 1280); scenes 15 of 25 out (intro-1..3 are stand-ins, 2.2 to 2.8 hues under 4.36); outline 33 of 195 figures lose their outline on the ground (boss-carmine most).
- T6's 10 scene renders stay in final/lime-mat/scenes (unit-8's decision) and pass beside the build's.
- compose-fight-blue's hand is empty (the turn picked has two followers standing and every card played); kin plates overlap at the right end of the near row and the far row's status chips overlap their plates.
- Gate running next.

## Gate (2026-12-20)

- First 'pnpm yard check --stage T7 --game pelagic' read nothing of the screens: the facts were of pnpm gfx's build (d5d97e4f8926), and client:build for the screens made another (0b5a214b4a50). Run again with --record: the gate builds, makes the facts (696.7 s) and the screens (83.6 s) for the tree it gates.
- Gate on join 4 (22d314749): FAIL. Gates that block: screen.clipping (study 92: practised names and words cut; shop-removal 25; run-gang 29: the drawer's strip below the window; fight-played and fight-ink at 1024x768: 'Rockfish' cut), screen.harder-way (no recorded run page offers a hard fight among its ways), screen.phone-fits (6496 faults, fight 114 of the first 150), screen.phone-no-hover-only (7: a tap or hold on a hand card opens a nested glyph's tip), screen.phone-press-size (2596: tip spans under 44 px on phone fights). Band art.screens fail (examined 70). Advisories: page.look-alike (4 content pairs), screen.covered (23 aim-at targets under plates), words.cold-read-list (no cold read yet).
- Join 5 (checkpoint 'integrator join 5'): the gang strip stands over the deck in the drawer (client/gang.tsx). Test: client/test/gang.test.tsx 'draws the strip over the deck in the drawer' (fails without: 'expected 76702 to be less than 201'). Gate run again with --record on it.
- Gate on join 5 (--record, 1619 s: facts 721.4 s, resize 273.6 s, screens 195.6 s): FAIL. run-gang's desk clipping is gone (29 to 0). Gates that block: screen.clipping (203 faults on 14 pages: study 121, shop-removal 25, fight-played and fight-ink 'Rockfish' at 1024x768), screen.harder-way, screen.phone-fits (6492: the phone hand's 80x92 faces cannot hold their words, run-gang 24), screen.phone-no-hover-only (7), screen.phone-press-size (2596: tip spans on the phone fight under 44 px). Band art.screens fail. Advisories: page.look-alike, screen.covered (23 on fight-aim), words.cold-read-list.
- Cold read running.
- Cold read: node harness/readers/stage.ts --game pelagic --question words, three runs (120 lines a run): 720 answers on file; Claude Opus, Sonnet and Haiku seated, the Codex reader not (its CLI is not signed in). words.cold-read-list: 187 read, 71 not passed, 130 to cut (advisory); the fixer's.
- Late notes re-read: 93 rows, LN2001 to LN2093, none new since LN2093.
- Report written: run/results/T7/r1/p0/integrator.md.
