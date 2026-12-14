# T4 r1 p0 unit-3-payload: the end of the turn

The lane is `yard-trunk-lanes/last-train/gameplay` at `67cd867a0`, not committed. I wrote two paths, both under
`yard/games/last-train/`:

- `mechanics/train/payload.ts`: the payload member, built to its header. The architect's four exports keep their
  signatures. The pure layer works over `TrainCtx`: `whistleProblem`, `whistleMenu`, `whistleSeeds`, `whistleGrow`,
  `whistleName`, `whistleRead`, `forecastOn`, `firesOf`, `highballCost`. The tests call it on the fake port.
  `trainPayloads` wraps that layer over `es`.
- `test/payload.test.ts`: 26 tests, which pass in 2.4 s.

## What it does

- **Text.** `"12@1,17@3"`, `"12@1:hb"`, `":hb"`, `""`. Lays are written in flatcar order and can be read in any order.
  A card twice, a flatcar twice, flatcar 0 or other text is null.
- **Price.** A lay costs the card's cost as the hand shows it, and never less than `layFloor`. A Cinder costs 1.
  Flying Switch makes the lowest-flatcar lay free: under `free` and `flatcar` on every turn, under `idle` only when
  `turn.played` is 0. `runstate.ts` takes the `flatcar` arm's flatcar.
- **Problem.** The train refuses, in its own words and naming the card:
  - a card that is not in the hand;
  - a flatcar past the train, or one a car holds (Swing Coupling allows a coupled one);
  - a card laid twice, two cards on one flatcar, or flatcar 0;
  - an end of the turn that costs more energy than is left.
- **Menu.** The plain end. The highball end is listed when it can be paid and would run a car or clear Drag.
- **Seeds.** The menu, then each kind in the hand alone on each open flatcar, first without the highball and then
  with it.
- **Grow.** Each card not yet laid, on every open flatcar the payload leaves: before, between and after the cards
  already laid. Copies are placed in hand order, so the search values each set of positions once.
- **Name and read.** For example: "End turn: lay Coal Shovel #11 on flatcar 1 and Steam Hammer #12 on flatcar 2, and
  highball". The words are read back with loose case and spacing. A typed end is refused for a card not in the hand,
  flatcar 0, a card named twice, or two cards on one flatcar.
- **Forecast.** The fire unit's `whistle` runs on the copy core gives. Each fire is read as it happens: a fire raises
  `run.fired[flatcar]` through `ctx.s` (types.ts `RunTally`), so the port needs no new member. Fires are listed in the
  order they start, so an activation comes right after the car that activated it. `times` counts from the start of the
  whistle.

## Promises and breaks (test titles)

- **promise 1:** every card of the pack and the Cinder, at both tiers, can be laid on each free flatcar. A card with
  cost 0 takes 1. Flying Switch's three arms each free the first lay. **break:** a lay with cost 0 that costs 0 is
  caught by promise 1.
- **promise 2:** reading every member with a payload that names lays leaves section 9's fight unchanged. The whistle
  couples only the cards the payload names, and the plain end couples nothing.
- **promise 16:** the forecast of every payload the menu, the seeds and growth give equals what the whistle fires. This
  holds on section 9's four whistles and on a Double Shift train: same order, card, flatcar, tier and count. It also
  matches the train's own `fire` events. Through the engine on the pack, core's `payloadForecast` equals the step's
  `fire` events in its end-of-turn block for every seed and grown payload over 4 turns of section 9's fight. Hand-checked
  answers cover turns 1 to 4 and the Double Shift order. **break:** a forecast that leaves out the highball is caught by
  promise 16.
- **Growth:** `growthOrderFaults` finds no fault on the pack's first turns (one shuffle). **break:** a grow that lays
  only after the cards already laid is caught by `growthOrderFaults` as `search.one-order`.

## Verification

