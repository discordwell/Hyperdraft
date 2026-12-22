# A1 r2 p0: fixer

Stage A1 (rules and engine) of `last-train`, round 2 (a fix round), shape `build`. Lane: the gameplay lane of
`last-train`, branch `yard/last-train/A1`, head c82cd2813, with the fix seat's four files and mine uncommitted. Paths
are from the lane's root, or the run folder (`run/...`). Short form: `game/` is `yard/games/last-train/`. Scratch files
named below are in this seat's scratch folder.

**In one line.** The verifier's findings 1 to 4 are mended, each with a test that fails without its mend. The search's
copy of a fight now ends where the fight does, and plays the Company Town's builds as the engine does. The gate's fault
stays gone: the first-time player's arm reads no soft lock. Finding 5, the client test that is red on Bright's bust,
still waits on the graphics lane (ask `A1-bright-bust`).

## What I changed

1. **The copy ends where the fight does** (finding 1, `game/mechanics/train/value.ts`).
   - The copy's port now sends foes off, as `settleFoes` asks: the Town's models when it falls, and the hook car under
     fork F6's arms `run` and `flatcar`. Before, `sendOff` did nothing, so with the Town down the copy played all 12
     runs and charged the health each one cost.
   - A foe sent off by the next run counts as felled. The fight ends with it, so it sheds its `FOE_ALIVE` too.
   - Each run's tally is kept as the run left it, so a foe the hand fells after the run is not counted as the run's.
2. **A felled model stays down, and the Town builds on its own move** (finding 2, the same file).
   - A model a run fells is down for the rest of that run. The car's next hit lands where the train aims next, which
     is the Town once no model stands. That is what the engine's run does.
   - Between runs the copy plays the Town's one move, through `foes.ts` `enemyOpApply` with the word `town`. It builds
     the next model while fewer than `townModels` stand, one a turn, 6 bigger each time. Its shelling lands nothing on
     the copy, as before: the Block share prices the foes' hits.
   - `replacedOf`, a set fixed at the leaf, is now `replaced(standing, uid)`, read on the foes standing now. So a model
     the copy builds is replaced too, and nothing is replaced once the Town is down.
3. **Tests for the Block share and for two rule sentences** (findings 3 and 4). See the list below.

No card, fitting, foe or place was added, renamed or dropped, so I did not write the art handoff again. No rule
sentence changed, so `game/bible/rules.json` is unchanged. No file shrank. No owner's number moved.

One test of the fix seat's said something the engine does not do, so I changed it. It said that a Headbutt car hits
the Town every run when no model stands. In the engine the Town builds a model on its next move, and the model takes the
car's later hits. The test now reads `[2, 0, 0, ...]`.

## Tests

Each test fails without its mend.

- `game/test/value.test.ts`:
  - "the copy ends where the fight does: the Town's fall sends its models off, and under fork F6's arm run the engine's
    fall sends the hook car off" (finding 1). The train is Headbutt, Coal Shovel and Runaway Boiler, the Town has 9
    health, and the hand is the starter's. The copy plays one run with no model, or a model of 2, 16 or 40. The worths
    are 1.2, 4, 0 and 0. The fix seat's code played 12 runs and read −76 to −80 (the verifier's table). The Hangman at 2
    beside a hook car with a card: one run, two foes felled.
  - "a model a run fells stays down, so the car's next hit lands on the Town, as the engine's run does; the Town's next
    model comes on its move, one a turn, each bigger" (finding 2). Four Headbutt cars against the Town at 75 and a model
    at 2: the copy's next run deals 6, the same as `runTrain` on the same fight. Eight Rivet Gun+ cars deal 28, 16 and
    8 to the Town in the first three runs, as models of 2, 16 and 22 take the rest.
  - "the train's Block is priced on the Town's health alone: a model's health, small or large, does not change it"
    (finding 3). Cowcatcher against the Town at 50 and a model of 2 or 40: both are worth 15.
  - "while the Company Town stands, ..." (the fix seat's test, with the Town's data so its move can build).
