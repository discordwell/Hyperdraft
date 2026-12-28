# What the page tests of Delve! have to keep

The list of the cleaning pass (`docs/yard/TESTS.md`), 25 December 2026, read off f17195f1e6f. 67 lines: 29 kinds of
real bug, 27 rulings, 11 promises. Several bugs of one kind are one line. Dates are the days the bugs were found or the
rulings given, all in 2026; "G2" and the like are the rounds of that day. A file is named without `.test.tsx`, a test by words of
its name. "Before" is how many tests showed the line in the 160 files of that commit.

## Real bugs

- **B1** The number over each foe before Work is what he then has: his health as the next turn starts, his lost move, his flight, his Cracks and what Splitting Wedges take with them, what his own rule does. Each boss's own numbers too (Adder, Badger, Geode, Gas Toad, the King's house, the King in gold). So is a wall's on its block, what the note on a Ring Wall or a Rocking Stone says it gives, and every number a page draws is the run's or the fight's. (2026-12-09, 12-19, 12-20, 12-22, 12-23, 12-24, 12-25, 12-26, 12-27, 12-28)
  Shown by `preview-is-the-fight` "each foe is as his tag said, each wall as its block said", "a foe who falls before he can move" (12-28), "whoever flees as the boss falls", "who wakes for a bone has his next blow over his hollow" and "a blow of one she has thrown a bone is said to be the front foe's", `pages` "every number of a fight is the fight's"; `shown-is-got` "Guard a keepsake gives in the Work" and "one the Work wakes shows how much harder", `foe-words` "one that has just come in shows the Cracks". Before: 137 tests in 18 files.
- **B2** Who comes in later is told before: who, in how many turns, with what health, and whose fall brings him. (2026-12-12 (G2), 12-22, 12-24, 12-28)
  Shown by `preview-is-the-fight` "whoever comes in stood on the page before" and "whoever comes in later stands on the page the turn before", `pages` "shows who waits with the act's boss"; `foe-words` "what the last to fall lets in has one sign" and "he who waits at the act's end says what the last Work gave him". Before: 10 tests in 4 files.
- **B3** A card says one level and one number wherever it stands: hand, block, offer, forge tile, raised face, under every keepsake. (2026-12-19 (LN449, LN450, LN456), 12-22, 12-23, 12-28)
  Shown by `shown-is-got` "in the hand as laid on an empty course", "behind a card that raises the next one" (12-28) and "on an offer, on the forge's tile and on its raised face"; `shown-is-got` "a Double Shift a Chisel raised gives what its own level gives", `preview-is-the-fight` "the note on a Ring Wall and on a Rocking Stone that stand". Before: 22 tests in 5 files.
- **B4** The card, the metal and the sum a page shows are what she gets, at a stall, an event, a dig, a reward. (2026-12-23, 12-24 (LN446), 12-28)
  Shown by `shown-is-got` "at every event: what a choice sells", "at every event: how much", "at every place one digs", "after a fight and as a run begins" and "at the stall"; `preview-is-the-fight` "ore a keepsake shakes loose beside a dig". Before: 5 tests in 2 files.
- **B5** The price on a forge tile, on a tag and on the button that pays is what is then taken, whatever ore and keepsakes she holds. (2026-12-12 (G2), 12-22, 12-23)
  Shown by `shown-is-got` "a raise costs what its tile says", `never-pays` "a thing taken up says on its button what it then takes". Before: 9 tests in 2 files.
- **B6** A card that will hit nobody or change nothing says so, in the hand and laid, read off the Work without it. One the fight is over before is out, whatever it does. (2026-12-22, 12-23, 12-24, 12-25, 12-27)
  Shown by `preview-is-the-fight` "says so where the card finds nothing to do" and "a card the fight is over before is out". Before: 11 tests in 6 files.
- **B7** What a foe stops of a card is struck through on the card, in the air and laid. (2026-12-24)
  Shown by `preview-is-the-fight` "keeps what a foe stops of it, struck through". Before: 14 tests in 3 files.
