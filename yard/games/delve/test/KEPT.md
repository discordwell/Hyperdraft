# What the rule tests of Delve! keep

25 December 2026, step 1 of the cleaning (docs/yard/TESTS.md): every real bug, every ruling and every
promise, each on one line in a player's words, with the test that shows it. What is on no line here goes.

- Bugs of one class are one line. Files are named without `.test.ts`; `pool/` and `client/test/` are folders.
  A test is named by how its title begins.
- **To come** is a test that does not stand yet. It takes the place of the ones named after it, and those go
  only once it has been seen red with the old bug put back.
- `client/test/` is the pages' list. A line that names a test there relies on it, and it has to stay.

Six files are to come:

| File | What it plays |
|---|---|
| `as-shown` | whole fights in every room, on Regular and on Hard, with rows, levels and keepsakes drawn from the whole game: each turn is what the page showed before Work |
| `as-said` | the cards and keepsakes whose words were once untrue, one row each: what the words say is what the fight does |
| `foes` | what each foe asks (rulings 27 to 42), one case each, in a fight |
| `early-rows` | what a run opens with, against the first rooms and the first hard one |
| `saved` | a fight in every room, saved, stripped of what later versions added, opened and played on |
| `met` | many runs: every card, keepsake, foe, event and boss is met on one of them |

## Real bugs

