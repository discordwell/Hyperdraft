# What the rule tests of Delve! keep

25 December 2026, the cleaning (docs/yard/TESTS.md): every real bug, every ruling and every
promise, each on one line in a player's words, with the test that shows it. What is on no line here goes.

- Bugs of one class are one line. Files are named without `.test.ts`; `client/test/` is a folder.
  A test is named by how its title begins, an example and a wiki's proof by its id. The examples are the rule book's
  (`examples/`), played by `rules`; the proofs are the wiki's (`test/questions/`), played by `wiki-questions`.
- `client/test/` is the pages' list. A line that names a test there relies on it, and it has to stay.

## Real bugs

| | What must stay true | When | Shown by |
|---|---|---|---|
| 1 | What the page shows before Work is what happens: the number over a foe, on a block and in its rule, every hit, whoever comes, and the health she loses. In the dark too, on Hard, with any Rise and any keepsake, and the page never stops with an error. | 2026-12-09, 12-18, 12-22, 12-23, 12-24; LN445, LN446, LN457 | `as-shown` "Act %i on %s", "every move of every foe"; `foes` "30:"; `client/test/preview-is-the-fight` |
| 2 | A foe's page says when each of its moves comes, and it comes then. | 2026-12-22 | `wiki` "%s: its page and its order say when" |
| 3 | What a stop says before the press is what it does: what digging takes from her, who goes ahead to the boss, how heavy he will be there, and how hard he hits. | 2026-12-23, 12-24 | `stops` "$key, act $act: each swing and the way out", "dig on, act %i", "a Work that wakes somebody as it wins" |
| 4 | Every fight ends, also for somebody who only waits, or only lays walls and Guard; and every Work ends, whatever has her cards go again. | 2026-12-12, 12-24; LN30, LN55 | `stood-out`, both its tests; `cards` "ends, whatever has it activate again"; `game.soak` "a careless player's runs" |
| 5 | Whatever reaches every foe as a fight opens reaches whoever comes in later, whichever way he came. Ambush hits all who came in, and none who stood there from the start. | 2026-12-19, 12-22; BRIEF 5.51, LN466, LN476 | `cards` "each that gives every foe something as a fight opens", "Ambush hits every foe that came in this fight" |
| 6 | What stands goes on at the level it was lifted to. | 2026-12-22 | `cards` "goes on, where it stands, at the level it was lifted to" |
| 7 | The card that fells the last foe still pays all it says. | 2026-12-12, 12-22 | `cards` "pays the run for the last foe of a fight" |
| 8 | Guard meets every hit, a snap and a blow from the dark among them. | 2026-12-09, 12-24; BRIEF 5.131 | `rules`, the examples `snap`, `unlit-strike`; `wiki-questions`, the proofs `guard-in-the-dark`, `guard-reach` |
| 9 | No keepsake is laid out that can do nothing from there on, or nothing for the deck at hand. Of the two a hard fight lays out, one has a use. | 2026-12-22, 12-23 | `offers` "can still do something in what is left of the run", "has a use for the deck at hand" |
| 10 | A keepsake passed over at one boss is not laid out by the next. | 2026-12-22 | `offers` "by a boss is none that the boss before laid out" |
| 11 | A card does what its words say, and so does a keepsake. | 2026-12-18 to 12-26; LN443, LN448, LN482 | `cards` "hits whom its words say for what they say"; the rest of `cards`, one test a card or keepsake; `deals` "a foe whose wall the others break" |
| 12 | A digging card is offered on the last block, and said to dig, exactly where Work would have it dig. | 2026-12-12 | `cards` "is offered on the last block exactly where it would dig there" |
| 13 | No two things in the game have one name, and no two cards read alike. | 2026-12-23, 12-24 | `cards` "shares its name with no keepsake and no foe" |
| 14 | Every card can be read in a fight, at every metal. | 2026-12-22 | `cards` "is read in the hand of a fight at every level" |
| 15 | What a step tells adds up to the state after it, so the page never shows a card, a number or a foe that is not there. | 2026-12-10, 12-12 | `game.soak` "every card, keepsake, foe"; `as-shown`, with keepsakes |
| 16 | The log tells a hit before what it caused, what a won or lost fight leaves undone after its last blow, and a card that does nothing for want of ore. | 2026-12-09, 12-20, 12-22; LN35, LN523 | `log` "tells a foe's hit before what it does to a wall", "tells why a fight ended", "says so of a card that does nothing" |
| 17 | Where only one way goes on, the map still waits for the press. | 2026-12-19, 12-23 | `stops` "waits for the press where only one way goes on" |
| 18 | Two runs one after the other do not meet the same middle fight. | 2026-12-23 | `stops` "holds no middle fight the run before met" |
| 19 | The forge raises for as long as the ore lasts, ore keeps its metal, and Rubble is never offered. | 2026-12-09, 12-10, 12-12; LN43 | `stops` "the forge and the Rest raise any card but Rubble"; `rules`, the examples `forge-raise`, `forge-free`; `wiki-questions`, the proof `forge-metals` |
| 20 | No event gives anything for nothing, a card least of all, and a card it asks for is one she took, named before she chooses. | 2026-12-19, 12-23; BRIEF 5.51, LN469, LN480 | `stops` "an Event gives nothing for nothing"; `wiki-questions`, the proof `tinker-takes` |
| 21 | One woken between fights stands in the next from its first turn, strikes from the second, and is gone once it is won. | 2026-12-22 | `wiki-questions`, the proof `second-one-wakes` |
| 22 | A first hand is the shuffle's, not the same four cards each time, and holds no light that would light nothing. | 2026-12-11, 12-23; LN88, LN98 | `rules`, the examples `first-hand`, `first-hand-shuffle` |
| 23 | With a Fault Line a fallen foe's Cracks go to the next one, also to a foe who stands in no line. | 2026-12-22 | `cards` "Fault Line leaves a fallen foe's Cracks" |
| 24 | Ore shaken loose is heard after a Muffle. | 2026-12-22; LN563 | `wiki-questions`, the proof `muffled-loose-ore` |
| 25 | Every card of the game can come to a run, by a reward, the trader, an event or the first deck. | 2026-12-09 | `game.soak` "every card, keepsake, foe" |
| 26 | What a run opens with wins no fight by itself: not the first fight on turn one, and not walls with nothing laid. | 2026-12-09, 12-22, 12-23, 12-24; BRIEF 5.142, LN32 | `players` "wins no first fight on turn one", "walls hit nobody" |
| 27 | A pair of the first morning does something from its first Work on. | 2026-12-24 | `rules`, the example `light-room` |
| 28 | Where a card does not fit, the game says why and names a place, and the place takes it. | 2026-12-11 | `log` "names, for a card that does not fit, a place" |
| 29 | In the text game a card, a row or a raise typed as the screen shows it is taken, and one card's name with another's number is not. | 2026-12-09, 12-10 | `log` "takes the row its screen gives as an example" |
| 30 | A foe somebody steps in front of stays in the light for that turn. | 2026-12-22 | `cards` "one that another steps in front of stays in the light" |
| 31 | A foe a light stops makes no move, and the log says so once, and of no other foe. | 2026-12-10 | `cards` "one a False Dawn stops" |
| 32 | What stood there before this Work draws no snap. | 2026-12-09 | `cards` "one that snaps does so" |
| 33 | The test players find the plays a person finds: the Cairn first, and the card that lifts before the wall it lifts. The one who stands for a first-timer lays the hand as it was dealt. | 2026-12-10, 12-11, 12-12, 12-22; LN89, LN90, LN100 | `players` "lays the Cairns first", "lays Staircase before the wall it lifts", "the first-time player" |
| 34 | No page names anybody of a later act before one has got there, a hint and the plan of an act neither. | 2026-12-21, 12-23, 12-24 | `wiki` "no term's page", "no hint for a player's first runs" |
| 35 | Where the wiki says that something cannot be done, it names every card that can. | 2026-12-21 | `wiki` "%s names each card and keepsake" |
| 36 | The odds the wiki gives for a run are the ones runs have. | 2026-12-24 | `wiki` "the plan of a run agrees" |
| 37 | The takes of one sound are equally loud, and no music sinks away where it starts again. | 2026-12-23 | `audio/audio` "the takes of a sound are as loud", "no bed falls 10 dB" |
| 38 | The map says who waits in each hard room, and he is who is met there. | 2026-12-23 | `stops` "says who waits in each hard room" |
| 39 | The trader's stall stays open after the last thing the gold reaches, until she leaves. | 2026-12-20 | `offers` "the Trader's stall stays open" |
| 40 | Who counts the cards that dig counts none that only shakes ore loose, or brings more of it. | 2026-12-25 | `foes` "the Foreman counts a card that only shakes ore loose" |
| 41 | What is a Cairn, a wall or a dig is one for every card and keepsake, however it came to be one. A second Ring Wall is one more wall. | 2026-12-26; BRIEF 5.180 | `cards` "a wall that is a Cairn", "a Prospector's Lamp adds as much", "Put It Back gives Guard"; `rules`, the example `fold-two`; `wiki-questions`, the proofs `capstone-where`, `two-folds` |
| 42 | The biggest Work of a run counts what its hits take and what the foes' Cracks then take before they move. | 2026-12-28 | `cards` "counts what a Work's hits take" |