- **B8** A card held over a thing says what then comes of it (One Last Job, Both Hands, Elbow Grease, a card taken up from the row). (2026-12-24)
  Shown by `hand-carried` "says the hits that laying it there then makes" and "over WORK a card in the air is seen through". Before: 37 tests in 5 files.
- **B9** A card let go lies on the blocks under it, by its own middle, else on the nearest that takes it. No card is lost or laid twice, whatever a hand does. The card pressed is the one lifted. (2026-12-22, 12-24 (four), 12-28)
  Shown by `hand-carried` "never loses a card and never lays one twice", "is by its own middle", "is the nearest block that takes it", "a drag lifts the card that is pressed" and "goes home and is laid nowhere"; `hand-carried` "further off than beside that". Before: 40 tests in 8 files.
- **B10** A double click, or a second quick tap, does no more than the first press did, and what comes up under the hand is not pressed. A card just laid can be taken up at once. (2026-12-22 (four), 12-24)
  Shown by `hand-carried` "the second of two quick clicks does nothing" and "is home before WORK", `never-pays` "on every page of the scripted run". Before: 7 tests in 4 files.
- **B11** All that explains itself is reached by a finger and by keys, the words shut in one tap, and nothing under an open sheet takes a press. (2026-12-20 (three), 12-21, 12-22 (LN528), 12-24, 12-28)
  Shown by `phone-walk` "hides every anchor of words that takes no press", "has nothing live under a card's sheet" and "shuts the words and the sheet in one tap"; `phone-walk` "WORK rests"; `phone-walk` "a sign over a card of the hand takes a press as the card does". Before: 26 tests in 9 files.
- **B12** Nothing that is read or pressed lies over another or outside the page, at a desk and on a phone, with Names on and off. (2026-12-12 (G2, six), 12-20 to 12-24 (45 marks in all), 12-28)
  Shown by `phone-walk` "has every part of every page whole on it", `phone-walk` "a hand too long for its row", `things` "hold its name whole on one line". Over the drawn page the graphics loop looks (`pnpm gfx --game delve`); `phone-walk` "every card's name in the forge beside the map", `foe-words` "a number at the foot of a block" and "a standing wall on a phone has one sign". Before: 308 tests in 32 files.
- **B13** While a Work is played, and while a page goes, the page shows that moment: no foe jumps ahead, no card of the next turn, no button of the next page, nothing gone that comes back. (2026-12-12 (G2), 12-22 (six), 12-23, 12-24)
  Shown by `leaves` "stays as it was until the picture changes", "is not drawn again at the setting Instant", "brings each thing on the page once" and "leaves who waits at the edge", `foe-words` "draws no sign on the course". Before: 116 tests in 10 files.
- **B14** The one who strikes is the one whose blow it is, a wall's hit is the wall's, and every blow is struck by somebody. (2026-12-22, 12-23, 12-24 (two))
  Shown by `leaves` "each blow at her has a foe there who strikes it", "has the one strike whose blow it is" and "has a wall's hit come out of its own block". Before: 13 tests in 4 files.
- **B15** One foe has one name: in the log, on his plate, in every hint, and is a he, a she or an it in all of them alike. So has a piece of the King's house, and it is no card of hers. (2026-12-20, 12-26)
  Shown by `foe-words` "name every foe one way" and "is one in every other sentence about him". Before: 39 tests in 2 files.
- **B16** The sign over a foe and his words say the same next move with the same number, and a move that is hidden is said to be hidden and no other. The row of his moves says the same of each, whichever he shows. (2026-12-12 (G2; LN37, LN53, LN94), 12-22, 12-23, 12-24, 12-26)
  Shown by `foe-words` "the sign over his head and his words give one number", `pages` "a foe's move is hidden over his head exactly where the dark hides it". Before: 57 tests in 7 files.
- **B17** A foe's own rule stands on him from the first turn, with what the row as laid makes of it and what he snaps back for, and never a mark that reads as something else. The dark that draws in stands on who must fall, with its turns. (2026-12-22, 12-23, 12-24 (three), 12-28)
  Shown by `foe-words` "stands on his plate from the first turn", "says on him, before the press, what the row as laid makes of it", "the dark that draws in stands on each foe" and "what he snaps back for stands beside his blow"; `foe-words` "says at what health it is" and "is met by no card laid there". Before: 130 tests in 7 files.
