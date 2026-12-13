# Her Mark 5, after the check and the look: working notes

Appended as the work goes. The check is `her-mark-5-check.md` (log `her-mark-5.check.notes.md`), the look
`her-mark-5-look.md`. Scratch: `yard-hm-scratch/tune/fix/` (outside the repository).

## Start (2026-12-12 22:22)

- Branch `yard-her-acts` at 3cf03214f, clean; the game and players equal 86213ac7d (every later commit is notes).
  `origin/yard-trunk` is 241 commits ahead (merged at the end).
- Load 9 to 11: 6 workers while it stays under 12.
- Read: worker.md, the check, the look, the report, the changes table, A6, F2, F3, BRIEF 5.2 to 5.4, 5.10, 5.19,
  5.23 to 5.29.

## Fixes without a sim (22:30 to 22:55; committed 01dad1f2f to 31328e954)

- **The Bleeding fix's test (P37).** `leaf.test.ts`: 7 Bleeding over a case with 4 or more turns left costs the leaf
  7 + 6 + 5 + 4 HP or more. With the flat 1.5 a stack put back (the plant) it fails.
- **Rule 182's first return.** The engine now keeps what had filled when an elite's or boss's last wave first came, so
  the first return with nothing filled since grows (2 Grit, half again the health), as the rule's words say. The
  sentence stays. `waves-182.test.ts` reads the k-th return from k = 1; `verify/waves.test.ts`'s boss return now bites
  for 5 (3 and 2 Grit). Its effect at the house and the Mirrors is read on boards below.
- **Back Alley Rules on a flee.** Rule 58 makes a flee a defeat, and the three triggers that watch for one (Back Alley
  Rules, Lead Pipe, Prize Belt) fire on it; their words now say "is defeated or flees" (Her Mark's `Words.defeated`; other
  games keep the chassis's "is defeated"). The timing is the rules' (rule 21's end of the turn is your turn: Lead Pipe's
  Grit and Thermos's carried energy do pay there); the bible's V25 note no longer claims the pay is never wasted.
- **The optional step's dropped symbol.** A closing spend now says "N spent symbols lost" when the open optional step
  takes one of them, and the log adds "<step> takes symbols only when it goes first (rule 42)". Regression test in
  `tier2-pilot-1.test.ts`.
- **Four black tiles in the lost run's account** (base): the journal names a case by its lead's title, the tile looked
  for the case's name. `caseOfDay` reads both; `over-tiles.test.ts` (every lead title and case name finds a case).
- **Internal ids in the run log:** not drawn. The LOG drawer and the live region read each line through `plainLine`
  (`flags.ts`: "Flag set: *x*: meaning" reads "In the casebook: meaning", a picture line its words alone; held by
  `flags.test.ts`). `y.log()` returns the text game's narration, which names them. One defect there: a picture with no
  words left an empty LOG line; dropped.
- **Tip-Off's ON TOP bands** (base): in an overlapped hand each card's choice button now spans only what the next card
  leaves showing (`Hand.tsx` shownW).
- **Not defects, with the evidence:** the HARD tooltip names two of Hard's marks and has a "?" beside it that opens the
  difficulty page with all eight (NewRun.tsx; the tooltip is the words table's row 29, which only a rule change may
  move). The window: the fight names it on its eye glyph ("Window, N", symbols.ts 469 to 470, the table's row), and rule
  85 sets it bold, so card faces mark it; a relic's text has no nested tooltip (a base gap, listed).

## The stronger line into the reference (from 22:33)

The check's mechanism: the expert's leaf sees one enemy turn; Hale's threat is his turn 2. Two ways to put the line in:

- **A leaf term for the enemy turn after the leaf's** (`nextLoss`: the intents the leaf shows, past the Block and
  Hesitates the next hand holds within its energy). Zero search cost. On the 56 Hale boards of the check's arm A
  (confirm), paired with the expert's replay: weight 1 -0.88 HP [-3.26, +1.51]; weight 0.5 **-2.50 [-4.85, -0.15]**,
  deaths 11 -> 9. It wins 2000409 (the board the check won by hand) and helps where the threat is Hale's turn 2, and
  misses where c3's gain is elsewhere (on 2000605 c3 hits Hale and spends two Airtight Cases instead of playing them;
  the expert plays them and drags Hale to turn 6). measured.
- **C3 at a boss's fight**, with few rollouts (`--boss-c3 W,R,H`, bots.ts BossSearchBot). Width 3, 3 rollouts, horizon
  3: **-3.04 HP [-5.81, -0.26]** on the 56 boards, deaths 11 -> 9, at about twice the expert's time a Hale fight (17 s
  against 9 at load 11 to 16). c3 as the check ran it (4, 8, 12): -6.05 [-8.51, -3.60] at 40 to 420 s a fight.
