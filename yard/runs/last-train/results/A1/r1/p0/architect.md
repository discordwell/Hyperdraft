# A1 r1 p0: architect

Stage A1 (rules and engine) of `last-train` (*Last Train*), round 1, shape `build`. Lane: the gameplay lane of
`last-train`, branch `yard/last-train/A1`, head e1312b6a3 (the trunk's). Paths are from the lane's root. Two short
forms are used below:

- `content/`, `mechanics/`, `examples/`, `bible/`, `players/`, `variants/`, `test/` and `client/` are under
  `yard/games/last-train/`;
- `packages/` is under `yard/`.

My changes in the lane are the shape listed under "The contract". All of it is uncommitted.

**In one line.** The train and the ash are built and tested from T4 and T5. A1 writes their rules as data
(`bible/rules.json`: 23 rules, 24 promises, 45 examples) and plays every rule through the real `step`. It also builds
the chart the story and the plan give this stage: the act's branching map, with Pick-up, The Offer and The Back Car
acting on the train there. Until now those three were pure functions that no run called. Last, it takes the eight
open word asks to this lane. The work is eight units with disjoint paths, coded against the shape below.

## Where the lane stands

- `pnpm yard check --stage A1 --game last-train` at the base: `content.board-ways` (124), `engine.player-text-words`
  (237) and `engine.text-from-data` (63) pass. `content.map-made` and `content.owner-numbers` each examine 0: the run
  is on the lead board, and the game has no owner's number of its own.
  - `engine.promise-examples` failed: "the owner's rule LN214 ... is named by no promise of the plan" (and LN215,
    LN218). The shape mends it: promises 1, 4 and 5 now name LN214, LN218 and LN215. Run alone on the shape, the check
    passes 24 of 24.
  - `fights.every-fight-ends` had not finished its reading after 25 minutes (`pnpm sim:ends`, 200 Hard runs, load 45
    to 58). I stopped it, so that no command of mine is left running in the lane. The chart changes the content, so
    the gate makes the reading again after the units land (LN378).
  - Run alone on the shape (the chart still null), `page.every-card-renders` passes (9,628 examined),
    `page.says-true` passes (19,224), and `mechanic.contract` passes (6).
- Not built, though this stage owns them:
  - no `rules.json`, no `examples/` folder, and no `examples` export;
  - promise 22's Pick-up comes from a fight won (the tuning's `pickUps`, a stand-in "until A1's Pick-up stop");
  - promises 23 and 24 hold only as pure functions: `takeBackCar` and `takeOffer` in `mechanics/train/runstate.ts` are
    never called by a run;
  - the run is on the lead board, but the story (synthesis 6.1, 6.2: "How many stops of each kind a chart holds is
    A1's"), the mechanic (synthesis 11) and the pack's header ("A1 the chart the run travels and its stops") all give
    the chart to this stage;
  - LN360, placed here, reads each case's trouble mark on the map's stops (core `CaseDef.marks`). Ask
    T7-early-ahead-days shows the lead board's cost: a route through the act cannot be planned past tomorrow.
- Twelve asks to this lane are open, and none blocks the end. The words ones are A1's text work (unit words): highball
  words, the Cinder, rod ends, car words, the Ear Tag, the siding cap, cold words, and the named cars. T7-scene-days is
  taken by unit chart, since the row scenes come with the chart. T7-seam-scenes and T7-closing-lines are A4's story
  work. T7-expert-loses is A6's tuning data.

## The contract (written in the lane)

**Core: a module's act at a stop and in a row scene** (asks T2-herd-count and T2-scene-stop: a stop that raises a run
count, and a stop with a step that pays):

- `content.ts`:
  - `StopDoes` gains `{ does: "mech", id, act }`. Entering such a stop, the module lists what the stop offers. One
    forced offer, with nothing else, is taken at once (the Pick-up). Otherwise the board lists the offers beside the next
    row (The Offer). One act is taken at a stop.
  - `StopKindDef.acts?`: the acts whose maps hold the kind (The Offer is an Act 2 stop).
  - `RowScene.does?: { id, payload }`: a module act the scene does as it plays (The Back Car).
- `state.ts`: `MapState.acted?`, the stops whose act is taken.
- `mechanic.ts`:
  - `HubAt` gains `{ screen: "stop", act, stop }`, so the module's `hub.menu` lists the stop's offers and nothing of the
    board's own.
  - `HubActs.says?`: what a stop of the act holds, said on the map before it is chosen.
