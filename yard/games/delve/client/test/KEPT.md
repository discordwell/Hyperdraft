# What the page tests of Delve! have to keep

Step 1 of the cleaning pass (`docs/yard/TESTS.md`), 25 December 2026, read off f17195f1e6f. 63 lines: 27 kinds of
real bug, 26 rulings, 10 promises. Several bugs of one kind are one line. Dates are the days the bugs were found or the
rulings given, all in 2026; "G2" and the like are the rounds of that day. A file is named without `.test.tsx`. "New" is a test still to be
written, before those it takes the place of go. "There in" is a test that stands today under that name in another file.

Today: 160 files, 1,652 tests written, 3,903 made of them. 1140 of these stand under no line.

## Real bugs

- **B1** The number over each foe before Work is what he then has: his health as the next turn starts, his lost move, his flight, his Cracks, what his own rule does. Each boss's own numbers too (Adder, Badger, Geode, Gas Toad, the King's house, the King in gold). (2026-12-19 (ADDENDUM-10), 12-22, 12-23, 12-24)
  Shown by `preview-is-the-fight` "in every fight, each foe is as his tag said"; new, one over every fight on Hard with rows laid at random, for the foe-by-foe tests of `foe-signs`, `signs`, `walls-marks`, `adder`, `toad`, `geode`, `badger`, `flees`, `cracks-bite`. Today 137 tests in 18 files.
- **B2** Who comes in later is told before: who, in how many turns, with what health, and whose fall brings him. (2026-12-12 (G2), 12-22, 12-24)
  Shown by `preview-is-the-fight` "whoever comes in stood on the page before"; new, for `came-in` and five of `rendered`. Today 10 tests in 4 files.
- **B3** A card says one level and one number wherever it stands: hand, block, offer, forge tile, raised face, under every keepsake. (2026-12-19 (LN449, LN450, LN456), 12-22, 12-23)
  Shown by `shown-is-got` "under every keepsake: its tier, its numbers and its words"; there in `hand-is-laid`; it takes in the offer, the tile and the raised face. Today 22 tests in 5 files.
- **B4** The card, the metal and the sum a page shows are what she gets, at a stall, an event, a dig, a reward. (2026-12-23, 12-24 (LN446))
  Shown by `shown-is-got`, its four places. Today 5 tests in 2 files.
- **B5** The price on a forge tile is what its press takes, whatever ore and keepsakes she holds. (2026-12-12 (G2), 12-22, 12-23)
  Shown by `shown-is-got` "a raise costs what its tile says"; new, every raise with every sack of ore, for four of `between`. Today 9 tests in 2 files.
- **B6** A card that will hit nobody or change nothing says so, in the hand and laid. (2026-12-22, 12-23, 12-24)
  Shown by `preview-is-the-fight` "a card with nothing to do says so"; new, over the pool, for `left`, `hand-lifts`, `laid-counts`. Today 11 tests in 6 files.
- **B7** What a foe stops of a card is struck through on the card, in the air and laid. (2026-12-24)
  Shown by `preview-is-the-fight` "what is struck through does not happen, and all else does"; new, for nine of `foe-signs`. Today 14 tests in 3 files.
- **B8** A card held over a thing says what then comes of it (One Last Job, Both Hands, Elbow Grease, a card taken up from the row). (2026-12-24)
  Shown by `hand-carried` "says no other than the Work then does"; there in `places-for`; over every card that is held over something. Today 37 tests in 5 files.
- **B9** A card let go lies on the blocks under it, by its own middle, else on the nearest that takes it. No card is lost or laid twice, whatever a hand does. The card pressed is the one lifted. (2026-12-22, 12-24 (four))
  Shown by `hand-carried` "never loses a card and never lays one twice" (there in `rearrange`) and "lies where it was let go"; the second new, for `picked-up` and eight of `rearrange`. Today 40 tests in 8 files.