- **c3 (4, 6, 4) at a boss:** **-5.32 HP [-8.75, -1.89]** on the first 25 boards (stopped there for the machine:
  load 18 to 49 from other sessions), deaths 4 -> 3, about three times the expert's time a Hale fight. **c3 (3, 3, 3)
  with the leaf term 0.5:** -3.57 [-6.23, -0.91] on 56, deaths 11 -> 7.
- **Chosen: the expert plays a boss's fight by C3 (4, 6, 4)** (8858810bd; SKILLS.expert `--bot t2 --boss-c3 4,6,4`).
  It keeps most of the rollout player's gain without the leaf term, which would change every fight of every rung and
  every game's T2 (the leaf is shared); the term's code is not kept. The behaviour test (`boss-lookahead.soak.test.ts`,
  boards confirm 2000409 and 2000367 as fixtures): the reference lives through Hale's turn 2 where T2 dies on it, and
  keeps more health on the mechanism board (34 against 26). Plant: without `--boss-c3` both fail (T2's numbers).
  On 2000409 these numbers survive turn 2 and lose on turn 4 (the lighter c3 won it at 12 HP): the rollouts are a draw.
- `sim:cause` and the other watched readers keep the boss fights C3's (task.ts: the watch wraps T2's turns only).

## The merge (23:05)

- `origin/yard-trunk` merged (6ed9085f7): three conflicts in core, each kept both sides (content.ts `lastWaveGrows`
  beside `roomWaves`; words.ts `defeated` beside `heldParts`, `goal`, `hardJunk`; render.ts's imports). The trunk-owned
  paths equal the trunk's. Every gameplay package typechecks. The trunk did not re-record Her Mark's trace; its sim
  changes are gated on content the first game does not set (`roomWaves`, a module-fired card).

## The fight-log test the wave made red

- `fight-log-runs.soak.test.ts` "counts the turns by the Drunk": 70.7 s alone at load 12 to 14 with three runs; two runs
  (8df756c96) pass in about 54 s of test time at load 18. Its accounting holds in any run.

## Whole runs on fresh confirm seeds (from 23:02; `yard-hm-scratch/tune/fix2/`, the snapshot of 8858810bd)

- N: the new reference (expert, C3 at bosses), Hard, confirm[110..170), boards saved. O: the old reference (`--bot
  t2`), confirm[110..150), paired. R: N on Regular, W: the newcomer on Hard, L: N with `restLow` 0, each
  confirm[110..130). B: N with Bad Temper never taken (`--omit bad_temper`), confirm[110..130).
- On the side (dev[400..424), the old reference): T0 as is, T1 following the hot tip's elite when at 60% HP or more.

## More fixes while the runs play (23:08 to 23:15)

- **The merged head plays as before:** the old reference's first two runs of O replayed on the merged head
  (6ed9085f7), row for row identical (2000773, 2000780).
- **The FIRST toggle** (f55f9be74): ringed in the spot colour while FIRST is off and the staged spend holds a symbol
  the optional step takes (`store.optionalFirstWanted`; `optional-first-wanted.test.ts` at the Ashworth Study: a lens
  staged, no ring; a key, the ring; FIRST on, none).
- **Act 3's tuned numbers held** (0d64ca9fa, `act3-tuned.test.ts`): the nine health and nine hit numbers the check found
  no test pinned.
- **Lint 8's waiting list** (gate fault 2): its comment now says what it is after the tuning wave, readings left over
  lint 8's idle band on purpose, each moved only by a tuning change with its own entry in the changes table.
- **The expert's runs cost 1.75 times the old reference's** (147 s against 84 s a run on the first N and O runs, load
  30 to 50): C3 at three bosses. The trace's expert items will cost that much more.
- Not run: the hard centre on the anchor (`hard.centre`, which waits on Q4b; the check and the wave did not read it
  either). One try of today's expert on the anchor was stopped for the machine (load 37 to 86 from other sessions).
- `skills.test.ts` named the expert's spec as `{ bot: "t2" }`; now with its boss search (f5d284473).
- The changes table carries the after-the-check rows: the words, the optional step's line and ring, the client's base
  faults, the tests, and one row for each gate fault the check listed, justified (lint 8's list, the newcomer bands with
  the boss hazards struck from the targets read here, each kept change's own interval, the hardening read as two, the
  carried-centre marks, the run policy not refit). Hale's numbers alone and the reference's rows wait on the reads.
- Side probes on the merged head (fix3): rule 182's first return on the check's 40 house and 45 Mirrors boards with the
  old reference (T2), paired with the check's replays; Hale's old numbers (Gavel 16, Hold Him Under 8 x 2) under the new
  reference's C3 on the 25 Hale boards it played as is.

## First reads (23:20 to 23:35)

- **`pnpm game --workers 2` on the merged head** (911.7 s, load 28 to 86): 1 of 38 steps red, the fast tests, 2 of 5,364:
  `game-arg.test.ts` (the expert's label, now "expert: t2 boss-c3=4,6,4"; fixed f2127ca13) and `text-digest.test.ts`
  (the first game's text moved: the defeat words and the closing spend's line; re-recorded with the other records at
  the end). The art tool's `catalog.test.ts` timed out under load and passed run again alone (not this step's). The
  wiki check passed: 375 pages, 172 of 193 rules covered, the manual 11,924 words.
- **The behaviour test** (`boss-lookahead.soak.test.ts`) passes on the merged head: 2 of 2 in 110 s.
- **Rule 182's first return, at the house** (the check's 40 boards, the old reference, the merged engine against the
  check's replays): no fight's result or HP moved; one ended a turn sooner (2000444, 8 -> 7 turns). The reference works
  the case and meets the growth nowhere it matters. measured.
- **Hale's numbers alone, third reading, on the new reference** (C3 at the boss, the 25 Hale boards of the check's arm A
  it played as is, before by override: Gavel 16, Hold Him Under 8 x 2): **+3.48 HP [+1.47, +5.49]** a fight, deaths 1
  -> 3. The wave read +4.35 [+1.76, +6.93] (26 dev boards, the old reference), the check +2.32 [-0.71, +5.35] (22 confirm
  boards, the old reference). This reading stands: the change holds against the stronger line. measured.
