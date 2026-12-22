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
- Double Charge is the card for the wheel: it counts 3 while the wheel is over, and nothing otherwise. As a plain 2 it was the best card anywhere.
- The first deck is seven Charges, two Shutters, a Held Breath, a Double Charge and Fighters, not eight Charges, two Shutters and two Tugs.
- A hit on Held Breath or Roll Call costs lights too. Held Breath ends at 6. Grit counts the cards knocked out this fight, up to 5. Trapdoor counts nothing.
- A Toll Boat or a Torpedo Boat on the side of a Freighter that comes on hides behind it, and does not shoot from there. So a row forms, and waiting for it pays.
- She has cells at bow and stern without guns, so that she is the shared ship, three by seven.

## How the cards were counted

Counted 2026-12-22 with the design's players, in fights won of 100. 64 fights can be 6 off either way, 192 fights 3.

The first question: does a deck with a plan lose by cards that are not its own? Each deck alone, then with four foreign cards, in the two long fights on half her lights.

| Deck | Alone | With four foreign cards | Fights each |
|---|---|---|---|
| One Great Side | 86 | 76 | 128 |
| The Boats | 77 | 63 | 192 |
| Give It Back | 69 | 78 | 128 |

Give It Back does not lose by them. Its plan spends cards, so every card more is fuel.

The second question: on a voyage, is it better to take only what fits than to take the strongest of the three every time? Not yet. In three fights the two are 5 apart, which is little more than chance; in six fights 13.
"Only what fits" takes the strongest card first, and after it only cards of the same plan, or none.

| Voyage | Never a card | Any card | Always the strongest | Only what fits |
|---|---|---|---|---|
| Three fights, 192 voyages | 47 | 57 | 72 | 67 |
| Six fights, 144 voyages | 21 | 42 | 64 | 51 |

Two of one card added to the starting deck, which wins 68 without them: Double Charge 94, Held Breath 88, Fighters 88, Bombers 86, Grit 83, Winch 80, Shutter 79, Tug 76, Trapdoor 73, Torpedo 69, Roll Call 69.

A player who only takes the best of this turn wins 0 to 3 with any one part and the starting deck. The same player wins 1 with the starting deck on half her lights, 4 with One Great Side, 22 with The Boats and 26 with Give It Back.

Keeping the hand, drawing four cards, and letting only guns that shoot take a hit were each tried alone. None of them made foreign cards cost all three decks something, so the cards were changed.

## Tried and left out

Ice that falls back as she goes ahead, wrecks that stay, and an order to stop. They stopped 3 to 15 in 100 of the foes' shots, and stopping won no more fights than going on.
Foes come to her, so where she is among the ice changes little. Her place is made by the wheel, and by who stands behind whom.
