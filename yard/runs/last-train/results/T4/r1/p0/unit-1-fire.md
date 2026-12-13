# T4 r1 p0 unit-1-fire: the run, the acts and the whistle

Lane `yard-trunk-lanes/last-train/gameplay` (from `67cd867a0`, uncommitted: the integrator commits). Every path is under
`yard/games/last-train/`.

## What I built

| Path | What it does |
|---|---|
| `mechanics/train/acts.ts` | The one interpreter of both faces: every `Act` kind, the hits (a Played face's on its target, a car's where the train aims, read at each hit, carried on under `overflow: "carry"`), the tallies, the listeners (`hear`: `carHit`, `thirdDraw`, `thirdPast`, `carHeat`), `playCard`. |
| `mechanics/train/run.ts` | `runTrain` (locomotive fittings, each car in its turn from flatcar 1, Drag cleared after a highball, `lastRun` kept), `sitsOut`, `fireCar` with the chain cap, `leave` with `on lost`, `carAt`, `freshRun`, `freshTurn`, and the helpers the acts share. |
| `mechanics/train/whistle.ts` | `whistle` steps 1 to 5, `couple`, `highball`. |
| `test/acts.test.ts`, `test/run.test.ts`, `test/whistle.test.ts` | 59 tests on the fake port, 1.1 s together. |

Every export the architect stubbed keeps its name and the arguments siblings pass. Two exports of my own grew: `ActAt`'s
Coupled form carries the chain's root and whether it is a hearing, and `fireCar` takes an optional root and chain.
`doActs` returns the health its hits took. No contract file needs a change.

Events, matching `words.ts` `TRAIN_TELLS`: `fire` (n: the health the fire took, sent once the fire is done), `run`,
`couple`, `boiler`, `highball`, `throw`, `loose`, `uncouple`, `hook`. `payload.ts` `firesOf` reads fires through the
`s.run.fired` writes `fireCar` makes.

## Promises and breaks

| Example | File | Break, on a planted copy |
|---|---|---|
| promise 3: section 9's turn 1, Heat 2 then 12 (the payload names the hammer first) | whistle | coupling fires out of flatcar order |
| promise 5: a four-car train fires 1 to 4; the Mail Car's and the crew's cards land in the hand | run | |
| promise 6: a boarder planted; Drag 1 and Drag 2 | run | a boarded car that fires |
| promise 7: two Coupling Rods side by side end; two Double Shifts each fire the car before them once; a Double Shift behind a Double Shift adds nothing (built arm), adds under `chain: "loop"` | run | an activated fire that activates |
| promise 8: Heat 2, 4, 6 over three turns; a Steam Hammer with 1 Heat spends none | run | Heat reset at a turn's start |
| promise 9: a highball through Drag 2 runs every car, costs 2, leaves Drag 0; section 9's turn 3 | whistle | a highball that leaves Drag |
| promise 13: the switch knocked loose, hooked, uncoupled (by `leave`, a played and a coupled Cut Loose), each firing every other car | run | a hooked switch that fires nothing |
| promise 14: each of the owner's eight does what `OWNER_WORDS` says, coupled | acts | |

Each break expects its example to fail on an expectation (`/^expected /`), not on a crash.

`pnpm yard check --stage T4 --game last-train` in the lane, with the siblings' work as it stood at 10:20: all ten checks
pass (`content.board-ways`, `content.card-words`, `content.map-made`, `engine.promise-examples`, `mechanic.contract`,
`mechanic.scales`, `mechanic.scales-said` and the three advisories). `tsc -p games/last-train` is clean on my files.
Across `games/last-train/test/` only `value.test.ts` failed (6 tests), all of them in the value unit's own simulation,
which was still being written.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The chain cap is keyed by root, card and car: in a chain (what one car's own fire, one played card or one loss sets off) a card sets a given car firing at most once. Under `none` this is 3.3 as written. Under `loop` a Double Shift behind a Double Shift fires the car ahead again, and every chain still ends (Open Her Up and a Double Shift fire each other a bounded number of times). | A cap keyed by card and car for the whole run, in both arms. Then `loop` equals `none` for Double Shifts and the fork measures nothing. | Referee finding 6 ("act-again cards add; they do not multiply"); the architect's promise 7 brief; `run.test` "under chain: loop". | `run.ts` `fireCar`, the `key` line. |
| Drag holds the turn's run and everything fired inside it. A highball, a coupling's first fire and what it fires, a played card's fires, and a loss outside a run ignore Drag. A boarder holds a car everywhere. | Drag stops every fire except a highball's and the coupling card's own. | 3.7: "sit out each run"; the whistle header: "Drag holds the turn's run"; otherwise a played Double Shift's "Fire your rearmost car" does nothing under Drag. One side effect: a Dining Car under Drag still hears the opening draw's third card, because the module's `hear` runs before the run. | `acts.ts` `playCard` and `run.ts` `leave`: give them `newChain(ctx, "run")`. |
| The whistle settles the foes after the coupling fires and after the highball, as well as first. | Settle at step 1 only. | Without the later settles, a Company Town felled by the highball leaves its models to act in the foes' turn (`whistle.test`). | `whistle.ts`: drop the two later `settleFoes` calls. |
| Each car has one turn in the run, by identity. A car a swap moves behind the run after its turn does not fire again in order. | Walk the flatcars live, so a moved car can fire twice in order. | 3.3: "Each car fires its Coupled face once". | `run.ts` `hadTurn`. |
| A highball's count is the cars that fired, each counted once. | The fires (the T3 simulation counted every fire, Brass Bell's and the activations included). | Promise 10: "one for each car that ran in it"; section 9: "three cars ran: three Cinders". | `run.ts` `runTrain`'s return. |
| A swap with only one of its two cars swaps nothing and fires that one. | Fire nothing. | The owner's "Activate both": the car is there to activate. | `acts.ts` `swap`. |
| Only the `heat` act makes a car's Heat (Bellows, Stoker's Pride, Big Stack). `doubleHeat` makes none. Heat a car makes while hearing is credited to that car and sets off no more hearing. | Count doubling as Heat made. | The architect's header; the T3 simulation; the no-cascade rule stops two Stoker's Prides feeding each other forever. | `acts.ts` `makeHeat`, `doubleHeat`. |
| Every train hit is an attack. | Only an attack card's hits. | Every card in the pack that hits is an attack card. | `acts.ts` `strike`. |
| A Coupled face's `highball` does nothing. | Run the train from inside a run. | A run inside a run could loop for ever; no card has one. | `acts.ts` `highball`. |

