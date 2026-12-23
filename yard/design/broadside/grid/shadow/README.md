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
- Foes come up ahead of her and are told two turns before. The Depot Ship is moored far off her line, and no Winch moves it. Its Toll Boats are gone, because small shots were called sums.
- Fewer and larger shots: about one at her every other turn, for 2 to 6 lights. A fresh player had called the many small ones sums.
- **What has to be answered two turns early.** A Chain Ferry lays its chain across the place where she will lie, and a Depot Ship throws its ice there. Both are told two turns before, in red, for 6 lights. No card and no Tug stops them. The wheel gets her out if she puts it over on the turn it is told, and so does breaking the ship first. Nothing is laid while she is swinging, because then no order would get her out in time.
- Anchor, Fighters and Bombers go out once a fight. A deck of four Bombers, three Fighters and a Shutter won 28 of 100 for a player who only looks at this turn. Now it wins none.
- Her wake is open water, and a foe that fires out of it fires past every card. Only a Tug stops it. So whoever stays in one place opens the ice around her.
- After she fires there is steam for a turn, and every card that is no small ship goes out as a Tug, for an order.
- A Tug costs no order, takes one hit, and its bay fires past it. When it cost an order, took two hits and shut its bay, it was worth less than no card.
- A Hook goes off by itself at the first foe that comes past, with no Fire and no steam. So she can lay it and put the wheel over in the same turn, and come down on whom it holds.
- **Lights out.** With 4 lights or fewer, once a fight, for one order: 1 light is left, no foe fires this turn, none gets further than two spaces, and the wheel answers at once. It is the one bold thing left when she is going down.
- No fight stands still. A Laden Freighter is 10, 8, 6 and then 4: what it throws is its own ice, and empty it is a Freighter. The ice goes past every card and every Tug, for 4. Crushed, it gives 3 lights back. A Chain Ferry that runs beside her, more than three spaces off, can never hit her from there, so it lays its chain anew. A Depot Ship is 10, 8, 6 and then 4 in the same way, and left alone it breaks off when its ice is thrown.
- No long tail. When nobody of size 4 or more is left or due, the small ones break off at the end of the next turn, and the page says so. The last big ship breaks off after eight turns alone, and so do several that have nothing left to throw: an Icebreaker and an empty Laden Freighter lay at her sides for ever in 6 of 40 fights.
- **An Icebreaker cannot be crushed.** It lies in both last fights. She shoves it aside whole, so it runs from nothing. It takes 6 in one turn, which asks for a full side: before it came, every fight ended by crushing, and a side that was being filled hardly ever got to fire. It opens the ice where it lies, so it hits past any card, and only a Tug stops it.
- **A Chaser has an answer in the wheel.** It goes three spaces and not four. If the wheel is put over on the turn it fires, its next shot lands at her side, where a card takes it, and its label says so two turns before. With four spaces it took 2.1 lights a fight from a player who looks three turns ahead, and now 0.6.
- Long Roll, Escort and Deep Note are new. While a Deep Note stands on a bay, one crushing holds everybody else for the next turn, and the cracks go across the whole picture.

## The voyage

Three fights with one deck of ten, five to eight turns each. One light comes back after each.
Between them she takes two of one card, or none, and both lie in the next first hand. Before the last fight there is one of three parts, and one of them is always a new way to move.

Every offer holds one card of each plan, so a plan can be taken twice:

| Plan | Cards |
|---|---|
| A full side | Long Roll, All Hands, Held Breath, Echo |
| Under her | Deep Note, Winch |
| Small ships | Escort, Tug |

No Hook is offered. The first deck has the one that matters: without it, it won 18 of 100 of the last fights and not 45. More Hooks were the best card in every deck.

| Part | What it does |
|---|---|
| Telegraph | An order changes how far she goes by one space, at once |
| Bow Tugs | Once a fight, for one order, she swings this turn. The foes see it and choose again |
| Twin Breech | In a full side her middle bay counts 2 more |
| Grapnels | What a full side hits and does not break cannot fire next turn. A Laden Freighter loses that load of ice |

