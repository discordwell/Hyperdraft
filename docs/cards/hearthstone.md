# Nine Fires

The name is the owner's (2026-12-22: "Nine Fires is a good name."). In the code its id is `hearthstone`, the game it grew out of.

Two heroes, nine classes, thirty cards each. Mana is not given: you burn your own cards for it.

Rules `src/engine/hearthstone_core.py`, cards and decks `src/cards/hearth/`, port and bots `src/ai/hearthstone/`, seat at the table `src/table/games/hearthstone.py`.

## The rules

**The hearth.** Every hero has one. Its fire gives 1 mana a turn. Once a turn you do one of two things with it:

- **Burn** a card from your hand. It becomes a **stone**: 1 mana, now and every turn. A hearth holds nine.
- **Take back** a stone. The card returns to your hand, and its mana is gone.

A card gets 1 cheaper with every turn it lies in the hearth, and stays that cheap when it is taken back.

What you burn also does something:

- **Ember**: happens when the card is burned, at no cost, out of the hand or off the top of the deck. One that needs a target asks for it; only what burns as the turn ends (Pyre Tender) cannot ask, and such an Ember does nothing.
- **Glow**: works for as long as the card is a stone.
- **Trap**: burned face down, never played. It springs once, on the enemy's turn, and stays as an ordinary stone.
- **Melt**: a stone is destroyed.
- **Dim 2**: two of your stones give no mana next turn.

**A turn.** Draw two cards. Then, in any order: burn a card or take one back, play cards, use your hero power once, attack with each minion and with your hero if it has Attack. Mana that is left over is lost.

**Fighting.** Two that fight deal their Attack to each other. A minion cannot attack in the turn it arrives. Your side holds six minions, your hand ten cards; a card drawn into a full hand is lost.

**Winning.** Heroes have 30 life. Bring the other one to 0. Armor is lost before life. When your deck is empty each draw takes back your oldest stone instead. With no stone left it hurts: 1, then 2, then 3.

**The start.** The one who begins holds four cards. The other holds six and has 1 more mana in the first turn. Each may put back any of them once and draw as many others.

**Words on the cards.** Taunt: must be attacked first. Rush: can attack minions at once. Charge: can attack anything at once. Shield: the first damage does nothing. Lifesteal: damage it deals heals your hero. Poison: destroys any minion it hurts. Stealth: cannot be attacked or chosen until it attacks. Windfury: attacks twice. Freeze: misses its next attack.

## What a turn asks of you

What can I do without? The card you burn is gone from your hand for good reason or bad: a cheap one with an Ember works now; a large one starts to get cheaper; a Glow helps every turn. Taking one back costs you a mana every turn from then on, and the burn you did not make. And which of these comes first, since an Ember or the new mana can change what you play.

**When to take a card back (whole matches played on both ways, 29 December 2026).** Against burning on it is worth, in wins of 100: with one to three stones -32 to -41, four -24, five -20, six -6 ±4 (170 turns), seven -4 ±6 (90), eight and more +11 ±8 (67 turns of all nine heroes; the Hunter alone +11 ±10, the other eight +11 ±11). So at six and seven stones it is about even, with eight it begins to pay, and what the card costs makes no difference one could be sure of. The positions with eight come out of matches of our own Regular that never takes back, for newcomers hardly ever have so many. The turns lie in `docs/school/data/nine-fires-taken-back.jsonl` on `cards/school`. What decides is the card: it goes down in the same turn (kept in the hand it costs 20) and answers something at once: Chain Fang that kills two, Red Sky Dragon on a wide board, The Old Tracker with traps sprung, The Horned King for the last blow. And the order: pay for something else first, then take it back, and play it now, for a stone's mana is lost only while nothing has been spent. Eight of twelve newcomers taught themselves the opposite after two matches. So the handbook, the hints and each card's page say it with the why (a stone pays 1 mana in every turn to come), the tutorial shows it once, with seven stones and in that order, and on the board the next turn's mana stands at the corner of this one's: it goes down before the card is let go. The second dearest habit is to pay for the hero power every turn: 11 wins of 100 for Arrow.

## What the board shows

- Both hearths as the cards that lie in them, each with what it costs if it is taken back, its Glow, and whether it is dimmed. A trap of the enemy's is a stone face down, with what it can still be: a trap that would have sprung since it was laid is not named. One that has sprung and was set again is known.
- Mana left, mana next turn, whether the hearth has been used this turn.
- Both heroes with life, Armor, Attack, weapon (Attack and uses left), and power (cost, used or not).
- Every minion with its Attack and health now, its words, whether it can attack.
- The enemy's hand as a number, and those of its cards you have seen.
- Both decks as a number, and what the next draw from an empty one takes: stones, then life. Both graveyards.
- At each hero, on a small plate with a sword, the most that what stands on the other side can deal to it in that side's turn, with the Taunts before it killed first. At yours, beside it, what one card lying open in their hearth adds: taken back, paid for with that turn's mana, and with no chance in it.
- Who comes down, by weight (half of Attack and health together, and a third of a point for each mana), in three steps and nothing between them: a small one just lands; from 4.5 on its leads ring and its neighbours tremble; from 8.5 on (ten cards) it has a moment, 0.4 s longer, for which nothing waits that can be pressed: the day goes behind the window, it falls, the table knocks, and the country of its hero answers (`doing.ts`, `ANSWERS` in `Blows.tsx`).
- In a preview: the move as it goes when no hidden trap springs, and beside it each trap that still could, with what it would do to the one that moves.
- A question a card asks, and among what.

