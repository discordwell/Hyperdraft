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
| Is Hard on its bar? Whole voyages by player and plan | `node sixsides/count/count.mjs voyages` | 14 minutes for 100 voyages of each player | 5 of 100; 9 for one plan |
| What does a card or a part give, and does it do anything in the very next fight? | `node sixsides/count/count.mjs gives drill,crew` | 2 minutes for each, 48 voyages | 7 of 100 with 48 voyages, 3.5 with 192 |
| What does the middle card of an offer cost? | `node sixsides/count/count.mjs middle two 64` | an hour for one plan, 192 fights a deck | 3 fights of 100; the share of offers by 13 |

`middle` draws 27 possible offers from one deck: the first deck with two cards of one plan, as after the first fight, 10 lights, and each hard fight but the first. Each card comes as often as in the game (`copies` in `rules.mjs`), all of them in the first hand, against taking none on the same seeds. Half of the seeds put the three cards of an offer in order, and the other half say what the middle one did, so that luck does not choose the card and praise it too.
"Costs in so many offers" jumps, because a card that is worth nothing is over or under none by luck. So look first at what the middle card is worth in fights, and at the number behind "give or take", which comes from drawing the same seeds again 200 times.

**How wide a player thinks.** After each turn it looks at, a player keeps the best boards and drops the rest. With 12 boards THREE brought 49 of 100 voyages home, with 24 it was 57, with 48 it was 68, on the same seeds. Of 48 of them, 33 came home with 48 boards and 34 with 192, so it stays at 48, for NEXT too. A fourth of them at most may have the same wheel and the same sides that fire: without that rule 20 of 48 came home.
The player with 12 dropped what pays two turns later. It said that Volunteers is the worst card (31 of 100, where none was 46), and that was the player and not the card.

## Hard, and what each thing gives

Counted on the evening of 2026-12-22 with 48 boards and 99 voyages for each player, on the rules as they stand. NOW was counted before the last changes.

| Player | Come home, of 100 | First fight | Second | Third |
|---|---|---|---|---|
| THREE | 57 (Give It Back 21 of 33, All on One Side 16, The Crowd 19) | 98 won, 10.9 lights left | 79, 6.3 left | 73, 5.4 left |
| NEXT | 15 | 92, 10.0 left | 32, 6.6 left | 52, 5.9 left |
| NOW | none | 2 | 0 | |

By fight, THREE and NEXT: the first 98 and 92, Morning Tolls 79 and 28, The Freighter 80 and 35, Close Behind 73 and 52 (only who came so far). Of the 365 fights that were won, 5 were won without the wheel.
Before one Gun Drill, the new Beacon, the last ones that run and the Hulks that lie apart, it was THREE 49 and 50 (two times 99 voyages) and NEXT 14. The first fight has become easier, because the last small ones run. Whether the voyage has too, 99 voyages cannot tell: 57 is give or take 5.

The bar: THREE 50 to 55, NEXT under 20, NOW none, and 6 to 9 lights left after a fight that is won. The gap between the two matters more than the height. A test player who read the page lost The Freighter by one light and called it fair, so it stays as it is.
Until the evening of 2026-12-22 it was 68 and 31. What changed it: Morning Tolls has one heavy ship more and two Toll Boats fewer, and Close Behind a second Freighter and one Chaser fewer. A Freighter needs a full side, and that is two turns of orders.
Small ones hurt both players alike. Morning Tolls alone, 48 fights from 10 lights, THREE and NEXT: with four Toll Boats and three Freighters 79 and 50, and with two Toll Boats, three Freighters and an Icebreaker 83 and 29.

THREE, whole voyages after a first fight that is won, with this card or part and nothing else (48 each, give or take 7). "None" is the same voyages with nothing taken. "Used" is how often it does what its own words say in the very next fight. Counted on 2026-12-22 on rules that changed through the day, so read each number beside the "none" of its own row.

