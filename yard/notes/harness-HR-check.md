# HR, the check and the merge (2026-12-10)

The independent check of harness unit HR (builders A, B and C), and the merge. I built none of the three. The unit's
report is `harness-HR.md`; my log is `hr-check.notes.md`. Scratch, outside every checkout: `yard-hr-scratch/check/`.

## The merge

Branch `yard-hr-a`. `origin/yard-hr-b` merged clean (8f258f524). `origin/yard-hr-c` conflicted in the ledger alone
(a27c759b1): both sides appended rows. Kept the trunk's LN72, B's `B5.14-scene-shown` and `L57-figure-size`, C's
`B5.24-scales-said` and `L52-examples`, and C's rebinding of L26, L141 and L142; no other row moved. The trunk was merged
again at the end (below). HQ is not on the trunk (`origin/yard-hq` is ahead of it, unmerged), so none of HQ's work is
here and none of it is touched.

The lines the builders left for the merge:

- A's: `mechanic.scales` reads a card whose face carries a `mech` operation (`moduleData`). Taken, and the same gap in
  C's `mechanic.scales-said` closed (defect 1).
- B's: a T7 line saying the template's parts a slice keeps. `harness/stages/T7.md` stands at 499 of its 500 words
  (`stage-texts.test.ts`), so the line went into the recipe it names, `notes/harness-X5.md` step 6 (4664735c2).
- C's: the `mechanic.scales-said` line in `X4-contract.md` (775e43dec).
- Not mine to make: the second game's lane sets `firstMoveShown`; the third game's T7 draws `observation.screen.caged`.
  Both are in the unit report's list for the live games.

## Defects found and fixed here

