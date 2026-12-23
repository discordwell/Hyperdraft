# Full Side

A toy on squares. She lies in the middle with five guns a side. Cards go into guns, and a side's number is the sum of its loaded guns.
Fire a side, and every ready gun hits for the whole number. What wrecks a foe flies on into the next one behind it. A weaker shot does nothing.
The wheel answers one turn late.

Open `index.html`. In the address, `#fight` skips the refresher, and `?ship=block` puts a grey block in her place, which is quick on a slow machine.

| File | What it is |
|---|---|
| `core.mjs` | The rules of the fight, in her frame: cells ahead of her middle, cells to her right |
| `rules.mjs` | The same rules as the shared table and the players read them; fights, decks, parts |
| `road.mjs` | The fights of the road she sails (`../../run/README.md`), and which trade meets which. They are not in the menu. `ROAD` in `rules.mjs` is all the road takes from this toy |
| `words.mjs` | The words, from `../names/fullside.json` |
| `seat.mjs` | Her from above, small, on the page where a part is taken: its place and its guns are lit. `SEAT` in `core.mjs` says where each part sits |
| `page.js`, `page.css` | The marks beside her guns, a foe's pill, the button of each side |
| `lessons.mjs` | The refresher and the eight moving pictures of "Where to be" |
| `test.mjs` | `node --test fullside/test.mjs` |
| `mouse.check.mjs` | A hand on the built page, with a mouse and with a finger |
| `count/` | The design's players on these rules (`minds.mjs`), and how often a deck wins with them (`count.mjs`). `sail.mjs`: whole voyages. `offer.mjs`: is the second offer a choice. `table.mjs`: which card goes with which. `half.mjs`: what a card costs a built deck. `taken.mjs`: how often a card is used. `road.mjs`: what a fight of the road costs her |
| `proof.mjs` | The hard fights for the players' table: `node players/table.mjs fullside/proof.mjs` |

After a change to the rules, the words or the page, or to `../board/`: `node board/build.mjs fullside`, from the folder above.

## Where it differs from its design

- A card that does not fire (Shutter, Trapdoor) counts, and stays in its gun. The design spent it.
- Roll Call counts 2 for each small ship that is out, and then calls them home: when its side fires, all small ships come back to the hand, lost ones too. They cost no order that turn. The card is then out for the fight.
- On Hard a loaded gun stops 1 of a hit, not all of it. Heavier foes come on Hard, and 2 lights come back between fights, not 4. Regular has none of the three.
- A Freighter comes on one space a turn, not two.
- Her Torpedo hits for 1 more than the number of the side it leaves, not for 5. With a plain 5, one of them in twelve cards won 71 of 100 hard fights for a player who only looks at this turn.
- Bombers hit for 4, and 2 more for each other small ship that is out, other Bombers that strike in the same turn as well. Once they have struck they come home, to the cards that are spent, or to the hand with a Flight Deck.
- Fighters cost two orders once some have been shot down in this fight, until a Roll Call brings those back. The first deck has one, so they change nothing there. A Trapdoor costs no order in a gun that a foe stands before: the Winch brings one there, and so does the wheel.
- The Winch and the Tug cost no order. Hard Over costs none while the wheel is over, Roll Call none while a small ship is away.
- Double Charge is Hard Over, the card for the wheel: it counts 1, on the turn after she swings 2, and 4 if a Held Breath lies on its side. As a plain 2 it was the best card anywhere.
- The first deck is six Charges, two Shutters, a Held Breath, a Hard Over, Fighters and a Winch, not eight Charges, two Shutters and two Tugs.
- The last foe alone turns away and the fight is won. It stays while it is astern of her, and while it could sink her within two turns (`last` and `won` in `core.mjs`).
- A hit on Held Breath costs lights too. Held Breath grows by 2 at the end of a turn if a Hard Over lies on its side or Fighters were out in that turn, else not at all, and ends at 7. Grit counts the cards knocked out this fight, up to 5, and 2 more for each Trapdoor that went off. Trapdoor counts nothing.
- A Toll Boat or a Torpedo Boat on the side of a Freighter that comes on hides behind it, and does not shoot from there. So a row forms, and waiting for it pays.
- With an Anchor the wheel costs no order and answers this turn; then it is hauled in, and the wheel does not answer for two turns (23 December). The Second Engine draws her ahead at once: all beside her fall back two guns, once a turn. The Flight Deck sends out Fighters of its own every fifth turn, and closes no guns. The End Guns fire ahead when nobody is beside them, and sideways otherwise. The design's versions did little or nothing (see below).
- Her own shots pass over her own Torpedo. A side that fired after one had gone out past it wrecked it.
- A Freighter astern hits both guns 5 and the stern between them, 2 lights that no gun can stop.
- Fighters cannot be sent at a Freighter. It does not shoot, so they would be lost for nothing.
- She has cells at bow and stern without guns, so that she is the shared ship, three by seven.

## Hard, and what it costs

Somebody who had never seen the game won a whole voyage on Hard with 12 of 12 lights. A loaded gun stopped every hit whole, so a perfect turn cost nothing, and more foes changed nothing: with five, seven or nine in the first fight the strongest player still kept 10 of 12 lights or lost at once.
So on Hard a loaded gun stops 1 of a hit. A hit of 2 costs 2 lights at an open gun and 1 at a loaded one, and the Chaser's shot of 1 at every gun is still stopped. Two more things come with it:

- The first fight has two Fire Boats that stand on both sides from the start and shoot in the same turn. In the later ones Fire Boats come to the side she loads less, and their label says so. Nobody can lose a light on turn one.
- **Something in every fight has to be answered two turns early, and is told on the first turn.** Two foes do that, on Hard only:

| Foe | Size | What it does | What answers it |
|---|---|---|---|
| Gun Barge | 8 | Lies ahead from the first turn, with its timer: 5 in the first fight, 4 in the others. From there its shot costs 5 lights that no gun stops, every third turn | After a swing it lies beside her for one turn, then ahead again. So the wheel two turns before, and a side of 8 that is ready when she comes round. End Guns reach it ahead. Fighters take one shot |
| Laden Freighter | 8 | In the two long fights, at the end of turn 1, on the other side from the first Freighter. Hits each of three guns for 3, a loaded one for 2 | Her bow, where it glances off and comes again 1 smaller; or a side of 8 |

No fight has more foes than before: they took the places of Toll Boats, Chasers and one late Fire Boat. Each fight on Hard is a list of its own in `rules.mjs` (`hard`), with a sentence of its own.

How it was found, in the last fight, played by THREE with 40 boards from 9 lights, 48 fights each (7 off either way). Before it was 92 of 100, and after turn 4 she lost less than half a light a turn:

| In the place of two Toll Boats | Won of 100 |
|---|---|
| A far gun of size 5 that stays where it is when she swings, or two of them at right angles | 90 to 100 |
| The same with a shot of 7 lights, or every third turn | 100, 98 |
| A gun of size 5 that goes back ahead after a swing, one or two | 96 |
| The same, size 7; size 9 | 81, 85 |
| A Laden Freighter alone; two of them | 88, 88 |
| Both | 83 |