## The road

The fights of the road are places: three for a first stop, three for each plan, three hard ones and two before the wall. `road.mjs` draws each as a map of letters, and says at its top what the letters are. Two things lie on the ice there that no menu fight has.

- **A ridge** is ice pressed up. No foe crosses it and no shot goes through it. She breaks it when she comes over it, and a full side breaks it when it fires through. A Gust against it counts more, as against anything.
- **Open water** is there from the start and is the same as her wake: whoever fires from it hits past any card.

On turn one a line under the board says which of the two is there. The seed turns port and starboard about and moves the whole place by a space.

What each of the twelve ordinary fights costs of 12 districts, on Hard, for a player who looks three turns ahead with the first deck and two cards more (`node shadow/count.mjs road seeds=20 from=500`, 60 fights each, 23 December):

| Fight | Stands at | The answer | Costs | Turns |
|---|---|---|---|---|
| Between Two Ridges (`channel`) | first stop | swing when somebody lies beside her: nobody can step aside | 2.6 | 5.9 |
| An Old Lane (`old`) | first stop | shots from the open side pass any card, so load the other | 1.5 | 5.0 |
| A Chaser (`tail`) | first stop | a swing in time leaves the Chaser at her side | 2.9 | 5.1 |
| One Behind the Other (`row`) | a full side | one full side goes through two | 2.5 | 6.4 |
| Behind a Ridge (`behind`) | a full side | only a full side goes through a ridge | 2.4 | 7.0 |
| An Icebreaker (`breaker`) | a full side | a full side of 6, because she cannot crush it | 1.4 | 6.0 |
| Open Water (`open`) | small ships | only Tugs hold, and in steam any card is one | 1.7 | 5.1 |
| Five Line Boats (`boats`) | small ships | they go for small ships first | 2.2 | 4.9 |
| Out of Reach (`reach`) | small ships | a Torpedo, Bombers or the wheel | 1.9 | 6.9 |
| A Dead End (`pocket`) | under her | nobody gets out past her | 2.5 | 6.9 |
| A Ferry Line (`ferry`) | under her | swing along its line while she lies across it | 1.9 | 4.9 |
| Fast in the Ice (`frozen`) | under her | order the wheel a turn early, so that she comes down there | 1.6 | 8.0 |

No fight was lost. Another 60 seeds moved single numbers by up to 1. Such a player pays nothing in a quarter to two thirds of these fights: 25 of 100 of A Chaser, 65 of An Icebreaker. Until 23 December A Dead End, Out of Reach and A Ferry Line cost nothing in 67 to 81 of 100. Each has a foe more now, or a heavier one, and so has An Icebreaker. PARK, which never touches the wheel, pays 4 to 11 for the same fights and loses 60 to 88 of 100 of Out of Reach and of all three under her.

The three hard fights ask for about 4 and carry a part on their deck; the two before the wall ask for about 7. All five are places as well (120 fights each, `from=500` and `from=900`):

| Fight | Stands at | The answer | Costs | Lost of 100 | Turns |
|---|---|---|---|---|---|
| Two Laden Freighters (`laden`) | a full side, a Twin Breech on the deck | swing into the mouth of the crack, or a full side of 10 | 3.0 | 0 | 5.0 |
| A Depot in Its Berth (`berth`) | small ships, Grapnels | small ships over the open side, or come down on it | 4.1 | 2 | 5.2 |
| Two Ferry Lines (`lines`) | under her, a Telegraph | swing along one line, then along the other | 3.6 | 6 | 6.7 |
| Before the Wall (`wall`) | the wall | a full side for the Icebreaker, the ridges pin the others | 8.5 | 22 | 6.8 |
| The Depot Before the Wall (`works`) | the wall | reach it before its third throw | 6.6 | 5 | 6.5 |

The menu's Chain Ferries and Depot Ship cost 5.2 and 6.7 with the same deck. That is why they are not the road's hard fights.