- `game/test/words.test.ts` (finding 4, L52):
  - "train.lay (LN214) says a lay costs what playing the card costs, never under the lay floor, and couples at the
    turn's end, as layCost and the whistle play it".
  - "train.coupled (LN218) says a coupled card is out of the draw until the fight ends or its car leaves, then back in
    the deck, as coupled-out-of-draw plays it and `leave` takes it back".

Breaks that show the tests read the mend (scratch `breaks.py`, `breaks-words.py`). Each turns at least one test red:

| Break | Caught by |
|---|---|
| `sendOff` does nothing | 2 |
| a sent-off foe is not counted as felled | 1 |
| a felled model stands again with endless health | 1 |
| the Town makes no move between runs | 3, the dev seed 1000171 turn-2 test among them |
| the run's tally takes the hand's fells | 1 |
| the verifier's v-health-models (the Block share prices the models' health) | 1 |
| a hit on a model counts as damage | 4 |
| the hand's hits land on a model, not the Town | 1 |
| the verifier's rules-drift-lay (words.ts and rules.json alike) | 1 |
| the verifier's rules-drift-coupled (words.ts and rules.json alike) | 1 |

The fix seat's `value.ts` turns three of the four value tests red. The fourth, the Block share's test, holds the fix
seat's own mend.

## Verification

