# Family b: the hand

Read `briefs/families.md` first, whole. Yours: `mechanics/train/family/hand.ts`, `foe-words/toll.ts`; the engine files couple, lays, payload, and `family/play.ts`; tests in `test/family/hand.test.ts`. The cards: `rows.sh <your worktree> say:hand`.

What is drawn, kept, lost, brought back and promised; what couples without being laid. 20 words and 4 of the foes'.

## Acts

- **`loseHealth`** (`port.loseHp(n, by)`: her Block is no help, it can fell her, and it is shown as `own` in the forecast's `daisy`). **`heal`** (`port.heal`). **`scrip`**: "gain 12 money" (`port.gainMoney`); the measuring player's copy gives money no price.
- **`discard hand`**: every card, Cinders too (they are discarded, not burned). `took` = how many. **`discard cinder`**: one, then `then`; with none nothing, and `took` 0. Discarded cards were in the hand a lay counted: call `laysCounted(ctx)` (`lays.ts`), so a card laid this turn stays laid.
- **`drawTo`** (Porter): the hand's size read once, then `drawCards(ctx, n - hand, d.chain)`. It counts the hand, so `laysCounted`. As the turn ends it promises the difference.
- **`shuffle`**: `ctx.port.shuffle(); hearShuffles(ctx, d.chain)`. A shuffle is heard before the cards of its draw. An empty discard pile: see what core does and say it.
- **`couple {from, n, times}`** (Spare Parts, Ghost Car, Yardmaster, Loading Dock). The contract says all of it: empty carriages from the front, passing over one with a laid card; `draw`: `port.topCard()` each time, an empty draw pile shuffled first and that heard; `discard`: `port.discarded()`, newest last, so from the end; `lost`: `fight.gone` from the end, only those still in the discard pile, each card once; `hand`: in hand order. Each is `couple` + `settleIn(ctx, card, times, d.chain)`; as your turn starts (`d.chain.how === "run"`) with 0 activations. It stops when the fight is over or no carriage is empty. It is no lay: free, and `laid` counts none.
  - A card off the draw pile is unknown to the player. Push it to `s.blind` where that is set (the forecast sets it): it then does nothing in the reading, shows as "a card from your pile", and the total says it is left out. `topCard` is null in the measuring player's copy: skip.
- **`return {who, to}`** (Spare Parts, Ghost Car, Salvage Hook, Mabel). Only a card that is in the discard pile or the hand comes; one on the hook stays (`s.hook`).
  - To the hand: `port.toHand`, event `returned`; but while your turn is ending and the hand has not gone (`turn.ending !== null && turn.lineup === null`) push it to `s.next.hand`, which `turnStarts` gives back before the draw.
  - To the train: `s.next.back.push({ card, flatcar })`, `flatcar` the one it stood on (`about.flatcar`, or the acting carriage's). `turnStarts` takes it off the piles before the draw and `handDrawn` couples it: built and tested (`test/turn.test.ts`).
- **`next {draw | energy | block | noPass}`**: adds to `s.next`. In your turn it is told once as the turn ends (`whistle.ts` does it); in the foes' turn (`turn.lineup !== null`) tell `later`, `laterEnergy` or `laterBlock` at once. On hearing `fight` it is there on the first turn, so a fitting that says it there gets a sentence of its own in `reference/cards/fittings.ts` where the row's is not GROW's ("Draw 2 more cards on your first turn", "Start each fight with 8 Block").

## Counts, heard, what holds

- **`hand`** (a card being played has left it; Cinders are cards), **`energy`**, **`scrip`** (say "money"), **`health`**. They grow with `hand`, `energy`, `money`, `health`.
- **`cinderDrawn`** "you draw a Cinder"; **`shuffled`** "you shuffle your deck"; **`fight`** opens "as each fight starts"; **`won`** opens "after each fight". All told already; `won` is heard by what is bolted on alone, after every act has stopped.
- **`keepHand`**: Cinders burn all the same. **`handBack`**: wired; the last n played, those still in the discard pile. **`moreEnergy`**: n may be under 0.

## The foes'

- **`bill`** (the Auditor, Pasture Due: "2 damage for each carriage you have loaded"): one hit of n times the loaded carriages, through `port.foeHit`; none with an empty train. **`pack`** (the Hounds: "3 for each Hound still running"): one hit of n times its kind standing, itself among them. **`rob`** (the Bailiff: "takes 8 scrip if any of it reaches you"): only if `turn.reached[String(by)] > 0`; `port.gainMoney(-n)`. **`halve`** (the Cold Front): half your Heat, rounded down, goes; event `halve` with it; it is not spent.
- The intent must say the number that will land where it can: a fight's screen shows "2 for each carriage" and what that is now. See how the Town's word is shown and what `forecast.ts` reads of a `foeHit`.

## Traps

- A draw is one thing: every card of it is in the hand before the first is heard.
- `s.next` is spent in `handDrawn`; core asks for the draw's size (`drawNow`) many times before, so nothing there may write.
- With `keepHand` and a full hand of ten the draw stops at ten, as core does.
- Loading Dock played with cards laid: the laid ones are not in the hand and their carriages are not empty.
- A card coupled off the draw pile that says `atBack`, `coupled` or `lost` acts at once: company.sh with Yardmaster and the Wreckers finds what is wrong.
- Health lost can end the fight inside a side: the contract says what stops.
- `Porter` in the measuring player's copy, whose room has no end and which draws no cards: it must price the draw and not loop.
