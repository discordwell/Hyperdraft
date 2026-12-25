# What the tests keep

One line for each promise of the game, ruling of the owner and real bug that has a test, with its date and the test that shows it. A test that is not here may go, and one that is here goes only with its line. The rule is one page: a test protects a player, or it is not there.

## The rules

Files under `play/`: `fight` is `grid/shadow/test.mjs`, `says`, `words`, `foes`, `lessons` are `grid/shadow/<name>.test.mjs`, `ends` is `grid/shadow/ends/ends.test.mjs`, `captain` and `rim` are `grid/players/<name>.test.mjs`, `road` is `run/road.test.mjs`, `chart` is `run/test.mjs`.

### Promises

| What is promised | Test |
|---|---|
| What the page says End turn will do is what it does: where everybody lies, what everybody loses, who is gone and how | fight: "what the page says End turn will do", "a match: what the page says" |
| What an order is said to do, before it is given, is what it does | fight: "what an order to a ship would do", "what a ship of hers does from a space", "what could be brought to a side", "whoever points at a torpedo of his" |
| Where the other ship can lie in two turns is drawn, and it lies in one of those places | fight: "a match: what the page says" |
| What he can do to her next turn is not more than what is told | fight: "what he does next turn with what lies open" |
| `step` never changes the state it is given; a key that is offered can be played; one that is not says why | fight: "nobody lies on anybody" |
| The captain is fair: what he has sealed and what he holds is nowhere in what she can see, and he sees no more of her | fight: "his sealed swing is nowhere", "Called It: until the turn ends", "what is told of next turn says nothing of what he holds" |
| Nothing costs her hull in the first turn, whoever she meets | foes: "nothing of theirs costs her anything" |
| No run stands still, every fight comes to an end, and a run can be left and opened again at any key | road: "runs by random keys" |
| The same seed and the same keys give the same run | chart: "one seed, one chart" |
| A press spends nothing: what is pointed at a stop costs nothing until she sails | road: "a press costs nothing" |
| A run that an older build saved is opened, or refused whole | road: "a run of an older build", "a run saved while 20 steel" |
| From every stop a way goes on, and one on which her hull can be mended soon | chart: "the chart keeps every rule" |
| Every lesson can be got right with what it has taught | lessons |

### Rulings of the owner

| Ruling | Test |
|---|---|
| 5.115, 23 December: "successive damage to the front should strip armor" | fight: "a bow loses one of its plates" |
| 5.133, 23 December: "multiple act bosses to give players some variety"; 5.135, 24 December: one villain, there from the start | road: "an act may have several who hold its end", "who holds each end is known" |
| 24 December, what each of them is said to do, in words the owner has read: Cold Start | ends: "Cold Start" (2) |
| One Cable | ends: "One Cable" (5) |
| The Rake | ends: "The Rake" (7) |
| The Halves | ends: "The Halves" (7) |
| The Other One, Free Fall | ends: "Free Fall" (5) |
| 5.143, 24 December: "Little + next to the card title!" | road: "every id its ROAD names" |

### Bugs

