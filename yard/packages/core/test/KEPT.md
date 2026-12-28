# What the tests of the engine keep

25 December 2026, the cleaning (docs/yard/TESTS.md): every real bug, every ruling and every promise of
`packages/core`, each on one line, with the test that shows it. What is on no line here goes.

- The engine serves every game. A line stands here when more than one game leans on it, or when it was a real bug.
  What one game alone asks for is that game's to show, and the end of this page says which game.
- Files are named without `.test.ts`. A test is named by how its title begins.
- The first game's rule book (rules 2 to 193) is played, rule by rule, by `packages/wiki/test/build` "holds every check
  it makes": each rule has a worked example, and the example runs on this engine. No rule is shown a second time here.
  Rules without an example (`packages/wiki/data/no-example.json`) that more than its own cards rest on are played in
  `run/days` (125, 145, 158, 187, 189 to 191), `run/stops` (144) and `unrelated-rolls` (129).

## Real bugs

| | What must stay true | When | Shown by |
|---|---|---|---|
| 1 | Trying a move changes nothing: a state shares nothing with its copies, not the cards out, not whose Bleeding it is. | 2026-12-04, 12-12, 12-13 | `steps` "%s, pressed at random"; `run/shop` "has cards %s that no fight pays" |
| 2 | Any game's turn can be ended, whatever a turn is made of there. | 2026-12-24 | `steps` "a turn is ended whatever" |
| 3 | The number on END TURN is what the press then takes, and each foe stands as it said. | 2026-12-23 | `end-of-turn`, all |
| 4 | What stands over a foe is what lands, before the blow and after it, and a move is shown as one that does nothing only where nothing of it does. | 2026-12-23, 12-24 | `engine/foe-rules` "says of a blow", "shows a move" |
| 5 | What a foe does after its blow is done before the next foe moves, and one that falls by it is gone for whatever comes next. | 2026-12-23, 12-25 | `engine/foe-rules` "has what its own rule", "a foe that one module's rule fells" |
| 6 | A foe that gets up again, or is let out, is the same one and is told as such. | 2026-12-22, 12-24 | `engine/foe-rules` "gets a fallen foe up as", "gets a fallen foe up with", "one a module lets out" |
| 7 | A foe that noise brings in as a turn starts comes in without an error. | 2026-12-22 | `engine/foe-rules` "the defining module may answer" |
| 8 | Every fight ends, also for a deck that can only fight: the last wave comes back a few times and no more. | 2026-12-09 | `engine/who-comes` "a fight ends for a deck" |
| 9 | Who comes in while the hand's hits still run is struck by none of them. | 2026-12-22 | `engine/who-comes` "is struck by none of them" |
| 10 | A choice that has to be made is asked as one, and lists no way out. | 2026-12-22 | `engine/choices` "that has to be made" |
| 11 | A run saved before a change opens and goes on, with a number for everything that has one now. | 2026-12-23 | `saves` "goes on %s", "goes on with a foe whose move is gone since", "is not opened where" |
| 12 | A scry that finds no new card still lets one order what is seen. | 2026-12-06 | `engine/choices` "a scry that finds no new card" |
| 13 | A day off that is shown as left can be taken. | 2026-12-22 | `run/days` "a day off that is shown as left" |
| 14 | What Hard takes or adds reaches the fights it names, a hard fight of ordinary foes too, and a fight without a step takes no harm from it. | 2026-12-10, 12-23 | `run/days` "leaves a fight without a step", "reaches the ordinary foes" |
| 15 | Money is whole, and the map says the sum that is then paid, with a keepsake that changes it too. | 2026-12-23 | `run/gold` "%s, with a keepsake that halves it too" |
| 16 | A keepsake or a rare card passed over is not laid out again while others are left, and no two with one drawback stand side by side. | 2026-12-22, 12-24 | `run/offered` "passed over at one boss", "stands beside none", "that is rare and was passed over" |
| 17 | A shop takes no card out that the deck cannot do without, nor the last one that hits (ruling 11, rule 126). | 2026-12-04, 12-12 | `run/shop` "takes no card out", "takes the last card that hits" |
| 18 | A page to raise cards on ends the day once nothing is left to raise, and one opened only to look leads back. | 2026-12-08, 12-14 | `run/stops` "to raise cards on ends", "goes back to its choices" |
| 19 | A card that only makes a thing is shown to a deck that can use the thing. | 2026-12-22 | `run/offered` "that only makes a thing is in", "that only makes a thing no card uses" |
| 20 | The shop sells what somebody can use: a card that hits, and a keepsake the purse can pay. | 2026-12-22, 12-24 | `run/shop` "sells a card that hits" |
| 21 | A keepsake that says it adds health adds it, one that names its acts comes in those alone, and one without words of its own is shown in its module's. | 2026-12-19, 12-22 | `run/offered` "that says it adds health", "that names its acts", "with no words of its own" |
| 22 | A lost fight counts in the last page as a won one does. | 2026-12-12 | `run/stops` "is there after a lost one" |
| 23 | A card lost for the run is in no later fight. | LN360 | `run/stops` "holds no card that was lost" |
| 24 | A run that opens in a fight goes into it, and only a later act's first stop waits. | 2026-12-23 | `run/map-says` "a run waits on its map", "is where every run" |
| 25 | A map counts only the hidden stops one can still reach. | 2026-12-11 | `run/map-says` "a map counts the hidden stops" |
| 26 | From next door one sees what a hidden room is, and it is that on going in, on a run saved before the rule too. | 2026-12-24 | `run/map-beside`, all |
| 27 | A room an act has to show comes early on every road, and the one met longest ago comes first. | 2026-12-24 | `run/map-early`, all |
| 28 | Who gives the first choice is met before the choice. | 2026-12-23 | `run/stops` "who gives the first choice" |
| 29 | A lead that tells one event does not tell it twice while others are left: not after it went cold, and not to who walks the street. | 2026-12-11 | `run/days` "a lead that tells one event" |
| 30 | What a step says it pays, it goes on saying until it has paid. | 2026-12-09 | `run/days` "says so until the case closes" |
| 31 | What a card or a foe's move is said to do is what it does: no "Deal 0 damage", no "up to" where all is taken, both numbers where one foe takes more than another, and what a condition stops is said apart. | 2026-12-06, 12-12 to 12-19, 12-27 | `words`, all |
| 32 | One choice moves no roll that has nothing to do with it. | 2026-12-03 | `unrelated-rolls`, all |
| 33 | A game whose folder names a client that is not there is refused by name. | 2026-12-08 | `manifest` "with %s is refused by name" |
| 34 | What a module makes likelier for a run, a card or a keepsake, comes that much more often. | 2026-12-23 | `run/offered` "a thing its module makes likelier" |
| 35 | A run saved by another build goes back the way it came: what a fight no longer keeps is gone from it, with other content and with the same. | 2026-12-25 | `saves` "of %s goes back the way it came" |