- **B10** A double click, or a second quick tap, does no more than the first press did, and what comes up under the hand is not pressed. A card just laid can be taken up at once. (2026-12-22 (four), 12-24)
  Shown by `never-pays` "two quick presses do what one does"; new, over every page, for five tests in four files. Today 7 tests in 4 files.
- **B11** All that explains itself is reached by a finger and by keys, the words shut in one tap, and nothing under an open sheet takes a press. (2026-12-20 (three), 12-21, 12-22 (LN528), 12-24)
  Shown by `phone-walk`, its first four, and `sheet-close` "shuts the words and goes on to the close in one tap"; one file. Today 26 tests in 9 files.
- **B12** Nothing that is read or pressed lies over another or outside the page, at a desk and on a phone, with Names on and off. (2026-12-12 (G2, six), 12-20 to 12-24 (45 marks in all))
  Shown by `pages` "stands every part inside the box, none over another, every tap a finger's size"; there in `phone-layout`; it takes in the desk. The check over the drawn page is the graphics loop's (`pnpm gfx --game delve`), not yet `yard playable`'s. Today 308 tests in 32 files.
- **B13** While a Work is played, and while a page goes, the page shows that moment: no foe jumps ahead, no card of the next turn, no button of the next page, nothing gone that comes back. (2026-12-12 (G2), 12-22 (six), 12-23, 12-24)
  Shown by `leaves` "stays as it was until the picture changes" and "at each step of a Work told, the page is that step's"; the second new, over every fight, for `hand-in-work`, `page-fades` and ten of `fight`, `foe-things`, `stage`. Today 116 tests in 10 files.
- **B14** The one who strikes is the one whose blow it is, a wall's hit is the wall's, and every blow is struck by somebody. (2026-12-22, 12-23, 12-24 (two))
  Shown by `leaves` "every blow of every fight has the one who strikes it"; new, for `whose-blow`, `wall-hits` and four of `beats` and `foe-things`. Today 13 tests in 4 files.
- **B15** One foe has one name: in the log, on his plate, in every hint. (2026-12-20 (ADDENDUM-16))
  Shown by `foe-words` "the log, the course's lines, each plate and each hover name every foe one way"; there in `foe-names`; a few runs, not forty. Today 39 tests in 2 files.
- **B16** The sign over a foe and his words say the same next move with the same number, and a move that is hidden is said to be hidden and no other. (2026-12-12 (G2; LN37, LN53, LN94), 12-22, 12-23, 12-24)
  Shown by `foe-words` "his row has every move of his order, one of them next"; one over all foes, not one for each. Today 57 tests in 7 files.
- **B17** A foe's own rule stands on him from the first turn, with what the row as laid makes of it, and never a mark that reads as something else. (2026-12-22, 12-23, 12-24 (three))
  Shown by `foe-words` "stands on his plate from the first turn" and "says before the press what the row as laid makes of it"; there in `rule-signs`; one over all foes. Today 130 tests in 7 files.
- **B18** A card named by a keepsake, an event or a wager shows itself when its name is pointed at or held. (2026-12-22, 12-23)
  Shown by `pages` "every card named by another thing shows itself"; there in `named`, four tests made one. Today 4 tests in 1 file.
- **B19** All she gets or pays is shown and counted once, with what it is: an event, a trade, a night, a fight's pay. (2026-12-12 (G2, four), 12-23 (four), 12-24)
  Shown by `gave` "every choice of every event, each way it may fall" and "what a fight pays comes in once"; the second there in `won`. Today 28 tests in 8 files.
- **B20** The forge's tiles stay where they stood as a card is raised or dug for, and two of one card are told apart. (2026-12-12 (G2), 12-22, 12-23 (four), 12-24)
  Shown by `gave` "no tile moves under the hand"; new, for `between`, `dig-on`, `won`, `rendered`. Today 11 tests in 4 files.
- **B21** What cannot be done says why: a block that refuses a card, a card no forge raises, a trade, a choice too dear. (2026-12-12, 12-23, 12-24 (two; LN443, ADDENDUM-12))
  Shown by `controls` "whatever refuses says why"; new, over every page and every block, for 22 tests in eight files. Today 22 tests in 8 files.
