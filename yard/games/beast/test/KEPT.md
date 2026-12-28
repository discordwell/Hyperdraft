# What the rule tests of the Beast keep

25 December 2026, the cleaning (docs/yard/TESTS.md): every real bug, every ruling and every
promise, each on one line in a player's words, with the test that shows it. What is on no line here goes.

- Bugs of one class are one line. Files are named without `.test.ts`. A test is named by how its title begins,
  an example and a wiki's proof by its id. The examples are the rule book's (`examples/`), played by `rules`;
  the proofs are the wiki's (`test/questions/`), played by `wiki-questions`.
- The pages have a list of their own: `client/test/KEPT.md`. `story` is not on this list: it belongs to the bible.

## Real bugs

| | What must stay true | When | Shown by |
|---|---|---|---|
| 1 | What stands on the page before END TURN is what happens: every sign, what the door asks, who gets out, whoever calls somebody in, and the health he loses. In every room, on Regular and on Hard, and in the rooms one hand long. | 2026-12-19, 12-22 to 12-25 | `as-shown` "Act %i on %s"; the examples `forecast-shut`, `forecast-hold`, `forecast-burst` |
| 2 | Whoever gets out of a cage that bursts says the harder hit already while he still chooses, whatever that hit is. | 2026-12-13, 12-24 | `as-shown` "for everybody, as it stands and out of one burst and of two" |
| 3 | A sign says the blow with all that a thing's own rule adds to it, a turn before too. | 2026-12-22 | `as-shown` "Act %i on %s", "for everybody, as it stands and out of one burst and of two"; `foes` "Law's Left Hand hits as hard for each card" |
| 4 | The number on a card in the hand is what playing it gives, over each thing it is held over, under every trophy and after every card that adds to another. A card that counts nothing shows no second number. | 2026-12-13, 12-22, 12-24, 12-25; BRIEF 5.180 | `cards` "in %s", "a card gives what its words say for each card used up", "with no number in brackets", "which is what it says in the hand"; `card-rules` "Tally Marks says in the hand what it gives"; `cards` "a card held over nobody says what the one gets who steps in front"; `card-rules` "says on its card in his hand what it costs" |
| 5 | A dare says how it will end before the turn ends, and ends so: it counts as the door counts, says where its price falls, and one lost as the run's last fight is won costs nothing. One lost in a room one hand long is owed at the next fight, and the Block that fight starts with stops it. | 2026-12-13, 12-14, 12-24, 12-25 | `card-rules` "says before the turn ends how it will end", "says so where the held door clears the run's last room", "owed from the last fight is stopped by the Block"; `one-hand` "has a dare lost in it owed at the next fight"; the examples `dare-last-fight`, `dare-clears-owed`, `dare-held`, `dare-forfeit` |
| 6 | What a step tells adds up to the state after it, from the first moment of a fight on, so the page never shows a card, a number or a thing that is not there. | 2026-12-10, 12-22 | `as-shown` "Act %i on %s", "a fight's first events add up to the state it starts in"; `game.soak` "every card, trophy and person" |
| 7 | Every fight ends: for somebody who plays every loud card, who has only the three kept cards, who only waits behind Block, who never answers what a thing asks, and for the test players. | 2026-12-11, 12-21, 12-22, 12-24; BRIEF 5.32, LN152, LN154 | `game.soak` "for one who %s", "a careless player's runs"; `gate` "ends within 16 turns", "is shut in at his last nerve"; the example `tenant-burst`; the proof `marks-after-burst` |
| 8 | Every turn ends: a card played stays out until the next, whatever draws or gives back. | 2026-12-23 | `card-rules` "a turn ends, whatever draws or gives back"; the example `played-stays-out` |
| 9 | A big blow is told a whole turn before it, and no room has a second turn that takes much over half of him, nor a first one he could not have met. | 2026-12-22, 12-24, 12-25 | `turns` "no room of Act 3 takes a fifth", "%s says its hardest blow a whole turn before it", "%s takes no health that a play", "the Control Room leaves a play" |
| 10 | Every map can be walked: no fault on any seed, and no stop where the ways on are all the same. | 2026-12-13, 12-17 | `map` "is made with no fault, on every seed", "keeps a Rest on some way from each Hard room" |
| 11 | Behind a question mark is seldom a plain fight, and never the same room twice while there is another. | 2026-12-22, 12-25 | `map` "is a plain fight at most one time in three", "is a room one hand long the first time" |
| 12 | There is a Rest on some way before what is hard: from each Hard room to the last guard post, and before the middle room in Acts 2 and 3. A Hard room is never the one way on. | 2026-12-22 | `map` "keeps a Rest on some way from each Hard room", "never has a Hard room as the one way on" |
| 13 | The middle room and the last guard post are not one fight in every run. | 2026-12-23, 12-24 | `map` "deals the middle room and the last guard post" |
| 14 | Whom the run walked past comes in at the last boss before the yard's own, each once, tired, and not always the same one first. | 2026-12-22 | `gate` "has one of the first four places in his line", "comes in tired before the yard's own two", "calls the next in his line and nobody twice" |
| 15 | The Doorman hits every other turn in his second form, for just what stood over him the turn before, and nobody he let in hits on that turn too. | 2026-12-22 | `gate` "hits every other turn in his second form" |
| 16 | The Doorman's own door swings back on him where Block takes the whole hit, and can take the last of what he needs to break. | 2026-12-22 | `gate` "has his own door swing back on him" |
| 17 | Each time the Doorman gets out he is halfway less far from breaking than the time before, so nobody goes round with him for good. | 2026-12-22 | `gate` "gets out of each burst with half as much nerve" |
| 18 | The ending shows SCP-3125 in a cage only where the run shut one of its limbs in. | 2026-12-23 | `last-fights` "remembers a limb that was shut in", "gives him one turn to prepare"; `gate` "shows SCP-3125 in a cage at its end only where" |
| 19 | What takes or counts the cards left in the hand as the turn ends finds those Wait For It keeps. | 2026-12-24 | `foes` "%s finds the cards Wait For It keeps" |
| 20 | A thing in the cage costs him no health as the turn ends, so the page may say that a shut door is all. | 2026-12-22 | `foes` "costs him nothing as the door shuts on the last of the room" |
| 21 | Whoever is kept out by another runs in right behind him, wherever the two stand in the row. | 2026-12-22 | `foes` "runs in with him on the same card" |
| 22 | Who breaks and waits outside takes no extra push before he is in the cage. | 2026-12-22 | `foes` "SCP-9192, a puddle until the next turn" |
| 23 | The first sign of Act 1's lift is in reach of nearly every hand of the deck a run begins with. | 2026-12-22 | `one-hand` "has the first sign of Act 1's lift in reach" |
| 24 | What a thing takes no more of is lost, and is not sent on as if it were past what it breaks at. | 2026-12-22 | `foes` "SCP-076-2 takes so much of one card" |
| 25 | HOLD DOOR is offered only where holding keeps somebody in. | 2026-12-22 | `foes` "SCP-1048 alone in the cage with a bear of its loose" |
| 26 | A net gives back the card longest in it, so the same four cards never come round for good. | 2026-12-24 | `foes` "Office Security's full net" |
| 27 | Two who want the one cell do not both say that they burn it. | 2026-12-22 | `foes` "of two Snakes of Doors" |
| 28 | A foe that answers what he does shows in time what it will do, and leaves him be where he does nothing of it: SCP-914 puts nobody out who was not aimed at. | 2026-12-22 | `foes` "puts nobody out who was not made of a card" |
| 29 | To sit still is never the best play against SCP-939: from the second quiet turn on it hears him breathe, and says so before. | 2026-12-24, 12-25 | `foes` "hears him breathe"; the proof `blind-breath` |
| 30 | A thing's page and its hover say what it opens with, where its order goes on, when a move its own rule puts in comes, and what comes after a move it loses; and so it goes in play. | 2026-12-22, 12-23, 12-24, 12-26 | `foes` "has on his page the moves he makes, in their order", "makes after a move it loses" |
| 31 | No card that lets more things in takes back what the fight has come to. | 2026-12-24 | `foes` "one more gull takes back nothing" |
| 32 | What goes again when something runs in does so too when its own noise ran it in. | 2026-12-25 | `card-rules` "Conga Line goes again where it is its own noise"; the proof `conga-loud` |
| 33 | A card that would do nothing is refused, and the refusal gives the true reason. A power that adds to one already down is not refused. | 2026-12-14, 12-17, 12-24 | `cards` "in an empty cage, with no Hype", "one that lasts the fight adds"; `card-rules` "is refused with only what stays for good in there"; the example `hundred-empty` |
| 34 | A card whose count finds nothing, or whose door stays open, says so. | 2026-12-14 | `words` "says why where a card's count finds nothing"; the proof `slam-empty` |
| 35 | Chills that the turn's first card gives land with that card. | 2026-12-22 | the proof `chills-first-card` |
| 36 | Whoever came along from the last fight, or for the pizza, stays who he was through every cell: the room's bonus asks only for the room's own, and he brings no money. | 2026-12-24 | `card-rules` "the room's bonus is lost with one of its own gone", "whoever stays keeps his number", "after Group Photo brought him back", "of two alike in one cell" |
| 37 | An extra card is every one past the five he is dealt, those The Eye Pods bring among them, and not the hand Wait For It keeps. | 2026-12-24 | the proof `extra-card` |
| 38 | Three cards of Loud 1 are as much as one of Loud 3 to every card that counts the turn's Loud, and it counts them as loud as they landed. | 2026-12-13, 12-24 | `card-rules` "%s gives as much after three small noises", "a card The Bullhorn lifts counts in it" |
| 39 | A better face is better than the plain one, under every deal too. | 2026-12-13, 12-22 | `cards` "does more on its better face"; `deals` "offers no card whose better face does what the plain one does" |
| 40 | Under Trousers in a Box, Buffering comes when the back of the next card says it can. | 2026-12-23 | `deals` "he holds one card, the next comes up as it is played" |
| 41 | A card put back waits for the next hand, on a thin pile too. | 2026-12-17 | `card-rules` "a card put back waits for the next hand"; the examples `put-back`, `put-back-twice` |
| 42 | Every card of the game can be played. Under One More Crisp the one card he holds always can. | 2026-12-17, 12-24, 12-25 | `cards` "can be played"; `card-rules` "Empty the Warehouse uses up all his hand"; `deals` "he can always play the one card he holds" |
| 43 | A card that spends some of his Hype pays for what it spends and not for what he keeps. | 2026-12-13 | `card-rules` "Cool Down under Confetti Cannon" |
| 44 | In a room one hand long only what a card itself frightened hits him, once, the hardest of them, for the figure shown. | 2026-12-22, 12-25 | `one-hand` "has only what his card frightened hit him", "is one blow however many he wakes"; the examples `one-hand-wakes`, `one-hand-bursts` |
| 45 | The signs of a room one hand long count the cards it takes to get there, and say which rule of a thing is not asked in there. | 2026-12-22 | `one-hand` "gives a thing's door by the cards he has played", "says first of each thing that asks nothing in here" |
| 46 | A room's bonus is worth a thought: none in a room of one thing, two of the same cards where it pays one, and taking it leaves all the fight carries on. A tip gives the prize money back and names the nearest Fight he does not know. | 2026-12-22, 12-23 | `stops` "a tip taken for the prize money gives it back", "asks for more than the fight does", "that is a card has him take two", "taken in place of the prize money leaves all", "that was named before is the one he meets there" |
| 47 | A trophy he left is laid out again only when no others are left, on a sign of a room one hand long too, and neither a choice nor the Shop is ever short. | 2026-12-22 | `trophies` "is offered no more while there are others", "comes again once every other has been left", "is on no sign of a room one hand long either" |
| 48 | The first lockers hold only trophies that do something for the deck he starts with, and not the same three in every run. | 2026-12-13, 12-22, 12-23; LN340 | `trophies` "that may lie in the run's first lockers", "is his to choose in the first lockers" |
| 49 | The log tells everything in words: no event's name is read out, nothing is told that did not happen, and two of one name have the numbers a command takes. | 2026-12-13, 12-22, 12-24 | `words` "has words for every event the rules can tell", "reads out no event's name", "numbers those of one name"; `card-rules` "nothing is said of what lifts a card's Loud"; `words` "tells a lost move once" |
| 50 | No page, answer or hint names anybody or anything of the last act before he has come to it, and the run's page keeps them, and who is behind an Unknown, behind a press. | 2026-12-22, 12-23 | `wiki-questions` "never name a thing, a room or the place of the last act"; `wiki` "the hints name nobody", "keeps who is behind an Unknown" |
| 51 | What the wiki lists is what the game has: who has a rule of his own in a room one hand long, what each of those pays, what Hard adds to whom, one card a visit at the Shop, all kinds of bet, and the acts a number is met in. | 2026-12-22, 12-23, 12-24 | `wiki` "gives each room one hand long its own prizes", "names each of its own prizes", "says whose own question is not asked in it", "the Shop takes one card a visit", "is a harder push on the page", "is a harder blow on the page", "is one more at the door on the page", "the page of the dares tells every kind of bet", "with the acts it is met in" |
| 52 | The odds the wiki gives for a run are the ones runs have, and they are worked out at once. | 2026-12-22, 12-23 | `wiki` "agrees with four hundred runs", "has the odds of anything in it" |
| 53 | The page of a mark or a count lists every card and trophy that makes it. | 2026-12-23 | `wiki` "each card and trophy it names" |
| 54 | The test players play what a person plays: the draw first, the last door shut, bars for the limb still to come, and a healthy deck into a Hard room. | 2026-12-17, 12-21, 12-22, 12-25 | `players` "a loud card that draws is played", "goes into a Hard room when healthy"; `gate` "is shut in at his last nerve"; `last-fights` "are worth to a searching player" |
| 55 | A cell keeps the day of the run it was shut on, whatever act that was. | 2026-12-13, 12-20 | `stops` "of a later act shuts its cells on a later day" |
| 56 | Under a card that swaps, brings or moves out, a boss stays in his own fight and the last one left does not go. | 2026-12-24 | `card-rules` "You Won a House! leaves the last one where it is" |
| 57 | Nothing stands on the screen that nothing reads: no Hype in a deck without a card for it. | 2026-12-13 | `words` "Hype is shown once a card in his deck reads it" |
| 58 | What a Hard run turns on stands in the open on the run's page of the wiki: what a Hard fight he goes past does, and what the last boss counts. | 2026-12-22, 12-23 | `wiki` "says in the open how many Hard fights stand" |
| 59 | A loose thing's sign says what it pushes with once it has run in, the cage's tag what it pays with one more in it, and a thing on chains what it pushes with next turn, whatever he holds or has played. | 2026-12-25, 12-26 | `as-shown` "with each trophy, for the turn's first", "with each card played, on it or not", "with each trophy, for the one on chains" |
| 60 | What a trophy gives for each turn's first to run in, or for a card used up, it gives at that moment and once: as a turn begins too, and for a card the fire burns before the hit it feeds. | 2026-12-25 | `trophies` "that is for each turn's first thing to run in"; `gate` "has a card count as used up as it burns" |
| 61 | What is said of SCP-3125 before he goes in is what stands there: how much Fright it takes, and how hard it hits. | 2026-12-25 | `last-fights` "say before he goes in what stands there" |
| 62 | A card that says "this fight, loose things" holds for whoever is loose only later, for what they take and for how hard they hit. | 2026-12-25, 12-27 | `card-rules` "Nowhere to Hide holds for whoever is loose only later"; the proof `marks-after-burst` |
| 63 | A turn's end typed in words does what it says, or is refused. | 2026-12-13 | `words` "a turn's end typed in words is refused" |
| 64 | A thing that counts as 2 is two for every card and trophy that counts it, in the cage and in a cell, as it is for a dare. | 2026-12-25; BRIEF 5.180 | `cards` "a thing that counts as 2 is two"; `trophies` "that counts what is shut in" |
| 65 | The text game says of each end of the turn what comes of it, and nothing of the other's; and of SCP-3198 whom it then shoots, him or another. | 2026-12-26 | `words` "tells of each end of the turn what comes of it" |
| 66 | The cards he chooses from are as many as the fight says before it is won, and the least and the most said of them are that kind of fight's: always three after a Hard fight or a boss. | 2026-12-26 | `stops` "the cards he chooses from are as many" |
| 67 | A field that takes cards from his hand says what the next one costs him, also where that one is his last and brings him another. | 2026-12-26 | `last-fights` "takes one card for each he plays", "says of the last card in his hand" |
| 68 | With Newton's Cradle and two loose things a fight goes on however much Fright is to spare: what a card would do is told, and it does it. | 2026-12-28 | `trophies` "sends any Fright on" |
| 69 | The text game says on how many the door shuts, without whoever stays in the cage under LAST TO LEAVE THE CAGE. | 2026-12-28 | `videos` "last-to-leave is played as it was shown" |
| 70 | Under SUBSCRIBERS PICK a card that works twice is one card to whoever counts his cards: SCP-966 is there for both halves, and is gone for the next card; SCP-738 hands it back and hits no harder, and it says nothing of that where its second half drives him in. | 2026-12-28 | `videos` "counts a card that works twice as one card" |