So the size does it, not the shot. A side comes to 5 without a plan, and whatever 5 wrecks is no question. One hard fight does not bring her down either; three in a row do, because the lights are carried over.

**Whole voyages on Hard, 22 December, 18:30** (seeds 501 to 692, two copies of a card, one card of each plan in every offer; THREE keeps 40 boards a turn). 192 voyages can be 4 off either way, 96 voyages 5:

| Player | What is taken | Come home | First fight | Second | Third |
|---|---|---|---|---|---|
| THREE | the plan's card and part | 46 of 100 (192) | 100 won, 9.8 lights left | 91, 8.1 left | 51, 4.8 left |
| TWO | the same | 5 (96) | 77, 6.9 left | 45, 5.5 left | 15, 3.0 left |
| THREE | the plan's card, any part | 52 (192) | 100 | 91, 8.1 left | 57, 4.8 left |
| THREE | any card, any part | 41 (192) | 100 | 91, 7.4 left | 45, 4.8 left |
| THREE | a card of another plan, any part | 37 (192) | 100 | 91, 7.4 left | 41, 4.4 left |
| THREE | no card, any part | 20 (96) | 100 | 88, 7.8 left | 23, 3.8 left |

That looks like a choice, and was not one yet: see "Which card goes with which". With the cards and offers that came out of it, 21:00: THREE with the plan's card and any part 47 of 100 (128 voyages), fights won 99, 88 and 54; TWO 6 (96). Compare cards with the same part for everybody (`PART=any`): the Bellows is the strongest part and belongs to no plan.

**Numbers of THREE from before that are void on Hard, here and further down.** Until 17:15 it kept 10 boards a turn and at most 4 with the same fire and wheel, so a card that pays two turns later was thrown away before it paid. On the old Hard and the same 96 voyages it brought home 47 of 100, 46 with any card and part, 43 with the wrong ones and 19 with nothing; with 40 boards and 16 of a kind 75, 89, 79 and 52, and TWO 14 for 4. No card can show what it is worth when 9 of 10 voyages come home anyway.

Regular, by the narrow player, 48 voyages each: THREE 98 of 100, NEXT 19, PLAIN 40.

- The second and third fights are counted of those who came to them.
- The bolder cards (below) made Regular easier: before them THREE came home in 88, NEXT in 13 and PLAIN in 2. Hard was set again for them, Regular was not.
- THREE weighs lights more on Hard than on Regular (4 against 1.6 in `worth`). With the old weight it brought home fewer. A bar for the strongest player has to be set against the best weight.
- A Toll Boat more in the first or the middle fights changed nothing: 53 to 56 of 100, against 53 without.
- Tried and left: everybody loads one turn less (THREE still won 3 of 4 voyages), and one light through every loaded gun, whatever the hit (then the Chaser costs 5 whether the guns are loaded or not).

`FOES=regular` before `count.mjs` or `sail.mjs` counts Regular. `half.mjs` counts on Hard, `FOES=regular LIGHTS=6` as before 22 December, 16:30.

## Which card goes with which

The owner: "adding a card that's kind of mid is a cost." So a card has to be good with its own plan and poor with another. The voyages alone do not tell that: a plan's card beat the wrong one by 15 because Held Breath is a strong card, not because it fitted. Pairs do: the last fights on Hard, two of one card and two of another, every pair on the same seeds. Won of 100, nothing taken 0 to 10:

| Version | Pairs of one plan | Mixed pairs |
|---|---|---|
| Pools as they were: Held Breath, Hard Over, Torpedo; Roll Call, Bombers, Tug, Fighters; Grit, Trapdoor, Shutter | 22 | 19 |
| Torpedo and Shutter out, Fighters to Held Breath | 38 | 26 |
| and Held Breath grows by 2 only with a Hard Over on its side, else by 1; Roll Call free while a small ship is away; Grit 2 more for each Trapdoor | 35 | 23 |
| and Hard Over 2 after a swing, 4 with a Held Breath on its side; Bombers 2 for each other small ship, not 1 | **44** | **24** |

The last one stands. Pairs of one plan play 48 fights each, mixed ones 24; the two means are 3 off either way.

| Card | With its own kind | With others | Best friend |
|---|---|---|---|
| Held Breath | 51 | 35 | Hard Over 52, Fighters 50; but a Tug 63 |
| Hard Over | 47 | 28 | Held Breath |
| Fighters | 46 | 21 | Held Breath |
| Bombers | 44 | 19 | Tug 67 |
| Tug | 47 | 37 | Bombers |
| Roll Call | 24 | 17 | Tug 27 |
| Grit, Trapdoor | 46 | 20, 16 | each other |

- **A Torpedo and a third Shutter are not offered any more.** With any other card they won what nothing wins (Torpedo -6 to +6 with six of eight). Both cards still exist; the first deck has two Shutters.
- Two number cards do not add up as long as every foe needs 5. Since two need 8 on Hard, they do.
- Tried and left: Hard Over and Fighters free beside a Held Breath, a Tug free only while another ship is out, Bombers 2 a ship without the 4: 35 against 23, and the boats were weaker. Without its bonus Grit with Trapdoors wins 31, with it 46. Without its order Roll Call with Bombers wins 21, with it 8.
- Two were changed after this: Roll Call counts the small ships, and Held Breath grows only with its own kind (below).

**The same card twice is no plan.** In whole voyages the second offer was still no choice with these cards: from the same fight and with the same part, the plan's card won 42 of 100 last fights, a wrong one 39 and none 35 (`count/offer.mjs`, 240 voyages, 4 off either way). `count/table.mjs` found why. It plays two of every card and then two of every other one, of the same one, or nothing, 12 last fights each, with the same part by lot for a seed:

| First card | Another of its plan | The same again | A wrong one | None |
|---|---|---|---|---|
| Any | **62** | 35 | 37 | 29 |
| Held Breath, Hard Over, Fighters | 57 | 36 | 38 | 39 |
| Bombers, Tug, Roll Call | 65 | 50 | 40 | 31 |
| Grit, Trapdoor | 67 | 13 | 31 | 13 |

- A third of the plan's cards in an offer were the card she had already taken, half of them with Grit and Trapdoor. So a card she has taken is not offered again (`fresh` in `VOYAGE`).

**The second offer now**, whole voyages on Hard, the last fight from the same offer with each card and with none, always with the same part (`count/offer.mjs`, seeds 501 to 980; 418 of 480 voyages come so far). Won of 100:

| First card | The plan's card | A wrong one | None | The plan's card leads by |
|---|---|---|---|---|
| Any | **57** | 35 | 33 | 22, 3 off either way |
| Held Breath, Hard Over, Fighters | 60 | 44 | 44 | 16, 4 off |
| Bombers, Tug, Roll Call | 59 | 34 | 31 | 25, 5 off |
| Grit, Trapdoor | 51 | 27 | 22 | 24, 4 off |

Each of the eight gives something in its own plan (4 by Fighters, 10 by Roll Call, 19 to 45 by the others) and at most 8 in another (Held Breath). Whole voyages: THREE 51 of 100 (192), fights won 97, 90 and 58; TWO 1 (96).

