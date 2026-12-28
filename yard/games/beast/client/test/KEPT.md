# What the page tests of the Beast have to keep

The list of the cleaning pass (`docs/yard/TESTS.md`), 25 December 2026, read off 93da6247f6a. 90 lines: 34 kinds of
real bug, 49 rulings, 7 promises. Several bugs of one kind are one line. Dates are the days the bugs were found or the
rulings given, all in 2026. A file is named without `.test.tsx`, a test by words of its name. "Before" is how many tests
showed the line, written in the 181 files of that commit, 1,681 written tests that ran as 2,722. "Shown by" is
as it stands after the pass: 20 files, 497 tests as they run. For every line a fault was planted in the
game's code, and a test of that line went red. The rules have a list of their own, `games/beast/test/KEPT.md`.

## Real bugs

- **B1** What stands under END TURN and HOLD DOOR is one number of health, and it is what the press then takes: the hits, the bars that break, his Block, a lost dare, a thing's own rule. It says where it ends the run, and with a card in the air what it says once the card lies there. What only the burst brings, or only the held door, is told apart from what comes either way. (2026-12-15 (three), 12-21 (LN704, LN717, LN719), 12-22 (four), 12-23, 12-24 (seven), 12-26)
  Shown by `end-is-the-press` "is one number of health on", "is the health the press takes, the bars it leaves and whom it lets out, in every room", "stands on his battery as the health the press leaves him", "counts what the cell leaves, who rams him as the door shuts", "a dare costs what it costs once it lies there", "says what the turn costs as it is once the mouse is on it", "says what it does to the Doorman by his own doors", "says at the things what comes whichever end he takes" and "lays the card back at a finger's first tap on a price that counts it", `replay` "has END TURN's price wait for the boss". Before: 40 tests in 11 files.
- **B2** What a card in the air shows on each thing is what the play then does: its Fright, its push, who runs in, who follows or gets out, the bars, the price of the cage, Hype. For every card of the game, made better or not. (2026-12-17, 12-20 (LN675), 12-21 (LN743), 12-22 (three), 12-24 (six), 12-28 (as asked))
  Shown by `held-is-the-play` "has every number the play then makes, for every card of the pack at both faces" and "that puts out the last letter of a boss's name", `signs` "Hype that no card of his reads yet". Before: 62 tests in 18 files.
- **B3** The sign over a thing is what it does next, with that number and on that turn: no hit comes without one, and none stands there that does not come. What its words give as the reason of its number adds up to it. (2026-12-15, 12-22, 12-24 (four), 12-25, 12-26)
  Shown by `signs` "is a dashed fist in every room only over what then hits for that number", "says of a hit how much harder it is since the thing got out", "counts SCP-939's bites for his breath", "is over a tiny squad whom it will shoot" and "who comes next". Before: 10 tests in 6 files.
- **B4** What a thing's own rule takes, gives or costs him stands on the page before he lets go of the card, on a desk and on a phone, and it is what then comes. (2026-12-21 (LN746), 12-22 (five), 12-23, 12-24 (nine))
  Shown by `held-is-the-play` "shows on every thing of the pack, on a desk and on a phone, what then stands there", `signs` "where its rule holds, and nowhere else", "says of a thing that loses its move why", "the Grey Man: whether the next card costs one of the hand", "The Doorman's furnace: the card that burns" and "a lizard: what it takes next and what it gives back". Before: 70 tests in 16 files.
- **B5** A thing's plate says how much Fright it still takes, exactly to its break, and once it is past that it names no more. (2026-12-22 (two))
  Shown by `signs` "names no Fright left to an exact break" and "marks only the exact break as one". Before: 5 tests in 3 files.
- **B6** What shutting them in pays is said before the choice, and is what the won page gives and the purse gains: the cells, the room's bonus, a dare, a Hard fight, a boss, the cards to choose from. (2026-12-17, 12-20, 12-22 (seven), 12-23, 12-25 (two), 12-26)
  Shown by `signs` "is what the won fight then pays", "prices what pushes harder with each card" and "says of a prize of two trophies that it is one of the two", `stops` "is said on a phone part by part", "sums up to what his purse gained", "shows each of several of one kind he shut in by its own picture", "says over the cards he chooses from the same rule as the fight did" and "is said on a phone with what a Hard fight pays on top", `layout` "is followed by what the cells paid, and why". Before: 23 tests in 6 files.
- **B7** One card has one number wherever it stands: on its horn, in its words and in what lands. A number that reads another says so, and pointed at a thing it is what lands on that thing. (2026-12-17 (two), 12-22, 12-23, 12-24 (as asked; two), 12-25)
  Shown by `hand` "the horn, the words and the noise that lands are one", "while a thing is pointed at are what lands on that thing" and "of a card for every loose thing are the same wherever he points". Before: 31 tests in 12 files.
