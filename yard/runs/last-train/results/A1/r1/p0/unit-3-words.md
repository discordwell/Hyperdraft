# A1 r1 p0: unit-3-words

Stage A1 (rules and engine) of `last-train`, round 1, unit `words` of the architect's plan. Lane: the gameplay lane of
`last-train`. All of it is uncommitted in the lane. Paths are from the lane's root. Short forms: `mechanics/`,
`content/`, `test/` and `client/` are under `yard/games/last-train/`.

**In one line.** The eight word asks to this lane are taken and closed, each with its test. The five stop-act word
functions are worded. Coupling Rod at an end of the train now swaps the two cars nearest it. A rod's "activate both"
now fires the two cars it swapped, wherever they stand.

## What changed

Files: `mechanics/train/words.ts`, `acts.ts`, `payload.ts`, `foes.ts`, `cards.ts` (a comment);
`content/words.ts`, `content/foes.ts`; `test/words.test.ts`, `acts.test.ts`, `foes.test.ts`, `payload.test.ts`.

| Ask | Was | Now |
|---|---|---|
| T7-early-highball-words, T7-highball-cinder | Open Her Up: "Highball now: the whole train runs again and clears the Drag." | "Highball now: your coupled cars run again, the Drag clears, and each throws a Cinder." The highball line with no car coupled: "Highball: no car is coupled to run, and the Drag is gone." |
| T7-early-rod-ends | At an end, the rod swapped nothing and fired one car | At an end it swaps the two cars nearest it and activates both. With one other car it swaps nothing and activates that one (`acts.ts` `swapPair`). The face keeps the owner's words (P8). |
| T7-car-words | A car's chip read its card's face | The chip says what the car does where it stands (`Place`, `placedPart`, `carWords`, over `carNamed` and `swapPair`): "Swap cars 2 and 3. Activate both.", "Only one other carriage, so nothing swaps. Activate car 2.", "No carriage behind it to uncouple." |
| T7-ear-tag-words | "Hard puts it in your deck, and nothing takes it out. Your lot number from the yards. It takes a place in your hand." | "Hard's price: it never leaves your deck. Can't be played; lay it for 1 as a dead car. Your lot number from the yards." (`hardJunkWords`) |
| T7-siding-cap | "Your train has two more flatcars, past the cap of eight. ..." | "Two more flatcars for your train. Draw 1 fewer card each turn." |
| T7-cold-words: end of the turn | "End turn and highball" | "End turn and highball to run the whole train again". "Lay" stays: it is the word on the flatcars' LAY HERE control and in the rules. `read` takes the old and the new words. |
| T7-cold-words: Berth | "Berth on flatcar 2: Brace, for free" | "Brace starts every fight on flatcar 2, for free" |
| T7-cold-words: the Town's builds | "Model" | "Model T-Bone". The story's Town still calls each one a model. |
| T7-cold-words: fittings | "if your cars come in three paints"; "A Cinder burns you for 1."; "Foes in the smoke show their intent." | "Each pass, gain 1 energy if your cars show three or more colours."; "A Cinder you hold at the end of your turn burns you for 1, not 2."; "A foe hidden in smoke still shows its intent." |
| T7-cold-words: intents | "lays 2 Drag"; "boards your rear car, ..."; "hooks your rear car; ... for each card on the hook" | "adds 2 Drag to your train"; "climbs onto your rear car, or the car nearest it"; "takes your rear car off the train, and the Hangman Express gains 3 Strength for each car taken, until the hook car falls" |
| T7-early-named | (the architect added `TrainView.named`) | A test reads it through the real module: no car on turn 1, none on the bite turn, the rear car on the snap turn. |

**The stops' words.** An offer is read as "<name>, for <price>" (protocol `names.ts`), so each name reads whole
before its price:

- A Pick-up: "Pick up the riders and their flatcar" (free). At the cap: "Take the riders' fare" (15 scrip).
- The Offer: "Sell Coal Shovel" (50 scrip), with `gives` saying the card leaves the deck for the run.
- The chart says "one more flatcar", "a fare of 15 scrip", and "sell a card from your deck for scrip".
- The architect's draft price "pays 30 scrip" would have read "for pays 30 scrip".
- Unit chart already calls these functions. `runstate.test.ts` reads the names through `berthOffer` and passes.

**A defect found and mended.** A rod fired the two flatcars it swapped by number. When its first fire was a second
rod's, which swapped again, its next fire landed on whatever stood there then: in the two-rods example, the first rod
itself. "Activate both" now fires the two cars it swapped, wherever they stand. The regression test is in
`acts.test.ts`, and it fails without the fix.

## Checks

- My tests: `acts`, `words`, `foes` and `payload`, 123 pass. The new regression tests fail without their fixes (checked
  by reverting each fix).
- `engine.player-text-words` (238), `engine.text-from-data` (63), `mechanic.contract` (6) and `content.owner-numbers`
  pass. `research.names-list` passes (advisory).