Before Roll Call and Held Breath were changed, the lead was 16: 54, 37 and 33. From that count:

- With an Anchor nearly everything wins: 81, 73 and 64. With any other part the plan's card leads by 13 to 25.
- Fighters and Roll Call as the second card of their own plan won no more than none there (47 against 57, 28 against 47, each 10 off). Both counted again behind six first cards, 36 last fights a pair on the same seeds (a mean of two pairs is 6 off, of four 4):

| Second card | Behind a card of its plan | Behind the others |
|---|---|---|
| None | 39 (Bombers, Tug), 46 (Held Breath, Hard Over) | 35 (all but Bombers, Tug), 31 (all but Held Breath, Hard Over) |
| Roll Call as it was, it counted nothing | 46 | 33 |
| **Roll Call counts 2 for each small ship out** (now) | **58** | 36 |
| Fighters as they are | 56 | 40 |
| Fighters free while a Tug or Bombers are out (left) | 56 | 53 behind Bombers and Tug, was 47; 33 behind Grit and Trapdoor |

- Held Breath helped every deck there (45 against 25 as a wrong card; the other wrong cards gave between -6 and 13). So it now asks for its own kind and keeps its number. Three forms as the second card, 36 last fights a pair (a mean of two pairs is 6 off, of four 4):

| Held Breath grows | Behind Hard Over and Fighters | Behind the others |
|---|---|---|
| by 1 a turn, by 2 with a Hard Over on its side (before) | 58, none 35 | 51, none 31 |
| by 2, only with a Hard Over on its side (left: Fighters no longer go with it, 42 where it was 69) | 47, none 32 | 38, none 28 |
| **by 2, with a Hard Over on its side or on a turn Fighters were out** (now) | **61**, none 26 | 42, none 31 |
- Tried and left, 144 voyages each: another first deck. With one card of each plan (Held Breath, Tug, Trapdoor, Winch) the plan's card won 37, a wrong one 32 and none 26, and 109 came to the last fight; without Held Breath and Hard Over (Fighters, Torpedo, Tug, Winch) 42, 33 and 19, and only 85 came so far.

## Does what one takes do anything?

A fresh player of another toy won a voyage and said: "The starting cards did the work." So it was counted here too, with `count/taken.mjs`: the same voyages on Hard, once with nothing taken and once with each card or part, played by THREE. A use means that its own words happen: a Hard Over counts 3 or is laid free, a Held Breath has waited, a Tug takes a hit.

Before, only one of eleven cards was worth taking. The table gives how often a card is used for its own words in the very next fight, for each copy in the deck, and in how many of 100 fights at least once. "It gave" is the voyages of 100 that come home with it, less those with no card: 40 before (89 voyages), 38 now (170, seeds 501 to 692). Each such number can be 5 off.

| Card | Used, before | It gave | What was changed | Used now | It gives now |
|---|---|---|---|---|---|
| Bombers | 0.0 (2) | -27 | hit for 4, not 2; come home after they strike | 1.4 (93) | +20 |
| Shutter | 0.6 (71) | +3 | nothing | 0.5 (71) | +17 |
| Hard Over | 0.4 (63) | -4 | costs no order while the wheel is over | 2.1 (98) | +15 |
| Fighters | 0.9 (99) | +22 | two orders once some are lost; not at a Freighter | 1.0 (98) | +14 |
| Roll Call | 0.5 (51) | -12 | nothing | 0.5 (49) | +12 |
| Torpedo | 0.4 (34) | -4 | 1 more than the number of its side | 0.9 (67) | +12 |
| Grit | 0.5 (36) | -7 | nothing; the counted player | 0.6 (52) | +11 |
| Trapdoor | 0.9 (87) | -1 | costs no order where a foe stands before the gun | 0.8 (76) | +11 |
| Tug | 1.1 (63) | -5 | costs no order | 1.3 (80) | +7 |
| Held Breath | 0.1 (18) | -5 | grows by 2 a turn, not 1 | 0.8 (79) | +2 |
| a second Winch | 0.5 (58) | -23 | costs no order; no longer offered, one is in the first deck | | |

- **Orders are scarce here, cards are not.** That is why "costs no order" makes a card bold, and a larger number often does not.
- Part of it was the counted player: it laid a Grit that counted nothing, and a Hard Over whether she was about to swing or not. It looks at that now (`nextTurn` in `minds.mjs`). Grit went from -7 to +18 by that alone.
- **Fighters, Bombers and Trapdoor.** Before the last change they gave +21, +4 and +8 on seeds 201 to 392, where 37 come home with nothing taken. Fighters were far ahead of every other card, and the other two gave nothing to go for.
  - Fighters: one flight out at a time changed nothing (+22). Only at a foe that does not shoot this turn, only at a foe beside her, or never at a Chaser made Hard harder, for the first deck has one: 14, 22 and 31 came home with nothing taken. Two orders once some are lost leaves the first deck as it was, and gives +12.
  - Bombers: no order for them gave +7, a strike at once +4, home only with another small ship out +4, home always +15.
  - Trapdoor: a hit stopped whole gave +11, no order anywhere +14, a count of 1 while it waits +15, no order where a foe stands before the gun +13. The last one goes with the Winch and the wheel.
- Tried and left: Grit with 1 more (+26 to +29, the best card of all), Fighters for two orders (+5), a Held Breath that grows by 1.

The parts are counted in the last fight. "Won" is that fight won of 100, less the same fights with no part: 35 before (79 fights), 18 now (130).

| Part | Used, before | Won, before | What was changed | Used now | Won now |
|---|---|---|---|---|---|
| Bellows | 1.2 (81) | +18 | nothing; the counted player | 1.1 (71) | +34 |
| Flight Deck | 0.0 (0) | -12 | Fighters of its own every fifth turn; it closes no guns | 1.2 (75) | +29 |
| Cross Passage | 1.3 (77) | +21 | nothing | 1.6 (82) | +24 |
| Anchor | 0.0 (1) | +0 | every time, not once a fight; costs no order; shakes no card | 5.1 (100) | +22 |
| Second Engine | 0.2 (11) | +7 | at once, not after the shots | 2.7 (72) | +12 |
| End Guns | 1.3 (66) | +6 | fire sideways too when somebody is there | 1.4 (68) | +12 |

- **What is still under one use.** A Shutter stops a hit in every second fight for each copy, but there are three of them then. Roll Call can be used once a fight, and in half of the fights it calls nobody. A Held Breath waits in two of three fights for each copy, and there are two then. Grit counts 2 or more in every second fight; it pays in the last one.
- The use of a part or a card says that it happens, not that it helps. That is why both are counted.
- The Boats, the built deck, is won by PLAIN in 40 of 100 fights without a Flight Deck and in 90 with it. Its free Tugs then come home every time, whatever the deck sends out itself. It is no deck one can have on a voyage.

## The last one alone