- **B18** A card named by a keepsake, an event or a wager shows itself when its name is pointed at or held. (2026-12-22, 12-23, 12-28)
  Shown by `things` "shows itself when its name is pointed at or held"; `pages` "says of a card offered with the corner of a rare one how rare it is". Before: 4 tests in 1 file.
- **B19** All she gets or pays is shown and counted once, with what it is: an event, a trade, a night, a fight's pay. (2026-12-12 (G2, four), 12-23 (four), 12-24, 12-28)
  Shown by `gave` "every choice of every event", "comes in once, each sum what the run then has more" and "a night's page says what it went on"; `gave` "apart from what was dug". Before: 28 tests in 8 files.
- **B20** The forge's tiles stay where they stood as a card is raised or dug for, and two of one card are told apart. (2026-12-12 (G2), 12-22, 12-23 (four), 12-24)
  Shown by `gave` "no tile of the forge moves under the hand". Before: 11 tests in 4 files.
- **B21** What cannot be done says why: a block that refuses a card, a card no forge raises, a trade, a choice too dear, a find past her reach; and Skip, that it leaves the seam. What looks chosen is chosen. (2026-12-12, 12-19, 12-22, 12-23, 12-24 (two; LN443), 12-27)
  Shown by `pages` "says why, truly", "says at the stall why a card trades for none of hers", "has every card of the deck on the night's list", "has whatever is framed on the night's list picked" and "says of each find past her reach what it is", `gave` "says at Skip that it leaves the seam". Before: 22 tests in 8 files.
- **B22** The run's last page names who felled her and where, in her own Work too, and leads on. (2026-12-12 (G2, three), 12-25, 12-28)
  Shown by `ending` "names who felled her", "leads on" and "has her lamp on the scale"; `ending` "names the number beside the hammer". Before: 10 tests in 3 files.
- **B23** No hand, no page and no reload stops the game. (2026-12-21 (a blank page), 12-24 (fifteen cards in a hand; a card taken up at the rest))
  Shown by `things` "are 16 px or more", `never-pays` "a card taken up at the rest stops nothing". Before: 5 tests in 3 files.
- **B24** No picture goes white: after another app was in front, after a thousand presses, or when one cannot be drawn. (2026-12-23, 12-24)
  Shown by `repaint` "each page has its picture again after another app", `stills-queue` "a picture that a card may still wear keeps its address" and "a card that cannot be drawn". Before: 7 tests in 4 files.
- **B25** The wiki's box answers a player's own words with the right page, and every word a page marks has one. (2026-12-21, 12-22 (two), 12-28)
  Shown by `things` "opens the page that answers a question", "answers each question of the wiki's own" and "calls a control of the page", `pages` "has a page of the wiki"; `foe-words` "counts every blow of a move". Before: 12 tests in 2 files.
- **B26** "Why did I lose?" names the turn and the card, and plays the turn as it was. (2026-12-24)
  Shown by `ending` "names the turn a wall was laid on the wrong block" and "can still be asked of a run lost before an update". Before: 5 tests in 1 file.
- **B27** E works the row and W is the wiki's, and all of a turn can be played by keys. (2026-12-24)
  Shown by `pages` "E works the row", `hand-carried` "is reached by a key and picked up by one". Before: 2 tests in 2 files.
- **B28** A page does not come before its pictures: the one before it stands until those that the next one shows are there, and waits for no other. (2026-12-24)
  Shown by `stills-queue` "waits for the pictures that the one that comes shows". Newer than that commit.
- **B29** What a foe will do to the course is on the page before Work: the gas a turn before it comes, a stone also where a card lies. (2026-12-25)
  Shown by `preview-is-the-fight` "the gas takes the blocks the page showed" and "a stone that will fall where a card lies". Newer than that commit.