- `npx vitest run --project game games/last-train/test/payload.test.ts`: 26 passed.
- `tsc -p games/last-train`: clean (the whole project, after the siblings' joins).
- `pnpm yard check --stage T4 --game last-train` in the lane, with every unit's files as they stood: all 10 checks
  pass, including `mechanic.contract` (read, forecast, growth in every order) and `engine.promise-examples` (24 of 24).
  Verdicts are in the game's scratch, `checks/last-train/verdicts/T4.json`.
- `belongs.py check` on both files: no hits.
- With this search, the t2 player plays section 9's whole fight in about 1 s.

## For the integrator

- `trainPayloads` never reads its `game` argument, so `NO_GAME` in `index.ts` is safe. The argument could be dropped
  from the signature.
- The fire unit increments `run.fired` before a car's acts and emits `fire` after them. So the forecast lists a Double
  Shift before the car it fires, and the narration tells that car first. Both list the same fires. If a later change
  records fires anywhere other than `ctx.s.run.fired`, promise 16's example fails. An optional `TrainPort.fired`
  member, which delve's port has, would replace `firesOf`.
- An observation for the value unit: on section 9's fight the t2 player fills all three flatcars with starters on
  turn 1.

## Decisions

| Choice | Alternative | Evidence | How to overrule |
|---|---|---|---|
| The forecast reads each fire from `run.fired` as it is written, in the order fires start | The `fire` event, which comes after the acts, or a new port member | 3.3: "fires it at that moment"; this needs no contract change; promise 16's example compares it with the `fire` events | `payload.ts` `firesOf` |
| The highball end alone is listed and seeded only when it would run a car or clear Drag | Whenever it can be paid | On turn 1 the train is bare and has no Drag: the highball costs 2 and does nothing (owner: no useless choices) | `whistleMenu` |
| `times` counts from the start of the whistle | From the start of the turn | The turn's own run is over before the hand is played; `TurnTally` keeps no count for each card | `firesOf` |
| Flying Switch makes the lowest-flatcar lay free | The most expensive lay | The architect's `nth` is the lay's place in flatcar order | `switchFrees` |
| Any card in the hand can be laid: junk (the Ear Tag) for the port's 1, a Cinder for 1 | Refuse junk other than the Cinder | LN214: every card can be played or installed; 3.6 lays a Cinder as a dead car | `ownCost`, `whistleProblem` |
| With Swing Coupling, the seeds and growth include coupled flatcars | Free flatcars only | Otherwise the search never uses the fitting | `openFlatcars` |
| `read` leaves a flatcar past the train to `problem` | Refuse it in `read` | `read` is given no fight; `step` checks `problem` | `whistleRead` |
| The pack test reads one shuffle of `growthProbeStates` | Three (the gate's) | 0.35 s against 1.5 s under load; the gate's `mechanic.contract` reads three | `payload.test.ts` |

## Late notes

When I last read `late-notes.md` it held LN209 to LN225, LN275 to LN290, LN304 and LN305 (32 rows). The last two
came while I worked.

| Row | | How, or why not |
|---|---|---|
| LN209 | not mine | The session's: who builds the game. |
| LN210 | not mine | The story's hero and plot. |
| LN211 | not mine | Puns are the words and pack units' work. The payload's words ("End turn", "lay", "flatcar", "highball") are plain controls. |
| LN212 | not mine | Balance is the forks' and T5's work. The search's growth here does not change the numbers. |
| LN213 | not mine | Heat, Pick-ups and the highball's rule are the fire and module units'. |
| LN214 | taken | A card can be laid on any free flatcar for its play cost, never less than 1 (promise 1, `layCost`, `whistleProblem`). |
| LN215 | not mine | The run order is the fire unit's. |
| LN216 | not mine | The owner's three are the fire and pack units' work. |
| LN217 | not mine | The owner's five are the fire and words units' work. |
| LN218 | not mine | The draw is thinned by the module's `standing` and promise 4. |
| LN219 | not mine | The foes unit's. |
| LN220 | not mine | The bosses are the pack's. |
| LN221 | not mine | T6's look. |
| LN222 | not mine | T6's and T7's drawn train. |
| LN223 | not mine | The forks unit's measure. |
| LN224 | taken | Each turn the menu, seeds and growth offer every lay on every open flatcar and the highball as the deliberate overload. The forecast shows what each one will fire (promise 16). |
| LN225 | not mine | The owner's verdict. |
| LN275 | not mine | T7's. |
| LN276 | not mine | T7's. |
| LN277 | not mine | The pack's races. |
| LN278 | not mine | A4's. |
| LN279 | not mine | T7's. |
| LN280 | not mine | The forks unit's four numbers. |
| LN284 | not mine | The Town's fall and the Berth are the foes and module units' work. |
| LN285 | taken | The fork flying-switch's three arms are built in `layCost` and tested (promise 1). The other forks are not mine. |
| LN286 | not mine | The module and value units'. |
| LN287 | not mine | T5's. |
| LN288 | not mine | T5's. |
| LN289 | not mine | T5's. |
| LN290 | not mine | T7's. |
| LN304 | not mine | The game's name (CowTrain, CowTrans) is the story's and the words' work, placed at T2. No word of the payload names the game. |
| LN305 | not mine | The logo is T7's. |

## Done

- Built the payload member and its test. Promises 1, 2 and 16 each have examples, and the three breaks are each shown
  caught.
- The stage gate passes in the lane.

## Open

- None of my own.

## Not done

- Nothing in my paths.
