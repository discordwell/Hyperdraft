# Nine Fires: what nine matches of four new players showed of the balance

Nothing was changed for it. Nine matches are few: a reason to count, not a finding. One rule was mended because cards did other than they say; what that did was counted, and stands at the end. Written 28 December 2026.

| Match | Decks (the player's first) | Level | End |
|---|---|---|---|
| desk 1 | Warrior v Rogue | Regular | won in turn 10, from 9 life |
| desk 2 | Mage v Shaman | Hard | won in turn 10, with 14 life left |
| wiki 1 | Paladin v Rogue | Hard | lost in their turn 5 |
| wiki 2 | Rogue v Warrior | Regular | won in turn 6, never under 30 life |
| phone 1 | Warrior v Rogue | Regular | won in turn 9, never under 27 life |
| phone 2 | Mage v Druid | Hard | lost in their turn 9 |
| road 1 | Warrior v Rogue | Regular | lost in turn 13, both decks empty |
| road 2 | Warrior v Warlock | Regular | won in turn 9, with 13 life left |
| road 3 | Warrior with three cards of the Warlock's v Mage | Regular | won in turn 11, with 4 life left |

- **The Rogue takes back cheaply and early** (wiki 1 against the player, wiki 2 for him): The Lone Shadow came out of the hearth for 0 or 1 mana in turn 1 or 2, as a 6/6 and an 8/8.
  Night Smuggler makes what is taken back 2 cheaper, and Quick Hands gives another burn.
- **Out of the Dark** (wiki 1, their turn 5; road 1, their turn 6): four or five Shades with Charge out of one card. In wiki 1 the table showed 2 damage before the turn that dealt 10.
- **The Old River for nothing** (phone 2, their turn 8): burned in turn 4, it cost 0 in turn 8; Mirror Maiden became a second one, and one minion was four with 29 Attack.
- **The largest turns** each took back a card that had become cheap in the hearth: 24 damage (desk 1, turn 10), 20 (phone 1, turn 6, The Wounded General for 3),
  a whole table for 8 mana (desk 2, turn 8, The Moon Queen for 2).
- **Stone Breaker lies in the hand** (wiki 1 Paladin, phone 2 Mage, road 2 Warrior): 4 mana, and nothing leaves the table. Three of the four players name it as the card they did not want.
- **Other cards not wanted by the end:** Mirror Maiden at 5 mana (desk 2, wiki 1), The Old River in the Warrior's deck, good only for melting (road 1, road 2), Red Mask (phone 1, road 1),
  Hearth Keeper (desk 1, road 1), The Wounded General at his full 8 mana (desk 1), The Grandmaster at 6 (wiki 2).

## The rule that was mended, and what it did

"Whenever you melt a stone" now asks who melts, not whose stone it was. A player's Forge Maiden had given no burn for Stone Breaker. Our own bots played the Warrior against the other eight decks, the same deals before and after:

| Level | Deals | Warrior won before | wins now |
|---|---|---|---|
| Regular | 803 | 414 (52 of 100) | 471 (59 of 100) |
| Hard | 210 | 124 (59 of 100) | 128 (61 of 100) |

- On Regular that is a clear gain, most against Druid (53 to 65 of 100) and Mage (45 to 57 of 101). On Hard it is no more than luck.
- The Master of the Forge has no part in it: with him as he was before, 484 of 823, now 486. What is left is what Stone Breaker does for Forge Maiden, Ember Blade and Plate Up; which of the three was not counted.
- **A cure that was counted and not made:** one Stone Breaker less and a second Red Mask in the Warrior's deck. On Regular 302 of 622 (49 of 100), on Hard 238 of 400 (60 of 100): it takes back
  on Regular what the rule gave, and does nothing on Hard, where he won 59 of 100 before the rule was mended too. What makes him strong on Hard is something else, and was not looked for.
  With that deck on Hard he won most against Shaman (36 of 50), Paladin (35) and Priest (34), least against Hunter and Mage (22 each).
- Whoever does change the Warrior's or the Paladin's list deals the tutorial anew. With the list above whoever followed it lost; of 240 other deals tried, 223 forgives as much as today's but never comes to
  the lines about Glow and Ember; 227 has both, and forgives little.
- To count again: `python scripts/table/before_after.py hearthstone Warrior COMMIT`.

# The second round: six matches of three new players, 29 December 2026

| Match | Decks (the player's first) | Level | End |
|---|---|---|---|
| desk 1 | Druid v Paladin | Regular | won in turn 8, from 7 Health |
| desk 2 | Warlock v Shaman | Hard | won in turn 4, never under 23 Health and that by his own cards |
| wiki 1 | Paladin v Shaman | Hard | won in turn 8, from 21 Health |
| wiki 2 | Druid v Mage | Regular | won in turn 8, never under 26 Health |
| phone 1 | Priest v Druid | Regular | won in turn 13, never under 29 Health |
| phone 2 | Paladin v Hunter | Hard | won in turn 15, from 15 Health, one turn given away by mistake |

- **Six of six were won, three of three on Hard.** In the first round Hard won 2 of 3. Two of the three on Hard were against the Shaman, who is the weakest of the nine by count.
- **The great turns had to be prepared**, as they are meant to be: The Field Marshal burned in turn 1 and taken back for 0 in turn 7 (22 to 9), Awaken for a 7/7 in turn 3 that made three 8/8 in turn 7,
  Muster with Fox Guard and Banner Bearer lying in the hearth. Nobody names one card that did it all.
- **Cards not wanted by the end:** Smoke Drinker late in a match, Mirror Maiden (again: from turn 4 to turn 15 in a hand), Ashborn Falconer, a second Green Star, Everything Burns with one's own table full.

## An Ember that is aimed, on a card burned off the deck

It did nothing until 29 December 2026, without a word; now it asks for its target on your own turn (Bark and Claw, Sapling Rite, Plate Up after a melt). Pyre Tender burns as the turn ends, when nobody
can be asked, and his card says so. The same deals before and after, our own bots:

| Deck | Level | Deals | Won before | wins now |
|---|---|---|---|---|
| Druid | Regular | 461 | 222 | 225 |
| Druid | Hard | 105 | 50 | 46 |
| Warrior | Regular | 568 | 335 | 339 |
| Warrior | Hard | 87 | 50 | 52 |

No more than luck, either way.

## How early our own bots take a card back

226 matches of the bots against their like, 29 December 2026, by the stones that lay there as the turn began; the Rogue left out, whose power swaps. In 100 turns with so many stones a card was taken back in:

| Stones | 0 to 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|
| Regular | 0 | 3 | 14 | 34 | 46 | 65 | 68 | 90 |
| Hard | 0 | 5 | 15 | 27 | 47 | 63 | 59 | 82 |

They have learned what newcomers get wrong. With five stones Regular takes one back twice as often as it is right (34 against 15), Hard not quite; whether that costs matches was not counted.
