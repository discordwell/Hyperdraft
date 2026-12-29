# Kindling

Small creatures that become what they are fed. You have six candles. When one of your creatures falls, candles go out: one for a small one, two for a grown one, three for a vast one. With no candle left you have lost.

## The rules

Each side has forty cards, one creature **in front** and up to four on the **bench**. Only the two in front fight.

**Your turn.** You draw two cards. Then, in any order:

- **Lay** small creatures from your hand on the bench, as many as fit.
- **Feed**, once a turn. Any card of your hand can be food: it is used up, and its light stays with the creature it was fed to. There are five lights: ember, rain, leaf, sun and moon. Crystals give two.
- **Grow.** A creature that holds the lights a larger form asks for can become it. The larger forms are never drawn: they are always there, for whoever has the lights. Most small ones can become one of two grown ones, and those one of two vast ones; a few small ones never grow. A creature grows once a turn, and not in the turn it was laid. It keeps its lights and its damage.
- Play **charms**, and set a **place**, which holds for both sides until another is set.
- **Step back**, once a turn: the one in front changes places with one on the bench. A small one goes free, a grown one leaves a light behind, a vast one two.
- **Attack** with the one in front. The attack of a small creature is free; a larger one's asks for a number of lights, of any kind, and uses none up. An attack ends the turn.

Whoever begins draws one card in the first turn and cannot attack in it.

**Ghosts.** What falls leaves a ghost on the table. Either side may feed it to a creature instead of a card. It gives one light for each size it had, and its **haunt**, a small power that stays for good. Whoever lost the creature moves first, and draws a card; what they leave, the other side may feed.

**With nobody in front** an attack puts out one candle. **With an empty deck** at the start of your turn a candle goes out too.

## What a turn asks of you

Which card can I do without? Everything in the hand is a card to play or a light to give, never both. Who gets it: the one in front, so that it can strike now or grow where it stands, or one on the bench that grows into the answer to what stands over there? Which form? Who stands in front when their turn comes: something that will live, or something small enough to lose? And who eats the ghost?

## The six decks

| Deck | Lights | What it wants |
|---|---|---|
| **Storm in a Jar** | ember, rain | Turns with three or four feedings. Dragonets sting, grow and strike harder for each. |
| **The Old Orchard** | leaf, sun | A full bench of trees and cats that heal, take less damage and end as something with eighteen health. It strikes harder for each creature on the bench. |
| **The Fen King's Court** | leaf, moon | Lose small ones on purpose, feed on what falls on either side, and grow a king who is fed every ghost on the table. |
| **Thieves by Moonlight** | rain, moon | Take their lights for your own, pull the wrong one to the front, make the large one small, put it to sleep. |
| **The Red Tent** | ember, moon | Hit first and hit hard. What falls hurts whoever felled it. |
| **First Light** | ember, sun | Change places every turn: birds that strike harder in the turn they arrive. |

## What the board must show

- Both creatures in front, large, facing each other; both benches behind them, smaller. Health now and when whole, and the lights each one holds, as lights.
- For each creature what it can become: each form, the lights it still lacks, and plainly when it can grow now. This is the heart of the game.
- What each attack would do to the one standing there now, whether that fells it, and how many lights are missing. A small creature's attack is free, and should look it.
- Both rows of six candles. How many go out if the one in front falls.
- The ghosts between the two sides, with their lights and their haunt, there for either side to pick up.
- What each card in the hand gives when it is fed, readable without opening the card.
- Whether you have fed this turn, whether you can step back and what it costs.
- The place, both decks and used piles, and the number of cards in their hand.

## For whoever builds on

- **What an attack does by its text is an attack** (29 December 2026, a new player under Hold Fast): what lessens attacks lessens it, and what adds to them adds to it. That goes for Alley Reaper, for the 2 that Skyfork does on the bench and for the 2 of Monsoon Wyrm. Counted on the same deals with `scripts/table/pairs.py`, wins of 100 before and after, each deck by itself:

  | | Regular, ±2.4 to 2.8 | Hard, ±4.5 to 5.3 |
  |---|---|---|
  | First Light | 51.6, 49.8 | 50.4, 49.9 |
  | The Fen King's Court | 44.6, 44.4 | 54.8, 51.4 |
  | The Old Orchard | 61.0, 60.4 | 50.4, 49.4 |
  | Storm in a Jar | 45.2, 47.3 | 45.3, 49.5 |
  | The Red Tent | 48.7, 50.3 | 51.3, 53.0 |
  | Thieves by Moonlight | 49.0, 48.6 | 47.8, 46.4 |

  Hard is Hard at a fifth of its thinking (`--kind qq`). Of the deals played under both rules Storm in a Jar turned 45 to wins and 26 to losses of 349 on Hard (+5.4 ±4.7), 67 and 32 of 1227 on Regular (+2.9 ±1.6). The other decks moved by less than 3.
