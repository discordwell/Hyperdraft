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
- Fewer and larger shots: about one at her every other turn, for 2 to 6 lights. A fresh player had called the many small ones sums.
- Anchor, Fighters and Bombers go out once a fight. A deck of four Bombers, three Fighters and a Shutter won 28 of 100 for a player who only looks at this turn. Now it wins none.
- Her wake is open water, and a foe that fires out of it fires past every card. Only a Tug stops it. So whoever stays in one place opens the ice around her.
- After she fires there is steam for a turn, and every card that is no small ship goes out as a Tug.
- A Hook goes off by itself at the first foe that comes past, with no Fire and no steam. So she can lay it and put the wheel over in the same turn, and come down on whom it holds.
- **Lights out.** With 4 lights or fewer, once a fight, for one order: 1 light is left, no foe fires this turn, none gets further than two spaces, and the wheel answers at once. It is the one bold thing left when she is going down.
- No fight stands still. A Laden Freighter is 10, 8, 6 and then 4: what it throws is its own ice, and empty it is a Freighter. The ice goes past every card and every Tug, for 4. Crushed, it gives 3 lights back. A Chain Ferry that runs beside her, more than three spaces off, can never hit her from there, so it lays its chain anew. A Depot Ship has three Toll Boats, and left alone it breaks off when they are out.
- No long tail. When nobody of size 4 or more is left or due, the small ones break off at the end of the next turn, and the page says so.
- Long Roll, Escort and Deep Note are new. While a Deep Note stands on a bay, one crushing holds everybody else for two turns, and the cracks go across the whole picture.

## The voyage

Three fights with one deck of ten, six to eight turns each. One light comes back after each.
Between them there is one card of three, or none. Before the last fight there is one of three parts, and one of them is always a new way to move.
Nine cards can be offered. Double Charge is not among them, because it is good in every deck. A second Torpedo or Gust is not, because it did nothing.

| Part | What it does |
|---|---|
| Telegraph | An order changes how far she goes by one space, one turn late like the wheel |
| Bow Tugs | Once a fight, for one order, she swings this turn. The foes see it and choose again |
| Twin Breech | Her middle bays count 1 more |
| Grapnels | What her guns hit and do not break cannot move for a turn |

## How it was counted

Counted 2026-12-22 with `count.mjs`, in fights or voyages won of 100. 60 fights can be 6 off either way, 100 voyages 5, 320 fights 3.

**Does a card do anything?** After the first fight she takes this one card and nothing more. 99 voyages for each, three turns ahead. "In use" is how often one copy does what its own words say in the very next fight, and not only what any card does. For a Hook that is to hold somebody, for a Long Roll to go off in a full side.

| Card | In use, each fight | Voyages won (without a card 7) |
|---|---|---|
| All Hands | 1.3 | 25 |
| Winch | 0.8 | 25 |
| Deep Note | 0.7 | 25 |
| Escort | 1.0 | 24 |
| Held Breath | 1.3 | 20 |
| Long Roll | 1.2 | 17 |
| Hook | 0.1, it holds somebody in 24 of 100 fights | 15 |
| Echo | 0.9 | 9 |
| Tug | 1.6 | 8 |

**Does a part do anything, and is one best for all?** The first two fights with a plan, three turns ahead, and then the last one with each part on the same 100 voyages. So the numbers are whole voyages won.

| Plan | No part | Telegraph | Bow Tugs | Twin Breech | Grapnels | Davits |
|---|---|---|---|---|---|---|
| Never takes a card | 7 | 17 | 26 | 17 | 23 | 20 |
| A full side | 25 | 38 | 36 | 30 | 32 | 31 |
| Under her | 23 | 41 | 49 | 31 | 40 | 34 |
| Small ships | 16 | 28 | 23 | 24 | 32 | 26 |

**Can it be won on sight?** Players who look at this turn only, or at this turn and the next shot. Both turn when nobody is beside her, as anybody does. PARK never steers. The four hard fights with 12 lights, 60 each.

