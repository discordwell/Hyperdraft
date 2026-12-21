# A1 r2 p0: verifier

Stage A1 (rules and engine) of `last-train`, round 2 (a fix round), shape `build`. Lane: the gameplay lane of
`last-train`, branch `yard/last-train/A1`, head c82cd2813 with the fixer's four files uncommitted (`value.ts`,
`value.test.ts`, `client/chart.tsx`, `client/test/chart.test.tsx`). Paths are from the lane's root, or the run folder
(`run/...`). Short form: `game/` is `yard/games/last-train/`. I changed no code. The breaks and probes ran in a copy of
`yard/` in the seat's scratch folder.

**In one line.** The gate's one fault is gone: the first-time player's arm reads no soft lock, and seed 1000171's Town
is won from turn 2. The change brings two new faults in the train's value. When the Town falls in the search's copy, its
models stay, so the copy prices runs that never happen. A model the copy fells also stands again at once, so the copy
never prices a run's hits past it on the Town. Three breaks pass every test. The client suite is red at this head on
Bright's bust, which only the graphics lane can mend. The stage's end will refuse the merge for it until that ask is
answered.

## What holds at this head

- **The gate's fault.** I ran the gate's first-time player's arm again on the lane, with the gate's own settings: 30 dev
  runs, Hard, the measuring rung's flags (`measuringRung`), the cap 100 and a player 5 times as wide. The script is in
  the seat's scratch, `probes/first30.ts`, with its output in `first30.out`.
  - Result: 0 soft locks, 10 lost positions, 20 won from there.
  - Seed 1000171, `a2_town`: from turn 2 both players win in 14 turns.
  - This matches the fixer's count.
- **Promise 18 (the soak).** `game/test/game.soak.test.ts` passes, 11 of 11, at this head. It covers the planted Town
  with two models, and every fight of the fourteen ending.
- **Checks run in the lane at this head**, all passing:

  | Check | Examined |
  |---|---|
  | `mechanic.contract` | 6 |
  | `engine.promise-examples` | 24 |
  | `engine.text-from-data` | 63 |
  | `engine.player-text-words` | 238 |
  | `content.owner-numbers` | 0 |
  | `content.map-made` | 1500 |
  | `content.board-ways` | 904 |
  | `page.every-card-renders` | 9648 |
  | `page.says-true` | 19348 |

- **Tests and types.**
  - The game's fast tests: 518 of 518 pass.
  - `tsc` is clean on `game/`, `game/client` and `game/client/test`.
  - The client suite: 257 of 258 pass (finding 5 is the one that fails).
- **r1's breaks at the merged head.** I ran ten of the r1 verifier's breaks again on the merged head. Each is still
  caught: run-order (LN215), whistle-order, coupled-to-discard (LN218), lay-no-floor and lay-on-taken (LN214),
  pickup-not-acted, drop-no-log and lose-closed-noop (LN360), town-models-stay, and gold-flat (LN540, by the client).
- **The promises table** in fix.md matches `game/bible/rules.json`. Every rule each promise names exists.

## Deliberate breaks (26)

Each break is one edit to the copy. After each one, the game's fast tests ran. The client suite ran where the page
reads the change. For the sim breaks, the sim's fight-ends, soft-lock, lost-not-locked, stall and boss-probe tests ran,
with `harness/test/fight-ends.test.ts`. The script and each run's report are in the seat's scratch
(`probes/mutate2.py`, `mut/results.jsonl`).