Somebody waited two turns for one Freighter that could do nothing. Counted on Hard, the last foe stood alone for 2.6 turns of the first fight and 3.5 of the second, about a third of the fight, and cost 1 to 1.5 lights. Now it turns away, and a fight ends two turns sooner.

- **Not from astern.** Without this the first fight on Regular was won in 3 turns by everybody, and nobody touched the wheel. The Chaser is always astern, so it has to be turned to.
- **Not while it could sink her within two turns** (`soon` and `stays` in `core.mjs`; `most` in `FOES`: 2 for a Toll Boat, 4 for a Fire Boat, 5 for a Chaser, 6 for the other two). So the last fight keeps its end when she is nearly dark. The page says so beside the foe: "could sink her", "turn a side to it".
- The rule gave the strongest player about 10 voyages in 100 on Hard. The second Chaser in the first fight takes them back.
- **The end of a fight, after that** (96 voyages by THREE on Hard). For the last 0.8, 0.9 and 1.1 turns of the three fights nothing can go wrong: even CARELESS, who lays cards anywhere, wins and loses no light more, in four shuffles out of four. It is more than two turns in 0, 0 and 3 of 100 fights. For the last 2.1, 1.7 and 2.5 turns nothing goes wrong for somebody who plays each turn well (PLAIN). In most of those turns two to five foes are still there and want an answer, so no rule was added.
- A board in the lessons always has somebody who is still to come, so nobody turns away there.

## The road's fights

Three for each trade and three for the first stop, in `road.mjs`. The trade is the people in it: whoever meets One Great Side fights large ones and what hides behind them; The Boats, those no gun faces; Give It Back, those who shoot often. Each asks one thing and says it in one line.

Districts of 12 that each costs on Hard, with the first deck and one of each of two cards of one plan (`node fullside/count/road.mjs 8`, THREE, 24 fights each, about 0.5 off either way; in brackets how many of 100 cost nothing; 23 December, with the three first blows):

| First stop | | One Great Side | | The Boats | | Give It Back | |
|---|---|---|---|---|---|---|---|
| A Freighter | 0.4 (83) | Two Freighters, *powder* | 2.2 (17) | Two Torpedo Boats, *powder* | 2.5 (13) | Two Fire Boats and a Powder Boat, *powder* | 3.4 (0) |
| Three Line Boats and a Chaser | 1.3 (25) | One ahead, one astern, *water* | 3.3 (17) | Two Chasers, *water* | 2.1 (17) | Eight Line Boats | 1.9 (0) |
| A Fire Boat on each side | 1.5 (38) | A Laden Freighter, *inspection* | 3.1 (25) | All round you, *inspection* | 3.1 (4) | Two Chasers and a Freighter, *water* | 3.3 (8) |

- They take 3 to 6 turns, and none was lost. In italics whose first blow it is: "The first blow", below.
- PLAIN, who sees only this turn, paid 2 to 9 for the fights as they were before the Powder Boat and lost a third of them; CARELESS lost most. So each asks something.
- What makes a fight dear is two of them who shoot at the same END. A Powder Boat and a Chaser that both fired at the second one cost 4.8; with the Chaser one turn later 1.6.

### The first blow

A person came through the whole Harbor on Hard with 12 of 12 districts after every fight, and missed being afraid. With their deck (three Hard Over, three Held Breath of which two drilled, Bombers) and their parts (Anchor, Cross Passage, Bellows, End Guns) the strong player lost next to nothing either, and no more when it searched four times as wide. So it was not that THREE is too narrow. The foes were wrecked before they fired (`count/person.mjs`; districts a fight costs, 24 fights for THREE and 16 for the wide one):

| Fight | Anchor as it was | hauled in for two turns | no Anchor | the wide one, the same three | foes that ever fired |
|---|---|---|---|---|---|
| a plain one of One Great Side | 1.1 | 0.8 | 2.1 | 1.1, 0.7, 2.3 | 0.8 to 1.2 |
| The Relief Shift | 1.8 | 2.2 | 3.3 | 2.4, 2.8, 2.8 | 2 |
| the one that stood at the wall then (Two Torpedo Boats) | 0.5 | 0.8 | 0.5 | 0.7, 0.4, 0.5 | 0.1 to 0.3 |
| The Harbormaster | 0.7 | 1.0 | 1.2 | 0.6, 0.9, 2.1 | 0.5 to 1.1 |

So there is a **Powder Boat** (4) in eleven of the fourteen fights after the first stop. It lies off her bow or her quarter, where no gun reaches it, and fires at the end of the second turn at the two guns nearest to it; the first line of the fight says when and at which. Then it comes beside her and can be wrecked. On Hard two loaded guns let 2 through and two open ones 4, Fighters take the shot whole. (These numbers are from when it alone had that place.) So nobody loses anything on turn one, and on turn two the question is which blow to take. Of the fights that carry it, 10 of 100 cost nothing, before 25 to 33; to make room each lost one or two of those who came later. With the strong deck a plain fight costs 1.1 now, the Relief Shift 4.2 and the Harbormaster 2.1.

**Three kinds share that place now** (the lead, 23 December: "the same boat every time becomes furniture. Let two or three kinds share that work, each asking its own question"). All three lie where no gun reaches them, are said in the first line of the fight, and come beside her afterwards. In the code they have `lobs: 1`.

| Boat | Its first blow | What it asks |
|---|---|---|
| Powder Boat (4) | hits the two guns nearest to it | which two guns stand open then |
| Inspection Boat (3) | takes one order from the next turn | what has to lie in a gun before that turn |
| Water Boat (4) | shuts the two guns nearest to it with ice for two turns: no card goes in, and the one in it does not fire | with which side she fights those two turns |

- The Powder Boat is in six of the fourteen fights, the Water Boat in three, the Inspection Boat in two; the others have none. Within a trade no two fights have the same, and the chart puts no two alike at stops that follow each other, as long as the trade has another (`opens`, in `../../run/road.mjs`: 6 of 5744 neighbours in 2000 charts were still alike).
- An order less and two shut guns cost nothing by themselves. Put in the Powder Boat's place with nothing else changed, they made the Two Chasers and the Laden Freighter cost 0.0 and One ahead, one astern 0.4. It hurts when somebody fires in just those turns: a Fire Boat that lies before the shut guns, a Chaser a turn earlier. So each of these fights has one like that.

### The hard ones

Four, seen on the chart from the first stop, each with the part that stands on its largest ship's deck. Each is the kind of fight that part is for, so whoever has read it can plan a way there. Districts of 12 it costs on Hard, with the first deck and one of each of two cards of one plan (`node fullside/count/road.mjs 8 road.hard.both`, THREE, 24 fights each, about 0.7 off):

| Fight | What it asks | On its deck | Costs | Great Side, Boats, Give It Back |
|---|---|---|---|---|
| The Salvage Company | a Freighter from each side, one of them held off by a Fire Boat, and a laden one after them | Long Gallery | 4.4 | 5.6, 2.8, 4.9 |
| The Gate Crew | an 8 ahead and an 8 astern: one swing brings both beside her for a turn; a Powder Boat off her bow | Bellows | 6.0 | 5.8, 5.5, 6.8 |
| The Pilot Service | two Chasers astern, two Torpedo Boats far out: none comes before a gun by itself | Boat Yard | 3.7 | 3.0, 3.6, 4.4 |
| The Relief Shift | somebody new at the end of every turn, and ready to fire | Blast Doors | 3.7 | 4.9, 3.6, 2.5 |

