# Her Shadow

A toy on squares. She says where she will be: her next place lies black on the ice, and the one after it is outlined. What cannot leave the black place is crushed.
Cards go into her six bays. A side fires as one, and a full side counts double. A foe breaks when what reaches it in one turn is its number, and a weaker shot does nothing.
The wheel answers one turn late.

Open `index.html`. In the address, `#fight` skips the refresher, and `?ship=block` puts a grey block in her place, which is quick on a slow machine.

| File | What it is |
|---|---|
| `core.mjs` | The rules of the fight. The board has no edge; every place is counted in a window that goes with her |
| `rules.mjs` | The same rules as the shared table and the players read them; fights, decks, parts, the voyage |
| `words.mjs` | The words, from `../names/shadow.json` |
| `page.js`, `page.css` | Her shadow, the marks at her bays, what Fire would do, labels that give way to each other |
| `lessons.mjs` | The refresher and the eight moving pictures of "Where to be" |
| `test.mjs` | `node --test shadow/test.mjs` |
| `mouse.check.mjs` | A hand on the built page, with a mouse and with a finger |
| `count.mjs` | Fights, cards and parts, counted by the design's players: `node shadow/count.mjs` says how |

After a change to the rules, the words or the page, or to `../board/`: `node board/build.mjs shadow`, from the folder above. `index.html` is built. After a merge, build it again and do not mend it by hand.

## Where it differs from its design

- The board has no edge. With one, a player who only hides won 23 of 100, and without it 6. The picture goes and turns with her, and her bow is always on the right.
- Foes come up ahead of her and are told two turns before. The Depot Ship is moored, and no Winch moves it.
- Anchor, Fighters and Bombers go out once a fight. A deck of four Bombers, three Fighters and a Shutter won 28 of 100 for a player who only looks at this turn. Now it wins none.
- Her wake is open water, and a foe that fires out of it fires past every card. Only a Tug stops it. So whoever stays in one place opens the ice around her.
- After she fires there is steam for a turn, and every card that is no small ship goes out as a Tug.
- The last fights have Laden Freighters, whose number is 7. Against foes of 4 and 5 every deck won alike, and no card more ever cost anything.
- Long Roll and Escort are new. Each is strong in one plan and weak in the others.

## The voyage

Three fights with one deck of ten: a fight of about 9 turns, one of 8 to 16, and one of 10 to 14 for a deck that is up to it. Four lights come back after each.
Between them there is one card of three, or none. Before the last fight there is one of three parts, and one of them is always a new way to move.
The ten cards that can be offered each have a home. Double Charge is not among them, because it is good in every deck.

## Tried and left out

- Keeping the hand between turns. It did not make a foreign card cost anything.
- A card that counts more when she crushes somebody. It helped every deck a little and none much.
- Three Laden Freighters at once. Nobody won.