- **B8** A second quick press does no more than the first did, and what comes up under his hand is not pressed: END TURN, the DONE of a choice, a card made better, a bonus. Nothing he presses slides away from under him. (2026-12-12 (two), 12-17, 12-19 (two), 12-20, 12-22 (three), 12-23)
  Shown by `hand` "end one turn where the second was made", "end one turn by the key E too", "do nothing where the press began during the foe's replay" and "is shut on the reward's next pick", `layout` "keep off every plate, every sign and END TURN in every room", `stops` "keeps every place as he makes them better" and "taken, it keeps its place". Before: 19 tests in 9 files.
- **B9** The card he presses is the one he takes up, from any part of it; it goes where it is let go, back with a press anywhere else, and nothing is read, lifted or played that his hand did not mean. With a mouse and with a finger. (2026-12-15, 12-19 (LN503; two), 12-22 (four), 12-23 (five), 12-24 (four))
  Shown by `hand` "the card whose place the mouse is on as it presses is the one taken up", "is put down by a click on him", "the whole room, whatever stands in it", "a drag begun on the Loud mark", "by Enter", "a card read under a finger goes up out of the row with it", "plays nothing where a finger that strayed", "no card is read once one has gone from the hand", "a card stays up under a mouse at rest" and "opens the picked card's page for a finger that stood". Before: 40 tests in 10 files.
- **B10** Whatever the game waits for can be answered on the page, in the text game and by the test players. No card, trophy or list stops a run. (2026-12-20 (a look at the draw pile stopped the game), 12-23 (two), 12-24)
  Shown by `stops` "can be answered on the page, in the text game and by the test players", `every-page` "has a control for everything the rules let him do". Before: 10 tests in 5 files.
- **B11** The piles count and list the cards that lie in them, those he kept on top too, and those kept come in the order the page says. (2026-12-15, 12-17, 12-20 (three))
  Shown by `layout` "opens each pile from its count" and "the cards played this turn and those used up", `stops` "keeps the cards he left on top in his order". Before: 6 tests in 5 files.
- **B12** While a step is told, the page shows that moment: nobody is there before he comes, no number before the blow, no cage open again round one shut in, nothing gone comes back, and the page he leaves stays whole till it goes. (2026-12-14, 12-15 (four), 12-17 (three), 12-19, 12-22 (three), 12-23 (fourteen), 12-24 (sixteen), 12-25 (five), 12-26, 12-28 (as asked))
  Shown by `while-told` "nobody is there before he comes or again once he is gone" and "a fight has its own bars and Hype from the first moment it stands there", "the last letter of a boss's name takes the blow over his head", `replay` "keeps its own controls and is drawn whole", "leaves the cage empty and the snake as large as it was", "stands under END TURN until the first blow lands", "lays him out by the blow that ends his run", "that breaks a thing is told whole before it runs into the cage", "is seen on a thing that waited at the gate only from what lands on it", "stamps no count and no Cornered", "bars drop in one after another as they are put up" and "is left by every kind of step there is off a page between fights", `layout` "on the door that wins stands them shut" and "has the cage empty once its burst is told", `last-room` "have every limb shut in stay so" and "have those the last door shuts in the middle of their cell", `figures` "sit from the first picture they are in", `saves` "with no number of the fight in it". Before: 77 tests in 34 files.
- **B13** What a step tells ends where the fight is, in every turn: bars, Hype, health, who is in the cage. (2026-12-22, 12-23, 12-24, 12-25 (two))
  Shown by `while-told` "have nowhere left to go once a step is told, in any room", `saves` "each step told ends on the page after it", `replay` "pops once, whoever falls falls once". Before: 3 tests in 2 files.
- **B14** What happens once is heard once, when it is seen, and from the one who does it. Whoever comes in, strikes or goes down has a sound of his own. (2026-12-17, 12-22 (two), 12-23 (six; as asked), 12-24 (as asked; eight))
  Shown by `replay` "a moment later its noise on everybody", "has every boss heard as it comes in", "takes all it caught at once, on its slam", "SCP-7598 goes off once", "SCP-096 stays where it sits to sob" and "SCP-4743 pops and screams as it breaks", `sound` "lets each of a few be heard" and "sets each boss out for a blow with a sound of his own". Before: 29 tests in 11 files.
- **B15** No figure is torn, turned to nothing or left hanging by what it does: every part of it has a place at every moment, its feet are on the floor, and who strikes him has the blow on him as it lands. (2026-12-22, 12-24 (seven), 12-25)
  Shown by `figures` "have every bone in its place at every moment", "carry him through every motion he has", "have every part of them somewhere", "say no name twice in a shader", "run into the cage whole", "whoever strikes him has it on him as each blow lands", "of iron and stone keep the size the stage has them at" and "he roars at what stands far up the floor". Before: 26 tests in 8 files.
