# What the page tests of the Beast have to keep

The list of the cleaning pass (`docs/yard/TESTS.md`), 25 December 2026, read off 93da6247f6a. 89 lines: 34 kinds of
real bug, 48 rulings, 7 promises. Several bugs of one kind are one line. Dates are the days the bugs were found or the
rulings given, all in 2026. A file is named without `.test.tsx`, a test by words of its name. "Before" is how many tests
showed the line, written in the 181 files of that commit, 1,687 of them written (some make several).

## Real bugs

- **B1** What stands under END TURN and HOLD DOOR is one number of health, and it is what the press then takes: the hits, the bars that break, his Block, a lost dare, a thing's own rule. It says where it ends the run, and with a card in the air what it says once the card lies there. (2026-12-15 (three), 12-21 (LN704, LN717, LN719), 12-22 (four), 12-23, 12-24 (seven))
  Shown by `end-cost` "is one number under its control, and what the press takes", "costs in the air what it costs once it lies there", `end-as-it-is` "says what the turn costs as it is", `signs` "with none, one or all of them in the cage", `engine` "says an end that takes the last of his health ends the run", `own-door` "what the press then does to him", `chains` "says what the press then does". Before: 40 tests in 11 files.
- **B2** What a card in the air shows on each thing is what the play then does: its Fright, its push, who runs in, who follows or gets out, the bars, the price of the cage, Hype. For every card of the game, made better or not. (2026-12-17, 12-20 (LN675), 12-21 (LN743), 12-22 (three), 12-24 (six))
  Shown by `preview-counts` "shows every count the card changes, for every card of the pool", `signs` "says what it says after the play", `pays` "rings before the play what it lights after it", `aim-phone` "for every aimed card". Before: 62 tests in 18 files.
- **B3** The sign over a thing is what it does next, with that number and on that turn: no hit comes without one, and none stands there that does not come. (2026-12-15, 12-22, 12-24 (four), 12-25)
  Shown by `signs` "is a dashed fist on turn after turn of every room" and "counts SCP-939's bites", `small-fry` "over a tiny squad" and "over a gull that has just come". Before: 10 tests in 6 files.
- **B4** What a thing's own rule takes, gives or costs him stands on the page before he lets go of the card, on a desk and on a phone, and it is what then comes. (2026-12-21 (LN746), 12-22 (five), 12-23, 12-24 (nine))
  Shown by `signs` "stands on the Grey Man's sign before each card", `grey-man` "shows before each card whether it costs one of the hand", `furnace` "holds up the card that burns", `small-fry` "what it takes next and what it gives back". Before: 70 tests in 16 files.
- **B5** A thing's plate says how much Fright it still takes, exactly to its break, and once it is past that it names no more. (2026-12-22 (two))
  Shown by `signs` "names no Fright left to an exact break" and "its hovers say that Fright past its nerve is lost", `cage` "marks only the exact break". Before: 5 tests in 3 files.
- **B6** What shutting them in pays is said before the choice, and is what the won page gives and the purse gains: the cells, the room's bonus, a dare, a Hard fight, a boss. (2026-12-17, 12-20, 12-22 (seven), 12-23, 12-25 (two))
  Shown by `pays` "is what the won fight then pays" and "prices what pushes harder with each card", `phone-tier` "draws what the Hard fight paid", `two-players` "the sum on the won page". Before: 23 tests in 6 files.
- **B7** One card has one number wherever it stands: on its horn, in its words and in what lands. A number that reads another says so, and pointed at a thing it is what lands on that thing. (2026-12-17 (two), 12-22, 12-23, 12-24 (as asked; two), 12-25)
  Shown by `show-cards` "the horn, the words and the noise are one number", `pointed` "while a thing is pointed at" and "are the same wherever he points". Before: 31 tests in 12 files.
- **B8** A second quick press does no more than the first did, and what comes up under his hand is not pressed: END TURN, the DONE of a choice, a card made better, a bonus. Nothing he presses slides away from under him. (2026-12-12 (two), 12-17, 12-19 (two), 12-20, 12-22 (three), 12-23)
  Shown by `end-gate` "ends one turn when the second press was made" and "drops a tap whose press began", `fight` "stands under END TURN and HOLD DOOR, on neither", `study` "keeps every stack's place", `bonus` "keeps its place once it is taken", `phone-sheet` "is shut on the reward's next pick". Before: 19 tests in 9 files.
