# Family c: the guard

Read `briefs/families.md` first, whole. Yours: `mechanics/train/family/guard.ts`, `foe-words/{hurt,cars,first}.ts`; the engine files hits, strike, holds, aim; tests in `test/family/guard.test.ts`. The cards: `rows.sh <your worktree> say:guard`.

The foes' hits and what stands against them, and what a foe is marked with. 24 words and 3 of the foes'. This family has the most engine to write: the order of a foe's hit is the heart of it. Do that first.

## A foe's hit, in this order (the contract says it; `hits.ts` does it)

`carHit` is core's step before Block, `hitLanded` the one after. Today: Block, then the carriage named takes up to `hold` (10) and is destroyed, then Daisy.

1. `noHits` holds: nothing is dealt, no Block goes, nothing is destroyed. It is a hit all the same: `foeHits` counts it, `struck` and `foeHits` are heard.
2. `softer`: the foes' turn's first hit lands n less (`turn.used` keeps it, by the rule's key).
3. The carriage it names (`foesCar`). `decoy` stands in for it, and it does so inside `foesCar`, so the brackets, the boardings and the fires follow too; not for `mine`, the carriage the foe stands on.
4. Her Block.
5. What gets past: `saves` first (whatever the hit was aimed at). That carriage is destroyed (`leave`, event `saved` in place of `loose`), the hit deals nothing and no Block is lost; with `rest`, a `noHits` till her next turn is left in `s.lasting`. The front one of two.
6. The carriage named: `takesAll` takes the whole and is destroyed (`to: "hand"`: the card to the hand); `safe` takes its part and stays; `holds n` adds what it takes to `fight.worn[card]` and is destroyed once that is n, the rest going on to Daisy; otherwise up to `carHolds` (10 without one). A foe's hit with the word `through` (Model Two): what the carriage can't hold goes on to the next one behind, each taking its part, and then to Daisy.
7. Daisy takes the rest.
8. It has landed: `stopped` if Block took it all, `struck` if it named a carriage that was there (about its card, flatcar, the foe), `foeHits`. Each through `happens`, in the foes' turn, on `newChain("hand")`.

`turn.reached` (what of a foe's hits got to her) is read by `rob`: keep it right through all of this. `HitAnswer`'s `pass` is what Block and she share. A foe can fall to an answer in the middle of its own two hits (Barbed Wire against "15, twice"): see what core does with the second, and make the forecast say it.

## Acts

- **`rattle {n, to}`** as `flag` is (`port.rattle`): "Rattle a foe for 1". Rattled is a quarter less from its hits; it counts down as Flagged does. The status and its port are there; the word is not in the rules a player can look up: add `train.rattled` beside Flagged's (`rulebook.ts`, `rules.json`), and its row in `wiki/terms.ts`. Flag and Rattle in one sentence with a hit say "the foe".
- **`strength {n, to}`** (`port.strength`; "Every foe gains 1 Strength."), n may be under 0.
- **`throwOff {to}`**: each foe meant that stands on a carriage is off it (`s.boarders`), event `off` (flatcar, foe). It then stands on none: "the carriage it stands on" is nobody, its hit lands on Daisy, and its next `board` climbs again.

## Counts, heard

- **`blockCars`** (`run.blockBy` above 0), **`wallCars`** (coupled carriages whose side in force has a `block` act anywhere in it: `sideOf`, so a tuned one and a Copycow count for what they do now), **`flagged`** and **`goesForTrain`** (1 or 0 of the act's foe: `targetOf(ctx, d)`; `port.names(foe).length > 0`), **`foeHits`** (`fight.count.foeHits`). Grows with: `blockCars` walls, `wallCars` cars, `foeHits` hurt.
- **`foeHits`** "a foe hits", **`struck`** "a foe hits a carriage", **`boarded`** "a foe climbs aboard a carriage" (told in `first.ts` `board` once it has: about the card, the flatcar, the foe, on `newChain("hand")`; the carriage boarded hears it, `hear.ts` lets it), **`felled`** "a foe falls" (told already, in `strike`). Barbed Wire hears two of them as one: "A foe that climbs aboard a carriage, or hits one, takes 7 damage."
- GROW's "takes n damage" of a foe heard: `hit` with `to: "heard"`. Get that sentence out of `hit`'s own words if you can (`family/base.ts` is not yours: a line there is a change you list), else the card's own.

## What holds

`moreBlock` (each gain, not each point), `keepBlock` (no n: all of it; the best one counts), `blockToHeat` (before any is kept; `hits.ts` does it already, and it counts as Heat made), `noHits`, `softer`, `takesAll`, `holds`, `carHolds`, `decoy`, `saves`, `safe` (`leave` asks it already; `boardsAt` must skip a safe carriage), `seeTwo` (only tells the page: `view.seesTwo` is wired).

## The foes'

- **`air`** (Vultures): the hit of a card from the hand deals half, rounded down; carriages and fittings deal it whole. In `strike.ts`: the card's number is halved, and then core makes it more on a Flagged foe. The page's numbers come from the engine, so they follow.
- **`pricks n`** (the Fence): each hit it takes, the one that fells it too: event `prick` (foe; n), then `port.loseHp(n, by)`. It can fell Daisy in the middle of a card.
- **`through`** on an attack: "and what it can't hold goes on into the next".

## One thing that is not a word

The measuring player never ends a fight its Block meets whole: a train that stops every hit reads as already won, and it passes turn after turn (turn 745 seen). `value.ts` `blockShare` is capped at 1. Cap it a little under (0.9 to 0.95), in one commit of its own, with the test "a player behind a train that meets every hit still fells the foe", and say so in your result: it moves the measuring player, so the numbers measured before are not comparable.

## Traps

- `carHit` writes. A preview that needs it runs on a copy of the fight.
- `boarders` is by flatcar; a boarder whose carriage is destroyed is on none.
- In the foes' turn a carriage is named as the turn began (`turn.lineup`): a second hit on "your back carriage" after the first took it finds nobody and lands on Daisy. A `decoy` that stands takes every one of them; when it goes, the name means what it meant.
- `takesAll` with `safe`: it takes all and stays. `holds` with `takesAll`: takes all, and is destroyed once it has taken n.
- `noHits` from Holy Cow lasts "until your next turn": `till: "nextTurn"`.
- Two `saves` on one train and a foe that hits twice: one carriage a hit.
- A hit of 0 (all of it softened) is still a hit, and Block "stops" nothing.
