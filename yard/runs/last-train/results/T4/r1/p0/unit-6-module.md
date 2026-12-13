# T4 r1 p0 unit-6-module: the defining module over the fight and the run

The lane is `yard-trunk-lanes/last-train/gameplay`. Every path below is from its root. Nothing is committed.

## What I built

| Path | What it does |
|---|---|
| `yard/games/last-train/mechanics/train/index.ts` | The `train` module. `rules` and `endTurn` are plain members. `init` puts each Berth's card on top of the draw pile. `afterDraw` couples the Berths free, runs the `thirdDraw` listeners, runs the train, then settles. `turnStart` fills `named`. `cardOp` plays the card and counts it. `endTurn` hands each member to `trainPayloads` over the fight's game. `standing`, `observe`, the hub and the run members are in place. It adds a `draw` member for Long Siding. |
| `yard/games/last-train/mechanics/train/port.ts` | `portOf`: every member of `TrainPort` goes through a core verb. `foes().names` reads a foe's shown intent against the cars, with a guard that keeps `intentHidden` from recursing. It adds `foeHit` (see Decisions). |
| `yard/games/last-train/mechanics/train/data.ts` | Reads `cardData`, `foeData`, `caseData` and `dataOf` at the boundary, with caches. `trainCheck` finds every fault its header lists, plus two cards that share one kind. |
| `yard/games/last-train/mechanics/train/runstate.ts` | Run init and close. Close brings the back car home when the Hangman falls, and handles the F6 arms. Also `fightFlatcars`, `trainCarried`, `pickUp`, `takeBackCar`, `offerPrice` and `berthHub`. |
| `yard/games/last-train/test/helpers/train-fixture.ts` | A small game of its own: the scaffold's chassis with the train and the ash, the 30 kinds and the Cinder, the 15 fittings, and two foes of its own (a gang Ahead, a heeler Alongside). The scaffold's case ids are kept, so its act and leads still deal them. |
| `yard/games/last-train/test/module.test.ts` | Promises 4, 5, 17 and 21 through the engine, the breaks, and the port's members. 14 tests. |
| `yard/games/last-train/test/runstate.test.ts` | Promises 22, 23 and 24, the Berth hub, and the F6 arms. 13 tests. |
| `yard/games/last-train/test/data.test.ts` | The parsers, plus each fault of `trainCheck` caught on a planted definition. 18 tests. |

## Promises and breaks

- **Promise 4:** section 9's deck of 13, with three cards coupled. For five turns the cards in the draw, hand and discard number 10 and never include a coupled card. `standing` lists the coupled cards. After the win the deck holds 13, and the next fight draws from all 13. **Break:** a coupled card shuffled back into the draw. Promise 4 catches it.
- **Promise 5:** a Mail Car coupled at the first whistle. On turn 2 the hand holds 6 at the first play, and `drawnPast` is 1.
- **Promise 17:** a fight builds Heat, Drag, a car and a Cinder, then is won. The next fight starts with 0 Heat, 0 Drag and no car, the deck holds no Cinder, and the run's train is `{flatcars, backCar, berths}`. **Break:** Heat carried into the next fight. Promise 17 catches it.
- **Promise 21:** the Berth on flatcar 2 holds a Coal Shovel. The shovel is the first card drawn on turn 1 and couples on flatcar 2 after the draw. Turn 1's run fires it (Heat 2). Energy is untouched, and the hand holds the other 4. **Break:** an `init` that moves the card out of the draw pile. Core's `initEncMech` throws on it.
- **Promises 22 to 24:** a Pick-up adds a flatcar up to the cap, and pays `pickUpAtCap` scrip at the cap. The back car stays taken through a plain fight and comes home when the boss case falls. Under `backCar: "none"` nothing is taken. The Offer pays `cardPrice` by rarity.
- **`trainCheck` faults:** 13 plants, each caught with its own code.

## Verification

- `tsc -p games/last-train` reports no error in my files.
- My three files pass: 45 tests. The game's whole test folder, as the lane stood at 10:18, passed: 20 files, 325 tests.
- `pnpm yard check --stage T4 --game last-train` in the lane, at my last run: every gate passes, and so does the band `content.card-words`. My first run failed `content.board-ways`, because the foes' rules read two members the contract lacks. I now supply both members.
- `belongs.py check` over my files exits 0.