- **B9** The card he presses is the one he takes up, from any part of it; it goes where it is let go, back with a press anywhere else, and nothing is read, lifted or played that his hand did not mean. With a mouse and with a finger. (2026-12-15, 12-19 (LN503; two), 12-22 (four), 12-23 (five), 12-24 (four))
  Shown by `aim` "is the one whose place the mouse is on", "is put down by a click on him", "the whole room, whatever stands in it" and "a drag begun on the Loud mark", `finger-lifts` "takes the card it read up out of the row", `phone-parts` "plays nothing when a finger that strayed", `hand-closes` "reads no card once one has gone from it", `still-mouse` "keeps the card up". Before: 40 tests in 10 files.
- **B10** Whatever the game waits for can be answered on the page, in the text game and by the test players. No card, trophy or list stops a run. (2026-12-20 (a look at the draw pile stopped the game), 12-23 (two), 12-24)
  Shown by `choices` "the page draws a control for every answer" and "): the text game and the sim's players answer it", `sort` "every answer the engine lists is made on the panel", `study` "has a control for whatever may be done". Before: 10 tests in 5 files.
- **B11** The piles count and list the cards that lie in them, those he kept on top too, and those kept come in the order the page says. (2026-12-15, 12-17, 12-20 (three))
  Shown by `choices` "the draw pile's count counts the cards left on top", `sort` "says the cards kept wait for the next hand", `fight` "open a drawer of their cards from their counts". Before: 6 tests in 5 files.
- **B12** While a step is told, the page shows that moment: nobody is there before he comes, no number before the blow, no cage open again round one shut in, nothing gone comes back, and the page he leaves stays whole till it goes. (2026-12-14, 12-15 (four), 12-17 (three), 12-19, 12-22 (three), 12-23 (fourteen), 12-24 (sixteen), 12-25 (four))
  Shown by `leaves` "keeps its own controls and is drawn whole", `fight` "on the door that wins the fight" and "draws the cage empty once the replay has told its burst", `opened-cell` "leaves the cage empty", `last-moments` "has every limb shut in stay so", `sits-there` "sits from the first picture", `blow-lands` "has its price under END TURN until the first blow". Before: 77 tests in 34 files.
- **B13** What a step tells ends where the fight is, in every turn: bars, health, who is in the cage. (2026-12-22, 12-23)
  Shown by `cage-counts` "have every bar told", `beats` "pops every Fright once". Before: 3 tests in 2 files.
- **B14** What happens once is heard once, when it is seen, and from the one who does it. Whoever comes in, strikes or goes down has a sound of his own. (2026-12-17, 12-22 (two), 12-23 (six; as asked), 12-24 (as asked; eight))
  Shown by `beats` "pops the Loud number's Fright on every thing in one cue", "has every boss heard as it comes in" and "gives a press that shuts on two", `foe-acts` "have SCP-7598 go off once", `bars` "lets each of a few be heard". Before: 29 tests in 11 files.
- **B15** No figure is torn, turned to nothing or left hanging by what it does: every part of it has a place at every moment, and its feet are on the floor. (2026-12-22, 12-24 (seven), 12-25)
  Shown by `soldiers` "every bone has a place at every moment", `beast-body` "is carried by every motion he has", `foe-bodies` "have no part that grows", `cast` "says no name twice in the shader", `big-five` "run into the cage whole". Before: 24 tests in 8 files.
- **B16** In every fight everybody stands whole in the picture, his face in sight, in the cage behind its bars and outside it clear of it. Whoever lies on the floor lies across nobody. (2026-12-14, 12-15 (three), 12-17, 12-21, 12-22, 12-23 (four), 12-25 (as asked))
  Shown by `whole-row` "stands whole inside the picture in every fight", `full-cage` "have the small ones in front", `fight` "stands every room's things between the bars", `lying` "lies across nobody who stands". Before: 23 tests in 8 files.
- **B17** Nothing that is read or pressed lies over another or outside the page, at any size of a desk's window or a phone, with the player's words as large as they go. (2026-12-12 to 12-24 (40 marks))
  Shown by `fight` "stands everything inside the window, nothing over another", `phone-layout` "stands every part inside the box, none over another", `corners` "keep the words at the left clear", `end-cost` "ends above the page's foot". Before: 84 tests in 32 files.