The Depot Ship lies one row nearer to her line than it did first. One row farther out nobody reached it, its ice made the whole price, and with the same company the fight cost 5.6 on one set of seeds and 7.4 on the next.

A Chaser comes to both last fights, and small ships too: a drilled Fighters takes out a Chaser, and until 23 December it had nobody to go for there. The last offer before the wall was of no use in it.

Where a foe will come up is told two turns before and marked on the ice. The mark does not turn with her: it is right after a swing as well. One time in eleven somebody lay on it by then and the foe came up a space beside it, so for the next turn the page marks where it will really be.

A Chaser that is there from the start costs 3 in every fight, whatever is done. So it comes a turn later, or from farther astern.

## A whole road

`node shadow/count.mjs sail who=three seeds=30` sails whole roads through the Harbor, on Hard: `../run/sailor.mjs` chooses at the stops, and the player of the count plays every fight. The sailor takes cards of one plan, mends when she is hurt, buys a part when it can and picks its way by what is left of her. 90 roads for each line, so 4 or 5 off either way (23 December, before anybody played it).

| Player | Opens the wall, of 100 | Comes to the wall | Districts left there, of 12 |
|---|---|---|---|
| Three turns ahead | 87 | 97 | 5.6 |
| Two turns ahead | 59 | 83 | 5.0 |
| This turn and the next shot (60 roads) | 50 | 67 | 4.1 |
| This turn only | 8 | 27 | 3.7 |
| PARK | 0 | 2 | |

Those are the roads with the eight old cards. Counted again the same way with the nine new ones in the offers, a Chaser at each last fight and four of the ordinary fights harder (90 roads, 23 December):

| Player | Opens the wall | Comes to the wall | Districts left there | Full side, small ships, under her |
|---|---|---|---|---|
| Three turns ahead | 83 | 92 | 4.7 | 77, 87, 87 |
| Two turns ahead | 69 | 84 | 4.9 | 63, 73, 70 |

She comes there with 14.7 cards, 1.6 of them drilled, and pays 1.8 in a fight, 4.0 in a hard one and 6.6 at the wall. On 60 other roads the full side won 92 with the old cards and 80 with old and new, so its new cards are the weaker choice. The points below are about the old eight.

- **What it costs her.** Three turns ahead pays 1.8 in a fight, 3.7 in a hard one and 6.1 at the wall. A road has 3.4 fights, 1.4 hard ones and the last. She begins a fight with 9 to 11 districts all the way, because quiet water and the crew mend what a fight took.
- **Where the others end.** Nearly all at the wall: 10 of 100 for three turns ahead and 24 for two. Whoever looks at this turn only is lost anywhere, 9 at the first stop already.
- **The three plans.** A full side 93, small ships 80 to 87, under her 80 to 83.
- **Do the cards matter?** On the same roads: with cards of one plan 86, with whatever lies there 82, without a card 70. Without one she comes to the wall as often and is lost there three times as often.
- **Weak.** Late on a road One Behind the Other and Open Water cost her less than 1. The sailor is a guess at a sensible person: it never looks twice into a wreck and never takes an order back. Three roads of 90 did not end for the player of this turn only: it lays card after card, never fires two full sides, and two Freighters shoot at a Shutter for ever. Whoever fires once ends that.

## The drilled cards

Each of the sixteen cards an offer or the first deck can hold has a drilled form that does one thing more. It is never only a larger number. The nine of the road have theirs in the next part. In the rules it is a card of its own, `charge2` beside `charge`; `drill` in `core.mjs` says what is different, and `plain(id)` says which card it is in everything else. The texts stand beside the first ones in `../names/shadow.json`.

Counted with `node shadow/count.mjs drill seeds=20 from=700` on The Chain Ferries, The Depot Ship and Behind a Ridge, 60 fights each, 22 December. One copy of the card is drilled. A single price is good to about 1 district.

