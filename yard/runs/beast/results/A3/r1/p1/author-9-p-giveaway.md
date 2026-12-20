# A3 r1 p1: P-giveaway, the Giveaway written

Seat `author-9-p-giveaway`, part P-giveaway of the contract (`run/results/A3/r1/p1/contract.md`), stage A3 (the pool) of
`beast`, round 1. Lane: the gameplay lane of beast (branch `yard/beast/A3`), uncommitted for the stage's end, beside the
other parts' work. Notes: `run/notes/A3-r1p1-author-9-p-giveaway.md`.

My paths, all under `yard/games/beast/`: `mechanics/cage/pool/giveaway.ts`, `mechanics/cage/ops/giveaway.ts`,
`test/pool/giveaway.test.ts`. No other lane file is changed. Every number is a draft number from synthesis 5.9 and 6.

## 1. What is built

**Cards** (`mechanics/cage/pool/giveaway.ts`), each as rendered by core's `cardTextAt` at its base face:

| Key | Rarity | Words |
|---|---|---|
| `give_away` | common | Exhaust up to 1 card from your hand. Draw 2 cards. Put a card from your hand on top of your draw pile, where it waits for your next hand. Quiet. |
| `bargain_bin` | common | Exhaust up to 1 card from your hand. Frighten a thing 4. Frighten it 4 for each card used up this fight. Loud 1. |
| `gift_card` | common | Draw a card. Gain 6 Block. Used up. Quiet. |
| `clear_shelves` | uncommon | Exhaust up to 2 cards from your hand. Gain 8 Block. Quiet. |
| `bars_house` | uncommon | Put up 6 bars. Put up 3 bars for each card used up this fight. Quiet. |
| `warehouse` | rare | Use up your hand; Put Up Bars, Duck and Hello, Everybody! stay. Frighten every loose thing 5 for each card used up this fight. Used up. Loud 3. |
| `giveaway` | rare | For the rest of the fight, frighten every loose thing 3 for each card used up this fight, as it is used up. Frighten every loose thing 2. Used up. Quiet. |
| `bury_tape` | rare | Gain 2 Hype for each card used up this fight. Exhaust up to 1 card from your hand. Draw 2 cards. Used up. Quiet. |

The longest is 31 words, under the `cards.words` line.

**Words** (`mechanics/cage/ops/giveaway.ts`):

- `scareByUsed`, `barsByUsed`, `hypeByUsed` and `scareLooseByUsed` read core's used-up pile. A give-away earlier on the
  same card counts. The card being played does not count itself.
- `giveAll` uses up the hand but its kept cards (port `useUpHand`, synthesis 9.7).
- `giveaway` is a power. Copies add their n (F4).
- A reader that reads none says so (`giveaway:none`).
- Each word has its clause, its worth, what it grows with ("cards used up this fight") and its narration lines.

**Hearing a card used up.** Biggest Giveaway Ever, Gift Bag, The Prize Wheel and Clearance Sale's price hear each card
used up at the `beforeLoud` point of the card that used it up, before that card's noise and run-in:

- the card itself, if it is used up;
- every card the pile gained since the card before it, which are the cards its give-aways took.

So these hear give-aways now, without core's hook (ask `A3-give-choice` part 2). `heard` keeps no card counted twice.

**The count.** `cage.used`, "Used up", is on each fight (mechanic "used up", synthesis 7). It reads the pile. Its
sentence is the synthesis's: "Every card that leaves for the fight counts, and my Giveaway cards read it." It claims
raised by a card and hurts at a card. Its `set` moves cards between the used-up pile and the discard or draw pile, and
moves `heard` with them, so a count set by hand is never heard as cards used up.

**Trophies.** Numbers are in `GIVEAWAY_TROPHIES`. The words come from that data, and each has a worth:

| Trophy | Words | Worth a fight |
|---|---|---|
| Gift Bag | Each time a card is used up, gain 3 Block. | 5.9 |
| Donation Box | When you win a fight, gain 2 prize money for each card used up in it. | 3.3 |
| The Prize Wheel | Each time a card is used up, draw a card. | 9.8 |
| Clearance Sale | A card that counts the cards used up this fight counts each twice. Each card you use up from your hand, not by playing it, costs 2 health, never your last. | 1.0 |

**Leaf value.** With Biggest Giveaway Ever down, a leaf is worth its Fright on each loose thing for the cards the next
hand would use up.

## 2. Tests

`test/pool/giveaway.test.ts`: 38 tests, 36 pass.

- The contract's tests. Every word plays and is said. The trophies have rules and words from data. The spike is in the
  pack.
