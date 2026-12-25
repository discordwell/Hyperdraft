# What the tests of the engine keep

25 December 2026, the cleaning (docs/yard/TESTS.md): every real bug, every ruling and every promise of
`packages/core`, each on one line, with the test that shows it. What is on no line here goes.

- The engine serves every game. A line stands here when more than one game leans on it, or when it was a real bug.
  What one game alone asks for is that game's to show, and the end of this page says which game.
- Files are named without `.test.ts`. A test is named by how its title begins.
- The first game's rule book (rules 2 to 193) is played, rule by rule, by `packages/wiki/test/build` "holds every check
  it makes": each rule has a worked example, and the example runs on this engine. No rule is shown a second time here.

## Real bugs

| | What must stay true | When | Shown by |
|---|---|---|---|
| 1 | Trying a move changes nothing: a state shares nothing with its copies, not the cards out, not whose Bleeding it is. | 2026-12-04, 12-12, 12-13 | `engine/step` "a copy shares", `engine/tick-credit` "is credited to no card" |
| 2 | Any game's turn can be ended, whatever a turn is made of there. | 2026-12-24 | `engine/turn` "ends on another game's payload" |
| 3 | The number on END TURN is what the press then takes, and each foe stands as it said. | 2026-12-23 | `end-of-turn`, all |
| 4 | What stands over a foe is what lands, before the blow and after it, and a move is shown as one that does nothing only where nothing of it does. | 2026-12-23, 12-24 | `engine/foe-rules` "says of a blow", "shows a move" |
| 5 | What a foe does after its blow is done before the next foe moves, and one that falls by it is gone for whatever comes next. | 2026-12-23, 12-25 | `engine/foe-rules` "has what its own rule", "a foe that one module's rule fells" |
| 6 | A foe that gets up again, or is let out, is the same one and is told as such. | 2026-12-22, 12-24 | `engine/foe-rules` "gets a fallen foe up", "one a module lets out" |
| 7 | A foe that noise brings in as a turn starts comes in without an error. | 2026-12-22 | `engine/foe-rules` "the defining module may answer" |
| 8 | Every fight ends, also for a deck that can only fight: the last wave comes back a few times and no more. | 2026-12-09 | `engine/waves-182` |
| 9 | Who comes in while the hand's hits still run is struck by none of them. | 2026-12-22 | `engine/waves-after-turn-end` |
| 10 | A choice that has to be made is asked as one, and lists no way out. | 2026-12-22 | `module-own` "asks for a card and takes no refusal" |
| 11 | A run saved before a change opens and goes on, with a number for everything that has one now. | 2026-12-23 | `module-own` "is given the number its fight lacks" |
| 12 | A scry that finds no new card still lets one order what is seen. | 2026-12-06 | `scry` "rule 86: a scry that finds no card" |
| 13 | A day off that is shown as left can be taken. | 2026-12-22 | `run/days-off`, both |
| 14 | What Hard takes or adds reaches the fights it names, a hard fight of ordinary foes too, and a fight without a step takes no harm from it. | 2026-12-10, 12-23 | `run/difficulty` "rule 137", "rules 136 and 148 leave" |
| 15 | Money is whole, and the map says the sum that is then paid, with a keepsake that changes it too. | 2026-12-23 | `run/gold-range` "a relic that changes what fights pay" |
| 16 | A keepsake or a rare card passed over is not laid out again while others are left, and no two with one drawback stand side by side. | 2026-12-22, 12-24 | `run/leave-relics` |
| 17 | A shop takes no card out that the deck cannot do without. | 2026-12-12 | `run/off-duty` "never removes a card its def keeps", "removes a kept card" |
| 18 | A page to raise cards on ends the day once nothing is left to raise, and one opened only to look leads back. | 2026-12-08, 12-14 | `run/off-duty` "a Study of no upgrades", `run/study-back` |
| 19 | A card that only makes a thing is shown to a deck that can use the thing. | 2026-12-22 | `run/offer-use` |
| 20 | The shop sells what somebody can use: a card that hits, and a keepsake the purse can pay. | 2026-12-22, 12-24 | `fence-attacks`, `fence-cheap` |
| 21 | A keepsake that says it adds health adds it, one that names its acts comes in those alone, and one without words of its own is shown in its module's. | 2026-12-19, 12-22 | `run/relic-max-hp`, `run/relic-acts`, `text/relic-words` |
| 22 | A lost fight counts in the last page as a won one does. | 2026-12-12 | `run/lost-close` |
| 23 | A card lost for the run is in no later fight. | LN360 | `run/lost-for-run` |
| 24 | A run that opens in a fight goes into it, and only a later act's first stop waits. | 2026-12-23 | `run/map` "waits at the first stop of an act" |
| 25 | A map counts only the hidden stops one can still reach. | 2026-12-11 | `run/map-hidden` |
| 26 | From next door one sees what a hidden room is, and it is that on going in, on a run saved before the rule too. | 2026-12-24 | `run/map-beside` |
| 27 | A room an act has to show comes early on every road, and the one met longest ago comes first. | 2026-12-24 | `run/map-early` |
| 28 | Who gives the first choice is met before the choice. | 2026-12-23 | `run/first-choice-scene` |
| 29 | A lead that tells one event does not tell it twice while others are left. | 2026-12-11 | `run/street-once` |
| 30 | What a step says it pays, it goes on saying until it has paid. | 2026-12-09 | `run/tip` "keeps showing the tip" |
| 31 | What a card or a foe's move is said to do is what it does: no "Deal 0 damage", no "up to" where all is taken, and what a condition stops is said apart. | 2026-12-06, 12-12 to 12-19 | `text/render` "a counted amount that comes to 0", "says what lands", `module-own` "asks for a card" |
| 32 | One choice moves no roll that has nothing to do with it. | 2026-12-03 | `engine/origins-129`, `engine/reshuffle-129`, `engine/cast-129`, `run/pool-draws-129` |
| 33 | A game whose folder names a client that is not there is refused by name. | 2026-12-08 | `manifest` "refuses a client that is not there" |