| Card | The drilled one | New thing, times a fight | Pays, plain | Pays, drilled |
|---|---|---|---|---|
| Charge | costs no order | 1.3 | 4.3 | 5.0 |
| Double Charge | is back in the hand the turn after it has fired | 0.8 | 4.3 | 4.7 |
| Shutter | is whole again next turn | 0.4 | 4.3 | 4.3 |
| Gust | goes off by itself | 0.8 | 4.3 | 4.2 |
| Hook | drags along beside her what it holds, so the wheel can be put over afterwards | 0.8 | 4.3 | 4.7 |
| Tug | takes the next hit for any bay of its side | 0.7 | 4.3 | 5.0 |
| Fighters | takes out a Chaser too | 0.8 | 4.3 | 6.0 |
| Torpedo | turns once, to a foe within 3 spaces of its side, and that ends its run for the turn | 0.9 | 4.3 | 4.2 |
| All Hands | counts small ships too | 0.3 | 5.1 | 5.5 |
| Held Breath | loses only its waiting to a hit | 0.3 | 4.9 | 4.8 |
| Long Roll | stays on its bay when it has fired | 1.4 | 5.4 | 4.2 |
| Say Again | copies the best bay of both sides | 0.7 | 5.8 | 4.8 |
| Escort | lies beside its bay as a Tug when it has fired | 0.5 | 5.6 | 5.7 |
| Winch | keeps the foe from firing as well, for two turns | 0.6 | 5.2 | 4.3 |
| Deep Note | holds the others when she swings as well | 1.0 | 5.1 | 4.6 |
| Bombers | come back to the spent cards | 0.5 | 5.6 | 5.5 |

One drilled card moves a fight little. With 150 fights each (`from=2000`) the plain deck pays 4.9, and a drilled Fighters 4.9, Hook 4.8, Tug 4.6 and Charge 4.5: what the table says against those four is luck. A drilled Torpedo is worth the most: 1.6 districts less in one count of 90 fights and nothing in the next of 60. A plain Torpedo often meets nobody.

## Nine more cards for the road

The menu's offers hold eight cards. The road has nine more, three for each plan: one plain, one seldom, one old (23 December). An old one is one great turn, once a fight. Every one has its drilled form. They are in the road's offers only.

| Card (id) | Plan, how often | What it does | Drilled | Worth without a plan | Worth in its plan |
|---|---|---|---|---|---|
| Cold Water (`cold`) | full side, plain | Counts 2. Once it has fired, there is no steam | can be laid in steam too | +11 | +2 |
| Closed Lids (`lids`) | full side, seldom | Counts 2. Foes take its side for empty, and come to it | that side fires before they do | +1 | +1 |
| Both Watches (`watches`) | full side, old | Next turn three more cards, and nothing costs an order | this turn too nothing costs an order | +7 | +6 |
| Mine (`mine`) | small ships, plain | No order. Lies beside its bay, hits the first foe that stops on it for 4 | and holds it for two turns | +4 | +13 |
| Powder Tug (`powder`) | small ships, seldom | No order. A Tug, and whoever hits it is hit for 4 | for every bay of its side | +3 | +13 |
| Every Boat (`every`) | small ships, old | A Tug goes out beside every bay | they are Powder Tugs | +9 | +25 |
| Waterline (`water`) | under her, plain | Counts 2, or 5 at a foe in open water | goes off by itself at that one | +6 | +6 |
| Hard Over (`swing`) | under her, seldom | Counts 1. When she swings it goes off by itself and counts 4 | stays on its bay | +25 | +13 |
| Hard Frost (`frost`) | under her, old | No foe moves or fires this turn | the wheel answers at once too | +14 | +6 |

Worth: how many more of 100 of the two last fights are won with two copies in the first hand than with none, give or take 6 (Closed Lids and Both Watches: one copy). Measured the same way without a plan, the eight old ones are worth: All Hands 29, Held Breath 23, Escort 17, Winch 15, Say Again 11, Long Roll 3, Tug -7, Deep Note -7.

