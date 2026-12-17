# A1 r1 p0: unit-5-examples-dare

Stage A1 (rules and engine) of `beast`, round 1, the unit "examples-dare" of the architect's plan. Lane: the gameplay
lane of `beast`, branch `yard/beast/A1`. My one path: `yard/games/beast/examples/dare.ts`. All of it is uncommitted.

**In one line.** The 17 dare examples the file's header owes are written. Each plays a fight of the pack through the real
`step`, and all 17 pass in `test/examples.test.ts`. I found one defect in the dare's screen line. It is for the rules
unit to mend.

## The examples

Each one runs at the pack's own numbers on Regular. Act 1's rooms hold at most three things, so the fixture's five-thing
room of `test/dare.test.ts` is not used. The rooms are *Hall Moths* (three moths), *The Mirror* (two), *The Tenant* (one)
and the boss.

| Example | Rules | Promise | What it plays |
|---|---|---|---|
| dare-met | dare.bet, dare.won | 19 | Last to Leave bets on two, and the turn's door shuts on two. It pays 10 as the turn ends. |
| dare-held | dare.door | 19 | The same cage is short and held for 16 health. The held door on two wins the dare. |
| dare-burst | dare.burst, dare.lost | 19 | The same cage bursts, which loses the dare. He is at 54 after the things' turn and 47 as the next turn starts. |
| dare-forfeit | dare.lost | | A door on one loses a dare on two. The forfeit of 7 lands at the next turn's start (62, then 55). |
| dare-empty | dare.burst | 19 | A turn ends with the cage empty. The dare stays open and the 10 bars stand. The next turn's door on two wins it. |
| dare-slam | dare.door | 19 | Slam the Door shuts on two in the middle of a turn and wins the dare. The burst at the turn's end does not lose it. |
| dare-after-slam | dare.door | 19 | A dare taken after Slam the Door shut on one stays open. The held door on one at the turn's end loses it. |
| dare-hundred | dare.door | 19 | A Hundred Days' cell of one loses the dare. The turn's door on two then clears the room, and the forfeit is owed. |
| dare-slam-empty | dare.door | 19 | Slam the Door on an empty cage shuts nothing and judges no dare. The turn's door on two wins it. |
| dare-clears-met | dare.cleared | 19 | The door that clears the room on two wins the dare. It pays 10, and nothing is owed. |
| dare-clears-owed | dare.cleared | 19 | The door that clears the room on one loses the dare. Its 7 is owed at the next fight. |
| dare-owed-lands | dare.cleared | 19 | `setup.mech` states 7 owed. It lands as turn 1 starts (70 to 63), and once the fight is won nothing is owed. |
| dare-slam-clears | dare.cleared | 19 | Slam the Door clears the room in the middle of turn 1. It wins a dare on two and loses one on three, owed at 10. |
| dare-last-fight | dare.cleared | 19 | The boss fight, the run's last. A dare is lost as the room clears and lands at once: 7 at 4 health leaves 1. |
| dare-three | dare.step (twice) | 20 | Three dares in one turn. Each new one is checked beside the others: forfeits 7, then 10, then 13. Nothing refuses the third. One door on two wins two dares and loses the bet on three, whose 10 lands. |
| dare-used-up | dare.bet | 20 | Last to Leave is used up. The next turn's stated shuffle and hand are the other four, and it cannot be played. |
| forfeit-bars | dare.cage | | A forfeit lands with Last to Leave's 10 bars standing, which A Hundred Days left. They still stand. |

Promise 19's nine fights, in `test/dare.test.ts`' order, are dare-met, dare-held, dare-burst, dare-clears-met,
dare-clears-owed with dare-owed-lands, dare-slam, dare-after-slam, dare-hundred and dare-slam-clears. LN249's slam on
an empty cage is dare-slam-empty.

The ids, rules and promises are as `bible/rules.json` already has them. I changed nothing there.

## Finding for the rules unit: where a lost dare's forfeit lands, said for one end only

The dare's view (`mechanics/dare/index.ts` `landsNow`) reads only the cage's `press` end. Take a dare already lost in
the middle of a turn, then a cage short at the turn's end whose held door would clear the room. The screen says "Dare
lost: a forfeit of 7 health lands at the start of next turn." That is true only if he lets the cage burst. If he holds,
the door clears the room, and the forfeit is owed at the next fight. In the run's last fight, it would land as the fight
closes. This is the same class as T5 r8's looker-screen S1 and S3 (`dareEnd` names both ends of a hold; `lands` does
not). The example that shows it, played on the pack:

- Setup: *The Mirror* (`pieceCaseId({ key: "mirror" })`, M1 and M2), Regular, 70 health. Deck and shuffle: Last to Leave,
  Found You!, A Hundred Days, Jump Scare, Put Up Bars.
- Script: Last to Leave; Found You! on M1; A Hundred Days, a cell of one, which loses the dare; Jump Scare on M2, after
  which the cage is short by 3.
- The view: `{ now: "lost" }`, `lands: "turn"`. The menu offers both `press` and `hold`.
- `hold`: dare `owed:7`, and the run owes `[7]`. `press`: dare `lost:7`, then `forfeit:7` at the next turn's start.

The rules unit mends it in `mechanics/` with a regression test. Once mended, the example above can show it, with an
`observed dare lands` check whose expected value names both ends. I left it out of `examples/dare.ts`, because it would
fail until the mend lands.

## What no example shows

Promise 19 says the clearing door judges a dare "before the case pays". No example check reads two modules' events in
order: `events` reads one module, and `gold` reads only the total. That order is held by `test/dare.test.ts` ("the run's
close judges a slammed door that clears the room ... and pays it before the case pays"). dare-slam-clears checks the sum,
10 from the dare and 4 from the cell.

## Data for the rules unit's three measures (the measures are theirs)

- **The step's second use** (dare-three):
  - The first dare bets on two, pays 10 and has a forfeit of 7.
  - The second, taken beside it, bets on three, pays 15 and has a forfeit of 10.
  - The third bets on two, pays 10 and has a forfeit of 13.
- **One zone's edge.** Two cards make a door in the middle of a turn, and they differ at the empty cage:
  - Slam the Door plays on an empty cage. It shuts nothing (`idle:9`, `shutEmpty`), and only its Loud 3 lands. It judges
    no dare (dare-slam-empty).
  - A Hundred Days is refused there (the cage's `canPlay`).
- **Fizzle.** The dare's one operation, `bet`, always opens a dare: `cardOp.apply` has no path that does nothing. Whether
  the dare later pays is the door's verdict, not a fizzle. I counted this by reading the code, not over runs.

## Verification

- `npx vitest run games/beast/test/examples.test.ts -t "dare|forfeit-bars"` in the lane: 17 passed. Each title is the
  example's rules and promise, read from `bible/rules.json`.
- Every check is live. A scratch tool changed each of the 83 checks' expected values in turn, one at a time. Each time,
  that example failed at that step: 83 of 83.
- `npx tsc -p games/beast/tsconfig.json --noEmit`: clean.
- `pnpm play --game beast --example dare-slam-clears` opens the example's fight in the text game.
- `test/rules-file.test.ts`: one fault, which is not mine. `cage.door` names `worked-example`, which the cards unit has
  not written yet.

## Decisions (each reversible)

- **Act 1's rooms only. The fixture's five-thing room is not used.** Two examples follow from that:
  - In dare-slam, the mark after the slam is a burst, not a door of one.
  - In dare-hundred, the door on two after the cell of one clears the room, so the lost forfeit is owed rather than
    landing next turn. Both still show that the first mark after a dare judges it.
  - To overrule: give the pack a room of four or more, or a wave, and play the fixture's doors.
- **Regular, not Hard.** Regular keeps the examples on the things' own numbers. Hard raises the nerve of the boss and of
  the hard rooms' things by a tenth (`economy.hard.eliteBossHp`), which would move dare-last-fight's numbers. To
  overrule: set `difficulty: "hard"` and restate the numbers.
- **dare-last-fight starts him at 8 health.** The forfeit of 7 then meets the floor of 1: it finds him at 4 and takes 3. A
  first draft held the door to bring his health down. To overrule: hold the door instead. Its forecast line then meets
  the finding above.
- **The `lands` defect is reported, not mended.** `mechanics/` is the rules unit's path.

## Done and open

- **Done.** `yard/games/beast/examples/dare.ts`: the 17 owed examples, all passing.
- **Open.** The `lands` line above, for the rules unit this round.
- No card, relic, foe or place is added, renamed or dropped, so the art handoff is not written again.
- This unit closes none of the four asks the stage must close. They are the story unit's.