- **B18** One and the same person is he, she or it in every line, and one of several has his own name. (2026-12-22, 12-23, 12-24)
  Shown by `who` "is one through every line about", `sign-words` "speak of a man and a woman as one does", `small-fry` "a cat in a suit". Before: 5 tests in 4 files.
- **B19** Every number and sign of a fight's page says what it is where a pointer rests or a finger is held, what stands in the cage too; and it says what is so now, in two sentences. (2026-12-14, 12-15, 12-17 (four), 12-22 (six), 12-23 (four), 12-24 (two))
  Shown by `sign-words` "stand behind every number on the page of a fight" and "are a caged thing's own on a desk", `phone-parts` "reads the one sign under a finger", `plate-signs` "is ten lines at most", `cage` "says each part of the push by what gives it". Before: 42 tests in 14 files.
- **B20** What cannot be done says why: a card with nobody to take it, a tray too dear, a card that stays, a dare that can no longer be won. (2026-12-11, 12-12, 12-20, 12-22 (two), 12-23, 12-24 (as asked; three))
  Shown by `fight` "says the pack's own reason on a card with no thing to take", `points-at` "says what the thing asks", `run-pages` "fades a tray he cannot afford", `wiki` "opens on a never-played card's whole line". Before: 9 tests in 7 files.
- **B21** The plan says who waits in every Hard room from the act's start, who waits at the act's end, what each room holds and pays, and where whoever he walks past goes. (2026-12-12 (three), 12-15, 12-17 (seven), 12-22 (three), 12-23, 12-24 (as asked; two))
  Shown by `ahead` "hangs the number of who waits on every Hard room's door", "the boss its run was dealt" and "waits at the front gate", `how-he-comes` "shows which of the three he is", `run-pages` "how many Hard rooms it walks past" and "matches a stop walked past". Before: 24 tests in 5 files.
- **B22** The way he chalks on the plan is one he can walk, and stays until he leaves it. (2026-12-12 (two))
  Shown by `run-pages` "is a walkable chain" and "is kept by the plan's rooms and corridors". Before: 2 tests in 1 file.
- **B23** A page between fights says what it does and how often: how many cards Ruth makes better, what SKIP gives up, what is sold, that a room is still open. No page ends by itself. (2026-12-11, 12-12 (two), 12-15, 12-17 (five), 12-20, 12-22)
  Shown by `run-pages` "says how many she makes on the choice and the page" and "leaves a card bought as an empty space", `removal-ends` "stays open until LEAVE once he has bought". Before: 16 tests in 4 files.
- **B24** What healed him between fights is said once, by its own name and with its number, and holds no press meant for the page under it. (2026-12-15 (two), 12-17, 12-20 (LN674), 12-22, 12-23 (two), 12-24)
  Shown by `rest-seen` "names the bonus that healed him" and "is the heal between acts", `run-pages` "stands what a Rest healed over every page". Before: 10 tests in 4 files.
- **B25** An act's end plays its pictures after the last door and before the next act, with the boss he shut in, at once on a slow line too; SKIP leaves all of it, and it holds nobody back. (2026-12-17 (three), 12-22 (two), 12-23 (as asked), 12-24, 12-25 (two))
  Shown by `seam` "plays an act's end once for each boss it shuts in", "stands over the page before its picture is here", "has a SKIP until its last picture" and "goes as he chooses a way". Before: 19 tests in 3 files.
- **B26** In the last room every line of the script stands whole and in its order, long enough to be read, once; and a second run in the same browser shows the same. (2026-12-23 (five; as asked))
  Shown by `script` "each stand whole on the page, letter for letter", `script-twice` "has the machine's line of each fight turn stand whole", "tells a turn's lines once" and "shows the same again". Before: 17 tests in 3 files.
- **B27** The run's end says what beat him or what he won, with whom he shut in and who he left out, and every way on can be pressed. (2026-12-12 (two), 12-15, 12-17 (two), 12-22, 12-23)
  Shown by `ran` "shows what beat him" and "calls a lost dare what beat him", `rooms` "ends a won run on the end card", `run-pages` "says a lost run's report". Before: 10 tests in 5 files.