## Rulings

| | What was decided | Number or date | Shown by |
|---|---|---|---|
| 1 | On Hard nobody in Act 1 hits harder than on Regular, in a hard fight and the boss's neither; only the foes of those two have somewhat more health. | BRIEF 5.23; LN43; 2026-12-22 | `hard` "nobody in Act 1 hits harder"; `wiki-questions`, the proof `hard-act-one` |
| 2 | A harder fight pays more, and the way there says so before it is chosen. | BRIEF 5.24; LN45 | `stops` "says what each way pays" |
| 3 | No boss sits idle: each move of a boss or of a hard fight's foe hits or calls somebody, and the first that does comes within two turns, in every act. | BRIEF 5.24; LN45, LN54, LN74 | `hard` "or somebody he calls comes in", "or somebody he calls comes within" |
| 4 | Each thing a keeper gives takes one thing off the King, never a whole turn of his. | LN54 | `hard` "%s takes one part off him" |
| 5 | There are three ways on, and hardly ever a choice between two of the same. | BRIEF 5.24; LN46 | `stops` "offers three ways on" |
| 6 | One count of the lights, the same for every card and on the page. Light the Room is a light itself and stays lit. | BRIEF 5.50; LN442, LN444, LN459 | `wiki-questions`, the proof `how-many-lights`; `rules`, the example `light-room` |
| 7 | A wall beside a Lamp Niche carries a light for as long as it stands. | BRIEF 5.51; LN468 | `cards` "Lamp Niche between two walls" |
| 8 | A card offered late comes near the level the deck has reached, one an Event gives too. | BRIEF 5.50; LN439, LN440, LN461 | `offers` "comes later in the run at a higher level"; `stops` "an Event gives nothing for nothing" |
| 9 | Cards that start Cracks come at more than one rarity and reach more than the front foe, and a common one hits and cracks. | BRIEF 5.50, 5.51; LN452, LN453, LN460, LN465 | `cards` "starts Cracks at every rarity" |
| 10 | Every road's cards are offered to a deck without that road's main card. | BRIEF 5.51; LN464, LN477 | `offers` "may be any of every road's" |
| 11 | What fires twice does something both times, also when the first firing took the last ore. | BRIEF 5.50; LN447, LN458 | `client/test/later-fires` |
| 12 | The trader sells cards one finds nowhere else. | BRIEF 5.56; LN538 | `offers` "is the Trader's own" |
| 13 | At the trader's a card of hers pays for one of the same rarity, which comes in the metal of the card given. | 2026-12-22 | `wiki-questions`, the proof `shop-gives` |
| 14 | Nothing pays for staying in a fight: the dark draws in, and Pick Strap pays for a fight's first dig alone. | BRIEF 5.58; LN563 | `cards` "Pick Strap pays for a fight's first dig alone"; `rules`, the example `draws-in`; `wiki-questions`, the proof `wait-behind-walls` |
| 15 | On the first morning she takes one of three pairs, a road's main card with one that feeds it. | BRIEF 5.95; LN122, LN334, LN362 | `promises` "promise 31"; `wiki-questions`, the proof `first-pair` |
| 16 | An act has several bosses. One is drawn as the run begins, first the one not met yet, and the map shows him from the first step. | BRIEF 5.133; 2026-12-24 | `stops` "shows from its first step the boss"; `wiki-questions`, the proof `same-boss` |
| 17 | The tutorial can be done: the row each board shows does what the board asks, and an empty row does not. | BRIEF 5.147 | `stops` "%s: the row it shows does what it asks" |
| 18 | No blow on Hard takes more than about half her full health past her walls unless it was told a full turn before. | 2026-12-22 | `hard` "takes no more than about half", "leaves a full-health Wren standing" |
| 19 | On the first turn of a fight on Hard nothing she lays gets her killed. | 2026-12-22 | `hard` "%s: the first turn leaves her standing" |
| 20 | Whoever comes into a fight is named before, and strikes nobody in the turn he comes. One named a turn before may, but on Hard not for 25 or more past her walls, the Ravine's Climber aside. | 2026-12-22 to 12-24 | `hard` "is never struck in the turn he comes"; `wiki-questions`, the proof `just-in-hits` |
| 21 | On Hard one more foe comes into nearly every room of Acts 2 and 3 but the bosses', and felling the first at once does not end the fight. | 2026-12-23, 12-24 | `hard` "one more foe comes into nearly every room" |
| 22 | On Hard, from the second turn, half of a blow in Acts 2 and 3 comes from behind: past every wall, and into her Guard. | 2026-12-23 | `rules`, the example `behind`; `wiki-questions`, the proof `behind-stops` |
| 23 | After the boss of Act 2 on Hard she gets back only a part of what she has lost. | 2026-12-24 | `stops` "after a boss of Act 2" |
| 24 | A night at the bunk is one of three: sleep, a raise without ore, or every copy of one card burned. | 2026-12-22, 12-23 | `stops` "a night at the Rest is one of three"; `wiki-questions`, the proofs `burn-the-same-level`, `raise-one-copy`, `lose-a-card` |
| 25 | Who waits with the boss steps in on turn two, or as soon as the boss has lost half his health. | 2026-12-22, 12-23 | `rules`, the examples `noise-waits`, `noise-waits-half` |
| 26 | Nobody tells a story in a fight, at a stop or at the trader's. | 2026-12-23 | `stops` "nobody tells a story" |
| 27 | The King takes the card that hurt most, and its block. | 2026-12-22 | `foes` "27:" |
| 28 | What falls in front of the King falls on him. | 2026-12-22 | `foes` "28:" |
| 29 | At each notch of the King's health a Miner steps in front of him in the middle of her Work, onto the last block that has not fired. Whichever way he comes, he strikes back there at the card that brought him to it, past her walls, and her Guard so far meets it. | 2026-12-22, 12-23, 12-28 | `foes` "29:", "strikes back at once" |
| 30 | The King's staff stands on a block a turn before it strikes, and what stands there holds off its share. | 2026-12-23 | `wiki-questions`, the proof `king-staff` |
| 31 | The King's house sets its feet on marked blocks. A wall there that holds one brings it down, and while it lies it kicks. | 2026-12-24 | `wiki-questions`, the proofs `house-wall-breaks`, `house-kicks` |
| 32 | The King in gold loses nothing to a small hit, and his blow is as hard as the gold left on him. | 2026-12-24 | `foes` "32:" |
| 33 | The Badger digs in after his blow. The noise of her Works wakes him once there is enough of it, that of what stands included, and he comes up past her walls, weaker the longer he slept. | 2026-12-24 | `foes`, the three tests that begin with 33 |
| 34 | The Shield-bearer's shield lies over half the course in the turn before his blow, and not all fight long. | 2026-12-22, 12-23 | `foes` "34:" |
| 35 | The Great Digger goes under the block with the most health, breaks out right after it has fired, and the block wears his sign before. | 2026-12-23, 12-24 | `foes` "35:" |
| 36 | A King's Miner in the King's Country digs under her thickest wall on turns two and four, and says so a turn before. | 2026-12-22 | `foes` "36:" |
| 37 | The elder Mender on Hard gets the Shield-bearer up once, the moment he falls. | 2026-12-24 | `foes` "37:" |
| 38 | With none of her lights lit the Lamp-thief on Hard takes her thickest wall, and she has every wall back as he falls. | 2026-12-24 | `foes` "38:" |
| 39 | The Climber on the Shell-Beast's back jumps at her as it falls, but not if something of hers hit him first in that Work. | 2026-12-24 | `foes` "39:" |
| 40 | A standing wall takes the first hit of the Mason's Spear, and the second comes through. His jabs meet walls. | 2026-12-22 | `foes` "40:" |
| 41 | The Toad's gas goes off into the Guard that is up by then, and past every wall. | 2026-12-24 | `foes` "41:" |
| 42 | The Great Tor's Hail falls past her walls, and Guard meets it. | 2026-12-23 | `wiki-questions`, the proof `tor-past-walls` |
| 43 | In An Old Tunnel the Root Gnawer comes while the rock still stands, and does nothing in the turn he comes. | 2026-12-23, 12-24 | `hard` "in An Old Tunnel" |
| 44 | Under the deal where what she breaks is hers, a foe that another called joins no deck. | 2026-12-24 | `deals` "You Broke It, You Keep It: a foe that another called" |
| 45 | What one points at ticks, lower for a big one. Near death one hears breath and no heart. The harp plays at the stall. | 2026-12-23 | `audio/audio` "a foe, a stop or a block ticks", "near death one hears air", "the harp plays at a stall" |
| 46 | "Work" is the turn's act and nothing else, and no card is said to be worked. | BRIEF 5.50; LN449, LN450, LN451 | `cards` "says 'Work' for the turn's act" |
| 47 | A keepsake with a price of its own is never given unseen, by an Event or a dig: she can always leave it. | BRIEF 5.104 | `offers` "is never one with a price of its own" |
| 48 | An Event has two or three choices, and one of them is to walk on. | LN469 | `stops` "an Event gives nothing for nothing" |
| 49 | Which keepers' things she has at the King is a road she picks: the map marks each fight that gives one, it is hers as the fight is won, and some road leads to him with one at most. | LN54, LN325 | `stops` "names each fight that gives a keeper's thing" |
| 50 | In three rooms the second foes come by turn three, though the first still stand. | 2026-12-22 | `hard` "in %s the second foes come by turn three" |
| 51 | A great find may come early: no card and no keepsake waits for a later act. | 2026-12-27 | `offers` "may be anything in every act" |
| 52 | What lies on a block goes with it when the King takes it, and stays where it is when the Mason pushes the row. | 2026-12-24 | `foes` "52:" |
| 53 | What the game puts on the player can be paid off by everybody: a Rubble is laid on a block like any card, does nothing there and is gone for that fight. | BRIEF 5.202 | `wiki-questions`, the proof `rubble-stays` |