| Day | What was wrong | Test |
|---|---|---|
| 22 Dec | Two foes far behind her were drawn into one place by the rim of the board | fight: "far astern nobody is pushed"; foes: "two foes she has left" |
| 23 Dec | A captain, his friends and the rubble were turned about each for himself: half the time on the wrong sides | foes: "a captain, his friends and the ground" |
| 23 Dec | A fight whose captain begins 24 ahead did not begin | foes: "a captain who begins far off" |
| 23 Dec | A captain whose bow pointed out of the board gave no orders; a match that ended at the rim stopped the page | rim (3); fight: "a match that ends with one of the two at the rim" |
| 23 Dec | A Pusher was carried onto a ship that a Grapple held | fight: "whoever is held stays" |
| 23 Dec | A captain with Scramble gave no orders; his turn broke off when another card came than he had counted on | captain: "he counts on the flights"; fight: "orders thought out with another deal" |
| 23 Dec | What was told of his orders held all he had thought of, his sealed swing too | fight: "what is told of his orders" |
| 23 Dec | A side said −1 for a shot that a card in the bay took | fight: "a match: what the page says" |
| 23 Dec | A torpedo in a bay was told to pass him, and he sailed into it | fight: "where a torpedo in a bay" |
| 23 Dec | "She swings to port" stood there, and a ram stopped the swing | fight: "a swing that a ram stops" |
| 23 Dec | One who holds an end stood 40 turns behind her | fight: "a captain who stays comes" |
| 23 Dec | Headlong turned aside and ran (a stranger) | fight: "Headlong comes round" |
| 23 Dec | Mine Belt left over the edge, nearly whole (by hand) | captain: "whoever comes for her does not leave" |
| 23 Dec | Ambush went along behind his rubble and got away | fight: "whoever lies in wait comes" |
| 23 Dec | The empty bay of a gun that has fired was not empty: the line had slipped behind a comment | fight: "a gun that has fired" |
| 23 Dec | A torpedo left its bay through the arms of a Boarding Pod (by hand) | fight: "what lies in a bay that a Boarding Pod holds" |
| 23 Dec | A Long Gun stopped at what lay in the bay, and its card says it goes on | fight: "a Long Gun goes on" |
| 23 Dec | A ship held by a Frigate, a Close Gun+ or a Mine+ could be sent a turn too soon | fight: "a small ship that a Frigate" |
| 23 Dec | Torpedoes of one side ran into each other: two of three of a Spread were gone (by hand) | fight: "torpedoes of one side" |
| 23 Dec | Rammed, she was rammed again by a Full Burn before any order could save her (by hand, a fresh player) | fight: "whoever has rammed lies still" |
| 23 Dec | "Next turn −1", and it was 7 (a fresh player) | fight: "what he does next turn with what lies open" |
| 24 Dec | The same: his Throttle, his Minelayer, his Hauler, her Decoy taken away, two shots at her Guard Flight, one of his that is held, a card he lays, her Bulkheads, his Lead Flight, One Cable | fight: nine of "later"; words: "a Lead Flight"; ends: "One Cable: what he can do" |
| 23 Dec | "Send it to an open bay now" when no bay was in reach any more (a fresh player) | fight: "a flight whose way home closes" |
| 23 Dec | A ship was put in the way of her own torpedo, or on the one space another needed (a fresh player) | fight: "the space the game chooses" |
| 23 Dec | "To his stern" took one of three places, and the next ship had none (a newcomer) | fight: "at a stern are three places" |
| 23 Dec | A beaten captain was simply gone, and her own end was not told (two players); a ship lost while it shot stood up again; three bays were hit in one moment | fight: "a great ship that is lost", "a small ship that is lost", "what a side hits" |
| 23 Dec | A ship dragged to a foe was refused four times and nothing said why (a stranger); "too far" where one of hers lay (a player) | says: the first five |
| 23 Dec | −4 "Torpedo", and it was a Mine; "Takes out the torpedo", and it was his Guard Flight; 24 Dec: "rail: 1" | says: "what a mine will cost her", "what a ship does names", "whoever brings something" |
| 23 Dec | How a match ends was told nowhere (a player) | says: "the wall in his hull", "with none of his ships out", "End turn says" |
| 23 Dec | After Full Burn the Throttle was shut, the other way round it was not (a player) | says: "two orders that go together" |
| 23 Dec | Four ships sent at his side, and nothing said that nothing got through (a stranger); −8 beside "8, armor stops 2" (by hand); 24 Dec: "8 of 8" at a side that lost nothing, two guns told as one of 6, a hit astern told at the bow | says: "a side of his", "what a blow brought", "two guns", "where his armor is passed", "what hits her stern" |
| 23 Dec | Lost to a ram in the hold of a Grapple, and nothing said what could have broken it (a stranger) | says: "a match that was lost to a ram" |
| 23 Dec | "One ship still in its hangar" gave an order card, a mine picked up was a Spread | road: "a card that a signal names", "what a signal says" |
| 23 Dec | A ship that was taken was simply gone (a stranger), and an empty claw hung over every wreck; 24 Dec: with a refitted one the page stood still | road: "as many claws", "whoever can be taken" |
| 23 Dec | A dark pane of the deck page lay over the fight | road: "no style of the run" |
| 24 Dec | A ship that rests went back to its old foe although it was sent elsewhere | fight: "a ship of hers that rests", "in a short fight too" |
| 24 Dec | "Stops it" stood over spaces from which it stopped nothing | fight: "what a ship of hers does from a space" |
| 24 Dec | The turn after this one was told wrong in 2 of 29 | says: "what the turn after this one" |
| 24 Dec | "Load" was explained in every box, whatever stood in it | says: "a box explains", "the box of a sign" |
| 24 Dec | The box of one captain said what another asks | fight: "a match knows which captain" |
| 24 Dec | Ten sentences of cards that the fight did not keep: the Ram, Guard Flight, a flight's last fuel, Slow Torpedo, guns and flights, Lead Flight, Seal the Bays, a Minelayer's mine, rubble, Repair Ship; and to swing into rubble cost nothing where the page said 2 | words (10); fight: "to swing into rubble" |
| 24 Dec | With Sealed and a Hauler in hand he gave no orders | captain: "with Sealed and a Hauler" |
| 24 Dec | With his ships gone and cards in hand he gave no order; his ships stayed on the far side of his hull; Full Side's guns never bore; he ordered a swing that the dark mass stops, three turns running | captain: the last four |
| 24 Dec | A Grapple on the back of The Halves stopped the ram of that very turn and held for three | ends: "The Halves: a Grapple on the back" |