## Rulings

| | What was decided | Number or date | Shown by |
|---|---|---|---|
| 1 | Under the Grey Man's field every second card of a turn takes one from the hand at random. It counts from one each turn, and ends as he is shut in. | BRIEF 5.69; LN698, LN701, LN741 | the example `field-grey`; `gate` "lets go of the hand once the Grey Man is shut in" |
| 2 | The Doorman is fought alone. Shut in, he unlocks his cell and comes back changed, in all three ways: under his other name, with more to frighten than before, and he lets somebody in; shut in again it is over, and whoever he let in goes. | BRIEF 5.69; LN696, LN697; 2026-12-26 for the chains and the fire | `gate` "is fought alone, comes back changed"; the proof `doorman-unlocks` |
| 3 | The three Hard rooms of an act are three famous SCPs, SCP-173 early and SCP-682 late, each credited with its page. | BRIEF 5.69; LN703, LN709, LN716 | `map` "has an SCP lead each Hard room"; `story` "have a line for every number that a thing or a trophy goes by" |
| 4 | One Hard room stands a row or two before the middle room and two after it, each reached by more than one way. | BRIEF 5.76; LN39, LN729, LN730 | `map` "stands one Hard room a row or two before the middle room" |
| 5 | A thing that breaks out breaks one bar for each point of its hit, and only the rest reaches him. The bars it does not break stay. | BRIEF 5.71; LN704, LN717, LN719 | `card-rules` "a thing that breaks out breaks a bar for each point"; the examples `burst`, `forfeit-bars` |
| 6 | Duck takes off half of the extra push, and a calm that is found takes all of it. | BRIEF 5.73; LN743 | the example `panic-duck`; the proofs `duck-half`, `two-ducks` |
| 7 | Louder is no upgrade: no better face is louder, but for the cards that are their noise, and each does something more. | BRIEF 5.77; LN734 | `cards` "does more on its better face, and is louder there only" |
| 8 | On Hard the bosses and the Hard rooms' big ones still stand after a drawing deck's big turn. | LN746 | `hard` "O5 and the SCP of each Hard room" |
| 9 | A Hundred Days works on the last bosses as on anybody: the Doorman unlocks that cell once, his second form stays in. | LN746 | `gate` "is shut in by A Hundred Days whatever the bars" |
| 10 | A card he passes pays nothing. | BRIEF 5.101 | the proof `skip-pays` |
| 11 | Each card past the number the last boss lets in free makes his hits 1 harder, and he says so. | 2026-12-22 | the example `bag-checked`; the proof `bag-size`; `gate` "hits 1 harder for each card past" |
| 12 | A room one hand long says what it is before one acts: what each sign pays, what walking on costs, and what each door would. | BRIEF 5.154 | `one-hand` "shows each sign's pay before the first card", "costs nothing and pays nothing to walk on", "says under each thing left out" |
| 13 | In every act three of four foes one meets are SCPs, on nearly every road by itself, and no person stands in more than two rooms of it. | BRIEF 5.156; 2026-12-25 | `map` "is an SCP three times in four" |
| 14 | An SCP of which there is one is met once in a run. One walked past in its Hard room may be met later as an ordinary foe, and then waits at the gate no longer. | BRIEF 5.161 | `map` "holds nobody twice who is the only one", "meets who got out only once his Hard room", "no room holds two of one" |
| 15 | A trophy that is an SCP is offered once a run, taken or left, and never one he met or meets. | BRIEF 5.164 | `map` "is offered a trophy that is an SCP once" |
| 16 | SCP-173 hits like a truck as the third card in a row is played that is not aimed at it, and only then. A card aimed at it and the end of the turn start the count again. It is the same in every act. | BRIEF 5.162 | the example `still-watched`; `foes` "hits on the third card in a row", "is the same in every act" |
| 17 | The Eye Pods never blink: with them SCP-173 lets one card more pass. | BRIEF 5.164 | `foes` "lets one card more pass" |
| 18 | O5's name is a black box, then O5, wherever a player reads it. | BRIEF 5.166; LN702 | `words` "has a black box before O5" |
| 19 | Behind the Doorman he is asked whether he goes on. A win taken there is the run's, and who goes on and loses has lost the run. | BRIEF 5.168, 5.169 | `last-fights` "ask him once the Doorman is shut in for good"; the proof `went-on-lost` |
| 20 | The last fights are fights of their own: each begins with the whole deck, a new hand, full health and nothing left over. | BRIEF 5.157, 5.168 | `last-fights` "each begin as every fight does" |
| 21 | SCP-3125's field takes a card for each he plays, then two, which are replaced; a card taken gives a little Block, and no more than that. | BRIEF 5.157, 5.168; LN698 | `last-fights` "takes one card for each he plays", "has its cards replaced from a pile" |
| 22 | In Beast Mode whoever gets out of a burst is stopped for a turn and hits no harder for it. | BRIEF 5.168 | `last-fights` "stops whoever gets out of a burst" |
| 23 | He has one turn to prepare. Then a limb comes at each of five turns and all that are loose hit; the last turn is free, and the run is won. | BRIEF 5.70, 5.157, 5.158, 5.168; LN699, LN711, LN723 | `last-fights` "gives him one turn to prepare" |
| 24 | Nothing pays for staying in a fight that is won: every fight starts with the whole deck, bars, Hype and Block stay behind, and no card, bonus or trophy is worth more for waiting. | BRIEF 5.160 | `deals` "with no trophy, and with each there is", "under each deal", "the whole deck is the hand"; `foes` "lets two copies out"; `card-rules` "Foot in the Door is refused with nobody loose" |
| 25 | A Hard fight and a boss pay more than a plain fight, by a range that is said before and drawn a fight at a time. | LN540 | `stops` "is more for a Hard fight and more again for a boss" |
| 26 | At a Rest he sleeps or reads, one or the other, and both are worth choosing. | LN125, LN319 | `map` "says ahead what a Rest offers"; `stops` "a Rest has him sleep or read" |
| 27 | No trophy is handed over alone: where one is laid out there are two to choose from. | LN319 | `map` "says ahead what a Rest offers" |
| 28 | A room's bonus asks a harder fight or a choice of two, and can be met. | LN325 | `stops` "asks for more than the fight does, and can be met" |
| 29 | The Shop never takes the last Hello, Everybody!, Duck or Put Up Bars out, but any other copy of them. | LN153, LN255 | `stops` "takes out any copy of Put Up Bars, Duck"; the proof `shop-keeps` |
| 30 | A Hundred Days chalks a hundred days on its door. | LN7 | the example `hundred-days` |
| 31 | The last boss fights in three ways, one a run: with whom the run walked past, with SCP-2317 on its chains, or with the fire. | 2026-12-24 | `gate` "comes back with SCP-2317 in the cage", "burns the last card played" |
| 32 | On the turns he winds up behind the chains he throws the lock that has just sprung open. | 2026-12-24 | `gate` "throws a lock on the turn he winds up" |
| 33 | An act has several bosses, one a run, shown from its first step. | BRIEF 5.133; 2026-12-24 | the proof `boss-ahead` |
| 34 | SCP-2006 learns: a card of a name it has seen frightens it half as much. | 2026-12-24 | `foes` "SCP-2006 takes a card's Fright whole the first time" |
| 35 | SCP-1471 comes a step nearer with each card and strikes when it is there, so two cards a turn for ever still cost a blow. | 2026-12-24 | `foes` "strikes in the middle of the turn", "makes two cards a turn for ever cost a blow" |
| 36 | SCP-3199: the bigger it is, the harder it pecks. It halves and halves again, and on Hard it comes in with its first egg laid, is a turn further on, and pecks harder from turn two. | 2026-12-24 | `foes` "is one, then two, four and eight", "comes in with its first egg laid on Hard" |
| 37 | SCP-914 lets out no more than two copies in a fight. | 2026-12-25 | `foes` "lets two copies out in a fight" |
| 38 | On Hard somebody more stands at the door of most rooms of Acts 2 and 3: told the turn before he comes, and coming too where all the others are shut in at once. | 2026-12-22 | `hard` "stands in no Hard room, no boss's", "is told the turn before he comes"; the proof `at-the-door-early` |
| 39 | On Hard more push and harder blows come in Acts 2 and 3 only, the blows from turn two on, and none in Act 1, in a room one hand long or in SCP-3125's fights. | 2026-12-22, 12-23 | `hard` "whatever pushes at all pushes harder", "are the same on turn one", "are no harder in Act 1" |
| 40 | The first fights can be won without a scratch, on Hard too, with the deck he starts with. | 2026-12-22, 12-24; BRIEF 5.153 | `turns` "a run's first room can be won without a scratch on Hard" |
| 41 | Hold It In keeps every other card quiet, the cage's too, and lands all their noise at once. What came out is never saved again. | 2026-12-24 | `card-rules` "keeps every other card quiet", "saves nothing on the turn one was played", "lets out what Encore's better face" |
| 42 | With nobody in the cage Switcheroo puts him in there himself, and what is left of a hit past the bars reaches him. | 2026-12-24 | `card-rules` "with nobody in the cage he goes in himself" |
| 43 | Foot in the Door keeps the door open for a turn, and who is in there waits with every bar up. | 2026-12-24 | `card-rules` "Foot in the Door keeps it open for a turn" |
| 44 | Traffic Jam counts one push of the cage's, the hardest or, better, the weakest. | 2026-12-24 | `card-rules` "Traffic Jam counts one push of the cage's" |
| 45 | Stampede: a burst frightens everything by the push it had, and who got out makes no move. | 2026-12-24 | `card-rules` "Stampede: a burst frightens everything" |
| 46 | The Big Reveal lists the draw pile by name, never by its order, and he pays for each card he takes. | 2026-12-20, 12-24; BRIEF 5.68 | `card-rules` "The Big Reveal tells nothing of the pile's order", "The Big Reveal takes Hype for each card"; the example `reveal-spends` |
| 47 | Free Samples shows the same three cards he does not own for the whole fight, until he takes one. | 2026-12-24 | `card-rules` "Free Samples shows the same three" |
| 48 | FREE PIZZA! lets in some who came for the pizza, and nobody pays for them. | 2026-12-24 | `card-rules` "FREE PIZZA! brings no prize money"; the proof `pizza-pays` |
| 49 | Group Photo makes one cell of all that are shut in, and it pays as one. | 2026-12-24 | `card-rules` "Group Photo makes one cell of all" |
| 50 | You Won a House! has a thing leave this fight for nothing, and the next holds it and pays for it. It is refused where a boss's fight is his next, and in the boss's room. | 2026-12-24 | `card-rules` "You Won a House! has a thing leave this fight for nothing", "You Won a House! is refused where a boss's fight is his next" |
| 51 | I'll Pay You to Get In: for prize money a thing walks in, with no extra push, for what it still needs. | 2026-12-24 | `card-rules` "I'll Pay You to Get In has a thing walk in calm" |
| 52 | Nothing Up My Sleeve bets that the door shuts with no card in his hand. | 2026-12-24 | the proof `nothing-up-counts` |
| 53 | Got Your Nose!, Tug of War and Just a Rehearsal: a thing that runs in calm gives the first back, what is loose pulls on the door for the second, and the third gives back two cards of this turn and one more for each thing in the cage, those he picks. A run has one of the third. | 2026-12-24, 12-27 | `card-rules` "Got Your Nose! comes back when", "Tug of War has what is loose", "Just a Rehearsal takes back two cards of this turn"; `stops` "Just a Rehearsal is offered and sold until he has one" |
| 54 | Force It Shut lets out whom the bars do not hold, and says before the turn ends that they lose their move. | 2026-12-24 | `card-rules` "Force It Shut takes the move"; the proof `force-fits` |
| 55 | Lost Episodes takes back a card used up in this fight, never another of itself. | 2026-12-24 | `card-rules` "Lost Episodes takes back one card used up" |
| 56 | What fills on a thing is its Fright, and it breaks at a number: no card, trophy, rule, line or page has another word for either. | 2026-12-23, 12-24 | `words` "calls what fills on a thing its Fright" |
| 57 | No card says more than leaves its picture in the hand, and a trophy says one thing, a boss's its price besides. | 2026-12-21, 12-22, 12-24 | `words` "says no more than leaves a card its picture" |
| 58 | Every SCP the game takes is credited with its page, trophies too. | LN709; BRIEF 5.164 | `story` "have a line for every number that a thing or a trophy goes by"; `wiki` "with its page, a trophy too" |
| 59 | SCP-106 never takes the deck's last card that frightens nor its last that puts up bars, and he shows the card he goes to next. | 2026-12-23 | `foes` "never takes the deck's last card", "goes to the card shown as next" |
| 60 | A choice of trophies or cards never forces a hand: he can always leave it. | BRIEF 5.104 | the proofs `pick-none`, `skip-pays` |
| 61 | The map says ahead what each stop is, what a Rest offers among it. Only an Unknown stays one, until he stands beside it. | LN22; 2026-12-24 | `map` "says ahead what a Rest offers" |
| 62 | No trophy pays for what every deck holds: Party Popper draws on a big card, and on the starter's Surprise! only as a fight's first. | LN139, LN297 | `card-rules` "Party Popper draws on a big card" |
| 63 | The Shop sells cards one finds nowhere else, other ones from visit to visit. | LN538, LN541 | `stops` "sells two cards on a shelf of their own" |
| 64 | A boss offers rares alone, and each common taken up in an offer brings a rare nearer. | 2026-12-17 | `stops` "a boss offers rares alone" |
| 65 | Each of the six ways to build a deck has common cards of its own. | 2026-12-24 | `cards` "belongs to a way of building a deck" |
| 66 | Each card put to work opens a door in the Doorman's coat. That does nothing to his first form; in his second he reaches through one more a turn, each worth more, and his sign says so before. | BRIEF 5.165 | `gate` "has a door in his coat for each card put to work" |
| 67 | UNDO takes back what showed him nothing: the choice among Free Samples' three, and not the draw of them. | 2026-12-24 | `card-rules` "Free Samples' draw stands" |
| 68 | What the game puts on the player can be paid off by everybody: Buffering, the card Hard puts into his deck, is played like any other, does nothing and is gone for that fight. | BRIEF 5.202 | the proof `buffering-stays` |
| 69 | Sticky Fingers, Top Hat, Newton's Cradle, Baby Monitor and Oven Mitts each say what they do, and nothing in the game says what they go with. | 2026-12-28 | `wiki` "nothing says what the five finds go with" |
| 70 | Each of those five changes what the strongest test player does, so that what is counted with it says what it is worth. | 2026-12-28 | `players` "with %s, and not without" |
| 71 | A boss's name goes dark at enough Fright within one turn, and he loses the move he shows. The next turn it is lit again, and nothing is kept. What it takes is the same from his first turn to his last. | 2026-12-28 (two) | `off-air` "the whole name in one turn" and "what puts out the name of a boss who is several" |
| 72 | Whatever takes a thing's move: one that was winding up in it winds up again, and the blow comes a turn later. | 2026-12-28 | `off-air` "whoever loses the turn it winds up in" |

