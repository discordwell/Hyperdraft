# A4 r1 p0, the integrator: the three acts joined

The three acts are one pack. The client reads that pack, and its stand-in fixture is gone. Every whole run of the random and greedy players ends, on both settings. No tested player wins the run yet: the Director and the front gate are too hard at draft numbers. That is tuning for A6 (L92). `pnpm game` is green apart from one test in the graphics lane's audio folder that still expects one boss (ask A4-audio-bosses). The gate's reading is below.

## Checkpoints

| Commit | Unit | What |
|---|---|---|
| 233eb0764, e7287178e, ae15cfd5c | the three authors | each act as its author left it |
| a5b337b85 | the three acts joined into one pack | `content/fights.ts` joins `ACT_ONE`, `ACT_TWO`, `ACT_THREE`; `content/map.ts` builds the plan from every act's kinds; `content/index.ts` holds three acts (42 enemies, 61 cases, 7 people, 10 flags, 9 leads, 18 scenes); the seam heal is 0.9 of what is missing on Hard and all of it on Regular; `bible/plan.ts` counts; ten tests moved to the pack |
| 535b247aa | the client on the three acts | `client/acts.ts` reads the pack (`RUTH_HELD`, `BOSSES_LATER`, `gameOf`, `gameAt`, `ruthHeld`, `packRun`, `atAct`); every page, the frames script and 13 client tests read it; the Hard-room flag reads the same in every act ("it has gone on ahead of you to the front gate") |
| 4784d1f18 | the client fixture removed | `client/fixtures.ts` and its test; their tests are in `client/test/acts.test.tsx` |
| f8a3f2569 | cells on the run row across the acts | ask G2-cell-act |
| 992799eeb, 32512edd9 | the art plan of the three acts | `art/tables.ts`: rows for the 33 new things and 4 new people, each fight's room in its own act's ground |
| 993f14483 | the run line drops the block | ask T5-block-job |
| 516ab5152 | the boss trophies offered past a boss | `bible/plan.ts` `unfired`, true for three acts |

## Verification

- `tsc` is green for the game, the client's sources and tests, and the art tables.
- Beast's tests without sweeps: 46 files, 1281 tests, all green. The art tables' tests: 21, all green. The client suite: 29 files, 447 tests, all green.
- `pnpm game --game beast`: 41 of 42 steps green. Every step that failed under load passed when run again alone. The one failure is `games/beast/audio/audio.test.ts:209`: `expected [ 'beast_counting', …(2) ] to deeply equal [ 'beast_counting' ]`. `PACK_BOSSES` (`audio/cues.ts`) reads the pack's bosses, and the pack now has three. The test is the graphics lane's: ask A4-audio-bosses.
- Whole runs, 40 dev seeds each (`node packages/sim/bin/sim-runs.ts --game beast --bot <bot> --runs 40 --seeds dev [--hard]`). Every run ended and none was capped:

| Player | Setting | Won | Ended in Act 1 / 2 / 3 |
|---|---|---|---|
| random | Regular | 0 of 40 | 40 / 0 / 0 |
| random | Hard | 0 of 40 | 40 / 0 / 0 |
| greedy | Regular | 0 of 40 | 10 / 24 / 6 |
| greedy | Hard | 0 of 40 | 23 / 17 / 0 |

- The turn-search player (t2), Regular, 16 dev runs: 0 won. 10 runs ended in Act 2 and 6 in Act 3. The Director (`beast_a2_boss`) killed 60% of those who fought her, the front gate (`beast_a3_gate`) 100% of 4. The Counting Man killed none.

### The gate

`pnpm yard stage gate A4 --game beast` ran the stage's 33 checks at 32512edd9 in the lane. Every gate the gate could read passes: `content.act-seams`, `content.board-ways`, `content.map-made` (1500 maps), `content.owner-numbers`, `engine.player-text-words`, `fights.boss-acts`, `fights.harder-pays`, `story.dates-agree`, `story.no-text-says-no-effect`, `story.pieces-read-as-intended`, `story.spine-must`. The bands `content.count-twice`, `content.counts-explained` and `fights.safe-wait` pass.