## Promises

| | What the game promises | Number | Shown by |
|---|---|---|---|
| 1 | Every rule in the rule book is what happens: each has an example, and the example is played. | the plan's promises 1 to 30, 32 and 33 | `rules` "the rule book agrees with the game", "%s", one test an example |
| 2 | Every answer the wiki gives to a question is true. | BRIEF 5.103 | `wiki-questions` "${page} ${id}" |
| 3 | A road is built on the way: rewards other than more of the same help the deck. | promise 34 | no test yet: `promises` "promise 34" is a todo |
| 4 | Cracks take a foe's health as its turn starts, and its Guard does not stop them. | promise 35 | `promises` "promise 35" |
| 5 | Every light set in a fight counts, on the course and beside it. | promise 36 | `wiki-questions`, the proof `how-many-lights` |
| 6 | A Heaped Cairn with cards on it counts as more than one Cairn. | promise 37 | `wiki-questions`, the proof `heaped-what` |
| 7 | Landslide throws every Cairn that stands down, for a hit each, and frees their blocks. | promise 38 | `promises` "promise 38" |
| 8 | No reward holds a card of the first deck, and a boss offers rares alone. | promises 39 and 40 | `promises` "promise 39", "promise 40" |
| 9 | The course has no top: each Set a Prop always adds its blocks. | promise 41 | `promises` "promise 41" |
| 10 | A second level gained is worth at least as much as the first. | promise 4; 2026-12-12 | `promises` "promise 4:" |
| 11 | The same start and the same presses give the same run. A step never changes what it was given. No card is lost, and there is always something to press. | 2026-12-08 | `game.soak` "the same start and the same presses", "every card, keepsake, foe"; `packages/core/test/steps` "%s, pressed at random" |
| 12 | A saved run opens and goes on, one from before a change too. | 2026-12-22 | `game.soak` "every card, keepsake, foe" |
| 13 | No run stands still, on Regular or on Hard, for a careless player or a strong one. | 2026-12-08 | `game.soak` "a careless player's runs"; bug 4 |
| 14 | Nothing in the game is out of reach: every foe, event, boss, card and keepsake is met on some run, and every block of a dig that holds something can be dug out. | 2026-12-22 | `game.soak` "every card, keepsake, foe"; `stops` "lets her dig out every block" |
| 15 | A run under a deal starts and plays by that deal's rule. | 2026-12-22 | `deals` "a run under $name says so", and those that name a deal, one test a deal; `game.soak` "a run under %s goes to its end" |
| 16 | The last page tells the way she went, stop by stop. | 2026-12-23 | `stops` "is told on its last page stop by stop" |
| 17 | Whatever happens in a fight has its sound, and every piece of music is free to use and names who made it. | 2026-12-11 | `audio/audio` "every engine event kind has a cue", "every bed is CC0" |