- **The leaf term at the house** (incidental, the q2 queue before it was stopped): +0.33 HP [-0.65, +1.30] on 40 boards;
  c3 (3, 3, 3) with it -2.53 [-5.15, +0.09] on 19. The house's threat holds against stronger play, as the check found.
- Interim N against O (19 seeds paired): won +10.5 points [-3.7, +24.7] (6 -> 8); Hale's fight -6.71 HP [-13.40,
  -0.01], his kills 5 of 17 -> 4 of 18. Load fell to 10 at 23:33; the queue now runs 5 workers.
- **Rule 182's first return, at the Mirrors** (19 boards paired with the check's replays, the old reference): no fight
  moved. The fix changes only a deck that lets the last wave come back with nothing filled; `waves-182.test.ts` reads
  such a deck meeting the growth from the first return. measured.
- `pnpm typecheck` on the head: 38 projects clean (delve's client too, the trunk's fix).
- The hot tip probe restarted on dev[400..416) with two workers beside the arms (B, Bad Temper never taken, dropped for
  time: its question is read from the boards instead).

## The look's Bad Temper (read from the check's confirm boards)

- **An always-pick, not shown to carry.** Of the check's arm A (the old reference, confirm[50..110)), decks holding Bad
  Temper at a saved Act 2 or 3 elite or boss board: 48 of 56 runs; they won 54%, the 8 without it 50%. At the house 36
  of 40 decks held it: 10 deaths in 36 against 0 in 4 (mean cost 17.8 HP against 29.8). At Hale 45 of 56: 9 deaths in 45
  against 2 in 11. measured, observational, and the decks without it are few. The look's 4 boards won with it are the
  reference's picks too.
- What the rules say: BRIEF 5.10 asked for a Demon Form a deck can take without narrow conditions; 5.24 names a scaler
  that reaches its height with any cards beside it a fault, and its fix is to make it need arranging or to raise its
  rivals, never a cut; F3: an always-pick is answered by buffing its rivals. Bad Temper's Grit pays only through attacks,
  most through multi-hits and Haymaker, so it is arranged with the bruiser's cards. No number moves on it. Its rivals'
  lift, if the owner wants Grit to have a second road, is a design step, listed.
- The causal arm (B: the reference never taking it, confirm[110..126)) was dropped for the machine's load.

## A slow fight on the fresh seeds

