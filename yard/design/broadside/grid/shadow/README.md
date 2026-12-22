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
- No long tail. When nobody of size 4 or more is left or due, the small ones break off at the end of the next turn, and the page says so. The last big ship breaks off after eight turns alone.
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

## How it was counted

Counted 2026-12-22 with `count.mjs`, in fights or voyages won of 100. 60 fights can be 6 off either way, 200 voyages 3 or 4, 480 fights 2. The numbers of the foes were picked after about twenty tries on the same fights, so the voyages were counted once more on 100 that none of them had seen, and the two runs agree.

**Can it be won, and by whom?** Whole voyages won of 100, from 200 for each number, each with one plan for its cards, and the last fight with each part on the same voyages.

Three turns ahead:

| Plan | No part | Telegraph | Bow Tugs | Twin Breech | Grapnels |
|---|---|---|---|---|---|
| Never takes a card | 22 | 30 | 34 | 24 | 38 |
| A full side | 34 | 44 | 43 | 35 | 47 |
| Under her | 34 | 42 | 55 | 38 | 48 |
| Small ships | 27 | 35 | 38 | 29 | 44 |

This turn and the next shot:

| Plan | No part | Telegraph | Bow Tugs | Twin Breech | Grapnels |
|---|---|---|---|---|---|
| Never takes a card | 28 | 30 | 35 | 30 | 35 |
| A full side | 36 | 37 | 39 | 38 | 44 |
| Under her | 34 | 36 | 44 | 34 | 42 |
| Small ships | 28 | 30 | 34 | 35 | 38 |

This turn only: 0 to 4, with any plan and any part.

**The fights by themselves.** The menu decks with 10 lights, 60 fights each. (An earlier table said 12 and was counted with 10 as well.) The first three turn when nobody is beside her, as anybody does. PARK never steers. TAIL stays behind the foes.

| Deck | Player | The Chain Ferries | The Depot Ship | The Winter Convoy | The Last Depot |
|---|---|---|---|---|---|
| First Watch | This turn only | 48 | 62 | 2 | 3 |
|  | This turn and the next shot | 92 | 97 | 40 | 30 |
|  | Three turns ahead | 93 | 100 | 23 | 45 |
|  | PARK | 65 | 75 | 2 | 0 |
|  | TAIL | 25 | 0 | 0 | 0 |
| One Long Breath | This turn only | 52 | 73 | 13 | 0 |
|  | This turn and the next shot | 93 | 98 | 22 | 23 |
|  | Three turns ahead | 98 | 98 | 58 | 47 |
|  | PARK | 53 | 70 | 18 | 7 |
|  | TAIL | 3 | 0 | 0 | 0 |
| Under Her | This turn only | 35 | 32 | 0 | 10 |
|  | This turn and the next shot | 92 | 83 | 80 | 27 |
|  | Three turns ahead | 95 | 98 | 52 | 70 |
|  | PARK | 32 | 60 | 2 | 0 |
|  | TAIL | 3 | 0 | 0 | 0 |
| All Boats Out | This turn only | 53 | 80 | 3 | 3 |
|  | This turn and the next shot | 100 | 100 | 33 | 37 |
|  | Three turns ahead | 100 | 100 | 75 | 62 |
|  | PARK | 78 | 83 | 12 | 5 |
|  | TAIL | 32 | 17 | 0 | 0 |

**How long is a fight?** Three turns ahead, with the lights and cards of a voyage: 5.5 turns for One Freighter, 7.2 for The Chain Ferries, 6.1 for The Depot Ship, 6.8 for The Winter Convoy, 6.7 for The Last Depot. She is shot at about every other turn. From the last big ship to the end it is 0.5 turns, and never more than two.

**What is Lights out worth?** The Winter Convoy and The Last Depot with the first deck and 12 lights, 120 fights each.