- Each word on the fake room. Two Biggest Giveaway Ever down give 6 a card (F4).
- A card is heard once. The Prize Wheel draws.
- Clearance Sale doubles the readers. Its price falls on give-aways only and never takes his last health.
- In fixture fights:
  - the synthesis 8.1 spike: six used up, then Bargain Bin gives one more and lands 4 + 28, plus its Loud 1, for 33;
  - Gift Bag hears core's give-away and a played Gift Card;
  - Biggest Giveaway Ever hears itself and each later card;
  - Donation Box pays 2 more on a won fight;
  - the count's read and set, and a set count is not heard.
- Words. Every reader says "for each card used up this fight" at both faces, and the makers do not. Empty the Warehouse
  names the kept cards. Biggest Giveaway Ever and Bury the Tape open with words that no card that stays opens with.
  Trophy words are exact.
- Worth: every card with a cage word and every trophy has a worth above 0. The leaf value rises with the power down.

The two that fail:

1. **"its cards are written at the skeleton's shape"** fails on my two deliberate changes in section 3. It passes once
   the integrator moves the skeleton.
2. **"Empty the Warehouse uses up the hand but its kept cards..."** is the regression test for a defect in P-rules'
   path. `mechanics/cage/port.ts` `useUpHand` calls core `removeFromHand` on each card while Empty the Warehouse is
   still resolving, and core throws "removeFromHand: card N is still resolving". So the card cannot be played in a real
   fight. It also stops `page.look-alike`, which threw on it. The mend is one line: call `toExhausted(es, uid)` alone,
   because core's `move` takes the card from the hand.

Checks run in the lane:

| Check | Result |
|---|---|
| `content.card-words` | pass, 246 faces |
| `engine.text-from-data` | pass |
| `engine.player-text-words` | pass |
| `mechanic.scales` | pass |
| `mechanic.contract` | pass |
| `mechanic.scales-said` | fails only on other parts' cards (Going Live, Live Stream, Superfan, Ringing Ears, Contagious, Domino Effect) |
| `page.look-alike` | threw on the port defect above |

`tsc` is clean on my three files and what they import.

## 3. Changes to the skeleton's shape, for the integrator

The skeleton is the contract's file, so I report these instead of editing it.

- **Bury the Tape.** The skeleton's face is `giveAway 1, draw 3, topdeck 1, hypeByUsed 2`. It said itself in 43 words,
  over `cards.words`, and it was the only card in the pack that failed `content.card-words`. Its opening was also the
  same as Give It Away's and Bargain Bin's, which stay. Built: `hypeByUsed 2, giveAway 1, draw 2`, and `draw 3` at the
  better face, at 24 words. Drawing 2 leaves the same hand this turn, with no card put back. Its Hype now reads the
  count before its own give-away.
  - Skeleton: `base`/`better` become `["hypeByUsed", "giveAway", "draw"]`.
- **Biggest Giveaway Ever.** Its rule now leads its face, as a power's does (words.ts: "a power's rule leads its face").
  Led by its floor, it opened "Frighten every loose thing #.", as do Bump in the Night, Hello, Everybody!, Peer Pressure,
  The Big Reveal and Mosh Pit, which all stay.
  - Skeleton: `base`/`better` become `["giveaway", "scareLoose"]`.

## 4. Needs in other parts' paths

1. **P-rules, `mechanics/cage/port.ts` `useUpHand`.** Remove the `removeFromHand` call (section 2). This is the worst
   item: Empty the Warehouse cannot be played, and checks that play every card throw.
2. **`mechanics/cage/counts.ts` and `test/counts.test.ts`.** `CORE_MECHANICS` needs "used up", the used-up count's
   mechanic (synthesis 7, 11). The test's `CAGE_COUNT_IDS` equality also needs the families' counts.
3. **`mechanics/cage/index.ts` `run.close`.** The `paid` event's n adds Donation Box's money (`more`) into the cells'
   pay, while its line says "each pays the square of its head count". With Donation Box held, the line's numbers do
   not add up. Emit `paid` with the cells' pay alone and add `more` to the gold. The family already says its own line
   (`giveaway:donation`).
4. **`mechanics/cage/words.ts` `MORE`.** Add `barsByUsed` (floor `bars`) and `scareByUsed` (floor `scare`), each with
   "for each card used up this fight". Bars on the House would then open "Put up # bars, and # more for each card used
   up this fight.", and it would no longer open the same way as Squeeze In and Help Me Out, which are used up. The
   scales-said phrase stays in the words.
5. **`mechanics/cage/value.ts`.** Export `A_FIGHT`, so the family's worth sizes read it in place of copying its
   numbers (turns 3, loose 1.5, card 5, the half of decks that build).

## 5. Asks

- **Filed to graphics** (`run/asks.jsonl`), one for each card's picture and animation:
  - `A3-card-give-away`
  - `A3-card-bargain-bin`
  - `A3-card-gift-card`
  - `A3-card-clear-shelves`
  - `A3-card-bars-house`
  - `A3-card-warehouse`
  - `A3-card-giveaway`
  - `A3-card-bury-tape`
