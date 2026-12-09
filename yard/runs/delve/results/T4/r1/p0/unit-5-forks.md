# T4 r1 p0 unit-5-forks: T5's measuring job

The lane is `yard-trunk-lanes/gameplay`. Every path below is from that folder's root. Nothing is committed.

## What I wrote

| Path | What it is |
|---|---|
| `yard/games/delve/players/decks.ts` | `sim.ts`'s deck specs (`starterSpec`, `BASE`, `ADDS`, `baseOf`, `deckFor`) in the kinds' keys. The sim's `whet`, `clear`, `glare` and `ring` are `hone`, `prop`, `dazzle` and `burst`. A deck keeps each card in its place, so a control (a Brace for each Lampstone, a Pick for the spike) shuffles alike on one seed. `PLACE_HP` holds the sim's 70, 80 and 90. |
| `yard/games/delve/players/record.ts` | Plays one fight and records each turn. A fight starts from a run built for it: the deck at its tiers (`initialRun` and `createCard`), the run's act set to the case's, and the modules' run state carried in. Each turn reads the course's state at the turn's start. It dry-runs the turn's end on a copy of the true state (`endTurnThroughEnemyTurn` with an `ActWatch`, so each foe's hits are counted by uid). It values other rows with the leaf on the player's own sample. |
| `yard/games/delve/players/measures.ts` | Each fork's measure as a pure function of the records. A share with nothing under it is `null`. |
| `yard/games/delve/players/forks.ts` | The chunk command. It reads `bible/forks.json` through T5's own `forksJob`, then applies the arm's sets with core's `tuningFaults` and `applyTuning`. It builds the population, plays it under `withSlots(workers)` on that many threads, and writes `{ fork, arm, seeds, n, population, measures, waits?, seconds }`. |
| `yard/games/delve/bible/forks.json` | `job` only: `chunkThreadSeconds` (see Timing). |
| `yard/games/delve/test/forks.test.ts` | 30 tests, listed under "Tests". |

## How each count is read (ported from `sim.ts`)

- **Budget turn.** The turn is a budget turn when all four of these hold:
  - Nothing stands on the course at the turn's start. A flat wall does not count as standing; a thing beside the course does.
  - The row builds nothing.
  - No block is under rime.
  - No card with `digs` is laid whose last block is the face.
- **Order against a random order** (`probeOrder`). The same cards are laid into the row's own starting blocks in every distinct order that fits. Each order is valued by the leaf (`evaluate` after `endTurnThroughEnemyTurn`, under `rootContext`) on the player's own sample, and divided by `weights.hp`. A turn counts when the chosen row beats the mean of the orders by 5 HP or more. A row of one card counts as not mattering, as in the sim.
- **Free blocks**: work.ts `freeBlocks` at the turn's start.
- **Light laid**: the row lays a card whose ops hold `light`.
- **Health lost to arrivals.** An arrival is an enemy whose `arrived` event is inside a `turnStart` block. Nothing else brings an enemy in there. Its hits are counted from the dry run's `runs`/`ran` watch.
- **Acts cleared**: every fight of the place won, in order.
- **Blocks bind**: widths laid ≥ free blocks, with layable cards left.
- **Hand short**: widths < free, with every layable card laid.
- **Seam ore dug a turn**: the seam's `ore` before the turn, less the dry run's after.
- **Beam**: `leafValue` at four times `T2_DEFAULTS.beam` on the same sample. A turn counts when the chosen row is within 5 HP of it.

Fork fell-light's player is `withoutWallAndLight(game)`. It wraps the defining module so that its `menu`, `search.seeds` and `search.grow` leave out every row whose `cards` hold both a wall and a light. The fight is still stepped under the game as it is. Fork dig-price returns `{ n: 0, measures: null, waits: [WAITS.value, WAITS.hub] }`. Its line in `POPULATIONS` names `WAITS.value` and `WAITS.hub` directly, so it stops compiling when x4b.ts step 5 deletes them.

## Checked on the real modules

Units 1 to 4 landed in the lane while I worked, and the recorder plays the pack's fights.

- A Fell fight with the starter takes about 50 ms for T2. Delve has no plays, so T2's turn is its root leaf.
- Arrivals came in at a turn's start (`ARRIVED` in the `turnStart` block) and sat out the foes' turn they arrived in.
- Where an arrival lived to act, its hits were counted: 22 and 8 HP in fight 6, starter plus Struck Lode. Most arrivals die to the next Work before they act, so the count is mostly 0. That count is correct.
- The beam probe already shows T2's beam-10 row 5.8 HP under the beam-40 row on one Fell turn.

## Timing

All 27 arms were timed at one dev seed each, in one process holding one slot of the worker lock. The machine's 8 slots
were all held while it ran. The table for each arm is in the notes file (`run/notes/T4-r1p0-unit-5-forks.md`).

- Scaled to each chunk's seeds (20, and 40 for fell-light), the arms come to 350 thread-seconds over 27 chunks.
- That is 13 s a chunk, plus 0.35 s to start a process.
- The largest chunk is course-length as-decided, at about 56 s.
- `job.chunkThreadSeconds` is now 15 (it was 1800). The bill prints 0.1 thread-hours.
- One arm run through the CLI first waited 37 minutes for a slot, then played in 0.4 s.

Readings at one seed, for T5 to know, not results:

- fell-turn: the budget turn reads 48% and order against a random order 7.8%.
- fell-light: the light is laid in 0% of fights. A check on 4 seeds explains this. The reference player laid a light on 13 turns, and on 12 of them it laid a wall too. Held back from those rows, it laid a light on 2 turns in 60 fights.
- spike-bill: health lost to arrivals is 0 in every deck. An arrival is just in when it comes, and the next Work usually kills it.
- seam-pay: 87.5% of fights leave the seam alone.

## Tests

`yard/games/delve/test/forks.test.ts`, 30 tests, all passing:

- The counts:
  - the budget turn's four parts;
  - a flat wall not standing (`courseFacts`);
  - the 5 HP order line;
  - blocks bind against hand short.
- Each fork's measure on made-up records.
- The order probe's rows: distinct orders, copies counted once, a card skipping a block it does not fit.
- Arrivals read only from `turnStart` blocks.
- The decks.
- forks.json against the runner:
  - every fork has a population, and every population a fork;
  - the job parses through `forksJob` and `parseSpec`;
  - the job runs each arm once through `players/forks.ts`;
  - dig-price waits on X4b by name.
- Arms and controls applied:
  - to the contract's tunings, and to the pack;
  - a path that does not exist refused;
  - a value of another kind refused.
- fell-light's wrapper filtering the menu, the seeds and growth, while the rules keep the row.
- The place's fights in order.
- One pack fight played and recorded end to end.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Between fights of an act, heal a quarter of full health: `min(max, end + round(max/4))` | forks.json's words for spike-bill, "a quarter of what she lost" | sim.ts `playAct` and synthesis 13.4 ("a quarter of it healed") | Change the one line in `forks.ts` `playUnit`, or the words in forks.json |
| Seeds are paired: a fight's run seed is `mix(seed, case, pair)`, the same across arms and controls; spike-bill's six decks share the pair "starter+one" | sim.ts keys by deck name, so its with and without spike met different shuffles | A paired comparison has less noise; the decks differ only in their last card | Set `pair: deck` in `POPULATIONS["spike-bill"]` |
| Salt and Hall fights alone start at 80 and 90 health (`PLACE_HP`) | The pack's `maxHp` 70 for every place | sim.ts `PLACES` (the run layer's growth, not built in T4) | Edit `PLACE_HP` |
| Regular difficulty | Hard | The forks read the mechanic; the sim had no difficulty | `fightStart`'s `difficulty` |
| A fight not won by turn 30 is a stall, counted lost (`capped`) | No cap: the engine has no timer | sim.ts `TURN_CAP` | `TURN_CAP` in record.ts |
| spike-bill plays 6 populations: the starter plus each of four spikes, plus a Pick, and plus Struck Lode under `lodeHeard: false`; no forge | forks.json says "9 decks"; sim's bill mode forged | That is every deck its measure reads; the forge waits on X4b's hub | Add decks to `POPULATIONS["spike-bill"]` |
| won-fight's "ore dug" is the seam's ore, not Struck Lode's loose ore | Seam and loose | F3 is about a dig's noise on the winning turn | `measures.ts` `seamDug` |
| A chunk writes a waiting result for dig-price, not a failure | Exit non-zero | A failure would stop T5's job at its 23rd chunk | Make `runChunk` throw on `waits` |

