# HZ check: the independent check of harness unit HZ, and its merge (2026-12-14)

The owner (BRIEF 5.46, rows LN377 to LN382): "I want to have production results that aren't being held back by endless
rounds of gating and measuring." This seat built none of HZ-a or HZ-b. It merged them on `yard-hz-a`, made the lines
each builder left for the other's files, fixed the one defect it found (with a test, red before and green after), and
tried to refute each claim on plants of its own: the fixture games, the dry run's scratch repository, the census's own
command on the probe pack, the second machine, and copies of the four live runs' records (read only on the trunk's
checkout). The unit's report: `yard/notes/harness-HZ.md`. The log, each theory before its run:
`yard/notes/harness-HZ-check.notes.md`. The session's commands: `yard/notes/harness-HZ.commands.sh`. Scratch: the
`hz-a/check/` folder in the scratch folder beside the checkouts.

## The merge

- `origin/yard-hz-b` (`22dd21f8d`) into `yard-hz-a` (`7f96eb61d`): no conflict, at `bf9fa14a6`. B held the trunk's
  `5be829035` (unit HY merged); `yard-hy-a`, `yard-hy-b` and `yard-hy-c` hold nothing the trunk does not. Fetched again
  at the end: nothing new on any of them.
- The lines each builder left for the checker:
  - B's: `screen.harder-way` holds `B5.21-one-way-board` and `LN379` (its `rows`, the one-way fault's row), and both
    rows are bound to it; its fault no longer sends the content to another way (one way on is fine), and tells a lead
    board to state `oneWay: "on"` so the page goes straight on. `T4.md` line 13, `A3.revise.md`, `DESIGN.md` (the
    rule table and the far stronger section) and the scaffold's comment say one way on is fine and a far stronger card
    is a reading. `T4.md` stays at 599 words.
  - A's: `causeChunk` and `endsChunk` carry `full: true` (sim:cause and sim:ends take `--full` now), so a stage's first
    measure asks every measure in full and the player's reading says it was made in full. `toldOf` was left as it is:
    it reads the same fields as B's `makingOf`, and replacing it moves nothing.
- `pnpm yard ledger check`: ok after each step.

## The defects found

1. **A map's one stop ahead was read as a page with one choice** (`screen.one-way`, `harder-way.check.ts`). LN379: "One
   way on is fine. Look at the Slay the Spire maps." A map page whose next row has one stop draws that stop on the map,
   as the game the owner named does; the check faulted it at every size, so a map game whose content B's change now lets
   have one way on would fail its slice for it. Plant (`checks/screen/test/map-checks.test.ts`, "on a map with one way
   on"): the stub map's first row taken, the last fight the one stop ahead; red before (5 `screen.one-way` faults, one
   a size), green after. A single way drawn alone as a choice off a map still fails (`harder-way.test.ts`). `7893ec282`.

2. **The paired sample weighed pay alone** (`packages/discover/src/arm-standing.ts sampleShared`). A census arm carries
   two readings the checks read: its pay (fights a run) and its runs won (the dud census; `balance.no-cruise`, the
   fault LN380 keeps). On the probe pack with the strongest player (box, 20 runs an arm), a round that gave the
   first-fight foe 10 more health kept all 19 arms: the sample's pay moved none past its noise (the most 0.495 against
   0.812), while a fresh `--full` census of that content reads runs won far past the kept intervals (Probe 11 +50
   [26, 74] kept, +5 fresh; Probe 08 +45 to +10; Probe 04 +40 to +10; Probe 07 +95 to +70). Marked as read on the
   earlier content, so not shown as fresh, but standing past the measure's own noise. Now each sampled arm is weighed on
   both. Plant (`packages/discover/test/hzck-sample.test.ts`, greedy player, 34 s): the pack read once, then that
   result with each card arm's runs marked won and what every run meets marked changed; red before (`moved` false),
   green after; every arm that stands is the very runs a fresh census plays. On the box after the fix the same rats
   round moved two readings (k07 runs won by -20 against 10.5, k11 by -53 against 24) and made all 19 arms again
   (91 chunks, 178 s); its page's runs won are the fresh census's. `11859f380` (test, red), `d64b0398b` (fix).