- **B16** In every fight everybody stands whole in the picture, his face in sight, in the cage behind its bars and outside it clear of it. Whoever lies on the floor lies across nobody. The Doorman Unlocked is no smaller for those he lets in. (2026-12-14, 12-15 (three), 12-17, 12-21, 12-22, 12-23 (four), 12-25 (as asked), 12-26)
  Shown by `figures` "everybody stands whole inside the picture in every fight as it begins", "in front, and each line's faces over the heads", "stand two by two under A Cell for Two" and "the Doorman Unlocked stands as tall with two he has let in as alone", `layout` "stands every room's things between the bars". Before: 23 tests in 8 files.
- **B17** Nothing that is read or pressed lies over another or outside the page, at any size of a desk's window or a phone, with the player's words as large as they go. (2026-12-12 to 12-24 (40 marks))
  Shown by `layout` "stands everything inside the window, nothing over another", "stands every part inside the box, none over another", "keeps the words at the picture's upper left clear", "ends above the page's foot", "gives every caged thing's sign its whole width", "lays the reward: its cards at a read face's width", "lays the Shop's machine, a tray raised, and Ruth's page" and "draws the fight and the reward where these layouts put them", `hand` "at the largest step of TEXT the wordiest card", `plan` "lays every room on the sheet in the order of its days", `stops` "says its words clear of every card and trophy offered beside it". Before: 84 tests in 32 files.
- **B18** One and the same person is he, she or it in every line, and one of several has his own name. (2026-12-22, 12-23, 12-24)
  Shown by `signs` "is one through every line about each thing", `every-page` "speak of a man and a woman as one does". Before: 5 tests in 4 files.
- **B19** Every number and sign of a fight's page says what it is where a pointer rests or a finger is held, what stands in the cage too; and it says what is so now, in two sentences. (2026-12-14, 12-15, 12-17 (four), 12-22 (six), 12-23 (four), 12-24 (two), 12-26)
  Shown by `every-page` "stand behind every number on the page of a fight", "are a caged thing's own on a desk" and "has the numbers of the game and no others", `hand` "reads the one sign under it", `signs` "opens ten lines at most" and "says each part of its push by what gives it", `stops` "opens a card by a finger's hold on its tab on a phone", `end-is-the-press` "held by a finger says what it does, also once the finger is up", `layout` "are closed by a press on a card of the hand that takes it up too". Before: 42 tests in 14 files.
- **B20** What cannot be done says why: a card with nobody to take it, a tray too dear, a card that stays, a dare that can no longer be won. (2026-12-11, 12-12, 12-20, 12-22 (two), 12-23, 12-24 (as asked; three))
  Shown by `layout` "says why of every card that cannot be played", `hand` "over a thing it can't go to it says why", `stops` "fades a tray he cannot afford and says why", `signs` "stands on a bet on more than all that is left". Before: 9 tests in 7 files.
- **B21** The plan says who waits in every Hard room from the act's start, who waits at the act's end, what each room holds and pays, and where whoever he walks past goes. (2026-12-12 (three), 12-15, 12-17 (seven), 12-22 (three), 12-23, 12-24 (as asked; two))
  Shown by `plan` "hangs the number of who waits on every Hard room's door", "the boss its run was dealt", "says of a way before he takes it how many Hard rooms it walks past", "wears on a room a tip has named that name", "marks the rooms he won as cleared" and "stands him on the way through the run", `last-room` "shows which of the three the Doorman is". Before: 24 tests in 5 files.
- **B22** The way he chalks on the plan is one he can walk, and stays until he leaves it. (2026-12-12 (two))
  Shown by `plan` "is a way he can walk" and "stays when the Unknown he goes into is dealt". Before: 2 tests in 1 file.
- **B23** A page between fights says what it does and how often: how many cards Ruth makes better, what SKIP gives up, what is sold, that a room is still open. No page ends by itself. (2026-12-11, 12-12 (two), 12-15, 12-17 (five), 12-20, 12-22)
  Shown by `stops` "says how many she makes better on the choice and over the page", "says how many of the cards are his where the bonus pays a second", "offers after Two of Everything one more", "has him read the book himself over the same cards", "has the forfeit he still owes in the bar", "one is at half price until it is sold", "stays open until LEAVE", "lights the cards that are left again for the second pick" and "says before he picks what each answer gives". Before: 16 tests in 4 files.
- **B24** What healed him between fights is said once, by its own name and with its number, and holds no press meant for the page under it. (2026-12-15 (two), 12-17, 12-20 (LN674), 12-22, 12-23 (two), 12-24)
  Shown by `stops` "stands over the page the run went on to, by its own name" and "between two acts is told after the act's pictures". Before: 10 tests in 4 files.
- **B25** An act's end plays its pictures after the last door and before the next act, with the boss he shut in, at once on a slow line too; SKIP leaves all of it, and it holds nobody back. (2026-12-17 (three), 12-22 (two), 12-23 (as asked), 12-24, 12-25 (two))
  Shown by `title` "the scene plays once for each boss an act shuts in", "stand over the page before they are here", "have a SKIP until the last", "goes as he chooses a way" and "the scene plays as Act 1 ends, and not again once it was gone through". Before: 19 tests in 3 files.
