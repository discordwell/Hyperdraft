# T4 r1 p0, unit-13-forks: the probes' players

The unit "forks" of the architect's plan (`run/results/T4/r1/p0/architect.md`). Written in the gameplay lane. My
scratch folder is `pnpm yard stage scratch T4 --game pelagic --round r1 --part p0 --seat unit-13-forks`; the timing
outputs named below are in its `times/` folder.

## What I wrote

| Path | What |
|---|---|
| `yard/games/pelagic/players/forks.ts` | The chunk command that `bible/forks.json`'s `job` runs. It reads the forks through T5's own `forksJob`, applies the arm's `sets` with core `applyOverrides` (refusing a path that does not exist), builds the arm's population, plays it on `--workers` threads under the worker lock, and writes `{ fork, arm, seeds, n, population, drafter, measures, seconds }`. It refuses the frozen pool. It reads the census's lift table from `--lift`, or from `<runs>/pelagic/lab/lift.json` beside the job's chunks, and the result says which drafter played. |
| `yard/games/pelagic/players/record.ts` | Plays and records whole runs, single fights and route decks. A fight record holds what every measure line reads: won, capped, turns, health, inks (given and chosen, the first chosen ink's turn), bites, quiet turns and quiet turns bitten, Bold, turns with nothing to play early, short of sources, orders that differ from the game's proposal, and damage dealt by card, at the turn's end and in the hunt's turn. A run record adds its offers, deck, sources by colour and keepsakes. |
| `yard/games/pelagic/players/measures.ts` | Each fork's measure line as numbers, under the line's own words, and the runs' readings every fork shares (runs won, act reached, fights a run, turns a fight, health lost, inks, bites, Bold met). |
| `yard/games/pelagic/players/decks.ts` | The route decks for Shoal, Gorge, Vent and Ink (base, scaler alone, partners alone, both), the colour shapes (even, splash, one colour) and the look decks (none, one and two looks). |
| `yard/games/pelagic/test/forks.test.ts` | 27 tests: the forks file and the job as T5 reads them, the arms, the populations, the decks, the players, the threads, the lift table, a turn's end read, the measures on planted records, and play on the fixture and on the pack. |
| `yard/games/pelagic/bible/forks.json` | `chunkThreadSeconds`, `wallBudget` and the job's `what`, from the timings below. Nothing else changed. |

## The players

- The reference player: sim `t2`, drafting by the selective drafter on the census's lift table when it exists, else by its run policy.
- The greedy player: sim `greedy` (forks.json calls it t1; the sim has no `t1`). Foe fork only.
- The never-striking player: the reference player with every strike made a wait and no Bite, on a game where every card that wounds a foe without a strike costs 99 on its fall faces, and a source's wounding clauses on being laid are struck. Bold and bite-price forks.
- The no-ink player: the reference player with her chosen ink struck from every turn's end. The given first ink stays. Ink-bill fork.

All whole runs are on Hard. Every arm plays its whole runs on every seed. Another player reads the same fights again
from the same start, so a lead is read on paired fights.

## Timings

Thread-seconds are wall time times the four slots, the figure the job measures. Two whole chunks of 200 dev seeds
were run. The other kinds were timed on dev seeds 0 to 16 and scaled to 200 seeds (route decks are read on the first
48 seeds only, so their part is scaled by 3). Against the two whole chunks, that scaling was 11% low and 15% high.

| Kind | Forks (chunks) | 16 seeds | 200 seeds |
|---|---|---|---|
| Whole runs alone | hunter-feed, practice, opening, shop-lean (9) | 51 | 757, measured (189 s wall) |
| Runs and greedy replays | foe (2) | 77 | about 1020 |
| Runs and never-striking replays | bold, bite-price (5) | 162 | 1693, measured (423 s wall) |
| Runs, and runs with no ink | ink-bill (4) | 129 | about 1550 |
| Runs and ten route decks | eel (3) | 100 | about 920 |
| Runs and three route decks | vent-pay (2), ink-line (2) | 79, 109 | about 850, about 930 |
| Runs in three shapes | colours (3) | 257 | about 3300 |
| Runs and look fights | stacking (2) | 125 | about 1690 |
| Runs and replays without | keeps-place (2) | 137 | about 1680 |

The 34 chunks come to about 46,500 thread-seconds: about 13 thread-hours, and about 3.2 h of wall time on four
workers. The longest chunk (colours) is about 14 minutes of wall time.

Set in `bible/forks.json`:
- `chunkThreadSeconds`: 1400, the mean of the 34 chunks. The job's spec holds one flat figure; after its first start the job prices each chunk from its own measured time.
- `wallBudget`: 18000 (5 h), about 1.5 times the 34 chunks' wall time, and under the `job.start-hours` target in `yard/harness/targets.ts`. A start that runs out stops, and the next start continues from the chunks done.
- `what`: says how the job was priced, and that it was priced with the run policy drafting, before the census's lift table existed.

## Checks

- `npx tsc -p games/pelagic --noEmit`: clean for the whole game.
- `test/forks.test.ts`: 27 of 27 pass, in about 3 s.
- `pnpm yard check --stage T4 --game pelagic`: 9 of 10 checks pass. The one failing gate is `mechanic.contract`, with 10 faults: the pool's ten new keepsakes (Cracked Jar, Picked Bones, Bright Pebble, Pearl Shell, Jawbone and five more) carry a rule outside the ten the fall's contract names. Those are the pool unit's keepsakes and the integrator's wiring, not this unit's paths.

## Decisions

- Route partners are named in `decks.ts`, not searched. The routes measure's own search runs after the forks in T5's job.
- Vent's base holds Heat 3 and Drift 3, so the Vent Keeper is cast on curve. The other routes keep the starter's Glow and Drift.
- The colour shapes keep the starter's size: even is the starter, the splash is Glow 2 and Drift 4 with the starter's spells, and the one-colour deck is Drift 6 with Goatfish swapped for Sea Cucumber. Only the shape changes.
- A look deck is the starter without Goatfish plus two slots. Each look stands where a plain card of its cost and kind stood, so the deck's size and curve do not change with the looks.
- The never-striking player's wounding cards are priced out of reach on their fall faces. Discover's core `noPlay` mask does not stop a pelagic card: `playCost` is 0 in a game with no energy pool.
- A fork's other players replay the reference player's fights from the same start (the run's opening fight included) and do not play whole runs of their own.
- F14 (keeps-place) is read by replaying each fight with Hollow Stone or Lantern Shard held without it, and the first fight after a card is taken without that card.
- F10 (practice) looks two steps ahead from each stop between fights for both an upgrade and a new card. This covers the Rest's study and the stops whose offer comes one step in.
- F11's "fights lost with sources unlaid" is read as a fight lost after a turn of the first four ended short of sources: none laid, none in the hand, and fewer on the floor than the turn's number.
- A quiet turn is read by playing the same turn's end without the Bite on a copy. The turn is quiet when Bold would then rise.
- All whole runs are on Hard, as colours' population says (LN2058). One difficulty keeps every fork's runs paired on the same seeds.
- `wallBudget` stays under the start target instead of twice the estimate (the harness's margin for priced jobs, about 6.4 h).

## Late notes

Served by the forks' readings: LN2029 (the foe fork's two arms, with greedy replays), LN2041 and LN2058 to LN2059
(shop-lean's runs ending with Heat; colours' three shapes on Hard), LN2065 (the share that takes an upgrade over a new
card), LN2067 (route decks through discover's `shaped`, which honours the fall's named stress), LN2069 and LN2074
(ink-bill's second ink, fights lost short of sources, the first chosen ink on turn 1), LN2070 and LN2073 (the share of
quiet turns bitten, and the by-rule arm), LN2075 to LN2077 (Hot Plume's share, Vent with and without the Keeper, the
Eel's third arm), LN2080 (decks with none, one and two looks). The other rows belong to other units and stages.

## Open

- `tuning.mech.fall.stacking` (F9's `whisk` arm) and `tuning.mech.fall.inkLine` (F7's `lasting` arm) are read by no module. In whole runs those arms play like the built arm. The stacking fork's look fights still differ by arm, because its look decks are built per arm in `decks.ts`. The owner of each switch's rule must read it before T5, or T5 measures nothing on those two arms.
- Hot Plume was in no deck of 12 dev seeds' runs, so its share of boss-3's damage read 0. The vent-pay measure now also counts the boss-3 fights where Hot Plume dealt damage, so a 0 share is not misread. The selective drafter may draft it once the census's table exists.
- Keeps-place reads few fights: on 16 seeds, Hollow Stone was held in 1 fight, Lantern Shard in 21, and the first fight after a card taken in 6. Over 200 seeds, Hollow Stone's reading will be thin.
- The timings were taken with the run policy drafting. Runs drafted by the selective drafter may be longer or shorter. The job prices every chunk again from its own time after its first start.

## Left

- Nothing of this unit's task is left undone. The two unread switches above belong to the modules that own their rules.