## Rulings

| | What was decided | Number or date | Shown by |
|---|---|---|---|
| 1 | Who comes in when others fall does not strike at once. | BRIEF 5.8 | `engine/who-comes` "who comes in as others fall" |
| 2 | A scry shows its cards at once and takes one answer: any order, any of them thrown away. | BRIEF 5.12 | `packages/wiki/test/build`, the examples of rules 85 to 90 |
| 3 | What lies ahead is said before one chooses: the boss, and which lead is a harder fight. | BRIEF 5.27 | `run/stops` "a board without a map says" |
| 4 | A shop has cards that no fight pays. | BRIEF 5.56; LN538 | `run/shop` "has cards %s that no fight pays" |
| 5 | A fight pays money from a range, and the page says the range. | BRIEF 5.56; LN540 | `run/gold` "%s, with a keepsake that halves it too" |
| 6 | Passing a card pays a little, and the page says exactly what. | BRIEF 5.95 | `run/offered` "passed over pays what the page says" |
| 7 | Every keepsake offered can be left. | 2026-12-22 | `run/offered` "offered (%s) can be left" |
| 8 | A harder way says what it pays before it is chosen. | LN46, LN117, LN118 | `run/map-says` "what a module pays for a hard fight", "what a module pays for a hard fight that is dealt on going in", "a prize of cards by their names" |
| 9 | The last boss of a run promises nothing, since nothing comes after him. | LN541 | `run/map-says` "an earlier act's boss pays" |
| 10 | The map is shown before each room, also where one way goes on. | LN676 | `run/map-says` "a run waits on its map" |
| 11 | A hard fight stands before the middle of an act, and the others after it, with a rest on the way. | LN729 | `run/map` "%s: on every map where it is asked" |
| 12 | A buy that leaves nothing to pay for leaves the shop, and an act the game gives is taken before going on. | LN318, LN319 | `run/shop` "is left by a buy"; `run/stops` "gives what it gives" |
| 13 | A day off can be looked at and left again, and looking changes nothing. | 2026-12-06 | `run/stops` "shows what going in shows"; `run/offered` "work on the deck among other things" |
| 14 | At a stop, what was bought or chosen can be taken back until she sets out for the next. | 2026-12-24 | `run/stops` "lets what was chosen there be taken back" |
| 15 | The map tells who waits at the end of an act, and it is one of several. | 2026-12-24 | `run/map-says` "names whom this run was dealt" |
| 16 | A deal is laid out for a run won on Hard, or lost late in it. | 2026-12-23 | `deals` "%s", "are told by the wall" |
| 17 | A game says in one sentence what it is. | LN12 | `manifest` "keeps the sentence of what the game is" |
| 18 | On Hard one who joins later never strikes in the turn he comes. | 2026-12-24 | `engine/who-comes` "who joins on Hard a turn sooner" |
| 19 | Days off are earned: none before the first lead of an act. A lead pays the card and the keepsake it says, and one gone sour no card. | 2026-12-04, ruling 22; rule 118 | `run/days` "no day off comes before an act's first lead" |