## Marked, and not kept

Tests with a mark that is none by the rules of the cleaning. They are gone, and named so that nobody looks for them in vain.

- **A figure that was turned:** `act1` "strikes no harder together", `foe-geode` "loses more for an ore that a hit
  knocks out", `foes-eel` "is 8 a block", `game` "the caves' dark", `pool/where-it-lies` "what is laid on block 4",
  `act1` "the Leaning Stones" and "opens no run on Hard on the wolves", `foes-hod`, `first-turn` and `hard-rooms` where they name a turn or a health, `kit`, `plain-pay` (its rule is an example's).
- **A word that was changed** (BRIEF 5.65: one source, no scan): the name of the mountain (LN671), the words of cards, rules and refusals in `course`, `words`, `probes-r2` to `probes-r10`, `pool/edge`,
  `pool/roads`, `pool/noise`, `foe-household` "the block his pick lies in is shut", `events` "says one short sentence".
- **A measure that has been read:** `forks`, `variants`, `first-minute` and its soak, `scales`, `runs`. Every fork is closed.
- **What the test player thinks a thing is worth:** `value`, `pilot`, `pool/leaf`, `foes-value`, `drafter-takes`, but for bug 33.
- **A mistake planted to prove a test:** the 104 tests that begin with `break:`, and `course-check`.
- **How often something is worked out:** `keepsake-offers` "offers after the first go through the game's cards no more",
  "a dug event looks for a keepsake once". Were it to come back, whole runs would take twelve times as long.
- **One who wakes somebody in every Work** (2026-12-12, once under bug 4): a fight's noise wakes one foe and no more since
  2026-12-22, so there is no fight left that such a player could stand out. With the old rules put back, one by one, a player
  of walls that ring and give Cracks still ended every fight.
- **What a machine cannot do in time:** the search on fifteen blocks and fifteen cards (`wide-course.soak`): it held the
  search of `packages/sim`, for a course no fight of the game has.
- **What the gate runs by itself:** `contract.soak`, the check `mechanic.contract` of the gate.