- THREE loses 4 of 100 Salvage Companies and 8 of 100 Gate Crews with a deck like that, and none of the Pilot Service.
- What makes one of them harder is who comes in the first two turns. The Relief Shift with a second Powder Boat, ready to fire when it came, cost 6.2, and 7.3 with the strong deck above; with a Line Boat in its place 3.7.
- A plain Freighter astern in the place of the Gate Crew's laden one made it 2.3, and nobody had to choose any more.

### A fight grows

Three careful people sailed the Harbor on Hard and three came through, where the strong player with the first deck brought 69 of 100. So people are stronger than it, or their decks are. The bar is counted since then with **the cards and parts two of them had at each stop** (`PEOPLE` in `count/stops.mjs`), in every fight that can stand there, and the aim is the lead's (23 December): from stop 3 on a plain fight costs such a deck about 2 of 12, a hard one 4, the last one 5; the first stop stays mild, and nothing on turn one without a choice.

- **From the third stop on somebody more comes**, in the second or third turn: `more` beside `foes` in `road.mjs`. Usually a Fire Boat or a Torpedo Boat, on the side the fight leaves free.
- **From the sixth stop on everybody is one size heavier** (`heavy`; the Chain is not), so that a volley no longer ends it. Nobody more than doubles.
- `GROWS` in `rules.mjs` holds the two stops; the road hands `start` the stop as `at`. A fight started without it is as at the first stop.

What a fight costs those two decks, districts of 12 (`node fullside/count/stops.mjs 2`, THREE, all fights of the stop; in brackets how many of 100 cost nothing):

| Stop | plain, before | plain, grown | hard, before | hard, grown |
|---|---|---|---|---|
| 3 | 2.2 | 3.1 (22) | | |
| 5 | | 2.6 | | 3.2 |
| 6 | 2.1 | 3.7 | 2.4 | 3.6 |
| 8 | 2.0 | 3.1 | 3.7 | 3.4 |
| the wall | 1.3 | 2.5 | | |

- Before, a third to a half of them cost nothing at all.
- At the wall the deck that swings pays 1.6 and the one that fights with one side 3.4. That is less than the 5 it should be, but a first deck pays 5.8 there, and a road does not bring everybody a deck like these two.
- A second size more from the eighth stop was tried: whole roads went from 42 to 40 of 100, which is nothing, and Line Boats of 3 looked absurd. It is out again.

## The drilled cards

On the road a card can be drilled, once, at the price of two of the three watches between two stops, which would have mended four districts. It is then a card of its own, `breath*`, and still a Held Breath to whoever asks for one (`base` in `core.mjs`). By the lead's rule what multiplies is another, a count, a reach or a condition gone, never only a number, and its text differs in as few words as it can: `drill` in `words.mjs` takes only what is replaced.

What it gives: districts of 12 left after a last fight on Hard, two copies of the card drilled against none, in the deck of its own plan (`count/drill.mjs`, THREE, the same seeds for both, 36 fights; Trapdoor 48, Boom Barge and Bombers 72).

| Card | What is more | Gives |
|---|---|---|
| Charge | 1 more for each Charge beside it | +0.2 (0.6) |
| Shutter | takes the whole shot, the guns beside it nothing | +1.2 (0.6) |
| Hard Over | keeps what the swing gave until it fires | +0.8 (0.6) |
| Held Breath | grows from the turn it is laid | +1.0 (0.6) |
| Roll Call | not once a fight: it goes to the pile | +0.4 (0.5) |
| Grit | the districts lost in this fight count too, and there is no end at 5 | +1.1 (0.6) |
| Trapdoor | hits the foe nearest to that one as well | +1.8 (0.4) |
| Boom Barge | the gun behind it fires past it | +0.5 (0.6) |
| Fighters | come home from whatever they took, so the next cost 1 | +1.3 (0.5) |
| Bombers | strike in the turn they fly | +0.7 (0.6) |
| Winch | brings one from ahead or astern round to a side | +0.4 (0.8) |
| Torpedo | what is left of its hit runs on | not counted: it is in no offer |

- That is per fight, and the road has some ten fights after a drill, so half a district a fight is more than the four it cost. A Charge drilled is one of six, so one drill does less than the table says.
- The Boats' decks have 9 of 12 left as it is, so there is little for their drilled cards to give in these fights.

Tried and changed, because it gave nothing or less than nothing: a Held Breath that grew for each Hard Over on its side (two on one side are seldom); a Roll Call that counted the lost ones too (few are lost); Bombers at any foe, faced by a gun or not (a gun does that); a Shutter that took three hits. A Trapdoor that came back to the hand went off five times a fight and not twice, and she was no better off for it, because each time the shot had cost her a district first. One that went off before the shot gave +5.1 (0.7), five times any other, and −0.7 at 3 instead of 5: it is all in whether the shot comes.

### The last fight: The Harbormaster

At the mouth of the Harbor, in `road.mjs` (`last`). Nobody in it is wicked: the chain is drawn because she is heavier than anything the mouth was built for, and the people on the tugs have brought her in for thirty winters.

- **The Chain** lies ahead of her from side to side and keeps its distance. A side of 12 breaks it, and that is the end of the fight, whoever is left. It lies before a side for one turn after a swing. Whenever she comes up against it, it costs her 3 districts and is 2 smaller afterwards: so it ends for the weakest deck too, and each turn of waiting has its price.
- **A Harbor Tug** comes beside her on the side with fewer loaded guns and shoots at nothing. When it is ready its line is on her, and then the wheel does not answer until it is wrecked (3, and 4 at the wall, where everybody is heavier). One has its line on her from the start, a second comes from the other side in the second turn, a third in the fourth. So the question of the fight is which is first: the swing with a full side, or the tug.
- Boats come one after the other so that a side has to be kept for them. More of them early is what makes it dear, not a larger chain.

| Version, with a deck of two cards twice, 36 fights each, THREE | Costs of 12 | Lost |
|---|---|---|
| chain 10, tug 2 | 2.7 | none |
| chain 12, tug 2 | 4.3 | |
| chain 12, tug 3, two Fire Boats early | 5.7 | 3 of 100 |
| chain 14, tug 3 | 5.5 | 8 of 100 |

Whole roads bring a weaker deck and a hurt ship to it, so it was settled there ("A whole road"): with twelve foes it cost 6.2 and ended 14 of 35 roads, with nine 4.6 and 8 of 35. One of its Fire Boats is a Powder Boat now: 4.7, and 7 of 33.

## The road's cards

Eight for each trade: five common, two uncommon, one rare. The sixteen that came on 23 December are for the road only; the voyage from the menu keeps its own eight. Each asks for its own kind and says so. Names and texts are mine until the lead gives others, and each has a picture that was there already (`pic` in `words.mjs`).

