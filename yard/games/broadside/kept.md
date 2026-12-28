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
| 28 Dec | He blocked her way without a ram, and the spaces she would have gone over were marked as ones on which small ships are crushed | fight: "what the page says End turn will do" |
| 28 Dec | Cold Start: a gun that was just taken lay in a sleeping bay and in her hand, and another card was gone | fight: "Cold Start" |

## The pages

What a player sees and presses. The checks of the page open the built page in a browser: `node grid/board/build.mjs grid/shadow`
first, all from `play/`.

### Promises

| what | since | shown by |
|---|---|---|
| What stands on End turn and on the ships is what End turn does: numbers, who is gone, by what | 22 Dec | `sight.test`; the page: `held.check` "End turn" cases |
| Every order the rules allow can be given by hand, and is that order and nothing more | 23 Dec | `held.check` "an order of every kind"; `road.check` "each order goes" |
| The same by a finger on a phone, where every order lies on the screen | 23 Dec | `held.check`, `road.check`, "a finger"; `pages.check` |
| A press or a drop that was not meant spends nothing | 23 Dec | `held.check` |
| Undo gives back what was there: in a fight, at a stop, after the page was closed, in the run after a lost fight | 24 Dec | `saved.test`; `road.check`, `held.check`: "opened again"; `site.check` |
| A run somebody has begun opens in the next build, also one an old build wrote | 24 Dec | `saved.test` with `saved-before-guns.json` |
| A run opened again is the same run: board, numbers, what he has ordered | 23 Dec | `saved.test`, `site.check --match` |
| A run can be played by mouse and by finger from its title to an end | 22 Dec | `site.check`, `road.check` |
| No page throws, and what fails in the picture never holds a fight up | 23 Dec | `open.check`, `site.check` |
| Nothing lies over a word or outside the page, and what can be pressed lies on top | 23 Dec | `pages.check` |

### Rulings of the owner

| what | when | shown by |
|---|---|---|
| "It should also let you undo shopping decisions and choices when you haven't moved on yet" | 24 Dec | `saved.test`; `road.check` "Undo at a stop" |
| Letters can be larger, in the fight too | 24 Dec | `pages.check`: every page with the largest letters too |
| "You should always have a map button": the map from every page of a run, and back | 24 Dec | `road.check` "the map comes from every page" |
| A refitted card has a little + beside its name | 24 Dec | `road.check` "a refitted card has the +" |
| Icons and numbers; the words stand under the pointer, or under a finger that rests, and that orders nothing | 23 Dec | `held.check` "every sign says what it is" |
| "We should show highlights of the acceptable positions": what is held is shown as it would lie, goes where it is let go, and elsewhere it goes home. That the places are lit is seen in a picture and has no test | 24 Dec | `held.check` "let go", "what missed is put down" |
| "It can be kinda hard to see what's coming up": resting on End turn plays the turn, and nothing of the fight is touched by it | 24 Dec | `held.check` |

### Bugs

| what a person met | when | shown by |
|---|---|---|
| A stop that was no fight could not be named, and the page stood still | 22 Dec | `road.check` "the next stop may be of any kind" |
| With the sound off the page threw, and the turn stood still | 23 Dec, 24 Dec | `silent.test` |
| A worker without a place made a turn stand still | 23 Dec | `films.test` |
| Two strangers let Fighters go right on a torpedo they were allowed to stop, and they went back | 23 Dec | `held.check` "let go" |
| Ships let go on his stern, his nose or one of his bays went elsewhere than was shown | 23 Dec, 24 Dec | `held.check` "let go" |
| A press that missed left a ship in the hand, and the next press sent that one | 23 Dec | `held.check` |
| The press that sent a ship also pressed the ×2 that came up under it: the mouse, and on a phone the finger | 23 Dec, 25 Dec | `held.check` "an order of every kind" |
| Orders lay off the screen on a phone | 23 Dec | `held.check` |
| Two taps on End turn: the turn after went by unseen | 23 Dec | `held.check` |
| The last End turn of the lesson of the swing never came to its end | 24 Dec | `held.check` |
| The Railgun shot at nobody and the turn broke off | 24 Dec | `held.check` |
| The signs said "stops it" over any space, though it did not | 24 Dec | `held.check` "what a sign says" |
| A gun was laid and End turn still told the fight without it | 24 Dec | `sight.test` with `laid-gun.json` |
| Two of the pictures of the ships were thrown away while their shaders were made, and the page waited for ever | 24 Dec | `compiled.test` |
| The page read again in a match had lost Undo and the look back | 23 Dec | `held.check` |
| In a browser without 3D, Continue and Regular did nothing, and nothing said why | 26 Dec | `site.check --flat` |
| On a phone the cards to refit did not go along under a finger | 23 Dec | `pages.check` |
| The first tap on a card of a list took it | 23 Dec | `road.check` "the first tap" |
| A press meant to end a picture took a plate that then lay under it | 23 Dec | `road.check` "while she still comes" |
| Closing the menu at the stop after a captain told once more that he is beaten | 23 Dec | `road.check` "keys" |
| Two boxes spoke by themselves as a captain came | 23 Dec | `road.check` "a captain has come" |
| When a number of a later turn falls was misread 30 times in 68 turns, and nobody could tell which foe a red box belongs to (three newcomers) | 24 Dec | `held.check` "a number of a later turn"; `sight.test` |
| At a window of 1000 the wiki and the menu lay beyond the edge | 24 Dec | `pages.check` "a small window" |
| A press on the upper edge of a ship gave the order ×2, whose button stood above it | 24 Dec, 25 Dec | `held.check` "any point of a ship" |
| On a phone her starboard bays lay under the edge at a foundry, and no finger hung a part there | 25 Dec | `road.check` "each order goes" |
| What he orders was thrown away when he had answered before the turn was over: his ships simply lay elsewhere | 23 Dec | `open.check` "what he orders is seen" |
| "The view jumps" from turn to turn (three strangers, eight times) | 24 Dec | `held.check` "from turn to turn" |
| The box of three captains named her parts as theirs (a player who won act 1) | 23 Dec | fight: "what he has aboard is his" |
| A finger just beside the ×2, "?", Menu or the piles hit nothing | 23 Dec | `held.check` "just beside a small button" |
| The ×2 slid away from under the pointer (a stranger) | 23 Dec | `held.check` "the ×2 that is pointed at" |
| A Corvette in the claws of a Grapple was not taken up; one let go on his Fighters behind his bow went to his side; 24 Dec: a press on "1, stops it" at a Boarding Pod sent the Fighters to his bow | 23 Dec, 24 Dec | `held.check` "who is seen half under" |
| The bays that lie in his bow and his stern could not be reached by hand | 24 Dec | `held.check` "let go" |
| With a Gun Deck Fire was lit, added nothing and took an order | 24 Dec | `held.check` "an order that would do nothing" |
| His Guard Flight stood before her guns, and Fire was refused | 23 Dec, 24 Dec | `held.check` "his Guard Flight before her gun" |
| Held by his ram and then by a Grapple: the clamp said 2 turns, and it was three | 24 Dec | `held.check` "what a sign says" |
| The map that came up under a mouse that rests told of a match long over | 24 Dec | `road.check` "the map that comes under a mouse" |
| A phone was turned, and her piles lay on his hull until the next order | 24 Dec | `pages.check` "a match of the run" |
| A ship that was picked up did not go to a lit space with a second press of the mouse | 28 Dec | `held.check` "a second press on a lit space" |
| A flight that came home moved the other cards, and twice the wrong one was laid (a stranger) | 23 Dec | `held.check` "a flight that comes home" |