| Deck | Player | The Chain Ferries | The Depot Ship | The Winter Convoy | The Last Depot |
|---|---|---|---|---|---|
| First Watch | This turn only | 10 | 45 | 0 | 0 |
| | This turn and the next shot | 48 | 87 | 15 | 10 |
| | Three turns ahead | 87 | 93 | 38 | 22 |
| | PARK | 0 | 38 | 0 | 0 |
| One Long Breath | This turn only | 2 | 32 | 12 | 10 |
| | Three turns ahead | 90 | 77 | 77 | 70 |
| Under Her | This turn only | 7 | 30 | 0 | 5 |
| | Three turns ahead | 93 | 88 | 78 | 70 |
| All Boats Out | This turn only | 35 | 63 | 7 | 7 |
| | Three turns ahead | 88 | 97 | 82 | 82 |

Whole voyages with a plan and a part: this turn only 0 to 2 of 100, this turn and the next shot 5 to 22, three turns ahead 23 to 49.

**Is there a card to pass?** The first deck and five or six cards chosen for one plan, in the two last fights with 10 lights. Then one card more, 160 fights each, and from that every offer of three.

| Plan | Wins | One more is best | One more is worst | The middle card costs in | The best card helps in |
|---|---|---|---|---|---|
| A full side: 2 Long Roll, 2 Held Breath, All Hands | 70 | All Hands +9, Winch +7 | Deep Note -3, Echo -3 | 23 of 100 offers | 99 |
| Under her: 2 Hook, 2 Winch, Deep Note, Gust | 71 | Deep Note +7, Hook +6 | Long Roll -6, Tug -6 | 23 | 99 |
| Small ships: 3 Escort, 3 Tug | 49 | All Hands +12, Winch +11 | Tug -1 | 0 | 100 |

So there is a wrong card in most offers and seldom an offer without a right one. An earlier count said that a middle card costs a full side something in 82 of 100 offers. It took every card against one short count of the bare deck, and that count was lucky. Now the bare deck is counted four times as long.

**The long tail.** From the last big ship to the end of the fight: 0.4 turns, and never more than two. Before the small ones broke off, 19 of 100 fights went on for more than two turns.

**What is weak.** Nearly every offer has a card that helps, so to take none is seldom right. Small ships are the weakest plan. The Depot Ship is easy on sight: this turn only wins 45 of 100, and PARK 38. A Hook seldom holds anybody in a deck that is not built for it. About 1 fight in 100 still does not end in 40 turns.

## Tried and left out

- **Foes that stand still in the dark.** Then Lights out crushed four or five ships at once. Whoever never steered waited for 4 lights and won the last fight 93 times of 100, which is more than a player who looks three turns ahead. With one space to get away it was hardly less. With two, never steering wins about none. With no limit the dark was worth nothing.
- Lights out for a turn in which nobody fires and nothing else. Players who had not ordered the wheel a turn before got nothing from it.
- Laden Freighters of 10 with five loads, four of them in a fight. Without the dark nobody won. The fights had been made that hard because of it.
- Davits, a part that brings two Tugs for one card. Used twice a fight, and it won no more than no part.
- Bow Tugs in every turn, for both orders. A fresh player used them once in a voyage, on the turn they lost. Bow Tugs that nobody sees coming won far more than any other part.
- Grapnels in the middle bays only. They won no more than no part.
- A Hook that waits for Fire. It held somebody in 15 of 100 fights.
- Ice that a Tug stops. One Tug was enough, every deck won alike, and fights stood still.
- Keeping the hand between turns. It did not make a foreign card cost anything.
- A card that counts more when she crushes somebody. It helped every deck a little and none much.
- A Deep Note that takes down whoever stands beside the foe she crushes. It won no more than a dead card.
- Parts that won no more than none: no steam after she fires, guns that reach 6 and miss what is near, a Tug that takes three hits, doors that stop the first hit or all ice on a full side, a black place one space longer.
- Parts that were best for every plan: a full side that counts three times, a loaded card that takes one hit more, doors that hold every turn, middle bays that count double.
- A deck without guns, Dead Weight. PARK won 92 of 100 with it once the Winch cost no order.