- **B30** Whoever is beaten last lies there until his page has gone: the King in his hall, under his words and on the way up. (2026-12-27)
  Shown by `ending` "leaves the King where he fell while his words stand" and "goes by the King in his hall". Newer than that commit.

## Rulings

- **R1** A click never spends: no press but on a button named as paying takes anything from her, and reading a marked word presses nothing. (2026-12-24; bugs of 12-22, 12-23, 12-24; LN539)
  Shown by `never-pays` "on every page of the scripted run" and "at every event and every site that is dug", `pages` "stands on no phone page in a button that acts". Before: 13 tests in 4 files.
- **R2** A later firing lands on what stands next. (LN447, LN458)
  Shown by `later-fires` "each later fire of every repeat effect". Before: 3 tests in 2 files.
- **R3** A light leaves the block it lies on, and the seam says before Work whether it will be covered. (2026-12-10 (LN87), LN106, LN167)
  Shown by `preview-is-the-fight` "the seam's face says before Work". Before: 12 tests in 4 files.
- **R4** One count of the lights lit, at her plate, at 0 too. (LN444)
  Shown by `pages` "her plate says how many lights are lit". Before: 4 tests in 2 files.
- **R5** Her gold stands on every page, and what a fight pays is a range before it and the true sum after. (LN294, LN443, LN540, LN541; 2026-12-19)
  Shown by `pages` "her health, her gold and her ore are the run's" and "each fight's gold as a range", `gave` "comes in once, each sum". Before: 9 tests in 4 files.
- **R6** The keepers' things are shown as they are taken, by picture, name and use, with no count. (LN470, LN481)
  Shown by `gave` "a keeper's thing by its name". Before: 5 tests in 4 files.
- **R7** No page but the map opens a fight, and a raise made on the map ends on the map. (2026-12-11 (LN117), 12-22, 12-23)
  Shown by `pages` "no page but the map opens a fight" and "a raise made on the map ends on the map". Before: 3 tests in 2 files.
- **R8** A new run opens on a choice of cards and then its first fight, with no story before it. (LN109, LN122, LN123)
  Shown by `starts` "a run's first choice, taken or left". Before: 2 tests in 2 files.
- **R9** The map is the run's own, can be opened on every page of a run, and shows the kind and the pay of what lies ahead; the room she stands in is not shown as won. (LN22, LN46, LN162, BRIEF 5.27; 2026-12-23, 12-24 (two))
  Shown by `pages` "has its stone exactly where there is a map to open", "shows the fight she stands in", "is on a run's first page the very map" and "is every stop by its kind". Before: 14 tests in 4 files.
- **R10** The King comes in one of three ways, drawn as the run begins and the same on every map of it. (2026-12-24)
  Shown by `pages` "the way The King comes, whichever pair is taken" and "the way The King comes, on every act's map". Before: 3 tests in 1 file.
- **R11** The Trader: four cards for one of hers of the same rarity, two of her own and three keepsakes for gold; what is bought is gone from the shelf. (LN28, LN538, LN539, BRIEF 5.103; 2026-12-12 (G2), 12-23)
  Shown by `gave` "has four cards for one of hers" and "gives for a card of hers the one she took it for". Before: 12 tests in 2 files.
- **R12** A card in the air shows every place that takes it. (2026-12-24)
  Shown by `hand-carried` "every block that takes it framed", "stays raised in its place for a finger's tap" and "to another block, into another's place". Before: 4 tests in 3 files.
- **R13** Any card shows its next level at a right click or a hold, and that moves no laid card. (L118, L143; 2026-12-12 (G2), 12-22)
  Shown by `shown-is-got` "every card with a next level opens its raised face". Before: 26 tests in 4 files.
- **R14** A raised card has its pluses behind its name on every page. (2026-12-24)
  Shown by `pages` "a raised card's pluses stand behind its name". Before: 4 tests in 1 file.
- **R15** An act's end gives health back, and the reward says how much. (BRIEF 5.101)
  Shown by `gave` "an act's end by the health it gives back". Before: 10 tests in 1 file.
