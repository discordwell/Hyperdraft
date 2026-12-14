# T4 r1 p0 unit-10-forks: T5's measuring job

The lane is `yard-trunk-lanes/only-skating/gameplay`. Paths below are from `yard/games/only-skating/`. Nothing is
committed.

## What I built

| Path | What it is |
|---|---|
| `players/forks.ts` | The chunk command `bible/forks.json` names: `--fork --arm --pool --from --to --workers --out [--lift]`. It reads the fork through T5's `forksJob` and applies the arm's `sets` (core `applyOverrides`). A path that does not exist, or a list or record given a scalar, is refused with every fault named. It builds the arm's population (`POPULATIONS`), plays it under the worker lock on `--workers` threads, and writes `{ fork, arm, seeds, n, population, drafter, measures, seconds }`. Units are dealt to threads in turn, so fork offer's lookahead runs spread over every thread. |
| `players/record.ts` | Fights, runs and routes-measure fights played through `step` and recorded. A turn records its end (land, ride, none), tricks, dealt, half turns, debts owed, Winded, Bailiff standing, health lost, Hold spent, bails, and its end against the matched neutral foe. A fight adds gifts working and free at its start, 720s, let-offs, debts opened and paid, Bailiffs and the health they took. A run adds each offer (act, place, gifts shown and taken, and how many gifts the menu's own order takes), each gift that became a debt, its most half turns, routes, deck, free gifts, and plain fights after a let-off played again with the freed gifts dealt dead. |
| `players/measures.ts` | Pure functions. `FORK_MEASURES` gives each of the eleven forks its measure. `readings` gives LN315's five readings, and `rows` gives T5's rows: wins by route, no 720 and under five half turns (LN347); wins by offer arm (LN348); dead-gift twins (LN349); the riding share, bails and Bailiffs outside a boss (LN350); gifts by gift (LN351); the parties that change the turn's end (LN352); Winded and Held a run (LN353). Every arm reports `measure`, `readings` and `rows`. |
| `players/decks.ts` | The populations' decks: each route's partner deck and its scaler alone (15.4, from `sim7.py`'s `ROUTES` in the pack's names); 48 random hands; 15.6's riding decks; each route at each act's size and five cards smaller; the spin deck with 0, 1 and 2 Scouts. It also reads a deck: `deckHalves` (the weighing's count) and `routesOf`. |
| `bible/forks.json` | Only `job`: `chunkThreadSeconds` 1500 (measured), `what` and `interval` say how it was timed, and the chunks are unchanged (one per arm, dev seeds 0 to 200, workers 4). |
| `test/forks.test.ts` | 31 tests. The forks file is read as T5 reads it, and every fork has a population. The job parses (`parseSpec`): one chunk an arm, with the command's flags. Every arm's sets apply to the contract's content, and an unknown path is refused. The populations, decks and hands are built, and the routes measure's fights are read once however the job is cut. Also: threads, the lift table's place, a step's log read, the neutral foe, and five checks on the pack. |
| `test/measures.test.ts` | 24 tests: every measure, reading and row on made-up records. |

### The populations

Every arm plays whole runs on every seed as the arm stands (tag `run`, the reference player), so the five readings and
the rows are read on every arm. The parties' neutral read covers the pool's first 16 seeds (15.5's 16 a case), and
every seed for ride-pays. The additions by fork:

- step-720 and hold-reader: the starter, the partner deck and the scaler alone, each in the routes measure's shape
  (every hard fight and boss, health times its stress, read to turn 9) on the pool's first 48 seeds. Each of the 48
  random hands is read on the first 12 seeds.
- quick-line: the same three decks on dev and confirm seeds, and no hands.
- letoff-when: the runs again under `always` and under `never`. gift-size and breath: the runs again under `never`.
  gift-size's base runs play the dead-gift twins.
- ride-pays: the starter in Act 1's 14 plain fights on the first 40 seeds.
- draw-grows: each route at each act's size against its smaller self, in that act's fights, on the first 40 seeds.
- scout-twice: the spin deck with 0, 1 and 2 Scouts, one hard fight or boss a seed.
- offer: a second pass of every run by the lookahead (P4), as LN345 asks.

A population that reads "the pool's first N seeds" reads them by pool position, so a job cut into chunks reads each
once (tested).

## Timing, and the job

Timed one unit of each kind per fork on one thread, holding one slot of a full machine (scratch `time-all.log`): a
reference run 1.3 to 3.3 s, a lookahead run 32 s, a routes-measure fight 0.1 to 1.2 s, a fight from full health under
0.2 s. A chunk of 200 seeds comes to 400 to 800 thread-seconds. Fork offer's four chunks come to about 6,800 each,
almost all from the lookahead pass. The job is about 39,000 thread-seconds, or about 2.7 hours of wall time on 4
workers before the harness's own appended chunks. `chunkThreadSeconds` is the mean, 1500. The wall budget stays 8 hours
a start.

The CLI ran end to end on four small chunks (offer 0 to 2, step-720 0 to 2, ride-pays 0 to 2, gift-size 0 to 4, each
on 2 threads; scratch `chunk-*.json`). The dead-gift twins were checked on a run planted with Nerve let off: 11 plain
fights were played again with the gift dead (scratch `try-dead.ts`).

## Checks run

- `npx tsc -p games/only-skating`: clean.
- `test/measures.test.ts`: 24 pass. `test/forks.test.ts` in the lane: 26 pass, and the "on the pack" block fails
  because the pack does not load (see the first open item). Under a scratch vitest config that makes the page's keys
  valid case ids, all 31 pass, the pack block in under 0.2 s.
- `pnpm yard check --stage T4 --game only-skating` in the lane: stops loading the game on `invalid CaseId: "a1-knees"`.
  With a scratch load hook making the same fix, all ten checks pass. That run wrote
  `scratch/checks/only-skating/verdicts/T4.json`, so that file reflects the hook and should be read again after the
  fix.

## Contract changes needed (the integrator's)

1. **`content/keys.ts` `fight` makes invalid case ids.** `fight(k)` returns `caseId(k)`, and the story page's keys
   (`a1-sacks`, `a1-boss`) have hyphens, which core's `isContentId` refuses. `content/map.ts` calls it at load, so
   the pack, the gate and every chunk stop. What I tested with: `return caseId(k.replace(/-/g, "_"));`.
   `players/record.ts` reads a case's spec by the id `fight` gives (`fightSpecOf`), so it works with that fix or with
   keys renamed.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Every arm plays the arm's base runs on all 200 seeds, also for hold-reader, draw-grows and scout-twice | Those three forks play only their fights | LN315 asks for five readings on every arm; a run costs about 2 s | Drop `...base(seeds)` from those populations in `players/forks.ts` |
| The parties' neutral read covers the pool's first 16 seeds on every arm, and all seeds for ride-pays | Every seed on every arm, or ride-pays only | 15.5 read 16 seeds a case; the read about doubles a run's cost | `PARTY_SEEDS` in `players/forks.ts` |
| The matched neutral foe: each act a plain hit of the foe's acts' average (a growing hit at its base), no reactions or traits, room acts gone. Her grab, rope, whistle, sand and net cleared, the spot open, foes' Block off | Read the case's own neutral twins from content | 15.5's words; one change over every foe | `neutralFoe`, `neutralState` in `players/record.ts` |
| A route is held when its reader stands with two cards of what it reads; the 720 at `weigh.halvesFor` half turns; the Bargain with Owe It and a gift taken | Route by the drafter's lean | LN347 asks for wins by route; 15.8 reads "five half turns" | `routesOf`, `LEAST_FEEDS` in `players/decks.ts` |
| draw-grows's act decks grow by an order of each route's cards I wrote (`ROUTE_DECKS.grows`, the partners first); at Act 1 the "smaller self" is the starter, three cards smaller | Five smaller at every act | Act 1's deck is 13 cards and the starter 10 | `grows`, `actDeck` |
| Fights in the routes measure's shape and hands are read on the pool's first 48 and 12 seeds, one fight each, the fights in turn | Every seed on every routes fight | `ROUTE_SHAPE.fights` and `.quick`; a chunk stays under 800 thread-seconds | `deckReads`, `handReads` |
| `chunkThreadSeconds` is the mean of all chunks (1500) | The largest chunk (6,800) | The bill multiplies it by the chunk count | `bible/forks.json` `job` |

## Late notes

As `late-notes.md` stood at my last read, it held 50 rows, LN257 to LN361. None came while I worked.

| Row | | How, or why not |
|---|---|---|
| LN257 | not mine | T0's: the sixth game exists. |
| LN258 | not mine | The line's skating rules are line-turn's and the architect's; the forks only measure them. |
| LN259 | not mine | The Levy's loot is the acts' and line-foes'. |
| LN260 | not mine | The brutes' acts are the acts unit's. |
| LN261 | not mine | The collector's acts are the acts unit's. |
| LN262 | taken | `readings.power`: the share of runs that take the gods' power, and what they win against runs that never do, on every arm. |
| LN263 | taken | `readings.letOff`: runs that let a debt go and in which act, and 720s a run, on every arm. |
| LN264 | not mine | The gods' line is debt-fight's (`tell`). |
| LN265 | not mine | The owner's verdict on Games Workshop. |
| LN266 | taken | My files add no player-visible name, figure or text; the route keys are the plan's archetypes. |
| LN267 | not mine | T6's finish. |
| LN268 | taken | No copyright notice in anything I wrote. |
| LN269 | not mine | The parties' tropes are T6's and the acts'. |
| LN270 | taken | Nothing I wrote names the setting's collector. |
| LN271 | not mine | T6's style candidate. |
| LN272 | not mine | T6's style candidate. |
| LN273 | not mine | The parties are the acts'; the forks read all fifteen in `parties`. |
| LN274 | taken | No name of the setting in my files; parties are read by the story's ids. |
| LN281 | not mine | T6's. |
| LN282 | not mine | T7's. |
| LN283 | not mine | A4's. |
| LN314 | not mine | T7's. |
| LN315 | taken | `players/measures.ts` `readings`: the five readings, on every arm's base runs on the same seeds. |
| LN316 | not mine | The T3 revision's; the forks read the cruise (gift-size) and Bailiffs outside a boss (breath, rows). |
| LN317 | taken | An offer records every gift taken (`OfferRecord.taken`), and fork offer reports `takenAll`. |
| LN318 | taken | Fork offer's `unasked` arm is played and measured like the others. |
| LN319 | taken | Fork offer reports, by player and act, the share refused, which is the measure LN319's test reads. |
| LN320 | taken | Fork offer's arms are measured on the same seeds. |
| LN321 | taken | The refusing share by act for both players is a measure of fork offer. |
| LN322 | taken | `refused` by act, for the run policy and the lookahead. |
| LN323 | taken | Fork offer reports `takenAll` and `tookOverMenu` for each player, so a player that takes everything shows. |
| LN326 | taken | The records show whether the run policy walks on: `menu` counts what the menu's order takes. |
| LN324 | taken | Fork offer reports wins by arm (weighed, always, never, unasked) for the direction's order. |
| LN325 | not mine | The plan's growth and the map's. |
| LN327 | not mine | The plan's and the map's. |
| LN329 | not mine | T7's. |
| LN331 | not mine | T7's. |
| LN343 | not mine | T7's. |
| LN344 | not mine | debt-fight's. |
| LN345 | taken | Fork offer plays every run again by the lookahead and reports both players' refusing share. |
| LN346 | not mine | T5's measure; the switch is the architect's. |
| LN347 | not mine | T5's; `rows.byRoute`, `never720` and `neverFive` give it the reading. |
| LN348 | not mine | T5's; `rows.byOffer` and fork offer's wins by arm. |
| LN349 | not mine | T5's; gift-size plays the dead-gift twins (`rows.dead`, `giftSize.dead`). |
| LN350 | not mine | T5's; `rows.riding`. |
| LN351 | not mine | T5's; `rows.gifts`. |
| LN352 | not mine | T5's; `parties` against the matched neutral foe. |
| LN353 | not mine | T5's; `rows.windedHeld`. |
| LN358 | not mine | I add no name to the bible. |
| LN361 | not mine | The marks are the pack's and the acts'; the forks read a fight's party from `content/keys.ts`. |

## Done

- Built `players/{forks,measures,decks,record}.ts`, the job's timing in `bible/forks.json`, and
  `test/{forks,measures}.test.ts`.
- Timed every kind of unit on the pack and ran four chunks end to end through the command.
- Filed ask `T4-forks-lift`: T5's job runs the forks before the census writes the lift table, so on a first start the
  forks draft by the run policy. This is last-train's open ask of the same name, on this game.

## Open, worst first

1. **The pack does not load until `content/keys.ts` `fight` makes valid case ids** (contract change 1). Until then the
   five pack tests in `test/forks.test.ts`, the gate and every chunk stop at load.
2. **The forks' whole runs draft by the run policy on the job's first start** (ask `T4-forks-lift`). On dev seed 0 the
   reference player's deck ended with one half turn and no route; the lookahead's held twelve and won. A win rate read
   before the census has run measures the drafter as much as the fork.
3. **The neutral read is a stand-in for 15.5's.** A growing hit is read at its base, and a foe with no hit gets a hit
   of 0.

## Not done

- No chunk was run at 200 seeds. The job's number is the mean of timed units.
- `pnpm game --game only-skating` was not run; it is the integrator's.