| Player | With it | Without it |
|---|---|---|
| Three turns ahead | 37 and 42 | 18 and 24 |
| This turn and the next shot | 49 and 34 | 43 and 21 |
| PARK | 3 and 0 | 0 and 0 |

**Does a card do anything?** After the first fight she takes this one card and nothing more. 60 voyages for each, three turns ahead, so a card has to be about 15 above the 18 to be sure of, and with nine of them a little more. Only All Hands is. "In use" is how often one copy does what its own words say in the very next fight, and not only what any card does.

| Card | In use, each fight | Voyages won (without a card 18) |
|---|---|---|
| All Hands | 1.3 | 45 |
| Winch | 0.5 | 35 |
| Long Roll | 1.1 | 35 |
| Escort | 0.7 | 33 |
| Hook | 0.3 | 28 |
| Deep Note | 0.7 | 27 |
| Held Breath | 1.5 | 25 |
| Echo | 1.0 | 23 |
| Tug | 1.0 | 22 |

**Is there a card to pass?** The first deck and five or six cards chosen for one plan, in the two last fights with 10 lights. Then one card more, on the same 480 fights. A difference can be 3 off either way, so only one of 6 or more is sure.

| Plan | Wins | One card more |
|---|---|---|
| A full side: 2 Long Roll, 2 Held Breath, All Hands | 67 | All Hands +4, Winch and Deep Note 0, Hook -1, Tug -2, Echo and Held Breath -3, Long Roll and Escort -4 |
| Under her: 2 Hook, 2 Winch, Deep Note, Gust | 68 | All Hands +7, Held Breath and Long Roll +5, Echo and Hook +3, Deep Note, Winch and Escort +2, Tug -2 |
| Small ships: 3 Escort, 3 Tug | 57 | All Hands +6, Deep Note +5, Hook and Escort +4, Long Roll +3, Echo, Held Breath and Winch +1, Tug -1 |

So once a deck is built, the next card hardly matters, and to take none is as good as most. An earlier count said that nearly every offer has a card that helps and that the middle card costs in 23 of 100. That count was wrong: the bare deck was played on four times as many fights as the cards, and the luck of the few fights the cards shared moved all of them together.

**What is weak.** Whoever looks three turns ahead wins 39 of 100 voyages with a part and 29 without, where 30 is wanted. Looking at the next shot only does almost as well, 36 and 32. All Hands is the one card that is surely worth more than none. One copy of Escort, Deep Note, Winch or Hook does its own work less than once a fight. Twin Breech gives the least of the four parts, 2 to 4 more voyages than none. The middle fights are safe for whoever looks ahead. PARK still wins 32 to 83 of 100 of them, slowly. About 1 fight in 200 does not end in 40 turns.

## Tried and left out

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
- A Winch that pulls three spaces for no order. It was the best card in every deck. For an order it was used once in two fights.
- A Deep Note that holds for two turns. Two of them won 80 of 100 of the last fights, where the bare deck won 43.
- The Depot Ship two spaces nearer. Park won 5 or 6 of 10 there without ever touching the wheel.
- A Hook that waits for Fire. It held somebody in 15 of 100 fights.
- Ice that a Tug stops. One Tug was enough, every deck won alike, and fights stood still.
- Keeping the hand between turns. It did not make a foreign card cost anything.
- A card that counts more when she crushes somebody. It helped every deck a little and none much.
- A Deep Note that takes down whoever stands beside the foe she crushes. It won no more than a dead card.
- Parts that won no more than none: no steam after she fires, guns that reach 6 and miss what is near, a Tug that takes three hits, doors that stop the first hit or all ice on a full side, a black place one space longer.
- Parts that were best for every plan: a full side that counts three times, a loaded card that takes one hit more, doors that hold every turn, middle bays that count double.
- A deck without guns, Dead Weight. PARK won 92 of 100 with it once the Winch cost no order. (Until 22 December PARK put the wheel over whenever its bays were full. It was called a player that never steers, and it was not. Now it is.)