- **B26** In the last room every line of the script stands whole and in its order, long enough to be read, once; and a second run in the same browser shows the same. (2026-12-23 (five; as asked))
  Shown by `last-room` "each stand whole on the page, letter for letter", "tells no line twice, and shows the same when it is played again without a reload", "open a turn in five seconds at the most" and "reach the page by the events that tell them". Before: 17 tests in 3 files.
- **B27** The run's end says what beat him or what he won, with whom he shut in and who he left out, and every way on can be pressed. (2026-12-12 (two), 12-15, 12-17 (two), 12-22, 12-23)
  Shown by `title` "a lost run shows what beat him", "what beat him is a lost dare", "is the end card", "was caught at the gate", "has a last picture with the very things he shut in" and "are lit over a run that is won", `stops` "is told of a lost run on a page of its own", `saves` "show the way he walked, and a shut door in every room of it". Before: 10 tests in 5 files.
- **B28** A card, a trophy and a thing never stand black or bare: each shows its ground and its sign until its picture is there, a picture once shown stays, and no word is written in the device's own letters. (2026-12-22 (two), 12-23 (two), 12-24 (as asked; eight))
  Shown by `comes-late` "stands on its ground with its sign on it" and "wears nothing of its sign any more", `pictures` "has several on their way back at once" and "have every sign the game writes", `figures` "stand in a figure's place on a page". Before: 22 tests in 8 files.
- **B29** Everything painted once is there again after another app was in front. (2026-12-23)
  Shown by `figures` "has the whole of a place's wall on it again", "has a thing's lettering and its screen on it again" and "has a page's painted thing on it again". Before: 4 tests in 1 file.
- **B30** A slow machine is not kept waiting for what is only fine to look at: the fur goes, and pictures are made beside the page and put away once the last is drawn. (2026-12-23 (three), 12-24 (three))
  Shown by `pictures` "is none at once where three frames running", `compose-away` "has the worker do it", `studio` "closes after the last of the game's pictures", `figures` "is painted in so few strokes". Before: 15 tests in 6 files.
- **B31** Every thing, card, trophy, sign and room leads to its own page of the wiki, on a desk and on a phone, and the wiki's box answers a player's own words with the right page. (2026-12-19 (LN496), 12-20 (two), 12-21 (two), 12-22 (four; LN528), 12-23 (two), 12-24 (as asked))
  Shown by `wiki` "is there for each thing of the pack", "gives each question of the wiki's own its own answer", "opens with the page that answers each", "opens from a room's sign who the plan says waits there", "is under the close mark of a card's sheet on a phone", "a rule's word is marked where it opens a sentence too", "stands on each thing's column on a phone", "opens the bonus's page from its sign in the fight", "opens a cell's page from the watchers and the likes" and "the signs the answers name", `stops` "leads from the trophies he holds on a phone to the page of each". Before: 35 tests in 5 files.
- **B32** The tutorial goes as its sentences say, points only at what does what it says, says "Again." at a step begun over, and covers nothing he must read. (2026-12-20, 12-22, 12-23, 12-25)
  Shown by `title` "goes through its first turn as its sentences say", "before the sentence of a step begun over", "opens as a fight", "is won in its second turn by the shout and the bars" and "is said in runs of its whole clauses, a run a turn", `wiki` "point at the cards that take a thing". Before: 12 tests in 5 files.
- **B33** Music: one bed at a time, the act's own, none fetched before it is wanted, quiet as a fight's end pays and after a boss, and back after. (2026-12-20 (LN673), 12-23 (two), 12-24 (as asked; two))
  Shown by `sound` "keeps an act's bed under its closing", "ends a boss's music with the door that wins" and "asks for no bed before the first press", `title` "is quiet while its pay is counted". Before: 6 tests in 2 files.
- **B34** Each run brings the way The Doorman fights, and the boss, that this player has not met yet, also after the page was opened again. (2026-12-24 (as asked; one))
  Shown by `last-room` "each in turn for one player". Before: 4 tests in 2 files.

## Rulings

- **R1** A click never spends: no press takes prize money, health, a card or a trophy but one on a button that names the price. A card goes from his deck, and his deck comes up in the Shop, only when he asks for it. (2026-12-24; BRIEF 5.99, LN539; bugs of 12-11, 12-15, 12-23)
  Shown by `stops` "never takes prize money, health, a card or a trophy but on a button that names the price" and "shows his deck only when he asks to take a card out". Before: 5 tests in 3 files.
- **R2** A card taken up goes back into his hand, by a second click, a double click or let go over the hand; one that aims at nobody is played anywhere in the room, one that takes a thing only on a thing. (BRIEF 5.99)
  Shown by `hand` "each second click puts it back", "aims at no thing: held, what it is for is ringed" and "is put down by a click on him". Before: 4 tests in 1 file.