## For the integrator and T5

- A Cut Loose that a Dead Man's Switch's fire wakes uncouples the next car behind it (`carAt` reads "the next car, not
  the next flatcar"). So the Works' break wants the switch at the back. With a car behind the switch, that car goes to
  the hand without firing. No card says this; T5's Works deck should place the switch last.
- Join order and calls are as the architect wrote. The foes, payload, module and value units call `leave`, `whistle`,
  `couple`, `hear`, `runTrain`, `playCard` and `freshTurn` with the signatures I kept.

## Late notes

As `late-notes.md` stood at my last read (33 rows):

| Row | | How, or why not |
|---|---|---|
| LN209 | not mine | The session's: who builds the game. |
| LN210 | not mine | The story's hero and plot (T1, T2). |
| LN211 | not mine | Names and lines; my unit writes no player-visible words. |
| LN212 | taken | Both arms of every fork that touches my code are built and tested: `chain`, `overflow`, `firesAtCoupling`, `carHit` (Holds ride a swap and leave with their car), the dining-car `thirdPast` arm. |
| LN213 | taken | Heat stays between turns (promise 8); the highball clears Drag (promise 9). |
| LN214 | taken | A laid card couples at the whistle and pays its lay (promise 3); a coupled card stands for the fight. |
| LN215 | taken | The run from flatcar 1 to the last (promise 5). |
| LN216 | taken | Coal Shovel, Steam Hammer and Salvage Crew do his words coupled (promise 14); section 9's turns 1 and 3. |
| LN217 | taken | Double Shift, Dead Man's Switch, Runaway Boiler, Dining Car and Coupling Rod do his words coupled (promise 14; promise 13). |
| LN218 | taken | `couple` takes the card out of the hand onto the train (port `couple`). |
| LN219 | taken | Boarders and Drag stop cars (promise 6); `leave` serves the foes' knock-loose, hook and pull. |
| LN220 | taken | The whistle settles after the highball, so a felled Town takes its models; `leave` to the hook for the Hangman. |
| LN221 | not mine | T6's look. |
| LN222 | not mine | The drawn train (T6, T7). |
| LN223 | taken | The `loop` arm multiplies act-again cards and still ends, so T5 can measure the train that plays itself on both arms. |
| LN224 | taken | Played faces fire cars past Drag, and the highball is the hand's overload. |
| LN225 | not mine | The owner's verdict. |
| LN275 | not mine | T7's story fixes. |
| LN276 | not mine | T7's words. |
| LN277 | not mine | The pack unit's races; no rule of mine counts turns. |
| LN278 | not mine | A4's Act 3 names. |
| LN279 | not mine | T7's style faults. |
| LN280 | not mine | The forks unit's four numbers. |
| LN284 | taken | The whistle settles first and again after its runs (a felled Town); the module's Berths couple through `couple`, which pays nothing. |
| LN285 | taken | `chain` (both arms), `overflow` (both arms) and `carHit: "hold"` Holds are built in my files and tested. |
| LN286 | taken | `s.lastRun` (the damage each car did last run) is kept at every whole run's end, for the Devil and the `hardest` count. |
| LN287 | not mine | T5's reading. |
| LN288 | not mine | T5's players. |
| LN289 | not mine | T5's. |
| LN290 | not mine | T7's. |
| LN304 | not mine | The game's name (T2); my unit names nothing. |
| LN305 | not mine | The logo (T7). |
| LN307 | not mine | The title screen, top bar, wiki and story strings (T7); my unit holds no title or string. |

## Done

- Built `acts.ts`, `run.ts` and `whistle.ts` to their headers, with the readings above.
- 59 tests: every promise example and break the architect gave this unit, every act kind on both faces, each locomotive
  fitting, and each whistle step.
- Ran the game's test folder and the T4 gate in the lane.

## Open

Nothing of my own. `pnpm game --game last-train`, the whole-game loop, is the integrator's to run.
