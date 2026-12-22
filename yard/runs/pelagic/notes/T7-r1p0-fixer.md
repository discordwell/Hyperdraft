# T7 r1 p0 fixer notes

## 2026-12-20 start
- Lane: graphics lane of pelagic, branch yard/pelagic/T7, head f66165d06.
- No prior fixer notes. Read verifier.md (13 findings) and integrator.md.
- Late notes read: LN2001..LN2093 (LN2092, LN2093 newest).
- Tools in my scratch tools/: phone-kinds.ts (every phone fault grouped), shot.ts (photos of frames, phone or desk).
- DONE harder-way: facts.tsx harderBoard/offersHarder push frame `run-harder`; test frames.test.tsx "records a board that offers a harder fight beside a plain one".
- Plan (worst first): phone fight relayout (one plate line under figures, slots that never overlap; hand faces with no
  rules at rest, the whole face on a tap; piles into the bar on a phone; rail: outcome, sources+mana as one anchor,
  toggles, END TURN); compact cost block; spine names only where they fit; study/removal faces larger; L61 shell
  roundel + bead cup; piles' own marks; a press then the stage for a card with no foe (LN503); tests for the
  verifier's gaps; the lost ending; home composed from a pictured page; cold-read list.
- Harness quirks seen: phone walker `scaleOf` reads inline spans' rounded offsetWidth (12 px keyword reads 11.87);
  clipping exempts a control in a scroller but not a picture (role=img) scrolled below the fold.

