# What the rule tests of the Beast keep

25 December 2026, the cleaning (docs/yard/TESTS.md): every real bug, every ruling and every
promise, each on one line in a player's words, with the test that shows it. What is on no line here goes.

- Bugs of one class are one line. Files are named without `.test.ts`. A test is named by how its title begins,
  an example and a wiki's proof by its id. The examples are the rule book's (`examples/`), played by `examples`;
  the proofs are the wiki's (`test/questions/`), played by `wiki-questions`.
- The pages have a list of their own: `client/test/KEPT.md`. `story` is not on this list: it belongs to the bible.

## Real bugs

| | What must stay true | When | Shown by |
|---|---|---|---|
| 1 | What stands on the page before END TURN is what happens: every sign, what the door asks, who gets out, whoever calls somebody in, and the health he loses. In every room, on Regular and on Hard, and in the rooms one hand long. | 2026-12-19, 12-22 to 12-25 | `as-shown` "Act %i on %s"; `act2` "call only in a thing's opener"; the examples `forecast-shut`, `forecast-hold`, `forecast-burst` |
| 2 | Whoever gets out of a cage that bursts says the harder hit already while he still chooses, whatever that hit is. | 2026-12-13, 12-24 | `as-shown` "for everybody, as it stands and out of one burst and of two" |
| 3 | A sign says the blow with all that a thing's own rule adds to it, a turn before too. | 2026-12-22 | `as-shown` "Act %i on %s"; `foes/director` "reaches for the switch with the blow it will be"; `foes/grub` "hits for the number it says" |
| 4 | The number on a card in the hand is what playing it gives, over each thing it is held over and under every trophy. A card that counts nothing shows no second number. | 2026-12-13, 12-22, 12-24 | `cards` "in %s", "with no number in brackets", "which is what it says in the hand"; `pool/cage-round` "Tally Marks' number in the hand" |
| 5 | A dare says how it will end before the turn ends, and ends so: it counts as the door counts, says where its price falls, and one lost as the run's last fight is won costs nothing. | 2026-12-13, 12-14, 12-24 | `dare-heads` "says before the turn ends what the door then makes of it"; `end-said` "a forfeit due in the run's last fight"; the examples `dare-last-fight`, `dare-clears-owed`, `dare-held`, `dare-forfeit` |
| 6 | What a step tells adds up to the state after it, from the first moment of a fight on, so the page never shows a card, a number or a thing that is not there. | 2026-12-10, 12-22 | `game` "every room of the three acts, on Hard"; `as-shown` "Act %i on %s"; `game.soak` "every card, trophy and person" |
| 7 | Every fight ends: for somebody who plays every loud card, who has only the three kept cards, who only waits behind Block, who never answers what a thing asks, and for the test players. | 2026-12-11, 12-21, 12-22, 12-24; BRIEF 5.32, LN152, LN154 | `game.soak` "for one who %s", "a careless player's runs"; `act3` "ends within 16 turns", "is shut on the Doorman at his last nerve"; the example `tenant-burst`; the proof `marks-after-burst` |
| 8 | Every turn ends: a card played stays out until the next, whatever draws or gives back. | 2026-12-23 | `loops` "stops two Nowhere to Hide"; the example `played-stays-out` |
| 9 | A big blow is told a whole turn before it, and no room has a second turn that takes much over half of him, nor a first one he could not have met. | 2026-12-22, 12-24, 12-25 | `turn-one` "brings no more than 26", "takes less than that on turn two", "has SCP-106 say his big blow", "%s has one more thing strike each turn", "has SCP-2662 say its roll", "leaves turn one to a first hand in Act 3"; `openings` "leaves a play that loses no more than one Duck stops", "%s takes no health that a play" |
| 10 | Every map can be walked: no fault on any seed, and no stop where the ways on are all the same. | 2026-12-13, 12-17 | `map` "with no fault on every seed the gate reads", "gives the Rest row under the stair one bunk room" |
| 11 | Behind a question mark is seldom a plain fight, and never the same room twice while there is another. | 2026-12-22, 12-25 | `map` "is a plain fight at most one time in three", "is no room twice", "is a room one hand long the first time" |
| 12 | There is a Rest on some way before what is hard: from each Hard room to the last guard post, and before the middle room in Acts 2 and 3. A Hard room is never the one way on. | 2026-12-22 | `map` "leaves a Rest on some way from each Hard room", "stands a Rest before the middle room", "never has a Hard room as the one way on" |
| 13 | The middle room and the last guard post are not one fight in every run. | 2026-12-23, 12-24 | `map` "stands one of three rooms on the middle row" |
| 14 | Whom the run walked past comes in at the last boss before the yard's own, each once, tired, and not always the same one first. | 2026-12-22 | `act3` "puts each thing walked past in one of the first four places", "lets in what the run walked past before", "lets a thing the run walked past in with three quarters", "lets in the first in line at a call" |
| 15 | The Doorman hits every other turn in his second form, for just what stood over him the turn before, and nobody he let in hits on that turn too. | 2026-12-22 | `act3` "hits every other turn in his second form", "takes turns with what he let in", "has no move of more than one hit" |
| 16 | The Doorman's own door swings back on him where Block takes the whole hit, and can take the last of what he needs to break. | 2026-12-22 | `act3` "swings back on him where the Block takes the whole move", "shuts on him where it takes the last of his nerve" |
| 17 | Each time the Doorman gets out he is halfway less far from breaking than the time before, so nobody goes round with him for good. | 2026-12-22 | `act3` "gets out of each burst with half as much nerve" |
| 18 | The ending shows SCP-3125 in a cage only where the run shut one of its limbs in. | 2026-12-23 | `act3` "shows SCP-3125 caged at its end only where" |
| 19 | What takes or counts the cards left in the hand as the turn ends finds those Wait For It keeps. | 2026-12-24 | `foes/grub` "hits for the cards Wait For It keeps"; `foes/scp_106` "takes the card he is behind out of a hand"; `foes/ink` "counts the cards Wait For It keeps" |
| 20 | A thing in the cage costs him no health as the turn ends, so the page may say that a shut door is all. | 2026-12-22 | `foes/frame` "%s, alone in the cage with five cards left" |
| 21 | Whoever is kept out by another runs in right behind him, wherever the two stand in the row. | 2026-12-22 | `foes/frame` "runs in with what kept it on the same card" |
| 22 | Who breaks and waits outside takes no extra push before he is in the cage. | 2026-12-22 | `foes/kennel_dog` "no Fright panics it before it is in"; `foes/white` "no Fright panics it before it is in" |
| 23 | What makes a noise land harder does not make the card louder for what is paid by its Loud. | 2026-12-22 | `foes/kennel_dog` "a small noise stays small" |
| 24 | What a thing takes no more of is lost, and is not sent on as if it were past what it breaks at. | 2026-12-22 | `foes/pole` "what is over its most is lost" |
| 25 | HOLD DOOR is offered only where holding keeps somebody in. | 2026-12-22 | `foes/fence_walker` "alone in the cage behind a low wall" |
| 26 | A net gives back the card longest in it, so the same four cards never come round for good. | 2026-12-24 | `foes/security` "a full net of four" |
| 27 | Two who want the one cell do not both say that they burn it. | 2026-12-22 | `foes/snake` "a prize on the first leaves the one cell" |
| 28 | A foe that answers what he does shows in time what it will do, and leaves him be where he does nothing of it: SCP-914 puts nobody out who was not aimed at. | 2026-12-22 | `foes/scp_914` "left alone it puts nobody out" |
| 29 | To sit still is never the best play against SCP-939: from the second quiet turn on it hears him breathe, and says so before. | 2026-12-24, 12-25 | `foes/scp_939` "hears him breathe"; the proof `blind-breath` |
| 30 | A thing's page and its hover say what it opens with, where its order goes on, and when a move its own rule puts in comes; and so it goes in play. | 2026-12-22, 12-23, 12-24 | `foes/frame` "%s: is no part of its order", "is held in play to a reading of its sentence", "%s: its page says what it opens with" |
| 31 | No card that lets more things in takes back what the fight has come to. | 2026-12-24 | `foes/small-fry` "one more of it takes back nothing" |
| 32 | What goes again when something runs in does so too when its own noise ran it in. | 2026-12-25 | `pool/cage-round` "goes again where it is its own noise"; the proof `conga-loud` |
| 33 | A card that would do nothing is refused, and the refusal gives the true reason. A power that adds to one already down is not refused. | 2026-12-14, 12-17, 12-24 | `cards` "in an empty cage, with no Hype", "one that lasts the fight adds"; `pool/new-cards` "is refused with only what stays for good", "is refused where each loose thing is kept out"; the example `hundred-empty` |
| 34 | A card whose count finds nothing, or whose door stays open, says so. | 2026-12-14 | `probes-r8` "F3: a reader that reads nothing", "S5: Slam the Door that shuts nothing"; the proof `slam-empty` |
| 35 | Chills that the turn's first card gives land with that card. | 2026-12-22 | the proof `chills-first-card` |
| 36 | Whoever came along from the last fight, or for the pizza, stays who he was through every cell: the room's bonus asks only for the room's own, and he brings no money. | 2026-12-24 | `pool/photo-house` "is lost with one of them gone", "is met by a door on all of its own", "still counts out who came along"; `pool/pizza-with-others` "whoever stays keeps his number", "one who moved in and one who came", "comes out of a cell burned open" |
| 37 | An extra card is every one past the five he is dealt, those The Eye Pods bring among them, and not the hand Wait For It keeps. | 2026-12-24 | the proof `extra-card` |
| 38 | Three cards of Loud 1 are as much as one of Loud 3 to every card that counts the turn's Loud, and it counts them as loud as they landed. | 2026-12-13, 12-24 | `pool/volume` "${KINDS[k].name} gives as much"; `probes-r5` "F3: The Bullhorn's card counts" |
| 39 | A better face is better than the plain one, under every deal too. | 2026-12-13, 12-22 | `deal-rules` "every card %s offers is better upgraded"; `pool/better-faces` "no better face is its plain face over again" |
| 40 | Under Trousers in a Box, Buffering comes when the back of the next card says it can. | 2026-12-23 | `deal-rules` "as many cards as the next one's back calls safe" |
| 41 | A card put back waits for the next hand, on a thin pile too. | 2026-12-17 | `put-back` "with nothing below them"; the examples `put-back`, `put-back-twice` |
| 42 | Every card of the game can be played. | 2026-12-17 | `pool/giveaway` "Empty the Warehouse uses up the hand" |
| 43 | A card that spends some of his Hype pays for what it spends and not for what he keeps. | 2026-12-13 | `probes-r5` "F7: Cool Down under Confetti Cannon" |
| 44 | In a room one hand long only what a card itself frightened hits him, once, the hardest of them, for the figure shown. | 2026-12-22, 12-25 | `one-hand` "%s: stands awake with its blow over it", "is one blow however many he wakes"; the examples `one-hand-wakes`, `one-hand-bursts` |
| 45 | The signs of a room one hand long count the cards it takes to get there, and say which rule of a thing is not asked in there. | 2026-12-22 | `one-hand` "gives a thing's door by the cards he has played", "says first of each thing that asks nothing in here" |
| 46 | A room's bonus is worth a thought: none in a room of one thing, two of the same cards where it pays one, and taking it leaves all the fight carries on. | 2026-12-22, 12-23 | `steps` "stands in no room of one thing", "a step that pays a card has him take two", "taking it leaves all the fight carries on", "is the fight met there" |
| 47 | A trophy he left is laid out again only when no others are left, and a choice is never short. | 2026-12-22 | `trophy-offers` "is offered no more while there are others", "comes again once every other has been left" |
| 48 | The first lockers hold only trophies that do something for the deck he starts with, and not the same three in every run. | 2026-12-13, 12-22, 12-23; LN340 | `nan-first` "holds only trophies that do something"; `pack` "offers three of the lockers' ten things" |
| 49 | The log tells everything in words: no event's name is read out, nothing is told that did not happen, and two of one name have the numbers a command takes. | 2026-12-22, 12-24 | `words` "every event of the cage has words", "no card's play, and no turn's end after it", "numbers those of one name"; `pool/marks` "Quiet on Set!: nothing is said of what lifts" |
| 50 | No page, answer or hint names anybody or anything of the last act before he has come to it. | 2026-12-22, 12-23 | `wiki-questions` "never name a thing, a room or the place of the last act"; `hints` "name nobody where a player reads who has not met it" |
| 51 | What the wiki lists is what the game has: who has a rule of his own in a room one hand long, what each of those pays, what Hard adds to whom, one card a visit at the Shop, all kinds of bet, and the acts a number is met in. | 2026-12-22, 12-23, 12-24 | `wiki-parts` "says of each room one hand long whose own question is not asked", "pays each of its own prizes", "is a harder push on the page", "is a harder blow on the page", "is one more in a room", "says that the Shop takes one card a visit", "says of the dares every kind of bet", "says of each number of the wiki"; `run-plan` "gives each room one hand long its own prizes" |
| 52 | The odds the wiki gives for a run are the ones runs have, and they are worked out at once. | 2026-12-22, 12-23 | `run-plan` "agrees with ten thousand runs", "agrees with four thousand", "has the odds of anything in it" |
| 53 | The page of a mark or a count lists every card and trophy that makes it. | 2026-12-23 | `wiki-unseen` "${u.ref.id} makes ${u.term}" |
| 54 | The test players play what a person plays: the draw first, the last door shut, bars for the limb still to come, and a healthy deck into a Hard room. | 2026-12-17, 12-21, 12-22, 12-25 | `pilot` "plainly right (a loud card, the draw"; `act3` "is shut on the Doorman at his last nerve"; `last-fights` "are worth to a searching player"; `drafter-route` "goes" |
| 55 | A cell keeps the day of the run it was shut on, whatever act that was. | 2026-12-13, 12-20 | `pack` "a fight of Act 2 writes its cells on the run's row" |
| 56 | Under a card that swaps, brings or moves out, a boss stays in his own fight and the last one left does not go. | 2026-12-24 | `pool/photo-house` "the last one left stays", "under One More Crisp it is played for nothing" |
| 57 | Nothing stands on the screen that nothing reads: no Hype in a deck without a card for it. | 2026-12-13 | `words` "Hype is shown once a card in the deck reads it" |
| 58 | What a Hard run turns on stands in the open on the run's page of the wiki: what a Hard fight he goes past does, and what the last boss counts. | 2026-12-22, 12-23 | `run-plan` "says in the open what a Hard fight he goes past does", "tells of the last boss's look" |

