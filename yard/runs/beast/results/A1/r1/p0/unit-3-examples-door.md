# A1 r1 p0: unit-3-examples-door

Stage A1 (rules and engine) of `beast`, round 1, unit "examples-door" of the architect's plan
(`run/results/A1/r1/p0/architect.md`). Lane: the gameplay lane of `beast`, branch `yard/beast/A1`. My one path:
`yard/games/beast/examples/door.ts`. All of it is uncommitted.

## What was done

`yard/games/beast/examples/door.ts` holds the 20 examples its header owes. Each one plays a fight of the pack
through the real `step`, at the pack's numbers. Each reads the cage as the screen shows it (`observed`), along with
its events, the board, health and the legal actions.

| Example | Rules | Promise | What it plays |
|---|---|---|---|
| past-nerve | cage.nerve, cage.door | 1 | The moth has no nerve left and is still on the board. It leaves only as the door shuts. |
| push-by-class | cage.push | 4 | The eyes (Keter) pushes 11 and the moth (Safe) 4. At its nerve exactly, the moth goes into the cage and pushes 4. |
| panic-duck | cage.panic | 4 | Panic 4, then 6, pushes 8, then 10. Duck takes all 6 off and the door shuts. |
| loud-everything | cage.loud | 2 | Loud lands on the target, on the loose moths and on the moth in the cage. Put Up Bars moves nothing. Energy is 0. |
| run-in | cage.run-in | 3 | The events are panic 3, panic 1 (the Loud), then the run-in. No card can aim at the caged moth. Another moth can be aimed at. |
| door-shuts | cage.door | 5 | Two moths go into one cell. The cell takes all 16 bars against a push of 14. Next turn the cage is empty with 0 bars. |
| empty-keeps | cage.door | 5 | 12 bars stand through the end of a turn with an empty cage. There are no cage events. |
| hold-door | cage.short | 6 | 2 bars short: the door is held for 4 health with 8 Block up. The door shuts and the fight is won. |
| hold-not-offered | cage.short | 6 | 4 health and a price of 4: hold is not legal, and its refusal is said. Press bursts. |
| burst | cage.short, cage.cornered | 7 | Every bar goes. The moth is out at 4 of 8, with no panic, out once. A quiet card leaves it out. A Surprise! sends it back in. |
| cornered-twice | cage.cornered | 8 | Played twice. Batter 4 lands as 6 after one burst. Dive 6 shows 9, then lands as 12 after the second. Batter shows 8 after two. |
| tenant-burst | cage.panic, cage.short | 7 | The owner's fight (LN152, LN155, LN156), Hard. 8 bars, panic 6, burst to half its nerve. The next turn's 6 bars cover a push of 6, and the fight is won. |
| their-turn | cage.their-turn | 9 | A caged moth gets out with the burst. All three act: 14, as Incoming said. |
| prize-move | cage.their-turn | 9 | A prized moth shows the Prize mark and makes no move. The other two hit for 8. The prize card is used up. |
| forecast-shut | cage.door | 10 | The forecast says shut, 1 head, takes 12. The caged moth's intent says it does nothing now. The events say shut 1, taken 12. |
| forecast-hold | cage.short | 10 | The forecast offers a hold for 4. Held: held 4, shut 1, taken 6. Health is 70 less 4. |
| forecast-burst | cage.short | 10 | The forecast says burst, Incoming 14, 6 after Block. Pressed: burst 1, broken 6, and health falls 6. |
| last-bursts | cage.win | 11 | The room's last thing has no nerve left. Its cage bursts, and the fight goes on to turn 2. |
| last-shut | cage.win | 11 | Two Guards: the first door leaves the fight going. The second door wins it. |
| cells-pay | cage.win | 22 | A cell of 2 and a cell of 1 pay 5: 4 + 1. That is neither 3 nor 9. The run carries both cells. |

**Verification.**
- `test/examples.test.ts` (the rules unit's) runs all 20 green. At my last run, all 51 of its tests passed.
- A mutation pass in my scratch folder changed each checked value by one: 245 changes. Every change failed its
  example, so no check is dead.
- `tsc` is clean on `games/beast`, `games/beast/client` and `games/beast/client/test`.
- The text game plays an example: `pnpm play --game beast --example prize-move`.

## Findings for the rules unit

Each one is shown by an example. None is a module defect I mended, since `mechanics/` is not my path.

1. **The words of `cage.push` say more than the engine does.** "Its class sets it" is not true. Each thing's push is
   its own data (`ThingData.push`). Drain Hands (Euclid) pushes 4, the same as the Hall Moth (Safe).
   "Safe things push least and Keter things most" holds only with ties. The example is push-by-class.
   Suggested words: "Each thing has its own push: Safe things push least, Keter things most."
2. **The forecast does not say what a hold takes.** A held door takes every bar (forecast-hold: `taken:6`). The
   forecast's `takes` is 0 for a hold, and the end-of-turn line says only "hold the door (take 4)". For a burst,
   it says "every bar goes". Promise 10 holds for what the line says, but the line leaves out the bars a hold takes.
   This is a sibling-edge note for the measure.

One for the core unit: core's `status` check types `status` as the classic four statuses (`StatusId`). An example
cannot name a game's own status, such as `cornered`. So Cornered is read by the intent's number and `things.<n>.out`.

## The three measures, for what these examples touch

- **Sibling edges.** The examples show these, and every one agrees with its rule:
  - Bars equal to the push shut the door (tenant-burst: 6 against 6).
  - Fright equal to the nerve runs a thing in with no panic (push-by-class: 8 of 8).
  - A hold that costs all the health left is not offered (hold-not-offered: 4 of 4).
  - An empty cage at the turn's end shuts nothing and keeps its bars (empty-keeps).
- **Second use (`stack.second-use`), cage.cornered from cornered-twice.**
  - One burst adds half the hit: Batter 4 to 6, Dive 6 to 9.
  - The second burst adds the same again: Dive 6 to 12, Batter 4 to 8.
  - So the second use is worth exactly the first. This stack is a cost to the player.
- **Fizzle share.** These examples do not count it. The census is the rules unit's.

## Decisions

- **tenant-burst gets its 8 bars from two Lean on It** (4 bars and 4 Block each). The owner put up 8, and the
  starter's Put Up Bars puts up 6.
  - Overrule: give it a starter deck and 6 bars, which then needs panic 3 or more to burst.
- **tenant-burst frightens the moth 6 past its nerve, not 3 as in the owner's run.** At today's push of 4, a moth 3
  past pushes 7, and 8 bars hold it. The example keeps the owner's 8 bars and the burst.
- **Cornered is read through the intent text and `out`**, not core's `status` check (see above).
- **Titles say "you" and "your"**, as the rule sentences do.

## Open

None of my own.

## Not done

- The fizzle census, the final promise table, and the wording of `cage.push` and of the hold's forecast. These are
  the rules unit's.
