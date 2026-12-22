# Full Side

A toy on squares. She lies in the middle with five guns a side. Cards go into guns, and a side's number is the sum of its loaded guns.
Fire a side, and every ready gun hits for the whole number. What wrecks a foe flies on into the next one behind it. A weaker shot does nothing.
The wheel answers one turn late.

Open `index.html`. In the address, `#fight` skips the refresher, and `?ship=block` puts a grey block in her place, which is quick on a slow machine.

| File | What it is |
|---|---|
| `core.mjs` | The rules of the fight, in her frame: cells ahead of her middle, cells to her right |
| `rules.mjs` | The same rules as the shared table and the players read them; fights, decks, parts |
| `words.mjs` | The words, from `../names/fullside.json` |
| `page.js`, `page.css` | The marks beside her guns, a foe's pill, the button of each side |
| `lessons.mjs` | The refresher and the eight moving pictures of "Where to be" |
| `test.mjs` | `node --test fullside/test.mjs` |
| `mouse.check.mjs` | A hand on the built page, with a mouse and with a finger |
| `count/` | The design's players on these rules (`minds.mjs`), and how often a deck wins with them (`count.mjs`) |
| `proof.mjs` | The hard fights for the players' table: `node players/table.mjs fullside/proof.mjs` |

After a change to the rules, the words or the page, or to `../board/`: `node board/build.mjs fullside`, from the folder above.

## Where it differs from its design

- A card that does not fire (Shutter, Trapdoor) counts, and stays in its gun. The design spent it.
- Roll Call does not count the small ships that are out, it calls them home. When its side fires, all small ships come back to the hand, lost ones and Bombers that have struck too. They cost no order that turn. The card is then out for the fight.
- A Freighter comes on one space a turn, not two.
- Her torpedo hits for as many guns as are ready on the side it leaves, not for 5. One of them in twelve cards won 71 of 100 hard fights for a player who only looks at this turn.
- Bombers are out for the fight once they have struck, unless a Flight Deck takes them home.
- Double Charge is Hard Over, the card for the wheel: it counts 1, and 3 on the turn after she swings. As a plain 2 it was the best card anywhere.
- The first deck is seven Charges, two Shutters, a Held Breath, a Hard Over and Fighters, not eight Charges, two Shutters and two Tugs.
- A hit on Held Breath costs lights too. Held Breath ends at 6. Grit counts the cards knocked out this fight, up to 5. Trapdoor counts nothing.
- A Toll Boat or a Torpedo Boat on the side of a Freighter that comes on hides behind it, and does not shoot from there. So a row forms, and waiting for it pays.
- She has cells at bow and stern without guns, so that she is the shared ship, three by seven.

## How the cards were counted

Counted 2026-12-22 with the design's players, in fights won of 100: `node fullside/count/count.mjs first PLAIN,THREE 24`. 96 fights can be 5 off either way, 192 fights 3.

### Hard Over, and the player who only looks at this turn

`PLAIN` in `count/minds.mjs` takes the best of this turn only, and turns when nobody is beside her. `THREE` looks three turns ahead. The first deck in the four hard fights, 192 fights each for PLAIN and 96 or more for THREE:

| Hard Over counts | PLAIN | THREE | One Great Side, THREE, half her lights |
|---|---|---|---|
| 3 while the wheel is over, else nothing | 41 | 92 | 83 |
| 3 if the wheel was put over on an earlier turn, else nothing | 39 | 91 | |
| 3 on the turn after she swings, else nothing | 16 | 86 | 71 |
| 1, and 3 on the turn after she swings (taken) | 24 | 88 | 79 |

With a Charge in place of Hard Over PLAIN wins 21, so what is left does not come from this card. It comes from the two shorter fights: PLAIN wins 48 of 100 of Two Freighters and 52 of Torpedoes at night, and 2 and 0 of the two long ones. (The table was counted with the older Two Freighters, where it was 44.)
With two Charges in place of its two Hard Overs One Great Side wins 84. A larger number, 4 or 5, did not help it.

A trap for whoever counts next: `ATEASE` is the same player without the habit of turning. It wrecks all but one foe, sits before the last one astern with all its lights on, and loses. It wins 0 to 2 with nearly every deck, and says nothing about a dull person.

The other dull players win 29 (always turns), 27 (looks at the next turn) and 23 (hides). In the first fight a player who looks one turn ahead wins 92 of 100; with eight Charges, two Shutters and two Tugs it was 65.

### Two Freighters: hold a turn and go through both

In the older line-up the two came at different sides and times, and twelve Charges won 98 of 100 for PLAIN, with 2 of 12 lights left. Now the second comes in behind the first. A side fired at once meets one. Held a turn, it goes through both. The page shows the second one two turns ahead.
It was found among 120 random line-ups with two Freighters in one row, by looking for one where THREE takes both with one side and PLAIN does not. Twelve lights:

| Player and deck | Wins, in 100 | Lights left when won | Both with one side, in 100 fights | Fights |
|---|---|---|---|---|
| THREE, first deck | 98 | 11.0 | 88 | 48 |
| NEXT, first deck | 71 | 10.0 | 75 | 24 |
| PLAIN, first deck | 48 | 6.6 | 17 | 64 |
| PLAIN, twelve Charges | 0 | | 20 | 64 |

The 0 is not only the Freighters: the Chaser comes in the same turn as the second. When it came two turns later, PLAIN won 75 of 100 with twelve Charges and 1.6 lights left (16 fights). Twelve equal cards play nearly the same fight every time, so such a number jumps from one end to the other.

