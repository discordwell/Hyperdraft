# T4 r4 p0 unit-7-line-view: worth, counts and what the screen shows

Unit `line-view` of the architect's plan (`run/results/T4/r4/p0/architect.md`). Paths, all under
`yard/games/only-skating/`: `mechanics/line/{value,counts,observe}.ts`, `test/{value,counts,observe}.test.ts`.
Nothing is committed.

## What I built

| File | What it does |
|---|---|
| `mechanics/line/observe.ts` | The view (`LineView`), the Land button (`landPrice`), the Ride on button (`ridePrice`), the counter (`counterOf`), the text game's lines, the narration (`lineTell`), `amountNow`. |
| `mechanics/line/counts.ts` | The nine counts of 11.5: how each is read and set, its sentence, claims and core mechanic. `line` states `empties: "turn-end"`; `held` states `lands: 3`. |
| `mechanics/line/value.ts` | `lineValue`, `lineWonValue`, `lineProgress`, `lineCardWorth`, `lineRelicWorth`, `nextHand`, `dueAtStart`. |

- **The Land button (promise 3)** reads `landing.ts` `landingOf` item by item, in the synthesis's form: "17 × 1.5 =
  25. Fells Fixture Sister. The Kick lets one go." and "14 × 4 = 56, a 720. Signature line, a fifth more: 67." It adds
  the foe left standing, Dead Hang's held hit, and the debts let go. The debts come from `feats.ts` `settle` on
  `state.ts` `featsInput`, read before the damage, so they match what the debt settles.
- **The Ride on button (promise 4)** is priced on a copy of the real turn. The copy ends the turn on `ride`, runs their
  turn, and runs her next turn's start, where Grip, the wipe-out and decay settle. The copy reads nothing hidden, as
  core's forecast does. Its words: "Ride on: you take 10 and wipe out: 4 more, and 2 energy next turn. Decay takes a
  spin." or "Ride on: you take 11 and spend 1 Grip. Dead Hang holds 4. 6 held. Decay takes a grind and a Hands." With
  an empty line: "End turn: they close in for 2." The words also name a polish, the Kick's lost saves, Grip their turn
  takes, and a free Death Grip wipe-out.
- **The counter (promise 22)** is `counterWords(settle(featsInput(...)))`. It draws no outlines while it says nothing.
- **`value`** is what the open line lands for next turn over a fresh line. Both take the hand she likely draws, and
  each is capped at the foes standing. Decay comes off first. Then the costs of the ride come off: the closing-in hit's
  growth past a fresh line's, what Dead Hang holds unless that landing ends the fight, and the wipe-out or the Grip her
  next turn's start will take. Block that Last Rail keeps is added. A landing's leaf and a won leaf are worth 0.
  `runWorth` touches no term, since the line carries nothing into the run.
- **`progress`** is the most health taken off the case's own foes over their health. It never falls.
- The view carries `tricksThisTurn` (ask `T7-penance-sum`).

## Promises and breaks

| Promise or break | Test |
|---|---|
| 3: 7.1, the 720 and the signature line at a plain and a spin spot, plain points after spin, 7.3's bill, the marks | `test/observe.test.ts` |
| 4: 7.1's ride, 7.2's wipe-out, 7.3's two Dead Hang rides, a held hit landing, the empty End turn, Death Grip, a polish, a refused ride | `test/observe.test.ts` |
| 22: 7.1 through the engine (the outlines let exactly one more debt go, one symbol short lets none), owing nothing | `test/observe.test.ts` |
| 40: on walks of four fights, over a foe that mends, after an arrival | `test/value.test.ts` |
| break: a Ride on price that leaves out decay, caught by promise 4's example | `test/observe.test.ts` |
| break: a `value` that writes what it reads, caught by `mechanic.contract` | `test/value.test.ts` |
| break: a `progress` that falls, caught by promise 40's example and `mechanic.contract` | `test/value.test.ts` |
| break: a `value` of 0, caught by the behaviour example | `test/value.test.ts` |

Behaviour, never win rate: with the line's value the searching player rides a 540 behind three Braces at the bowl, and
without it the player lands. Over the fixture's fights it rode on 1 of 56 turn ends. Those decks land a 720 in one turn
and do.

`test/counts.test.ts` shows each claimed move in play, read the way sim's `movesOf` reads it. It also shows each source
that raises or lowers a count, that reads equal the view, and that each set reads back.

Runs: my three files have 57 tests, all passing. With line-ride's five files that call my prices, 100 pass.
`npx tsc -p games/only-skating` is clean on my six files. `pnpm yard check --stage T4 --game only-skating` in the lane:
all ten checks pass (verdicts in the game's scratch).

## Carried and dropped

- Carried from round 1's tests: value is pure and finite on walks; the behaviour example and the ride share; progress
  never falls over a mend and an arrival; parts' worth; the three breaks; count claims read in play; the view and its
  words.
- Dropped with their rules: Hold, half turns, the bail, Ridden, Air, `KEEP`, `HOLD`, Wire Pads keeping a bailed line.

## For the integrator

1. `mechanics/line/index.ts`: wire `wonValue: lineWonValue`. Without it, a won leaf's bend counts the open line's
   worth in the win's ceiling. The line ends with the fight.
2. `mechanics/line/ride.ts` and `types.ts`: emit `decayed` with `packBar` of what decay took. Today `n` is a count, so
   a flip spent saving a spin reads the same as the spin decaying. Sim's count reading then places flip's save at the
   turn's end. The claim is at the turn's start, and the test shows it there on Four Under.
3. Ask `T7-penance-sum` can close: the view carries `tricksThisTurn`.

## Done

- The view, both buttons, the counter, the narration, the nine counts, value, progress, card and part worth.
- An example for promises 3, 4, 22 and 40, and the four breaks.

## Open

1. A lone flip's save has no event of its own (item 2 above). If it is not changed, T5's `content.counts-explained`
   may read flip's count claim at the wrong gate.
2. Grip raised at her turn's start by Foresight is a turn source that 11.5 does not claim. A run that wakes Foresight
   would show it.
3. `A_FIGHT` (the fight profile `cardWorth` and `relicWorth` read) holds the draft's numbers. A3 and T5 measure them.
4. Each observation prices the ride on a copy of the turn, and the menu's names price it again. Nothing is cached.
