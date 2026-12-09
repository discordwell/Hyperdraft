# T4 r1 p0 unit-3-noise: the noise, delve's risk module

Lane `yard-trunk-lanes/gameplay` (branch `yard/delve/T4`, base `f9e5e76e`). Nothing committed. Paths written, all from
the lane's root:

- `yard/games/delve/mechanics/noise/index.ts` (the architect's stub replaced; its exports kept: `noise`, `x4b`)
- `yard/games/delve/test/noise.test.ts`
- `yard/games/delve/test/helpers/noise-fixture.ts`

`tsc -p games/delve` is clean. `vitest run --project game games/delve/test/noise.test.ts`: 30 pass, 3 todo, under a
second.

## What the module does

- **`init`**: `sends` from the case's `mech.noise`; `level0` from the act's count, the same act only; a tell owed at
  `level0` when it is 1 or more.
- **`run`**: `{ act, count }` in units. `close` adds the fight's `heard`, and starts again at a new act.
- **`turnEnd`**: hears the course's `dug` (x `ore` units) and `rang` (x `ring` units), nothing else. A mark is every
  `mark` x `unit`. A Work that passes one or more marks owes one tell, at level `level0 + marks`, and emits `marked`
  (n: the level). On a turn end that won the fight, it emits `neverCame` with what was told and owed.
- **`turnStart`**: a told arrival whose turn has come enters through `arrive(es, kind, hp)`, with Rise
  `hitPerLevel x (level - 1)` (`changeStacks`), and is just in (L117); then an owed tell shows (`told`).
- **`check`**: each case's `mech.noise` parses (only `sends`) and its kind exists; no kind it sends carries rime, as a
  flag (`rime`, `rime:N`) or as X4b's `{ op: "mech", ev: "rime" }`; the pack states a `rise` status that adds to hits;
  the tuning is whole numbers, with `delay` [least, most], least 1 or more.
- **`observe`**: rings toward the next mark (`rings` of `of`), the level, the tell owed, the arrivals told (kind,
  name, level, health, Rise), and the price (`next`: what the next mark wakes). Never an arrival's turn.
- **`narrate`**: "Noise: oo. on the face; the next mark wakes ...", the tell owed, and "Something stirs past the
  light: ...".
- **`writes`**: `noise`, `arrivals`, `statuses`. `rules`: the seven ids of 6.2, each with its text.
- **`x4b.value`**: minus each arrival told or owed, priced as the leaf prices the same enemy once it stands
  (`enemyHp` x health + `enemyAlive` + Grit's price x Rise); 0 once the fight is won. **`x4b.tell`**: "Something stirs
  past the light." for `told`, and words for `marked`, `arrived`, `neverCame`; null for any other event.

## Promises and breaks

| Test | What it shows |
|---|---|
| promise 8 | A dig of three on turn 1: `dug` and `marked` in turn 1's end, no arrival in turn 1, `told` in turn 2's start, the arrival in turn 3's or turn 4's start (both seen over twelve seeds), then it sits out that foes' turn and acts the next. |
| promise 8, the roll | The arrival's turn is core's keyed roll (`rollIndex` under `tellKey`); a stated roll of 0 or 1 gives turn 3 or 4. |
| L117 | In at its turn's start, no act in that foes' turn, an act in the next (three seeds). |
| promise 9 | A dig of six: `endTurnPlan` names `course.dug 6` and `noise.marked 2` before Work; one tell at level 2; one arrival with Rise 2; every bite it lands is 5 + 2. The rim's price before any Work. The weight table at levels 1 to 3. |
| promise 10 | A tell, then the room cleared before it is due: victory, no arrival, `neverCame 1`. A winning Work that passes a mark: `marked`, `neverCame`, no arrival. |
| promise 11 | The stand-in course's JSON, and the rows it takes, the same before and after a bill. Charges once: one state stepped twice gives one state; an arrival that came is not brought again. The gate's check passes the fixture, probe included. |
| promise 15 | Fight two opens at level 1 with a tell on its first turn after twelve ore, after twelve rings, after twelve one-ore digs; at level 0 after none, eleven ore, or six ore and five rings. A new act starts the count again. |

| Break (16.3) | Caught by |
|---|---|
| The noise freezes a block as it bills | the step stops with L62; `contractFaults` (declared write, `mechanic.risk-writes`); the gate's probe (undeclared, `mechanic.risk-wrote`) |
| A ring not carried to the act's count (round 1) | promise 15 (fight two at level 0) |
| An arrival brought in by the Work that made the noise | promise 8 (an arrival in turn 1's events) |
| An arrival that acts the turn it comes in | the L117 example (it acted), with its timing right |
| A noise kind with rime | `noise.check`, three ways |
| A crowd: one arrival a mark (added) | promise 9 (two arrivals) |

Each break was run with its error printed: each fails at the assertion named above, not earlier.

Todos, by `WAITS`: the arrival at level 2 coming in at 26 health (`arrivalHp`); the searching player digging only
sometimes (`value`); the narration printing the noise's words (`tell`).

The noise's `check` reads unit 4's pack as it stands now: no faults. The pair is not run here: the course is still the
architect's stub in the lane.

## For the integrator: contract changes asked

1. `mechanics/types.ts`, `Told.due`: its comment says "the turn at whose start it comes in". As built it is the first
   turn it may come in; the turn it comes is `comesAt`'s roll. Suggested words: "the first turn at whose start it may
   come in; the turn it comes is a keyed roll drawn then (noise `comesAt`)".
2. Core's `rngKeys` has no builder for a module's own roll, so `tellKey` casts `noise/<encounter>/<turn>` to `RngKey`.
   A `rngKeys.mech(enc, module, n)` in core would close the list again.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| An arrival's turn is drawn when it may first come, from the seed, keyed by the fight and the tell's turn; the state keeps only its first turn | Draw the delay at the tell and store the exact turn (the architect's words) | `core/engine/public-sample.ts`: every field of the state outside the seed is on the screen, and a searching player plans on public samples; 2.10 tells the player "the turn after the tell, or the one after that", as rule 178's coin does for waves | Draw in `turnStart` at the tell and store `due`; the observation must then hide it |
| `value` prices a told arrival as the leaf prices the same enemy standing, plus Grit's price for its Rise | Its hits for the turns it stands (X4b's dig check used a claw x 2 turns) | sim eval.ts prices waves still to come this way, so an arrival coming in moves nothing at the leaf; turns it stands need the deck's damage, which is the course's | Change `arrivalCost` |
| The leaf's three prices are stated in the module and a test holds them to `EVAL_WEIGHTS` | Import `EVAL_WEIGHTS` from the sim | The pack is loaded by the client; the module should not pull the sim in | Import it |
| The rim shows the rule's health for an arrival at its level | Show the health it comes in with until X4b lands | The rule is the design, and X4b's `Arrival.hp` is the only gap; the value reads the same number | Show `enemyMaxHp` until X4b |
| `marked` is one event a Work, n the level now | One event a mark | One Work wakes one arrival; the forecast needs the level it reaches | Emit once a mark |
| A case with no `mech.noise` is a check fault, and `init` refuses it | Such a case sends nothing | Every fight has a place and a kind (6.2) | Let `caseNoise` default |
| Added a sixth break, a crowd, caught by promise 9 | Only 16.3's list | "One Work wakes one arrival" is a promise with no break | Delete the test |

## Open, worst first

1. The arrival's weight in health waits on X4b (`WAITS.arrivalHp`). Until then it comes in at its content's health,
   while the rim and `value` read the rule's (26 at level 2 for a 20-health kind).
2. `value` is written but not read until X4b wires it, so the searching player never weighs the noise.
3. 2.10's "each cell opened in the layer adds to the act's count" has no reader: the run layer is not built.
4. 6.2's check "a kind with no picture of its own" is not built (the art is the G stages').
5. `neverCame` is emitted on a winning turn end only. A fight won in the foes' turn (a foe dying to Bleeding) would not
   emit it. No delve card gives a foe Bleeding now.
6. The two contract changes above.

## Late notes

As `late-notes.md` stood at my last read: 24 rows.

| Row | | How, or why not |
|---|---|---|
| LN1 | taken | The act's count starts again at each of the three acts. |
| LN2 | not mine | The turn's shape is the course's. |
| LN3 | not mine | It binds the defining mechanic; the noise has no list to fill. |
| LN4 | taken | Digging is heard; the bill is a thing of the place. |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's research. |
| LN7 | taken | The fixture's names (Stirrer, Bite) checked against "Belongs to one game". |
| LN8 | not mine | The story's run layer. |
| LN9 | not mine | T6's look. |
| LN10 | taken | Its noise: a dig's noise brings arrivals around a turn later, with a tell. |
| LN11 | not mine | T1's second round. |
| LN12 | taken | No key or identifier carries the title. |
| LN13 | not mine | A story draft's shape. |
| LN14 | not mine | The story's round-2 rulings (T2). |
| LN15 | not mine | A style draft's shape. |
| LN16 | not mine | T6's rulings. |
| LN17 | taken | Nothing worked round by hand: the weight in health and the value's reader wait on X4b by name. |
| LN18 | not mine | T6. |
| LN19 | taken | Noise billed later, on the real module. |
| LN20 | taken | (3): rings are carried to the act's count, shown by promise 15 and its break. |
| LN21 | taken | Each choice above says how to overrule it. |
| LN22 | not mine | Painting ahead. |
| LN23 | taken | (3): the ring is in units (`ring`), so fork `spike-bill`'s 1.5 arm works; a test shows two rings at 15 make a mark. |
| LN24 | taken | Built on the contract as it stands; X4b's members in `x4b`; waiting examples are `it.todo`s named by `WAITS`. |

## Done

- Built the noise to 2.10, 6.2 and 6.3 and the architect's unit 3, with its fixture and 30 tests.
- Showed each of the noise's breaks caught, and one more.
- Read unit 4's pack against `noise.check`: clean.
