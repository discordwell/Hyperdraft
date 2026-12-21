# A1 r1 p0: fixer

Stage A1 (rules and engine) of `last-train`, round 1, shape `build`. Lane: the gameplay lane of `last-train`, branch
`yard/last-train/A1`, on head 0354f7853 with this seat's changes uncommitted. Paths are from the lane's root, or the run
folder (`run/...`). Short form: `game/` is `yard/games/last-train/`, `sim/` is `yard/packages/sim/`.

**In one line.** Four of the gate's five soft locks are gone: the reading's heal misread is mended, and the reading
now tries lines before it calls a state a soft lock. Both files are this lane's, so both harness asks are answered here.
The Company Town lock on seed 1000171 stays: a line two actions deep wins it, and the harness's Taunt plant falls to
the same lines, so it waits on ask `A1-plant-two-deep`. The verifier's findings 3, 4 and 6 to 10 are mended, each with
a regression test. Finding 5 (The Offer's upside) is left to A3's tuning.

## What I changed, by the verifier's findings

1. **The Company Town, seed 1000171** (finding 1). I replayed the first-time player's run (scratch `probes/town.ts`,
   `probes/branch.ts`).
   - Turn 1 played both Braces and Blowdown and laid nothing. Turn 2 holds two Cinders and two Headbutts.
   - The strongest player then lays both Headbutts and both Cinders. The Cinders fill flatcars 4 and 5 as dead cars for
     the rest of the fight, and it loses.
   - Lines win from that turn-2 state. A Headbutt at the Town, then "End turn and highball", wins with 10 health. A
     Headbutt, then a Cinder laid on flatcar 1, 2 or 4, wins with 8 to 23. From the fight's start the strongest player
     wins with 5.
   - So the fault is the player's, not the rules'. No line of one forced action wins, and lines two actions deep also
     win the harness's own Taunt plant (below). Ask `A1-plant-two-deep`; open item 1.
2. **The heal misread and the Hangman's locks** (finding 2; asks `A1-pass-read-as-heal`, `A1-hook-car-blind`). Both
   asks name `sim/` files. `yard/packages/sim/**` is the gameplay lane's in `yard/harness/run/lanes.ts`, and neither
   file is on `check-files.txt`, so a harness stage could not have written them. I mended both and answered both asks.
   - `sim/src/fight-ends-read.ts` `playFightBy`: every health move of a step now goes to the turn the step began in. The
     new turn's counts are read after the whole step, so a train's pass (or a bleed, or a turn-start hook) is already in
     them.
   - `sim/src/soft-lock.ts` `triedLines`, called by `playOn` before a soft lock: for each foe, the strongest player with
     every aimed play turned on that foe while it stands; then each first action the state allows, followed by the
     strongest player. A line that wins makes the state no trap, listed with the line it took.
   - Openings two actions deep would also clear the Town. But they win the Taunt plant on the scaffold's dev seed
     1000003 ("play Scaffold Strike #1", "play Scaffold Strike #5", then a win in 4 turns: the hero at 49 against a
     Dummy at 30). `harness/test/fight-ends.test.ts` "fails Taunt ..." then failed, so the lines stop at one action.
   - Read again with the gate's players (scratch `probes/traps.ts`): seeds 1000052 and 1000192 are won by a Headbutt
     at the engine first, then the strongest player's own play. Seeds 1000010 and 1000115 are lost positions, lost
     from the fight's start too. Seed 1000171 is still a soft lock.
3. **The damage preview and a marked lay** (finding 3, LN446).
   - `game/content/words.ts` sets core `Words.plainEnd`: "if you end the turn with no lay or highball". On a turn that
     can end more than one way, the Incoming line now says which end its numbers are for.
   - Test `game/test/payload.test.ts`, "the damage preview and the end of the turn it is read for (LN446)". On the
     Company Town's turn 2, the line names the plain end, and the plain end lands the number shown. An end that lays a
     Brace lands what core `forecastTurn` gives for that payload, which is less.
   - The page half: this game's client and the shell draw no after-Block number. `grep` finds no reader of `incoming`
     in `game/client` or `yard/packages/shell/src`. The heart tag the verifier names is the first game's client
     (`packages/client`), so I filed no ask.
4. **The Offer and the shop's removal at the deck's edge** (finding 4).
   - `game/mechanics/train/runstate.ts` `offerable` now reads core `removableAt`, so The Offer never takes the deck's
     last attack.
   - `train.offer` in `game/bible/rules.json` gets an `edge`: The Offer also refuses junk that the removal would take.
   - Test `game/test/runstate.test.ts`, "leaves Hard's junk and the deck's last attack off The Offer, as the shop's
     removal does". It fails without the mend: the last Headbutt was offered, and taken.
5. **The Offer is mostly upside** (finding 5, LN325). Not changed; open item 2. LN325 and LN541 are read by A3's and
   A4's fixers. The verifier names it tuning for A3 and A6.
