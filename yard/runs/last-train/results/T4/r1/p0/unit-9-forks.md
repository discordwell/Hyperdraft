# T4 r1 p0 unit-9-forks: T5's measuring job

Lane `yard-trunk-lanes/last-train/gameplay` (branch `yard/last-train/T4`). Nothing committed. Every path below is under
`yard/games/last-train/`.

## What I built

| Path | What it is |
|---|---|
| `players/record.ts` | Plays and records. `playFight`: each turn's health, train (cars, flatcars, Drag, Heat), cards played and laid, the highball, and until the fight first reaches it, whether ending every turn with nothing played still wins (`idleWins`, a rollout of plain ends on a copy). Per fight: foes' health taken and the cars' share of it (the train's `fire` events), Block gained, cars a foe took (`loose` and `hook` said inside a foe's turn) and those laid again, and the kinds the hook took. `playRun`: a whole Hard run on the lead board with the card rewards offered and taken, a Pick-up after each act's first win and Buck's after Act 1's second (the T3 simulation's stops, until A1's chart), and a Berth after each boss for fork plays-itself's second arm. `playDummy`: a fight in `pnpm discover:routes`'s shape (discover `shaped`, lab `playOut`). `playPayback`: an example card coupled or played the first turn it is in hand, its partners on Berths. `readStep` is the pure reading of one step's log. |
| `players/decks.ts` | The T3 simulation's decks on the pack's kinds (the starter, a reference deck an act, the four routes, the Ash deck's Rivet Gun twin, the Act 2 deck with Armour Plate or a Cowcatcher, the plain deck with 0, 1 and 2 Salvage Crews or Mail Cars, with and without a Whistle Stop), the flatcars an act, payback's examples and partners, and the forks' own players: `TrainOnly` (fork town) and `Highballer` (fork hopper). |
| `players/measures.ts` | Each fork's measure and `fourNumbers` (LN280, LN287) as pure functions of the records. The train that plays the fight is printed both ways: literal (the T3 referee's) and strict (half the foes' health standing). |
| `players/forks.ts` | The chunk command `forks.json` names: reads the fork, applies the arm's `sets` (core `applyOverrides`; a missing path is refused), builds the arm's population and the four numbers' own reads (payback and every flatcar against half on the chunk's first 8 seeds), plays them on `--workers` threads under the worker lock, writes `{ fork, arm, seeds, n, population, drafter, measures, four, seconds }`. |
| `bible/forks.json` | `job` only: `chunkThreadSeconds` 360 and `interval`, from the timings below. |
| `test/forks.test.ts` (26) | The forks file and its job as T5 and `parseSpec` read them; every arm's sets on the contract's content; a missing path refused; populations built and paired; the four numbers' reads; the decks; the lift table's place; a step's log read; on the pack: a Berth starts coupled, the plain-end rollout wins and loses, the train-only and highball players, a hand's dummy reads keep the pool's seed. |
| `test/measures.test.ts` (18) | Every measure and the four numbers on made-up records. |

`tsc -p games/last-train` is clean on these paths. Both test files pass in 0.6 s. The other errors `tsc` prints are in
sibling units' files.

## Measured

Every fork's first arm ran through the job's own command at one dev seed: exit 0, 16 to 26 s on one thread (load 10 to
20 on 16 cores). Every one of the 27 arms' populations played at four dev seeds (`arms.ts` in my scratch). A chunk's
result does not change with its thread count (hook, two seeds, 1 and 3 threads).

| Part of a chunk at 40 seeds, one thread | Thread-seconds |
|---|---|
| LN280's own reads on 8 seeds (272 units) | 211 |
| Whole-run forks (40 runs) | 28 to 44 |
| first-fire, chain, hopper, flying-switch, armour-plate | 108 to 164 |
| stacking (1,800 fights), town (240 fights) | 520 to 552 |

The 27 chunks sum to 2.7 thread-hours, 361 s a chunk; the job's estimate is 360 (bill: 3.4 thread-hours with T5's own
chunks, 0.8 h of wall time on 4 workers). Whole runs are cheap now because they end in Act 1 or 2 on near-starter decks
(open item 1); drafted runs will cost more, and the job prints the measured cost after its first chunk.

## Contract change asked of the integrator