| Break | What it breaks | Caught by |
|---|---|---|
| v-replaced-none | r2 mend undone whole | 2 (both new value tests) |
| v-model-dmg | a run's hit on a model counts as damage | 2 |
| v-model-no-fell | a model the run fells is not counted | 1 |
| v-model-stays-down | a felled model stays down in the copy | 2 |
| v-hand-at-model | the hand's hits land on a model, not on the Town | 2 |
| **v-health-models** | **the Block share prices the models' health too** | **none (finding 3)** |
| v-town-dead-replaced | models are passed over with the Town down | none; no reachable state differs |
| c-event-unknown | an event stop draws the unknown glyph | none; the map has no event stop |
| offer-last-attack | The Offer takes the deck's last attack | 1 |
| offer-junk | The Offer offers junk | none; the Ear Tag never leaves, so `removableAt` refuses it too |
| plain-end-gone | the Incoming line names no plain end (LN446) | 1 |
| rules-drift-run | train.run says rear first, module and file | 1 |
| rules-drift-sitout | train.sit-out says frontmost | 1 |
| rules-drift-whistle | train.whistle says rear first | 1 |
| **rules-drift-lay** | **train.lay (LN214) says a lay costs 1 less** | **none (finding 4)** |
| **rules-drift-coupled** | **train.coupled (LN218) says a coupled card comes round in the draw** | **none (finding 4)** |
| rules-drop-example | promise 4 loses couple-twice | 1 |
| berth-not-on-top | a Berth's card is not put on top | 6 |
| berth-not-coupled | a Berth's card does not couple | 9 |
| ear-tag-why | "Hard's price:" back on the Ear Tag | 1 |
| read-heal-misread | sim: a step's moves go to the new turn | 1 (sim) |
| tried-lines-off | sim: no line tried before a soft lock | 1 (sim) |
| switch-no-fire | promise 13: Dead Man's Switch fires nothing | 5 |
| fireall-skips-last | promise 13: the switch skips the rear car | 5 |
| forecast-empty | promise 16: the whistle's forecast is empty | 9 game, 2 client |
| multihit-no-carry | LN447: a played multi-hit stops at a fallen target | 1 |

## The fixer's diagnosis, read again

The fixer says the lock was the measuring player's misread, not a state the rules keep. That holds.

- r1 found lines that win from turn 2. The mended player now wins from there, and so does the player 5 times as wide.
- LN154's answer is an attack played at the Town (promise 18). A hand always holds one: neither the shop's removal nor
  The Offer takes the deck's last attack.

The mend overshoots in two places. Findings 1 and 2 show where the copy now leaves what the engine does.

## Findings

1. **When the Town falls in the copy, its models stay, so the copy prices every run up to `HORIZON`.**
   - Where: `game/mechanics/train/value.ts`. The copy's port (`dryPort`) gives `sendOff` no body, so its models stand
     after their Town falls.
   - Under the mend they also never fall again:
     - the hand's hits pass over them (`handAim`);
     - a model a car fells stands again with endless health.
   - So when the copy's hand fells the Town while any model stands, the copy plays all 12 runs. It charges each run's
     health cost, and the engine plays none of those runs (promise 20).
   - The probe is in the seat's scratch (`probes/zz-verifier-probe.test.ts`, output `p12.out`, and `p12-head.out` for
     HEAD's `value.ts`). The train is Headbutt, Coal Shovel and Runaway Boiler. The Town has 9 health, and the
     starter's hand fells it after the first run.

     | Model standing | Runs (mend) | Worth (mend) | Worth (HEAD) |
     |---|---|---|---|
     | none | 1 | +1.2 | +1.2 |
     | 2 health | 12 | −76 | +5.2 |
     | 16 health | 12 | −80 | −3.4 |
     | 40 health | 12 | −80 | −37 |

   - With a Runaway Boiler on the train, the train's worth near the Town's fall drops by Daisy's whole health. The bug
     was there at HEAD while a model outlived its Town in the copy. The mend makes it happen in every such case, and the
     costs much larger.
   - The fix: the copy sends the Town's models off as `settleFoes` does, so `over()` holds once the Town is down.
   - The regression test: the hand fells the Town while a model stands, and the copy ends after that run.
2. **A model the copy fells stands again at once, so the rest of the run never reaches the Town.**
   - The comment in `value.ts` says "the Town builds the next as one falls". `game/mechanics/train/foes.ts` (`town`)
     does not work that way:
     - the Town builds on its own move, one model a turn, while fewer than `townModels` stand;
     - each new model has 6 more health;
     - a car's next hit, once no model stands, lands on the Town (`aimOf`: models stand ahead, the Town alongside).
   - The probe: four Headbutt cars against the Town at 75 and a model at 2.
     - The engine's run fells the model and puts 6 into the Town.
     - The copy prices that run at 0 damage, and all 12 runs at 0.
     - The train's worth is 4, against 45 with the Town alone (HEAD: 50.2).
   - A train that fells models faster than the Town builds them is priced as if it never touches the Town. The fixer's
     whole-run test (67 and 68 of 78 Town starts) shows no harm. The rule and the comment still disagree.
   - The fix: a felled model stays down for the rest of its run, and the next one comes after the run with the Town's
     next health. Or the comment says what the copy does and why.