- **B28** A card, a trophy and a thing never stand black or bare: each shows its ground and its sign until its picture is there, a picture once shown stays, and no word is written in the device's own letters. (2026-12-22 (two), 12-23 (two), 12-24 (as asked; eight))
  Shown by `picture-late` "stands on its ground with its sign on it" and "wears nothing of its sign any more", `card-shows` "shows its picture when it comes", `cards-next` "has several on their way back at once", `outlines` "stand in a figure's place", `letters` "have every sign the game writes". Before: 22 tests in 8 files.
- **B29** Everything painted once is there again after another app was in front. (2026-12-23)
  Shown by `repaint` "has the whole of a place's wall on it again", "has a thing's lettering" and "has a page's painted thing". Before: 4 tests in 1 file.
- **B30** A slow machine is not kept waiting for what is only fine to look at: the fur goes, and pictures are made beside the page and put away once the last is drawn. (2026-12-23 (three), 12-24 (three))
  Shown by `fur` "is none at once where three frames running", `compose-away` "has the worker do it", `studio` "closes after the last of the game's pictures", `repaint` "is painted in so few strokes". Before: 15 tests in 6 files.
- **B31** Every thing, card, trophy, sign and room leads to its own page of the wiki, on a desk and on a phone, and the wiki's box answers a player's own words with the right page. (2026-12-19 (LN496), 12-20 (two), 12-21 (two), 12-22 (four; LN528), 12-23 (two), 12-24 (as asked))
  Shown by `wiki` "is the page wiki/ask.json holds for each thing", "gives each question of the wiki's own its own answer", "opens with the page that answers each" and "opens from a room's sign", `phone-reads` "gives the way to the card's own page". Before: 35 tests in 5 files.
- **B32** The tutorial goes as its sentences say, points only at what does what it says, says "Again." at a step begun over, and covers nothing he must read. (2026-12-20, 12-22, 12-23, 12-25)
  Shown by `lesson` "goes through its first turn as its sentences say" and "before the sentence of a step begun over", `wiki` "marks the cards that take a thing", `lesson-opens` "opens the lesson as a fight". Before: 12 tests in 5 files.
- **B33** Music: one bed at a time, the act's own, none fetched before it is wanted, quiet as a fight's end pays and after a boss, and back after. (2026-12-20 (LN673), 12-23 (two), 12-24 (as asked; two))
  Shown by `audio` "keeps an act's bed under its closing", "ends a boss's music with the door that wins" and "asks for no bed before the first press", `end-screen` "is quiet while its pay is counted". Before: 6 tests in 2 files.
- **B34** Each run brings the way The Doorman fights, and the boss, that this player has not met yet, also after the page was opened again. (2026-12-24 (as asked; one))
  Shown by `how-he-comes` "is a way not met yet", `act-bosses` "on each in turn for one player". Before: 4 tests in 2 files.

## Rulings

- **R1** A click never spends: no press takes prize money, health, a card or a trophy but one on a button that names the price. A card goes from his deck, and his deck comes up in the Shop, only when he asks for it. (2026-12-24; BRIEF 5.99, LN539; bugs of 12-11, 12-15, 12-23)
  Shown by `never-pays` "never pays for a thing by a press on it", `run-pages` "no single click does" and "stands every tray, every card on Ruth's page". Before: 5 tests in 3 files.
- **R2** A card taken up goes back into his hand, by a second click, a double click or let go over the hand; one that aims at nobody is played anywhere in the room, one that takes a thing only on a thing. (BRIEF 5.99)
  Shown by `aim` "a double click ends with it in the hand", "aims at no thing: held, what it is for is ringed" and "is played by no click in the room away from it". Before: 4 tests in 1 file.
- **R3** A card that takes a thing stays up in the hand, and one arrow runs from it to the pointer and says what it does there. (LN503, BRIEF 5.137, 5.144)
  Shown by `aim` "stays up in the hand while it is aimed" and "says over the arrow's point". Before: 2 tests in 1 file.
- **R4** What is picked up shows every place that takes it, each looking different where it matters: whom it gets in, who comes back, whom it swaps, where newcomers will stand. (BRIEF 5.148; as asked, 2026-12-24 (three bugs the same day))
  Shown by `aim` "rings each thing it can go to", "Switcheroo rings who could run in", "Stampede marks whom its noise sends in", "FREE PIZZA! shows whoever would come" and "Force It Shut rings who its door shuts in". Before: 26 tests in 3 files.