## Decisions

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| `train` is exported as core's `Mechanic`: the typed object, cast once | Keep `Mechanic<TrainState, TrainRun>` | tsc TS2375: a module typed by its own state does not fit `Rules.mechanics`. `ash` has the same problem; the pack casts around it | Change the export's type in `index.ts`, and cast in `content/index.ts` |
| `ctxOf` gives `foe` (a foe kind's train data) and `portOf` gives `foeHit` (a foe's hit on Daisy through `dealHit`), typed by `foes.ts` `FoeReads` and `FoeHit` | Wait for the integrator to add them to `types.ts` | Without them the Town's word threw on the pack's board (`content.board-ways`). A regression test is in `module.test.ts` | Remove them once `TrainCtx` and `TrainPort` name them, or keep them as the bodies |
| A `draw` member takes `LONG_SIDING_DRAW` (1) off the turn's draw while Long Siding is bolted on | Leave Long Siding's cost unbuilt, or give its relic a static | Section 8.3 says "draw 1 fewer card a turn", and the pack's fittings have empty passives | Delete `draw`, or move the number into `train/tuning.ts` |
| The members core calls with no fight (`name` without one, `cards`, `read`) get a game that throws on any read | Ask for `trainPayloads` to drop `game` | `mechanic.contract` calls `name` with no fight. The payload unit does not read `_game` | Drop the parameter from `trainPayloads` |
| The F6 arms `run` and `flatcar` take hooked cards out of `run.deck` inside `run.close` (`delete` plus `cardRemoved`), and `flatcar` also loses a flatcar per card, never below 1 | Wait on ask `T3-lose-for-run` | Core has no removal verb. `finishEncounter`, the Fence and the act's end each remove a card inline, and `close` runs on the fight's sim. This answers the architect's open item 2: T4 does not need the ask | Move the removal into a core verb when the harness adds one |
| A Berth whose flatcar the fight lacks (the back car taken) stays in the shuffle | Couple it on the last flatcar | The rule names its flatcar | `index.ts` `berthsIn` |
| The Berth hub fills the first empty Berth first, lists one card per name and tier, sorts by rarity then name, and prices at "free". A card that has left the deck frees its Berth | One offer per uid, or every Berth at once | Shorter menu. A Berth is a fitting already paid for | `runstate.ts` `berthChoices`, `berthHub` |
| `trainRunInit` lists the Berths the run already holds, with no card | "No Berth" | A run that starts with relics (tests, an opening choice of relics) would otherwise never be offered a card | `runstate.ts` `trainRunInit` |
| The Offer prices a starter as a common, and junk as 0 | Leave both unpriced | The shop sells no starter, so common is its cheapest price | `runstate.ts` `offerPrice` |
| `trainCarried` says the flatcars a fight starts with, before fittings: "train: 4 flatcars, the back car taken" | The run's own count | It is what the player fights with. `carried` is given no relics | `runstate.ts` `trainCarried` |
| A Cinder's refusal reads "A Cinder can't be played. Lay it on a flatcar, or it burns at the end of the turn." `cardOp.text` reads "does what its words say" | Other words | Each card's words come from `cardText` | `index.ts` |

## For the integrator (contract changes)

1. `types.ts`: add `TrainCtx.foe: (key) => FoeData | null` and `TrainPort.foeHit(foe, n, flags) => number`. My bodies already provide both.
2. `ash/index.ts` has the same type mismatch as `train`: export it as `Mechanic`.
3. `train/tuning.ts`: add Long Siding's draw (1) as a key, if it should be tunable.
4. `payload.ts` `trainPayloads`: the `game` parameter can go.

## Late notes

Read at the start, at each append to my notes, and before finishing: LN209 to LN225 and LN275 to LN290, 30 rows. None was added while I worked. How I took each row is in the result's `late_notes`.

## Done

- The module's four files, the fixture and three test files: 45 tests, all passing. The gate passes in the lane as it stands.

## Open

- Nothing of my own. The contract changes above are the integrator's.
- Promises 22 to 24 are pure rules until A1 wires the run's stops: asks `T2-herd-count` and `T2-scene-stop`.
