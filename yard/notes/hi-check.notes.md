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
- part 6 so far: text digest shard 0 base vs head e0460c36c: 51 of 51 the same. "run expert regular 1063010" now runs:
  47.4 s at head, 51.9 s at base, the same line ("won act 3 day 12 actions 919"). Head shard 1 running.
- part 3, the scratch lane ($S/hi/lane: worktree on local branch hicheck/lane-scratch at the live graphics lane's head
  3842eef27, clean at 01:57 UTC, its records copied; yard-hi-a e0460c36c merged, own install), port 4972, workers 1:
  G1 as merged: built 8e805ae7a966, facts (walker 1b22157e7936, build f5951c0a8635) and sweep "not this tree's",
  made again 60.3 s and 80.4 s, 2 min 26 s; every gate passes on 260 pages; art.screens band 15 of 20; cold-read
  advisory examined 0. G2 after a docs-only commit (5665b5355; build.json "5665b535", the bundle names no commit):
  build 8e805ae7a966, both "this tree's, read as they stand", 2.7 s. G3 one character in games/delve/client/intro.ts:
  build a397700d930a, both made again (58.9 s, 80.9 s). G4 delve's manifest names its screens tool (scratch commit):
  "the composed screens: not this tree's (no gate has filed ...)", made again in 8.7 s; stamp loops/.cache/delve/
  screens.json build a397700d930a. G5 nothing changed: all four read as they stand, 4.1 s. G6a a screen copied over
  another by hand: "the folder changed since the gate filed them", made again 10.0 s. G6b the character put back:
  build 8e805ae7a966 again (one source, one id), facts made again 1.4 s (frames cached), screens "composed from client
  build a397700d930a", made again.
- DEFECT (A's screens record): after G4 the lane had art-runs/yard-delve/final/print/screens/screens.json changed (the
  tool's timestamp), after G6a ten tracked screens (the tool's pictures are not byte for byte the same run to run). The
  gate writes them after the round's checkpoint, so the stage's end refuses lane.dirty (a fix round on nothing) and a
  regate refuses the lane as changed. Fixed 3e2b293e3: the gate checkpoints the stage's paths after its checks ("<id>
  r<n> records") and the regate's checkpoint file names that head. Test lanes-run/gate-records.test.ts (the dry run's
  scripted check can write files): red on the old code (T1 round 3, a fix round), green after. Suites: lanes-run 16,
  dry run 28, stage 49, typecheck 27.