## Rulings

| | What was decided | Number or date | Shown by |
|---|---|---|---|
| 1 | Under the Grey Man's field every second card of a turn takes one from the hand at random. It counts from one each turn, and ends as he is shut in. | BRIEF 5.69; LN698, LN701, LN741 | the example `field-grey`; `field` "ends when its thing is shut in" |
| 2 | The Doorman is fought alone. Shut in, he unlocks his cell and comes back changed, and lets in what the run walked past; shut in again it is over, and whoever he let in goes. | BRIEF 5.69; LN696, LN697 | `act3` "starts with the Doorman alone", "shut in, his second form takes everything loose"; the proof `doorman-unlocks` |
| 3 | The three Hard rooms of an act are three famous SCPs, SCP-173 early and SCP-682 late, each credited with its page. | BRIEF 5.69; LN703, LN709, LN716 | `act2` "are three famous SCPs"; `act3` "stands its famous SCPs"; `map` "deals the cold opens from four" |
| 4 | One Hard room stands a row or two before the middle room and two after it, each reached by more than one way. | BRIEF 5.76; LN39, LN729, LN730 | `map` "marks three Hard rooms a floor" |
| 5 | A thing that breaks out breaks one bar for each point of its hit, and only the rest reaches him. The bars it does not break stay. | BRIEF 5.71; LN704, LN717, LN719 | `breakout` "breaks a bar for each point of a hit"; the examples `burst`, `forfeit-bars` |
| 6 | Duck takes off half of the extra push, and a calm that is found takes all of it. | BRIEF 5.73; LN743 | the example `panic-duck`; the proofs `duck-half`, `two-ducks` |
| 7 | Louder is no upgrade: no better face is louder, but for the cards that are their noise, and each does something more. | BRIEF 5.77; LN734 | `pool/better-faces` "no better face is quieter", "no better face is its plain face over again" |
| 8 | On Hard the bosses and the Hard rooms' big ones still stand after a drawing deck's big turn. | LN746 | `act2` "stand O5 past a first turn", "stand each Hard room's SCP past"; `act3` "stands each Hard room's SCP past" |
| 9 | A Hundred Days works on the last bosses as on anybody: the Doorman unlocks that cell once, his second form stays in. | LN746 | `act3` "shuts the Doorman's first form whatever the bars", "shuts his second form whatever the bars" |
| 10 | A card he passes pays nothing. | BRIEF 5.101 | the proof `skip-pays` |
| 11 | Each card past the number the last boss lets in free makes his hits 1 harder, and he says so. | 2026-12-22 | the example `bag-checked`; the proof `bag-size`; `act3` "lets the free cards in" |
| 12 | A room one hand long says what it is before one acts: what each sign pays, what walking on costs, and what each door would. | BRIEF 5.154 | `one-hand` "%s: shows each sign's pay before the first card", "%s: walking on costs nothing", "%s: says under each thing left out" |
| 13 | In every act three of four foes one meets are SCPs, on nearly every road by itself, and no person stands in more than two rooms of it. | BRIEF 5.156; 2026-12-25 | `map` "is an SCP three times in four" |
| 14 | An SCP of which there is one is met once in a run. One walked past in its Hard room may be met later as an ordinary foe, and then waits at the gate no longer. | BRIEF 5.161 | `once` "holds nobody twice who is the only one", "meets who got out only once his Hard room", "no room holds two of one" |
| 15 | A trophy that is an SCP is offered once a run, taken or left, and never one he met or meets. | BRIEF 5.164 | `once` "is offered a trophy that is an SCP once" |
| 16 | SCP-173 hits like a truck as the third card in a row is played that is not aimed at it, and only then. A card aimed at it and the end of the turn start the count again. It is the same in every act. | BRIEF 5.162 | the example `still-watched`; `foes/scp_173` "starts the count again at a card aimed at it" |
| 17 | The Eye Pods never blink: with them SCP-173 lets one card more pass. | BRIEF 5.164 | `foes/scp_173` "lets one card more pass" |
| 18 | O5's name is a black box, then O5, wherever a player reads it. | BRIEF 5.166; LN702 | `act2` "have a black box before O5" |
| 19 | Behind the Doorman he is asked whether he goes on. A win taken there is the run's, and who goes on and loses has lost the run. | BRIEF 5.168, 5.169 | `last-fights` "ask him once the Doorman is shut in for good"; the proof `went-on-lost` |
| 20 | The last fights are fights of their own: each begins with the whole deck, a new hand, full health and nothing left over. | BRIEF 5.157, 5.168 | `last-fights` "each begin as every fight does" |
| 21 | SCP-3125's field takes a card for each he plays, then two, which are replaced; a card taken gives a little Block, and no more than that. | BRIEF 5.157, 5.168; LN698 | `last-fights` "takes one card for each he plays", "has its cards replaced from a pile" |
| 22 | In Beast Mode whoever gets out of a burst is stopped for a turn and hits no harder for it. | BRIEF 5.168 | `last-fights` "stops whoever gets out of a burst" |
| 23 | He has one turn to prepare. Then a limb comes at each of five turns and all that are loose hit; the last turn is free, and the run is won. | BRIEF 5.70, 5.157, 5.158, 5.168; LN699, LN711, LN723 | `last-fights` "gives him one turn to prepare" |
| 24 | Nothing pays for staying in a fight that is won: every fight starts with the whole deck, bars, Hype and Block stay behind, and no card, bonus or trophy is worth more for waiting. | BRIEF 5.160 | `staying` "with no trophy and no deal", "with %s", "under %s"; `deal-rules` "every fight starts with the whole deck"; `foes/scp_914-two` "lets two Wrong Copies out"; `pool/door-cards` "is refused with nobody loose" |
| 25 | A Hard fight and a boss pay more than a plain fight, by a range that is said before and drawn a fight at a time. | LN540 | `tier-pay` "a Hard fight pays more than a plain fight", "a Hard fight's pay on top is drawn", "the plan says before the fight" |
| 26 | At a Rest he sleeps or reads, one or the other, and both are worth choosing. | LN125, LN319 | `map` "offers sleep or a page at a Rest room" |
| 27 | No trophy is handed over alone: where one is laid out there are two to choose from. | LN319 | `probes-r8` "F6: a Lockers room offers a choice" |
| 28 | A room's bonus asks a harder fight or a choice of two, and can be met. | LN325 | `act1` "each ask a harder fight"; `act2` "each ask a harder fight" |
| 29 | The Shop never takes the last Hello, Everybody!, Duck or Put Up Bars out, but any other copy of them. | LN153, LN255 | `probes-r5` "F11: the remover may take any copy"; `pack` "promise 14: Put Up Bars, Duck"; the proof `shop-keeps` |
| 30 | A Hundred Days chalks a hundred days on its door. | LN7 | the example `hundred-days` |
| 31 | The last boss fights in three ways, one a run: with whom the run walked past, with SCP-2317 on its chains, or with the fire. | 2026-12-24 | `chains` "comes back with SCP-2317 in the cage", "takes one chain off at each turn's start", "says it before the turn ends"; `foes/gate_fire` "burns the lit card as he moves" |
| 32 | On the turns he winds up behind the chains he throws the lock that has just sprung open. | 2026-12-24 | `chains` "throws a lock on the turns he winds up" |
| 33 | An act has several bosses, one a run, shown from its first step. | BRIEF 5.133; 2026-12-24 | the proof `boss-ahead` |
| 34 | SCP-2006 learns: a card of a name it has seen frightens it half as much. | 2026-12-24 | `foes/scp_2006` "takes a card's Fright whole the first time" |
| 35 | SCP-1471 comes a step nearer with each card and strikes when it is there, so two cards a turn for ever still cost a blow. | 2026-12-24 | `foes/scp_1471` "strikes in the middle of the turn", "makes two cards a turn for ever cost a blow" |
| 36 | SCP-3199: the bigger it is, the harder it pecks. It halves and halves again, and on Hard it comes in with its first egg laid. | 2026-12-24 | `foes/scp_3199` "pecks once for each that has hatched", "comes in with its first egg laid on Hard", "is one, then two, four and eight" |
| 37 | SCP-914 lets out no more than two copies in a fight. | 2026-12-25 | `foes/scp_914-two` "lets two Wrong Copies out" |
| 38 | On Hard somebody more stands at the door of most rooms of Acts 2 and 3: told the turn before he comes, and coming too where all the others are shut in at once. | 2026-12-22 | `hard` "%s: is told the turn before it comes", "never stands in a hard room", "never stands in the room Act 2 opens with"; the proof `at-the-door-early` |
| 39 | On Hard more push and harder blows come in Acts 2 and 3 only, the blows from turn two on, and none in Act 1, in a room one hand long or in SCP-3125's fights. | 2026-12-22, 12-23 | `hard` "are the same on turn one", "are none in Act 1", "is harder in each fight of Acts 2 and 3" |
| 40 | The first fights can be won without a scratch, on Hard too, with the deck he starts with. | 2026-12-22, 12-24; BRIEF 5.153 | `foes/small-fry-rooms` "can be won without a scratch on Hard" |
| 41 | Hold It In keeps every other card quiet, the cage's too, and lands all their noise at once. What came out is never saved again. | 2026-12-24 | `pool/new-cards-2` "keeps every other card quiet", "saves nothing on the turn one was played", "lets out what Encore's better face" |
| 42 | With nobody in the cage Switcheroo puts him in there himself, and what is left of a hit past the bars reaches him. | 2026-12-24 | `pool/new-cards` "he goes in himself", "each hit breaks bars first" |
| 43 | Foot in the Door keeps the door open for a turn, and who is in there waits with every bar up. | 2026-12-24 | `pool/door-cards` "keeps the door open where the bars hold" |
| 44 | Traffic Jam counts one push of the cage's, the hardest or, better, the weakest. | 2026-12-24 | `pool/door-cards` "counts one push of the cage's" |
| 45 | Stampede: a burst frightens everything by the push it had, and who got out makes no move. | 2026-12-24 | `pool/door-cards` "a burst frightens everything with the push it had" |
| 46 | The Big Reveal lists the draw pile by name, never by its order, and he pays for each card he takes. | 2026-12-20, 12-24; BRIEF 5.68 | `pool/picks` "tells nothing of the pile's order", "takes a card for its Hype"; the example `reveal-spends` |
| 47 | Free Samples shows the same three cards he does not own for the whole fight, until he takes one. | 2026-12-24 | `pool/picks` "shows the same three after GO BACK" |
| 48 | FREE PIZZA! lets in some who came for the pizza, and nobody pays for them. | 2026-12-24 | `pool/free-pizza` "brings no prize money for them", "is refused in a room that is over"; the proof `pizza-pays` |
| 49 | Group Photo makes one cell of all that are shut in, and it pays as one. | 2026-12-24 | `pool/photo-house` "three doors on one, which would pay 3" |
| 50 | You Won a House! has a thing leave this fight for nothing, and the next holds it and pays for it. | 2026-12-24 | `pool/photo-house` "a thing leaves this fight for nothing" |
| 51 | I'll Pay You to Get In: for prize money a thing walks in, with no extra push, for what it still needs. | 2026-12-24 | `pool/new-cards-2` "a thing walks in whatever its Fright" |
| 52 | Nothing Up My Sleeve bets that the door shuts with no card in his hand. | 2026-12-24 | the proof `nothing-up-counts` |
| 53 | Got Your Nose!, Tug of War and Just a Rehearsal: a thing that runs in calm gives the first back, what is loose pulls on the door for the second, and the third gives back every card played this turn, once. | 2026-12-24 | `pool/new-cards` "comes back when its thing runs in", "counts the push of what is loose"; `pool/new-cards-2` "gives back every card played this turn" |
| 54 | Force It Shut lets out whom the bars do not hold, and says before the turn ends that they lose their move. | 2026-12-24 | `pool/new-cards-3` "takes the move of whoever gets out"; the proof `force-fits` |
| 55 | Lost Episodes takes back a card used up in this fight, never another of itself. | 2026-12-24 | `pool/picks` "takes back one card, never another of itself" |
| 56 | What fills on a thing is its Fright, and it breaks at a number: no card, trophy, rule, line or page has another word for either. | 2026-12-23, 12-24 | `words` "no card, trophy, rule, line of the fight or page of the wiki says nerve"; `wiki-parts` "no card, trophy or rule says a word that was taken out" |
| 57 | No card says more than leaves its picture in the hand, and a trophy says one thing, a boss's its price besides. | 2026-12-21, 12-22, 12-24 | `words` "no card says more than leaves its picture", "no trophy says more than two sentences" |
| 58 | Every SCP the game takes is credited with its page, trophies too. | LN709; BRIEF 5.164 | `wiki-parts` "credits the page of every trophy" |
| 59 | SCP-106 never takes the deck's last card that frightens nor its last that puts up bars, and he shows the card he goes to next. | 2026-12-23 | `foes/scp_106` "never takes the deck's last card", "goes to the card shown as next" |
| 60 | A choice of trophies or cards never forces a hand: he can always leave it. | BRIEF 5.104 | the proofs `pick-none`, `skip-pays` |
| 61 | The map says ahead what each stop is, what a Rest offers among it. Only an Unknown stays one, until he stands beside it. | LN22; 2026-12-24 | `map` "names each kind in the key's plain words", "says ahead what each Rest room offers" |
| 62 | No trophy pays for what every deck holds: Party Popper draws on a big card, and on the starter's Surprise! only as a fight's first. | LN139, LN297 | `probes-r9` "R2: the kept Hello, Everybody!"; `probes-r8` "finding 1: Party Popper reads a big card" |
| 63 | The Shop sells cards one finds nowhere else, other ones from visit to visit. | LN538, LN541 | `pool/nan` "are never in a fight's pool", "stand two at a visit" |
| 64 | A boss offers rares alone, and each common taken up in an offer brings a rare nearer. | 2026-12-17 | `pool/rules` "12.4: offers at 55" |
| 65 | Each of the six ways to build a deck has common cards of its own. | 2026-12-24 | `pool/contract` "offers each way at least three commons" |