- `run/map.ts`: four signatures with throwing stubs, for unit core-stops to fill: `stopActHere`, `enterMechStop` (now
  called from `travel`), `playSceneAct` and `standOnStop`.
- `examples/types.ts`:
  - `MechAction` gains `{ do: "stop", kind }`: after a won fight, the run stands on the first stop of that kind and
    enters it as travel does.
  - `MechAction` gains `{ do: "scene", id }`: a row scene plays, its act done.
  - `MechCheck` gains `offered` (the names of the offers the page lists) and `inDeck` (whether a card is still in the
    run's deck).
- `tsc` on the shape: core, the game and the client fail only in the four bodies left to core-stops: `examples/run.ts`
  `toAction` and `failsMechCheck`, `run/map.ts` `saysOf`, and sim `policy.ts` `doesFeatures`. Tests run on the shape
  pass: words, runstate, plan, pack, promises and run, 76 tests.

**Last Train:**

- `content/words.ts` holds the pack's `words` and the Ear Tag, moved unchanged out of `content/index.ts`, so unit words
  and unit chart share no file. `content/index.ts` re-exports `EAR_TAG`.
- `content/map.ts`: `CHART: MapRules | null = null`, spread as `content.map` once it is not null. Its header lists what
  unit chart owes.
- `content/index.ts` exports `examples`. `tsconfig.json` includes `examples/` and `variants/`.
- `examples/index.ts` joins `train.ts` (21 ids), `foes.ts` (13), `ash.ts` (5) and `stops.ts` (6). Each file's header
  lists the ids it owes, and its list stays empty until its unit writes it.
- `bible/rules.json` is the skeleton. It holds:
  - every module rule's id and sentence as they stand;
  - each rule's kind, its examples, and its `twice` or `shuffle`;
  - the promise table below.

  `rules-skeleton.ts` in my scratch folder wrote it from the modules and `PROMISES`. It checked that every promise's
  example is one of its rules' examples, and that the four files owe exactly the file's 45 ids.
- `bible/plan.ts`: promises 1, 4 and 5 name LN214, LN218 and LN215, with a dated comment.
- `mechanics/types.ts` `carNamed`, with `run.ts` `carAt` reading it: the early slice's change (commit 8134389e3, ask
  T7-car-words), taken as it was, so unit words can word a car where it stands without a shared file.
- `mechanics/train/words.ts`:
  - The words of the stops' acts: `berthOffer` (now read by `berthHub`), `pickUpOffer`, `pickUpSays`, `offerOffer`
    and `offerSays`. Unit words owns the words, and unit chart calls them.
  - `TrainView.named`: the flatcars a foe's intent names (ask T7-early-named).

### Rules, kinds and examples

| Rule | Kind | Examples |
|---|---|---|
| train.cars | exact | three-flatcars, pick-up |
| train.lay | exact | play-or-lay, lay-floor, marked-until-whistle |
| train.coupled | stacks | coupled-out-of-draw, couple-twice (twice) |
| train.leaves | pile | loose-comes-round (shuffle), cut-loose, switch-fires-all, switch-uncoupled, hook-takes-rear |
| train.run | exact | run-order, drawn-into-hand, worked-example |
| train.again | exact | double-shift, two-shifts, rod-fires-no-rod |
| train.sit-out | exact | boarder-sits, drag-two |
| train.aim | exact | aim-aboard-first, aim-played |
| train.whistle | exact | marked-until-whistle, whistle-order, forecast-is-whistle, worked-example |
| train.highball | exact | highball-runs-all, worked-example |
| train.heat | behaviour | heat-stays |
| train.spend | behaviour | spend-short |
| train.foes | behaviour | ahead-lays-drag, alongside-hits-car, aboard-boards |
| train.car-hit | exact | hit-held, hit-past, alongside-hits-car |
| train.smoke | exact | smoke-lifts |
| train.end | behaviour | town-falls, cars-home |
| train.pick-up-cap | exact | pick-up-cap |
| train.back-car | exact | back-car-taken, back-car-home |
| train.offer | behaviour | offer-pays, offer-left |
| ash.throw | pile | cinders-on-top, cinders-shuffle (shuffle) |
| ash.burn | exact | cinder-burns |
| ash.gone | behaviour | cinders-gone |
| ash.apart | behaviour | ash-apart |

`train.coupled` is the stacking rule. Coupling is this game's deck manipulation (mechanic synthesis 8.2, L26): each
card coupled thins the draw. Its `twice` example couples a second card beside the first and crosses a reshuffle, so it
also shows what a pile rule shows.