## How each deck is played

One page a deck in `src/table/guides/hearthstone/`: the plan, what to keep, the lines, the traps, what beats it. An AI that sits down with the deck reads the same pages.

## The turn that cost a lost match

How it is found is in [TABLE.md](TABLE.md). Counted on 29 December 2026 with the rules of cards/main as of 8dbcd4d63c, against 160 whole matches a turn that the measure had not seen (`scripts/table/dearest.py`). It names a turn that is 10 wins of 100 dearer than the next, by three quarters whole matches (20, or 40 where turns are close) and a quarter our judge.

| | A turn is named | The dearest itself | It, or one within 5 wins of 100 | Worth nothing |
|---|---|---|---|---|
| 300 fresh lost matches, all nine classes, Regular against Hard with one turn in four played badly | 149 (50 of 100) | 139 (88 to 96 of 100) | 144 (92 to 99) | 1 |
| of these the 100 on which nothing was chosen | 53 | 47 (77 to 95) | 50 (85 to 98) | 0 |
| **275 lost matches of newcomers with the other eight classes**, on which nothing was chosen either, rules of f319edb144: what the page names | 100 (36) | 90 (83 to 94) | 97 (92 to 99) | 2 |
| the same 275, the measure alone | 142 (52) | 127 (83 to 93) | 139 (94 to 99) | 3 |
| 173 lost matches of newcomers, the Hunter against Priest and Rogue, rules of f319edb144 | 76 (44) | 71 (86 to 97) | 73 (89 to 99) | 2 |

By class, what the page names of the newcomers' matches, and it or one within 5: Druid 21 of 44, 20. Mage 12 of 34, 12. Paladin 16 of 38, 16. Priest 15 of 44, 15. Rogue 8 of 26, 8. Shaman 5 of 32, 4. Warlock 12 of 28, 12. Warrior 11 of 29, 10. The measure alone on the 300 fresh ones: Druid 14 of 34, 13. Hunter 14 of 27, 14. Mage 12 of 28, 12. Paladin 21 of 40, 20. Priest 12 of 30, 11. Rogue 18 of 31, 18. Shaman 19 of 40, 19. Warlock 20 of 37, 19. Warrior 19 of 33, 18. No class falls out of the row, and a dozen a class cannot say more.

- **The bounds stand class by class in `DEAREST`** (`src/table/games/hearthstone.py`), and nothing else has to be touched to change them. A class that is taken out is never told of a turn.
- **"Better" has to end the turn better in something one sees** (`seen_better`), each side against the other: life with Armor, what stands (Attack and Health), cards in hand, or it wins. Of the 142 turns 41 did not, and one more ran into something hidden. 26 of the 41 leave more mana for the next turn: that is the darkest number on the board, and in 24 of them a louder one is lower than before, so they are silent until somebody lights it ([LATER.md](LATER.md)). 72 end better in one thing and worse in another: that is what a turn of this game is. The other rows of the table are the measure alone.
- **"Cost you much", for a turn 4 to 10 ahead, is switched off:** the dearest or one within 5 in 80 of 100. Give `Bounds.much` a lower number and it is said.
- **What a card turned up inside a turn is worth has one number for all classes** (`PIECE`, 4.2 of 100). Newcomers' matches say 9 for the Rogue and 1 for the Shaman; with a number for each, 4 of 200 matches named another turn, no more of them right.
- Our judge alone, held against its own longer look, was right in 95 to 100 of 100; against whole matches in 65 to 78. Do not go back to it to save time.

## For whoever builds on

