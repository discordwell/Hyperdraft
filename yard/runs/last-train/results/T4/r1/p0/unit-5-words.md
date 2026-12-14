# T4 r1 p0 unit-5-words: the cards' words and what they grow with

The lane is `yard-trunk-lanes/last-train/gameplay`. Every path below is from its root. Nothing is committed.

## What I wrote

| Path | What it is |
|---|---|
| `yard/games/last-train/mechanics/train/words.ts` | `cardWords` (the module's `cardText`): both faces from the card's acts at its tier, read through `data.ts` `cardData`. `faceWords`, `dataWords` and `cinderWords` are the pure renderers. `rulesAt` and `trainRules`: 19 rules covering 3.1 to 3.9 and LN286's three, with the tuning's numbers and arms. `TRAIN_TELLS` and `trainTell`: a line for each train event. `trainObserve` and `trainNarrate`: each flatcar with its card, paint and chip, sit-outs said as such, Heat, Drag, the hook's cards and the Town's models. `fittingWords`: the 15 fittings. |
| `yard/games/last-train/mechanics/train/scales.ts` | `dataScales` and `trainScales`: the counts read from the card's acts at both faces and tiers, nested acts included, in `SCALE_COUNTS`' words. |
| `yard/games/last-train/test/words.test.ts` | 23 tests. |
| `yard/games/last-train/test/scales.test.ts` | 13 tests. |

## How the words read

- A card reads "Play: ... Couple: ...". A card whose two faces do the same says it once, as "Play or couple: ..." (Runaway Boiler and Whistle Stop).
- Played faces say "fire" and "car", as section 4's table words them. On Coupled faces, acts on the train and the listeners say "activate" and "carriage", the owner's words. So his eight come out of the same renderer, and at tier 1 his sentence carries the tier's numbers. Rule `train.cars` says a car is a carriage, and `train.again` says activating fires.
- Each template that makes one of the owner's sentences has a dated comment (2026-12-13, LN216 or LN217).
- The Cinder reads "Can't be played. Lay it for 1: a dead car. Held at the end of your turn, it burns you for 2. Gone when the fight ends." Its numbers come from the train's lay floor and the ash's `burn`. Under fork F2's `stay` arm, the third sentence becomes "Held at the end of your turn, it goes to your discard pile and stays."
- The longest card is 30 words (Scalding Jet, Spark Shower), against the 40 of `cards.words`. No card names a count of turns.

## Evidence

- The two test files: 36 tests pass in 0.25 s.
- `tsc -p games/last-train` shows no error in my files. The errors it does show are in sibling units' half-written files (`content/fights.ts`, `players/decks.ts`, `run.ts`, `ash.test.ts`, `pack.test.ts`).
- I ran four checks in the lane on the pack as it stands. Each verdict is under `scratch/checks/last-train/verdicts/`:
  - `mechanic.scales`: pass, 30 cards examined.
  - `mechanic.scales-said`: pass, 30 cards examined. Nine cards state a count, and every statement agrees with its card's words.
  - `content.card-words`: pass, 64 faces read. The longest is 30 words.
  - `page.look-alike`: pass, 32 kinds read. No look-alike pair.
- `belongs.py check --items` read 129 items: every card at both tiers, the Cinder, the rules at both arms, the fittings and the tell lines. It found 0 hits.

## Promises and breaks

The `promise 14` test holds the owner's eight to his words. At tier 0 the Coupled face equals `OWNER_WORDS` exactly. At tier 1 it is his sentence with the tier's numbers.

Each break runs the same example on a planted copy:

| Break | Caught by |
|---|---|
| An owner word changed: Coal Shovel's Coupled face reads "Gain 2 Heat." | promise 14's example |
| A scaler's statement dropped: Flywheel states nothing | the agreement example, and `mechanic.scales-said` (`scales-missed`) |
| A flat card worded as a scaler: Coal Shovel "for each repeat fire this run" | the agreement example, and `mechanic.scales-said` (`scales-missed`) |
| A scaler's words lose their count: Bellows without "if the car ahead..." | the agreement example, and `mechanic.scales-said` (`scales-stray`) |
| The statement gone from both modules | `mechanic.scales` (`scales-unstated`) |
| Two cards open with the same sentence: Dead Man's Switch opens "Play: Fire your rearmost car." and then sends a card to the discard pile | `page.look-alike`'s `wordsAlike` |
| A card past the word budget: Scalding Jet with Scalded's rule on its face | `content.card-words` |

Every arm in `bible/forks.json` that sets a path was applied through core `setPath`. On each one the words and the statement still agree. Under Ash Hopper's other arm its Coupled face reads "Burn every Cinder in your hand". Under Dining Car's other arm its Coupled face reads "your third card this turn past your hand".

## For the integrator

1. **`index.ts` `cardsOf`** (the module unit's file) should pass `tier: es.run.deck[uid].tier`. Without it, an upgraded car's chip on the train view shows its tier-0 numbers. `trainObserve`'s `cards` record now takes an optional `tier`, so callers that leave it out still compile.
2. **Event names.** The train's events are named in no contract file. `TRAIN_TELLS` words `couple`, `fire`, `loose`, `uncouple`, `hook`, `highball` and `throw`, which `run.ts` and `whistle.ts` emit now. It also words `run`, `boiler`, `drag`, `board`, `pull`, `drop`, `build` and `sendOff` for the foes and the module. An event with no line here gets the chassis's plain line. A `TrainEv` type in `types.ts` would hold the emitters and the tells to one list.
3. **`fittingWords`** takes optional tunings, so Flying Switch's words follow its fork arm. The pack can pass `TRAIN_TUNING` and `ASH_TUNING`.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Played faces say fire and car; Coupled acts on the train say activate and carriage; the rules say both pairs mean the same | One pair on every face | Promise 14 needs his words exactly; section 4 words the Played faces with fire and car | `words.ts` `CAR`, `HEARS`, and `partOf`'s `fire`, `fireAll` and `swap` |
| "Play or couple:" for a card whose faces are the same | Both faces spelled out | Runaway Boiler drops from 30 words to 18 | `dataWords` |
| The Cinder adds "Gone when the fight ends." | The header's three sentences | 3.6 says Cinders are gone when the fight ends; the chassis's junk line said "encounter", a word this game does not use | `cinderWords` |
| A fitting's words leave out where it is bolted on | A "Locomotive:" prefix | The drawn train shows the place (LN222), and fewer words | `fittingWords` |
| A tell line names a car by its flatcar number ("Car 3 fires: 12 damage.") | Names of the card and the foe | `tell` is given no game. Naming them needs the port to pass core `emitMech`'s `say` | `port.ts` `emit` |

## Late notes

As `late-notes.md` stood at my last read: 30 rows, LN209 to LN225 and LN275 to LN290. None was added while I worked.

| Row | | How, or why not |
|---|---|---|
| LN209 | not mine | It is the session's. |
| LN210 | not mine | It is the story's. |
| LN211 | not mine | Names are the pack's. My words are rules text, which carries no pun (VOICE.md). |
| LN212 | not mine | Balance belongs to T5. |
| LN213 | taken | The rule `train.heat` says Heat stays between turns, and `train.cars` says a Pick-up brings a flatcar. |
| LN214 | taken | The rules `train.lay` and `train.coupled` say it: play or lay for the card's cost, never less than 1, and the card stays for the fight. |
| LN215 | taken | The rule `train.run` gives the order, from the locomotive to the caboose. |
| LN216 | taken | The owner's three keep his words exactly, at both tiers (promise 14's example), with dated comments. |
| LN217 | taken | The owner's five, the same way. |
| LN218 | taken | The rule `train.coupled` says a coupled card is out of the draw. |
| LN219 | taken | The rule `train.foes` and the tell lines word what foes do to the train. |
| LN220 | not mine | The bosses are the pack's. |
| LN221 | not mine | It is T6's. |
| LN222 | not mine | It is T6's and T7's. |
| LN223 | not mine | It is a fork's measure. |
| LN224 | not mine | It is the pack's and the forks'. |
| LN225 | not mine | It is the owner's verdict. |
| LN275 | not mine | It is T7's. |
| LN276 | not mine | It is T7's. |
| LN277 | not mine | The races are the pack's. My words name no count of turns (words.test). |
| LN278 | not mine | It is A4's. |
| LN279 | not mine | It is T7's. |
| LN280 | not mine | It is the forks unit's. |
| LN284 | taken | The Berth's words take 6.4's form: on top of the draw pile, coupled free after the first draw. The rule `train.end` says the Town's fall ends the fight. |
| LN285 | taken | The words follow every fork arm: the rules for `carHit` and `chain`, Flying Switch's three arms, and Ash Hopper's and Dining Car's card arms. A test reads every arm in `forks.json`. |
| LN286 | taken | The rules `train.pick-up-cap`, `train.back-car` and `train.offer`. |
| LN287 | not mine | It is T5's. |
| LN288 | not mine | It is T5's. |
| LN289 | not mine | It is T5's. |
| LN290 | not mine | It is T7's. |

## Done

- Built both bodies to their headers, with their tests. The four checks my words feed pass on the pack as it stands.

## Open, worst first

1. The train view's chip shows tier-0 numbers for an upgraded car until `index.ts` `cardsOf` passes the tier (integrator item 1).
2. Ten of the events `TRAIN_TELLS` words are not emitted yet. Seven are guesses for `foes.ts` and the module. Their names may not match what those units emit; an event with no line here gets the chassis's plain line.
3. The module's `rules` is the built arms' text: `index.ts` calls `trainRules()` with no game. A fork arm that changes a rule shows the built arm's words. `rulesAt(t)` gives an arm's words.

## Not done

- I did not run the whole-game loop. Only the integrator runs it.
