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

Counted 2026-12-22 with the design's players, in fights won of 100. 96 fights can be 5 off either way, 192 fights 3.

### Hard Over, and the player who only looks at this turn

The first deck in the four hard fights. "This turn" takes the best of this turn only, "three turns" looks three turns ahead.

| First deck | This turn | Fights |
|---|---|---|
| With Hard Over as it first was: 3 while the wheel is over, else nothing | 40 | 192 |
| The same without Hard Over | 2 | 192 |
| The same without Fighters | 21 | 192 |
| The same without Held Breath | 33 | 192 |
| Seven Charges, two Shutters, Held Breath, Winch, Fighters | 1 | 192 |
| Ten Charges and two Shutters, or twelve Charges | 0 | 192 |

So it was Hard Over. It made a turned wheel look good at once, and that player began to turn: in 35 of 100 turns, before in 1.

| Hard Over counts | This turn | Three turns | One Great Side, half her lights |
|---|---|---|---|
| 3 while the wheel is over, else nothing | 37 | 92 | 83 |
| 3 if the wheel was put over on an earlier turn | 40 | 91 | |
| 2 if the wheel was put over on an earlier turn | 29 | 92 | |
| 3 on the turn after she swings, else nothing | 0 | 86 | 71 |
| 1, and 3 on the turn after she swings (taken) | 1 | 88 | 79 |

With two Charges in place of the two Hard Overs, One Great Side wins 84. A larger number, 4 or 5, did not help it.
The other dull players with the card as it is: 29 for one who always turns, 27 and 23 for two who look at the next turn or hide.
In the first fight a player who looks one turn ahead wins 92 of 100. With eight Charges, two Shutters and two Tugs it was 65.

### A deck with a plan, and four cards that are not its own

In the two long fights on half her lights.

| Deck | Alone | With four foreign cards | Fights each |
|---|---|---|---|
| The Boats | 77 | 63 | 192 |
| Give It Back | 69 | 78 | 128 |

Give It Back does not lose by them. Its plan spends cards, so every card more is fuel, and one deck of three may be like that.

## Tried and left out

Ice that falls back as she goes ahead, wrecks that stay, and an order to stop. They stopped 3 to 15 in 100 of the foes' shots, and stopping won no more fights than going on.
Foes come to her, so where she is among the ice changes little. Her place is made by the wheel, and by who stands behind whom.
