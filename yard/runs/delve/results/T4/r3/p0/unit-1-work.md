# T4 r3 p0 unit-1-work: the Work's two rule changes, and promises 5 and 25

The lane is `yard-trunk-lanes/gameplay` at `b357c55c0`, with the other units' work in the tree beside mine. Nothing is
committed. Paths are under `yard/games/delve/`.

## What I changed

| Path | Change |
|---|---|
| `mechanics/course/work.ts` | `hitStanding` hits `risingTimes(standingCount(c))` sizes, read as the card fires (16.1 item 2). The `fires` counter is gone: nothing else read it. A Lampstone frees its block after its Work wherever `lampFree` is on, and the Work no longer asks `r.place` (16.1 item 3). Comments use this world's words. |
| `mechanics/course/tiers.ts` | Comments and the `RangeError` say wood, not bare. No number changed. |
| `test/work.test.ts` | Promise 25's example with every case of 16.2's row, and five breaks. Promise 5's example gains the caves and the Old Country, with one break. `planted` takes a list of edits, so a break can plant a counter. Test titles use this world's words. |
| `test/first-minute.test.ts` | Promise 25 through the engine on the pack's fight 1. The starter holds a `hitStanding` hit. The engine helpers moved to the top of the file, shared by the snap test. |
| `test/helpers/fake-port.ts` | The tier constants are `WOOD`, `STONE`, `BLUESILVER`, `LAKE_IRON`, `ROOTS`. |
| `test/helpers/first-minute.ts`, `test/row.test.ts` | Comments and one title use this world's words. No export changed. |

`row.ts` needed no change: it names no place, tier or card.

## Promise 25, case by case

On a fake fight, the meadow at stone (M 5; bluesilver M 8). Every case of 16.2's row is one assertion in `promise25`:

- Alone: M. Third behind two Picks with nothing standing: M. One thing standing, to its left or its right: M.
- A Cairn and a wall standing: 3M a tier up, 24, from each free block right of the Cairn, with the wall to its left or
  its right.
- A Lampstone laid to its left in the same Work as well: 6M, 48. Four things: 10M in the caves. Five: 15M in the Old
  Country.
- After Swing Through: two hits of 3M.
- A Cairn built to its left in the same Work counts. A wall laid to its right in the same Work does not, and counts at
  the next Work.
- A Lampstone beside the course does not count. A Fold lying flat to its right does not count.
- A wall knocked down takes the last share: 6M falls to 3M.
- Temper to its left counts as a thing and raises it no tier. The Pick to its right is still raised two tiers.

Through the engine, on fight 1 with a six-card deck that is the whole first hand: a Cairn and a wall to its left give
24, with a Lampstone as well 48, and after Swing Through 24 twice. The same cards with Drive Home first give 5. With
only the Cairn to its left, and the wall to its right, they give 8.

## The breaks, each a planted copy of `work.ts`

Each break's test names the case of the example that fails on it:

| Break (16.3) | Caught by |
|---|---|
| Drive Home counting the fires before it (the old code, planted in three edits) | promise 25, "behind two Picks" |
| Counting a Lampstone beside the course | promise 25, "a Lampstone beside the course" |
| Counting a Fold lying flat | promise 25, "a Fold lying flat to its right" |
| Paying the same for every thing (round 3's 1 + 2n) | promise 25, "one thing to its right" |
| Raised by Temper | promise 25, "Drive Home's tier beside Temper" |
| A Lampstone that keeps its block below the meadow (the old place check) | promise 5, in the caves |

The unchanged-copy test now runs promise 25 too.

## The first minute

Fight 1, bare starter, 20 dev seeds, reference player, through the fork's own runner. These were read as the tree
stood at 11:26 local, with the value unit's `STAND_CAP` and `DRIVE_TERM` and the pack's round 4 meadow sizes already
in it:

| | Order beats a random order | A budget turn could replace it | Won | Won on turn 1 |
|---|---|---|---|---|
| Regular | 68.2% | 0.0% | 20 of 20 | 0 |
| Hard | 66.2% | 0.0% | 20 of 20 | 0 |

Both are inside the fork's lines. The whole population's soak is the integrator's (`first-minute.soak.test.ts`).

## Checks

- `vitest --project game --maxWorkers=2` on `work.test.ts`, `row.test.ts` and `first-minute.test.ts`: 69 of 69 pass.
  Before my edits, `work.test` and `row.test` passed 48 of 48.
- `tsc -p games/delve`: clean.
- `pnpm yard check --stage T4 --game delve` in the lane: `mechanic.contract` and `mechanic.scales` pass, and both
  advisories pass. This was read on the tree with the other units still working.

## A note for the docs unit and the integrator

A Fold lying flat **to Drive Home's left** stands again when it fires, before Drive Home fires (promise 18), so it
counts. Only a Fold lying flat to its right is not counted. 16.2's words, "neither does a Fold lying flat", hold that
way, and the example puts the Fold to the right. `standing.ts` is correct as written.

## Kept, and why

- `row.ts`, its tests and the row's grammar are unchanged: round 3 and round 4 changed no rule of the row.
- The Work's other rules are unchanged, and so are their examples and breaks: LN64 reopens nothing else.
- `FIRST_MINUTE` in `helpers/first-minute.ts` keeps the fork's two lines as `forks.json`'s direction words them. They
  are not a `targets.ts` target.
- The engine examples use Regular, so Hard's Rubble does not change the hand.

## Late notes

As `run/late-notes.md` stood at my last read: LN1 to LN66. None was added while I worked.

| Row | | How, or why not |
|---|---|---|
| LN1 | taken | The meadow, the caves and the Old Country are kept as the Work's three places in every example. |
| LN2 | taken | The Work stays one row worked at once. Promise 25's order cases show that the row's order decides the turn. |
| LN3 | taken | Drive Home counts things standing of any kind. No block asks for a kind. |
| LN4 | taken | Building is what Drive Home counts. |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's research. |
| LN7 | taken | Every new word in my files comes from the synthesis's names table. No name of one game is used. |
| LN8 | not mine | The story's run layer. |
| LN9 | not mine | T6's look. |
| LN10 | taken | Each built thing is a block, and it is a count for Drive Home. |
| LN11 | not mine | T1's second round. |
| LN12 | taken | Keys stay (`fell`, `salt`, `hall`, `pail`). Only words and test constants changed. |
| LN13 | not mine | A story draft's shape. |
| LN14 | taken | Its (5): every place's light frees its block, and the light still shows every foe (promise 5). |
| LN15 | not mine | A style draft's shape. |
| LN16 | not mine | T6's rulings. |
| LN17 | taken | Built to the harness's contract, and checked by its gate. |
| LN18 | not mine | T6's third round. |
| LN19 | taken | The course stands. Only Drive Home's count and the Lampstone's place changed. |
| LN20 | taken | Its (1): the first minute is read again (see above). |
| LN21 | taken | I stopped for nothing. Each choice below says how to overrule it. |
| LN22 | not mine | Painting. |
| LN23 | taken | Its (1): the first minute's two lines hold. Its (2): `lampFree` false is still an arm, and it is tested. |
| LN24 | taken | The Work is still one pure function behind the port. |
| LN25 | not mine | T7's client hooks. |
| LN26 | taken | No stand-in is left in my paths. |
| LN27 | taken | The first fight's two lines are read on 20 dev seeds (see above). |
| LN28 | not mine | A1's run layer. |
| LN29 | not mine | A2's. |
| LN30 | taken | The first minute's lines are kept as a measure and still hold. |
| LN31 | not mine | T7's. |
| LN32 | taken | Its (1): there is still no turn-1 win of the first fight, and that test is kept. Its (2): the full course rule is unchanged. |
| LN33 | not mine | T7's intro. |
| LN34 | taken | No player string in my paths names a place, a tier or a card in an old word. `row.ts`'s refusals name none. |
| LN35 | not mine | T5's last round. |
| LN36 | not mine | A1's. |
| LN37 | not mine | T7's. |
| LN38 | not mine | A1's. |
| LN39 | not mine | T7's. |
| LN40 | not mine | A1's. `T7-lamp-place` is the course unit's words (`words.ts`). The Work no longer asks the place. |
| LN41 | not mine | A4's voice page. |
| LN42 | not mine | A2's. |
| LN43 | taken | The meadow's first fight is still not won on turn 1, and I did not make Act 1 harder. |
| LN44 | taken | Drive Home's count is the things the player builds. It no longer counts the cards laid before it, with breaks for both. |
| LN45 | not mine | A4's. |
| LN46 | not mine | A1's. |
| LN47 | not mine | G1's. |
| LN48 | taken | The rules stand, and words follow the new world. |
| LN49 | taken | Each open item carries `ask` and `band`. |
| LN50 | taken | Rules kept, terms renamed in my files, and the starter's scaler is round 4's. |
| LN51 | not mine | T3's and A3's. |
| LN52 | not mine | A2's (LN66). The first hand is unchanged. |
| LN53 | taken | A Lampstone frees its block in every place (promise 5, with a break). |
| LN54 | not mine | A4's. |
| LN55 | not mine | A1's. |
| LN56 | not mine | A2's. |
| LN57 | not mine | The course unit's `scales`. The gate's `mechanic.scales` passes on the tree. |
| LN58 | not mine | A3's. |
| LN59 | not mine | A2's. |
| LN60 | not mine | T6's. |
| LN61 | not mine | T6's. |
| LN62 | taken | Promise 25 is round 4's count. Every case has an example, and the round 3 rule is a break. |
| LN63 | not mine | A3's. |
| LN64 | taken | No reading of round 4 was reopened. The leaf is the value unit's. |
| LN65 | not mine | T5's. |
| LN66 | not mine | A2's. |

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The fires break plants the old counter in three edits, with `planted` taking a list | Approximating the fires with one line | One line could not say "a card fired twice counts twice". The three edits are the old code itself | Revert `planted` to one pair and drop that break |
| The Fold-lying-flat case puts the Fold to Drive Home's right | Put it to the left | A flat Fold to its left stands again before Drive Home fires (promise 18), so it counts | Move the Fold, and the case then shows that it does count |
| The knocked-down wall is taken off `c.built` by hand in `work.test` | Knock it down through the engine | The Work's test has no foes' turn. The course module's `strikeWalls` does the same removal, and course.test holds it | Add an engine case in `first-minute.test` |
| Tier constants renamed to `WOOD`, `STONE`, `LAKE_IRON` | Keep `BARE`, `SLATE`, `SALT_IRON` | Every importer is in my paths. The names follow `TIER_NAMES` | Rename them back |

## Done

- Wrote the Work's two rule changes, promise 25's example and five breaks, and promise 5's example and break.
- Moved the first minute's test to the new count, through the engine on fight 1.
- Read the first minute again, and ran tsc, my tests and the gate.

## Open

None of my own.

## Not done

- The first minute's whole population (`first-minute.soak.test.ts`) and the routes measure are the integrator's.
- My first-minute numbers were read while the value and pack units were still working. Read them again at the join.
- The open asks to gameplay (`T7-lamp-words`, `T7-spike-words`, `T7-sleep-words`, `T7-dig-words`, `T7-lamp-place`,
  `T7-forge-one-piece`, `T7-wall-mend-words`, `T7-variant-titles`, `T7-prop-on-fell`) are the course unit's words or
  A1's. None is in my paths.