What it could not read, or failed:

- `fights.every-fight-ends` (gate) read nothing. Its reading (`run/lab/fight-ends.json`) is made by the gate's measures job, and `stage gate` makes no measure in line (`verdict.harness-unread`). This is the harness's own reading. The stage end's measures job makes it. The seat's own reading, made into its scratch with no first-time player's runs and no recorded runs (`pnpm sim:ends --game beast --hard --runs 40 --seeds dev --skill expert`), covered 559 fights. Ordinary fights end by turn 3 (the median). 67 ran past turn 6 or were cut. Of those, none cannot end, 64 end slowly (the Counting Man, the Director, Every Warning and the Motor Pool, in 10 to 12 turns), and 3 are the player's. The check lists slow fights and the player's own and fails neither.
- `content.boss-threatens` (band) read nothing, for the same reason: no `run/lab/boss.json` or `run/lab/player-cause.json` for this tree.
- `content.core-share` (band) fails as it did at A3: only one trophy acts on "used up" (`beast_must_go`), and it wants three. LN436 already carries this to A6.
- `story.seams` (advisory) fails 6 entries, all of one kind: each seam "starts with no safe place", and each next act's cold open is called "a forced fight after the boss". The content reader gets no safe place from a built game (`harness/checks/story/run.ts`), although the bible's seams name one, the Beast's own block. Ask A4-seams-safe (to harness).
- `words.cold-read-list` (advisory) read nothing. The gate could not make the frame facts because Playwright's browser is not installed where it ran. Ask A4-gate-browser (to harness).
- `run.client-suite` ran past its 240 s under the machine's load and was stopped, unread; the stage end runs it again. Run alone, the suite is 447 of 447 green.

## Asks

- Answered: G2-ruth-flag (Act 2's middle room sets `beast_ruth_held`; the client reads it from the pack), G2-boss-trophies (Act 1's and Act 2's bosses each offer three of the ten boss trophies, leavable; the pool is the pack's, not one per boss room), G2-cell-act (a cell's row is the run's row: `mechanics/cage/port.ts`).
- T5-block-job was already declined to this seat, so `yard ask` takes no answer for it. It is done: the cage module has no `run.carried`, so no run line says the block's count of cells or its biggest, which no card, trophy or page reads (LN172). The block is still kept for the one thing that reads it, the cells A Hundred Days shut (the marks family).
- A1-optional-steps was already declined to this seat, and it is not built (Open, below).
- Filed: A4-audio-bosses (to graphics), A4-checkpoint-removed (to harness: `stage checkpoint` leaves a path removed with `git rm` uncommitted and says the unit is done).
- The authors' A4-act1-cast and A4-act3-cast (to graphics) are half done here: `art/tables.ts` now has a row for every thing they list. Moving the kept pictures of `kennel_dog`, `fence_walker` and `runner` to the pool's ids, and the client's nearest-figure stand-ins, are still the graphics lane's.

## The art handoff

`pnpm art:handoff --game beast` was run again on the joined pack, into `run/art-handoff.json` and `run/art-handoff.md`. It has 464 keys: 56 with a final and 408 with nothing. 16 finals have no key. Since the last handoff: 183 added, 0 dropped, 0 renamed, 112 reworded; finals 0 gained, 0 lost. The added keys are:

- `bg.case.<id>` for the 36 fights of Acts 2 and 3.
- `bust.beast_guard` (Gus), `bust.beast_runner`, `bust.beast_tenant`, `bust.beast_villain`.
- `char.<id>.{idle,attack,hit,defeat}` for the 33 new things: `beast_third_chair`, `beast_shoes`, `beast_tapper`, `beast_gold`, `beast_twin`, `beast_old_wing`; `beast_a2_{security,clerk,typewriter,lab_rat,specimen,masked,head,vents,white,quiet,copier,copy,choir,captain,director}`; `beast_a3_{kennel_dog,crawler,fence_walker,big_moth,storm_arm,gate_guard,extra_dog,pole,runner,van,tall,fog,scp_3125}`. The two bosses also get `contact`.
- `scene.a1-close`, `scene.a2-open`, `scene.a2-close`, `scene.a3-open`, `scene.a3-end`.

All of these are words for the 3D redo (LN193, LN200), and the run paints none of them. `art/tables.ts` `REDO_ONLY` lists every pose of the new things.

## Tests added or changed for defects

- `test/pack.test.ts`: a fight of Act 2 writes its cells on the run's row, past every row of Act 1 (G2-cell-act).
- `test/words.test.ts`: the run line says no count of the block, which nothing reads (T5-block-job).
- `client/test/acts.test.tsx`: the client reads the pack under each tuning. It covers the later bosses' ids, the later plans' rules, room names, the cold open's scenes, Act 1's boss trophies and seam, Ruth held, the gate's queue, the Rest row's way to the gate, and the won ending.
- `client/test/rooms.test.tsx`, `client/test/run-pages.test.tsx`: a room walked past is read from the gate's real queue, and the page says "Walked past. It waits at the Front Gate."
- `client/test/dress.test.tsx`: a caption split at the carried "…" reads as one sentence.
- `client/test/history.test.tsx`: both videos read "SHEET 1 OF 3".

## Decisions

- The seam heals all that is missing on Regular and 0.9 of it on Hard (`content/index.ts` `bossHealMissing`). The brief asks for "a full or near-full heal", and the bible's seam heals 0.9 on Hard. To overrule it, change the two numbers.
- `client/acts.ts` replaces the fixture instead of patching it, so that no page draws stand-in acts beside the real ones. To overrule it, bring the fixture back from 535b247aa^.
- The frames script rests the player before Act 1's boss and the gate, and wins the gate by setting the fight's outcome (`client/facts.tsx` `rested`, `gateWon`). Its player cannot win the gate at draft numbers, and the frames need the won ending. A6's tuning makes the gate winnable, and then `gateWon` can go.
- One wording for a Hard room walked past in all three acts, in place of Acts 1 and 2's "has climbed the stairs ahead of you". Every walked-past Hard room's first thing waits at the front gate (story 6.2).
- The block's run line is dropped rather than given a job. A job for the block is a new mechanic, and the line said a number nothing reads. The other way is a line of the cells A Hundred Days shut, which the marks family reads.
- The style's `kennel_dog`, `fence_walker` and `runner` rows keep their ids and their kept pictures. Act 3's `beast_a3_*` rows share their words until the graphics lane moves the pictures (A4-act3-cast).

## Open

1. No tested player wins a run (worst 3). The Director kills 60% of the turn-search player's runs that reach her, and the front gate kills every one. That is A6's tuning (L92: the whole run exists in rough form first). The gate's win is shown only by forcing it (`test/act3.test.ts`).
2. The optional steps are not built (A1-optional-steps). The steps of all three acts are data (`content/act{1,2,3}/steps.ts`), held to the bible and to LN325 by the act tests. Three parts are missing: the judge in the cage module's close, the step's line on the fight page, and its pay, with the "or the prize money" choice as a reward action and the players taking it. Without the judge no step pays, but no page offers a step either, so nothing on screen says anything false.
3. `pnpm game`'s one red test is the graphics lane's (A4-audio-bosses).

## Left

- A1-optional-steps: the judge, the page's line, the pay and the bots' use.
- The art: the three kept figures move to the pool's ids, and the client's stand-ins for the new things (graphics, A4-act1-cast and A4-act3-cast).
- Tuning the Director and the gate so a strong player can win (A6).