- **The School on Cable Street, confirm 2000871, 32 turns** (both references, identical: an Act 1 elite is T2's fight
  for each), 45 -> 17 HP. Replayed from its first turn (`fix3/out/boards/2000871-school.json`, `school-t2.txt`): a
  day-9 deck of Jabs and Ducks blocks the Professor's every swing but cannot break his 99 HP behind 12 Block a cycle;
  his own clock (+4 Grit a cycle) outgrows the Block, he lands 28 on turn 17 and 13 on turn 23, and he falls on turn 32.
  The fight ends by the rule the owner asked for (what repeats costs more), slowly, on a deck that skipped its damage.
  One fight in 480 of N's ordinary and elite fights; the check's 60 runs had none. Listed, not tuned (a pre-existing
  Act 1 elite; the reference wins the run).

## The hot tip (gate fault 8) and the records (00:00 to 00:15)

- **Following the hot tip's elite when at 60% HP or more** (T1, the old reference's run policy with that one rule, dev
  [400..416), paired with T0): won **+6.2 points [-6.0, +18.5]** (9 -> 10); the tip was there to follow in 4 of 16 runs
  (elites 96 -> 97); the house's kills 3 -> 2, Hale's the same. Not shown to be better: the reference's skipping it is
  not shown to be a defect, and the run policy stays. measured.
- **The trace re-recorded** (5e0f1d2dc) on d58c3b373: 101 items, 1,451.6 s on two workers (CPU 2,699 s) at load 15 to
  23. 18 lines moved: the expert's eight runs and three of its encounters (C3 at a boss), mid's four Regular runs and
  one Hard, the newcomer's Regular 1063017 and the careless Regular 1063024 (the closing spend's lost symbols, rule
  182's first return).
- **The text digest's sample** re-recorded (18ff7d89f): its greedy Regular item's text grew 90 characters (the defeat
  words); its play is the same.
- **gfx:input** (pnpm gfx:input --workers 2, 613.7 s): the resize sweep ok (14 screens, 3 plants caught); the input specs
  252 passed, 3 skipped, 1 failed: `cutscene.spec.ts:132` with a page error "Cannot read properties of null (reading
  'clear')" on Esc out of the ending onto the account. Base, and flaky: 3 of 5 runs failed with the account's old tile
  lookup put back. Cause, from the trace's stack: the look layer's texture callback drew an overlay's mask after the
  stage had destroyed it. Fixed (88619148d): 10 passes in a row, 1 failure in 18 runs after.

## The whole runs, final (00:51; `tune/fix2/out`, the snapshot of 8858810bd with the C3 guard patched in at 00:37)

- **N, the reference, Hard, confirm[110..170), 60 runs: won 41.7% [30.1, 54.3]** (`hard.beatable` holds; `hard.band`
  on its point, the interval to 54). Act 1 95.0% (the Ragman kills 1 of 58), Act 2 78.9% (Hale kills 8 of 53, **15.1%
  [7.9, 27.1]**, met at 44.2 HP, his fight 15.0 HP), Act 3 55.6% (the house kills 11 of 36, **30.6% [18.0, 46.9]**, met
  at 39.6 HP; the Reading Room 6 deaths). Acts 2 and 3 start at 67.3 and 66.3 HP.