## Late notes

LN1 to LN24, as the file stood at my last read.

| Row | | How, or why not |
|---|---|---|
| LN1 | not mine | The three acts are the pack's and the plan's. |
| LN2 | not mine | The turn's design. My counts measure it (fell-turn's budget turn). |
| LN3 | not mine | The course's parser. |
| LN4 | not mine | The verbs are the modules'. |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's research. |
| LN7 | taken | I added no player-visible name. The runner's words are ids and measure names. |
| LN8 | not mine | The story's run layer. |
| LN9 | not mine | T6's look. |
| LN10 | taken | The decks hold the bench's starter and archetypes as the sim specs them; width is the face's cost (record.ts `widthOn`). |
| LN11 | not mine | T1's second round. |
| LN12 | taken | No key carries the title or the hook. |
| LN13 | not mine | A story draft's shape. |
| LN14 | not mine | The story's built things are the modules'. |
| LN15 | not mine | A style draft's shape. |
| LN16 | not mine | T6's rulings. |
| LN17 | taken | Nothing is played by hand. The job runs through the harness's `yard job` and T5's `forksJob`. |
| LN18 | not mine | T6. |
| LN19 | taken | Measured on the real module, for the searching player, with the noise billed in the act (spike-bill). |
| LN20 | taken | fell-turn's budget-turn count and spike-bill's bill are its lines, ported as the sim counts them. |
| LN21 | taken | Nothing waits on the owner. Each choice above says how to overrule it. |
| LN22 | not mine | Painting ahead. |
| LN23 | taken | (1), (2) and (3) are fell-turn, fell-light and spike-bill, built with their measures as written. (4) and (5) are unit 6's. |
| LN24 | taken | dig-price waits on X4b's value and hub by WAITS's words. The other dig-reading forks run, and read a player that never digs. |

