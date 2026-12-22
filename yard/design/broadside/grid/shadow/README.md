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
- The last fights have Laden Freighters. The number of one is 9, and 1 less after each time it fires, down to 5: what it throws at her is its own ice. The ice goes past every card and every Tug, twice for 1 light. Crushed, it gives 3 lights back. So waiting has a price that can be read, and no fight stands still.
- A Chain Ferry that runs beside her on a line of its own can never hit her. More than three spaces off it lays its chain anew, toward her. Before that such a fight went on for ever.
- Long Roll, Escort and Deep Note are new. Deep Note makes a crushing bigger: whoever is near it is held for two turns. In the state after such a turn the cracks reach over half the picture.

## The voyage

Three fights with one deck of ten: a fight of about 9 turns, one of 9 to 11, and one of 8 to 13. Four lights come back after each.
Between them there is one card of three, or none. Before the last fight there is one of three parts, and one of them is always a new way to move.
The eleven cards that can be offered each have a home. Double Charge is not among them, because it is good in every deck.

## How it was counted

Counted 2026-12-22 with `count.mjs`, in fights won of 100. 60 fights can be 6 off either way, 320 fights 3.

**Is there a card to pass?** The first deck and five or six cards chosen for one plan, in the two last fights with 10 lights. Then one card more, for each card that can be offered, 320 fights each, and from that every offer of three.

| Plan | Wins | One more is best | One more is worst | The middle card costs in | The best card helps in |
|---|---|---|---|---|---|
| A full side: 2 Long Roll, 2 Held Breath, All Hands | 69 | Winch +8, Tug +5 | Escort -10, Echo -8 | 82 of 100 offers | 71 |
| Small ships: 3 Escort, 3 Tug | 62 | Tug +3 | Echo -12, Gust -12 | 100 | 30 |
| Under her: 2 Hook, 2 Gust, Winch, Torpedo | 45 | Long Roll +15 | Echo -5, Escort -4 | 33 | 97 |

The third plan still wants nearly anything, because it is the weakest.

**Can the hard fights be won on sight?** Players who look at this turn only, or at this turn and the next shot. Both turn when nobody is beside her, as anybody does: without that habit the first of them sails straight on until the time is up, and wins almost nothing. First deck, 12 lights, 60 fights each.

| Player | The Chain Ferries | The Depot Ship | The Winter Convoy | The Last Depot | Whole voyages, of 300 |
|---|---|---|---|---|---|
| This turn only | 20 | 38 | 0 | 0 | 0 of 100 |
| This turn and the next shot | 55 | 72 | 20 | 23 | 10 of 100 |
| Three turns ahead | 65 | 92 | 32 | 47 | about 30 of 100 |

In The Chain Ferries it is the Torpedo that wins on sight: a ferry keeps to its line, so it always hits. Without it the 55 is 28. In The Depot Ship it is the Fighters: without them the 72 is 52.

**Is there a part everybody should take?** No. The first two fights with a plan, three turns ahead, and then the last one with each part on the same 80 voyages. 10 more or fewer may be chance.

| Plan | None | Telegraph | Bow Tugs | Twin Breech | Iron Doors | Davits |
|---|---|---|---|---|---|---|
| A full side, of 62 that came so far | 38 | 45 | 34 | 39 | 39 | 38 |
| Under her, of 55 | 16 | 19 | 27 | 28 | 22 | 17 |
| Small ships, of 57 | 21 | 22 | 25 | 27 | 30 | 28 |

Two parts stood here before and won no more than none: no steam after she fires, and guns that reach 6 and miss what is near. Three others were the best for every plan and are out: a full side that counts three times, a loaded card that takes one hit more, and doors that hold every turn.

**What is weak.** With the bare first deck a third of the fights against Laden Freighters never end: nothing on either side breaks the other. Dead Weight wins 50 and 28 of 100 of the fights in the middle and 3 and 7 of the last two.

## Tried and left out

- Keeping the hand between turns. It did not make a foreign card cost anything.
- A card that counts more when she crushes somebody. It helped every deck a little and none much.
- Three Laden Freighters at once. Nobody won.