- The client typecheck passes. `client/test/faces.test.tsx` passes with the new Open Her Up face. The longer face
  ("... each throws a Cinder onto your next draw") did not fit at 120 by 176, so the Cinder's destination stays in the
  Couple face and the Highball keyword.
- Text game, seed 7 on Hard: the Ear Tag's face, "adds 2 Drag to your train", and "End turn and highball to run the
  whole train again (2 energy, 2 Cinders)" read as above. Typed in either the old or the new words, the highball is
  taken.
- The game's tests apart from soak and probes: 479 of 481 pass. The two that fail are below.
- The art handoff is written again into `run/` (`pnpm art:handoff --game last-train`). Changes: 7 keys added (`bust.ox`,
  `bust.stoker`, `bust.yokemate`, `scene.a1-close`, `scene.a2-close`, `scene.a2-open`, `scene.a3-open`, all from other
  units' content), none dropped, renamed or reworded. The renamed foe keeps its key `town_model` and its picture.

## Promise table (this unit's share)

| Promise | Rule | Example | Test |
|---|---|---|---|
| 14 (the owner's eight do what his words say) | none (held by a test) | none | `test/acts.test.ts`: "promise 14: Coupling Rod at an end of the train swaps the two cars nearest it and activates both" (front, rear); `test/words.test.ts`: "promise 14: the owner's eight's Coupled faces read his words" |

Unit rules fills the stage's full table.

## Decisions (each reversible)

- **The rod at an end activates two cars.** This was the architect's decision, and it is built.
  - Its effect on balance: at either end the rod activates two cars where it activated one. At the front each of the
    two still keeps its own turn. Two rods side by side now chain further: in promise 7's example the shovel fires three
    times (6 Heat) where it fired twice.
  - To overrule: in `swapPair`, return `[near, null]` for a car on one side only.
- **"Activate both" fires the two cars swapped, wherever they stand.**
  - The alternative: by flatcar number. Then a nested swap can make a rod fire itself.
  - To overrule: fire `[a, b]` by flatcar in `acts.ts`.
- **Open Her Up's face leaves where the Cinder lands to its Couple sentence and the keyword.** The full sentence does
  not fit the hand's card (faces test). To overrule: the longer face, with a wider card from the client.
- **The end of the turn keeps "lay" and "highball", and adds what a highball does.** Both words are on controls (LAY
  HERE, HIGHBALL), and WORDS.md makes a control's word the game's own.
  - The alternative: the readers' "put Headbutt on flatcar 1 and run the train again".
  - To overrule: `HIGHBALL_WORDS` in `payload.ts`.
- **The Town's model is "Model T-Bone"**: a Model T and a T-bone (LN211). It keeps the story's "model" and the
  "models built" count.
  - The alternative: a new name such as "Cowpactor", with the generic word changed everywhere.
  - To overrule: `FOES.town_model.name`.
- **"colours"** is spelled British, as "Armour Plate" is.

## Open

1. `test/run.test.ts` (unit rules' file): "promise 7: two Coupling Rods side by side end" and "under chain: loop ..."
   still expect the old rule. Under the rod-ends rule the second rod, fired onto the front car, swaps the two cars
   nearest it.
   - The new values: fired `[1, 2, 1, 2, 2, 4]`, cars `{1: 3, 2: 1, 3: 2, 4: 4}`, Heat 6, repeats 3.
   - The old values: `[1, 1, 3, 2, 4]`, `{1: 3, 2: 2, 3: 1, 4: 4}`, 4, 2.
   - The break under `chain: none` still fails, as it should.
2. `client/test/fight.test.tsx` (unit client's file): the two tests waiting on T7-car-words now run, because
   `carWords` exists, and they fail.
   - `client/table.tsx`'s stand-in still reads a marked card's face. It should read `words.ts` `carWords(game, key, tier,
     { flatcar, coupled })`.
   - The front-case test expects "No carriage ahead of it, so nothing swaps. Activate car 2." Rod on flatcar 1 beside
     Brace alone now reads "Only one other carriage, so nothing swaps. Activate car 2."
   - The Ear Tag tests that waited on `hardJunkWords` run and pass.
3. `mechanics/types.ts` (unit chart's file): the doc line of `swap` says only "the cars either side of this one". It
   wants "or, at an end of the train, the two nearest it".
4. `mechanics/train/run.ts` (unit rules' file): a car's `fire` line names the flatcar it started its fire on. When a
   nested swap moves the firing rod, the line names the old flatcar ("Car 2 fires." while it stands on 3). This was
   already possible, and rod chains at the ends make it more common.

## Left

- Unit rules: the promise 7 numbers in `test/run.test.ts`, and the `fire` line in `run.ts` after a nested swap.
- Unit client: switch the car-words stand-in to `carWords`, and change the front-case test's expected words.
- Unit chart: the `swap` doc line in `mechanics/types.ts`.
- A6: read the rod's new strength at the train's ends.