## Promises

| | What the engine promises | Since | Shown by |
|---|---|---|---|
| 1 | The same seed and the same presses give the same run, with the log on or off. | 2026-12-02 | `steps` "%s, pressed at random"; `packages/sim/test/tier0` for the first game |
| 2 | A step never changes what it is given, and a press that is refused changes nothing. | 2026-12-02 | `steps` "%s, pressed at random" |
| 3 | There is something to press until the run is over. | 2026-12-02 | `steps` "%s, pressed at random" |
| 4 | A saved run opens and goes on. | 2026-12-02 | `steps` "%s, pressed at random"; `saves` "a save of the schema before"; `run/map-says` "reads a run saved before"; `deals` "what is kept of them"; `run/map-beside` "in a save from before" |
| 5 | Nothing in the engine reads a clock, rolls outside the seed or counts in fractions. | 2026-12-02 | `determinism` "core reads no chance"; `steps` "%s, pressed at random" |
| 6 | The number on a card and the number over a foe are what lands. | 2026-12-13 | `foe-seams`, `engine/foe-rules` |
| 7 | A module says of each card whom it can be aimed at, and the page and the step both follow. | LN2066 | `engine/aim-card`, all |
| 8 | On a map every stop can be reached and leads to the last fight, no two paths cross, and each way has real choices. | 2026-12-08 | `run/map` "keeps every promise", "reaches every stop", "draws with no two paths crossing", "%s: on every map where it is asked", "a fight dealt as it is entered" |
| 9 | A pack that cannot be played is refused as a run starts, with every reason. | 2026-12-08 | `run/gold` "money no fight could pay"; `manifest` "a table of statuses"; `run/offered` "that only makes a thing no card uses" |
| 10 | An example of a rule that no longer agrees with the game is found. | 2026-12-08 | `examples`, all |
| 11 | What a module takes comes when it was said and is as much: health for a card dearer than her energy, the price of a way no road leads to, what follows the foes' moves, the turn of a foe that moves in hers. | 2026-12-23 | `engine/aim-card` "a card her module lets her pay for"; `run/stops` "that no road leads to"; `end-of-turn` "END TURN's number"; `engine/who-comes` "who comes for the next turn", "a foe that has made its move" |
| 12 | A list a card opens costs nothing until something of it is taken, and can be left. | 2026-12-24 | `engine/choices` "nothing is paid before", "the first one taken plays the card" |
| 13 | Every game of the repository names only what is there, and no tool takes one game for another. | 2026-12-08 | `manifest` "every game of the repository", "a tool says which game" |

## Marked, and not kept

- **The first game's own rules:** `run/calendar`, `run/kit`, `run/late-case`, `run/seam`, `run/tip`, `engine/water`,
  `engine/beat-open`, `engine/start-progress`, `pairs`, `scry`, `zones`, `hint` and the rest that went through the book. Their
  examples play them, `packages/content-noir/test` holds their order (`verify`, `verify-4a`), and the few that have no example
  are named above.
- **What one game alone asks for.** The game shows it, or finds it missing when it is played:
  Only Skating (`run/act-road`, `run/map-detours`, `run/map-things`, `run/first-run`), The Beast
  (`run/fence-trays`, `run/map-some`, `run/fight-offer`, `run/copy-of`, `run/relic-of`), Delve! (`run/fence-trade`,
  `engine/tick-credit` but for bug 1), Pelagic (`run/settings`, `run/one-form`, `run/fence-acts`), Mothlight
  (`run/map-sees`, `run/map-opens-fork`).
- **Words, tables and figures:** `text/render` but for bug 31, `text/as-clause`, `run/map-money-words`, `run/narration`, `damage`,
  `run/rewards` where it repeats odds and prices.
- **A stand-in tested in place of the engine:** what ran on `engine/fakes`, `ops/fakes` or `run/fakes`.
- **A module's hooks one by one** (`module-own`, `engine/module-verbs`, `engine/plays-acts`, `standing`): the
  contract holds them on its fixture (`packages/sim/test/contract`) and on every game (the gate's `mechanic.contract`).
