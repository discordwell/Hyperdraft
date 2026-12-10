# HI check notes (independent checker and merger of harness unit HI)

Head at start: 49593fea9 (yard-hi-a). origin/yard-hi-b 4773b2639, origin/yard-trunk 8ebb1e85b (the HH merge; both
builders branch from it). Scratch: $S = the session scratchpad, folder hi/.

## Progress
- start: read the HH check and its notes.
- merged origin/yard-hi-b into yard-hi-a (961a1a446), no conflict, no file touched by both; origin/yard-trunk has
  nothing past 8ebb1e85b. pnpm typecheck 27 clean.
- B's line 1 was needed: at the merge, the shell writes build.json (the commit) beside the page and A's buildId read
  every built file, so every commit made a new id again. records.test's page now carries build.json: red at the merge
  ("expected '69b3b22a6ff9' to be '973422135f45'"), green after buildId leaves out the root build.json. B's line 2:
  the wrapper fan in the facts step's V2_PLANTS. Both 87d6301b6.
- base for the first game: git archive of 8ebb1e85b in $S/hi/base with its own install. Text digest at base started
  (two shards, 1063010 skipped).
- part 1, tools/replay.ts: each T7 gate rK from the live run's git history (state.json before the gate, verdicts/T7.json
  and asks.jsonl as the gate wrote them, results/T7/rK from a copy of the run folder), through afterGate at the merged
  head. Three modes: as filed (no band field), fields set by me from the words (r2's "Small things" split in four), and
  r1/r3 with the gate checks passed (they examined nothing under the old harness).
  As filed: every gate goes where it went live (r2 to r6). With fields: r2 look round on 3 own (act seam, shy wolf,
  Great Tor line), the band and 5 ask items out of the why; r4 look round on the walk alone; r5 look round on the walk
  (ask T7-presence-walk was closed at that gate, so it goes round: right); r6 band round r7 "(the fixer: ...)".
  r1 passed: look round on 3 own; r3 passed: look round on 4 (the closed-ask item and the three own).
- DEFECT: an item whose band passed at this gate failed the round (fix round). The FIX duty has the fixer name the band
  that failed at the gate before its round, so a band round that brings its band in, or a gate that makes the screens
  again and reads them in, opened a fix round on nothing. Fixed e0460c36c: settled, no round, journal row
  settled|T7|rN; still wrong: a band field that is no band check, asks beside a band. Also "1 defects" -> "1 defect".
  DESIGN 2.5 row says it. Test open-asks.test.ts: red on the old code (round 2 fix 1 where 1 done passed).
- part 1 made-up items (r5's gate, one look round left; tools/replay.ts): an ask never filed -> fix round "open items
  name what is not there"; a band field naming a gate check or no check -> fix round; asks and a band on one item ->
  fix round; band item alone -> band round "(the fixer: ...)"; band item + own defect -> look round on the own one;
  ask filed open -> waits, listed; ask filed closed -> goes round; own defect naming an open ask in passing with empty
  fields -> goes round; ask left out -> own; band left out with an open ask -> waits; both left out -> own (the words
  are never read). The shape's schema (look-fix.js RESULT, jsonschema) refuses ask or band left out and ask as a string.
- part 4 (tools/storyfind.ts, every story check on four-dollars, content and bible alone, base = archive of 8ebb1e85b
  WITH art-runs and docs beside it; my first base run without art-runs showed a false new one-face finding, benny_lusk:
  the client's picture fallback reads the art run): seams content 8 -> 0, optional-step-pays content 6 -> 4 (Rosa's tip,
  The night wire gone), refrains examined 443 -> 469 and no-text-says-no-effect 3965 -> 3980 with the same findings;
  every other check and every bible reading the same. Plants at head: all 17 caught. Breaks: B3 (an empty cutscene slot
  read as a cutscene) -> act-ends-bare red (plant passes) and a lint test; B4 (an empty reward read as a tip) ->
  tip-pays-nothing red alone; B1 (a flag read as a pay) -> not the plant: the content test (The lamp on the floor) and
  the lint unit test go red. Restored each (cp of the original).
- part 5 (pw/items.ts, Chromium on the stub or the bench, port 4971; every break and scratch edit put back by cp of the
  original, the build made again):
  - felled (bench, pair fight, Dummy 1 at 6, the step out of the save, one Strike benched, FIRE): head "Scaffold Dummy 1
    takes 6. Scaffold Dummy 1 is defeated. Scaffold Dummy 2: you take 6."; N2 (a felled foe still takes its kind's next
    act) "... Scaffold Dummy 1: you take 6." and narrate-felled.test 1 red; N1 (the walk not into the Work's block)
    "... Scaffold Dummy: you take 6." and 2 red.
  - undo (stub, fight, hover Undo): head start "Nothing to undo yet.", after a play "Takes back your last play.", after
    END TURN "You can't take back your last move, because it showed you something you hadn't seen."; U1 (the kept
    step's page never kept) after END TURN "Nothing to undo yet." and undo-words.test red.
  - unread (stub, a scratch build with every intent unread, Names on by the settings drawer): head "Unread" under both
    stamps (photo pw/unread-head.png); R1 (named only with the game's own glyph) none, words.test red.
  - shield (stub, every Block 7, 42, 100, 999; ink against the body, x 2 to 22 of 24): head 19 / 14.5 / 9.68 px, inside
    by 7 / 4.6 / 4.6 / 4.6 px at 1024 and 1440, 11.3 / 7.4 at 2560. S1 (digits counted one short): 42 at 19 px, 100 at
    14.5, inside by 2.4 and 1.1 px on the stub's narrow face (delve's 0.617 em digits would stand out); parts.test red.
  - knock (stub, scratch layout: hero's feet at x 70; fight-3, three swings, END TURN, probe from rest): head leftmost
    ink 7.8 px (light), 11.3 (lively) inside; K1 (room read from the feet, not the drawing's back) -20.2 and -16.7 px,
    out; knock-edge.test 10 red.
  - fall (stub, scratch defeat pose; one Dummy at 6, the Strike that wins; fight and fight-3): head off 262 ms (hit pose,
    alpha 1: nothing waits at off), light 1342 (alpha 0.03 the frame before), lively 1330 (0.15), twice the same; F4 (a
    going's end read from 0) light 1197 / lively 1176 ms with the foe at alpha 0.88 / 0.91; fall-cut.test red.