## The claims, tried

Each on a plant of this seat's; the builders' tests were read and run, not counted as the proof.

1. **The screen follows the mechanic.** Held. `harness/test/lanes-run/hzck-rounds.test.ts` (dry run, my stand-in
   census that writes a `making` as the real measures do): T4 and T6 pass, T5's gate job is held running; the slice and
   the first stop end while T5 is `gating`, measuring; A1 holds "needs T5"; both T5 and T7 merge, no lane clash, and
   T5's three rounds send no T7 round. A back to T3 reopens T7: in the second case of that file a gate check failing at
   every round of T5 runs its fix ladder out, T5 steps back to T3, and T7 goes to round 2. A tuned card does not:
   `harness/test/hzck-contract.test.ts` on the fixture game's module as it loads: its tuning raised leaves the stamp; a
   hook added to its defining module or a promise added moves it, named. (Read first on the third game's own contract,
   with the same result; the harness's tests may not name a live game, so the plant reads the fixture.) `node
   harness/jobs/contract.ts` reads all six games' contracts. Not tried end to end: a T4 round
   merging on a game whose contract the dry run can read (its scratch game does not load; A's unit test holds the
   decision, `contractFollows` its call).
2. **A measured gate is measured in full once.** Held. The same dry-run plant: T5 fails a band
   (`content.dud-census`) and a gate check (`fights.every-fight-ends`) at round 1. Journal: `r1 full`, `r2 changed`,
   `r3 changed` (the gate job was told `--full` at round 1 alone). Round 2's gate: the gate check still fails, round 3
   opens, measured changed only. Round 3: the band is carried, a maintainer's late note at A6, the stage ends `listed`
   at round 3; the row keeps `measured.full` 1 and each round's made/stood as the stand-in said (4/0, 1/3, 1/3);
   STATUS.md has "Measured gates and open tuning carried" with "T5 carried content.dud-census (band, round 3) to A6 as
   late note"; the row's listed band (what the stop page's open list reads) says "carried to A6". No round after the
   first is asked in full. An engine change: the runner asks no full measure; the measure makes everything and says
   why (the census's engine round below), and the runner's `measured|` row carries that reason as `said`. A stage past
   its first full measure: the merged runner on copies of the live records reads beast's T5 r9 and only-skating's T5 r3
   as changed only and past their first reading (full at r6 and r1).
3. **Changed-only measures.** Held after defect 2. The census's own command on the probe pack (box, strongest player,
   20 runs an arm, 2 workers, no chunk cache; my fixture `test/fixtures/hzck-round.ts`, none of B's rounds):

   | Round | Made | Kept | Chunks | Time |
   |---|---|---|---|---|
   | first, `--full` | 19 | 0 | 76 | 110 s |
   | three cards (k04, k07, k12) | 6 (the 3 cards, the 3 grown arms) | 13, exactly, replay the same | 26 | 43 s |
   | the same content, `--full` from nothing | 19 | 0 | 76 | 110 s |
   | first-fight foe +10 health, before the fix | 0 | 19 on the earlier content | 15 | 28 s |
   | the same, after the fix | 19 (the sample moved) | 0 | 91 | 178 s |
   | the earlier result's engine stamp changed | 19, "the engine changed (...)" | 0 | 76 | 111 s |

   The 13 kept arms of the three-card round are the very runs the `--full` census of that content plays, and its
   verdicts the same. Each kept arm's page row reads "(read on content 9dfe2b36fbb6ffcc of 2026-12-14)". Theory before
   the run: about a quarter of the full time for three cards (it was 39%: I left out the grown arms and the replay);
   the foe round would move the sample (it did not, and that was defect 2).
4. **One way on.** Held, with a gap named. One way on passes `content.board-ways` (B's plant; the scaffold with `oneWay`
   unstated, 20 of 80 boards with one way, passes, counted in the evidence). A page that draws a single option as a
   choice is still caught by `screen.harder-way`'s `screen.one-way` (rows B5.21-one-way-board and LN379 bound to it
   here); a map's one stop ahead no longer is (defect 1). No way on at all: a map's dead end fails `content.map-made`
   (gate, T4 on); a lead board with no legal action fails the engine's own invariant in tier 0 (`pnpm game` at T4's
   gate) and `content.fire-census` (A3). `content.board-ways` itself stops its walk there silently
   (`board-walk.ts`: `if (legal.length === 0) break`): not mended, no plant of such a board made in the time.
5. **A stronger card is no fault.** Held. `harness/test/hzck-strength.test.ts`: on the map game, a pool card that wins
   every Hard run with nothing after it and whose later fights cost a tenth of its first fails `balance.no-cruise`,
   named; a card as strong by runs won whose later fights keep costing passes; the same census with no cruising card
   passes. A starter card far stronger than the rest (the starter plant on the strength fixture) is listed for tuning,
   fails nothing, and the check is an advisory.
6. **Playable first.** Held. `pnpm yard play --game stub-map --build` from this checkout at any point: built in 2 s,
   served 200, the server I started stopped by its id. The dry-run plant's STATUS.md opens with `Play now:`; on the
   live copies the line reads "the text game ... the screen comes with the slice (T7)" for beast, last-train and
   only-skating (no client yet on the trunk) and "`pnpm yard play --game delve --build` builds the trunk's client"
   for delve (no copy recorded under its stops). Nothing else in the runner holds a build for a measure.
7. **Every new or changed check on its plant; none strands a live game.** `screen.harder-way` fails its plant and the
   single way drawn as a choice; `content.board-ways` fails its plant (`content.harder-never-beside`); `bold.far-stronger`
   lists its four plants and fails none (advisory, by design: LN380); `balance.no-cruise` fails its plant (B's tests for the plants of the checks B changed; mine above for no-cruise and
   one far-stronger plant). Stranding:
   T5 lost `clientFollows`, T7 gained a docs folder, `bold.far-stronger` went from band to advisory and board-ways lost
   a fault: each only loosens a stage that has passed. `screen.harder-way` binding B5.21 and LN379 changes no verdict.
   The rows a live game's passed stages read: no check that passed there can fail now.
8. **The four live runs.** On copies of their records (state, journal, job plans and specs, read only on the trunk's
   checkout) the merged runner reads: delve A3 r1 asked as its full measure, its running job's flag kept (no restart);
   beast T5 r9 changed only, past its first reading, T7 r10 launchable; last-train T5 r1 its full measure, T7 r1
   launchable, but its finished job `b35525f6450d` is not kept: it holds seven measures (no pool-seen, which unit HY
   added to T5's gate), so the trunk's stamp differs and the round's job starts again, its kept readings kept by the
   measures and the player's reading and fight ends made whole again (the trunk's code alone does the same; beast's
   and only-skating's last specs match the merged code's command for command); only-skating T5 r3 changed only, past, T7 r1 launchable. Each check a
   measured gate reads is carried to A6 but `content.boss-threatens`, `content.pool-seen-census`, `content.rare-pity`
   and `content.owner-numbers` (to F3). The commands file's note lines on copies of the ledger, the carry map and
   last-train's run folder: each bind "rebound", the same when run again; the late note appended once, refused the
   second time as the same; ledger check ok and `intake/test/apply.test.ts` 14 of 14 with them. Not run: a whole
   `advance` on the copies (it needs each game's lanes).
9. **The first game's trace and text digest.** No file under `packages/core`, `packages/mechanics`, `packages/sim/src`,
   `packages/players`, `packages/content-noir`, `games/` or `runs/` differs from the trunk; the text digest passes on
   the box. The trace was not run again by me (B ran it at `802941d0a`: 101 items, 0 differ; nothing it reads changed
   since).

## Suites

On the box (two workers, one call at a time), at `53ef0b808` and at the final head (below). The reds at `53ef0b808`,
each the box's own: `harness/test` 7 in `research.test.ts` (the research tools' Python on the box), `harness/intake`
config 1 in `stop/test/story.test.ts` (an art run's pictures). Typecheck clean, ledger ok, lanes-run 63 of 63, stage 97
of 97, machine 68 of 68, brief 91 (6 skipped), dryrun 43 of 43, text digest 2 of 2. My first discover call ran its
lab-soak tier by mistake (two `plant.soak` cases timed out at 15 and 20 minutes beside the fast tier's green files);
stopped by its own ids. On the Mac, one file and one worker each: `hzck-sample`, `hzck-strength`, `hzck-contract`,
`hzck-rounds`, `hz-measured`, `hzb-rows`, `ledger`, `map-checks`, `harder-way`, `stage-texts`, `apply`: green.

At `8fcfcc771` (every change of the check but the contract plant's move and the reports): typecheck clean (29 s),
ledger ok; `harness/test` 647 of 655 (research.test.ts 7, the box's Python; live-games.test.ts 1: my first contract
plant read the third game, which the harness's tests may not name; moved to the fixture at `6b5d97900`, then
`harness/test` again: 648 of 655, the research Python alone); lanes-run 65 of 65 (327 s, the check's dry-run plants among them); stage 97 of 97;
machine 68 of 68; brief 91 (6 skipped); intake config 141 of 142 (story.test.ts, pictures); dryrun 43 of 43 (368 s);
discover's fast tier (`--project game --project game-isolated`) 183 of 183 (306 s, standing, fight-standing and
hzck-sample among them); the screen checks' config 265 of 265; the text digest 2 of 2.

Not run on the box: a test that reads a picture's pixels (no picture changed here).

## What the ruling asks that is still not held

- The whole-content measures (the player's reading, fight ends, the boss reading, what a run shows of its pool) are
  made whole on any content change; delve's player reading took about two hours at its last making.
- When the sample moves, the census is made whole, and the sample's chunks are spent on top (178 s against 110 s).
- `content.board-ways` does not read a lead board with no way on; tier 0's invariant and fire-census do.
- The slice's contract is read at T4's end only; an A-phase engine change does not reopen T7 (A1 follows the client).
- A trophy that wins a run by itself is read by no check (beast's open ask T5-trophy-strength).

## Each live game at the merge

`bash yard/notes/harness-HZ.commands.sh` from the trunk's `yard/`, read line by line here and mended (the beast and
only-skating comments named rounds the trunk had passed; LN378 added to step 0; far-stronger no longer carried):
- Step 0 binds LN377 (default `harness/run/measured.ts`), LN378 (default `packages/discover/src/standing.ts`),
  LN381 (edge T4>T7) and LN382 (default `harness/run/play-copy.ts`), each with its intake carry; safe to run twice.
- delve: one advance. A3's running job is its full measure; at its gate one fix round, then what still fails but a
  gate check is carried (to A6, or F3). Next: waits on A3's job.
- beast: one advance. T5 round 9 launches (printed, not launched, held for this unit), changed only and past its
  first reading; T7 round 10 launches beside it. At round 9's gate the bands still failing are carried and T5 passes;
  the HY merge moved the engine's stamp, so its measures make every reading once and say "the engine changed".
- last-train: the note places the early slice branch at T7, then one advance: T5 r1's finished job is read as its full
  measure (no measure in line any more), and T7 r1 launches.
- only-skating: one advance. T5 round 3 launches (held for this unit), changed only and past its first reading; T7 r1
  launches beside it.