## Promises

| | What the game promises | Number | Shown by |
|---|---|---|---|
| 1 | Every rule in the rule book is what happens: each has an example, and the example is played. | the plan's promises 1 to 13, 15, 16, 18 to 20 and 22 | `rules` "the rule book agrees with the game", and one test an example |
| 2 | Every answer the wiki gives to a question is true. | BRIEF 5.103 | `wiki-questions` "${page} ${id}", "each way of asking finds its own question" |
| 3 | The three kept cards are never sold out of a deck, and win a fight by themselves. | promise 14 | `stops` "takes out any copy of Put Up Bars, Duck", "so a deck of those three alone wins a fight" |
| 4 | A card that spends spends what it reads, and one that reads what is not there does its floor. | promise 17 | `cards` "does something where what it counts is not there" |
| 5 | A dare writes nothing of the cage's. | promise 21 | `as-shown` "Act %i on %s": every kind of dare is played there, and the engine stops at one that writes |
| 6 | What a fight has come to never falls. | promise 23 | `as-shown` "Act %i on %s" |
| 7 | No fight is left that he can neither win nor lose. | promise 24 | `game.soak` "for one who %s" |
| 8 | Nothing counts turns: no mark on a thing runs out by itself. | promise 25 | `as-shown` "Act %i on %s" |
| 9 | The same start and the same presses give the same run, and a step never changes what it was given. | 2026-12-08 | `game.soak` "the same start and the same presses"; `as-shown` "Act %i on %s" |
| 10 | A saved run opens and goes on, one from before a change too. | 2026-12-22, 12-24 | `game.soak` "every card, trophy and person a run can meet"; `foes` "is played to the end of a fight saved with people"; `card-rules` "cards that left the game are offered nowhere", "Louder! played for the whole room"; `gate` "throws the last lock that came off"; `deals` "the whole deck is the hand" |
| 11 | No run stands still, on Regular or on Hard, for a careless player or a strong one. | 2026-12-08 | `game.soak` "a careless player's runs", "a run under %s" |
| 12 | Nothing in the game is out of reach: every room, thing, card and trophy is met on some run. | 2026-12-22 | `game.soak` "every card, trophy and person a run can meet"; `map` "has every kind of stop it names" |
| 13 | A run under a deal starts and plays by that deal's rule, and all it says of a card is true there. | 2026-12-22 | `deals` "plays the pack its file sets", "the whole deck is the hand", "the four starters do twice as much", "a found card says it is gone for good", "Back-to-Front Earmuffs", "he holds one card", "A Cell for Two", "Shush Storage" |
| 14 | No trophy and no rule of a thing is idle: with it a fight goes another way than without it. | 2026-12-22 | `trophies` "changes what the same presses", "Studio Audience starts a fight with more"; `stops` "a Rest has him sleep or read"; `as-shown` "and everybody with a rule of their own"; `foes` "SCP-035 loses its move" |
| 15 | No two things of the game have one name. | 2026-12-24 | `words` "has a name nothing else in the game has" |
| 16 | The video he picks holds from the act's first turn to its last fight, and each plaque it reached pays once. | 2026-12-28 | `videos` "holds from the act's first turn to its last fight" |
| 17 | A run begun without the videos is asked nothing of them. | 2026-12-27 | `videos` "is asked for before anything else, by a run begun with the videos and by no other" |