- **R5** A thing is met by any part of it that is drawn, by its sign and by its plate. (BRIEF 5.148; as asked, 2026-12-23, 12-24)
  Shown by `whole-row` "has all that is drawn of it" and "is met by a press on the farthest corner", `aim` "on the sign over a thing's head". Before: 3 tests in 2 files.
- **R6** Everything the rules let him do has its control on the page, on a desk and on a phone, and by the keys: E ends the turn, H holds the door. (as asked of every game; bugs of 2026-12-14, 12-15 (two), 12-20, 12-24)
  Shown by `fight` "has a gesture for every legal action", "draws no end of the turn the player cannot take" and "E presses and H holds", `bonus` "is an offer of its own on a phone too", `run-pages` "gives every legal action of the shop a control". Before: 21 tests in 11 files.
- **R7** Every control says in words what it does. (BRIEF 5.4, LN230, LN496; 2026-12-23)
  Shown by `tips` "anchors a tooltip with words" and "says a card of his hand once". Before: 4 tests in 3 files.
- **R8** On the page stand icons and their numbers, with the words behind the pointer: no sentence beside a sign, and what counts nothing yet is not there. (BRIEF 5.129; as asked, 2026-12-23 (five))
  Shown by `sign-words` "are never a sentence beside it" and "are 45 words at the most", `run-pages` "says nothing over the three things", `bag` "is in no sentence". Before: 18 tests in 10 files.
- **R9** The deck, the map, the wiki and the menu stand in one corner in one order on every page of a run, and each opens over it and goes with the same press. (BRIEF 5.138; bug of 2026-12-22)
  Shown by `corners` "stand on every page of a run in one order", `ahead` "has the map's button pressed on the map itself". Before: 3 tests in 3 files.
- **R10** The map shows the whole act ahead, each stop as what it is. (BRIEF 5.27, LN22, LN125)
  Shown by `ahead` "draws every stop and path ahead on every act", `run-pages` "draws every kind of stop by a glyph". Before: 3 tests in 2 files.
- **R11** What the harder way pays is said before it is taken. (BRIEF 5.24, LN540; bugs of 2026-12-22 (two))
  Shown by `ahead` "and each harder way's pay", `run-pages` "says what each stop ahead holds and pays". Before: 3 tests in 2 files.
- **R12** He goes into every room by his own press on the plan, also where one way leads on. (LN676)
  Shown by `one-way` "enters every room after the act's first by his own press". Before: 3 tests in 2 files.
- **R13** From the room before it one sees what an Unknown is, and further off a question mark. (as asked, 2026-12-24)
  Shown by `next-door` "wears a shut eye where everything sleeps" and "is the room he walks into". Before: 4 tests in 1 file.
- **R14** A room one hand long says on the button that ends the turn what it costs, what he takes home and who still hits. (BRIEF 5.154)
  Shown by `walk-on` "walks on only while nobody is awake" and "takes home what stands under it". Before: 4 tests in 1 file.
- **R15** SCP-173's blow is foretold: how many cards it still lets pass, and before each card is let go what that card brings down on him. (BRIEF 5.162)
  Shown by `its-eye` "shows how many cards it still lets pass" and "says before each card is let go". Before: 3 tests in 1 file.
- **R16** The limbs of SCP-3125 all strike in the same turn, each with its number over it, and END TURN says the sum. (BRIEF 5.158; bug of 2026-12-24)
  Shown by `signs` "says over each limb the hit it brings", `foe-acts` "have every loose limb leap at him in the same moment", `whole-row` "is on him from every place in both ranks". Before: 5 tests in 4 files.
- **R17** SCP-3125's fights are two, and the second begins in the room itself: its field, then he, by one press or by themselves; Ruth comes in as his first turn ends and asks before she sits down. The room gives way now and then, never three flashes in a second, never a number covered, and never with motion off. (BRIEF 5.168, 5.157; as asked, 2026-12-24, 12-25)
  Shown by `beats` "opens SCP-3125's second fight on its field" and "has Ruth come in and stop before she speaks", `gives-way` "is over within half a second", `last-moments` "has Ruth in, all that is said". Before: 7 tests in 4 files.
