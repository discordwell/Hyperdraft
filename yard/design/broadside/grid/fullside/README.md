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
- A Toll Boat or a Torpedo Boat on the side of a Freighter that comes on hides behind it, and does not shoot from there. So a row forms, and waiting for it pays.
- She has cells at bow and stern without guns, so that she is the shared ship, three by seven.

## Tried and left out

Ice that falls back as she goes ahead, wrecks that stay, and an order to stop. They stopped 3 to 15 in 100 of the foes' shots, and stopping won no more fights than going on.
Foes come to her, so where she is among the ice changes little. Her place is made by the wheel, and by who stands behind whom.