## Marked, and not kept

Tests with a mark that is none by the rules of the cleaning. They are gone, and named so that nobody looks for them in vain.

- **A figure that was turned:** `act2` "break the bars" and the sizes in `pack`, `pool/contract`, `pool/show`, `pool/trophies`, `pool/build`, `pool/giveaway`; `probes-r9` "R3", "R5"; `rules` where
  they name what a card gives. The wiki and the cards read them from the game.
- **A word that was changed** (one source, no scan): what a card, a line or a rule says in `words`, `probes-r5` to `probes-r9`, `pool/picks`, `pool/door-cards`, `pool/new-cards`, `scales`, `counts`,
  `rules-file` "says what is true now". Words that were asked for letter by letter are marked with their date beside them in the game.
- **A measure that has been read:** `forks`, `variants`, `scales`, `census-routes`, `plan`, `counts`. Every fork is closed.
- **What the test player thinks a thing is worth:** `value`, `pilot`, `bold`, `drafter-calms`, `probes-r7` "finding 1", "finding 6", `probes-r8` "finding 2", `probes-r9` "LN323", "R7", and
  every part of `pool/` that says what a card is worth, but for bug 54.
- **A mistake planted to prove a test:** the tests that begin with `break:`, and `cage-check`.
- **How the parts are joined:** `paths`, `pool/contract`, `pair` "the dare declares", and the first tests of each part of `pool/`, which hold a card to the outline it was written from.
- **What the bible says a picture shows:** `act2` "open the act on its card alone", "is set as the middle room closes", `probes-r9` "S3, F6".
- **What nobody meets:** the Kennel Dog's barking, with the bug of 2026-12-22 that a noise it made land harder counted as louder, and the rest of the kinds in `content/undealt.ts`, but for the runs saved with them.
- **What the pictures and the sounds are made from:** `art/art` (the painters' tables and masks, older than sixteen of the game's cards and foes); of `audio/audio` the lists of
  which sound may stand beside which, the lists of cues, beds and credits, and the measures: below 88 Hz, one take beside another. `audio/audio` runs with its own config: `vitest run --config games/beast/audio/vitest.config.ts`.