| One Great Side | | What it does | Drilled: what is new |
|---|---|---|---|
| All Five | common | Counts 1, or 3 while all five guns of its side are loaded. | four |
| Follow On | common | Counts 1. Costs no order on a side with three loaded guns. | 1, this turn too. |
| Straight Through | common | Counts 1. Its shot loses nothing in what it wrecks. | No shot of its side loses anything |
| Quick Hands | uncommon | Counts 1. When its side fires, those guns can be loaded again at once. | you have one more order and can load those guns |
| Her Whole Weight | rare | Counts as much as the rest of its side. Once a fight. | As often as it is laid. |

| The Boats | | What it does | Drilled: what is new |
|---|---|---|---|
| Boats Away | common | Costs no order. Draw a card for each small ship out. Small ships cost no order this turn. | turn or the next. |
| Convoy | common | Counts 1, and 1 more for each small ship out. | out or lost. |
| Spotter | uncommon | Costs no order. Sits on a foe: for each small ship out, 1 less wrecks it. Comes home. | Goes on to the next. |
| Empty Boat | common | Nobody is aboard. Hits a foe for 1 at once, and 2 more for each small ship out. It is lost. | comes home. |
| All Boats | rare | Every small ship out hits one foe for 3, all together. Once a fight. | As often as it is played. |

| Give It Back | | What it does | Drilled: what is new |
|---|---|---|---|
| Old Plate | common | Takes three hits. Counts 1, and 2 more for each hit it has taken. | its side |
| Back in Place | common | Costs no order. The last card knocked out comes back to your hand. | two cards knocked out come |
| Fill the Gap | common | Counts 1, or 3 in a gun where a card was knocked out. | or beside |
| Last Word | common | Counts 1. When it is knocked out, it fires for the number of its side. | all its side |
| Reckoning | uncommon | Counts 1, this turn too, and 3 more for each card knocked out last turn. | in the last two turns. |
| Everybody Pays | rare | This turn, whoever hits you is hit for 5. Once a fight. | 5 first. |

- Counted once and small: two copies more in the deck of its own plan and in the two others, districts left of 30 after the four hard fights, on the same 16 seeds (`LIGHTS=30 ADD=2 L=road.hard.both,… node fullside/count/drill.mjs 16`). That is 1 off either way, and nothing stood out by more than 2 but one: an Empty Boat that hit for 3 by itself gave the other plans' decks +1.6 (0.6) and its own +0.4 (0.7). Now it is nothing without small ships.
- Two did not pay in their own deck and were changed: a Convoy that counted 3 while two small ships were out (−1.6, 0.7), now 1 for each; a Reckoning that had to lie loaded for a turn first (−1.6, 1.3), now it can fire in the turn it is laid.
- Three cost no order now, because an order is a third of a turn and they gave less than that: Boats Away, Spotter, Back in Place.
- With 12 districts the same count said nothing: the Boats' deck had 9.6 left with no card more, and Give It Back 2.5, so one could win no more and the other could lose no more.

## Her parts

Twelve with the two ways to move of the Works (Anchor, Second Engine). A small one helps, a great one changes how the deck is played, and each takes something away; what it takes stands in its text. Two with the same row cannot both stand on her deck. Each hard fight carries the great one that it is the kind of fight for.

| Part | | Row | What it gives and takes |
|---|---|---|---|
| End Guns | small | 1 | At the bow. Port gun 1 and starboard gun 1 fire out ahead of her when nobody is beside them. A hit on one of them costs 1 district more. |
| Iron Bow | small | 1 | At the end of a turn it wrecks the nearest foe ahead, up to size 5. A shot from ahead costs 1 district more. |
| Signal Mast | small | 2 | Each side counts 3 more while a small ship is out, and 1 less while none is. |
| Cross Passage | small | 3 | Joins port gun 3 and starboard gun 3. When one side fires, the gun across fires with it, if it is ready, and stands open too. |
| Workshop | small | 3 | When you win a fight, one district is back at work for every two cards knocked out in it. You draw four cards on the first turn. |
| Flight Deck | small | 5 | Every fifth turn from the third, Fighters stand on it in the place of a card. Small ships come home to your hand. |
| Blast Doors | great | 1 | Nothing of a hit gets through a loaded gun beside a loaded gun, and whoever hits it is hit for 5. A hit on an open gun costs 1 more. |
| Bellows | great | 2 | Between port gun 2 and starboard gun 2. Cards there are ready at once and count 1 more, and stop nothing of a hit. |
| Long Gallery | great | 3 | A side of three ready guns or more counts 4 more. A side of fewer does not fire. |
| Boat Yard | great | 5 | Every fight begins with a Tug made fast at port gun 5 and starboard gun 5. The wheel costs two orders. |
| Anchor | a way to move | 4 | The wheel costs no order, and she swings at the end of this turn. Then it is hauled in, and for two turns the wheel does not answer. |
| Second Engine | a way to move | 4 | Once a turn, an order: she draws ahead at once, and all beside her fall back two guns. Behind her they cannot shoot. |

### The Anchor: a great deed, not a habit

When it cost nothing it brought 96 of 100 roads through the Harbor on Hard; with no part at all 73 came through, with a Second Engine 77 (48 roads each, one part from the quay on and no other, `ONLY=anchor node fullside/count/whole.mjs 48 THREE`). And whoever had it said: "she turns every turn, free. Strong and fun, but it takes away the weight." So now it is hauled in after the swing, and for two turns the wheel does not answer; the wheel says so. With the Powder Boats in the fights 83 of 100 come through with it and 69 with none. It is still the best there is, and it changes the very next fight.

Tried and left: the side on the outside of the swing cannot fire for a turn. It was built and never counted, because she could still turn every turn.

### What the others are worth

Whole roads of one trade with one part from the quay on and no other, against none, in the grown fights (`TRADE=2 ONLY=doors node fullside/count/whole.mjs 96 THREE`, 96 roads each, 5 of 100 off either way). What a fight costs before the wall says it finer than who comes through.

| Trade | Part | Through, of 100 | A fight costs, of 12 |
|---|---|---|---|
| Give It Back | none | 39 | 3.24 |
| | Workshop, one district back for every two cards knocked out | 48 | 2.68 |
| | Blast Doors as they stand | 82 | 1.69 |
| | the same without hitting back | 65 | 2.20 |
| The Boats | none | 46 | 2.81 |
| | Boat Yard, two Tugs made fast from the start | 61 | 2.45 |

- **Blast Doors are too strong as they stand.** Hitting back for 3 and not for 5 was the next thing to count (`DOORS` in `core.mjs`). Not without it altogether: on Regular a loaded gun stops everything anyway, and the part would only take.
- What did nothing: hitting back for 5 at every loaded gun and at no price, 3.17; a knocked out card back in the hand 3.52, back in its gun 3.05. What counts is the district that gets through, five or six times a fight.
- Nothing through at any loaded gun was far too much (1.35, 85 of 100), and 2 more on an open gun did not hold it (1.41).
- Not counted in the grown fights: Flight Deck, Signal Mast, Iron Bow up to 5, Long Gallery, Bellows, Cross Passage, End Guns, the Anchor. Before the fights grew: Bellows 84, Cross Passage 80, Long Gallery 80, End Guns 69 against 63 with none; Signal Mast 86 against 67.