3. **The mend's Block-share part has no test.** Break v-health-models puts the models' health back into `health` (the
   price the Block share is read against). All 518 tests still pass. fix.md lists this part as part of the mend.
4. **The rule sentences for LN214 and LN218 are held to play by no test** (L52; the class of r1 finding 6).
   - Breaks rules-drift-lay ("Laid, it costs 1 less") and rules-drift-coupled ("comes round in your draw") change
     `game/mechanics/train/words.ts` and `rules.json` alike. Every test still passes.
   - r1's fix added sentence tests for train.run, train.sit-out and train.whistle only. These two rules carry the
     owner's own rows.
5. **The client suite is red at this head, and the stage's end will refuse the merge for it** (`run.client-suite`,
   B5.29-renders).
   - The failing test: `game/client/test/art.test.tsx`, "gives every person of the pack a bust to paint" (yokemate).
     Bright speaks in row scene a2-late, so `game/content/seams.ts` makes him a person of the pack. The art tables have
     no words for his bust.
   - I swapped in the trunk's 42 rules files, as `withTrunkRules` does (trunk ecb64853c). The test then passes, 41 of 41.
   - `harness/run/stage.ts` gives A1 `writes: true`, because the stage holds the client. So the end refuses with
     `client.red` and does not carry the red on.
   - The fix is in `game/art/tables.ts`, the graphics lane's, under ask `A1-bright-bust` (open). The stage waits for
     that answer to reach the trunk.

One line on the base: the shop sells 5 cards at a normal fight's odds beside a reward's 3 (`fence`, `offerOdds` in
`game/content/index.ts`). That is more cards, but not a different selection (LN538).

## The promises: rule, example, test

The table in fix.md is right. Each example runs in `game/test/examples.test.ts`.

| # | Rules | Examples | Test | Break that shows the test reads it |
|---|---|---|---|---|
| 1 (LN214) | train.lay | play-or-lay, lay-floor | examples.test.ts | lay-no-floor, lay-on-taken; **not the sentence (finding 4)** |
| 2 | train.lay, train.whistle | marked-until-whistle | examples.test.ts | none made |
| 3 | train.whistle | whistle-order | examples.test.ts; words.test.ts | whistle-order, rules-drift-whistle |
| 4 (LN218) | train.coupled | coupled-out-of-draw, couple-twice | examples.test.ts; rules-file.test.ts | coupled-to-discard, rules-drop-example; **not the sentence (finding 4)** |
| 5 (LN215) | train.run | run-order, drawn-into-hand | examples.test.ts; words.test.ts | run-order, rules-drift-run |
| 6 | train.sit-out | boarder-sits, drag-two | examples.test.ts; words.test.ts | rules-drift-sitout |
| 7 | train.again | double-shift, two-shifts, rod-fires-no-rod | examples.test.ts | r1's chain-per-pass |
| 8 | train.heat, train.spend | heat-stays, spend-short | examples.test.ts | r1's heat-resets |
| 9 | train.highball | highball-runs-all | examples.test.ts | r1's highball-free |
| 10 | ash.throw, ash.burn, ash.gone | cinders-on-top, cinder-burns, cinders-gone | examples.test.ts | r1's cinders-discard |
| 11 | ash.apart | ash-apart | examples.test.ts | none made |
| 12 | train.car-hit | hit-held, hit-past | examples.test.ts | r1's hit-not-loose |
| 13 | train.leaves | switch-fires-all, switch-uncoupled | examples.test.ts | switch-no-fire, fireall-skips-last |
| 14 | none | none | acts.test.ts "promise 14" | r1's swap-no-event |
| 15 | none | none | game.test.ts "promise 15" | none made |
| 16 | train.whistle | forecast-is-whistle | examples.test.ts | forecast-empty |
| 17 | none | none | module.test.ts "promise 17" | none made |
| 18 | none | none | game.soak.test.ts "promise 18" | soak run: 11 of 11 pass |
| 19 | train.smoke | smoke-lifts | examples.test.ts | r1's smoke-never-lifts |
| 20 | train.end | town-falls | examples.test.ts | town-models-stay |
| 21 | train.berth | berth-turn-one | examples.test.ts; module.test.ts | berth-not-on-top, berth-not-coupled |
| 22 | train.cars, train.pick-up-cap | pick-up, pick-up-cap | examples.test.ts | pickup-not-acted |
| 23 | train.back-car | back-car-taken, back-car-home | examples.test.ts | r1's backcar-never-home |
| 24 | train.offer | offer-pays | examples.test.ts; runstate.test.ts | offer-last-attack |

