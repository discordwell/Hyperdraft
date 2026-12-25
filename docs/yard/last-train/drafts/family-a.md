# Family a: the pass

Read `briefs/families.md` first, whole. Yours: `mechanics/train/family/pass.ts`, `foe-words/move.ts`; the engine files run, side, who, whistle, turn, view, forecast, runstate; tests in `test/family/pass.test.ts`. The cards: `rows.sh <your worktree> say:pass`.

What a carriage does in a pass and how often, what the train is made of, and what stops it. 21 words and 2 of the foes'.

## Acts

- **`sitOut {who}`** (Emergency Brake `behind`, Buffalo Gun `self`). Puts the cards named in `s.resting`, each once; the pass already skips them and tells `rest` (`run.ts` `rests`), and a destroyed carriage forgets it. The rule is the contract's: the pass under way if its own turn has not come (`d.chain.pass.had`), else nothing more; between passes, and for the carriage itself, the next one. So a Brake that activates twice stops the one behind once, and a Buffalo Gun that is alight still has its second shot now and rests once. GROW's words: "The carriage behind sits out this pass." "It sits out the next pass." A resting carriage still hears, holds, and is activated by others.
- **`tune {who}`** (Tune-Up played). Cards into `s.fight.tuned`, event `tuned` for each that was not upgraded already. It is the card that is remembered, so it stays tuned when it couples again. GROW: "Your front carriage works (two front carriages work) as if upgraded for this fight." `{first: 2}` on the plus. The words of a tuned carriage on the train must be the upgraded ones: see view, below.
- **`copy {who, n}`** (Copycow played). `port.copies(card, n)` for the card on each carriage named, at its printed tier, for this fight. No carriage: nothing. With a hand full they go to the discard pile, as core does.
- **`drag {n | "none"}`** (Sand the Rails, two of the run's debts). More goes through `layDrag` (`foe-words/first.ts`), which lets the first so many of a fight slip where `dragSlips` holds. Less goes no lower than 0. Tell what came off with `eased` (n), and nothing if none did.

## Counts

- **`ownRepeats`** (Switchback, Crankshaft): `turn.acted[card] - 1`, never under 0. **`frontRepeats`** (Crankshaft played): the same of the front carriage, 0 with none. **`itsFires`** (Friction): `turn.acted[about.card]`.
- Crankshaft is `doubles`: "Each time it repeats this turn, the damage doubles." Its cows are in the number before it doubles.
- **`cars`**: `loadedCars` (a card laid this turn stands there). **`full`**: 1 when every flatcar is loaded. **`atBack`**: 1 for the back coupled carriage (the one that acts, not a laid card).
- What they grow with (`grows`): cars, full: `cars`; the three of repeats: `repeats`.

## Heard

- **`repeat`** "a carriage repeats" (`which.who` through `aCarriage`). **`turnStart`** opens "as your turn starts"; with `first: 1, inFight` "as your first turn starts". **`turnEnd`** opens "at the end of your turn". All three are told already.

## What holds

- **`alightTimes`**, **`worksBoarded`**, **`morePasses`**, **`noWideOpen`**, **`dragSlips`**, **`mirror`**, **`tuned`**: the engine asks for each; you write the row, and prove each in play.
- `mirror` (Copycow coupled): its side is the one ahead's, its own cows and its own place ("ahead" is then read from where Copycow stands). Two Copycows in a row go through both. The front one does nothing. With `mirror`, what the one ahead hears and holds is Copycow's too, so two of a kind add up as two would.
- **`boxcars`** (Long Siding: "Two empty boxcars ride at the back in every fight. They do nothing, and they take a hit like any carriage."). Only the number of flatcars is wired (`runstate.ts` `fightFlatcars`). What I would build: a junk card kind of its own beside the Cinder (`content/keys.ts` `BOXCAR`, its definition in `mechanics/train/cards.ts`, not in `CARD_KEYS`, never offered), made for the fight as the Cinder is and coupled on the last n flatcars in the module's `init` (before any turn, unheard), a dead carriage: foes name it and hit it, it counts as loaded, its loss is heard like any other. It never leaves for the hand or a pile: let `port.toDiscard` and `port.toHand` send it to the exhausted pile, so no rule needs an `if`, and the hook too. The event `loose` says "goes to your discard pile": give it its own words. The page draws a card's picture on its flatcar: see what it does for a kind with none (the Cinder has one) and make it whole; list the picture as wanted.

## The foes'

- **`freeze:<car>`** (the Cold Front, "freezes the carriage you coupled last: it sits out the next pass"): the car named goes into `resting`, event `freeze`; `names` brackets it. The forecast reads it as `rests` already.
- **`turn`** (the Turntable, "turns your train end for end"): flatcar f becomes N + 1 - f for `cars`, `boarders`, `holds`, empty places too; `order` stays. Event `turned` with the carriages. The foes' later words of that turn read `turn.lineup`, so they still mean the carriages they named.

## View and forecast

- `FlatcarView.sits` gains `"rest"` (its card is in `s.resting`), and is no longer `"boarder"` while `worksBoarded` holds. The chip's words: "Sits out: …" in the player's words for each.
- The chip words are read at the card's printed tier (`carWords(game, c.key, c.tier, place)`). They must be at the tier the carriage works at (`side.ts` `worksAt`), and a Copycow's must say what it does now. `trainObserve` is called from `index.ts` `observe`, where a context is at hand. A laid card's words are read the same way.
- `forecast.ts` `sitsOut` lists the carriages Drag stops next pass; the page words that list as Drag. Give the resting ones a list of their own (`rests`), so the page can say why. `client/` is the page's; you only put it in the data.

## Traps

- `resting`, `tuned`, `acted`, `alight`, `cows` are kept by card, `cars`, `boarders`, `holds` by flatcar.
- A repeat is any second activation in the turn, whatever set it off: a Highball's whole pass is repeats.
- `twice {first: n}` counts carriages as they activate; one that rests passes its bell on.
- `turnEnd` may activate (Overtime): its answer is the root of a chain of its own, in a pace that ignores Drag.
- Till the Cows Come Home: more passes in a Highball throw no more Cinders; its Play side ("Highball now, and again for each energy you have left. Spend it all.") is `spend` with a `highball` inside, two built words, and each of those throws its own. Its sentence is the one that needs the card's own words (`own`).
- `morePasses` on a train that empties in the first pass: the second pass still happens, with nobody on it.