| | What must stay true | When | Shown by |
|---|---|---|---|
| 1 | What the page shows before Work is what happens: the number over a foe, on a block and in its rule, every hit, whoever comes, and the health she loses. In the dark too, on Hard, with any Rise and any keepsake, and the page never stops with an error. | 2026-12-09, 12-18, 12-22, 12-23, 12-24; LN445, LN446, LN457 | `foe-blows` "before %s, whatever its Rise"; `client/test/preview-is-the-fight`; **to come** `as-shown`, for the turns played as shown in the files `foe-*`, `foes-*` and `pool/*`, `hard` "a move whose number is its foe's rule's" and `probes-r3` "R7: a wolf with Rise" |
| 2 | A foe's page says when each of its moves comes, and it comes then. | 2026-12-22 | `foe-puts` "%s: its page and its order say when" |
| 3 | What a stop says before the press is what it does: what digging takes from her, who goes ahead to the boss, and how heavy he will be there. | 2026-12-23, 12-24 | `dig-on` "adds up on the page to the health", "says what a blow is of every kind that may wait"; `noise-waits` "the page says what each who goes on makes of him"; `dig-events` "$key, act $act: the same with too little health" |
| 4 | Every fight ends, also for somebody who only waits, or only lays walls and Guard, or wakes somebody in every Work. | 2026-12-12, 12-24; LN30, LN55 | `stood-out`, its three tests, and **to come** there: one whose cards make noise in every Work, for `noise` "with only one who waited here standing" and "a wave of the fight's own still to come", and `ends` "LN55, the causes" |
| 5 | Whatever reaches every foe as a fight opens reaches whoever comes in later, whichever way he came. Ambush hits all who came in, and none who stood there from the start. | 2026-12-19, 12-22; BRIEF 5.51, LN466, LN476 | `late-arrival` "census: every keepsake of the pack", "a later wave, once the room is cleared", "none of those the fight began with" |
| 6 | What stands goes on at the level it was lifted to. | 2026-12-22 | `pool/lifted-stands` "every number of Mother Lode and a wall" |
| 7 | The card that fells the last foe still pays all it says. | 2026-12-12, 12-22 | `pool/last-blow` "every card of the pack, alone in its row" |
| 8 | Guard meets every hit, a snap and a blow from the dark among them. | 2026-12-09, 12-24; BRIEF 5.131 | `guard-in-the-dark` "${lit ?"; `probes-r3` "R5: a wolf in the dark" |
| 9 | No keepsake is laid out that can do nothing from there on, or nothing for the deck at hand. | 2026-12-22, 12-23 | `keepsake-offers` "at the Foreman's stop", "is one that names a card or a kind" |
| 10 | A keepsake passed over at one boss is not laid out by the next. | 2026-12-22 | `keepsake-offers` "is not among the next boss's three" |
| 11 | A card does what its words say, and so does a keepsake. | 2026-12-18 to 12-24; LN443, LN448, LN482 | `reminder-words` "each such card, laid alone, deals", "each such card, laid alone, leaves"; **to come** `as-said`, for `pool/edge` "Keld's Heirloom climbs when it digs", `pool/rules` "forgeStep (Keld's Heirloom)", `pool/mason` "under a Fold a Rampart gives Guard", `pool/hand` "a honed card climbs when it is thrown", `pool/lights-ore` "gives it once before a digger that digs nothing" and "in each place a hit from the dark deals 3 less", `pool/keepsakes` "close: Rope and Bell's ore", `pool/mason` "the rules' page says the count as the Work reads it" |
| 12 | A digging card is offered on the last block, and said to dig, exactly where Work would have it dig. | 2026-12-12 | `pool/lode` "in the caves a stone Deep Drill is offered" |
| 13 | No two things in the game have one name, and no two cards read alike. | 2026-12-23, 12-24 | `pack` "no foe is called what a card or a keepsake is"; `face-words` "says what the card counts as" |
| 14 | Every card can be read in a fight, at every metal. | 2026-12-22 | `words` "says its own words, every card of the pack" |
| 15 | What a step tells adds up to the state after it, so the page never shows a card, a number or a foe that is not there. | 2026-12-10, 12-12 | `game.soak` "greedy, ${difficulty}: every run ends"; `as-shown`, with keepsakes, for `pool/keepsakes` "a fight won holding Heavy Pack" |
| 16 | The log tells a hit before what it caused, and what a won or lost fight leaves undone after its last blow. | 2026-12-09, 12-20; LN523 | `log-order` "on real fights in each act with decks of walls", "on real fights in each act, Wren going down" |
| 17 | Where only one way goes on, the map still waits for the press. | 2026-12-19, 12-23 | `map` "waits on the map for the press" |
| 18 | Two runs one after the other do not meet the same middle fight. | 2026-12-23 | `map` "a run meets no middle fight the run before it met" |
| 19 | The forge raises for as long as the ore lasts, ore keeps its metal, and Rubble is never offered. | 2026-12-09, 12-10, 12-12; LN43 | `course` "promise 23 and 4.2", "LN43: a visit raises while the ore lasts"; `pack` "promise 23: the forge never offers to raise Rubble" |
| 20 | No event gives anything for nothing, a card least of all, and a card it asks for is one she took, named before she chooses. | 2026-12-19, 12-23; BRIEF 5.51, LN469, LN480 | `events` "no choice gives anything for nothing", "no act there adds a card to the deck for nothing", "a card given up is one she took" |
| 21 | One woken between fights stands in the next from its first turn, strikes from the second, and is gone once it is won. | 2026-12-22 | `noise-waits` "one woken between fights stands in the next fight" |
| 22 | A first hand is the shuffle's, not the same four cards each time, and holds no light that would light nothing. | 2026-12-11, 12-23; LN88, LN98 | `course` "promise 20: the first two built things the shuffle gave", "F3: a first hand on the meadow" |
| 23 | With a Fault Line a fallen foe's Cracks go to the next one, also to a foe who stands in no line. | 2026-12-22 | `pool/fault-line` "leaves them to a Crawler" |
| 24 | Ore shaken loose is heard after a Muffle. | 2026-12-22; LN563 | `pool/raise` "%s makes the noise after a Muffle" |
| 25 | Every card of the game can come to a run, by a reward, the trader, an event or the first deck. | 2026-12-09 | **to come** `met`, for `probes-r4` "R1: every kind is a reward's" |
| 26 | What a run opens with wins no fight by itself: not the first fight on turn one, not a hard one on turn two, not walls with nothing laid. | 2026-12-09, 12-22, 12-23, 12-24; BRIEF 5.142, LN32 | **to come** `early-rows`, for `first-minute` "the reference player never wins the first fight on turn 1", `pool/lamplight` "the first morning's pair", `pool/edge` "beside a stone Temper a stone Pick", `pool/given` "none of the three hits by itself", `work` "break: walls lifted by what stands" |
| 27 | A pair of the first morning does something from its first Work on. | 2026-12-24 | `pool/lamplight` "Light the Room gives the next card a level from its first Work" |
| 28 | Where a card does not fit, the game says why and names a place, and the place takes it. | 2026-12-11 | `probes-r10` "on courses with a thing standing" |
| 29 | In the text game a card, a row or a raise typed as the screen shows it is taken, and one card's name with another's number is not. | 2026-12-09, 12-10 | `probes-r4` "R5: the screen's example row is this hand's", "S34: a forge typed by its card's name"; `probes-r3` "a card named with another card's number" |
| 30 | A foe somebody steps in front of stays in the light for that turn. | 2026-12-22 | `course` "promise 21: a foe that another steps in front of" |
| 31 | A foe a light stops makes no move, and the log says so once, and of no other foe. | 2026-12-10 | `game` "a False Dawn on the meadow's wolves" |
| 32 | What stood there before this Work draws no snap. | 2026-12-09 | `first-minute` "a thing that stood before this Work strikes a foe" |
| 33 | The test player finds the plays a person finds: the Cairn first, and the card that lifts before the wall it lifts. Its search ends, on the longest course too. | 2026-12-10, 12-11, 12-12, 12-22; LN89, LN90, LN100 | `value` "LN89: with two Cairns and a Drive Home in hand"; `probes-r9` "R1: where it laid a wall, then Staircase"; `first-timer` "seed ${s}"; `wide-course.soak` "at fifteen blocks and fifteen cards" |
| 34 | No page names anybody of a later act before one has got there. | 2026-12-21, 12-23 | `wiki-exceptions` "is named by no term's page" |
| 35 | Where the wiki says that something cannot be done, it names every card that can. | 2026-12-21 | `wiki-exceptions` "%s names what its words" |
| 36 | The odds the wiki gives for a run are the ones runs have. | 2026-12-24 | `run-plan` "agrees with ten thousand runs" |
| 37 | The takes of one sound are equally loud, and no music sinks away where it starts again. | 2026-12-23 | `audio/audio` "the takes of a sound are as loud", "no bed falls 10 dB" |

