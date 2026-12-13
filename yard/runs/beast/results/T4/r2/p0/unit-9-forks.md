# T4 r2 p0 unit-9-forks: T5's measuring job, on the cage

The lane is `yard-trunk-lanes/harness` (branch `yard/beast/T4`). Nothing is committed. Every path below is from the
lane's root. I wrote only my unit's paths.

## What I wrote

| Path | What it is |
|---|---|
| `yard/games/beast/players/forks.ts` | The chunk command `forks.json` names. It reads the forks, applies an arm's `sets` (core `applyOverrides`; a path that does not exist, or a value of another kind, is refused) and its `sizes`, builds the fork's population, plays it on `--workers` threads under the worker lock, and writes `{ fork, arm, seeds, n, population, measures, seconds }`. It loads the pack only to play, so the forks file, the arms and the populations read without it. |
| `yard/games/beast/players/decks.ts` | sim.py's decks in the pack's kinds, in sim.py's order: the starter; the seven plain decks of 17 (mix, draw, fright, bars, cover, scares, aimed); each route whole, its readers alone, its makers alone; `draw3`; each grown to 24 (16.1). Also the careless player (`Careless`) and the helpers both own players share. |
| `yard/games/beast/players/slow.ts` | The slow player of section 9 (`Slow`). |
| `yard/games/beast/players/sizes.ts` | 12.5's act sizes: a room's nerve and push 1.5 and 1.7 times, the boss's 2.0 and 2.2 times, his count twice his own from Act 2, hits 1.15 and 1.3 times. Fork gate's `sizes` grow the boss as his rooms (`bossAs`) or set his count (`count`). |
| `yard/games/beast/players/record.ts` | Plays a fight or an act through `step` and records each turn: his health at the turn's start, the draw, cards played and kept, the door, things caged (in the middle of the turn and at its end), health paid at the door, a burst. |
| `yard/games/beast/players/measures.ts` | One pure function for each fork, as `forks.json` words its measure. Each reports and judges nothing, and each counts the fights run to the cap. |
| `yard/games/beast/bible/forks.json` | `job` only: `chunkThreadSeconds` 100 (was 600). |
| `yard/games/beast/test/forks.test.ts` | 38 tests, about half a second. |

## How each fork is measured

- **door-price.** The starter, an act of Act 1 in order with health and run state carried, for the careless and the
  reference player. Reported: each player's acts cleared, health left and where the lost acts fell; each player's
  held doors, health paid and bursts a fight; and the fights run to the cap.
- **cell-bars.** The same acts. Also the starter on the eight fights from full health, for the reference player:
  fights won, health lost in a won fight, and turns.
- **hype-rule.** The Show and the Show's makers alone, acts of Act 2, reference player. Reported: the makers alone's
  acts over the Show's.
- **push.** The seven plain decks, the Show and the Volume, acts of Act 2, reference player. Reported: each deck's
  acts, the best plain deck, and each route's acts over the best plain deck's.
- **left.** The plain cover deck on the five plain fights from full health at Act 2's size, for the slow player.
  Reported: the health each turn cost, by turn number; the mean over turns 1 to 3 and over turns 4 and later; and the
  late mean less the early one. Beside it, the reference player's Act 1 acts with the starter.
- **draw-back.** draw3, the Show and the Volume, acts of Act 2, reference player. Reported: draw3's acts over the
  better route's.
- **gate.** The same nine decks as push. Reported: the best plain deck's acts over each route's, and each route's
  share of acts cleared.

A ratio whose denominator is 0 is null. The best plain deck is the first named on a tie.

## The players

- **Reference**: `makeBot(game, { bot: "t2" })`, as round 1.
- **Careless** (16.1, sim.py `turnEverything`, LN156): plays every card in hand order, aims each at the loose thing
  nearest its nerve, and holds the door when the cage's own `holdPrice` is 7 or less. It puts back the last card of
  its hand when Read Me the Rules asks (sim.py `payOwed`).
- **Slow** (section 9, sim.py `turnSlow`): plays quiet cards first. It plays a loud or aimed card only while the bars
  stand at the room's push plus 2. It plays nothing that leaves the cage short, which it checks on a copy of the
  public sample through the cage's `short`. It always presses and never holds.

## Timing