## A whole road

This section was counted before the Powder Boats, before the Anchor was hauled in and before the fights grew (42 of 100 with parts as they come, since then); what came after it stands above, at the Anchor.

The Harbor on Hard, from the desk to the open wall, 96 roads for each player (`count/whole.mjs`, about 5 of 100 off either way). The fights are played by the players of `count/minds.mjs`; the stops by one plan for all three: cards and parts of the trade picked at the desk, mend when she is hurt, drill when she is not, a hard fight only with two thirds of her districts.

| Player | Through, of 100 | At the wall, of 100 | One Great Side, The Boats, Give It Back |
|---|---|---|---|
| three turns ahead (THREE) | **69** | 80 | 78, 75, 53 |
| two turns ahead (TWO) | 23 | 44 | 16, 31, 22 |
| this turn only (ATEASE) | 3 | 8 | 0, 9, 0 |

THREE, stop by stop:

| Stop | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | wall |
|---|---|---|---|---|---|---|---|---|---|
| comes with, of 12 | 12.0 | 11.6 | 11.2 | 11.3 | 10.8 | 10.5 | 9.5 | 9.0 | 10.8 |
| the fight costs | 0.9 | 1.6 | 1.6 | 2.9 | 2.7 | 2.9 | 2.8 | 2.2 | 4.6 |
| roads that end here | 0 | 0 | 2 | 3 | 2 | 3 | 4 | 5 | 11 of 77 |

- A road has 5.4 fights and ends with 18 cards, 1.7 of them drilled, and 1.6 parts. The last stop before the wall is never a fight, so she comes to it mended.
- The Harbor is the first of three roads, and a whole game is meant to come home in a third to half for the strongest. So most should come through here, and hurt: from the wall she sails on with six of twelve.
- Of the 30 that did not, 11 end at the wall and 6 in a hard fight, four of these against the Gate Crew. The rest end in plain fights they came to with 2 to 12 districts, 6 on the average.
- ATEASE ends 27 of its 96 roads at the first stop, 25 of them against the last Chaser astern in "Three Line Boats and a Chaser": whoever looks at this turn only never puts the wheel over for it. The fight says so in its sentence, so a person has been told.

What moved it, 48 roads each: twelve foes in the last fight, 44 through; nine, 56. The Boats had 31 to 44 in the first three counts, and the reason was the pool: of its five common cards only one was a ship that stays out, and four counted the ships that are out. Bombers are common now and the Spotter uncommon, and the plan for the stops takes ships before the cards that count them, as a person would; with both, and the Gate Crew milder, The Boats have 75.

## What a person found: the voyage won with one light

A person who had not seen the game won the Hard voyage with 1 light of 12 on 22 December, and found it fair. What cost them most was not known before it was too late, so the page now says it. Leave the difficulty as it is.

- **The rows at the wheel** (`stands` in `rules.mjs`): who will lie before her bow or her stern, that no gun faces them there, and in red what they take with every gun of hers loaded. They had read a Fire Boat and a Freighter astern as "out of the way".
  In 132 fourth turns of last fights in which a swing puts those two astern, the red number is 9.8 for that swing and 1.2 for straight on; THREE then loses 9.2 and 7.1 lights in five turns. On turn 1 of the first fight it is 5, 0 and 5, and THREE loses 3.5, 1.2 and 3.6: both Fire Boats come to bow and stern and shoot at once.
- **A Freighter's turn.** It had no timer while a friend stood in its way, and when the friend left it hit in 1. Its number is now played ahead (`hitsIn`), so that it holds as long as nothing is ordered. Where a friend keeps it away for good it says "held off", and its box says who.
- **A side that wrecks somebody behind somebody** says "flies on through".
- **A Torpedo** says before it is sent, at every gun, whom it will meet and whether it is enough (`meets`). Theirs moved into its way.

## What another person found on the page: Hard with one light, told nothing

They came home with 10, 9 and then 1 of 12 lights. They lost two plans to Bombers that said no number. What is different since:

- **Bombers say what they will do** over the foe, before they are sent and as long as they fly ("Bombers: 4, too few", "Bombers: 6 wreck it"; `bombs` in `rules.mjs`), and what happened when nothing breaks. Two that strike in the same turn count for each other. The first one used to come home before the second had counted: 6 and then 4.
- **A laid card shows the number it can fire with.** Its gun loads at the end of the turn, so the number is read from that turn played ahead. 58 of 953 laid cards showed one they never fired with, most of them Hard Over.
- **"now" is only said by a foe that will shoot.** 6 of 538 could not: behind a corner of hers, or hidden by a Freighter. The Fire Boat that said it on two turns running was one of them.
- **The Winch goes to a foe first** and then to a space, so with two in one row nobody is chosen for the player.
- A gun that has fired says "fired", and says why when a card is dropped on it. So do Bombers, Fighters and the Winch over a foe they cannot go to.
- What a foe loses is gold, what she loses is red.
- In an offer the box is as tall from the start as its tallest choice, so the button stays under the hand.

## The first deck: six Charges and the Winch

Somebody found that "most hands looked alike": one hand in four held four Charges or more. With six it is one in eight. What stands in the place of the seventh, on whole voyages on Hard, played by THREE (96 to 288 voyages each, counted before the cards were made bolder):

| The twelfth card | Come home | Played, of the turns it is in the hand |
|---|---|---|
| a seventh Charge | 43 of 100 | 86 of 100 |
| Winch | 54 | 14, about once a fight, always for a shot in the same turn |
| Tug | 52 | 26 |
| a second Held Breath, or a second Hard Over | 51 | 84 |
| Trapdoor | 43 | 56 |
| Grit | 26 | |
| Bombers | 18 | |

The Winch was taken because its question is new in the deck: whom do I bring before a gun? The page now says "no gun faces the Fire Boat", and this card is an answer to it. The Trapdoor is the other good choice. Its question, where will I be hit, is the Shutter's too.

## How the cards were counted

All of this was counted before Hard and before the cards were changed on 22 December: the foes of Regular, hits stopped whole, 12 lights, a Held Breath that grows by 1, Bombers for 2, a Winch and a Tug that cost an order. The numbers show how a rule was found. For how good a card is now, count again.

Counted 2026-12-22 with the design's players, in fights won of 100: `node fullside/count/count.mjs first PLAIN,THREE 24`. 96 fights can be 5 off either way, 192 fights 3.

### Hard Over, and the player who only looks at this turn

`PLAIN` in `count/minds.mjs` takes the best of this turn only, and turns when nobody is beside her. `THREE` looks three turns ahead. The first deck in the four hard fights, 192 fights each for PLAIN and 96 or more for THREE:

| Hard Over counts | PLAIN | THREE | One Great Side, THREE, half her lights |
|---|---|---|---|
| 3 while the wheel is over, else nothing | 41 | 92 | 83 |
| 3 if the wheel was put over on an earlier turn, else nothing | 39 | 91 | |
| 3 on the turn after she swings, else nothing | 16 | 86 | 71 |
| 1, and 3 on the turn after she swings (taken) | 24 | 88 | 79 |

With a Charge in place of Hard Over PLAIN wins 21, so what is left does not come from this card. It comes from the two shorter fights: PLAIN wins 48 of 100 of Two Freighters and 52 of Torpedoes at night, and 2 and 0 of the two long ones. (The table was counted with the older Two Freighters, where it was 44.)
With two Charges in place of its two Hard Overs One Great Side wins 84. A larger number, 4 or 5, did not help it.

A trap for whoever counts next: `ATEASE` is the same player without the habit of turning. It wrecks all but one foe, sits before the last one astern with all its lights on, and loses. It wins 0 to 2 with nearly every deck, and says nothing about a dull person.

The other dull players win 29 (always turns), 27 (looks at the next turn) and 23 (hides). In the first fight a player who looks one turn ahead wins 92 of 100; with eight Charges, two Shutters and two Tugs it was 65.

### Two Freighters: hold a turn and go through both

In the older line-up the two came at different sides and times, and twelve Charges won 98 of 100 for PLAIN, with 2 of 12 lights left. Now the second comes in behind the first. A side fired at once meets one. Held a turn, it goes through both. The page shows the second one two turns ahead.
It was found among 120 random line-ups with two Freighters in one row, by looking for one where THREE takes both with one side and PLAIN does not. Twelve lights:

| Player and deck | Wins, in 100 | Lights left when won | Both with one side, in 100 fights | Fights |
|---|---|---|---|---|
| THREE, first deck | 98 | 11.0 | 88 | 48 |
| NEXT, first deck | 71 | 10.0 | 75 | 24 |
| PLAIN, first deck | 48 | 6.6 | 17 | 64 |
| PLAIN, twelve Charges | 0 | | 20 | 64 |

The 0 is not only the Freighters: the Chaser comes in the same turn as the second. When it came two turns later, PLAIN won 75 of 100 with twelve Charges and 1.6 lights left (16 fights). Twelve equal cards play nearly the same fight every time, so such a number jumps from one end to the other.

### Roll Call: does it win by itself, and whom does it help?

`LOOP` in `count/minds.mjs` is the way to abuse it: she never turns, fires only to call everybody home, and sends them all out again. The built deck The Boats, long fights, half her lights:

- However the card was written, LOOP wins 5 to 13 of 100. No loop wins by itself.
- A call that comes again and again does something else: up to 37 of 96 fights were not over by turn 30, and nobody won them. With one call for each card and fight it is 3 of 96 at most.
- Orders are scarce here, cards are not. When the ships still cost an order each, the card did nothing for The Boats (+0.7). Free on the turn they come home, it does.

One Roll Call more in a deck half way through a run, on the same seeds, 288 fights each:

| Deck | Without | With it |
|---|---|---|
| The Boats: 2 Bombers, 2 Fighters, 2 Tugs | 72 | +8.3 (±3.5) |
| One Great Side | 87 | -2.4 (±2.8) |
| Give It Back | 86 | -3.1 (±2.9) |

An earlier count on other seeds gave +8.7, -4.5 and +1.5. So it is a good pick for The Boats, and for the other two nothing that can be told from nothing.

As a sum of the ships that are out it cost all three, 9 to 17. A plain Charge more gives The Boats +3.3.

### A deck with a plan, and four cards that are not its own

In the two long fights on half her lights.

| Deck | Alone | With four foreign cards | Fights each |
|---|---|---|---|
| The Boats | 77 | 63 | 192 |
| Give It Back | 69 | 78 | 128 |

Give It Back does not lose by them. Its plan spends cards, so every card more is fuel, and one deck of three may be like that.

### Half way through a run: is there a reason to leave a card lying?

The first deck and six cards of one plan, no part, in the two long fights on half her lights, played by THREE. One card more, on the same seeds, foes and shuffle; 288 fights each. Over all 165 offers of three:

| Deck | Without | The middle card | It costs, in 100 offers | The best card | It helps, in 100 offers |
|---|---|---|---|---|---|
| One Great Side: 2 Hard Over, 2 Held Breath, 2 Fighters | 86 | -1.6 | 70 | -0.9 | 46 |
| The Boats: 1 Roll Call, 2 Bombers, 2 Fighters, 1 Tug | 75 | +0.4 | 34 | +3.0 | 88 |
| Give It Back: 2 Grit, 2 Trapdoors, 2 Shutters | 83 | +1.7 | 45 | +2.3 | 83 |

The aim was a middle card that costs in most offers and a best card that helps in about half. One Great Side has the first. Give It Back and The Boats are about even: a middle card gives them little. With the old Roll Call nearly any card helped The Boats (middle +5.3, costs in 12).
One card moves a deck by a few points, and each such number can be 3 or 4 off either way, so the shares are rough. These stand out clearly:

- One Great Side loses by Bombers (9), a Trapdoor (7) and a Torpedo (6).
- The Boats gains by a Grit (6) and a Shutter (4), and loses by a Torpedo (7), a Trapdoor (7) and a third Bombers (4). A second Roll Call gives it 2, which can be nothing.
- One Great Side already wins 86, so there is little room for a card to help it.

## For whoever goes on with this

What stands: five fights, four decks, ten rewards, six parts, a voyage of three fights in `../board/voyage.js`, the refresher, and eight moving pictures. It plays by mouse and by touch.

- Counting: `count/count.mjs` for how often a deck wins, `count/half.mjs` for what one card more does, `count/sail.mjs` for whole voyages, `count/taken.mjs` for whether a card or part is used and what it gives, and for the end of a fight. Each says how at its top. Compare on the same seeds, and count a dull person with PLAIN.
- To try a rule, copy `fullside`, `names` and `board/*.js` to another folder, change `core.mjs` there, and run `count/count.mjs` in the copy.
- `mouse.check.mjs` runs alone. Beside a long count it is too slow and fails for no reason.
- The names are the lead's, in `../names/fullside.json`. Where a rule here says something else, `words.mjs` says so, with a date.

What is open:

- Grit is the best single card for The Boats half way through a run, and it belongs to another plan.
- Give Hard Over nothing instead of 1 while she has not swung, and a dull player falls from 24 to 16 of 100. One Great Side then loses about 8.
- With cards of a plan 47 of 100 voyages on Hard come home, with any card that lies there 48, with none 21 (192 each, seeds 501 to 692). So taking cards matters, and which ones does not show in this. Before the last change it was 49, 40 and 15 on other seeds.
- Held Breath (+2) gives the least now.
- On a phone some labels still touch: the number of an order over a foe's mark, and a foe's mark at the edge of a side's button.

## Tried and left out

Ice that falls back as she goes ahead, wrecks that stay, and an order to stop. They stopped 3 to 15 in 100 of the foes' shots, and stopping won no more fights than going on.
Foes come to her, so where she is among the ice changes little. Her place is made by the wheel, and by who stands behind whom.