## Rulings

| | What was decided | Number or date | Shown by |
|---|---|---|---|
| 1 | Hard leaves Act 1 as it is: no foe there has more health or hits harder. | BRIEF 5.23; LN43 | `hard` "are Regular's own in every fight of Act 1" |
| 2 | A harder fight pays more, and the way there says so before it is chosen. | BRIEF 5.24; LN45 | `map` "each way says what it pays before it is chosen" |
| 3 | No boss sits idle: each move of a boss or of a hard fight's foe hits or calls somebody. | BRIEF 5.24; LN45, LN54 | `act3` "every boss and elite move asks something" |
| 4 | Each thing a keeper gives takes one thing off the King, never a whole turn of his. | LN54 | `act3` "each keeper's thing takes one part off a turn" |
| 5 | There are three ways on, and hardly ever a choice between two of the same. | BRIEF 5.24; LN46 | `map` "the run pages offer three ways on most pages" |
| 6 | One count of the lights, the same for every card and on the page. Light the Room is a light itself and stays lit. | BRIEF 5.50; LN442, LN444, LN459 | `pool/lights-lit` "every foe is lit exactly when a light is lit", "fault 2: it is a light" |
| 7 | A wall beside a Lamp Niche carries a light for as long as it stands. | BRIEF 5.51; LN468 | `pool/lamplight` "Lamp Niche between two walls" |
| 8 | A card offered late comes near the level the deck has reached. | BRIEF 5.50; LN439, LN440, LN461 | `late-offers` "Act ${act}: every card a reward or the Trader offers" |
| 9 | Cards that start Cracks come at more than one rarity and reach more than the front foe, and a common one hits and cracks. | BRIEF 5.50, 5.51; LN452, LN453, LN460, LN465 | `pool/quarry` "starters of Cracks come at more than one rarity", "several commons start Cracks" |
| 10 | Every road's cards are offered to a deck without that road's main card. | BRIEF 5.51; LN464, LN477 | `pool/offers-untied` "every road's cards reach a deck without its scaler" |
| 11 | What fires twice does something both times, also when the first firing took the last ore. | BRIEF 5.50; LN447, LN458 | `client/test/later-fires` |
| 12 | The trader sells cards one finds nowhere else. | BRIEF 5.56; LN538 | `pool/trader` "never a fight's reward" |
| 13 | At the trader's a card of hers pays for one of the same rarity, which comes in the metal of the card given. | 2026-12-22 | `trade` "gives hers in the metal of the card given" |
| 14 | Nothing pays for staying in a fight: the dark draws in, and Pick Strap pays for a fight's first dig alone. | BRIEF 5.58; LN563 | `pool/draws-in` "shows three turns before it bites"; `pool/lode` "Pick Strap: a fight's first dig" |
| 15 | On the first morning she takes one of three pairs, a road's main card with one that feeds it. | BRIEF 5.95; LN122, LN334, LN362 | `pack` "promise 31: the run opens on the first morning" |
| 16 | An act has several bosses. One is drawn as the run begins, first the one not met yet, and the map shows him from the first step. | BRIEF 5.133; 2026-12-24 | `act-bosses` "ends on each of them in turn", "shows him on its map from the first step" |
| 17 | The tutorial can be done: the row each board shows does what the board asks, and an empty row does not. | BRIEF 5.147 | `lesson` "%s: the row it shows does what it asks" |
| 18 | No blow on Hard takes more than about half her full health past her walls unless it was told a full turn before. | 2026-12-22 | `hard` "in the Old Country, whose dark hides every move", "never take a full-health Wren" |
| 19 | On the first turn of a fight on Hard nothing she lays gets her killed. | 2026-12-22 | `hard` "%s leaves her standing" |
| 20 | Whoever comes into a fight is named before, and strikes nobody in the turn he comes. | 2026-12-22 to 12-24 | `comes-in` "does not strike in the turn he comes" |
| 21 | On Hard one more foe comes into nearly every room of Acts 2 and 3 but the bosses', and felling the first at once does not end the fight. | 2026-12-23, 12-24 | `hard-rooms` "is in every fight of Acts 2 and 3", "%s on Hard: a Work that fells the first" |
| 22 | On Hard, from the second turn, half of a blow in Acts 2 and 3 comes from behind: past every wall, and into her Guard. | 2026-12-23 | `behind` "in Acts 2 and 3 from the second turn" |
| 23 | After the boss of Act 2 on Hard she gets back only a part of what she has lost. | 2026-12-24 | `between-acts` "on Hard is half of what she has lost" |
| 24 | A night at the bunk is one of three: sleep, a raise without ore, or every copy of one card burned. | 2026-12-22, 12-23 | `bunk` "offers sleep, a raise of any card", "by the fire, takes every copy" |
| 25 | Who waits with the boss steps in on turn two, or as soon as the boss has lost half his health. | 2026-12-22, 12-23 | `noise-waits` "at half exactly he steps in" |
| 26 | Nobody tells a story in a fight, at a stop or at the trader's. | 2026-12-23 | `story` "opens and closes every fight of the three acts in silence" |
| 27 | The King takes the card that hurt most, and its block. | 2026-12-22 | **to come** `foes`, for `foe-king` "the Pick that hurt most and block 5" and `block-lies` |
| 28 | What falls in front of the King falls on him. | 2026-12-22 | **to come** `foes`, for `foe-king` "a Hall Miner felled goes over onto him" |
| 29 | At each notch of the King's health a Miner steps in front of him in the middle of her Work, onto the last block that has not fired. | 2026-12-22, 12-23 | **to come** `foes`, for `foe-king` "a hit past it brings a Hall Miner", "onto the last block the Work has yet to come to" |
| 30 | The King's staff stands on a block a turn before it strikes, and what stands there holds off its share. | 2026-12-23 | **to come** `foes`, for `foe-king` "what stands there holds off its share" |
| 31 | The King's house sets its feet on marked blocks. A wall there that holds one brings it down, and while it lies it kicks. | 2026-12-24 | **to come** `foes`, for `foe-kinghouse` "a wall that holds it has the house fall over", "a wall under the left foot that has more health" |
| 32 | The King in gold loses nothing to a small hit, and his blow is as hard as the gold left on him. | 2026-12-24 | **to come** `foes`, for `foe-kinggold` "each hit too small is said with its card", "on Hard strikes for 72" |
| 33 | The Badger digs in after his blow. The noise of her Works wakes him once there is enough of it, that of what stands included, and he comes up past her walls, weaker the longer he slept. | 2026-12-24 | **to come** `foes`, for `foe-badger` "strikes when her Work brings him down to a notch", "hears a thing that rings where it stands", "comes up weaker the longer he has slept", "comes up past her walls as he is woken" |
| 34 | The Shield-bearer's shield lies over half the course in the turn before his blow, and not all fight long. | 2026-12-22, 12-23 | **to come** `foes`, for `foe-bearer` "on Hard %s: covers the Work before his Bash" |
| 35 | The Great Digger goes under the block with the most health, breaks out right after it has fired, and the block wears his sign before. | 2026-12-23, 12-24 | **to come** `foes`, for `foe-delver` "opens with his Heave", "then comes up in her Work right after that block", "on Hard goes back down the hole" |
| 36 | A King's Miner in the Old Country digs under her thickest wall on turns two and four, and says so a turn before. | 2026-12-22 | **to come** `foes`, for `foe-household` "under the thickest, which does not meet his pick", "the turn before he says so" |
| 37 | The elder Mender on Hard gets the Shield-bearer up once, the moment he falls. | 2026-12-24 | **to come** `foes`, for `foe-tender` "has the Shield-bearer up the moment he falls", "each once" |
| 38 | With none of her lights lit the Lamp-thief on Hard takes her thickest wall, and she has every wall back as he falls. | 2026-12-24 | **to come** `foes`, for `foe-thief` "he takes her thickest wall from turn two", "every wall he took is in her hand" |
| 39 | The Climber on the Shell-Beast's back jumps at her as it falls, but not if something of hers hit him first in that Work. | 2026-12-24 | **to come** `foes`, for `foes-climber` "jumps at her past her walls as the Shell-Beast falls", "doesn't when something of hers has hit it before" |
| 40 | A standing wall takes the first hit of the Mason's Spear, and the second comes through. His jabs meet walls. | 2026-12-22 | **to come** `foes`, for `foes-maren` "strikes a wall with the first hit of his Spear" |
| 41 | The Toad's gas goes off into the Guard that is up by then, and past every wall. | 2026-12-24 | **to come** `foes`, for `foes-toad` "meets the Guard that is up by then" |
| 42 | The Great Tor's Hail falls past her walls, and Guard meets it. | 2026-12-23 | **to come** `foes`, for `foe-tor` "hails past her walls" |
| 43 | In An Old Tunnel the Root Gnawer comes while the rock still stands, and does nothing in the turn he comes. | 2026-12-23, 12-24 | `comes-in` (line 20), for `foe-gnawer` "comes up in An Old Tunnel while the rock still stands" |
| 44 | Under the deal where what she breaks is hers, a foe that another called joins no deck. | 2026-12-24 | `deal-rules` "a foe that another called joins no deck" |
| 45 | What one points at ticks, lower for a big one. Near death one hears breath and no heart. The harp plays at the stall. | 2026-12-23 | `audio/audio` "a foe, a stop or a block ticks", "near death one hears air", "the harp plays at a stall" |
| 46 | "Work" is the turn's act and nothing else, and no card is said to be worked. | BRIEF 5.50; LN449, LN450, LN451 | `pool/edge` "no card, rule or keepsake says 'worked'" |