- **R16** Every card says all it does, whole and in letters that can be read; a fight at rest keeps to its budget of words. (LN34; 2026-12-23, 12-24)
  Shown by `things` "are 16 px or more" and "a line for every effect", `pages` "no more words stand at rest than the budget". Before: 35 tests in 11 files.
- **R17** Every control has a hint with words. (LN158, LN162)
  Shown by `pages` "every control has a hint with words". Before: 12 tests in 6 files.
- **R18** The title has REGULAR, HARD and TUTORIAL; HARD over a saved run gives nothing up until a wager is taken; a boss can be tried and writes nothing. (2026-12-22, 12-23, 12-24)
  Shown by `starts` "has REGULAR, HARD and TUTORIAL", "opens the wagers by one press on HARD", "stands her before each with each of his packs" and "writes nothing". Before: 31 tests in 3 files.
- **R19** The game's name is read from its manifest wherever a player reads it. (LN670, LN671)
  Shown by `starts` "is read from the manifest", `things` "says neither the game's title". Before: 2 tests in 2 files.
- **R20** The tutorial goes board by board as each is solved, takes a wrong try back, and ends on the title. (2026-12-23, 12-24)
  Shown by `starts` "goes board by board" and "opens the same board again". Before: 7 tests in 1 file.
- **R21** The climb at a run's end is passed by the first press or key, and is not there with motion off. (2026-12-23)
  Shown by `ending` "is at the top at the first press or key". Before: 4 tests in 1 file.
- **R22** KEEP THIS RUN stands on every ending; one press keeps the run and the same place opens it. (2026-12-24, 12-28)
  Shown by `ending` "stands on every ending", "opens a run kept from the title too" and "with no room in the browser"; `ending` "has each card of the deck in the page of a kept run at the level she had it". Before: 20 tests in 1 file.
- **R23** The last runs and the wins in a row stand on the title, and a loss says what it did to them. (2026-12-22)
  Shown by `ending` "the title says his wins in a row". Before: 2 tests in 1 file.
- **R24** A phone held upright is asked to turn, and nothing else is asked. (2026-12-20)
  Shown by `phone-walk` "held on its side plays with no ask". Before: 6 tests in 2 files.
- **R25** The game is as loud as every other, each boss comes in with his own sound, and what happens once is heard once. (2026-12-23 (four), 12-24 (two))
  Shown by `audio` "a session is as loud as every game's", "every event of a fight's Works", "every boss comes in with a sound of his own" and "is heard once". Before: 16 tests in 5 files.
- **R26** No picture is waited for longer than a blink. (2026-12-23)
  Shown by no test: `yard playable` names each page that changes in one frame (its part `sound`). Before: 48 tests in 6 files.
- **R27** Settings, TEXT makes the words of a hand larger, all at one size, as far as the wordiest card still says all it says and keeps half its picture. (as asked, 2026-12-25)
  Shown by `things` "at every step of TEXT". Newer than that commit.
- **R28** A stop pointed at, by a mouse or a finger, lights the ways there and all it still leads to, and nothing else. A press on one ahead sets her flag in its room, draws no box round it and goes nowhere; so does a right click on one she could take now, and on a phone the button in the words a finger holds. The map over another page answers the same. (BRIEF 5.178, 2026-12-25)
  Shown by `map-ways` "lights at a stop she points at". Newer than that commit.

- **R29** The hand lies in the player's own order, and the first of it, in her coat's pocket, is what stays as the turn ends. (BRIEF 5.182, 2026-12-25)
  Shown by `hand-carried` "keeps for the next turn the card laid in her pocket". Newer than that commit.

## Promises

- **P1** What a laid card says is what the Work then does: each hit, each fire, each Guard, over the whole pool and every keepsake. (LN445, LN446, LN457, LN107; 2026-12-18, 12-22, 12-25)
  Shown by `preview-is-the-fight` "over the whole pool". Before: 61 tests in 11 files.
- **P2** Her tag is her health as her next turn starts, and the dark is named where it may take more. (2026-12-20, 12-23, 12-24)
  Shown by `preview-is-the-fight` "she is as hers said where no dark acts". Before: 64 tests in 2 files.