- **R18** O5's name is a black box and "O5" on every page, in the log, in the wiki, in its search and to a screen reader. (BRIEF 5.166)
  Shown by `her-name` "on every page of a run that has her in it", "is the same over her page" and "is said by a voice". Before: 5 tests in 1 file.
- **R19** An SCP he does not take is caged before his eyes, and the page goes on, whatever is pressed. (BRIEF 5.164)
  Shown by `caged` "shuts bars round the SCP he leaves". Before: 2 tests in 2 files.
- **R20** On Regular UNDO goes back as far as the last act's boss; on both, what he chose at a stop goes back till he sets out, but for a choice that showed him something new. (BRIEF 5.145, 5.168; bug of 2026-12-24)
  Shown by `goes-back` "gives back every choice but one", "goes back on Regular" and "a save made after it", `engine` "can't be taken back once it found a hiding thing". Before: 9 tests in 5 files.
- **R21** The title has REGULAR, HARD and TUTORIAL, one press each; a run that waits stands first, and is not given up before he is asked. (BRIEF 5.147; as asked, 2026-12-24; bugs of 12-11, 12-22)
  Shown by `title-ways` "begin a run by one press" and "ask in the pressed one's own place", `dress` "takes up a saved run from the first", `ran` "says under CONTINUE". Before: 9 tests in 4 files.
- **R22** Under HARD lie the sponsors' contracts for whoever is offered some, each with what it gives and takes, and none beside them. (as asked, 2026-12-24)
  Shown by `title-ways` "lie on %s each as a way to begin" and "says what each contract gives". Before: 4 tests in 1 file.
- **R23** KEEP THIS RUN stands on every ending: one press keeps it, and the same place opens it. (BRIEF 5.147)
  Shown by `keep-run` "one press keeps it", "a run kept is opened from the title too" and "with no room in the browser". Before: 6 tests in 1 file.
- **R24** The title says his wins in a row and marks his last runs, and an ending what it did to them. (as asked, 2026-12-22)
  Shown by `ran` "says under a won run" and "says his wins in a row". Before: 2 tests in 1 file.
- **R25** A lost run rewinds to its first cage in two seconds, and SHOOT IT AGAIN goes on from the blow that felled him on, with every word and way of the page before it. (as asked, 2026-12-23)
  Shown by `rewind` "takes two seconds for a whole run", "halts in the very room that run opened in", "has every way on it had" and "from the blow that felled him on". Before: 14 tests in 1 file.
- **R26** "Why did I lose?" names the turn and the card. (BRIEF 5.141)
  Shown by `lookback` "names the turn the bars stayed in the hand" and "can still be asked about after it". Before: 5 tests in 1 file.
- **R27** Every card made better has its + wherever its name is written, and no other has. (BRIEF 5.143)
  Shown by `plus` "stands behind its name on every page". Before: 1 test in 1 file.
- **R28** In every list of cards each is read without pointing, equal ones once; the one pointed at stands large beside it, with what it would become. (BRIEF 5.120)
  Shown by `drawers` "lists each card once, its words on it" and "a click holds a card large", `study` "shows equal cards once". Before: 13 tests in 6 files.
- **R29** The cards of his hand lie evenly and keep their places: new ones come in at the right, one taken back goes where it was, and each says its name and its noise. (BRIEF 5.120, LN400; bug of 2026-12-22)
  Shown by `hand` "lies evenly inside its room", "stand a card drawn in the turn at the end" and "are laid afresh in a new session". Before: 5 tests in 1 file.
- **R30** Any card shows what it would be made better, by a right click or a hold, and that plays nothing. (BRIEF 5.99; as asked, 2026-12-24)
  Shown by `raised` "takes the right click of its card for itself" and "takes no action and moves no card", `study` "is on the card, which says what it is and what it becomes". Before: 10 tests in 3 files.
- **R31** Settings, TEXT: the words of a hand and of the title are as much larger as he asks for, as far as all of them still stand there. (as asked, 2026-12-24, 12-25; bugs of 12-24 (four))
  Shown by `larger-cards` "at every step of TEXT the wordiest card stands whole", `title-ways` "have the words as large as the player wants", `end-cost` "grows with the player's words". Before: 6 tests in 4 files.