- **Counted in whole matches (28 December 2026, [count.md](count.md)):** the Shaman is the weakest of the nine, 40 ±7 of 100, and no better in strong hands; Rogue over Warlock is the one pairing surely beyond 60 to 40 (79 ±18, 19 matches). Four Winds, Forest Kirin, Lantern Goblin and The Woods Walk are played in 2 to 5 of 100 times they come to a hand; they are only ever burned.
- **Whoever melts a stone has melted it, whosever it was (28 December 2026; a player's Forge Maiden gave no burn for Stone Breaker).** That made the Warrior stronger: the same deals before and after, Regular 414 and 471 of 803, Hard 124 and 128 of 210. It is Stone Breaker that does it, not the Master of the Forge. One Stone Breaker less and a second Red Mask in his deck: Regular 302 of 622, Hard 238 of 400. That mends Regular and not Hard, so the list stayed as it is ([what nine matches showed](hands/hearthstone.balance.md)). `scripts/table/before_after.py` plays such a comparison for any game and deck.
- **A power that shows a card is only taken up by the first press, and that is meant:** it cannot be undone. Plate Up is such a one only in a turn in which a stone was melted, so the same press uses it on one turn and asks on another (a player took that for a lost press).
- **A new card has three other places beside its class's file.** `CHOOSY` in `src/ai/hearthstone/win.py`, if what it does hangs on the card that is chosen for it: left out, Hard may call a win sure that rests on a card it has not seen. `COUNTS` and `MAKES` in `src/table/games/hearthstone.py`, if it counts something or asks for a stone or a card: left out, its number is missing on the page.
- **A bare red number is a blow that has landed; what may come stands on a plate** (`.hs-threat`). A "-3" beside the life was read as what had just been lost in both rounds of new players.
- **On a phone held sideways the board is laid out for itself** (`broad` in `layout.ts`): each hearth stands three by three beside the window, which has all the height over the hand. The wall is painted from the same numbers.
- **The bots end their turn and count on it that it is over** (`end_turn()` in `bot.py`, `win.py`): nothing that happens as a turn ends may ask a question.
- **`worth=` on a card does nothing any more.** What a card is worth is learned and lies in `src/ai/hearthstone/judge.json`; one that is not in there counts by its Attack, health and cost alone.
- **That a stone gets 1 cheaper each turn (`MELLOW`) is what makes burning a choice.** Without it, and without Ember, Glow and Trap, a bot that chose what to burn won 45 of 100 against one that burned the cheapest; with them 66. On Hard one that burns by lot wins 20.
- **The opening hands, 4 and 6 cards and 1 more mana for the second, are counted.** With 3 and 6 the one who begins won 39 of 100 on Hard, now 48 to 54 (1,000 matches a count).
- **Smoke Drinker is 1/3 and Twin Knives deals 2 on purpose.** At 1/4 a first hand with him won 5.7 more of 100 than its deck does; at 3 damage the Rogue won 10 more.
- **Hard and a visiting AI weigh a position with two files, and that is meant:** `judge.json` and `guide.json`. The decks were evened with the first. Hard with the second won 366 of 720 against Hard as it is.
- **The red number at your hero leaves your own face-down traps out,** since a trap may not spring. It is too high about once in 40 positions, and that is no fault.

- **How long a match lasts says different things on the two levels** (29 December 2026; turns of each side, matches in brackets). Hard on both sides: the Mage wins 41 ±9 of 100 of those that end within seven turns (128) and 65 ±8 of the longer ones (159); the Warrior 73 ±6 before the tenth turn (229) and 45 ±10 from it on (91); the Druid 52 ±6 (261) and 65 ±14 (46). Regular on both sides, 2,033 matches of all nine: the Mage 49 ±9 and 41 ±5, the Warrior 62 ±7 and 52 ±6, the Druid 51 ±5 and 53 ±8. So a sentence of a handbook that gives such a share says for which level.

**Tried, and did not work**

- **A stone's better value: found, measured, and left on purpose (29 December 2026).** The judge holds a stone for about .18 too little in the logarithm of the odds. In 737 turns that were played both ways it liked taking a card back .36 more than whole matches did, for two stones less at the end, and much the same whatever the hand, the turn or the card's price (381 turns of any kind and 356 with five stones; the Hunter against Priest and Rogue). The mend is two numbers in `judge.json`: `me.stones` up by .9, `foe.stones` down by .9. With it Regular takes a card back with five stones in 21 of 100 turns for 37, with six in 35 for 57, and wins 53.0 ±1.7 of 100 against itself as it is (1,630 matches; the same for .1 to .35); Hard 48 ±6 (168 matches), so nothing there. It is not in the game because of the people: models new to the game win 67 ±6 of 100 against Regular and 28 ±4 against Hard, which is what the two levels are meant to be, and a better Regular would move that. Whoever wants a stronger Regular one day begins here.
- More thinking for Hard: five times the positions, deeper looks at the answer, a small search instead of the quick player, 49 to 52 of 100 each; a Hard that sees every hidden card, 48. What limits it is how it judges a position, not how far it looks.
- Fitting `judge.json` again on who won, after cards had changed: 47 of 100 against the old file (1,000 matches), and 38 (294) although it foretold the winners better. Let a new one play the old one before it goes in.
- Counting decks with a quicker Hard: a third of its tries gave the Rogue 52 where the real one gave 72. What a changed card is worth carries over from Regular to about 0.8 of its size, so look for changes with Regular and count the table with Hard.
- More swaps to even the decks: Priest and Paladin win 44 and 46 on Hard and 56 and 58 on Regular, so what helps on one level hurts on the other. They need a class card that only a strong player uses well.
- Mending one pairing by one card: The Last Fire as a minion that stands a turn first cost the Warlock 20 of 100 against everybody, The Moon Queen for 10 mana cost 9, most where the Mage needs help.