- `mechanics/types.ts` `TrainRun.berths` says "each Berth fitting's flatcar and the card chosen for it". The module keys
  it by the fitting's key (`runstate.ts` `berthsHeld`: `{ "berth_2": 5 }`). `record.ts` follows the module. The comment
  should say "by the Berth fitting's key".

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Whole runs carry the T3 simulation's Pick-ups (after each act's first win, Buck's after Act 1's second) | The probe's lead board as it is: three flatcars all run | The chart that gives Pick-ups is A1's; with none, no train grows and every whole-run fork reads a three-car train | `record.ts` `PICK_UPS` |
| Whole runs on Hard | Regular | Tuning is on Hard (the owner's rule); discover's routes and delve's runs use Hard | `playRun`'s `difficulty` |
| A turn "differs from doing nothing" when it plays, lays or highballs | The simulation's score margin of the best plan over the empty one | The harness's player gives one decision, not the plans' scores; the action is what the player did | `measures.ts` `differs` |
| Payback keeps the player's highballs (lays stripped) in both arms | No highball, as the simulation's `payback` | A foe Ahead lays Drag; with no highball no car fires after turn 1 and both arms read the same (coal shovel, seed 5) | `record.ts` `playPayback` |
| Payback reads Act 1's three plain fights, one a seed in turn, at the routes measure's stress, partners on Berths | The simulation's dummy foe | Every foe of the pack acts on the train; the pack has no dummy; Berths are the game's own way to start a card coupled | `forks.ts` `PAYBACK_FIGHTS`, `decks.ts` `PAYBACK` |
| The four numbers' payback and spread on each chunk's first 8 dev seeds | All 40 | At 40 the four numbers alone cost 1,050 thread-seconds a chunk; 8 gives every arm the same fights and seeds | `forks.ts` `FOUR_SEEDS` |
| Fight cap 40 turns | Beast's 60, sim's 100 | The T3 simulation's cap; 13.3 reads no fight at it | `record.ts` `TURN_CAP` |
| A scalar path may take another scalar (`n: 1` to `"all"`) | Beast's same-kind rule | Fork hopper's arm sets a card act's `n`, typed `1 \| "all"` | `forks.ts` `applySets` |
| With no census lift table, the reference player drafts by its run policy and the result says so | Refuse the chunk | Refusing fails T5's job at its first chunk (open item 1) | `forks.ts` `runChunk` |

## Late notes

As `late-notes.md` stood at my last read: 39 rows.

| Row | | How, or why not |
|---|---|---|
| LN209 | not mine | The session's. |
| LN210 | not mine | The story's hero. |
| LN211 | not mine | No name or line is in my paths. |
| LN212 | taken | Twelve forks run with a measure each and LN280's four numbers on every arm. |
| LN213 | not mine | The rules' (the module's); my runs carry the Pick-ups. |
| LN214 | not mine | The module's rule; the forks read it. |
| LN215 | not mine | The module's rule. |
| LN216 | not mine | The owner's cards are the architect's and the words unit's; payback reads them. |
| LN217 | not mine | As LN216. |
| LN218 | not mine | The module's rule. |
| LN219 | taken | Records count cars a foe took and the cars' damage in Alongside fights (fork car-hit). |
| LN220 | not mine | The pack's bosses; fork town and hook read two of them. |
| LN221 | not mine | T6's look. |
| LN222 | not mine | The drawn train. |
| LN223 | taken | Fork plays-itself reads the train that plays the fight by act, strict and literal, and the hard fights it reaches. |
| LN224 | taken | Every arm reports the later turns that differ from doing nothing. |
| LN225 | not mine | The owner's verdict. |
| LN275 | not mine | T7's. |
| LN276 | not mine | T7's. |
| LN277 | not mine | The pack's races. |
| LN278 | not mine | A4's. |
| LN279 | not mine | T7's. |
| LN280 | taken | `fourNumbers` on every arm: payback by card, the train that plays the fight by act, later turns that differ, every flatcar against half. |
| LN284 | not mine | The module's Berth and the Town's fall; my Berths use the module's form. |
| LN285 | taken | The six arms LN285 built run and apply (car-hit, chain, flying-switch, hopper, armour-plate, town). |
| LN286 | not mine | The module's run rules; my runs call `pickUp`. |
| LN287 | taken | Every arm reads whole runs by act with the harness's player, and LN280's four numbers. The drafter waits on ask T4-forks-lift. |
| LN288 | not mine | T5's reading. |
| LN289 | not mine | T5's. |
| LN290 | not mine | T7's. |
| LN304 | not mine | The world's names. |
| LN305 | not mine | T7's logo. |
| LN307 | not mine | T7's. |
| LN308 | not mine | The world's names and title. |
| LN309 | not mine | The title rule. |
| LN310 | not mine | T7's. |
| LN311 | not mine | The title. |
| LN312 | not mine | T7's logo. |
| LN313 | not mine | T7's. |

## Open, worst first

1. **Whole runs draft no card until the census's lift table exists.** With no table the reference player's run policy
   skips every card reward (a traced run, seed 1000003, skipped every card it was offered; the four-seed reads took none of the jade cards offered), so every whole-run fork reads near-starter decks. T5's
   job lists the forks before the census that writes `lab/lift.json`: ask `T4-forks-lift` (to the harness). Each
   result's `drafter` says who drafted.
2. **Fork hopper's arms read the same at four seeds** (Ash deck 12.58 a late turn against 14.75 for the Rivet Gun twin,
   both arms). The arm reaches the content (checked); the coupled hopper seldom has a Cinder in hand at the run. This
   is T5's reading of the referee's finding 7, not a fault in the runner.
3. **LN280's payback and spread are read on 8 seeds a chunk**: a direction, not a size (`interval` says so).

## Not done

- No chunk run at 40 seeds and no job run: T5 runs the job.
- The forks' numbers above are timing reads, not measurements of any fork.
