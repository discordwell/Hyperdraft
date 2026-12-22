# Six Sides

A toy on hexes. She is nineteen cells large and goes two spaces ahead every turn; what she drives over is a wreck. Three cards lie on each of her six sides.
A side fires as one, and three cards that fire count double. A foe breaks when what reaches it in one turn is its size, and a weaker shot does nothing.
The wheel answers one turn late, and the rows beside it say who will stand before which side.

Open `index.html`. In the address, `#fight` skips the refresher, and `?ship=block` puts a grey block in her place, which is quick on a slow machine.

| File | What it is |
|---|---|
| `rules.mjs` | The rules, the foes, the fights, the decks, the parts, and what the shared table reads of them |
| `words.mjs` | The words, from `../names/sixsides.json` |
| `page.js` | The table, and the refresher before the first fight |
| `lessons.mjs` | The refresher and the moving pictures of "Where to be" |
| `test.mjs` | `node --test sixsides/test.mjs` |
| `mouse.check.mjs` | A hand on the built page, with a mouse and with a finger |
| `proof.mjs` | The hard fights for the players' table: `node players/table.mjs sixsides/proof.mjs` |
| `count/` | Three players on these rules (`players.mjs`), and what they are asked (`count.mjs`) |

After a change to the rules, the words or the page, or to `../board/`: `node board/build.mjs sixsides`, from the folder above. `index.html` is built. After a merge, build it again and do not mend it by hand.

## How to count

From the folder above. Three processes run at once; `CORES=6` makes it six. NOW looks at this turn only, NEXT at one more, THREE at three. Each sees what a person sees, and not which cards will be drawn.

| Question | Command | Takes, three at once | Off by |
|---|---|---|---|
| Is Hard on its bar? Whole voyages by player and plan | `node sixsides/count/count.mjs voyages` | 4 minutes for 100 voyages of each player | 5 of 100; 9 for one plan |
| What does a card or a part give, and does it do anything in the very next fight? | `node sixsides/count/count.mjs gives drill,crew` | 1 minute for each, 48 voyages | 7 of 100 with 48 voyages, 3.5 with 192 |
| What does the middle card of an offer cost? | `node sixsides/count/count.mjs middle two 64` | 21 minutes for one plan, 192 fights a deck | 3 fights of 100; the share of offers by 13 |

`middle` draws 27 possible offers from one deck: the first deck with two cards of one plan, as after the first fight, 10 lights, and each hard fight but the first. Each of the nine cards comes twice, both in the first hand, against taking none. Half of the seeds put the three cards of an offer in order, and the other half say what the middle one did, so that luck does not choose the card and praise it too.
"Costs in so many offers" jumps, because a card that is worth nothing is over or under none by luck. So look first at what the middle card is worth in fights, and at the number behind "give or take", which comes from drawing the same seeds again 200 times.

## Hard, and what each thing gives

Counted 2026-12-22, at e6d3fb108.

| Player | Come home | First fight | Second | Third |
|---|---|---|---|---|
| THREE | 49 of 100 (Give It Back 16 of 33, All on One Side 17 of 34, The Crowd 16 of 33) | 87 won, 8.6 lights left | 77, 6.2 left | 73, 5.7 left |
| NEXT | 13 of 100 | 64, 8.1 left | 38, 7.3 left | 54, 4.9 left |
| NOW | none of 100 | 2 | 0 | |

The bar: THREE 35 to 50, NEXT under 15, NOW none, and 6 to 9 lights left after a fight that is won. Of 306 fights that were won, 3 were won without the wheel.

THREE, whole voyages after a first fight that is won, with this card or part and nothing else (48 each, give or take 7). "Used" is how often it does what its own words say in the very next fight.

| Card, taken twice | Come home, of 100 | Used | Part | Come home, of 100 | Used |
|---|---|---|---|---|---|
| none | 46 | | none | 31 | |
| Gun Drill | 63 | 1.2 | Slipway | 56 | 2.5 |
| Duet | 56 | 1.1 | Second Crew | 52 | 2.6 |
| Long Swing | 56 | 1.4 | Set Her Over | 46 | 1.4 |
| Beacon | 54 | 1.0 | Iron Bow | 42 | 1.3 |
| Winch | 48 | 1.2 | | | |
| Safe Swing | 48 | 1.0 | | | |
| Return Fire | 46 | 1.3 | | | |
| Alarm Bell | 42 | 1.3 | | | |
| Volunteers | 31 | 3.2 | | | |

The middle card for All on One Side, 192 fights a deck: it costs in none of 100 offers (give or take 13) and is worth 8 fights of 100 (3). So a card is still taken without a thought there.

## Tried and left out

Each was counted as above on 2026-12-22, with 48 voyages or 48 fights a deck, so 7 of 100 either way is luck.

| What | What it did |
|---|---|
| A card is taken once | It did what its words say 0.04 (Duet) to 0.7 (Return Fire) times a fight. Now it comes twice, and both are in the first hand |
| Two Charges leave for the two that come | The middle card cost in 24, 15 and 0 of 100 offers (The Crowd, Give It Back, All on One Side); with nothing leaving, in 13, 44 and 41 with the same cards. A Charge is the weakest card she has, so losing two was no price |
| Only three Charges count double | 22, 22 and 0 of 100 offers: no change, and every other card pays for the plainest one |
| A Beacon that burns two turns, or three | 71 and 77 of 100 voyages, where none was 44. It burns one |
| The first Beacon, which called the small ones and did not keep them from shooting | 35 of 100, where none was 44 |
| Scattershot in the offers | 35 of 100, where none was 44, and used 0.7 times a fight. Two are in the first deck. If it counts every foe on the board, 65 of 100 come home with the first deck alone |
| Long Swing that also costs no lights | 73 of 100, where none was 44 |
| Alarm Bell that counts nothing when it rings | 38 of 100, where none was 44 |
| Stand: once a fight she stands still | 33 of 100, and no part at all is 31. The Slipway has its place |
| Crossfire: a foe hit by two sides takes double, and a full side does not | It came up in every fourth fight, 0.27 times a fight. Second Crew has its place |
| A Slipway that launches a Tug every turn she has none | 67 of 100. It takes two turns |