- DEFECT (B's build.json): G6b's resize sweep failed a gate: "reward could not be swept: page.evaluate: TypeError:
  Cannot read properties of undefined (reading 'ready')". main.tsx awaited build.json before the store and the hooks,
  and every loop opens a page then asks __yard.ready() at once. Shown on the stub (pw/race.ts, build.json delayed 800
  ms by a route): head 3 of 3 "no __yard"; base (8ebb1e85b, no build.json) 3 of 3 ok. A player's page drew nothing
  until the file answered too. Fixed b275b5cad: store and run log start with no commit and are given it when the file
  answers (Store.nameCommit draws the title again); the hooks' ready() waits for it; the render waits for the fonts
  alone. Spec gfx/input/build-file.spec.ts (build.json 1.5 s late): red on the old code, green after; race probe 3 of
  3 ok, title "Stub · 3e2b293e-dirty". Shell suite 47 files 281.
- part 2, the cold read on the scratch lane (records of G6b: client build 8e805ae7a966, walker 1b22157e7936):
  `node harness/readers/stage.ts --game delve --question words --sample 12`: route 181 lines (52 recorded pages and the
  telling's 20 scenes); calibration 8bda86ab1e3b2cab; seated codex and claude-sonnet; replaced claude-opus and
  claude-haiku, each "passed the plant a speech of 124 words in one mouth" (HI-A's run seated haiku: the plant is read
  differently run to run, and two seats is the least that decides); 24 answers asked (12 lines x 2), exit 1 "lines
  left: run it again" (the 12-line bound). Ten answers read (seed 20261210): each a reader's, naming its control or
  line and what it does (FAST, Close, Motion OFF, SETTINGS, NEW RUN, NORMAL, Instant, the hook); none boilerplate. The
  sample's 12 lines are the title page's and the settings drawer's, in route order.
- FINDING (not fixed; for the next unit): the owner's line fails on delve's route for the wrong reason. Every reader
  answered "a person would say this" (say yes) and failed it only on "carbon" and "Dot" not yet known; opus and codex
  gave the line itself as what a person would say. Laid on the reference's route after Ida's "That's my Dot ... Will
  you bring her home?" (tools/owner-probe.ts, one call each): opus fails it on wording; codex, sonnet and haiku pass it.
  So on any game but the first, the plant is failed by every reader and tells nothing; a reader that passes the
  owner's line in its own context (codex here and in the HH check) is seated on delve. A right plant (laid where its
  words are known, graded on its wording) would seat at most opus, which passes the long speech: no panel. Needs a
  design: not a checker's small fix.
- trace gate (trace-shard.ts, two shards, head archive at e0460c36c; nothing the first game plays changed since):
  101 played, 0 differ; the record now holds "run expert regular 1063010" (won act 3 day 12, 919 actions).
- G7 on the scratch lane with this branch at d22e5cea2 merged (all five fixes): built a6550e5b098c; facts 76.8 s,
  sweep 81.8 s, screens 10.0 s made again; every gate passes on 260 pages, the resize sweep among them; art.screens
  15 of 20; words.cold-read-list (advisory) examined 181: 12 read by both seated readers, 169 with no answer yet.
  tools/next.ts (afterGate on the live state now, r7 band round, look 3 of 3, band 1 of 3, with G7's verdicts): band
  round r8 "bands open: art.screens 15 out" whatever r7 leaves; an art.screens item without `band` (r7's shape) is
  listed at the look ceiling; with `band` its words join the why. With G6b's verdicts (the race): fix round r8.
- delve's own client tests at the merged scratch lane: 7 files, 250 pass (the beats tests the HH check saw red were
  mended by the lane).
- first game's wiki (packages/wiki/bin/build.ts --game four-dollars) at base and head: 365 files and the report each,
  diff -r empty. pnpm game --game four-dollars --workers 2 at d22e5cea2: ok, 38 of 38, 341.4 s (fast tests 4068, 22
  skipped; harness 263; screen 179; briefs 74; story 47 + 1 skipped; intake 69; wiki 360 pages; art check 47, 12
  skipped: this worktree's b-quiet pictures are pointer files and YARD_ART_RUNS is not set).
- pnpm gfx --game stub: ok 50 s, facts 26 of 26 plants (the wrapper fan shown at 1440 and 1024). Break W1 (a card's
  wrapper lifted as a layer, cover.ts): facts 24 of 26, "cards in reach in overlapping wrappers NOT SHOWN" at 1440 and
  1024, FAILED; put back. pnpm gfx:input --game stub (port 4975): ok 3 min 20 s, sweep 8 screens 3 plants, 22 specs
  (build-file.spec.ts among them). Machine suite 42.
- the trunk moved while I checked: T7's r7 gate ran at 03:07 UTC on HH's harness: every gate passed, art.screens
  passed (20 of 20), cold read examined 0; T7 ended listed (lane merged 9fb60486e), T8 passed, A1 and G1 held at stop 1.
  New asks to the harness: T7-screens-stamp (answered here: the id leaves out the commit) and T7-wall-mend-words is
  gameplay's. A third game, beast, started (T0). Merged origin/yard-trunk at the end (b22293783): data only, no harness
  code. r7 was a band round that brought its band in: finding 4's case, live.
- final suites at b22293783: typecheck 31 clean; ledger check ok; pnpm game four-dollars 2 workers ok 38 of 38 263 s
  (fast 4071); stage 49; lanes-run 16; dry run 28; shell 281; delve client 268. Scratch lane worktree and its branch
  removed; base/head archives removed.
- reports: notes/harness-HI.md, notes/harness-HI-check.md.