- **Filed to graphics:** `A3-used-up-hover`. The Used up pile is already drawn with its number. Its hover should say
  what reads it (LN172, TT-0.6).
- **`A3-give-choice` (open, to harness).**
  - Part 2, a module hearing a card used up from the hand, is no longer needed by the Giveaway: the family hears the
    pile's gain at the card's `beforeLoud`.
  - Parts 1 (the search gives cards away by choice) and 3 (core's give-away skips kept cards) are still needed.
- **`A3-used-words` (open, to harness).** Core still says "Exhaust up to 1 card from your hand".
- **`T5-second-route`.** The integrator's, as the contract says. Not answered or declined here.

## 6. Art handoff

Written again (`pnpm art:handoff --game beast`, from the lane into `run/art-handoff.json` and `run/art-handoff.md`).
The change list since the handoff of 06:59 adds 110 keys across every part. Mine are:

- cards: `card.beast_give_away`, `card.beast_bargain_bin`, `card.beast_gift_card`, `card.beast_clear_shelves`,
  `card.beast_bars_house`, `card.beast_warehouse`, `card.beast_giveaway`, `card.beast_bury_tape`;
- trophies, whose relics P-trophies wrote: `relic.beast_gift_bag`, `relic.beast_donation_box`,
  `relic.beast_prize_wheel`, `relic.beast_clearance`.

## 7. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The trophies and the power hear give-aways from the pile's gain at the card's `beforeLoud` | wait for core's hook (`A3-give-choice` 2) | fixture test: Gift Bag hears core's give-away; the hook would add nothing the family lacks | remove `given` in `hear` |
| A used-up card is heard as it is played, before its noise, so Biggest Giveaway Ever hears itself | hear it once it reaches the pile; a power that skips itself | its Fright lands before the run-in (promise 3); "each card used up" includes itself | count `self` only when `card.kind` is not the power's |
| Readers read the pile and not the card being played | count the card itself | synthesis 8.1: "Empty the Warehouse with four in hand: 11 used up" is 7 + 4 | add `self` in `usedOf` |
| Clearance Sale's price falls on give-aways only and never takes the last health | every card used up; a price that can end the run | the synthesis's "from your hand" beside Gift Bag's "a card is used up"; promise 19's forfeit never takes the last health | charge `now`, not `given`, in `hear` |
| Clearance Sale doubles the cards that read the count and Biggest Giveaway Ever, not the trophies | double Gift Bag, Wheel and Donation Box too | its words: "a card that counts" | apply `times` in the trophies |
| Bury the Tape and Biggest Giveaway Ever change shape (section 3) | keep the skeleton's | `content.card-words` failed at 43 words; look-alike pairs | restore the skeleton's faces |
| Gift Card keeps its draw first, which is look-alike with Check the Locks and Encore | Block first | Block first is look-alike with Take Cover, Duck and Lean on It; no order of its two words opens alone, and the true-text judge chose the draw | add a third word, or tell it apart by its picture |
| Empty the Warehouse's words name the kept cards that stay | "use up your hand" | the port keeps kept cards (9.7, LN153), so "your hand" alone is false (L52) | change `text` `giveAll` |
| The trophies' worths use value.ts's convention that half of decks build for a count, at two cards used up a turn in a built deck (the spike's six by turn 3) | size on a plain deck | the Biscuit Tin is priced the same way (`A_FIGHT.reader`). The Prize Wheel reads 9.8 and Gift Bag 5.9, against the Biscuit Tin's 1.3 and Party Popper's 3.1, so the census should read whether they are always taken (LN323, L34) | change `USED` in ops/giveaway.ts |
| The used-up count's `set` moves real cards between piles | a family offset the readers add | counts.ts: a `set` changes the state as a card or rule would | change `setUsed` |

## 8. Open, worst first

1. Empty the Warehouse cannot be played in a fight until `port.ts` `useUpHand` is mended (section 4.1). This also stops
   the fire census and every check that plays the pack.
2. The skeleton does not match Bury the Tape and Biggest Giveaway Ever until the integrator moves it (section 3).
3. The measuring player never gives a card away by choice (`A3-give-choice` 1). The Giveaway's dud census, routes and
   growth readings are untrusted until it does (LN90).
4. Core's give-away can still take a kept card (`A3-give-choice` 3). The cage's own give-away does not.
5. Look-alike pairs left:
   - Gift Card with Check the Locks and Encore;
   - Bars on the House with Squeeze In and Help Me Out (mended by section 4.4).
6. Core's words say "Exhaust" where the game says "Used up" (`A3-used-words`).

## 9. Left

- The fire census, loop finder, routes, dud census, growth and pool census on my cards. These are the integrator's, on
  the joined pool, once `useUpHand` is mended.
- The changes in sections 3 and 4 to other parts' and the contract's paths.
- Pictures and animations for the eight cards (graphics asks above).