- **R3** A card that takes a thing stays up in the hand, and one arrow runs from it to the pointer and says what it does there. (LN503, BRIEF 5.137, 5.144)
  Shown by `hand` "stays up in the hand with an arrow where it goes to a thing" and "says over the arrow's point". Before: 2 tests in 1 file.
- **R4** What is picked up shows every place that takes it, each looking different where it matters: whom it gets in, who comes back, whom it swaps, where newcomers will stand. (BRIEF 5.148; as asked, 2026-12-24 (three bugs the same day))
  Shown by `hand` "rings each thing it can go to", "rings for Switcheroo", "marks for Stampede", "shows for FREE PIZZA!" and "rings for Force It Shut", `signs` "the way back of Got Your Nose!" and "the door Foot in the Door keeps open". Before: 26 tests in 3 files.
- **R5** A thing is met by any part of it that is drawn, by its sign and by its plate. (BRIEF 5.148; as asked, 2026-12-23, 12-24)
  Shown by `figures` "a boss has all that is drawn of it in its ring", `hand` "on the sign over a thing's head or the plate at its feet". Before: 3 tests in 2 files.
- **R6** Everything the rules let him do has its control on the page, on a desk and on a phone, and by the keys: E ends the turn, H holds the door. (as asked of every game; bugs of 2026-12-14, 12-15 (two), 12-20, 12-24)
  Shown by `every-page` "has a control for everything the rules let him do, and none for what they do not", `layout` "no end of the turn that he cannot take now", `hand` "end one turn by the key E too", `stops` "is offered with its bonus on a desk and on every phone". Before: 21 tests in 11 files.
- **R7** Every control says in words what it does. (BRIEF 5.4, LN230, LN496; 2026-12-23)
  Shown by `every-page` "says of every control what it does, once". Before: 4 tests in 3 files.
- **R8** On the page stand icons and their numbers, with the words behind the pointer: no sentence beside a sign, and what counts nothing yet is not there. (BRIEF 5.129; as asked, 2026-12-23 (five))
  Shown by `every-page` "are never a sentence beside it" and "are 45 words at the most", `stops` "stands in the lockers with no line over it", `end-is-the-press` "how many cards he can still play, and nothing once there are none". Before: 18 tests in 10 files.
- **R9** The deck, the map, the wiki and the menu stand in one corner in one order on every page of a run, and each opens over it and goes with the same press. (BRIEF 5.138; bug of 2026-12-22)
  Shown by `every-page` "has the deck, the map, the wiki and the menu in one corner in one order", `plan` "has the map's button pressed on the map itself", and the shell's `packages/shell/test/corner.test.tsx`. Before: 3 tests in 3 files.
- **R10** The map shows the whole act ahead, each stop as what it is. (BRIEF 5.27, LN22, LN125)
  Shown by `plan` "draws every stop and path ahead on every act". Before: 3 tests in 2 files.
- **R11** What the harder way pays is said before it is taken. (BRIEF 5.24, LN540; bugs of 2026-12-22 (two))
  Shown by `plan` "and what each harder way pays". Before: 3 tests in 2 files.
- **R12** He goes into every room by his own press on the plan, also where one way leads on. (LN676)
  Shown by `plan` "enters every room after the act's first by his own press". Before: 3 tests in 2 files.
- **R13** From the room before it one sees what an Unknown is, and further off a question mark. (as asked, 2026-12-24)
  Shown by `plan` "wears a shut eye where everything sleeps" and "is the room he walks into". Before: 4 tests in 1 file.
- **R14** A room one hand long says on the button that ends the turn what it costs, what he takes home and who still hits. (BRIEF 5.154)
  Shown by `end-is-the-press` "END TURN walks on only while nobody is awake or in the cage". Before: 4 tests in 1 file.
- **R15** SCP-173's blow is foretold: how many cards it still lets pass, and before each card is let go what that card brings down on him. (BRIEF 5.162)
  Shown by `signs` "SCP-173: how many cards it still lets pass". Before: 3 tests in 1 file.
- **R16** The limbs of SCP-3125 all strike in the same turn, each with its number over it, and END TURN says the sum. (BRIEF 5.158; bug of 2026-12-24)
  Shown by `signs` "says over each limb of SCP-3125 the hit it brings", `replay` "every loose limb of SCP-3125 leaps at him in the same moment", `figures` "each of SCP-3125's limbs is on him from its place in either rank". Before: 5 tests in 4 files.
- **R17** SCP-3125's fights are two, and the second begins in the room itself: its field, then he, by one press or by themselves; Ruth comes in as his first turn ends and asks before she sits down. The room gives way now and then, never three flashes in a second, never a number covered, and never with motion off. (BRIEF 5.168, 5.157; as asked, 2026-12-24, 12-25)
  Shown by `replay` "opens SCP-3125's second fight on its field" and "has Ruth come in and stop before she speaks", `last-room` "begin with Ruth in", `pictures` "is over within half a second". Before: 7 tests in 4 files.