- **R32** The Shop's trays are bought whole at one price, one of them at half; whatever is offered lies in lockers, each with its words and its TAKE. (BRIEF 5.103, 5.108, LN125, LN126, LN538, LN541)
  Shown by `run-pages` "lays five trays in the machine's hatches", "marks the one tray at half price" and "stands every trophy that is offered in lockers". Before: 6 tests in 1 file.
- **R33** A card every deck needs never goes, and the page says why behind each. (LN169, LN185, LN255; bug of 2026-12-22)
  Shown by `run-pages` "greys the cards that stay in the take-out row". Before: 1 test in 1 file.
- **R34** A card that counts others says how many his deck has for it where it is offered, and a 0 warns. (as asked, 2026-12-24)
  Shown by `in-deck` "says what the card counts" and "stands on a reward's cards and the Shop's". Before: 6 tests in 1 file.
- **R35** A dare that can no longer be won says so and why, on the card, by his plate and on a phone, and only where it is certain. (as asked, 2026-12-24; bugs of the same day (two))
  Shown by `signs` "stands on a bet on more than all that is left", "stands on a phone's tab too" and "stands on a dare on an empty hand". Before: 6 tests in 1 file.
- **R36** Loud and Quiet each do one job, said in one sentence. (LN731, LN739)
  Shown by `loud` "each do one job" and "every thing its noise sends into the cage". Before: 2 tests in 1 file.
- **R37** Words given exactly stand as given: END TURN, HOLD DOOR, the title's line. (LN17, LN24)
  Shown by `cage` "word for word", `dress` "says its tagline in his chalk". Before: 2 tests in 2 files.
- **R38** A fight stands in the room its story names, SCP-3125 in its own. (LN165; bug of 2026-12-12)
  Shown by `look` "stands each fight in the room the story names", `scp-3125` "stands in one drawn room in both its fights". Before: 2 tests in 2 files.
- **R39** The fallen lie mostly in a run's first rooms, the same ones every time, and no rule reads them. (LN203, LN206, LN207, LN208)
  Shown by `fallen` "gives the same people for the same run", "puts most of them in the run's first rooms" and "is read by no rule". Before: 6 tests in 1 file.
- **R40** Every foe is a figure of its own, told apart from every other of its room by its outline, and every card has an act of its own that covers nobody. (LN710, LN163, BRIEF 5.99; as asked, 2026-12-24; bugs of 12-11, 12-22, 12-23)
  Shown by `cast` "knows every content enemy as a figure of its own", `outlines` "of two that meet in a room", `hero-acts` "gives every card a row of its own" and "covers nobody". Before: 14 tests in 5 files.
- **R41** What an act means decides how loud it is: a burst cage and a boss's last door on top, then blows, then what is won, then the hand. The game is as loud as every other. (as asked, 2026-12-23, 12-24)
  Shown by `loudness` "is as loud as every game's", "keeps its ladder" and "has the Doorman's last door the loudest". Before: 8 tests in 1 file.
- **R42** Before each boss it is quiet, for each another while, and The Doorman's last door is the stillest of all. (as asked, 2026-12-23, 12-24; bug of 12-24)
  Shown by `quiet` "is before every boss but the Grey Man", `last-fight` "leaves the room dark". Before: 7 tests in 2 files.
- **R43** SCP-1471 is only there while he films: his camera goes off and on again as it is shut in, and holds up no press. (as asked, 2026-12-24)
  Shown by `scp-1471` "puts REC, the corners and it out together" and "never leaves the cage empty behind a press". Before: 4 tests in 1 file.
- **R44** Once the run is won nothing costs him anything any more. (as asked, 2026-12-24)
  Shown by `last-moments` "costs him nothing for a dare still open". Before: 2 tests in 2 files.
- **R45** In the Rest room he sees what it healed, and the plan comes by itself or at a press. (as asked, 2026-12-23)
  Shown by `leaves` "says in the Rest room what it healed" and "is told by the step's own replay". Before: 2 tests in 1 file.
- **R46** A phone held upright is asked to turn, and nothing else is asked. (2026-12-20)
  Shown by `asks` "draws every page in the phone form with no ask" and "asks only to turn the phone". Before: 2 tests in 1 file.
- **R47** On a slow line a fight comes with the room it is drawn in, and what he sees next is fetched first. (BRIEF 5.144; as asked, 2026-12-24, 12-25)
  Shown by `fight-comes` "comes with the room it is drawn in", `next` "before a run" and "in a later act". Before: 7 tests in 3 files.