## The promises: rule, example, test

Every example runs in `test/examples.test.ts`, whose test titles name the example's rules and promises (unit rules).
Every promise test now in `test/` stays.

| # | Rules | Examples | Test |
|---|---|---|---|
| 1 (LN214) | train.lay | play-or-lay, lay-floor | examples.test.ts; payload.test.ts |
| 2 | train.lay, train.whistle | marked-until-whistle | examples.test.ts; payload.test.ts |
| 3 | train.whistle | whistle-order | examples.test.ts; whistle.test.ts, example.test.ts |
| 4 (LN218) | train.coupled | coupled-out-of-draw, couple-twice | examples.test.ts; module.test.ts, example.test.ts |
| 5 (LN215) | train.run | run-order, drawn-into-hand | examples.test.ts; run.test.ts, module.test.ts |
| 6 | train.sit-out | boarder-sits, drag-two | examples.test.ts; run.test.ts |
| 7 | train.again | double-shift, two-shifts, rod-fires-no-rod | examples.test.ts; run.test.ts |
| 8 | train.heat, train.spend | heat-stays, spend-short | examples.test.ts; run.test.ts, example.test.ts |
| 9 | train.highball | highball-runs-all | examples.test.ts; whistle.test.ts |
| 10 | ash.throw, ash.burn, ash.gone | cinders-on-top, cinder-burns, cinders-gone | examples.test.ts; ash.test.ts |
| 11 | ash.apart | ash-apart | examples.test.ts; ash.test.ts |
| 12 | train.car-hit | hit-held, hit-past | examples.test.ts; foes.test.ts |
| 13 | train.leaves | switch-fires-all, switch-uncoupled | examples.test.ts; run.test.ts |
| 14 | none | none | acts.test.ts "promise 14" (each of the owner's eight), words.test.ts |
| 15 | none | none | game.test.ts "promise 15", foes.test.ts |
| 16 | train.whistle | forecast-is-whistle | examples.test.ts; payload.test.ts |
| 17 | none | none | module.test.ts "promise 17" |
| 18 | none | none | game.soak.test.ts "promise 18", foes.test.ts |
| 19 | train.smoke | smoke-lifts | examples.test.ts; foes.test.ts |
| 20 | train.end | town-falls | examples.test.ts; foes.test.ts |
| 21 | none | none | module.test.ts "promise 21" |
| 22 | train.cars, train.pick-up-cap | pick-up, pick-up-cap | examples.test.ts; runstate.test.ts |
| 23 | train.back-car | back-car-taken, back-car-home | examples.test.ts; runstate.test.ts |
| 24 | train.offer | offer-pays | examples.test.ts; runstate.test.ts |

**Why five promises are held by a test.** Each is a claim over a whole class, or a rule no module states:

- 14 is about each of the owner's eight cards, and acts.test.ts plays all eight.
- 15 says no rule of the pack reads a turn's number.
- 17 says nothing pays for a fight's length.
- 18 covers every state a foe can drive the train into.
- 21 is a fitting's rule, said on the fitting, not in a module's rules.

No promise is dropped, and none is one the engine cannot keep.

## The units

The order they land in:

1. core-stops, chart and words go first.
2. examples-train and examples-foes run beside them, on the pack as it plays today.
3. examples-ash-stops follows core-stops and chart. client follows chart.
4. rules goes last. It syncs the sentences, runs every example, takes the measures and fills the final table.

Rules for every unit:

- Each unit runs its own tests and `tsc` on what it touches.
- Player-facing words follow `docs/yard/harness/WORDS.md`, with no rule sentence over `text.rule-sentence`.
- An example unit that finds the module doing other than its rule says so, with the example that shows it. The unit
  that owns that file mends it, with a regression test.
- No unit writes `client/skin.tsx` or `client/art.tsx`. The graphics lane's G1 is changing `skin.tsx` now.

1. **core-stops** (`packages/core/**`, `packages/sim/**`, `packages/protocol/**`, `packages/discover/**`).
   - **Fill the four stubs.**
     - `hubOffers` on the board also lists the stop's offers, while the player stands on a stop of a module's act on
       its row's day and it is not in `MapState.acted`.
     - Taking one through the board's `mech` action marks the stop acted, then goes on as from any board
       (`goOnFromBoard`).
     - `enterMechStop` takes one forced offer and nothing else at once, logged as the board's action is.
     - `playSceneAct` runs from `startDay` with `dayScenes`.
     - `standOnStop` is the examples' entry.
     - `saysOf` reads `HubActs.says`.
     - `makeMap` and `mapFaults` hold `StopKindDef.acts`: a kind stands on, and is counted on, only its acts' maps.
   - **The example forms.** In `examples/run.ts`: the `stop` and `scene` actions, and the `offered` and `inDeck`
     checks.
   - **Players.** Sim `policy.ts` `doesFeatures` scores a module stop. Score its offers by `leave.worth` where the module
     gives it, else as nothing. The run policy takes a forced stop offer, and weighs a leaveable one against travelling
     on.
   - **LN360's verbs.**
     - `loseForRun` gains its after-fight case: once the fight's outcome is set, the card leaves `run.deck` at once,
       logged `cardRemoved`. A module's `run.close` then calls it. Today `finishEncounter` sweeps `encounter` cards
       before `runFightClose`, so the in-fight form called there would miss the sweep.
     - Add `dropFromRun(sim, uid)` for a card lost between fights. The Fence's removal and the act's end call it.
   - **Tests.** In `packages/core/test/run/`, on a stub-map fixture: a forced single offer taken on entry; leaveable
     offers beside travel; an acted stop lists nothing; a scene's act done once; a kind kept to its acts. Each example
     form gets a test in `packages/core/test/examples/`. The first game's examples and the wiki stay green.
   - **The harness ask.** File `A1-stop-act` to the harness: name the new members on
     `docs/yard/harness/X4-contract.md` and in `mechanic.contract`, and close T2-herd-count and T2-scene-stop as
     answered. The scene stop is answered in part: a stop's step that pays is a module's act at the stop.
2. **chart**. Paths:
   - `content/map.ts`, `content/fights.ts`, `content/seams.ts`, `content/keys.ts`, `content/index.ts`;
   - `mechanics/types.ts`, `mechanics/train/tuning.ts`, `mechanics/train/runstate.ts`;
   - `players/record.ts`, `variants/**`;
   - `test/chart.test.ts` (new), `test/runstate.test.ts`, `test/pack.test.ts`, `test/game.test.ts`,
     `test/game.soak.test.ts`, `test/story.test.ts` (only where the chart breaks it), `test/helpers/**`.

   The work:
   - **`CHART`, as its header says.**
     - 11 rows: the story's row n is core's row n - 1.
     - The kinds: `open`, `fight`, `hard` (Acts 1 and 3), `pickup`, `deal` (Act 2, hidden as Unknown), `find` (a
       prize of two fittings), `water` (either a rest or a study), and `shop`.
     - Words from the story's `chart/key` strings, with `last: "End of the line"`.
     - Spacing and counts from story 6.2 and synthesis 11. Water on core row 10 is one stop every line runs through.
     - The row scenes: a1-switch, a1-mid, a1-late, a2-mid, a2-late, a3-mid and a3-late, each on core row `day - 1`.
       a1-switch does the train's `pick-up` (story 6.2: the first of the damned is picked up on every run). a1-late does
       `back-car`.
     - Economy: `daysPerAct` 12 (as beast's map does), no days off.
     - Each case's `marks` come from its trouble, in the story's `chart/mark` words (LN360).
   - **The train between fights.**
     - `runstate.ts` makes the hub's `menu` answer `{ screen: "stop" }` for the acts `pick-up` (one forced offer) and
       `offer` (one leaveable offer for each offerable card).
     - `apply` dispatches the payloads `berth_<n>:<uid>`, `pick-up`, `offer:<uid>` and `back-car`. Give `says`.
     - Drop the tuning's `pickUps` and the fight-close Pick-up.
     - `trainRunClose` calls core `loseForRun`, and `takeOffer` calls core `dropFromRun` (LN360). The local copy goes.
   - **Tests.**
     - `content.map-made` passes on many seeds and acts.
     - Through the real `step`: a Pick-up stop, a Pick-up at the cap, The Offer taken and left, and The Back Car with the
       Hangman's fight a flatcar short, then the car home.
     - Mend each lead-board test that the chart makes false.
   - **Report.** Flatcars by act on the greedy player, against T5's four Pick-ups a run.
   - **Answers and amends.** Answer T7-scene-days. Amend synthesis 11's "until the chart" sentence, named for the
     checkpoint (`--amends`).
3. **words**. Paths:
   - `mechanics/train/words.ts`, `payload.ts`, `foes.ts`, `acts.ts`, `cards.ts`;
   - `content/words.ts`, `content/foes.ts`, `content/fittings.ts`;
   - `test/words.test.ts`, `test/acts.test.ts`, `test/foes.test.ts`, `test/payload.test.ts`.

   It takes these asks, each with its test, and answers each with `pnpm yard ask --answer`:
   - **T7-early-highball-words and T7-highball-cinder.** Open Her Up's face says what its highball does now: the cars
     coupled now, and the Cinders.
   - **T7-early-rod-ends.** At the front or the rear, Coupling Rod swaps the two cars nearest it, so the owner's
     "Swap two carriages. Activate both." holds wherever two other cars stand (promise 14). The regression test lays it
     on flatcar 1 beside Brace. The face keeps his words (P8).
   - **T7-car-words.** A car's words where it stands (the early slice's `Place`, `placedPart`, `carWords`,
     `trainObserve`, read over `carNamed`).
   - **T7-ear-tag-words.** The Ear Tag's face words.
   - **T7-siding-cap.** Long Siding worded from what the player has.
   - **T7-cold-words.** The end of the turn's action words, the Berth's offer, the Town's "Model" (renamed with a cow
     pun, LN211), the four fittings' words, and the intents' train clauses.
   - **T7-early-named.** A test that `named` brackets the cars the foes' intents name.
   - **The words of the stops' acts.** Word the five functions the shape added.
   - **Checks.** Read the text in `pnpm play --game last-train`. If a foe is renamed, run `pnpm art:handoff --game
     last-train` and name its change list.