- **R18** O5's name is a black box and "O5" on every page, in the log, in the wiki, in its search and to a screen reader. (BRIEF 5.166)
  Shown by `every-page` "is a black box and O5 on every page" and "is the same over her page of the wiki". Before: 5 tests in 1 file.
- **R19** An SCP he does not take is caged before his eyes, and the page goes on, whatever is pressed. (BRIEF 5.164)
  Shown by `stops` "shuts bars round the SCP he leaves". Before: 2 tests in 2 files.
- **R20** On Regular UNDO goes back to where the fight or the stop began; on both, what he chose at a stop goes back till he sets out, on Hard but for a choice that showed him something new. (BRIEF 5.145, 5.168, 5.196; bug of 2026-12-24)
  Shown by `saves` "gives back every choice but one", "goes back on Regular to where the fight began", "is in the save and in the run's record too", "takes back no play that found a hiding thing" and "is a key of his corner between fights". Before: 9 tests in 5 files.
- **R21** The title has REGULAR, HARD and TUTORIAL, one press each; a run that waits stands first, and is not given up before he is asked. (BRIEF 5.147; as asked, 2026-12-24; bugs of 12-11, 12-22)
  Shown by `title` "begin a run by one press", "ask in the pressed one's own place", "take up a saved run from the first", "light the tutorial for who never played" and "say at which stop of how many a run stands". Before: 9 tests in 4 files.
- **R22** Under HARD lie the sponsors' contracts for whoever is offered some, each with what it gives and takes, and none beside them. (as asked, 2026-12-24)
  Shown by `title` "lie there each as a way to begin with what it gives and what it takes" and "lead to those first, and to none for anybody else". Before: 4 tests in 1 file.
- **R23** KEEP THIS RUN stands on every ending: one press keeps it, and the same place opens it. (BRIEF 5.147)
  Shown by `saves` "one press keeps it, and the same place opens it", "a run kept is opened from the title too" and "with no room in the browser". Before: 6 tests in 1 file.
- **R24** The title says his wins in a row and marks his last runs, and an ending what it did to them. (as asked, 2026-12-22)
  Shown by `title` "a won run says under it" and "the title says his wins in a row". Before: 2 tests in 1 file.
- **R25** A lost run rewinds to its first cage in two seconds, and SHOOT IT AGAIN goes on from the blow that felled him on, with every word and way of the page before it. (as asked, 2026-12-23)
  Shown by `saves` "rewinds in two seconds for a whole run", "halts in the very room that run opened in", "says every word it said and has every way on it had" and "from the blow that felled him on". Before: 14 tests in 1 file.
- **R26** "Why did I lose?" names the turn and the card. (BRIEF 5.141)
  Shown by `saves` "names the turn the bars stayed in the hand" and "can still be asked about after an update". Before: 5 tests in 1 file.
- **R27** Every card made better has its + wherever its name is written, and no other has. (BRIEF 5.143)
  Shown by `every-page` "stands behind its name on every page and in every drawer", `hand` "its Loud mark is new on a better card only where the number is another". Before: 1 test in 1 file.
- **R28** In every list of cards each is read without pointing, equal ones once; the one pointed at stands large beside it, with what it would become. (BRIEF 5.120)
  Shown by `stops` "lists each card once with its words and its count", "holds a clicked card large" and "shows equal cards once with their count". Before: 13 tests in 6 files.
- **R29** The cards of his hand lie evenly and keep their places: new ones come in at the right, one taken back goes where it was, and each says its name and its noise. (BRIEF 5.120, LN400; bug of 2026-12-22)
  Shown by `hand` "lies evenly inside its room", "has a card drawn at its end" and "shows of a card another lies over its name and its noise". Before: 5 tests in 1 file.
- **R30** Any card shows what it would be made better, by a right click or a hold, and that plays nothing. (BRIEF 5.99; as asked, 2026-12-24)
  Shown by `replay` "opens over it by a right click and by a finger's hold", "takes the right click of its card for itself" and "stands on the card's sheet on a phone", `stops` "the one taken up large as it is and as it will be". Before: 10 tests in 3 files.
- **R31** Settings, TEXT: the words of a hand and of the title are as much larger as he asks for, as far as all of them still stand there. (as asked, 2026-12-24, 12-25; bugs of 12-24 (four))
  Shown by `hand` "at the largest step of TEXT the wordiest card", `title` "have the words as large as the player wants on a phone", `layout` "with the words largest" and "draws nothing one reads smaller than 16 px". Before: 6 tests in 4 files.
- **R32** The Shop's trays are bought whole at one price, one of them at half; whatever is offered lies in lockers, each with its words and its TAKE. (BRIEF 5.103, 5.108, LN125, LN126, LN538, LN541)
  Shown by `stops` "lays two things on each of five trays", "stands in the lockers with no line over it" and "stands in a boss's lockers under that boss's own name". Before: 6 tests in 1 file.
