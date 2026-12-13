# T4 r2 p0 unit-2-rules: the cage as pure functions

Lane `yard-trunk-lanes/harness`, branch `yard/beast/T4`. Nothing committed: the integrator commits.

## What I wrote

| Path | What it is |
|---|---|
| `yard/games/beast/mechanics/cage/rules.ts` | Every stub body, signatures kept. Every `CageCardEv`; the noise (Indoor Voice, The Bullhorn, Make Some Noise!, Louder!, Spooked, Earplugs, the big noise, Party Popper) and the run-in with Everybody Back In's echo; the door (one mark, the bars a cell takes, the cell, one `port.cage`, Ring Light, The Crowd Goes Wild, The Stick of Chalk), the held door and the burst; fork left's three arms; the turn's start with the Counting Man's count. |
| `yard/games/beast/test/helpers/fake-room.ts` | Replaces round 1's. A `CagePort` over an in-memory room: things, the hero's health, Block and pile, every event, each batch caged and the cage's state at that call. `playKind` plays a `KINDS` face as the chassis plays its operations. |
| `yard/games/beast/test/rules.test.ts` | 45 tests, 0.25 s. |

## Promises and breaks

Each example is a function of what it tests. Each break runs the same example on a planted copy (the real function with
one defect wrapped round it) and expects the example's own assertion to fail.

- **Promises, on the fake room:** 3, 4, 5, 6, 7, 8 (the stacks, sized again from each new intent), 17, 24 (section 9's
  fixture as the owner met it: held at 8 bars; at 4 bars "hold (take 6)" or a burst to 4 of 8; caged the next turn by
  Put Up Bars and one Surprise!), 16's Hype half (ten turns of doors, holds and bursts), 2's noise half, 9's rules half
  (the count counts a move a prize takes; a thing just called counts nothing), 15's and 18's rules halves.
- **Breaks caught:** noise that does not reach the cage (promises 2 and 4); a cell that leaves the bars standing
  (promise 5); a held door Block pays for, and one offered at a price that ends the run (promise 6); a burst that leaves
  things at their nerve (promises 7 and 24); Rattle the Bars that keeps the bars (promise 17); a boss whose count waits
  while he holds a prize (promise 9).
- **LN248:** every door appends its mark, writes its cell and takes its things off the cage's lists before
  `port.cage`, so a door that clears the room is whole when core closes the fight. Two doors in one turn mark in order.
- **LN249, built and named:** A Hundred Days' cell leaves the bars standing; Slam the Door on an empty cage or short
  bars shuts nothing, marks nothing, and only its noise lands; the cage writes the Counting Man's count at each turn's
  start; Last One In is the module's pick.
- **Mutation sweep** (my scratch folder, `mutations.log`): 20 changes to the rules, each caught. The 19th was missed
  until I added the chalk-on-one check.

## The contract change this unit needs

`types.ts` lacks two members the rules use. I wrote to the contract with them. Without them, `tsc` fails at exactly
those uses (rules.ts lines 259, 513 and 548, and their uses in the fake room and the test). With them, my three files
typecheck clean (checked on a scratch copy of the game). The integrator adds them, and the real port (`port.ts`, unit 3)
fills them:

```ts
// in ThingView, after `times`:
  /** Starstruck on it now (core `dealsLess` under `STARSTRUCK`): Never Seen Anything Like It counts it. */
  readonly star: boolean;
// in CagePort, before `corner`:
  /** Add n to a thing's count (core `hitBonus` under `COUNTED`): every hit after it lands n harder. The Counting Man's count (LN249) and fork left's bite. */
  readonly count: (uid: number, n: number) => void;
```

Why: LN249 makes the cage the count's writer, and the port had no verb for it. Never Seen Anything Like It counts
Starstruck, and no field said whether a thing is Starstruck. Fork left's bite is a flat hit bonus that grows each turn,
which is the count's own status, so it uses the same verb.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| A Spooked thing hears every Loud number twice in the cage too | `sim.py`: twice on a loose thing only | 8.5 and the card: "every Loud number lands on it twice" | `&& !inCage(s, th.uid)` in `noise` |
| Louder!'s own Loud counts twice | `sim.py` leaves its own out | "The rest of this turn, every Loud number counts twice", and a card's Loud lands after its act (2.3) | a state field set by `louder` and read from the next card |
| Check the Locks draws for every 8 bars, with no top | `sim.py` stops at 3 | the card's words name no top; B5.24-routes: a count, never a cap | `Math.min` in `drawByBars` |
| Confetti Cannon: the card reads all his Hype and spends half, rounded down | it spends half and reads half | 8.4 puts it among the Show's gifts; a trophy that halved a cash-in would cost him | `spendHype` returns `spent` |
| Party Popper's draw is not "a card has drawn him" for Previously On | count it | the trophy draws, not a card | `s.drawn +=` in `noise` |
| The Old Padlock is spent by the first door that takes bars; A Hundred Days does not spend it | any first door | A Hundred Days' cell takes no bars (LN249), so the trophy has nothing to save there | the `spent.padlock` line in `door` |
| Ring Light and The Crowd Goes Wild pay at a held door and at A Hundred Days' door | only at a door the bars shut | section 6: "every door is a door" | a guard on `how` in `door` |
| Last One In frightens its pick to its nerve through the port and runs it in at once | put it in the cage with no Fright | `sim.py` `lastin` frightens to the nerve; LN36: every Fright is the cage's event, credited to its card | the `runNow` case |
| `hold` where it is not a payload bursts | throw | the module's `problem` refuses it first; the rules never take the run for it | `endOfTurn` |
| Fright The Stick of Chalk lands at the turn's end runs no one in until the next card | run in at once | "Nothing runs in at the turn's end" (promise 9) | `door` |
| Rounding follows `sim.py`: Peer Pressure half up; Rattle, Behind, the echo and a burst down | one rounding for all | the architect's rule for this unit: where the words leave a case open, follow `sim.py` | `pct` and the `scareByPush` case |

## What I kept from round 1, and why

The fake room's shape: things, a log of port calls, `thing`, `fright` and `said`. It carried round 1's press tests and
fits the cage's port the same way. Round 1's press rules are gone with the pen.

## Done

- Read worker.md, the brief, the architect's report, the late notes (109 rows), the synthesis (sections 1 to 13, 16.5,
  17, 20) and `sim.py`'s rules.
- Built the three paths. The 45 tests pass. My files typecheck against the amended contract.

## Open, worst first

1. The two contract members above. Until the integrator adds them to `types.ts` and `port.ts`, the game does not
   typecheck at these lines.
2. Round 1's `test/words.test.ts` imports `penWith` from the old fake room. Unit 5 replaces that file.
