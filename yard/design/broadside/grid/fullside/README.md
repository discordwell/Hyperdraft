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

- A card that does not fire (Shutter, Roll Call, Trapdoor) counts, and stays in its gun. The design spent it.
- A Freighter comes on one space a turn, not two.
- Her torpedo hits for as many guns as are ready on the side it leaves, not for 5. One of them in twelve cards won 71 of 100 hard fights for a player who only looks at this turn.
- Bombers are out for the fight once they have struck, unless a Flight Deck takes them home.
- Double Charge is Hard Over, the card for the wheel: it counts 1, and 3 on the turn after she swings. As a plain 2 it was the best card anywhere.
- The first deck is seven Charges, two Shutters, a Held Breath, a Hard Over and Fighters, not eight Charges, two Shutters and two Tugs.
- A hit on Held Breath or Roll Call costs lights too. Held Breath ends at 6. Grit counts the cards knocked out this fight, up to 5. Trapdoor counts nothing.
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

With a Charge in place of Hard Over PLAIN wins 21, so what is left does not come from this card. It comes from the two shorter fights: PLAIN wins 44 of 100 of Two Freighters and 52 of Torpedoes at night, and 2 and 0 of the two long ones.
Twelve Charges win 98 of 100 of Two Freighters for PLAIN, and none of the long ones. That fight is too easy for a deck of nothing but Charges, and is open.
With two Charges in place of its two Hard Overs One Great Side wins 84. A larger number, 4 or 5, did not help it.

A trap for whoever counts next: `ATEASE` is the same player without the habit of turning. It wrecks all but one foe, sits before the last one astern with all its lights on, and loses. It wins 0 to 2 with nearly every deck, and says nothing about a dull person.

The other dull players win 29 (always turns), 27 (looks at the next turn) and 23 (hides). In the first fight a player who looks one turn ahead wins 92 of 100; with eight Charges, two Shutters and two Tugs it was 65.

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
| The Boats: 2 Roll Call, 2 Fighters, 2 Tugs | 60 | +5.3 | 12 | +7.5 | 99 |
| Give It Back: 2 Grit, 2 Trapdoors, 2 Shutters | 83 | +1.1 | 52 | +1.9 | 74 |

The aim was a middle card that costs in most offers and a best card that helps in about half. One Great Side has the first and Give It Back is about even. The Boats has neither: nearly any card helps it.
One card moves a deck by a few points, and each such number can be 3 or 4 off either way, so the shares are rough. These stand out clearly:

- Roll Call costs all three decks, 14, 9 and 9, and The Boats is its own deck.
- One Great Side loses by Bombers (9), a Trapdoor (7) and a Torpedo (6).
- The Boats gains by a Winch (11), a Hard Over (9) and a Grit (9), none of them its own, and by its own Fighters (8).
- One Great Side already wins 86, so there is little room for a card to help it.

## For whoever goes on with this

What stands: five fights, four decks, eleven rewards, six parts, a voyage of three fights in `../board/voyage.js`, the refresher, and eight moving pictures. It plays by mouse and by touch.

- Counting: `count/count.mjs` for how often a deck wins, `count/half.mjs` for what one card more does. Both say how at their top. Compare on the same seeds, and count a dull person with PLAIN.
- To try a rule, copy `fullside`, `names` and `board/*.js` to another folder, change `core.mjs` there, and run `count/count.mjs` in the copy.
- `mouse.check.mjs` runs alone. Beside a long count it is too slow and fails for no reason.
- The names are the lead's, in `../names/fullside.json`. Where a rule here says something else, `words.mjs` says so, with a date.

What is open:

- Roll Call is a bad pick in every deck counted, its own too, and half way through a run The Boats is no plan yet: nearly any other card helps it.
- Give Hard Over nothing instead of 1 while she has not swung, and a dull player falls from 24 to 16 of 100. One Great Side then loses about 8.
- Two Freighters is too easy for a deck of nothing but Charges.
- In the voyage 4 lights come back between fights (`mends`). It was never compared with another number.
- On a phone some labels still touch: the number of an order over a foe's mark, and a foe's mark at the edge of a side's button.

## Tried and left out

Ice that falls back as she goes ahead, wrecks that stay, and an order to stop. They stopped 3 to 15 in 100 of the foes' shots, and stopping won no more fights than going on.
Foes come to her, so where she is among the ice changes little. Her place is made by the wheel, and by who stands behind whom.