- **R33** A card every deck needs never goes, and the page says why behind each. (LN169, LN185, LN255; bug of 2026-12-22)
  Shown by `stops` "greys the cards that stay in his deck" and "with why a card stays". Before: 1 test in 1 file.
- **R34** A card that counts others says how many his deck has for it where it is offered, and a 0 warns. (as asked, 2026-12-24)
  Shown by `stops` "is said in the words asked for" and "stands on a reward's cards and the Shop's". Before: 6 tests in 1 file.
- **R35** A dare that can no longer be won says so and why, on the card, by his plate and on a phone, and only where it is certain; with a card held it says how that card ends it. (as asked, 2026-12-24; bugs of the same day (two), 12-25)
  Shown by `signs` "stands on a bet on more than all that is left" and "stands on a dare on an empty hand", `held-is-the-play` "his dare's sign says how the card ends it". Before: 6 tests in 1 file.
- **R36** Loud and Quiet each do one job, said in one sentence. (LN731, LN739)
  Shown by `hand` "Loud and Quiet say the one job they do, and no other". Before: 2 tests in 1 file.
- **R37** Words given exactly stand as given: END TURN, HOLD DOOR, the title's line. (LN17, LN24)
  Shown by `signs` "are END TURN and HOLD DOOR, word for word", `title` "stand under the game's title and its line in his chalk". Before: 2 tests in 2 files.
- **R38** A fight stands in the room its story names, SCP-3125 in its own. (LN165; bug of 2026-12-12)
  Shown by `pictures` "every fight stands in the room the story names", `signs` "stands SCP-3125 in one drawn room in both its fights". Before: 2 tests in 2 files.
- **R39** The fallen lie mostly in a run's first rooms, the same ones every time, and no rule reads them. (LN203, LN206, LN207, LN208)
  Shown by `replay` "are the same people in the same run", "lie mostly in the run's first rooms" and "are read by no rule". Before: 6 tests in 1 file.
- **R40** Every foe is a figure of its own, told apart from every other of its room by its outline, and every card has an act of its own that covers nobody. (LN710, LN163, BRIEF 5.99; as asked, 2026-12-24; bugs of 12-11, 12-22, 12-23)
  Shown by `figures` "are one for everybody, and nobody's twice", "of two that meet in a room are never one shape", "of him have an act for every card", "he covers nobody as he plays a card" and "are the figures as they stand today". Before: 15 tests in 5 files.
- **R41** What an act means decides how loud it is: a burst cage and a boss's last door on top, then blows, then what is won, then the hand. The game is as loud as every other. (as asked, 2026-12-23, 12-24)
  Shown by `sound` "is as loud as every game's", "keeps its ladder", "has the Doorman's last door the loudest of all", "has every boss's own fall under the door that shuts it in", "brings SCP-1471 nearer with every step", "hears SCP-3199's egg laid and opened" and "has SCP-939 heard over his hand". Before: 8 tests in 1 file.
- **R42** Before each boss it is quiet, for each another while, and The Doorman's last door is the stillest of all. (as asked, 2026-12-23, 12-24; bug of 12-24)
  Shown by `replay` "is before every boss but the Grey Man", `last-room` "leaves the room dark and him in the cage it shut on". Before: 7 tests in 2 files.
- **R43** SCP-1471 is only there while he films: his camera goes off and on again as it is shut in, and holds up no press. (as asked, 2026-12-24)
  Shown by `replay` "puts REC, the corners and it out together" and "holds up no press, and never leaves the cage empty behind one". Before: 4 tests in 1 file.
- **R44** Once the run is won nothing costs him anything any more. (as asked, 2026-12-24)
  Shown by `last-room` "cost him nothing for a dare still open". Before: 2 tests in 2 files.
- **R45** In the Rest room he sees what it healed, and the plan comes by itself or at a press. (as asked, 2026-12-23)
  Shown by `replay` "keeps its own controls and is drawn whole, board: rest", `stops` "stands over the page the run went on to". Before: 2 tests in 1 file.
- **R46** A phone held upright is asked to turn, and nothing else is asked. (2026-12-20)
  Shown by `layout` "asks for nothing on its side, and upright only to be turned". Before: 2 tests in 1 file.
- **R47** On a slow line a fight comes with the room it is drawn in, and what he sees next is fetched first. (BRIEF 5.144; as asked, 2026-12-24, 12-25)
  Shown by `comes-late` "a fight comes with the room it is drawn in", `plan` "fetches first the pictures he meets next". Before: 7 tests in 3 files.
- **R48** The credits are reached from the title, and say what the game makes of a source that asks to be shared alike. (BRIEF 5.26, LN356; bug of 2026-12-15)
  Shown by `title` "the credits are reached from there", `signs` "says in the credits on a share-alike source's own line". Before: 2 tests in 2 files.
- **R49** The map says nothing at the front gate of who waits there, however many Hard rooms he walked past. (BRIEF 5.161)
  Shown by `plan` "says nothing at the front gate of who waits there". Newer than that commit.