- **Counted in whole matches (28 December 2026, before that rule, [count.md](count.md)):** Storm in a Jar is the weakest, 43 ±7 of 100, the other five stand at 49 to 54; Regular beats Hard in only 9 ±3. Call Them Back and Bad Bargain are played in 14 to 16 of 100 times they come to a hand of the Fen King or the Thieves.
- **What the quick player never does, Hard hardly ever thinks of.** Hard makes up its turns with the rules of thumb in `src/ai/kindling/quick.py` and then plays them on. If it plays oddly, or never uses a new card well, look in `pick`, `_use` and `_rest` first, and not at its effort: mending them there won it 61.5 of 100 at the same effort (400 matches).
- **No script in the repository makes `src/ai/kindling/worths.json`,** what a position is worth. It was fitted on who won some thousand matches of Hard with itself; the scripts are on the branch `saved/cards-labs`, `coordinator/reports/next/kept/kindling/`. A creature that is not in the file counts by its size, its lights and its health alone.
- **Regular misses wins of several moves, and that is meant:** it looks for a sure win of one move only, and plays on one turn where Hard plays on two.
- **Hard keeps small creatures in its hand when few candles are left, and is right:** a small one on the bench is a candle that its own Grand Finale puts out (79 wins of 150 with them kept, 52 with them laid).
- **Small creatures attack for free, so that a turn seldom ends without a blow:** 3.6 such turns a match, before 6.9, and the match is no shorter.
- **Sparkwright stings only from the front.** From the bench she was the engine of Storm in a Jar: 72 of 100, and 56 since.
- **The second and later small creatures are what nobody wants from turn 3 on** (all three new players of 28 December): the bench is full by then, and they are only food, often of the wrong light. Whoever makes new cards begins there.
- **Regular strikes wherever a blow costs nothing** (28 December). Before, it ended one turn in four with the blow standing there, which looked like a fault; it is no stronger for it, 50.3 of 100 against itself as it was (588 matches).
- **Behind Acornguard the bench is not offered as a target, for a charm either.** A card let go there goes back to the hand without a word: no fault, only the sentence is missing.

**Open: seen beside the players' points and not mended**

- The red line of an aim stays for a moment, ending in an empty place, when a finger lifts where nothing takes the card (the frame's `Over.tsx`, so every game).

**Open: the road** (one deck through six others, [ROAD.md](ROAD.md))

- Single cards make sense here, for a small creature brings its family with it: the larger ones are never in a deck. Whether it can grow is a matter of the lights. Of the sixteen that grow, ten could become vast in one or two of the five other decks and six only grown (counted where a deck gives ten or more of each light it needs); in every other deck it stays small. So one taking should be a creature together with the lights it lacks (its stone), and "Worth taking" has to count by the deck it goes into: one number for a card, whatever deck, would praise what never grows there. That is to be tried before the pages are looked at.

**Tried, and did not work**

- More thinking for Hard: four turns ahead and not two, 50.5 of 100 (400 matches); one that sees every hidden card, 41 (120). After a turn little can be known.
- A cure for the circle Orchard beats Tent beats Thieves beats Orchard: some 100 cards and 40 numbers changed by lot, 121,000 matches. Thieves against Fen and Storm against Thieves add up to about 122 whatever one does, so 61 to 39 each is the best with these cards. It takes a new kind of card.
- The Old Orchard at 62 of 100 on Regular (29 December 2026, wins of 100 on the same deals, `scripts/table/pairs.py`; on Hard it stands at 48.7 ±4.2 in 536 matches). What it wins with there is a large tree on time: in 92 of 100 matches it has one; standing by its third turn it wins 72, after its seventh 37, without one 10. Regular cannot answer Grandroot: 67 won with it, on Hard 42.

  | | Regular | Hard |
  |---|---|---|
  | as it is | 62.5 ±1.5 | 44.6 to 48.7, ±4.2 to 5.8 |
  | Twiglet 5 health, not 6 | 57.7 ±2.7 | 15 deals turned to wins, 10 to losses of 88 |
  | Twiglet 5, Threesister 14 | 56.5 ±2.1 | 39.4 ±5.6; 16 to wins, 33 to losses of 120 |
  | Twiglet 5, Threesister 14, Grandroot 16 | 55.6 ±2.1 | 44.5 ±5.6; 17 and 25 of 120 |
  | Grandroot 14, Twiglet 5 | 55.4 ±2.6 | not counted |
  | Grandroot 15 and heals 2 | 59.3 ±1.6 (56.7 ±2.6 on the first deals) | not counted |
  | Grandroot 14 and heals 2 | 59.3 ±2.0 | not counted |

  The two sets with Threesister at 14 bring Regular near 55, and on Hard they turned 7 and 14 of 100 deals more to losses than to wins; Grandroot alone takes 2 or 3 of the 7 there are too many. So the deck was left as it is. Regular would have to learn to answer a wall, by pulling it, by taking its lights, by growing first; that is work on the player and not on the cards.
- Counting decks with Regular: the Orchard is the strongest deck there (62) and the weakest on Hard (43). A Hard with `turns=24, deals=4, again=16` takes a fifth of the time and gives nearly Hard's table.
- A blow that takes the ghost in place of the candles, and a ghost that helps the front as long as it lies there: never right the one, only more to read the other (720 matches each).
- Dust in the light: nobody saw it, and without a graphics card it cost half the pictures a second.