| Card | Come | Come home, of 100 | None | Used |
|---|---|---|---|---|
| Gun Drill | one | 65 | 46 | 0.7 |
| Return Fire | two | 58 | 42 | 1.2 |
| Beacon | one | 58 | 46 | 0.8 |
| Duet | two | 54 | 42 | 1.0 |
| Alarm Bell | two | 50 | 42 | 1.0 |
| Long Swing | two | 50 | 46 | 1.4 |
| Winch | two | 48 | 46 | 1.3 |
| Safe Swing | two | 42 | 42 | 0.9 |
| Volunteers | two | 42 | 42 | 3.0 |

| Part, on the easier Hard of the afternoon | Come home, of 100 | None | Used |
|---|---|---|---|
| Slipway | 77 | 58 | 2.2 |
| Second Crew | 67 | 58 | 2.7 |
| Iron Bow | 65 | 58 | 1.1 |
| Set Her Over | 63 | 58 | 1.1 |

Safe Swing, Volunteers and Winch give this player next to nothing. Whether a person wants them is asked of the next fresh player and not of a count.

The middle card of an offer, for All on One Side, 192 fights a deck on the rules as they stand: it costs in 0 of 100 offers (give or take 15) and is worth 2.4 fights of 100 (give or take 2.3). The best card of an offer is worth 3.6 (2.7). So taking the wrong card does not hurt, and no card is needed.
Fights won of 100 in that deck: none 79, Beacon 86, Return Fire 84, Volunteers and Gun Drill 81, Duet and Winch 80, Alarm Bell 79, Safe Swing 76, Long Swing 73. Long Swing is the only one that lies clearly under none.
This is not counted again: a figure that takes an hour to be seen is not one a person feels.

## Tried and left out

Each was counted on 2026-12-22 with 48 voyages or 48 fights a deck, so 7 of 100 either way is luck, and with the player that kept 8 or 12 boards. So read each number only beside the one it is compared with.

| What | What it did |
|---|---|
| A card is taken once | It did what its words say 0.04 (Duet) to 0.7 (Return Fire) times a fight. Now it comes twice, and both are in the first hand |
| Two Charges leave for the two that come | The middle card cost in 24, 15 and 0 of 100 offers (The Crowd, Give It Back, All on One Side); with nothing leaving, in 13, 44 and 41 with the same cards. A Charge is the weakest card she has, so losing two was no price |
| Only three Charges count double | 22, 22 and 0 of 100 offers: no change, and every other card pays for the plainest one |
| A Beacon that burns two turns, or three | 71 and 77 of 100 voyages, where none was 44. It burns one |
| The first Beacon, which called the small ones and did not keep them from shooting | 35 of 100, where none was 44 |
| Scattershot in the offers | 35 of 100, where none was 44, and used 0.7 times a fight. Two are in the first deck. If it counts every foe on the board, 65 of 100 come home with the first deck alone |
| Gun Drill that lets every side fire first | With 48 boards: 88 of 100, where none was 63. In any deck it was the best card. Now it asks for a side with three cards that fire |
| Two Gun Drills, or two Beacons that also call Icebreakers | The best cards of any deck: 74 of 100 where none was 66, and 71 where none was 42. A player drew both Drills in the first hand and won three of three. Now one of each comes, and two of every other card |
| Hulks where the dice put them | On Hard all three courses of a turn ran over one in 2 of 2127 turns, in none of 2144 with 7 spaces between them. With 6 there are still ways to shut all three. 2.5 lights a fight go to Hulks when nobody looks out for them, before and after |
| Long Swing that also costs no lights | 73 of 100, where none was 44 |
| Alarm Bell that counts nothing when it rings | 38 of 100, where none was 44 |
| Stand: once a fight she stands still | 33 of 100, and no part at all is 31. The Slipway has its place |
| Crossfire: a foe hit by two sides takes double, and a full side does not | It came up in every fourth fight, 0.27 times a fight. Second Crew has its place |
| A Slipway that launches a Tug every turn she has none | 67 of 100, where no part was 31. It takes two turns |
| On Hard, Torpedo Boats for two Toll Boats in Morning Tolls; or a row of Hulks across her way | With 48 boards: 96 and 90 of 100 fights won, and 94 without. NEXT 79 and 88, and 88 without |