- **B22** The run's last page names who felled her and where, and leads on. (2026-12-12 (G2, three))
  Shown by `ending` "names who felled her, in every fight that can"; new, for six of `between` and `lastdig`. Today 10 tests in 3 files.
- **B23** No hand, no page and no reload stops the game. (2026-12-21 (a blank page), 12-24 (fifteen cards in a hand; a card taken up at the rest))
  Shown by `pages` "fits on every card there is, at every level, in every hand of every window" (there in `face-room`) and `never-pays` "a card taken up at the rest stops nothing". Today 5 tests in 3 files.
- **B24** No picture goes white: after another app was in front, after a thousand presses, or when one cannot be drawn. (2026-12-23, 12-24)
  Shown by `repaint` "each page has its picture again after another app" and "never takes back the address of a picture that a card may still wear"; the second there in `stills-queue`. Today 7 tests in 4 files.
- **B25** The wiki's box answers a player's own words with the right page, and every word a page marks has one. (2026-12-21, 12-22 (two))
  Shown by `wiki` "opens the ask box's answer" and "answers each question of the wiki's own". Today 12 tests in 2 files.
- **B26** "Why did I lose?" names the turn and the card, and plays the turn as it was. (2026-12-24)
  Shown by `ending` "names the turn a wall was laid on the wrong block"; there in `lookback`. Today 5 tests in 1 file.
- **B27** E works the row and W is the wiki's, and all of a turn can be played by keys. (2026-12-24)
  Shown by `controls` "works the row on E, while Work is legal, and only then"; there in `fight`. Today 2 tests in 2 files.

## Rulings

- **R1** A click never spends: no press but on a button named as paying takes anything from her, and reading a marked word presses nothing. (2026-12-24; bugs of 12-22, 12-23, 12-24; LN539)
  Shown by `never-pays`, its two; the marked words of `phone-pages` go into it. Today 13 tests in 4 files.
- **R2** A later firing lands on what stands next. (LN447, LN458)
  Shown by `later-fires`, its one over every repeat effect; it stays under its name: the rules' list (`games/delve/test/KEPT.md`, ruling 11) relies on it. Today 3 tests in 2 files.
- **R3** A light leaves the block it lies on, and the seam says before Work whether it will be covered. (2026-12-10 (LN87), LN106, LN167)
  Shown by `preview-is-the-fight` "the face's words before Work agree with what stands on it after"; there in `light-leaves`, nine made one. Today 12 tests in 4 files.
- **R4** One count of the lights lit, at her plate, at 0 too. (LN444)
  Shown by `controls` "shows 0 lights lit before a light is set, and 1 once"; there in `lights-lit`. Today 4 tests in 2 files.
- **R5** Her gold stands on every page, and what a fight pays is a range before it and the true sum after. (LN294, LN443, LN540, LN541, ADDENDUM-12)
  Shown by `controls` "health, gold and ore on every page of a run" (there in `bar`) and `map-over` "is its range on every stop of the map" (there in `gold`). Today 9 tests in 4 files.
- **R6** The keepers' things are shown as they are taken, by picture, name and use, with no count. (LN470, LN481)
  Shown by `gave` "each keeper's thing on the reward and on the belt"; new, for four files. Today 5 tests in 4 files.
- **R7** No page but the map opens a fight, and a raise made on the map ends on the map. (2026-12-11 (LN117), 12-22, 12-23)
  Shown by `map-over`, the two of `one-way`; there in `one-way`. Today 3 tests in 2 files.
- **R8** A new run opens on a choice of cards and then its first fight, with no story before it. (LN109, LN122, LN123)
  Shown by `starts` "leads, taken or left, straight into the run's first fight"; there in `map-run`. Today 2 tests in 2 files.
- **R9** The map is the run's own, can be opened on every page of a run, and shows the kind and the pay of what lies ahead; the room she stands in is not shown as won. (LN22, LN46, LN162, BRIEF 5.27; 2026-12-23, 12-24 (two))
  Shown by `map-over` "has its stone and its key exactly where there is a map to open", "every stop by its kind and every path"; the second there in `run-page`. Today 14 tests in 4 files.
