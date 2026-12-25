# Family d: the load

Read `briefs/families.md` first, whole. Yours: `mechanics/train/family/load.ts`, `foe-words/wreck.ts`; the engine file `foes.ts`; tests in `test/family/load.test.ts`. The cards: `rows.sh <your worktree> say:load`.

What the train carries and what becomes of it: Heat, Cinders, cows, fires, and the carriages that are destroyed. 19 words and 7 of the foes'.

## Acts

- **`gather {who | "cab"}`** (Round Up, Stampede). Every cow aboard any carriage and in the cab climbs onto the carriage named, those already there apart; with no such carriage, into the cab. Through `climb`, once for the lot, so each cow that climbs is heard (`cowAboard`) once. GROW: "Every cow climbs aboard your front carriage, and it activates." "The cows go back to the cab."
- **`putOut`** (Fire Drill): every fire of the train goes out, event `out` for each, front to back. A carriage alight in the middle of its own turn that puts itself out does not activate again.

## Counts

- **`otherHeatCars`** (`run.heatBy` above 0, this one apart; a card played reads the last pass), **`heatTurn`** (`turn.heat`: your train's and your hand's), **`spentTurn`** (`turn.spent`), **`lostFight`** (`fight.count.lost`), **`lostSelf`** (`fight.lostBy[card]`, by the card, so it lasts while it is off the train), **`lostLately`** (`fight.lately`: since your last turn began to end, this turn's among them), **`burnedFight`** (`fight.count.burned`).
- **`cows`**: those aboard the train, not in the cab, times `cowsCount`. **`cowCars`**: carriages with one aboard. **`cowsThere`**: the cows on the very carriage the act is putting them on (`d.there`), in heads: `cowsCount` counts for damage, never for how many climb.
- Grows with: `heatTurn`, `otherHeatCars` heatMade; `spentTurn` spent; the three of lost: lost; `burnedFight` cinders; the three of cows: cows. Said as `SCALES_SAID` says them.
- With `sharedHerd` every cow is aboard every carriage for what a carriage counts (`cowsOf` does it); `cows` and `cowCars` still count heads where they stand. Settle `cowCars` (Stock Pen: "for each carriage with a cow aboard") under it by the sentence: every cow counts as aboard every carriage, so every carriage counts once there is a cow.

## Heard, and what holds

- **`spent`** "you spend Heat", with `atLeast` "you spend 6 Heat or more at once"; its answer reads `heard`. Condenser: "Whenever you spend Heat, half (two thirds) of it comes back, rounded up": `heat … back` counted by `heard` needs its own words in `heatSays`. Heat that comes back is not made. Its answer spends nothing, so it hears no loop; Steam Curtain and Steam Dome hear the same spend.
- **`cowAboard`** "a cow climbs aboard another carriage" (`which.who` through `aCarriage`).
- **`burnLate`** (read when a carriage is lit), **`fireproof`**, **`spareFires`**, **`sharedHerd`**, **`cowsCount`**: the engine asks for each; rows, and each proved in play.

## The foes'

- **`tip`** (Cow Tippers: "tips the carriage it stands on: destroyed"): `leave(ctx, f, "discard", undefined, "tip")` of the one it stands on; none: nothing. **`cut`** (the Sawyers: "your back carriage falls into the canyon, unless you Highball this turn"): the back one with `"cut"`, nothing if `turn.highballed > 0` (a `clean` one counts, and Wide open). **`kick n`** (the Devil aboard): destroys the carriage he stands on with `"kick"` and he stands on the next ahead; on the front one, or with no carriage, he "throws the brake": a hit of n on Daisy (`port.foeHit`); standing on none, he climbs onto the back one. **`call n`** (the Ramrod, the Wire-Stringer): brings the foe of its `calls` (`port.addFoe`), or with one of that kind standing hits for n.
- The forecast reads `tip`, `cut` and `kick` as a carriage taken. `names` brackets the carriage; `cut`'s must go once she has pulled the lever in the plan, and a kick from the front one brackets nobody. Look at how the page asks (`port.names` on the train as laid).
- Traits: **`mad n`** ("when one falls the other goes mad: +4 Strength"): in `settleFoes`, by how many of its kind stand (`fight.notes`), Strength as it falls, once for each that fell. **`herd {stampede, spared}`** (the Night Herd): felled, event `stampede`, then she loses that much health; left as the only foes standing, the fight is over: `notes["spared"]` grows by `spared`, event `spared`, `port.sendOff` them. The run's side is wired (`index.ts` `closes`: they ride with her). **`calls`**: its badge ("It can whistle up a Fence Rider, one at a time."). `then` (the Devil, aboard) is built: `foes.ts` `standsAgain`, and its test is your pattern.

## Traps

- A loss is heard once by the carriage itself with its cows still counted, then its cows climb, then the others hear it. An answer to `lost` can destroy another: company.sh with the Wreckers finds the order.
- `leave` returns null for a `safe` carriage: `kick` and `tip` then do nothing, and the kicker stays.
- Greener Grass, Udder Destruction and Stampede read what is there before they take it: a count is read as its act begins, so "for each cow … The cows go back" is two acts in that order.
- Calving Season on a train where two carriages have cows: each counts its own, read before any climbs.
- A burned Cinder's count includes those burned in the hand as the turn ends.
- `herd` and "beat every foe": the goal line (`fellToWin`, core) must not tell the player to fell the cattle. The Night Riders are what wins; see how `endsTheFight` says it for a boss.
- A stampede can fell her as the last rider falls: the order is the fall, the health, then whether the fight is won.
- `mad` when both fall to one hit on every foe: nobody is left to go mad.