6. **Rule sentences held to play** (finding 6, L52). New tests in `game/test/words.test.ts` read three more rules'
   orders off the module's own play:
   - `train.run`: the pass fires flatcars 1, 2, 3 in that order. The sentence says "from flatcar 1 to the last". The
     verifier's break rules-drift-both now fails here.
   - `train.sit-out`: at Drag 1 the rear car sits out.
   - `train.whistle`: cards laid on 2 and 1 fire 1 then 2.
7. **The Offer's junk refusal** (finding 7). The test in item 4 adds Hard's junk to the deck and checks it is not
   offered.
8. **Promise 21's rule and example** (finding 8). The train states `train.berth`: "A Berth's card starts each fight on
   top of your draw pile. After your first draw it couples free on its flatcar, so its car runs in the fight's first
   pass." It is in `rules.json` as `exact`, with the example `berth-turn-one` (`game/examples/train.ts`).
   - In that example a Coal Shovel is shuffled to the bottom. It starts on top, couples free on flatcar 2, and its car
     makes Heat on turn 1, at full energy.
   - Promise 21 now names the rule and the example. The earlier test in `module.test.ts` stays.
   - The rule says "first pass", not "turn 1": promise 15's scan (`game/test/game.test.ts`) refuses a rule that names a
     turn's number.
9. **A promise's twice example** (finding 9). Test `game/test/rules-file.test.ts`, "names, on each promise a stacking
   rule keeps, the example that plays that rule twice". The verifier's break rules-drop-example now fails it.
   - It is the game's test, not core's `rulesFileFaults`. Beast's promises 7 and 12 and delve's 25 and 33 name a
     `stacks` rule without its twice example, so a core rule would break two other games.
10. **Three sentences** (finding 10, L102).
    - `train.again`: "A card fires a given car at most once in a chain. A chain is all that follows from one car
      firing, one card you play, or one car leaving."
    - `train.coupled`: "A coupled card stays on the train and out of your draw until the fight ends or its car leaves
      the train. It goes back into your deck when the fight ends."
    - The Ear Tag: "It never leaves your deck. Can't be played; lay it for 1 as a dead car. Your lot number from the
      yards." "Hard's price:" is gone. Its test now also refuses that phrase.

`node games/last-train/bible/sync-rules.ts` wrote the module sentences into `rules.json`, and `--check` says it is in
step. No card, fitting, foe or place was added, renamed or dropped, so the art handoff was not written again. No file
shrank. No owner's number moved.

## The promises: rule, example, test

Each example runs in `game/test/examples.test.ts`, whose test titles name its rules and promises. A promise with no rule
is shown by the test named.

