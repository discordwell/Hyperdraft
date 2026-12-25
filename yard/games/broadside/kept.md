# What the tests keep

One line for each promise of the game, ruling of the owner and real bug that has a test, with its date and the test that shows it. A test that is not here may go, and one that is here goes only with its line. The rule is one page: a test protects a player, or it is not there.

## The rules

Files under `play/`: `fight` is `grid/shadow/test.mjs`, `says`, `lessons` are `grid/shadow/<name>.test.mjs`, `ends` is `grid/shadow/ends/ends.test.mjs`, `captain` is `grid/players/captain.test.mjs`, `road` is `run/road.test.mjs`, `chart` is `run/test.mjs`. The first six tests of `fight` go through every fight there is, with every card and every part dealt out in turn.

### Promises

| What is promised | Test |
|---|---|
| What the page says End turn will do is what it does: where everybody lies, what everybody loses, who is gone and how | fight: "what the page says End turn will do" |
| The turn after it is told right as well: where he can lie, and what it costs her | fight: "the turn after it" |
| What an order is said to do, before it is given, is what it does | fight: "what an order is said to do", "what an order is said to stop" |
| What he can do to her next turn is not more than what is told | fight: "what he can do to her next turn" |
| A legal key is always taken, a card that cannot be laid says why, and `step` never changes the state it is given | fight: "a key that is offered" |
| The captain is fair: what he has sealed and what he holds is nowhere on the page, and he orders the same whatever she holds | fight: "he plays fair" |
| Every fight comes to an end | fight: "every fight comes to an end" |
| No run stands still, nothing is spent before she sails, and a run that is left and opened again goes on the same | road: "runs by random keys" |
| The same seed and the same keys give the same run | road: "runs by random keys"; chart: "one seed gives one chart" |
| A run that an older build saved is opened, or refused whole | road: "a run that an older build saved" |
| From every stop a way goes on, and one on which her hull can be mended soon | chart: "every way on a chart" |
| Every lesson can be got right with what it has taught | lessons |
| A captain with a rule of his own does what his box says | ends: "whoever holds the end of an act" |

### Rulings of the owner

| Ruling | Test |
|---|---|
| 5.115, 23 December: "successive damage to the front should strip armor" | fight: "a bow loses one of its plates" |
| 5.133, 23 December: "multiple act bosses to give players some variety"; 5.135, 24 December: one villain, there from the start | road: "several captains hold the end", "begun with the ship that was lost last" |

### Bugs