In the two last fights each does its own thing 0.6 to 1.6 times a fight plain and 0.7 to 2.9 times drilled (`node shadow/count.mjs drill lineup=road.wall,road.works seeds=20`).

- **Mines, Tugs and Powder Tugs carry their names on the board.** Every Boat lends its Tugs: they never come into the spent cards.
- **No card draws in the middle of a turn.** Undo would show what lies on top of the pile. So Both Watches gives its cards next turn.
- **Pictures.** Eight borrow one from another card: Cold Water the Charge, Closed Lids `drill`, Both Watches `volunteers`, Powder Tug the Tug, Every Boat `rollCall`, Waterline `scattershot`, Hard Frost `stand`, and Hard Over the one that was there for it. Mine has none and shows a plain card.
- **Weak.** Closed Lids gives nearly nothing. Cold Water and Waterline give little in their own plan.

## How it was counted

Counted on 22 December 2026 with `count.mjs`, in fights or voyages won of 100, on Hard, on the rules as they stand. 480 voyages for a number can be 2 off either way, 120 can be 4 off, 40 fights 8. Two sets of 130 and 120 voyages with the same rules and the same player gave 24 and 41, so believe nothing that was counted on fewer than 400.

**Can it be won, and by whom?** Whole voyages, each with one plan for its cards, and the last fight with each part on the same voyages. Three turns ahead, 480 voyages for each number:

| Plan | No part | Telegraph | Bow Tugs | Twin Breech | Grapnels |
|---|---|---|---|---|---|
| Never takes a card | 30 | 38 | 36 | 39 | 39 |
| A full side | 41 | 45 | 53 | 52 | 50 |
| Under her | 39 | 48 | 48 | 45 | 45 |
| Small ships | 41 | 45 | 51 | 46 | 47 |

So with a plan it is 48 with a part and 40 without. The three plans are even, the four parts are nearly even, and whoever takes no card at all wins about 10 fewer.

This turn and the next shot, 120 voyages for each number:

| Plan | No part | Telegraph | Bow Tugs | Twin Breech | Grapnels |
|---|---|---|---|---|---|
| Never takes a card | 11 | 15 | 18 | 18 | 18 |
| A full side | 12 | 14 | 22 | 16 | 18 |
| Under her | 18 | 21 | 22 | 20 | 24 |
| Small ships | 11 | 13 | 15 | 15 | 15 |

This turn only: 0 to 7. PARK: 0.

**The fights by themselves.** The menu decks with all 12 districts, 40 fights each. The first three turn when nobody is beside her, as anybody does. PARK never steers. TAIL stays behind the foes.

| Deck | Player | The Chain Ferries | The Depot Ship | The Winter Convoy | The Last Depot |
|---|---|---|---|---|---|
| First Watch | This turn only | 8 | 58 | 0 | 0 |
|  | This turn and the next shot | 50 | 63 | 53 | 20 |
|  | Three turns ahead | 85 | 75 | 70 | 53 |
|  | PARK | 0 | 0 | 0 | 0 |
|  | TAIL | 0 | 58 | 0 | 0 |
| One Long Breath | This turn only | 28 | 65 | 35 | 8 |
|  | This turn and the next shot | 35 | 88 | 33 | 33 |
|  | Three turns ahead | 88 | 58 | 80 | 53 |
|  | PARK | 8 | 0 | 8 | 0 |
|  | TAIL | 3 | 0 | 0 | 0 |
| Under Her | This turn only | 0 | 28 | 8 | 5 |
|  | This turn and the next shot | 65 | 75 | 60 | 40 |
|  | Three turns ahead | 93 | 80 | 65 | 80 |
|  | PARK | 0 | 0 | 0 | 0 |
|  | TAIL | 0 | 8 | 0 | 0 |
| All Boats Out | This turn only | 45 | 78 | 33 | 28 |
|  | This turn and the next shot | 40 | 98 | 23 | 63 |
|  | Three turns ahead | 90 | 93 | 78 | 93 |
|  | PARK | 28 | 15 | 10 | 3 |
|  | TAIL | 0 | 45 | 0 | 0 |