## Promises

| | What the game promises | Number | Shown by |
|---|---|---|---|
| 1 | Every rule in the rule book is what happens: each has an example, and the example is played. | the plan's promises 1 to 30, 32 and 33 | `examples`, one test an example; `rules` "agrees with the game"; `promises` "each of them is named by a test" |
| 2 | Every answer the wiki gives to a question is true. | BRIEF 5.103 | `wiki-questions` "${page} ${id}" |
| 3 | A road is built on the way: rewards other than more of the same help the deck. | promise 34 | `pack` "promise 34: a road is built during the run" |
| 4 | Cracks take a foe's health as its turn starts, and its Guard does not stop them. | promise 35 | `pool/quarry` "promise 35" |
| 5 | Every light set in a fight counts, on the course and beside it. | promise 36 | `pool/counts` "promise 36"; ruling 6 |
| 6 | A Heaped Cairn with cards on it counts as more than one Cairn. | promise 37 | `pool/given` "promise 37" |
| 7 | Landslide throws every Cairn down for a hit each. | promise 38 | `pool/cairn` "promise 38" |
| 8 | No reward holds a card of the first deck, and a boss offers rares alone. | promises 39 and 40 | `pool/rules` "promise 39", "promise 40" |
| 9 | Every Ring Wall that stands counts. | promise 41 | `pool/roads` "promise 41" |
| 10 | A second level gained is worth at least as much as the first. | promise 4; 2026-12-12 | `work` "promise 4: a second gained tier" |
| 11 | The same start and the same presses give the same run. A step never changes what it was given. No card is lost, and there is always something to press. | 2026-12-08 | `game.soak`, both its tests, and **to come** there: one run played twice and compared, which no test does today; `contract.soak` "passes: the plan's two modules"; `packages/core/test/engine/step` "never mutates the state it is given" |
| 12 | A saved run opens and goes on, one from before a change too. | 2026-12-22 | **to come** `saved`, for the 29 tests in 20 files of a run saved in one state or before one rule |
| 13 | No run stands still, on Regular or on Hard, for a careless player or a strong one. | 2026-12-08 | `game.soak`; bug 4 |
| 14 | Nothing in the game is out of reach: every foe, event, boss, card and keepsake is met on some run. | 2026-12-22 | **to come** `met`, for `events` "which event stands there is drawn at random", `pool/contract`, and the lists in `act1`, `act2`, `act3` and `pack` |
| 15 | A run under a deal starts and plays by that deal's rule. | 2026-12-22 | `deals` "$name plays the pack its file sets"; `deal-rules`, one test a deal |
| 16 | The last page tells the way she went, stop by stop. | 2026-12-23 | `dug` "holds every stop of every act once" |
| 17 | Whatever happens in a fight has its sound, and every piece of music is free to use and names who made it. | 2026-12-11 | `audio/audio` "every engine event kind has a cue", "every bed is CC0" |