- **R48** The credits are reached from the title, and say what the game makes of a source that asks to be shared alike. (BRIEF 5.26, LN356; bug of 2026-12-15)
  Shown by `dress` "reaches the credits", `words` "says on a share-alike source's own line". Before: 2 tests in 2 files.

## Promises

- **P1** The same presses give the same run, and each step told ends on the page after it. (2026-12-15)
  Shown by `engine` "replay to the same state". Before: 1 test in 1 file.
- **P2** A saved run opens in every later build where it stood, in the middle of a fight too, and one that cannot be played on is refused. His kept videos, their maps and the book open after a reload. (2026-12-17 (LN40), 12-22 (two), 12-24, 12-25 (BRIEF 5.168))
  Shown by `saved` "is opened where it stands", "lacks a field one of the cage's word families keeps" and "goes on in the fight it belongs to", `history` "is kept on the device by the slice", `phone-reads` "opens a past video's acts by tabs". Before: 31 tests in 12 files.
- **P3** Every card, page and drawer of the game draws, on a desk and on a phone. (2026-12-14, 12-19 (a blank page), 12-22 (a blank page), 12-23 (a drawer that fell))
  Shown by `pages` "no page throws, is blank or leaves the card out", `phone-pages` "draws a fight whose things the page has not shown yet", `phone-reads` "opens, each of his cards in it with its words". Before: 5 tests in 4 files.
- **P4** The page gives nothing away: a hidden move, the next card, the order of the draw pile. (2026-12-17, 12-22)
  Shown by `aims` "a hidden move thrown back shows the least it does", `preview-counts` "shows the same whatever comes up next", `engine` "shows nothing of what it would draw", `rooms` "marks nothing a shuffle or a pile did". Before: 4 tests in 4 files.
- **P5** With calm pictures nothing moves by itself, and with motion off what is told is told at once; nothing blinks faster than twice a second. (2026-12-23 (as asked; one), 12-24 (as asked))
  Shown by `alive` "is as it was painted with motion off", `moves` "blinks no faster than twice a second", `turns` "comes on for 120 ms or not at all", `grey-man` "only empties his hand with motion off". Before: 23 tests in 14 files.
- **P6** On a phone all that is pressed is a finger's size, and the page names what a finger does and no mouse. (2026-12-19)
  Shown by `phone-pages` "each a finger's size" and "names no mouse gesture on touch", `camera-menu` "a finger high on a phone". Before: 10 tests in 3 files.
- **P7** Every card, thing and trophy has its picture, its sign and its name, and no two are drawn alike. (2026-12-15, 12-22)
  Shown by `shape` "draws every thing of the pack", `trophies` "builds every trophy the game has", `shots` "has one picture planned for every card". Before: 8 tests in 5 files.

## Under no line

- What a picture, a film or the ear shows: a pose, a colour, a height, a place in pixels, a time in milliseconds. 312 tests in 67 files.
- What repeats the game's words, lists and tables. 35 tests in 18 files.
- What looks inside: which helper ran, what a field holds, how a layout reckons. 77 tests in 37 files.
- What tests the scripted frames, the screen list, the sweep, the makers' pages and the tools that make a figure's file. 85 tests in 26 files.

59 of the 378 tests marked `Regression` are among them. Each was a real fault of its day, and a picture, a film or
one of the tools above shows it. By file and line of that commit, for whoever reads the deleted tests:
bars 29; beast-body 172 185 210 220 233 329 340; beats 406; big-five 99; cover-still 52 62; dress 398; engine 667; facts 271 279 449; fight 259 708 728 893; foe-acts 61 265 418 558 577 589 654 691 743; framing 74 89 99 108; gate 49; grey-man 255; hides 185; history 210; look 172 304 532; pays 340; plate-signs 201; ran 147; room-behind 117 137 153; rooms 142; run-pages 486 1374 1409 1428; shots 41 58 72; study 218; wiki 530; words 129 164.

Not here: the seams of the end, which `node loops/beast-seams.ts` presses in a browser; the rules' own list,
`games/beast/test/KEPT.md`. Where both name one thing (what the page foretells, a saved run, what a cell pays), the rule is
shown there, and here only that the page draws it.