- **R50** A room pointed at, by a mouse or a finger, lights the ways there and all it still leads to, and nothing else. A press on one ahead marks it with a pin, draws no box round it and goes nowhere. (BRIEF 5.178, 2026-12-25)
  Shown by `plan` "lights at a room he points at". Newer than that commit.
- **R51** What a turn or a way is weighed by on the page is told in the text game too, in the same words: a thing's moves in order, who keeps it out of the cage, what the turn's end leaves, what the cage pays, what a way walks past, what the next card costs. (BRIEF 5.174, 2026-12-25)
  Shown by `every-page` "that a turn or a way is weighed by". Newer than that commit.

- **R52** The hand lies as he lays it, and what the turn's end does by its order it does by that one: with Butler's Hand Bell the card dragged to the first place, Mr. Deeds' tray, is the one in his hand next turn. (BRIEF 5.182, 2026-12-25)
  Shown by `hand` "keeps the card he drags onto Mr. Deeds' tray". Newer than that commit.

## Promises

- **P1** The same presses give the same run, and each step told ends on the page after it. (2026-12-15)
  Shown by `saves` "the same presses give the same run". Before: 1 test in 1 file.
- **P2** A saved run opens in every later build where it stood, in the middle of a fight too, and one that cannot be played on is refused. His kept videos, their maps and the book open after a reload. (2026-12-17 (LN40), 12-22 (two), 12-24, 12-25 (BRIEF 5.168))
  Shown by `saves` "is opened where it stands, with its undo and its deal", "goes on in the middle of a fight that lacks what the cage", "goes on in the fight it belongs to", "is refused where it can't be played on", "are kept on the device as they are played" and "are none where what the device holds is no history", `every-page` "a past video opens on a phone with its acts by tabs". Before: 31 tests in 12 files.
- **P3** Every card, page and drawer of the game draws, on a desk and on a phone. (2026-12-14, 12-19 (a blank page), 12-22 (a blank page), 12-23 (a drawer that fell))
  Shown by `every-page` "draws, with every card of the game in his hand", "draws a fight whose things have not come yet" and "each of his cards in it with its words". Before: 5 tests in 4 files.
- **P4** The page gives nothing away: a hidden move, the next card, the order of the draw pile. (2026-12-17, 12-22)
  Shown by `hand` "shows of a hidden move thrown back the least it does", `signs` "shows the same under a contract whatever card comes up next", `end-is-the-press` "says that a hidden move may add to it", `title` "his deck's drawer is the same wherever a copy lies in a fight". Before: 4 tests in 4 files.
- **P5** With calm pictures nothing moves by itself, and with motion off what is told is told at once; nothing blinks faster than twice a second. (2026-12-23 (as asked; one), 12-24 (as asked))
  Shown by `pictures` "lives on a running page, and is as it was painted with motion off", "blinks no faster than twice a second" and "comes on for 120 ms or not at all", `replay` "holds the fight's last cell before the cut, at motion off too". Before: 23 tests in 14 files.
- **P6** On a phone all that is pressed is a finger's size, and the page names what a finger does and no mouse. (2026-12-19)
  Shown by `every-page` "names on a phone what a finger does and no mouse, and has every key a finger's size", `pictures` "a finger high on a phone". Before: 10 tests in 3 files.
- **P7** Every card, thing and trophy has its picture, its sign and its name, and no two are drawn alike. (2026-12-15, 12-22)
  Shown by `pictures` "has one picture planned for every card of the pack" and "builds every trophy the game has", `figures` "are one for everybody, and nobody's twice". Before: 8 tests in 5 files.

## Under no line

- What a picture, a film or the ear shows: a pose, a colour, a height, a place in pixels, a time in milliseconds. 312 tests in 67 files.
- What repeats the game's words, lists and tables. 35 tests in 18 files.
- What looks inside: which helper ran, what a field holds, how a layout reckons. 71 tests in 37 files.
- What tests the scripted frames, the screen list, the sweep, the makers' pages and the tools that make a figure's file. 82 tests in 24 files.

59 of the 378 tests marked `Regression` are among them. Each was a real fault of its day, and a picture, a film or
one of the tools above shows it. By file and line of that commit, for whoever reads the deleted tests:
bars 29; beast-body 172 185 210 220 233 329 340; beats 406; big-five 99; cover-still 52 62; dress 398; engine 667; facts 271 279 449; fight 259 708 728 893; foe-acts 61 265 418 558 577 589 654 691 743; framing 74 89 99 108; gate 49; grey-man 255; hides 185; history 210; look 172 304 532; pays 340; plate-signs 201; ran 147; room-behind 117 137 153; rooms 142; run-pages 486 1374 1409 1428; shots 41 58 72; study 218; wiki 530; words 129 164.

Not here: the seams of the end, which `node loops/beast-seams.ts` presses in a browser. Where the rules' list and
this one name one thing (what the page foretells, a saved run, what a cell pays), the rule is shown there, and here only
that the page draws it.