## Rulings

| | What was decided | Number or date | Shown by |
|---|---|---|---|
| 1 | Who comes in when others fall does not strike at once. | BRIEF 5.8 | `engine/enemy-turn` "rule 54: an enemy that arrives in your turn" |
| 2 | A scry shows its cards at once and takes one answer: any order, any of them thrown away. | BRIEF 5.12 | `packages/wiki/test/build`, the examples of rules 85 to 90 |
| 3 | What lies ahead is said before one chooses: the boss, and which lead is a harder fight. | BRIEF 5.27 | `run/ahead` |
| 4 | A shop has cards that no fight pays. | BRIEF 5.56; LN538 | `run/fence-second-shelf`, `shop-only`, `shop-two-ways` |
| 5 | A fight pays money from a range, and the page says the range. | BRIEF 5.56; LN540 | `coin-range`, `run/gold-range` |
| 6 | Passing a card pays a little, and the page says exactly what. | BRIEF 5.95 | `run/pass-pays` |
| 7 | Every keepsake offered can be left. | 2026-12-22 | `run/leave-relics` "of %s can be left" |
| 8 | A harder way says what it pays before it is chosen. | LN46, LN117, LN118 | `run/map-pays` |
| 9 | The last boss of a run promises nothing, since nothing comes after him. | LN541 | `run/map` "says an earlier act's boss gold" |
| 10 | The map is shown before each room, also where one way goes on. | LN676 | `run/map` "waits at every stop" |
| 11 | A hard fight stands before the middle of an act, and the others after it, with a rest on the way. | LN729 | `run/map-count-before` |
| 12 | A buy that leaves nothing to pay for leaves the shop, and an act the game gives is taken before going on. | LN318, LN319 | `run/one-way-steps` |
| 13 | A day off can be looked at and left again, and looking changes nothing. | 2026-12-06 | `run/look` |
| 14 | At a stop, what was bought or chosen can be taken back until she sets out for the next. | 2026-12-24 | `run/takes-back` |
| 15 | The map tells who waits at the end of an act, and it is one of several. | 2026-12-24 | `run/boss-told` |
| 16 | A deal is laid out for a run won on Hard, or lost late in it. | 2026-12-23 | `deals` |
| 17 | A game says in one sentence what it is. | LN12 | `manifest` "keeps the hook sentence" |

