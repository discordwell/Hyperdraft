# only-skating: waiting

Grade so far: complete, untuned (the go line was not read in this run)
Stops: 1, 2, 3. Next: stop 1, expected by 2026-12-14T00:10:40.707Z.
Restart job: none. If the session running advance ends, the run is stopped: no restart job. A new session runs `pnpm yard status`, then `pnpm yard advance`.
Bill: 13.5 of 250 agent-hours planned; 92 model runs (not planned); most: T3 4.2 of 8.9, T4 3.3 of 8.9, T6 2.7 of 8.9, T1 2 of 8.9, T2 1.4 of 8.9
Load: the journal samples the machine's load average at every gate; `pnpm yard bench` splits the load into the harness's own process tree and the rest, and `stage end` reads it before each loop.
First run: 32 stages have never completed under the harness.
Late notes: 53 rows; 40 taken, 13 placed, 0 open, 0 red.
Lanes: gameplay held by T5, graphics free, words free, harness not made yet.

| Stage | Status | Round | Role | Age | Waits on | Last notes line |
|---|---|---|---|---|---|---|
| T0 | done, passed | 1 | first |  |  |  |
| T1 | done, passed | 1 | first |  |  | - Late notes re-read before finishing: 18 rows, unchanged. |
| T2 | done, passed | 1 | first |  |  | - Done. Open: the four asks; the referee's and the cold read's hearing of the lines. |
| T6 | done, passed | 1 | first |  |  | - Not run: pnpm gfx and pnpm game (the stage's end runs them). |
| T3 | done, passed | 2 | revise |  |  | - Open, worst first: one route carries the probe's runs; an Act 1 let-off still marks the run; 5 of  |
| T4 | done, passed | 1 | first |  |  | - Report written: run/results/T4/r1/p0/verifier.md. Late notes at last read: 51 rows (LN369 new, T7' |
| T5 | running | 1 | first |  |  |  |
| T7 | pending | 1 | first |  | needs T5 |  |
| T8 | pending | 1 | first |  | needs T7 |  |
| A1 | pending | 1 | first |  | needs T8, T5 |  |
| A2 | pending | 1 | first |  | needs A1 |  |
| A3 | pending | 1 | first |  | needs A2 |  |
| A4 | pending | 1 | first |  | needs A3 |  |
| A5 | pending | 1 | first |  | needs A4 |  |
| A6 | pending | 1 | first |  | needs A5, A4 |  |
| A7 | pending | 1 | first |  | needs A6 |  |
| G1 | pending | 1 | first |  | needs T8 |  |
| G2 | pending | 1 | first |  | needs G1, A1 |  |
| G3 | pending | 1 | first |  | needs G1, A4 |  |
| G4 | pending | 1 | first |  | needs G2, G3 |  |
| G5 | pending | 1 | first |  | needs A1 |  |
| W1 | pending | 1 | first |  | needs A4 |  |
| J1 | pending | 1 | first |  | needs A7, G4, G5, W1 |  |
| J2 | pending | 1 | first |  | needs J1 |  |
| F1 | pending | 1 | first |  | needs J2 |  |
| F2 | pending | 1 | first |  | needs F1 |  |
| F3 | pending | 1 | first |  | needs F2 |  |
| F4 | pending | 1 | first |  | needs F3 |  |
| F5 | pending | 1 | first |  | needs F3 |  |
| F6 | pending | 1 | first |  | needs F4, F5 |  |
| F7 | pending | 1 | first |  | needs F6 |  |
| F8 | pending | 1 | first |  | needs F7 |  |

## Measures running

- T5's job (round 1) (process 62078, since 2026-12-14T05:58:23.093Z; its log results/T5/r1/p0.job.log)
  no progress file yet

## Open asks: 24 to the harness, 0 a stage must close, 2 with no stage named, 2 to the owner

To the owner (they block no stage; the next stop page asks each among its questions):
- T1-session-clock (to owner, about docs/yard/only-skating/research/what-binds.md): The skating kind's founder times each session: two minutes in Tony Hawk's Pro Skater 1 + 2, a timer its makers removed
- T6-finish-pick (to owner, about docs/yard/only-skating/style/packet-hot-rose.md): Which finish the game keeps. Two of the owner's rows name two finishes and no row says which wins: LN267, the fan film

To the harness (they block no stage of the game; a harness unit answers them with `pnpm yard ask --answer`):
- LN262-holder (to harness, about yard/harness/ledger/rows.json): Row LN262 ("The player may choose the power of Chaos, and choosing it always costs the player later.") waits on advisory check content.c
- LN263-holder (to harness, about yard/harness/ledger/rows.json): Row LN263 ("A big enough trick lets the player skip what Chaos's power would cost.") waits on advisory check content.big-trick-skips-the
- LN268-holder (to harness, about yard/harness/ledger/rows.json): Row LN268 ("The game carries no notice that a character is someone's copyright.") waits on advisory check content.no-copyright-notice-ce
- LN272-holder (to harness, about yard/harness/ledger/rows.json): Row LN272 ("The owner asks for Games Workshop's 1980s style to be copied, which the session declined on 2026-12-13 (BRIEF 5.39), so the 
- T2-party-mark (to harness, about yard/packages/core/src/run/map.ts): Two marks on a fight stop of the map, shown before the stop is chosen: the party whose fight it is (its face) and the shape of the 
- T2-tip (to harness, about yard/packages/core/src/content.ts): An optional step's pay that is a tip: it marks a hard fight on the next row of the map, which pays more if it is taken next and is gone if
- T2-ending-by-fact (to harness, about yard/packages/shell): The ending cutscene shows one of two pictures by a fact of the run that a module holds: whether a landed 720 let the skater off a debt to the
- T6-pose-lift (to harness, about yard/tools/art/finals.ts): A painted pose's own height off its figure's baseline, in the finals and on the stage, with its shadow kept on the floor. `pnpm art:finals` s
- T6-map-shut (to harness, about yard/packages/shell/src/game.ts): Two facts of the map the run page draws and `MapFacts` does not hold (B5.27-run-page; story synthesis 6.1): a road a party has closed, 
- T3-hub-at-stop (to harness, about yard/packages/core/src/mechanic.ts): only-skating's risk module (the dark gods, T3 draft-2 section 5.1) makes its offer through `hub`, but only at a Rest stop of the 
- T3-line-goal (to harness, about yard/packages/core/src/content.ts): Each fight's optional trick in only-skating (bible `optional`: 'Clear the whole stair in one', 'Jump the gap', 'Get high enough to h
- T3-fixture (to harness, about yard/harness/stages/T3.draft.md): The T3 drafts' stage text names no fight list and no seed lists for the drafts' throwaway simulations, so only-skating's five drafts ran
- T3-hub-refuse (to harness, about yard/packages/sim/src/run-policy.ts): only-skating's risk module offers the dark gods' gifts through `hub`, and the offer is a choice with a real no: T3's probes read 
- LN321-holder (to harness, about yard/harness/ledger/rows.json): Row LN321 ("An offer that a strong player sometimes refuses is a good decision for a game to hold, and it is kept as a choice.") waits o
- LN323-holder (to harness, about yard/harness/ledger/rows.json): Row LN323 ("The harness's players weigh an offer they may leave, and one that always takes it is read as a fault of the player or of the
- LN324-holder (to harness, about yard/harness/ledger/rows.json): Row LN324 ("That taking everything offered is the worst way to play is right: an offer asks for the player's judgement.") waits on band 
- LN325-holder (to harness, about yard/harness/ledger/rows.json): Row LN325 ("A thing that is mostly upside is not handed over as take-or-leave: either a hard fight stands in front of it, or it is one o
- T3-cans (to harness, about yard/packages/core/src/wiki.ts): A carried one-use thing, the reference's potion: only-skating's story sells cans at the Shop, pays one as a fight's reward and counts them o
- T3-worker-crash-is-machine (to harness): A stage's end opened a revise round for a crashed test worker. Seen at the sixth game's T3 round 2 regate (2026-12-13): pnpm game's fast tests read 'Test Files
- T3-jobs-starve-a-stage-end (to harness): A stage's end is failed for load the harness itself made. Seen at the sixth game's T3 round 2 (2026-12-13): three other games' measuring jobs (a census on 4 wo
- T4-pick-shown (to harness, about yard/games/only-skating/mechanics/line/cardop.ts): A pick of the player's own among cards a module shows: only-skating's Scout the Spot reads 'Look at the top 3 of you
- T4-counts-payers (to harness, about yard/harness/checks/content/counts-read.ts): content.counts-explained's reading (harness/checks/content/counts-read.ts make) reads a count again with the cards that
- T4-follow-marks (to harness, about yard/packages/core/src/run/map.ts): A follow-up (`MapRules.follows`) stands only on a kind dealt as the player enters (core run/map.ts `mapFaults`), so the map canno
- T4-forks-lift (to harness, about yard/harness/jobs/T5.job.ts): The same gap as last-train's open ask T4-forks-lift, now on only-skating: harness/jobs/T5.job.ts runs the game's own chunks (only-skating

To a lane, with no stage named (they block nothing until `pnpm yard ask --assign <id> --stage <stage>` names one):
- T6-belongs-giant (to words, about docs/yard/only-skating/research/belongs/xenos.json): A row in the research's belongs lists for the comic-book green giant: a huge green muscle man with a mop of black
- T4-wiki-rules-at (to words, about yard/packages/wiki/src/pack.ts): The wiki's rule book reads each module's `rules` (packages/wiki/src/pack.ts `packBook`, `for (const r of m.rules)`). Core now has `ru