**How long is a fight?** Three turns ahead: 6.4 to 8.6 turns in these sixteen, 7.3 on average. From the last big ship to the end it is 0.4 turns, and never more than two.

**What is Darken Ship worth?** (Lights out, until the words of all three toys change.) The first deck with 8 of 12 districts, 120 fights each, so 4 off either way.

| Player | The Winter Convoy, with it and without | The Last Depot, with it and without |
|---|---|---|
| Three turns ahead | 38 and 12 | 24 and 3 |
| This turn and the next shot | 31 and 24 | 7 and 1 |
| PARK | 0 and 0 | 0 and 0 |

**Does the offer say anything?** She has taken two of one card at the first offer. Now two more, on the same 320 last fights with 6 districts left. Each number can be 4 off either way.

| Taken first | Wins with none | Two more of one card |
|---|---|---|
| Long Roll | 31 | All Hands +26, Echo +26, Escort +22, Winch +18, Held Breath +13, Deep Note +12, Long Roll +9, Tug +3 |
| Winch | 48 | Deep Note +5, Long Roll, Escort and All Hands +4, Held Breath +3, Echo and Winch +2, Tug -3 |
| Escort | 41 | Tug +20, Winch +14, Long Roll +8, All Hands and Escort +6, Deep Note +4, Held Breath and Echo +1 |

So the second offer asks what was taken first. After Long Rolls, All Hands or Echo. After Escorts, Tugs. After Winches no card is surely better than none.

**Does a card do anything?** "In use" is how often one copy does what its own words say in the very next fight, and not only what any card does. "Voyages won" is with two of this card after the first fight, and then neither a card nor a part: 60 to 190 voyages each, so 4 to 6 off either way.

| Card | In use, each fight | Voyages won (without a card 27) |
|---|---|---|
| Winch | 0.5 | 48 |
| Deep Note | 0.2 | 37 |
| All Hands | 1.4 | 36 |
| Long Roll | 2.2 | 35 |
| Escort | 1.3 | 34 |
| Tug | 0.6 | 33 |
| Echo | 0.7 | 32 |
| Held Breath | 1.5 | 29 |

| Part | In use, each fight |
|---|---|
| Telegraph | 0.6 |
| Bow Tugs | 0.8, of 1 |
| Twin Breech | 5.2 |
| Grapnels | 0.6 |

**What is weak.**

- The Depot Ship gives one district back, and a player who still has all 12 has no reason to go near it.
- Nobody has said yet whether a person feels the choice. These are the numbers of players that count.
- The Winch is the best first card. For no order it was 66 against 24 without a card, and now it takes an order. Over a whole voyage its plan wins no more than the others.
- A Deep Note does its own work in one fight of four. A copy of Winch, Tug or Echo, and the Telegraph and the Grapnels, do theirs about every other fight.
- Whoever stays behind the foes wins 45 to 58 of 100 of The Depot Ship with two of the menu decks, slowly, in nine turns.
- Small ships are the plan that needs the wheel least. Two Escorts and two Tugs won 63 of 100 of The Winter Convoy for PARK when nothing was lost yet, and 30 with 7 districts left. It never won The Last Depot, nor a voyage.

## Tried and left out