## 2026-12-20 progress (after a compaction)
- DONE (code, not yet green on the loops): table.tsx plates on one line (placesAlong, fallCentre, `plates` in
  FightLayout; a crowded line takes the fall's room); fight.tsx reads l.plates, intent rows kept apart (intentRows,
  guard chip at a row's left), phone hand = spines (name + cost), whole face in a phone Peek at the stage's left,
  hand scrolls on a phone past a tap's step (slotsOf), piles with their own marks (PileMark) in the bar's middle on a
  phone (bar.tsx RunBar `middle`, keepsakesFit PILES_ROOM), Sources + mana one anchor on a phone, ManaCup (skin
  `cup`), END TURN on the whorled shell (skin `endTurnShell`), FallBox anchor, follower marks folded into the plate's
  tip on a phone, LN503 press-then-stage (`pressCard`, `freePlay`, AimAt `aim-stage`), guard chips hidden under a scry.
- stops.tsx/shop.tsx: practise, step and offered faces at l.card; no inner tips on a phone (Vent).
- views.tsx: ENDING_SAID line over the summary. facts.tsx: compose:home moved to the first intro screen.
- Tests added: fight.test.tsx (plates apart, intent rows apart, press then foe/stage, foe things + pile marks, L61),
  right-click test reads every client + skin file; gang.test.tsx reads the drawn basics count.
- Running: full facts pass on the build of ~10:18 (before stops/shop/ending/plates-least changes).
- Facts pass 2 (build ~10:40): desk clipping 0; phone 286 (from 6492+2596+7). Left then: crowded intent rows at a
  phone stage's top (now moved beside), plates taller than the line (phone plateH 50), study faces (now CARD),
  walker quirks (asked T7-walker-scale, T7-scroll-picture), unseen/out terms (asked T7-pile-terms).
- Whole client suite green (25 files, 212 tests) on the build before the last three changes.

## 2026-12-20 10:56 loops
- Facts pass 3: phone 169 (72 map stop pictures on run-keepsakes: T7-scroll-picture; ~91 rules/text read under 12/11
  px: T7-walker-scale; Warm Stone drawer, now padding 6; Pumice tip, now no inner tips on a phone). Desk clipping 0.
- pnpm gfx run 1 (build of ~10:53): frames 85 frames / 101 pictures, 4 failing = shop x3 + shop-removal, LN2089's
  standing failure (as the integrator's run 3). Rest of the loop still running.
- Late notes re-read: no rows after LN2093.

## 2026-12-20 11:16 last code changes, then the loops
- gfx run 1 and 2 stopped by me (code changed under them); every process of theirs closed.
- Drops: fight.tsx `dropCard`, `dropOrder` (pure), the drag closures dispatch them. Test "plays a card let go on
  each of its foes or on the stage, and a follower let go on the fall eats or on a chip guards"; both breaks
  (foe read as stage; fall order w) fail it.
- Tests added: phone hand rests as spines at every phone size (fails with `spine = r.spine`); the ending says how the
  run ended (run.test.tsx); home composed from intro 1 (frames.test.tsx).
- Cold-read words (list of 09:20, 71 not passed): client lines reworded: piles "Still to draw", "Spent pile", "Out
  of the fight"; "The fall: N food"; source token "<Colour> source" + what it gives; foe chips: strike "it strikes
  for N", call "joins the hunt", guard/through/beckon/gape lines no longer repeat the glyph's word; ring "Give X an
  order"; scry prompt asks its question; "SPEND N CARDS"; "BALANCE SOURCES"; spaces between a shop tile's and a
  way's parts (text ran together). Asks: T7-run-slope (harness, RunMap down the slope), T7-spoken-names (harness,
  protocol names: "(plain)", "Go to the Fight", scry answers), T7-cold-content (gameplay).
- Client suite: 25 files, 216 tests pass. gfx run 3 started 11:15 on this code.
- Late notes re-read: no rows after LN2093.

## 2026-12-20 12:02
- gfx run 3 stopped: "BALANCE SOURCES" put intro-3 at 41 words over its 40; the face is BALANCE again, its tip
  "Balance the sources".
- gfx run 4 (11:21, 1277.8 s, red): frames 85/101, 4 failing (LN2089's shop x3 + shop-removal); client tests ok;
  facts ok; phone run 11 passed, 1 skipped, 4 failed (phone-play runs played x2: T7-setting-events; step aside x2:
  T7-plan-timeout), as the integrator's run 3. Phone frames read 58.3 ms median there, beside two play-plan
  derivations at 100% CPU; the spec alone after: median 16.7 ms, 95th 33.4 ms.
- gfx:input run 1 (11:44): 46 passed, 9 skipped, 9 failed. NEW, mine: start.spec "a fight's start ... nothing pops in"
  x5: the hunter moved 1259 -> 1268 as its kin arrived (my plate line laid the places for the foes the replay showed).
  Fixed: table.tsx layoutFor lays places for every foe of the page's observation (`placed`); fight.tsx and sceneOf
  place by it. Test "stands every foe where it ends while the others arrive" (fails with placed = foes: 1259 vs
  1268). start.spec alone: the six "nothing pops in" pass.
- Client suite: 25 files, 217 tests pass. gfx run 5 started 12:01 on this code.
- Late notes re-read: no rows after LN2093.

## 2026-12-20 12:43
- gfx run 5's facts showed one press fault of mine: fight-ring @phone 750x340, the ring's "Rockfish waits" over 8 px of
  the glowing count. Fixed: the count rests inert under an open ring on a phone. Test "rests the glowing count under a
  follower's open ring on a phone, inert ..." (fails with inert={false}). Run 5 stopped.
- gfx run 6 (12:14, 1287.5 s, final code): frames 85/101, 4 failing (LN2089 only); client tests ok; facts ok; phone
  frames median 16.7 ms, 95th 50.1 (no finding); phone run 11 passed, 1 skipped, 4 failed (T7-setting-events x2,
  T7-plan-timeout x2, same errors as the integrator's). Phone faults on its facts: 171 = 80 RunMap stop pictures on
  run-keepsakes (T7-scroll-picture) + 91 words read 11.9/10.97 at 12/11 px (T7-walker-scale); press 0. Desk clipping 0.
- gfx:input run 2 started 12:42 on the same code.
- Late notes re-read: no rows after LN2093.

## 2026-12-20 13:40
- gfx:input run 2 (12:42, 881 s): 51 passed, 9 skipped, 4 failed: ink.spec (T7-ink-face), start.spec "the first
  turn's cards flow" (T7-start-flow), play.spec seed 15 (T7-setting-events), wide-card.spec (T7-wide-card-face): the
  integrator's four. Resize sweep green.
- Gate (12:58-13:15, --record): NEW blocking fail, mine: screen.figure-size, 14 faults. Maren drawn 140-157 px,
  17.4-20.2% of the screen (fight-scry/followers/ring/statuses/strike x3, compose-fight-sparks/boss-carmine at
  1024x768; compose-fight-blue at all five). Cause: my plate line shrank Maren's slot for her followers (cx about 100
  at 1024, the first near follower 137 px away), and the skin's fitRow fits each figure into the room its ground
  neighbours and the stage edge leave it. Drawn is 0.86-0.92 of fitted (the least 0.861 at 1280x720).
- Fixed: table.tsx SIZES `keep` (desk 0.27, phone 0.18) and slot.hero desk 0.27: Maren keeps her share while every
  other plate's least still fits beside the fall, else what their least leave (a phone's finger plates first).
  Probe over every scripted fight frame (scratch tools/fit-probe.test.tsx): worst fitted 24.9% desk, 25.1% phone,
  against the 24.2% the gate needs at 0.86. Trade: in the most crowded screens the followers and the hunter stand
  smaller (compose-fight-blue at 1024: the hunter 42 px fitted from 68).
- Test "stands the tallest figure past half the figure band as the stage fits it, in every scripted fight ..."
  (fight.test.tsx): fails on the old layout (fight desk 1024x768 hero 0.2026 < 0.2083), passes now. Fight file 23/23.
- Late notes re-read: no rows after LN2093.

## 2026-12-20 13:45
- gfx run 7 stopped after its frames (85/101, 4 failing, LN2089 only): the shots showed the crowded fights' followers
  pressed to their least at 1440x900, Maren's kept share being of the stage's width. The keep is now in her own
  heights (table.tsx `KEEP` 1.3, capped by what the other plates' least leave): worst fitted 25.7% desk, 27.1% phone
  over every scripted fight frame. Client suite 25 files, 219 tests pass.
- gfx run 8, then gfx:input run 3, then the gate (--record) started 13:42, chained, on this code.
- Late notes re-read: no rows after LN2093.

## 2026-12-20 14:05
- gfx run 8 (13:42-14:02, 1265.2 s, final code, red): frames 85/101, 4 failing (LN2089's shop x3 + shop-removal);
  client tests ok (211.4 s); facts ok (424.3 s); phone frames median 16.7 ms, 95th 133.3 (beside play-plan, spec
  passed); phone run 11 passed, 1 skipped, 4 failed: runs played x2 (still() timeout, T7-setting-events) and step
  aside x2 (goto timeout, T7-plan-timeout), the same errors as run 6 and the integrator's.
- gfx:input run 3 running, then the gate.
- Late notes re-read: no rows after LN2093.

## 2026-12-20 14:33
- gfx:input run 3 (14:02-14:13, 666 s): 50 passed, 9 skipped, 5 failed: the four known (ink, start flow, play,
  wide-card) and NEW rest.spec "at 1024 by 768, Light, every figure stands with its plate and intent shown when the page
  reports rest": hero, e2, e3, e4 plates and intents at 0.00. Alone, 3 of 3 failed on the gate's build.
- Cause, mine: Maren's kept place (1.3 heights, 299 px at 1024) was more than her slot at its most (276), so a follower
  joining tipped the side past its most and sent her 11 px outward, and the fall over with the kin; the moved figures'
  parts were unseen at the page's next rest. Fixed: the keep is capped at her slot (`hero.slot`). rest.spec alone 3 of 3
  pass on a build of it. Test "moves no one already standing when a follower joins a fight with room for it, and never
  sends Maren outward for one (rest.spec)" fails on the uncapped keep (146 -> 158). Ask T7-presence-shift (harness)
  for the shell's side. Probe: worst fitted 24.9% desk, 27.1% phone. Client suite 220 pass.
- Gate (14:13-14:22, --record) on the uncapped keep: figure-size passes; only phone-fits blocks (171: 80 RunMap
  pictures T7-scroll-picture, 91 at 11.87-11.94/10.97 px T7-walker-scale). art.screens 16.5% edges (was 17.6%).
- Loops and gate to run again on this code.
- Late notes re-read: no rows after LN2093.

## 2026-12-20 14:52
- gfx run 9 (14:32-14:49, 1023.4 s, final code, red): frames 85/101, 4 failing (LN2089 only); client tests ok
  (153.9 s); facts ok (327.0 s); phone frames 226 frames, median 16.7 ms, 95th 33.4 ms; phone run 11 passed, 1
  skipped, 4 failed: runs played x2 (still() 30 s, T7-setting-events) and step aside x2 (the 300 s test timeout,
  T7-plan-timeout), as before.
- Late notes re-read: no rows after LN2093.
- gfx:input run 4 (14:49-14:58, 580.9 s, final code): 51 passed, 9 skipped, 4 failed: ink.spec (T7-ink-face), start
  flow (T7-start-flow), play.spec seed 15 "the presented deck differ" (T7-setting-events), wide-card (T7-wide-card-face).
  rest.spec passes. Resize sweep green (117.1 s). The gate (--record) runs next.
- Gate (14:58-15:05, --record, final code): 24 gates pass, screen.figure-size among them (examined 290); the one that
  blocks is screen.phone-fits, 183 faults, all the two harness asks: 92 RunMap stop pictures on run-harder and
  run-keepsakes (T7-scroll-picture), 91 rules and words at 11.87-11.94 of 12 px and 10.97 of 11 (T7-walker-scale).
  Band: art.screens fails (figure band 16.8% edges against 12.1%, and 55 more); content.card-words passes. Advisory
  fails: page.look-alike, screen.covered, words.cold-read-list (before the cold read).
- Cold read next (last).

## 2026-12-20 15:33
- gfx:input run 4 and the gate (15:05) green on all but the known reds (see above). Cold read run 1 (15:05-15:16):
  readers claude-opus, claude-sonnet, claude-haiku (codex not logged in, the next reader seated), 21 lines left; run 2
  (15:25): ok, 696 answers on file. words.cold-read-list: 187 entries: 65 not read cold, 2 failing by rule (Scrap of
  Glim's Light, Bosun: content, T7-cold-content), 120 the readers would cut (controls' tips screen.tip-every-control
  requires, and the game's names).
- Client-owned lines in it, fixed: a follower's mark tips no longer repeat the chip's name ("New. New: it joined");
  the piles say "7 cards still to draw", "N cards in the spent pile", "N cards out of the fight" (Count `said`);
  BALANCE is AUTOBALANCE, the owner's word (LN2006), one word for the intro's 40. Test "says a follower's mark and
  each pile's count once, as a person says them, in both forms (the cold read)" fails on each old wording. Client suite
  25 files, 221 tests pass.
- The rest of the list is others' words: the protocol's names ("(plain)", "Go to the Fight", scry answers:
  T7-spoken-names), the content's and the module's lines and names (T7-cold-content, T7-pile-terms).
- Loops, gate and cold read to run again on this code.
- Late notes re-read: no rows after LN2093.

## 2026-12-20 15:50
- gfx run 10 (15:31-15:47, 989.0 s, final code, red): frames 85/101, 4 failing (LN2089 only); client tests ok
  (129.5 s); facts ok (307.2 s); phone frames 230, median 16.7 ms, 95th 33.4 ms; phone run 11 passed, 1 skipped, 4
  failed (runs played x2 T7-setting-events, step aside x2 T7-plan-timeout), as before.
- gfx:input run 5, the gate, the cold read and its list running in turn.
- Late notes re-read: no rows after LN2093.

## 2026-12-20 15:58
- gfx:input run 5 (15:47-15:49): the resize sweep FAILED on rest: AUTOBALANCE wrapped the gang strip's row between
  1075 and 1101 wide, the basics' controls jumping 320 px. Mine. Reverted the face to BALANCE (green in runs 2-4), a
  comment says why; the cold read's flag on BALANCE stays open (in `left`). The chain (the gate on that code, the cold
  read) stopped. Loops, gate and cold read to run again on this code.
- Late notes re-read: no rows after LN2093.
- gfx:input run 6 (15:58-16:08, final code): resize sweep green (115.9 s); 51 passed, 9 skipped, 4 failed: ink,
  start flow, play.spec seed 15 "the presented deck differ", wide-card (the known four). gfx run 11 next.
- gfx run 11 (16:11-16:27, 996.8 s, final code, red): frames 85/101, 4 failing (LN2089 only); client tests ok
  (132.3 s); facts ok (307.9 s); phone frames 225, median 16.7 ms, 95th 33.4 ms; phone run 11 passed, 1 skipped, 4
  failed (runs played x2 T7-setting-events, step aside x2 T7-plan-timeout). The gate runs next, then the cold read.
- Late notes re-read: no rows after LN2093.

## 2026-12-20 16:45
- Gate (16:27-16:34, --record, final code): 24 gates pass incl. screen.figure-size; screen.phone-fits blocks, 175: 84
  RunMap stop pictures (T7-scroll-picture), 91 walker readings (T7-walker-scale). art.screens band fails (16.8%).
- Cold read (16:34-16:36) ok in one run (54 answers asked, 711 on file); words.cold-read-list: 188 (64 not read cold,
  2 by rule, 122 would cut). The reworded piles and marks are gone from it; "1 card out of the fight" waits on
  T7-pile-terms; BALANCE stays flagged.
- No tracked file shrank by half. art:handoff not run (no content changed). The gate's art.screens wrote 107 untracked
  pictures under art-runs/yard-pelagic/final/lime-mat/{scenes,screens}; left uncommitted (LN2033).
- Report written: run/results/T7/r1/p0/fixer.md. Late notes re-read before finishing: LN2001-LN2093, none after.