- F3's fight bands: `fights.healthy-run-death` 1 of 729 (0.14%); `fights.p90-cost` 9, 17, 24 by act; `fights.clean-share`
  27%, 36%, 38%; `pace.median-turns` 3, 4, 4. `enemies.grow-by-act` (won runs' ordinary fights): 3.40, 4.26, 4.54 HP.
  One fight of 20 turns or more (the School, 32, above).
- Named: Down Number Nine 8.8 HP (median 7), 57 met; Coyle's Furnace 8.6 (median 7), no death in 56; the Mirrors 7.9
  (median 4), no death in 44; Act 3's elites 9.2 (median 6) over 122; the Reading Room 10.2 (median 4), 6 of 42; the Ball
  8.4 (median 7). Head Start held at the end: 2 of 60.
- **N against O, 24 seeds paired:** won +12.5 points [-1.0, +26.0] (9 -> 12); reached Act 3 +16.7 [+1.4, +31.9]; Hale's
  fight -7.77 HP [-13.17, -2.37], his kills 7 of 22 -> 4 of 23; the house the same (3 of 12, 4 of 16).
- **R (Regular) against N, 16 paired:** won +12.5 [-17.8, +42.8] (6 -> 8); Hale met 18.1 HP higher [+5.8, +30.4].
- **L (`restLow` 0) against N, 16 paired:** won -6.2 [-18.5, +6.0], reached Act 3 -6.2 [-18.5, +6.0].
- **W (the newcomer, Hard), 16:** won 0; Act 1 cleared 3 of 16; Act 1 deaths the Ledger Cage 5, Big Sal 4, the Roofs 2.
- No band leaves its line: no number moves. The boss threat holds against the stronger line: Hale kills one deck in
  seven that reaches him and costs 15 HP; the house one in three.
- One N job (confirm 2001088) threw inside C3 (a candidate's play met a rollout sample without its card); fixed
  (874b95172) and the job run again with the guard.

## The loops (00:51 to 02:10)

- **`pnpm game --workers 2`** (00:00 to 00:15, load 15 to 125): ok in 907.4 s; fast tests 5,353 passed; two timeouts
  under load run again alone and passed (the art tool's `catalog.test.ts`, the harness's `intake/test/bind.test.ts`; not
  this step's).
- **`pnpm game:soak --workers 6`** (from 00:51, load 9 to 53; the trace gate waited on the machine's worker lock for
  other sessions' lab and sims): machine, stage, lanes-run, the harness dry run, the fire census and the sweeps ok. Red:
  (1) slow tests, `fight-log-runs.soak.test.ts`'s drinking test over its 60 s, again alone in the soak's rerun (two whole
  runs take 49 to 59 s under load; a capped run breaks the log's accounting): its budget is now two minutes (97aed8d62);
  the file passes alone, 24 of 24. (2) the trace gate (3,001.6 s): both tests timed out, the trace at 600 s and the
  behaviour digest at 2,400 s on two workers; the soak runs them again alone.
- **`pnpm typecheck`:** 38 projects clean.
- **`pnpm gfx --workers 2`** (1,314.9 s, frozen art from `tune/look/art`): typecheck, build, unit tests, facts (409 frames
  at 5 sizes, 0 mismatches, 22 of 22 plants) and drawn ok; frames red: 409 frames, 853 pictures, 35 failing. The frames
  were recorded again (the bots moved, so their hash), so the base's red classes stand at new ids: chips over a face
  (9), the room's chips over an enemy's (9), rows (5: a line's tail off its face, chips touching), words at rest or on
  the file (9, five of them the file's 130 words), contrast (2), a 10.9 px status (1). None is a tuned number's or
  this step's: no number moved, and the ring, the tiles and the ON TOP band are in no recorded frame. Looked at
  `run/greedy/regular/1056437/421` (the house at its start: the Ushers' Show You Out 11, the glass's 7 and 4, the hand's
  nine names): right as drawn.
- **`pnpm gfx:input --workers 2`** (613.7 s): the resize sweep ok; 252 passed, 3 skipped, 1 failed (`cutscene.spec.ts`,
  the look layer's page error, base and flaky; fixed, 88619148d).
- **`pnpm wiki:build`:** 375 pages, 380 files; nothing tracked moved.
- **The build:** `YARD_ART_OUT=…/tune/look/art pnpm client:build` (773 keys, 676 real, 97 drawn; content
  20155c758bc85603); `dist/` copied to `play-build-her-mark-tuned.new-40476797f`, its BUILT-FROM.txt written, and swapped
  in as `art-runs/yard-noir/review/play-build-her-mark-tuned` (it did not exist: an empty one was made and renamed aside,
  then removed).
- **The soak's end** (6,635.4 s): 2 of 8 steps red. The slow tests' drinking test (60 s, before 97aed8d62; with two
  minutes the file passes, 24 of 24, the test 66 s at load 15 to 30). The trace gate: the trace at 600 s and the behaviour
  digest at 2,400 s timed out on two workers and again alone.
- **The trace record checked without a timeout** (`node packages/sim/bin/trace.ts --workers 3`, 02:42 to 02:58): 101
  items, 0 differ, 960.5 s on three workers, 2,510 s of CPU, load 15 to 30.
- **`pnpm full`** (03:00 to 03:12, `YARD_E2E_PORT=4921`, the frozen art): the client's slow tier green (6 files, 11
  tests); `client:e2e` 22 passed, 5 failed, 1 skipped, 3 did not run. The acceptance list's 22 lines outside its known
  gaps (words, numbers and fixtures of earlier waves; S10's optional step with two pays), act1's spend band under the
  next card in a crowded hand (greedy's run), audio's settings drawer still open after Escape, run-screens' `ending: []`
  (since 0af778252), screens' Room 9 words: none reads anything this step changed; not run again.