### Roll Call: does it win by itself, and whom does it help?

`LOOP` in `count/minds.mjs` is the way to abuse it: she never turns, fires only to call everybody home, and sends them all out again. The built deck The Boats, long fights, half her lights:

- However the card was written, LOOP wins 5 to 13 of 100. No loop wins by itself.
- A call that comes again and again does something else: up to 37 of 96 fights were not over by turn 30, and nobody won them. With one call for each card and fight it is 3 of 96 at most.
- Orders are scarce here, cards are not. When the ships still cost an order each, the card did nothing for The Boats (+0.7). Free on the turn they come home, it does.

One Roll Call more in a deck half way through a run, on the same seeds:

| Deck | Without | With it | Fights |
|---|---|---|---|
| The Boats: 2 Bombers, 2 Fighters, 2 Tugs | 74 | +8.7 (±3.5) | 288 |
| Give It Back | 82 | +1.5 (±3.3) | 272 |
| One Great Side | 84 | -4.5 (±2.9) | 288 |

As a sum of the ships that are out it cost all three, 9 to 17. A plain Charge more gives The Boats +3.3.

### A deck with a plan, and four cards that are not its own

In the two long fights on half her lights.

| Deck | Alone | With four foreign cards | Fights each |
|---|---|---|---|
| The Boats | 77 | 63 | 192 |
| Give It Back | 69 | 78 | 128 |

Give It Back does not lose by them. Its plan spends cards, so every card more is fuel, and one deck of three may be like that.

### Half way through a run: is there a reason to leave a card lying?

The first deck and six cards of one plan, no part, in the two long fights on half her lights, played by THREE. One card more, on the same seeds, foes and shuffle; 288 fights each. Over all 165 offers of three:

| Deck | Without | The middle card | It costs, in 100 offers | The best card | It helps, in 100 offers |
|---|---|---|---|---|---|
| One Great Side: 2 Hard Over, 2 Held Breath, 2 Fighters | 86 | -2.4 | 76 | -1.5 | 32 |
| The Boats: 1 Roll Call, 2 Bombers, 2 Fighters, 1 Tug | 75 | +0.4 | 34 | +3.0 | 88 |
| Give It Back: 2 Grit, 2 Trapdoors, 2 Shutters | 83 | +1.1 | 52 | +1.9 | 74 |

The aim was a middle card that costs in most offers and a best card that helps in about half. One Great Side has the first. Give It Back and The Boats are about even: a middle card gives them little. With the old Roll Call nearly any card helped The Boats (middle +5.3, costs in 12).
The other two decks were counted before the new Roll Call.
One card moves a deck by a few points, and each such number can be 3 or 4 off either way, so the shares are rough. These stand out clearly:

- One Great Side loses by Bombers (9), a Trapdoor (7) and a Torpedo (6).
- The Boats gains by a Grit (6) and a Shutter (4), and loses by a Torpedo (7), a Trapdoor (7) and a third Bombers (4). A second Roll Call gives it 2, which can be nothing.
- One Great Side already wins 86, so there is little room for a card to help it.

### The lights that come back on a voyage

`MENDS=0,2,4,6 node fullside/count/sail.mjs THREE,PLAIN 96`. Three fights in a row, a card of one plan after each, a part before the last. Voyages that come home, of 100:

| Lights that come back | THREE (96 voyages) | PLAIN (192) |
|---|---|---|
| 0 | 77 | 2 |
| 2 | 80 | 4 |
| 4 (as it is) | 80 | 5 |
| 6 | 80 | 5 |

The number does not matter. THREE leaves the first fight with 12.0 of 12 lights and the second with 10.6, so there is next to nothing to give back. PLAIN does not come home for another reason: that player wins the first fight in 82 of 100, the second in 50 and the last in 10, and a fight that is lost takes all the lights at once.

## For whoever goes on with this

What stands: five fights, four decks, eleven rewards, six parts, a voyage of three fights in `../board/voyage.js`, the refresher, and eight moving pictures. It plays by mouse and by touch.

- Counting: `count/count.mjs` for how often a deck wins, `count/half.mjs` for what one card more does, `count/sail.mjs` for whole voyages. Each says how at its top. Compare on the same seeds, and count a dull person with PLAIN.
- To try a rule, copy `fullside`, `names` and `board/*.js` to another folder, change `core.mjs` there, and run `count/count.mjs` in the copy.
- `mouse.check.mjs` runs alone. Beside a long count it is too slow and fails for no reason.
- The names are the lead's, in `../names/fullside.json`. Where a rule here says something else, `words.mjs` says so, with a date.

What is open:

- Grit is the best single card for The Boats half way through a run, and it belongs to another plan.
- Give Hard Over nothing instead of 1 while she has not swung, and a dull player falls from 24 to 16 of 100. One Great Side then loses about 8.
- The lights that come back on a voyage change nothing yet. To make them matter the second fight has to cost a careful player lights.
- For somebody who looks only at this turn the last fight of a voyage is a wall: they win it in about 10 of 100. `sail.mjs` can count a softer one.
- On a phone some labels still touch: the number of an order over a foe's mark, and a foe's mark at the edge of a side's button.

## Tried and left out

Ice that falls back as she goes ahead, wrecks that stay, and an order to stop. They stopped 3 to 15 in 100 of the foes' shots, and stopping won no more fights than going on.
Foes come to her, so where she is among the ice changes little. Her place is made by the wheel, and by who stands behind whom.