## Done

- Wrote the four runner files and the test.
- Typechecked the game folder: clean.
- My test file passes, 30 of 30.
- Played the pack's fights through the recorder and checked the arrivals, the order probe and the beam probe by hand.
- Timed every arm at one seed under the worker lock, and set `job.chunkThreadSeconds` to 15.
- Checked fell-light's player wrapper against the unwrapped player on 4 seeds.

## Open, worst first

1. **fork dig-price waits on X4b's value and hub.** Its five chunks write `{ n: 0, measures: null, waits }`. The job
   keeps any chunk file that parses. So a T5 round started before X4b lands keeps those five files as done, and a
   later start of the same round would not play them. Run dig-price in a later round once X4b lands, or delete those
   five chunk files first.
2. **Until X4b's value lands, the reference player gives what it digs and what stands no worth past the turn.** Every
   dig reading is a non-digging player's, as forks.json's `waits` lines already say. The light reading is a player
   that lays a light only beside a wall.
3. **course-length's arm three-four-five reads the same as four-four-five.** The two differ only on the Fell, and this
   fork's population plays the Salt and the Hall. The Fell at three blocks is measured nowhere. For the integrator,
   either change works: give fell-turn a `"tuning.mech.course.lengths": [3, 4, 5]` arm, or drop three-four-five.
4. **forks.json's words differ from the runner in two places.** The runner follows the sim in both; the integrator
   rewords forks.json or overrules (see Decided in this seat).
   - Spike-bill says "a quarter of what she lost healed"; the runner heals a quarter of full health.
   - Spike-bill says "9 decks"; the runner plays 6 populations.
5. **The engine's leaf values a tier of damage at about 2 HP.** `EVAL_WEIGHTS` counts a foe's HP at 0.6 of Wren's and
   has no race term. So the 5 HP order line is met far less often than under the sim's leaf: 7.8% against the sim's
   44.8% line, at one seed. This is a reading for T5 and not a defect in the runner; T5 judges it.
6. **`chunkThreadSeconds` comes from one seed an arm**, measured while the machine was fully loaded.
7. **The job is cheap.** At about 6 thread-minutes in all, T5 could raise `seeds` well past 20 and narrow the
   interval. That is T5's bill to set.