## Marked, and not kept

Tests with a mark that is none by the rules of the cleaning, so that nobody looks for them in vain.

- **A figure that was turned:** `act1` "strikes no harder together", `foe-geode` "loses more for an ore that a hit
  knocks out", `foes-eel` "is 8 a block", `game` "the caves' dark", `pool/where-it-lies` "what is laid on block 4",
  `act1` "the Leaning Stones", `foes-hod`, `first-turn` and `hard-rooms` where they name a turn or a health, `kit`, `plain-pay` (its rule is an example's).
- **A word that was changed** (BRIEF 5.65: one source, no scan): the name of the mountain (LN671), the words of cards, rules and refusals in `course`, `words`, `probes-r2` to `probes-r10`, `pool/edge`,
  `pool/roads`, `pool/noise`, `foe-household` "the block his pick lies in is shut", `events` "says one short sentence".
- **A measure that has been read:** `forks`, `variants`, `first-minute` and its soak, `scales`, `runs`. Every fork is closed.
- **What the test player thinks a thing is worth:** `value`, `pilot`, `pool/leaf`, `foes-value`, `drafter-takes`, but for bug 33.
- **A mistake planted to prove a test:** the 104 tests that begin with `break:`, and `course-check`.
- **How often something is worked out:** `keepsake-offers` "offers after the first go through the game's cards no more",
  "a dug event looks for a keepsake once". Were it to come back, whole runs would take twelve times as long.