I ran each of the 18 arms through the real chunk command at 4 dev seeds on one thread, under the worker lock. The 18
took 134.7 s, which is 1,350 thread-seconds at 40 seeds, or 75 s a chunk. The costliest arms are push and gate, about
4.7 s a seed. I applied round 1's 1.35 for machine load, so `chunkThreadSeconds` is 100. `pnpm yard job T5 --game beast
--bill` prints 0.7 thread-hours and about 0.2 h of wall time. One chunk (draw-back, 4 seeds) gave the same measures on
1 thread and on 3. The outputs are in my scratch folder:
`/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/beast/scratch/T4/r2/p0/unit-9-forks/chunk-*-4.json`.

Each arm moves its measure the way its rule says. With no held door the careless player holds none. With one health
a bar he clears more acts. Each `left` arm raises the late turns' cost over `nothing`. On these 4 seeds the reference
player clears 2 of 4 Act 1 acts with the starter, where sim.py's search clears 20 of 20. That reading is T5's.

## What I kept from round 1, and why

- **The chunk command's steps, CLI, threads, worker lock, the content-path arms with their kind check, and the seed
  pairing** (keyed by pool seed, case and deck size). They worked, and T5's job spec reads the same command.
- **Acts in sim.py's order with the Rest's heal before the boss**, read from the content's `restHeal`.
- **The recorder's shape**: a decision at a time through `step`, and a turn's record from its events.

I dropped the pen's measures and records: the tally probe, hiders, dares, whole runs, the route reading, rattle and
class. No fork of round 5 reads them, and the pen is under its tag (LN186).

## Tests

Every measure on made-up records. The event readers (the turn's end against the things' turn; the cage's own words).
The decks against sim.py, including each route card's `route` and `role` in `cards.ts`. The sizes, with sim.py's
rounding. The job parsed as T5 reads it, with every arm run once. Fork gate's sizes, read and refused. Each fork's
units. Seed pairing. Every arm applied to the pack. The pack sized at Act 2. Then fights of the pack: the careless
player keeps no playable card and holds only at 7 health or less; the slow player never holds and never bursts; the
reference player finishes a fight; an act carries health. I fixed no defect in existing code, so there is no
regression test.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The slow player scans the hand again at each decision, quiet cards first | sim.py's single pass, which never returns to a loud card it passed or plays a card drawn mid-turn | Section 9's words ("a loud or aimed card only while the bars would hold"); a person plays such a card once the bars are up | `Slow.decide` |
| The careless player reads the door's price from the cage's `holdPrice` on the public sample | Parse the control's words, or step a copy | One reader, the one the screen's price comes from | `heldPrice` in decks.ts |
| The careless player lives in decks.ts, the slow player in slow.ts | Both in slow.ts | Round 1 kept its plays-everything player in decks.ts, and the brief names slow.ts for the slow player | Move `Careless` |
| Push is sized from the pack's push | sim.py's weight × growth × 0.6 | The pack keeps no weight, so a sized push can stand one over sim.py's (a moth at Act 2: 6 against 5) | `sizedThing` |
| Nerve and push round half to even, and hits are cut to a whole | Round 1's half up and hits rounded up | sim.py `round` and `int` | `roundBps`, `harder` |
| The boss is the enemy whose `role` is "boss"; the moths of his fight grow as rooms | Size the whole boss case as the boss | sim.py grows only the Counting Man by B | `sizedThing` |
| The act's count multiplies the boss's own count; an arm's `count` sets it outright | Act 2's count as a fixed 2 | sim.py: `BGROW × C`; forks.json: `count` is "what his count adds each move" | `sizedThing` |
| `TURN_CAP` 60 | Round 1's 120 | sim.py `TURN_CAP` and 16.1 | record.ts |
| A turn's cost is his health at its first decision less the next turn's (or the fight's end); a capped fight's last turn is left out; fork left reports the late mean less the early mean | A fitted slope | forks.json: "turns 1 to 3 against turns 4 and later"; a capped fight has no end health | `turnCosts`, `left` |
| A fight a door in the middle of a turn ends still records that turn, door "" | Leave the turn out | The turn counts toward the turns the fight took | `decide` in record.ts |
| forks.ts loads the pack only when a chunk plays | Import it at the top, as round 1 did | The forks file, arms and populations then test without the pack | `loadPack` |
| `chunkThreadSeconds` 100 | 75 as measured, or the architect's 600 | 4-seed timings of all 18 arms through the real command, times round 1's load factor | `bible/forks.json` `job` |

## Late notes

When I last read `late-notes.md` it held LN6 to LN256: 109 rows, none added while I worked. My rows: LN156 (the careless
player), LN179 and LN180 (the slow player and fork left's slope), LN154 (every measure counts fights run to the cap),
LN187 and LN186 (the forks rebuilt for the cage; the pen's forks stay under its tag). The rest belong to other stages
or units. The result lists each row.

## Done

- Read worker.md, the brief, the architect's report, the late notes, the contract files, synthesis 2, 8.0, 9, 12.4 to
  12.5, 16 and 17, sim.py's decks, players, act and growth, and round 1's players and report.
- Wrote the six player files and the test, and set `job.chunkThreadSeconds`.
- Ran all 18 arms at 4 dev seeds through the chunk command, checked 1 thread against 3, and printed the bill.
- `tsc -p games/beast`: my files are clean. `vitest games/beast/test/forks.test.ts`: 38 pass.

## Open

Nothing in my paths. I did not run the whole-game loop or the gate. They are the integrator's, after the join.