| # | Rules | Examples | Test |
|---|---|---|---|
| 1 (LN214) | train.lay | play-or-lay, lay-floor | examples.test.ts |
| 2 | train.lay, train.whistle | marked-until-whistle | examples.test.ts |
| 3 | train.whistle | whistle-order | examples.test.ts; words.test.ts (sentence) |
| 4 (LN218) | train.coupled | coupled-out-of-draw, couple-twice | examples.test.ts; rules-file.test.ts (twice) |
| 5 (LN215) | train.run | run-order, drawn-into-hand | examples.test.ts; words.test.ts (sentence) |
| 6 | train.sit-out | boarder-sits, drag-two | examples.test.ts; words.test.ts (sentence) |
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
| 21 | train.berth | berth-turn-one | examples.test.ts; module.test.ts "promise 21: ..." |
| 22 | train.cars, train.pick-up-cap | pick-up, pick-up-cap | examples.test.ts |
| 23 | train.back-car | back-car-taken, back-car-home | examples.test.ts |
| 24 | train.offer | offer-pays | examples.test.ts; runstate.test.ts (the deck's edge) |

## The three measures

- **Sibling edges.** The verifier found one zone the builders left out: the run's deck, which The Offer and the
  shop's removal both take a card from. Both now read one rule (`removableAt`). They part only on junk that can leave,
  which the removal takes and The Offer does not, and `train.offer`'s `edge` says why. The seven zones the builders
  listed are unchanged.
- **The second use against the first** (`stack.second-use`). Unchanged: in couple-twice the share of the deck drawn
  each turn rises +0.056, then +0.069. The second use is worth at least the first. Promise 4 must now name couple-twice
  (finding 9).
- **The fizzle share** (`fizzle.share`). Not counted again: no act's rule changed this round. The builders' count
  stands: 1,184 of 26,811 act resolutions did nothing (4.4%), over 48 Hard runs, read through the real `step` with a
  hook on the act interpreter.

## Verification

On the lane with this seat's changes:

- `tsc` is clean on `game/`, `game/client`, `game/client/test` and `sim/`.
- Run in the lane: `mechanic.contract` (6), `engine.promise-examples` (24), `engine.text-from-data` (63),
  `engine.player-text-words` (238) and `content.owner-numbers` all pass.
- Every new test fails without its mend. I checked each by undoing the mend in place: the misread, the tried lines,
  The Offer's edge, the plain end, and the twice guard. The sentence tests fail on the verifier's sentence breaks by
  their regexes.
- The harness's soft-lock tests (`harness/test/fight-ends.test.ts`, `ia-holds.test.ts`): 21 pass. Both the scaffold
  pass and the Taunt plant still hold.
- `sim/test` fight-ends, soft-lock, lost-not-locked, stall and boss-probe: 23 pass.
- The game's fast tests pass: 30 files, 516 tests (scratch `game-tests2.log`). The first run found three tests my
  changes broke, all mended:
  - promise 15's scan caught "turn 1" in `train.berth`;
  - `probes-t5.test.ts` finding 6 found the Incoming line before the highball action;
  - and the same scan's break test.
- The client suite: 248 of 249 pass at load 150 to 195. The sweep sample timed out at 300 s, then passed alone.
- `sim/test`: 610 of 617 pass at load 150 to 195. The 7 that failed are timeouts in tests whose code reaches neither
  changed file: vocab-tier0, pools, won-outranks-open, harness-books R27, runlog-read (2) and damage-census (1,200 s).
  - Run again alone at load 30 to 55: 4 of the 5 files pass.
  - runlog-read's "a measured disagreement is the mean over several futures" still overruns its 60 s, at 108 s.
- `pnpm play --game last-train --example berth-turn-one` shows the Shovel on flatcar 2, Heat 2 and four Braces in hand.
- The gate's first-time player's arm, read again because its reading changed (LN378), with the gate's players and
  settings: p4 prior, its 5-times-wide twin, the first-time player, Hard, 30 dev runs, the cap 100 (scratch
  `probes/traps30.ts`, `traps30.out`, 299 s).
  - At the head, 30 fights were not won: 5 soft locks, 8 lost positions and 17 won from there.
  - On the lane, 1 soft lock (the Town, 1000171), 10 lost positions (with 1000010 and 1000115) and 19 won from there
    (two by a tried line, 1000052 and 1000192).
  - The 200 strongest-player runs and their long fights are read through no changed code, apart from the reasons'
    words, so they were not run again.

## Decisions

- **The two harness asks were mended and answered here.** The alternative was to wait for the harness. Evidence: both
  files are `yard/packages/sim/**`, the gameplay lane's in `lanes.ts`, and not on `check-files.txt`. To overrule:
  `pnpm yard ask --game last-train --assign A1-hook-car-blind --stage <harness stage>` and revert `triedLines`.
- **The tried lines stop at one forced action.** The alternative was two actions, which clears the Town but breaks the
  harness's Taunt plant test. Evidence: the plant on dev seed 1000003 is won by two Strikes. To overrule: the harness
  makes the plant a truer lock (ask `A1-plant-two-deep`), then two-action openings go into `triedLines`.
- **The Town's lock is the player's, not the rules'.** Evidence: eight lines two actions deep win from turn 2 (scratch
  `probes/branch-1000171.out`). The alternative was a rules mend (models that cost the Town health), unmeasured and
  outside LN154's case. To overrule: name `a2_town` as a rules fault in the next round's work.
- **The plain end is worded, not followed.** The text game words the condition, since the line is drawn before an end
  is chosen. This game's page draws no after-Block number. The alternative was a number per end action. To overrule: an
  ask to the harness for a forecast per end action in the text game's action list.
- **The Offer's price is left to tuning.** Evidence: LN325 and LN541 are read by A3's and A4's fixers, and the verifier
  calls it tuning. To overrule: price it in this stage (`offerPrice` in `runstate.ts`).
- **The stacking promise guard is the game's test, not core's.** Evidence: other games' rules files would fail it. To
  overrule: move it into core's `rulesFileFaults` and mend beast's and delve's files.

## Open

1. **`fights.every-fight-ends`: the Company Town, dev seed 1000171** (`a2_town`, LN154). Lines two actions deep win
   it, so the state is the player's. The reading tries one action deep until the harness's Taunt plant is a truer
   lock. Ask `A1-plant-two-deep`.
2. **The Offer is mostly upside** (verifier finding 5, LN325). It pays 50 scrip for a starter that the shop charges 75
   or more to remove. This is tuning for A3 and A6.

On the base, one line: the shop sells 5 cards at a fight's odds beside a reward's 3, so it offers more cards but not
a different selection (LN538).

## Left

- `sim/test`'s damage census, which timed out at 1,200 s under load, was still running alone when I finished
  (scratch `sim-rerun3.log`). runlog-read's 60 s test overran alone at load 55. Neither reaches the two `sim/` files I
  changed.
- The whole `pnpm game --game last-train` loop was not run. I ran its parts for my paths: the game's tests, the client's
  typecheck and suite, the sim tests and the harness's fight-ends tests.
- The whole gate (`pnpm yard check --stage A1 --game last-train`, 2 h 17 min at the integrator's load) was not run
  again: the stage end runs it.
- Asks `A1-stop-act` and `A1-row-scene-art` (harness), `T7-closing-lines` and `T7-expert-loses` (gameplay, for A4 and
  A6) stay as the integrator left them.