## The three measures

No rule of the train or the ash changed this round. `value.ts` is how the player reads a fight, not a rule. So r1's
readings stand. I checked their sources and did not count again.

- **Sibling edges.** The Offer and the shop's removal both read `removableAt`, and break offer-last-attack is caught.
  Their one difference, junk that can leave, cannot happen with this content: the only junk in a run's deck is the Ear
  Tag, which never leaves.
- **The second use against the first** (`stack.second-use`, no value). couple-twice: +0.056, then +0.069. Promise 4 must
  still name couple-twice (rules-drop-example is caught).
- **The fizzle share** (`fizzle.share`, no value). 4.4% over 48 Hard runs, the builders' count through the real `step`.

## Rows read as a judge

- LN154, B5.29-fights-end: the Town's state has the answer the player always holds, and the measuring player now finds
  it (above).
- LN446: unchanged from r1's fix. The Incoming line names the end its numbers are for (plain-end-gone is caught). Foe
  intents go through core's `computeHit`, so a foe's Strength is in the number shown.
- LN447: holds (multihit-no-carry is caught).
- LN540, LN541: fights pay 10 to 20, 25 to 35 and 95 to 105. Core's new `Gold` type still reads `goldSpread`
  (`goldRange`).
- LN538: the base line above.
- LN325: The Offer still pays a common's 50 scrip for a starter (r1 finding 5). The r1 fixer left it to A3's tuning, and
  I keep that.
- LN495: no card text changed this round.
- LN502: a highball's price, 2 energy and a Cinder a car, is unchanged.
- LN563: nothing a run keeps grows with a fight's length. A felled model pays nothing.
- L26: the second coupling is still worth at least the first.
- LN503, LN528, LN539: these are the screen's and the shop's, not built in this stage.

## Decisions

- **The client red waits on the graphics ask; I filed no ask to the harness.** The alternative was an ask that the
  client check refuses a red only another lane can mend. Evidence: the fix is in `game/art/tables.ts`. Once graphics
  answers `A1-bright-bust` on the trunk, the merged head passes. To overrule: file that harness ask.
- **Findings 1 and 2 are not gate faults.** Evidence: the gate's arm reads no soft lock, and the soak passes. Both
  faults are in how the measuring player prices a Town fight, finding 1 only with a Runaway Boiler on the train. To
  overrule: raise finding 1's `worst`.
- **Three breaks that pass are not findings:** v-town-dead-replaced, c-event-unknown and offer-junk. In each, no state
  this game can reach differs. To overrule: add content that reaches it (junk that can leave, an event stop).
- **LN325 (The Offer) stays with A3,** as r1 decided. To overrule: price The Offer in this stage (`offerPrice` in
  `game/mechanics/train/runstate.ts`).

## Open

1. The copy prices runs past the Town's fall (finding 1).
2. The client suite is red on Bright's bust and waits on `A1-bright-bust` (finding 5).
3. A felled model stands again at once in the copy (finding 2).
4. The mend's Block-share part has no test (finding 3).
5. The sentences for LN214 and LN218 have no test (finding 4).

## Left

- I did not run the full `sim:ends` reading (200 strongest-player runs). The stage's end makes it, because `value.ts`
  is in the engine hash. I ran its first-time player's arm in full (30 runs).
- I did not run `pnpm sim:loops` or the whole `pnpm game --game last-train` loop. Only an integrator runs that loop.
- Asks `A1-stop-act`, `A1-row-scene-art` and `A1-plant-two-deep` (to the harness) are left as they stand. So are
  `T7-closing-lines` and `T7-expert-loses` (to gameplay, for A4 and A6).