## Promises

| | What the game promises | Number | Shown by |
|---|---|---|---|
| 1 | Every rule in the rule book is what happens: each has an example, and the example is played. | the plan's promises 1 to 13, 15, 16, 18 to 20 and 22 | `rules-file` "agrees with the game", "every example the pack exports"; `examples`, one test an example |
| 2 | Every answer the wiki gives to a question is true. | BRIEF 5.103 | `wiki-questions` "${page} ${id}", "each way of asking finds its own question" |
| 3 | The three kept cards are never sold out of a deck, and win a fight by themselves. | promise 14 | `pack` "promise 14: Put Up Bars, Duck", "promise 14: a deck of the kept cards alone" |
| 4 | A card that spends spends what it reads, and one that reads what is not there does its floor. | promise 17 | `rules` "promise 17" |
| 5 | A dare writes nothing of the cage's. | promise 21 | `pair` "promise 21: dare writes none of cage's state" |
| 6 | What a fight has come to never falls. | promise 23 | `cage` "promise 23: a burst after a cage" |
| 7 | No fight is left that he can neither win nor lose. | promise 24 | `game.soak` "for one who %s" |
| 8 | Nothing counts turns: no mark on a thing runs out by itself. | promise 25 | `pool/marks` "no status counts turns" |
| 9 | The same start and the same presses give the same run, and a step never changes what it was given. | 2026-12-08 | `game.soak` "the same start and the same presses"; `as-shown` "Act %i on %s" |
| 10 | A saved run opens and goes on, one from before a change too. | 2026-12-22, 12-24 | `game.soak` "every card, trophy and person a run can meet"; `foes/retired` "a fight saved with them in it"; `pool/new-cards` "the cards that left are offered nowhere"; `deal-rules` "every fight starts with the whole deck"; `foes/frame` "a fight saved before a thing had a rule"; `pool/photo-house` "a run of an earlier build"; `pool/turn` "a fight saved as he picked one"; `pool/volume` "a fight saved with the old one played"; `chains` "throws the last lock that came off"; `pool/build` "a turn saved after the older Brace Yourself" |
| 11 | No run stands still, on Regular or on Hard, for a careless player or a strong one. | 2026-12-08 | `game.soak` "a careless player's runs", "a run under %s" |
| 12 | Nothing in the game is out of reach: every room, thing, card and trophy is met on some run. | 2026-12-22 | `game.soak` "every card, trophy and person a run can meet"; `map` "puts every kind it names on the maps of most runs" |
| 13 | A run under a deal starts and plays by that deal's rule, and all it says of a card is true there. | 2026-12-22 | `deals` "$name plays the pack its file sets"; `deal-rules` "the whole deck is the first hand", "the four starters do twice as much", "a found card says it is gone for good", "every quiet card is Loud 3", "one card is held", "a pair pushes only its panic", "a door shuts in only tonight's" |
| 14 | No trophy and no rule of a thing is idle: with it a fight goes another way than without it. | 2026-12-22 | `trophies` "changes what the same presses"; `as-shown` "and everybody with a rule of their own"; `pool/trophies` "no trophy acts while the run does not hold it"; `foes/frame` "%s names a thing of the game" |
| 15 | No two things of the game have one name. | 2026-12-24 | `words` "read by the gate's own reader, no pair" |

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
- **What nobody meets:** the Kennel Dog's barking and the rest of the kinds in `content/undealt.ts`, but for the runs saved with them.
- **What the pictures and the sounds are made from:** `art/art` (the painters' tables and masks, older than sixteen of the game's cards and foes); of `audio/audio` the lists of
  which sound may stand beside which, and the measure below 88 Hz. `audio/audio` runs with its own config: `vitest run --config games/beast/audio/vitest.config.ts`.