- **P3** What the page says the next fight deals is what it deals. (2026-12-23)
  Shown by `preview-is-the-fight` "how many cards it deals". Before: 5 tests in 1 file.
- **P4** The same keys give the same run, and what is told of a step ends on the state after it. (LN25; 2026-12-22)
  Shown by `leaves` "ends where the fight is". Before: 67 tests in 3 files.
- **P5** A saved run opens in every later build as it was left, and plays on; one that names a card the game no longer has is refused in words. (2026-12-19, 12-20, 12-22)
  Shown by `saves` "opens as the player left it", "plays on to the end of its fight", "keeps the stock of a visit", "has the light of a Lamp Niche" and "opens whatever copy made it". Before: 1018 tests in 11 files.
- **P6** UNDO gives back all of a stop, on Hard but what showed her something new, on Regular the fight to its start, and says where it leads. (2026-12-24 (three), 12-26)
  Shown by `goes-back` "gives back every choice", "goes back on Regular", "says of every page", "a save made after it" and "is a stone under the settings". Before: 8 tests in 2 files.
- **P7** Every action the rules allow has its control on the page, and no page has one of another's. (LN469, LN480, LN491; 2026-12-12)
  Shown by `pages` "every legal action has its control". Before: 52 tests in 14 files.
- **P8** The list of the draw pile never tells its order. (no date)
  Shown by `pages` "tells nothing of its order". Before: 1 test in 1 file.
- **P9** Every card, foe, keepsake and event has its name, words, picture, act and wiki page, and draws without a throw. (2026-12-12 (LN22), BRIEF 5.99)
  Shown by `things` "each card has its words, its picture" and "each sign a foe may set has a drawing". Before: 79 tests in 14 files.
- **P10** No two things of the game are drawn alike. (LN108; 2026-12-12 (G2), 12-22, 12-24)
  Shown by `things` "not two keepsakes", "not two cards' pictures" and "not two things that stand". Before: 14 tests in 7 files.

- **P11** Whoever reads the game as text is told what the page says where something is pointed at: each card of the hand at the level it would activate at, each mark a foe makes on her blocks and cards, with its number, a foe's own count, what a Rocking Stone and the Ring Walls go by, and what a card that an answer gives does. No move is told with "0 times". (BRIEF 5.174; 2026-12-25)
  Shown by `text` "is in the text". Newer than that commit.

## Under no line

- What a picture, a film or the ear shows: a pose, a colour, a height, a place in pixels, a time in milliseconds. 982 tests in 76 files.
- What repeats the game's words, lists and tables. 77 tests in 30 files.
- What looks inside: which helper ran, how a layout reckons. 41 tests in 14 files.
- What tests the scripted frames and the screen list, which are tools of ours. 40 tests in 4 files.

70 of the 250 tests marked `Regression` are among them. Each was a real fault of its day, and a picture or a film shows it, not a
test. By file and line, for whoever reads the deleted tests:
acts 205 219; adder-falls 48; beats 136 476; between 524 578 783; card-shows 51 62; den 110; dig-event 122 141; digs 52 69 78;
facts 45 348; fight 1497 1670; foe-things 97 175 363; foes 50; found 139; head-rows 239; herself 106; last-fell 96 115 129 145
178; lastdig 70 208 228; map-run 106; next-turn 208; numbers 31; own-no 56; peek 202; phone-pages 244 616 1114; places-alive 61;
rendered 1197 1269; run-page 194 368 417 498; signs 142; stage 100 127 201 373 387 560 628 652; stall-moves 77; title-first 37 47;
trader 518 609 727 765 885; turns 34; voxels 204; won 44.

Two rulings on colour have no test here. LN9 (no lead that is warm or near black) is measured on the finished pictures by
`games/delve/art/screens.ts`; LN121 (a card's frame is its metal) is seen in any picture of a hand.

The rules' own list is `games/delve/test/KEPT.md`. Where both name one thing (what the page foretells, a saved run, the trade, an
act's end), the rule is shown there, and here only that the page draws it.