## Promises

| | What the engine promises | Since | Shown by |
|---|---|---|---|
| 1 | The same seed and the same presses give the same run, with the log on or off. | 2026-12-02 | `engine/step` "gives the same state with the event log off"; `packages/sim/test/tier0` for the first game |
| 2 | A step never changes what it is given, and a press that is refused changes nothing. | 2026-12-02 | `engine/step` "never mutates", "rejects an action" |
| 3 | There is something to press until the run is over. | 2026-12-02 | `engine/step` "is empty only when the run is over" |
| 4 | A saved run opens and goes on. | 2026-12-02 | `run/act-road`, `run/fence-second-shelf`, `run/map-beside`, each for its own part |
| 5 | Nothing in the engine reads a clock, rolls outside the seed or counts in fractions. | 2026-12-02 | `determinism` |
| 6 | The number on a card and the number over a foe are what lands. | 2026-12-13 | `foe-seams`, `would-fell`, `engine/foe-rules` |
| 7 | A module says of each card whom it can be aimed at, and the page and the step both follow. | LN2066 | `engine/aim-card` |
| 8 | On a map every stop can be reached and leads to the last fight, no two paths cross, and each way has real choices. | 2026-12-08 | `run/map` "keeps every promise", "reaches every stop", "draws with no two paths crossing", "offers real choices" |
| 9 | A pack that cannot be played is refused as a run starts, with every reason. | 2026-12-08 | `statuses-table` "refuses a table", `run/gold-range` "a range whose least", `run/fence-second-shelf` "a card only the shop sells must" |
| 10 | An example of a rule that no longer agrees with the game is found. | 2026-12-08 | `examples/rules-file` "names every way", "holds the modules' rules" |

## Marked, and not kept

- **The first game's own rules**, but for the bugs above: `run/calendar`, `run/kit`, `run/late-case`, `run/seam`, `run/tip`,
  `engine/water`, `engine/beat-open`, `engine/start-progress`, `pairs`, `hint`. Their examples play them; rules 125, 145, 158
  and 187 to 191 have no example yet, and no other game has them.
- **What one game alone asks for.** The game shows it, or finds it missing when it is played:
  Only Skating (`run/act-road`, `run/map-detours`, `run/map-things`, `run/first-run`), The Beast
  (`run/fence-trays`, `run/map-some`, `run/fight-offer`, `run/copy-of`, `run/relic-of`), Delve! (`run/fence-trade`, `engine/waves-hard-late`,
  `engine/tick-credit` but for bug 1), Pelagic (`run/settings`, `run/one-form`, `run/fence-acts`), Mothlight
  (`run/map-sees`, `run/map-opens-fork`).
- **Words, tables and figures:** `text/render` but for bug 31, `text/as-clause`, `run/map-money-words`, `run/narration`, `damage`,
  `run/rewards` where it repeats odds and prices.
- **A stand-in tested in place of the engine:** what runs on `engine/fakes`, `ops/fakes` or `run/fakes`.
- **A module's hooks one by one** (`module-own`, `engine/module-verbs`, `engine/plays-acts`, `standing`, `moves-now`): the
  contract holds them on its fixture (`packages/sim/test/contract`) and on every game (the gate's `mechanic.contract`).