4. **client** (`client/**`, except `client/skin.tsx` and `client/art.tsx`). It brings the run page to the chart with the
   shell's own parts. How it looks is G2's.
   - **The page.**
     - The map is the shell's `RunMap`, in the chart's ink and paper tokens.
     - The trouble marks are RunMap's `marks` by stop id, read from `MapStopView.marks`.
     - The Berth row stays.
     - The Offer's offers are the board's module offers.
     - Row scenes are drawn over the page (`Views.over`).
   - **Drop the lead board.** Drop its views and tests (`client/test/ahead.test.tsx`; `chart.test.tsx` and
     `pages-run.test.tsx` rewritten on a stub map until unit chart lands).
   - **Stand-ins.** Once unit words lands, drop the stand-ins naming T7-car-words, T7-ear-tag-words and T7-early-named,
     and turn on the tests that wait on them.
   - **Gates.** The client's typecheck and suite, and `page.every-card-renders` and `page.says-true`.
5. **examples-train** (`examples/train.ts`): the 21 ids in its header.
   - couple-twice is the twice example: the second card coupled beside the first, across a reshuffle (L26).
   - loose-comes-round is train.leaves' shuffle example.
   - worked-example is synthesis section 9's fight, as `test/example.test.ts` plays it now.
6. **examples-foes** (`examples/foes.ts`): the 13 ids in its header.
7. **examples-ash-stops** (`examples/ash.ts`, `examples/stops.ts`): the 11 ids in their headers. The stop examples
   start after a won fight and use the `stop` and `scene` forms, so they pass once core-stops and chart land.
   cinders-shuffle is ash.throw's shuffle example.