- **R10** The King comes in one of three ways, drawn as the run begins and the same on every map of it. (2026-12-24)
  Shown by `map-over` "is drawn as the run begins"; there in `king-comes`. Today 3 tests in 1 file.
- **R11** The Trader: four cards for one of hers of the same rarity, two of her own and three keepsakes for gold; what is bought is gone from the shelf. (LN28, LN538, LN539, BRIEF 5.103; 2026-12-12 (G2), 12-23)
  Shown by `gave` "four to trade, two to buy, three keepsakes, and each trade pays what it said"; new, a whole visit, for twelve of `trader`. Today 12 tests in 2 files.
- **R12** A card in the air shows every place that takes it. (2026-12-24)
  Shown by `hand-carried` "each block that takes it framed"; there in `picked-up`. Today 4 tests in 3 files.
- **R13** Any card shows its next level at a right click or a hold, and that moves no laid card. (L118, L143, ADDENDUM-12; 2026-12-12 (G2), 12-22)
  Shown by `shown-is-got` "every card with a next tier opens its raised face" and "moves no laid card"; there in `peek`. Today 26 tests in 4 files.
- **R14** A raised card has its pluses behind its name on every page. (2026-12-24)
  Shown by `shown-is-got` "stand behind its name on every page"; there in `pluses`. Today 4 tests in 1 file.
- **R15** An act's end gives health back, and the reward says how much. (BRIEF 5.101)
  Shown by `gave` "what the act's end gives back is what the reward says"; new, one for ten. Today 10 tests in 1 file.
- **R16** Every card says all it does, whole and in letters that can be read; a fight at rest keeps to its budget of words. (LN34; 2026-12-23, 12-24)
  Shown by `pages`, the one of `face-room` above, and "stay inside the budget of words at rest" on every page; the second there in `words-at-rest`. Today 35 tests in 11 files.
- **R17** Every control has a hint with words. (LN158, LN162)
  Shown by `controls` "anchors a tooltip with words"; there in `tips`. Today 12 tests in 6 files.
- **R18** The title has REGULAR, HARD and TUTORIAL; HARD over a saved run gives nothing up until a wager is taken; a boss can be tried and writes nothing. (2026-12-22, 12-23, 12-24)
  Shown by `starts` "has REGULAR, HARD and TUTORIAL", "opens by one press on HARD over a saved run too", "a run under way goes on as it was"; the third there in `boss-start`. Today 31 tests in 3 files.
- **R19** The game's name is read from its manifest wherever a player reads it. (LN670, LN671, ADDENDUM-18, ADDENDUM-19)
  Shown by `starts` "is read from the manifest"; there in `title`. Today 2 tests in 2 files.
- **R20** The tutorial goes board by board as each is solved, takes a wrong try back, and ends on the title. (2026-12-23, 12-24)
  Shown by `starts` "goes board by board" and "opens the same board again after a wrong try"; there in `lesson`. Today 7 tests in 1 file.
- **R21** The climb at a run's end is passed by the first press or key, and is not there with motion off. (2026-12-23)
  Shown by `ending` "is at the top at the first press or key"; there in `climb`. Today 4 tests in 1 file.
- **R22** KEEP THIS RUN stands on every ending; one press keeps the run and the same place opens it. (2026-12-24)
  Shown by `ending` "one press keeps it, and the same place opens it"; there in `keep-run`, twenty made four. Today 20 tests in 1 file.
- **R23** The last runs and the wins in a row stand on the title, and a loss says what it did to them. (2026-12-22)
  Shown by `ending` "says his wins in a row and marks his last runs"; there in `ran`. Today 2 tests in 1 file.
- **R24** A phone held upright is asked to turn, and nothing else is asked. (ADDENDUM-5)
  Shown by `phone-walk` "Turn the phone."; there in `turn-ask`. Today 6 tests in 2 files.