Each has a test that failed before the fix and passes after (the seventh is a test's own fixture).

1. **The scaling gates could not see the third game's cards** (775e43dec, f29bad803, 3f493dddd). `mechanic.scales`
   and `mechanic.scales-said` read only cards with a `mech` table, and only the defining module's statement. A card
   that speaks to a module through a `mech` operation on its face (A's T3-card-mech, the third game's way) was not
   read, and neither was a risk module's statement. On the herd fixture both gates passed four module cards with
   nothing stated. Now they read cards the way the scaling measure does (`moduleData`, `moduleScalesOf`). Tests:
   `harness/test/mechanic-scales.test.ts`, `mechanic-scales-said.test.ts`. T4's text and the gate's needs line now
   say "a module's statement".
2. **The map key drew "Unknown" with a fight's glyph** (dc55050e4). Seen in the fixture plan's `run-map-1-11` at
   1440 by 900: when no Unknown room was still ahead, the key took the glyph of the Unknown room the player had
   entered, which shows as the fight it turned out to be. The key then showed the same arrow for "Fight" and
   "Unknown", while the Unknown rooms walked past still showed "?". Now the key takes its glyph from a stop ahead
   first, then a stop walked past, and only then a stop taken. Drawn again after the fix, the same frame's key reads
   "? Unknown". Test: `packages/shell/test/run-map.test.tsx`.
3. **A fight with no step crashed when it started soured** (339c4a7fe). This also happened on Hard in Acts 2 and 3.
   The cause is in `effectiveCase`: a case with no step (X4b, won by clearing the room) came back holding one beat
   that does not exist, and the fight's start threw "Cannot read properties of undefined (reading 'steps')". Every
   such fight crashes on these starts: the second game's, the contract fixtures', the third game's shape. The trunk's
   own whole delve text digest crashed on its item 11, so the fire census and the trace would crash on 15% of
   sampled encounters. This is older than HR. Test: `packages/core/test/run/difficulty.test.ts`.
4. **The trace gate crashed on any game but the first** (f744b8ad4). Its bench item plays the first game's cases, so
   it threw "unknown case wine_cellar" before reading any item. The gate now skips the bench on a game that lacks
   those cases, as the text digest already did. Test: `packages/sim/test/trace-items.test.ts`.
5. **The room's line said "beat" in a game where nothing is beaten** (399c4a7fe). The line read "The last of them are
   in: beat the 1 standing to win the fight". A game now gives its own verb (`Words.beat`, "cage"). Without one the
   line says "beat" as before. Test: `packages/sim/test/contract/room-words.test.ts`.
6. **`yard wait` told the session to run it again too early** (76e233e45). With two jobs running, the line about the
   second job said to start the wait again. A wait started before `advance` has read the job that ended reports that
   job again and exits at once. The line now says to start it once `advance` has read the first job. Test:
   `harness/test/job-wait.test.ts`.
7. **The intake suite failed two tests at the trunk.** `bind.test.ts` gave its probe note the id LN90 and read every
   LN90 row and carry entry in copies of the real ledger and carry map. On 2026-12-11 the trunk wrote a real LN90
   (the second game's), so both tests read four rows and five stages where they expect three and one. I confirmed
   both fail at the trunk itself and fixed them here (8c35c9ff7). The trunk fixed the same tests meanwhile, by moving
   the note to LN9090 (60fdbd276), so the merge keeps the trunk's file and puts C's three new tests on its ids. The
   intake suite passes 127 of 127.

## 1. The third game's mechanic on a scratch game

`yard/games/zz-hr-pen` (never committed, now removed) was written from `docs/yard/harness/X4-contract.md` alone, not
from A's fixture. Its parts:

- `pen`, the defining module, with `atZero: "stays"`. At the turn's end the player chooses "Hold the door" or "Shut
  the door". Shut cages every thing at 0, up to two plus the bars, as one batch.
- `dare`, the risk module.
- Point and Glare: aimed cards whose `mech` operation carries their target.
- Bars: sized by a core count.
- Holler: grows with snares set this fight. Its partner is Snare.
- Hum: grows each turn by itself.
- Dare: carries parts for both modules.
- `playedStaysOut`, and the word "is caged".

The checks run on it:

- **Text game**, played through `play.ts --json` and replayed in the plain text game (`check/pen/textfight.ts`). Whole
  fights were won on seeds 3, 5 and 8, and two things were caged at one press ("Thing 1 is caged. Thing 2 is caged.
  The room is cleared: more come in. Thing 3 arrives"). The next wave came in only after the batch. The last cage won
  the fight. A card could not be aimed while every thing was at 0 ("it needs a target, and none can be aimed at
  now"). Each card's words came from its data ("Put up 1 bar, plus 1 for each card you played this turn."). A hand of
  fifteen is listed whole, with every card's words.
- **Trace gate**: 100 items written and read again with 0 differences, after defect 4. Before it, the gate threw.
- **Saves**: on 60 seeds, a save taken mid-fight after a cage, with a thing at 0 still standing, was resumed through
  `migrateSave` (`check/pen/save.ts`). All 60 showed the same screen on resume, cages included, and all 60 reached
  the same end. 102 presses caged two or more things.
- **Players**: expert, mid, newcomer, careless and greedy each played 30 runs. Every run ended, none capped; they won
  0 or 1 of 30, as the scratch game's fights are harder than its cards (the expert won 3 of 30 with a cage priced at
  three times its foe's health, section 2). The random runs showed 0 problems.
- **Fire census**: every card was played, `content.fire-census` passed, 0 problems. Before defect 3 it crashed.
- **Scales statement**: `mechanic.scales`, `mechanic.scales-said` and `mechanic.contract` pass, 7 cards read. Before
  defect 1 both scales gates read 0 cards. My own breaks of a scaling card's statement:

  | Break | `mechanic.scales` | `mechanic.scales-said` |
  |---|---|---|
  | Holler stated as nothing | passes | fails (missed) |
  | Hum stated with Holler's count | passes | fails (missed and stray) |
  | Bars also stated as growing each turn | passes | fails (stray) |
  | Holler's count renamed in the statement | passes | fails (missed and stray) |
  | Snare stated as growing | passes | fails (stray) |
  | the risk module's Dare stated as growing each turn | passes | fails (stray) |
  | the defining module states nothing | passes | fails (missed, twice) |

- **The first two games**: the first game's trace has 101 items, 0 different, identical (1,343 s). Its sample text
  digest is the same. The second game's sample digest is the same at the base and at the head. Its whole digest of
  100 items crashed at the base (defect 3). With that one fix applied to a base worktree, the whole digest is the
  same at the head.

## 2. The routes measure on that game

No damage wins the scratch game's fights. Seeds 1 and 2:

- **Hum, which grows by itself**, reads self-starting at both seeds (2.51 to 2.70 against a line of 2.50).
- **Holler, which needs its partner**: the partner search names Snare at both seeds (1.71 and 1.73 with Snare, 0.83
  and 0.85 alone). The route reads "dead" because my plant is weaker than the line, not because the measure misread
  it.
- **Found**: a module that prices a cage at its foe's health, as the contract's worked example does, stalls the
  measure. The stress fills a room again only once it is cleared, so the lab's player leaves the last thing at 0
  rather than bring a full room in. The base's late damage fell to a tenth (0.99 against 8.23 a turn when a cage was
  worth ten times its health). With a one-snare Snare, Holler's partner went unread at 1x and was named at 10x. A
  module's card whose payoff is only module state was never played until `value` priced that state. Written into
  `X4-contract.md` (2c4f955b4). Not built: a refill that brings in one thing for each one taken.

## 3. The map

- **Counts on 500 seeds of my own**: my own rules on the scratch game, 13 rows, widths 2 to 5, hard fights from row
  3, `counts: { hard: { least: 3, most: 3, ways: 2 } }`, checked by my own route count (`check/map/counts.ts`). Every
  one of the 500 floors held 3 hard rooms. Every hard room was reached by 2 or more ways. No map had a fault. By
  weight alone, the same rules held 2 to 10 hard rooms.
- **Counts no map can meet fail `content.map-made`** (`check/map/unmet.ts`). Least above most, and a kind the map
  does not name, fail as `content.map-unmet` before any map is made. Twelve hard rooms from row 12, 5,000 ways, and
  most 0 of the fallback kind each fail as each map's own fault (500 of 500).
- **The route band**: on the fixture plan, whose hard rooms come back at the last fight, I used census seeds 7000 and
  up and paired runs on seeds 3001 to 3100 (`check/routegain/gain.ts`). The planned route won 63%, a random route
  25%, a gain of 38.0 [25.9, 50.1], and `content.route-gain` passes. On a flat map (every stop a plain fight, nothing
  left behind) both won 100%, a gain of 0.0, and the band fails with `content.route-idle`.

## 4. In a real browser, on the map fixture

`games/stub-plan`: `pnpm gfx` was green twice (97 frames, 5 sizes). `gfx:input` passed 43, with 6 skipped. `yard check
--stage T7`: every screen gate passes (`scene-shown` 25 pages, `map-shows-ahead` 45, `figure-size` 375). What I read:

- **1024 by 768**: the photo of the home row's scene shows its picture, "This is home." and CONTINUE. In the walker's
  record of `run-map-1-11`, the two hard rooms walked past (4c, 8d) carry their marks ("Walked past: it waits at the
  Boss."). The Boss carries "2" ("Waiting here too: Scaffold Dummy and Scaffold Dummy."), and the bar's count reads 2,
  the same as the engine.
- **1440 by 900**: the photos of `run-map-1-7` and `run-map-1-11` show the marks, the bar's count at 1 and then 2, and
  the Boss's badge. `reward-relic` shows the medallion, the name and LEAVE. `relic-taken` shows the relic in the bar.
  LEAVE is the page's control for skipping the prize (the frames runner fails a legal action with no control), but no
  frame shows the page after LEAVE is pressed. Defect 2 was found here.
- **My breaks**, each a copy of the client template in a scratch game:

  | Break | What stops it |
  |---|---|
  | `zz-hr-b1`: a declared scene never drawn (`Views.over` empty) | `screen.scene-shown`: "the run plays scaffold_call and no scene is drawn over the page (nothing is over it) (and 24 more)" |
  | `zz-hr-b2`: the marks dropped (the layer's map without what was left behind) | `screen.map-shows-ahead`: "stop 4c (Scaffold Hard 2) was walked past and left something a later fight reads, and the map does not say so (and 34 more)" |
  | `zz-hr-b3`: framed like `stub-frame`, figures drawn at 45% | `screen.figure-size`: "the tallest figure on the stage (hero) stands 135 px, 17.6% of the screen's height, under 20.8%: half the figure band a composed screen is read by (and 94 more)" |

  In each break, `screen.resize-sweep` also fails, because I ran no input loop on it.

## 5. The second game's two word asks

These were read on a scratch copy of its lane's content, which is the same as the trunk's (`check/delve-king.ts`).

- The King's fight, with the shield-bearer's shield and the sack: "The King 1: HP 825/825, Guard 0; Blow does nothing
  now: you have the shield that takes the King's first blow". Without the shield, the intent reads in full as before.
- A lead gone because its fight was already won, in the second game's words: "“His Folk” is gone: its fight is
  already won."
- The first turn's moves line, on fight 3. With the lane's content as it stands, a hidden foe's line reads "Strike,
  Two Blows, Stand Firm over and over; which is next is not seen". With `firstMoveShown` set on the copy, it reads
  "Strike (next), ...".
- The expert never reached Act 3 on 62 Hard seeds, so the King's line was read on a fight built for it, not in a run.

## 6. The job, the scaling breaks, the balance read

- **`yard wait` on a scratch run** (`check/job`). The run was made with `initRun`, and its jobs were stand-ins started
  by the runner's own `startJob`.
  - A job that wrote its result: the wait exited 0 when the process did, 11 s after an 8 s job (the poll is 5 s). It
    printed the job's last lines and "then: pnpm yard advance --game zz-job".
  - A job that died: exit 1, "has exited with no result: advance launches it again, and it continues from its chunks".
  - Two jobs: the wait exits at the first and names the other (defect 6). No job: it exits at once.
- **`mechanic.scales-said`**: my seven breaks are in section 1, and each one fails it.
- **The balance read** of the owner's five recorded runs of the second game, read only and copied from the main
  checkout's `playtests/runlogs`: 9 lines and 149 words on the first screen. Three lines checked by hand, by replaying
  the runs on their own builds (worktrees at 2e351b61 and 3842eef2, `pnpm sim:runlog`):
  - "Five runs on Hard: two won, three lost in Acts 3, 2 and 1." True. The end records show two won and three lost.
    The losses came at Act 3 day 3 to the Cage-Tenders after 14 fights won, at Act 2 day 4 to the Stair Watch after
    9, and at Act 1 day 6 to the Great Tor after 5.
  - "Never taken: Muffle (offered 24 times), Topple (24), Lampstone (20), Pick (20)". True: 24, 24, 20 and 20 offers,
    none taken, counted from the replayed decisions.
  - "You lost 1 of 39 ordinary fights entered above 60% health". True: Watch on the Shelf is an ordinary fight, it
    was entered at 60 of 70 health, and it is the only such loss.

## 7. The new checks

Each check was run through the registry as built and under each of its plants (`check/plants.ts`):

| Check | As built | Its plants |
|---|---|---|
| `screen.scene-shown` (T7, G2, G4, J1, F1, F6) | passes on stub-plan (25 pages) | `scene-undrawn` and `scene-unrecorded` fail it |
| `screen.figure-size` (the same stages) | passes (375 pages) | `figures-shrunk` fails it (`screen.figures-small`) |
| `screen.map-shows-ahead`, new plant | passes (45) | `map-left-unmarked` fails it (unmarked, waits unshown) |
| `mechanic.scales-said` (T4) | passes on the first game and the stub, 0 cards read | its three plants fail it, each by its own fault |

The live games right now: the Beast's T3 is done (round 3) and its T4 is ready. The second game's T3 is running
(round 6) and its T4 waits. No new gate stops a stage either game has passed. Each game's next T4 meets
`mechanic.scales-said`, and fails `scales-unsaid` until its plan gives `scalesSaid`. That is right, because a
statement nothing reads against the cards was the second game's T4 failure.

## 8. The first game

Its text digest and trace are in section 1. `pnpm game --workers 2` and the remaining runs are under "Runs at the
end".

## 9. The live games (read only)

I made the briefs at the base (a base worktree) and at the head, from a copy of the trunk's runs:

- **T4 (the Beast's next, and the second game's after its T3)**: gains the gate `mechanic.scales-said` with its needs
  line, the plan paragraph on `scalesSaid`, the rows `B5.24-scales-said` and `L52-examples`, and `L26` told until
  `stack.second-use` is built. The gate's needs line also changed in wording.
- **T7 (both)**: gains `screen.figure-size` and `screen.scene-shown`, with their rows and needs lines.
- **By hand at the merge**: the answers and notes in the unit report's command list, and nothing else. I ran each one
  twice on a copy of the trunk's runs: the first run changed the games' asks, journals and late notes (13 asks
  closed, 4 notes placed at the Beast's T4, A1 and T7 and the second game's T4), the second changed no file, and the
  ledger was not touched.

## Still not held for a new game

- A room refilled under the measure's stress stalls when the module's `value` prices a removal below the room it
  brings in (section 2). Written in the contract, but nothing checks it. A refill of one for each thing taken is not
  built.
- A Rest room that offers rest or study, one or the other (beast T3-map-rules (2)).
- The text game names two caged things of one name the same way ("Thing is caged." twice).
- The second game's own words still print "HP" and "The King 1" for a lone foe. That is its lane's to state
  (`Words.health`, `foeNumbers`).
- A late note already written as the owner's cannot be marked as the maintainer's (C's "Not built").
- Asks not answered: delve LN70-holder (HQ's), T3-greedy-turn, T3-rides-by-damage, T3-routes-tier; beast
  T3-map-rules.

## Runs at the end

From `yard/`, one run at a time at 2 workers, `TMPDIR` in the scratch. The machine's load stood between 15 and 290
(other sessions' labs and stages held the worker lock). The suites ran at f4e6f8953, the first trunk merge. The last
merge, 30dc2b03d, brought the trunk's own fix of the bind test and two rows; typecheck, the intake suite and the
ledger check were run again there, and the first game's loop after it. Logs: `yard-hr-scratch/check/logs/final/`.

| Command | Result |
|---|---|
| `pnpm typecheck` | clean but `games/delve/client` and its test (the trunk's own `table.tsx`), at both heads |
| `pnpm yard ledger check` | ok, at both heads (293 rows) |
| `vitest --config harness/test/vitest.config.ts` | 399 passed |
| `vitest --config harness/brief/test/vitest.config.ts` | 84 passed |
| `vitest --config harness/checks/story/test/vitest.config.ts` | 50 passed, 1 skipped |
| `vitest --config harness/intake/test/vitest.config.ts` | 127 passed at 30dc2b03d (two failed at f4e6f8953 and at the trunk: defect 7) |
| `vitest --config harness/test/dryrun/vitest.config.ts` | 33 passed (474 s) |
| `vitest --config harness/checks/screen/test/vitest.config.ts` | 229 passed |
| `vitest --config packages/shell/vitest.config.ts` | 325 passed |
| `vitest --root packages/core`, `--root packages/protocol` | 428 and 239 passed; 3 timed out under load (`manifest.test.ts`, `run/map.test.ts`, `truth/properties.test.ts`), each passed run alone (51 and 2) |
| `vitest --root packages/sim test/contract test/trace-items.test.ts` | 110 passed |
| `node packages/sim/bin/text-digest.ts --sample --workers 2 --against packages/sim/test/text/digest.txt` | the same text |
| `pnpm game --workers 2 --game stub-map` | ok in 331 s |
| `pnpm game --workers 2 --game four-dollars` | ok in 271 s at the last merge (fast tests 4,346 passed, 22 skipped; harness 399; intake 127; wiki check 364 pages). At f4e6f8953 every part passed but the intake suite (defect 7) |
| `node packages/sim/bin/trace.ts --workers 2 --game four-dollars` | 101 items, 0 differ, identical (649 s), with every package change of the unit and the check in; at a27c759b1, before the check's changes, identical too (1,343 s) |