| Day | What was wrong | Test |
|---|---|---|
| 22 Dec | Two foes far behind her were drawn into one place by the rim of the board | fight: "near every rim" |
| 23 Dec | A captain, his friends and the rubble were turned about each for himself; a fight whose captain begins 24 ahead did not begin | fight: "a fight begins as it is laid down" |
| 23 Dec | A captain whose bow pointed out of the board gave no orders; a match that ended at the rim stopped the page | captain: "what he orders can be done"; fight: "near every rim" |
| 23 Dec | A Pusher was carried onto a ship that a Grapple held; a ship held by a Frigate, a Close Gun+ or a Mine+ could be sent a turn too soon | fight: "whoever is held stays" |
| 23 Dec | A captain with Scramble gave no orders; 24 Dec: nor one with Sealed and a Hauler | captain: "what he orders can be done" |
| 23 Dec | What was told of his orders held all he had thought of, his sealed swing too | fight: "he plays fair" |
| 23 Dec | A side said −1 for a shot that a card in the bay took | fight: "what the page says End turn will do" |
| 23 Dec | A torpedo in a bay was told to pass him, and he sailed into it | fight: "where a torpedo in a bay" |
| 23 Dec | "She swings to port" stood there, and a ram stopped the swing | fight: "a swing that a ram stops" |
| 23 Dec | One who holds an end stood 40 turns behind her; Headlong turned aside and ran (a stranger); Mine Belt left over the edge, nearly whole; Ambush went along behind his rubble and got away; 24 Dec: his ships stayed on the far side of his hull | captain: "whoever comes for her"; fight: "every fight comes to an end" |
| 23 Dec | The empty bay of a gun that has fired was not empty | fight: "a gun that has fired" |
| 23 Dec | A torpedo left its bay through the arms of a Boarding Pod | fight: "what lies in a bay that a Boarding Pod holds" |
| 23 Dec | A Long Gun stopped at what lay in the bay, and its card says it goes on | fight: "a Long Gun goes on" |
| 23 Dec | Torpedoes of one side ran into each other: two of three of a Spread were gone | fight: "three torpedoes of one side" |
| 23 Dec | Rammed, she was rammed again by a Full Burn before any order could save her (a player) | fight: "whoever has rammed lies still" |
| 23 Dec | A run ended on a turn in which both great ships fell | fight: "when both great ships fall" |
| 23 Dec | "Next turn −1", and it was 7 (a player); 24 Dec: his Throttle, his Minelayer, his Hauler, her Decoy taken away, two shots at her Guard Flight, one of his that is held, a card he lays, her Bulkheads, his Lead Flight, One Cable | fight: "what he can do next turn is told"; ends: "One Cable" |
| 23 Dec | "Send it to an open bay now" when no bay was in reach any more (a player) | fight: "a flight whose way home closes" |
| 23 Dec | A ship was put in the way of her own torpedo, or on the one space another needed (a player) | fight: "the space the game chooses" |
| 23 Dec | "To his stern" took one of three places, and the next ship had none (a newcomer) | fight: "at a stern are three places" |
| 23 Dec | A beaten captain was simply gone, and her own end was not told (two players); a ship lost while it shot stood up again; three bays were hit in one moment | fight: "a turn is seen as it happened" |
| 23 Dec | A ship dragged to a foe was refused four times and nothing said why (a stranger); "too far" where one of hers lay (a player) | says: "a ship that is dragged to a foe" |
| 23 Dec | −4 "Torpedo", and it was a Mine; "Takes out the torpedo", and it was his Guard Flight; 24 Dec: "rail: 1" | says: "whoever does something is named" |
| 23 Dec | How a match ends was told nowhere (a player) | says: "how a match ends" |
| 23 Dec | After Full Burn the Throttle was shut, the other way round it was not (a player) | says: "two orders that go together" |
| 23 Dec | Four ships sent at his side, and nothing said that nothing got through (a stranger); −8 beside "8, armor stops 2"; 24 Dec: "8 of 8" at a side that lost nothing, two guns told as one of 6, a hit astern told at the bow | says: "the number at a side" |
| 23 Dec | Lost to a ram in the hold of a Grapple, and nothing said what could have broken it (a stranger) | says: "a match that was lost" |
| 23 Dec | "One ship still in its hangar" gave an order card, a mine picked up was a Spread | road: "what a signal says" |
| 23 Dec | A ship that was taken was simply gone (a stranger), and an empty claw hung over every wreck; 24 Dec: with a refitted one the page stood still | road: "a ship that was taken" |
| 23 Dec | A dark pane of the deck page lay over the fight | road: "no style of the run" |
| 23 and 24 Dec | Fifteen sentences of cards, signs and the wiki that the fight did not keep | fight: "what a card, a sign or the wiki says" |
| 23 Dec | Who comes later to a captain came at once when nobody else was out | fight: "what the page says End turn will do" |
| 23 Dec | The clock ended a third of the matches of act 1: of two that are as fast, the one who runs is never met | captain: "whoever comes for her" |
| 23 Dec | Ships that wait stood in all six of his bays (a fresh player) | captain: "he uses what he has" |
| 24 Dec | Every ship taken paid steel: whoever had a captain beaten did best to leave him alive | road: "a second ship that is taken" |
| 24 Dec | A ship that rests went back to its old foe although it was sent elsewhere | fight: "a ship that rests" |
| 24 Dec | "Stops it" stood over spaces from which it stopped nothing | fight: "what an order is said to stop" |
| 24 Dec | The turn after this one was told wrong in 2 of 29 | fight: "the turn after it" |
| 24 Dec | "Load" was explained in every box, whatever stood in it | says: "the box of a sign" |
| 24 Dec | The box of one captain said what another asks | fight: "a match knows which captain" |
| 24 Dec | With his ships gone and cards in hand he gave no order; Full Side's guns never bore; he ordered a swing that the dark mass stops, three turns running | captain: "he uses what he has" |
| 24 Dec | A Grapple on the back of The Halves stopped the ram of that very turn and held for three | ends: "The Halves: a Grapple on the back" |
| 25 Dec | A Close Gun broke the Grapple that held her: "she goes ahead" stood there, her way was drawn, and she stayed; a Boarding Pod took it, "holds her" stood there, and she went | fight: "she is told to go ahead" |
| 25 Dec | Her guns broke an arm of The Rake, and the swing that went with it still stood there and was drawn | ends: "whoever holds the end of an act" |
| 25 Dec | Two or three cards that went for his guns were told as 1 hull | fight: "what an order is said to stop" |
| 25 Dec | A Burglar and a Grapple+ that were only tried changed the fight they were tried from: a Minelayer lost its mine, a foe its way | fight: "a key that is offered" |