- **The gate's fault.** The first-time player's arm, with the gate's settings: 30 dev runs on Hard, the measuring rung,
  a cap of 100 and a player 5 times as wide (scratch `probes/first30.ts`, the verifier's script). Result: 0 soft locks,
  10 lost and 20 won from there. These are the same fights as the verifier's reading. Seed 1000171's Town: both players
  win from turn 2 in 14 turns.
- **The Town from its start** (scratch `probes/townab.ts`, the fix seat's 120 fights, the measuring player).

  | value | won | mean turns | health when won |
  |---|---|---|---|
  | HEAD | 82 | 13.9 | 23.0 |
  | the fix seat's | 108 | 11.8 | 32.5 |
  | mine | 106 | 11.9 | 32.5 |

  Two fights go from won to lost, 88 and 103. HEAD loses both of them too.
- **The Town in whole runs** (scratch `probes/replay.ts`, the fix seat's 78 saved Town starts). HEAD won 67, the fix
  seat 68 and mine 69. One start goes from lost to won (1000794), and none from won to lost. Where both won, the hero
  ends with 46.9 health on average under either value.
- **Checks run in the lane**, all passing: `mechanic.contract` (6), `engine.promise-examples` (24),
  `engine.text-from-data` (63), `engine.player-text-words` (238), `content.owner-numbers`, `content.map-made` (1500),
  `content.board-ways` (904), `page.every-card-renders` (9648) and `page.says-true` (19348).
- **Tests and types.** The game's tests: 31 files, 534 of 534 pass, the soak among them. `tsc` is clean on `game/`,
  `game/client` and `game/client/test`. The client suite: 257 of 258 pass, and the one that fails is open item 1.

## The promises: rule, example, test

Unchanged from fix.md, except that promises 1 and 4 now also have sentence tests in `words.test.ts`.

| # | Rules | Examples | Test |
|---|---|---|---|
| 1 (LN214) | train.lay | play-or-lay, lay-floor | examples.test.ts; payload.test.ts; words.test.ts |
| 2 | train.lay, train.whistle | marked-until-whistle | examples.test.ts |
| 3 | train.whistle | whistle-order | examples.test.ts; words.test.ts |
| 4 (LN218) | train.coupled | coupled-out-of-draw, couple-twice | examples.test.ts; rules-file.test.ts; words.test.ts |
| 5 (LN215) | train.run | run-order, drawn-into-hand | examples.test.ts; words.test.ts |
| 6 | train.sit-out | boarder-sits, drag-two | examples.test.ts; words.test.ts |
| 7 | train.again | double-shift, two-shifts, rod-fires-no-rod | examples.test.ts |
| 8 | train.heat, train.spend | heat-stays, spend-short | examples.test.ts |
| 9 | train.highball | highball-runs-all | examples.test.ts |
| 10 | ash.throw, ash.burn, ash.gone | cinders-on-top, cinder-burns, cinders-gone | examples.test.ts |
| 11 | ash.apart | ash-apart | examples.test.ts |
| 12 | train.car-hit | hit-held, hit-past | examples.test.ts |
| 13 | train.leaves | switch-fires-all, switch-uncoupled | examples.test.ts |
| 14 | none | none | acts.test.ts "promise 14: ..." |
| 15 | none | none | game.test.ts "promise 15: ..." |
| 16 | train.whistle | forecast-is-whistle | examples.test.ts |
| 17 | none | none | module.test.ts "promise 17: ..." |
| 18 | none | none | game.soak.test.ts "promise 18: ..." |
| 19 | train.smoke | smoke-lifts | examples.test.ts |
| 20 | train.end | town-falls | examples.test.ts |
| 21 | train.berth | berth-turn-one | examples.test.ts; module.test.ts |
| 22 | train.cars, train.pick-up-cap | pick-up, pick-up-cap | examples.test.ts |
| 23 | train.back-car | back-car-taken, back-car-home | examples.test.ts |
| 24 | train.offer | offer-pays | examples.test.ts; runstate.test.ts |

## The three measures

No rule of the train or the ash changed. `value.ts` is how the player reads a fight, not a rule. So r1's readings
stand, as the verifier read them.

- **Sibling edges.** The Offer and the shop's removal both read `removableAt`. They part only on junk, and
  `train.offer`'s `edge` says why.
- **The second use against the first** (`stack.second-use`). couple-twice: +0.056 with the first use, +0.069 with the
  second.
- **The fizzle share** (`fizzle.share`). 4.4% over 48 Hard runs, counted through the real `step` with a hook on the act
  interpreter.

## Decisions

- **A foe the next run sends off counts as felled.** The alternative was to send it off with no credit. Evidence: the
  leaf charges `FOE_ALIVE` for every foe standing, and the engine ends the fight when the Town or the Hangman falls. To
  overrule: drop `at.ran.felled += 1` from `sendOff` in `dryPort`.
- **The copy plays the Town's move, and no other foe's.** The verifier offered another fix: keep the copy as it was
  and make the comment say so. Evidence: the Town's build is the one foe move that decides where the train's hits land.
  Without it, the measuring player lays both Headbutts again on seed 1000171's turn 2 (the break "the Town makes no
  move"). To overrule: remove the `enemyOpApply` line in `playRuns`.
- **Finding 5 waits on the graphics lane.** The alternative was to weaken the client test. Evidence: the test is right.
  Bright speaks in row scene a2-late, and `game/art/tables.ts` has no bust for him. The graphics lane's head and the
  trunk still have none. To overrule: mend `game/art/tables.ts` in the graphics lane.

## Open

1. **`run.client-suite`: `client/test/art.test.tsx` "gives every person of the pack a bust to paint, ..." fails at
   this head** (yokemate). The fix is in `game/art/tables.ts`, the graphics lane's, under ask `A1-bright-bust`. The
   stage's end refuses the merge for it (`client.red`) until that answer reaches the trunk.

This is a base problem, not mine to judge: the shop sells 5 cards at a normal fight's odds, beside a reward's 3. That
is more cards, but not a different selection (LN538, the verifier's line; A4's fixer judges it).

## Left

- I did not run the whole gate, or `sim:ends` on 40 or 200 runs. The machine's load average was about 60. The stage
  end makes the reading, because `value.ts` is in the engine hash. I measured the changed content again (LN378): the
  Town's fights, and the first-time player's arm.
- I did not run the whole `pnpm game --game last-train` loop, because only an integrator runs it. I ran its parts for
  my paths.
- I did not run `pnpm sim:loops`, because no effect that reads a pile changed.
- I left the open asks to and from this lane as they were: `A1-stop-act`, `A1-row-scene-art` and `A1-plant-two-deep`
  (to the harness), and `T7-closing-lines` and `T7-expert-loses` (to gameplay, for A4 and A6).