- **R25** The game is as loud as every other, each boss comes in with his own sound, and what happens once is heard once. (2026-12-23 (four), 12-24 (two))
  Shown by `audio` "is as loud as every game's" (there in `loudness`) and "what happens once is heard once, in every fight"; the second new, for `won`, `beats`, `gave`. Today 16 tests in 5 files.
- **R26** No picture is waited for longer than a blink. (2026-12-23)
  Shown by no test: `yard playable` names each page that changes in one frame (its part `sound`); the inner tests of `faces-ahead`, `grounds`, `offered`, `rock-ahead`, `stills-queue` go. Today 48 tests in 6 files.

## Promises

- **P1** What a laid card says is what the Work then does: each hit, each fire, each Guard, over the whole pool and every keepsake. (LN445, LN446, LN457, LN107; 2026-12-18, 12-22)
  Shown by `preview-is-the-fight` "over the whole pool, every keepsake and the statuses that change a hit"; it takes in Guard and ore, for `laid-counts`, `where-it-lies`, `lifts`. Today 61 tests in 11 files.
- **P2** Her tag is her health as her next turn starts, and the dark is named where it may take more. (2026-12-20 (ADDENDUM-13), 12-23, 12-24)
  Shown by `preview-is-the-fight` "is her health when her next turn starts"; there in `next-turn`, one over every fight, not one for each. Today 64 tests in 2 files.
- **P3** What the page says the next fight deals is what it deals. (2026-12-23)
  Shown by `preview-is-the-fight` "before every fight of a run that takes every card"; there in `found`. Today 5 tests in 1 file.
- **P4** The same keys give the same run, and what is told of a step ends on the state after it. (LN25; 2026-12-22)
  Shown by `leaves` "the replay ends where the fight is"; there in `folds`, one over every fight; `engine` "replay to the same state" goes into it. Today 67 tests in 3 files.
- **P5** A saved run opens in every later build as it was left, and plays on; one that names a card the game no longer has is refused in words. (2026-12-19 (ADDENDUM-10, ADDENDUM-12), 12-20 (ADDENDUM-15), 12-22)
  Shown by `saves` "opens as the player left it and plays on"; new, for eleven files; the oldest folder of saves, the newest and two between stay, of 32. Today 1018 tests in 11 files.
- **P6** UNDO gives back all of a stop but what showed her something new, on Regular as far as the last boss, and says where it leads. (2026-12-24 (three))
  Shown by `goes-back`, five of its six. Today 8 tests in 2 files.
- **P7** Every action the rules allow has its control on the page, and no page has one of another's. (LN469, LN480, LN491; 2026-12-12)
  Shown by `controls` "every legal action of every page has one control"; new, over every page of a run at a desk and on a phone, for 40 tests in 14 files. Today 52 tests in 14 files.
- **P8** The list of the draw pile never tells its order. (no date)
  Shown by `controls` "the draw pile's in no order a draw could be read from"; there in `rendered`. Today 1 test in 1 file.
- **P9** Every card, foe, keepsake and event has its name, words, picture, act and wiki page, and draws without a throw. (2026-12-12 (LN22), BRIEF 5.99)
  Shown by `pages` "every thing of the game is whole"; new, one over the pack, for 21 tests in 14 files. Today 79 tests in 14 files.
- **P10** No two things of the game are drawn alike. (LN108; 2026-12-12 (G2), 12-22, 12-24)
  Shown by `pages` "no two things have one drawing"; new, for seven files. Today 14 tests in 7 files.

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

## What is expected to stay

19 files, about 130 tests written:
`preview-is-the-fight` 10, `later-fires` 1, `shown-is-got` 11, `foe-words` 6, `saves` 5, `goes-back` 5, `never-pays` 6, `controls`
9, `hand-carried` 11, `leaves` 6, `phone-walk` 7, `map-over` 7, `gave` 9, `ending` 9, `starts` 8, `pages` 9, `wiki` 5, `repaint`
3, `audio` 3.