- **Road cards that were tried (23 December), in wins of 100 at the two last fights.** A full side that goes off by itself: 15 fewer. The same card making Fire cost no order: 0 to 13 fewer. The same loading every open bay: 19 to 32 fewer, because foes stay away from a full side. A Second Bridge, one order more each turn while it stands: 1 to 4 fewer, also for no order. A Boat Deck, small ships cost no order: 20 fewer without a plan and nothing with one. Both Watches as "nothing costs an order this turn": 10 fewer to 3 more. A Mine that hits for 3 and costs an order: 7 to 11 fewer.
- **Drilled cards that did nothing.** A Double Charge that goes through everything in its way found nobody behind the first foe in 60 fights. One that goes off at whoever knocks it out did so once in eight. A Shutter that holds shots out of open water: never in 60 fights. A Hook that also holds whoever lies beside: once in ten. A Charge that goes on a bay in steam: in one fight of three.
- **A Depot Ship that gives three districts back when it is crushed.** 6 to 8 voyages more of 100 came home. It gives one.
- **A Depot Ship that no gun breaks (size 20).** Whoever does not come down on it by chance never ends the fight: 25 of 60 for PARK.
- **A Depot Ship that sends a Freighter every third turn until she lies on top of it.** Whoever looks one shot ahead broke the Freighters for ever: 31 of 40 fights did not end.
- **A Depot Ship that casts off after some turns as a Laden Freighter.** Five turns or seven, it changed nothing: 98 of 100 for three turns ahead and 58 to 68 for a blind wheel.
- **A chain in place of the ferry's own shot.** Three turns ahead still won 98 of 100. With both it is 85, and with ferries of size 5 it is 78.
- **Other things for The Depot Ship:** loads that make it 1 smaller or none, a torpedo every third turn, a berth nearer her line. None moved the count by more than 5 of 100.
- **Ice on her while she is already swinging.** No order gets her out then, so it is not thrown.
- **Foes that stand still in the dark.** Then Lights out crushed four or five ships at once. A player that only loads and fires, and puts the wheel over blindly when its bays are full, waited for 4 lights and won the last fight 93 times of 100, which is more than a player who looks three turns ahead. With one space to get away it was hardly less. With two, that player wins about none. With no limit the dark was worth nothing.
- Lights out for a turn in which nobody fires and nothing else. Players who had not ordered the wheel a turn before got nothing from it.
- Laden Freighters of 10 with five loads, four of them in a fight. Without the dark nobody won. The fights had been made that hard because of it.
- Davits, a part that brings two Tugs for one card. Used twice a fight, and it won no more than no part.
- Bow Tugs in every turn, for both orders. A fresh player used them once in a voyage, on the turn they lost. Bow Tugs that nobody sees coming won far more than any other part.
- Grapnels that hold what a gun hits. That repeated the Hook, and won far more than any other part. In the middle bays only, they won no more than no part.
- Grapnels that keep a Laden Freighter from throwing and leave the ice in it. It stayed at 10 for ever, and the fight stood still.
- A Twin Breech that counts 1 more in any turn. It asked for nothing, and it gave the least of the four.
- A Telegraph that answers one turn late. It was rung once in five fights.
- An Icebreaker of size 8, with hits of 6, or two of them in a fight. The first two changed nothing. With two, the fight went on for five turns after everybody else was gone.
- More Freighters in any fight. They get in each other's way and are crushed: no fight became harder.
- A Winch for no order. With three spaces, and with two, it was the best card in every deck.
- A Deep Note that holds for two turns. Two of them won 80 of 100 of the last fights, where the bare deck won 43.
- The Depot Ship two spaces nearer. Park won 5 or 6 of 10 there without ever touching the wheel.
- A Hook that waits for Fire. It held somebody in 15 of 100 fights.
- Ice that a Tug stops. One Tug was enough, every deck won alike, and fights stood still.
- Keeping the hand between turns. It did not make a foreign card cost anything.
- A card that counts more when she crushes somebody. It helped every deck a little and none much.
- A Deep Note that takes down whoever stands beside the foe she crushes. It won no more than a dead card.
- Parts that won no more than none: no steam after she fires, guns that reach 6 and miss what is near, a Tug that takes three hits, doors that stop the first hit or all ice on a full side, a black place one space longer.
- Parts that were best for every plan: a full side that counts three times, a loaded card that takes one hit more, doors that hold every turn, middle bays that count double.
- A deck without guns, Dead Weight. PARK won 92 of 100 with it while the Winch cost no order. (Until 22 December PARK put the wheel over whenever its bays were full. It was called a player that never steers, and it was not. Now it is.)