8. **rules**. Paths:
   - `bible/rules.json`, `bible/sync-rules.ts` (new, beast's thin script over core `syncRules`), `bible/plan.ts`,
     `examples/index.ts`;
   - `mechanics/train/` `run.ts`, `whistle.ts`, `index.ts`, `port.ts`, `data.ts`, `counts.ts`, `value.ts`, `worth.ts`,
     `scales.ts`, `forecast.ts`, `aim.ts`, and `mechanics/ash/**`;
   - `players/measures.ts`, `players/forks.ts`, `players/decks.ts`;
   - the other files of `test/`: `rules-file`, `examples`, `promises`, `plan`, `module`, `run`, `whistle`, `ash`,
     `example`, `aim`, `data`, `firing`, `forks`, `port`, `scales`, `value`, `variants`, `worth`, `probes-t5`, `counts`
     and `measures`, each `.test.ts`.

   The work:
   - **The tests.**
     - `test/rules-file.test.ts`: beast's, on this game. The file parses; `rulesFileFaults` is empty; each test-held
       promise names a test that is there; the file is as the sync writes it; it speaks to "you"; no sentence over
       `text.rule-sentence`; no workshop words.
     - `test/examples.test.ts`: each example passes, titled with its rules and promises.
   - **The sync.** Run it once the other units land.
   - **The checks.** `pnpm sim:loops --game last-train` for the pile rules. Play one example by `--example`.
   - **Mends.** Mend in its own paths each defect the example units name.
   - **The three measures.** Report each:
     - **Sibling edges.** Name each zone's operations at its edge, with an `edge` field on each rule that differs and
       why. The zones are the draw pile (a draw, a Cinder on top, a Berth on top), the train's ends (Double Shift with
       no car ahead, Coupling Rod and Cut Loose at an end, the hook with no car, Drag past the cars), the flatcars (a lay
       with none free, a Pick-up at the cap, Long Siding), Heat (a spender short, Firebox Blast at 0), Block (Steer Into
       It's two faces) and the hand's Cinders (Ash Hopper's every Cinder against Clinker's Rake's one).
     - **The second use against the first.** For train.coupled, from couple-twice's numbers and T5's fork F7 reading
       (`stack.second-use`).
     - **The fizzle census.** The share of each act's resolutions that did nothing, against `fizzle.share`, on the
       reference player's Hard runs on dev seeds. Say how they were counted.
   - **The table.** Fill the final promise table in the report.

## Decisions (each reversible)

- **A1 builds the chart, and the lead board goes.**
  - The alternative: keep the lead board, and leave the chart to A4.
  - The evidence:
    - story 6.2 ("How many stops of each kind a chart holds is A1's");
    - mechanic synthesis 11, and the pack's header;
    - LN360 (marks on map stops);
    - ask T7-early-ahead-days: on the lead board, the days ahead are blank, against the owner's map rule.
  - To overrule: set `CHART` back to null in `content/map.ts`. The lead board stays as it is, and units chart and
    client stop at their map work.
- **Pick-up, The Offer and The Back Car act through one new core form**: a module's act at a stop or in a row scene,
  over the hub's own menu and apply.
  - The alternative: the asks' fallbacks (prize stops with a line), with Pick-ups left on fights won and promises 23
    and 24 held by pure-function tests.
  - To overrule: drop `StopDoes` mech and `RowScene.does`.
- **A Find offers a choice of two fittings, not one taken or left** (LN325, and beast's stores, LN319). To overrule:
  `relics: 1`.
- **Row 11's Water is one stop every line runs through.** Several identical Water stops would each be a choice of one
  (WORDS rule 8; beast T5 r5 F5). To overrule: `beforeLast: ["water"]` and no `through` row.
- **Coupling Rod at an end swaps the two cars nearest it.** The owner's words then hold wherever two other cars stand
  (promise 14, P8). To overrule: keep `which: "sides"` and let the car's words say which two.
- **Open Her Up's face is worded as the rule plays**, not the rule changed to wait for the whistle's couplings. The
  face is the defect, and the rule is T5-tuned. To overrule: a played highball runs after the whistle's couplings.
- **Promises 22 to 24 get examples through the new `stop` and `scene` forms.** These call the same functions that
  travel and `startDay` call. The alternative: promises held by tests, and train.pick-up-cap and train.offer with no
  example, which `rulesFileFaults` refuses.
- **Five promises are held by a test**, for the reasons under the table. To overrule: a rule and an example each.
- **train.coupled is the `stacks` rule** (coupling is the deck manipulation, L26). Its twice example crosses a shuffle.
  To overrule: make it `pile`, and leave L26 to fork F7's reading alone.
- **Core `loseForRun` gains its after-fight case**, so `run.close` can call it (LN360). Moving the hook's loss into the
  fight would touch the foes' file. To overrule: call it where the Hangman falls.
- **Act 2's chart has no hard fight until A4 writes them.** The pack has none (synthesis 12.5). To overrule: promote
  an Act 2 fight to the elite tier.
- **The pack's words moved to `content/words.ts`**, so units words and chart share no file.

## Open

None of my own. Every item still to do is a unit's, listed under "Left".

## Left

- The eight units' work. I wrote only the shape:
  - core-stops fills four bodies, and `tsc` is red on them until then;
  - chart writes the chart;
  - words takes the eight asks;
  - client draws the chart;
  - three example units write 45 examples;
  - rules writes the tests, the sync and the measures.
- `fights.every-fight-ends`, `page.every-card-renders` and `page.says-true` must be read again on the stage's own
  content once the units land. The first has no base reading: I stopped it unfinished.
- Not taken this round, each with no stage named:
  - T7-seam-scenes and T7-closing-lines (the story's seams and closing lines, A4);
  - T7-expert-loses (tuning data, A6);
  - the story's other Unknown pieces (A4, as module stop acts).
- The art handoff is written again only if unit words renames a foe. The shape adds, renames and drops no card, relic,
  foe or place.
