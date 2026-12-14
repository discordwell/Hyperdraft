# only-skating: waiting

Grade so far: complete, untuned (the go line was not read in this run)
Stops: 1, 2, 3. Next: stop 1, expected by 2026-12-14T00:10:40.707Z.
Restart job: none. If the session running advance ends, the run is stopped: no restart job. A new session runs `pnpm yard status`, then `pnpm yard advance`.
Bill: 16 of 250 agent-hours planned; 96 model runs (not planned); most: T3 4.2 of 8.9, T4 3.3 of 8.9, T6 2.7 of 8.9, T5 2.5 of 8.9, T1 2 of 8.9
Load: the journal samples the machine's load average at every gate; `pnpm yard bench` splits the load into the harness's own process tree and the rest, and `stage end` reads it before each loop.
First run: 32 stages have never completed under the harness.
Late notes: 53 rows; 46 taken, 7 placed, 0 open, 0 red.
Lanes: gameplay held by T5, graphics free, words free, harness not made yet.

| Stage | Status | Round | Role | Age | Waits on | Last notes line |
|---|---|---|---|---|---|---|
| T0 | done, passed | 1 | first |  |  |  |
| T1 | done, passed | 1 | first |  |  | - Late notes re-read before finishing: 18 rows, unchanged. |
| T2 | done, passed | 1 | first |  |  | - Done. Open: the four asks; the referee's and the cold read's hearing of the lines. |
| T6 | done, passed | 1 | first |  |  | - Not run: pnpm gfx and pnpm game (the stage's end runs them). |
| T3 | done, passed | 2 | revise |  |  | - Open, worst first: one route carries the probe's runs; an Act 1 let-off still marks the run; 5 of  |
| T4 | done, passed | 1 | first |  |  | - Report written: run/results/T4/r1/p0/verifier.md. Late notes at last read: 51 rows (LN369 new, T7' |
| T5 | gating | 1 | first | 6 h | its gate's measures: a job makes them before its checks read them | - Done. Open: findings 1-18 for the fixer; letoff-when; census route cards (T5-census-partners); Sco |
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

- T5's gate's measures (round 1) (process 15329, since 2026-12-14T11:58:52.933Z; its log jobs/T5/r1/gate/10f7465da70c.log)
  job:T5: 0 of 8 chunks done; FAILED: 0 of 8 chunks done when this start ended
    sim:cause: 1 of 40 chunks done; oldest running runs 1 (runs, seeds 1000038 to 1000066) for 48 s
      no stuck fence yet: 1 of the 3 chunks played whole a fence needs: a chunk is named stuck only past 60 min, and stopped past 180 min

## Open asks: 19 to the harness, 0 a stage must close, 2 with no stage named, 2 to the owner

To the owner (they block no stage; the next stop page asks each among its questions):
- T1-session-clock (to owner, about docs/yard/only-skating/research/what-binds.md): The skating kind's founder times each session: two minutes in Tony Hawk's Pro Skater 1 + 2, a timer its makers removed
- T6-finish-pick (to owner, about docs/yard/only-skating/style/packet-hot-rose.md): Which finish the game keeps. Two of the owner's rows name two finishes and no row says which wins: LN267, the fan film

To the harness (they block no stage of the game; a harness unit answers them with `pnpm yard ask --answer`):
- LN262-holder (to harness, about yard/harness/ledger/rows.json): Row LN262 ("The player may choose the power of Chaos, and choosing it always costs the player later.") waits on advisory check content.c
- LN263-holder (to harness, about yard/harness/ledger/rows.json): Row LN263 ("A big enough trick lets the player skip what Chaos's power would cost.") waits on advisory check content.big-trick-skips-the
- T2-party-mark (to harness, about yard/packages/core/src/run/map.ts): Two marks on a fight stop of the map, shown before the stop is chosen: the party whose fight it is (its face) and the shape of the 
- T2-tip (to harness, about yard/packages/core/src/content.ts): An optional step's pay that is a tip: it marks a hard fight on the next row of the map, which pays more if it is taken next and is gone if
- T2-ending-by-fact (to harness, about yard/packages/shell): The ending cutscene shows one of two pictures by a fact of the run that a module holds: whether a landed 720 let the skater off a debt to the
- T6-pose-lift (to harness, about yard/tools/art/finals.ts): A painted pose's own height off its figure's baseline, in the finals and on the stage, with its shadow kept on the floor. `pnpm art:finals` s
- T6-map-shut (to harness, about yard/packages/shell/src/game.ts): Two facts of the map the run page draws and `MapFacts` does not hold (B5.27-run-page; story synthesis 6.1): a road a party has closed, 
- T3-hub-at-stop (to harness, about yard/packages/core/src/mechanic.ts): only-skating's risk module (the dark gods, T3 draft-2 section 5.1) makes its offer through `hub`, but only at a Rest stop of the 
- T3-line-goal (to harness, about yard/packages/core/src/content.ts): Each fight's optional trick in only-skating (bible `optional`: 'Clear the whole stair in one', 'Jump the gap', 'Get high enough to h
- LN323-holder (to harness, about yard/harness/ledger/rows.json): Row LN323 ("The harness's players weigh an offer they may leave, and one that always takes it is read as a fault of the player or of the
- LN324-holder (to harness, about yard/harness/ledger/rows.json): Row LN324 ("That taking everything offered is the worst way to play is right: an offer asks for the player's judgement.") waits on band 
- T3-cans (to harness, about yard/packages/core/src/wiki.ts): A carried one-use thing, the reference's potion: only-skating's story sells cans at the Shop, pays one as a fight's reward and counts them o
- T4-pick-shown (to harness, about yard/games/only-skating/mechanics/line/cardop.ts): A pick of the player's own among cards a module shows: only-skating's Scout the Spot reads 'Look at the top 3 of you
- T4-follow-marks (to harness, about yard/packages/core/src/run/map.ts): A follow-up (`MapRules.follows`) stands only on a kind dealt as the player enters (core run/map.ts `mapFaults`), so the map canno
- T5-land-match (to harness, about yard/packages/protocol/src/names.ts): The session driver applies an end of the turn typed with a number or a foe that is not the screen's: 'Land on Bailiff 1 for 75' r
- T5-fix-back (to harness, about yard/packages/core/src/run/off-duty.ts): At a Rest, choosing 'fix a card' opens the fix list whose only way out, 'leave without fixing a card', leaves the Rest with neit
- T5-strength-credit (to harness, about yard/packages/discover/src/strength.ts): The strength measure's starter-work table credits no card on only-skating. lab/strength.md: '100% of the health was taken
- T5-census-partners (to harness, about yard/packages/discover/src/census.ts): The dud census adds each offered card to the bare starter (packages/discover census), and only-skating's starter holds no s
- T5-away-runs-live (to harness, about yard/harness/test/machine/away-runs.test.ts): pnpm game fails at the lane's base (d7d0b6e8b, the trunk at 881897eb1): harness/test/live-games.test.ts 'name no live

To a lane, with no stage named (they block nothing until `pnpm yard ask --assign <id> --stage <stage>` names one):
- T6-belongs-giant (to words, about docs/yard/only-skating/research/belongs/xenos.json): A row in the research's belongs lists for the comic-book green giant: a huge green muscle man with a mop of black
- T4-wiki-rules-at (to words, about yard/packages/wiki/src/pack.ts): The wiki's rule book reads each module's `rules` (packages/wiki/src/pack.ts `packBook`, `for (const r of m.rules)`). Core now has `ru
