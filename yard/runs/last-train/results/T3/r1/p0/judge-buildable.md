# T3 r1 p0, judge-buildable: the five mechanic drafts, read for what this engine can build and its checks can prove

Lens: whether a draft can be built in this engine and proved by its checks. Drafts are in the gameplay lane,
`docs/yard/last-train/mechanic/draft-N.md`; a line number below is a line of that file. Engine facts were read from the
lane's code, not from the drafts (section 4). No code was changed.

## 1. The order

1. **draft-2** ("The train runs first"). Its searching player clearly beats its greedy one, two routes spike, and it is
   the draft whose parts sit on members the contract already has: the overload is a flag of the end-turn payload, so the
   leaf, `forecast` and the risk module's `heard` all see it as built.
2. **draft-1** ("The Consist"). The largest simulation and the fewest core changes (both already filed as asks). It
   loses first place on fit: one card fills the train by itself, the order of the train is the order of the draw, and its
   risk module's bill for a coupled car does not arrive by `heard` as the engine stands.
3. **draft-4** ("The Consist", fitted cars). A clear margin between players and three arranged routes read in the
   harness's own shape. Ranked down because four parts of it pay with nothing asked (section 5), and its coupling is a
   mid-turn action: the one M change in core among the first four drafts, and outside the search's growth check.
4. **draft-3** ("The steam line"). The cheapest module and the best-proved in the checks' own shapes. Ranked down by its
   simulation: its searching player does not beat its greedy one, the cars deal 5% of a plain fight's damage, and one
   clean route clears the growth line. Its run does not fit the turn's order as written (section 4, fact 1).
5. **draft-codex**. Two M changes in core and seven S, fifteen counts on the screen, an empty payload the growth check
   cannot read, and the thinnest simulation (84 games a pilot, a beam that reads the sampled deck order).

No draft is another game's turn under new names. Each fires a standing train by itself once a turn and none lays a row
again each turn (the King Below) or spends the hand at the turn's end (Her Mark).

## 2. The gate, part by part

The gate's words are the T3 row of `yard/harness/graph.ts`. What each draft does for each part, where, and my reading.

| Part | draft-1 | draft-2 | draft-3 | draft-4 | draft-codex |
|---|---|---|---|---|---|
| The module's contract fits (6.1; `X4-contract.md`) | 14.1 to 14.3 (lines 571 to 630). Fits with two S asks, both filed. One statement is wrong (`scales`, line 587). | 11.1 to 11.4 (509 to 561). Fits with four S asks. Same wrong `scales` (527); `progress` can fall (528). | 11.1 (512 to 535). **Does not fit as written:** the run is put in `hooks.turnStart` with Heat as the chassis's energy (520, 565), and the turn adds energy after that hook. Fits with the after-draw ask and an energy-carry ask. | Section 10 (414 to 460). Fits only with one M change in core, the `couple` action (444), and four S. | Section 16 and 9 (137 to 158, 260 to 275). Fits only with two M changes in core (143, 149) and seven S. |
| Three or more growth systems (L9) | Four, section 6 (279 to 295). The herd's part is measured (791 to 807). | Three, section 6 (267 to 278). The train's length is weak by its own number: full against half costs 1.6 to 4.3 health a fight (809 to 820). | Four, section 6 (288 to 306). | Five, section 5 (228 to 241). | Four, section 11 (169 to 174). |
| The risk module writes none of the defining module's state (L62) | `soot`, 13 and 14.2 (557 to 596). Holds. Its bill for a coupled Overdrive car is read from the train's public state, not `heard` (563 to 565). | `ash`, 5 and 11.2 to 11.3 (246 to 265, 532 to 549). Holds, and uses the built order exactly: records at `turnEnd(heard)`, bills at `turnStart`. | `scald`, 5 and 11.2 (274 to 286, 537 to 547). Holds. | `scald`, 1.4 and section 10 (63 to 72, 432 to 434). Holds. | `boilerBill`, section 16 (262 to 269). Holds. |

## 3. The simulations first

Each draft ran its own simulation with its own foes and players, so no number compares across drafts as a size. What
compares is each draft's own answer to the three questions.

| Question | draft-1 | draft-2 | draft-3 | draft-4 | draft-codex |
|---|---|---|---|---|---|
| Searching against greedy | Act 1 plain fights: 11.4 against 19.0 health lost; bosses won 96, 73, 69% against 81, 50, 52% (lines 698 to 705, 832 to 836). Clear. | Health lost 9.2 against 20.4 in Act 1, the same ratio in Acts 2 and 3; runs won 23% against 0 (668 to 684). Clear. | Fights won about the same in every cell; the Devil 22 against 25 of 30; less health in 5 cells of 9 (651 to 665). **Not clear.** | Runs won 108 against 68 of 200 (523 to 530). Clear. | 78 against 64 of 84, with a beam that reads the sampled draw order (343, 347 to 353). Not proved. |
| A real choice in a turn | Rules not tried the other way. | Each main rule tried the other way with its effect (822 to 841). | Each main rule tried the other way (794 to 808). | What the simulation changed, with before and after (645 to 666). | One arm: Boiler allowed against banned (385). |
| A spike that goes off | Firebox and Shunting do 1.8 to 2.6 times their scaler among random cards; Salvage 1.3 (716 to 736). | Works 91.5 against 38.0 and Dining 70.9 against 26.8; Firebox 30.4 against 25.3 and Ash 31.1 against 22.8 are not spikes (740 to 757). | Boiler and Long Train clear the line with partners; the Shift is under it (678 to 691). | Long train, herd and overload read arranged; Steam pool-fed; Crew under (547 to 559). | Peak hits on four games an arm; Freight reads 12 (357 to 363). |
| Population | 12,675 fights, dev and confirm seeds. | About 2,400 run fights and 598 fights by act, dev and confirm. | 810 player fights, dev and confirm. | 200 runs a player, one seed pool. | 252 games, four seeds. |

By simulation alone: draft-1 and draft-2 lead, draft-4 next, then draft-3 and draft-codex.

### LN280's four numbers, side by side

The drafts did not use one definition, so the columns show shape, not size.

| Number | draft-1 | draft-2 | draft-3 | draft-4 | draft-codex |
|---|---|---|---|---|---|
| Payback of a coupled card | Run 2 for most; Dead Man's Switch 2 of 40, Dining Car 8 of 40 (746 to 755) | Turn 2 to 4; Salvage Crew 6 (698 to 709) | Makers 3 to 4; Steam Hammer and Coupling Rod never in 9 turns (706 to 715) | Run 1 to 4, counting the run at coupling (576 to 588) | Turn 1 to 3 on planted pairs; four of the eight never chosen in ordinary play (369 to 380) |
| The train wins with nothing played | 25% of runs, mostly first in Act 2, never a boss (769 to 784) | Strict: 13% of fights, **most in Act 1** (783 to 801) | By a fight's second turn: 5% of fights (725 to 738) | Strict: 1, 5, 15 runs of 200 by act, rising (599 to 609) | 8 of 84 games (381) |
| Best play differs from nothing after it | 99% of 1,464 turns | 84% of 832 | 83% of 23 | 43% of 37 | 10 of 11 |
| Full train against half | Act 2 and 3 bosses: 73% and 69% won against 0% (795 to 805) | 1.6 to 4.3 health a fight | −9 to +9.5 health | Runs won 112 against 39 | Planted 27 against 41 health; ordinary play no gap |

Two shapes matter for LN223. draft-4's self-playing fight rises by act, which is the row's "getting there is the
challenge", but it gets there by cars coupled before the first turn (section 5). draft-2's is front-loaded in Act 1,
which its own report calls backwards (796 to 801).

## 4. What the engine has, checked in the lane's code

1. **The turn's start** (`yard/packages/core/src/engine/turn.ts`, `startPlayerTurn`): Block goes, then the modules'
   `turnStart` (risk, then defining), then rule 13's energy, then the draw. A run in `turnStart` meets last turn's
   energy only and no drawn card. `chassis.ts` `hasEnergyPool` reads an economy that gives no energy a turn as no pool,
   and cards are then free. So a run that pays from "the firebox's 3" cannot live in `turnStart` (draft-3, lines 520,
   565, 581).
2. **`heard`** (`mechanic.ts`, `runTurnEnd`): the risk module hears only what the defining module emits inside its own
   `turnEnd`. A run at the turn's start is not heard unless the new hook is built to carry it; the filed ask
   `T3-run-after-draw` asks for exactly that.
3. **The leaf** (`endTurnThroughEnemyTurn`): a search values a turn after the foes act and before the next turn starts.
   A run after the next draw is seen only through the module's `value`. Whatever fires inside `turnEnd` is seen.
4. **One action.** A fight's actions are plays and the end-turn payload. No module acts mid-turn, and a card aims at a
   foe or at nothing. An install as its own action and a carriage as a target are each M in core
   (`engine-costs.md`, K1 and K7).
5. **The growth check** (`search.one-order`) reads `endTurn.search.grow`. An install made as a mid-turn action is not
   read by it.
6. **The waiter** (`yard/packages/sim/src/wait.ts`, `advances`): an end-turn step runs into the next turn's start, so
   a run that hurts a foe counts as ending something, whether a module states `progress` as the foes' health or states
   none. The check's waiter can couple only cars that deal no damage. A `progress` stated as a share of the foes'
   starting health can fall when a model arrives, and the contract's probe fails a progress that falls.
7. **`scales`**: core's word "turns" is for a thing that grows each turn by itself. A car that repeats a flat number
   does not grow.
8. **Verbs that exist:** `addJunk` to the discard or the top of the draw pile, `toExhausted` with `standing`,
   `addEnemy` with health set, `loseHp`, `beforeBlock` with attack `flags`, `enemyOp`, `cardOp`.

### What each draft costs in core

| Draft | Core changes | Install | A carriage as a target | Counts on the fight screen |
|---|---|---|---|---|
| draft-1 | 2 S, both filed (`T3-run-after-draw`, `T3-drawn-this-turn`), and the story's `T2-herd-count` | payload | never | 10 (195 to 206) |
| draft-2 | 4 S: draft-1's two, `T3-lose-for-run` (a fork, F6), `T2-herd-count` | payload, with the flatcar and a highball flag | never | 5 of its own (158 to 166) |
| draft-3 | Says 3 S unfiled; needs 4: the after-draw hook, energy kept as the game's rule, a draw count, the hook's run verb | payload, with the place and the mark | never | 3 of its own (170 to 178) |
| draft-4 | 1 M (`couple`) and 4 S (444 to 460) | mid-turn action | never | 6 (128 to 135) |
| draft-codex | 2 M (`T4-install-action`, `T4-carriage-aim`) and 7 S (143 to 156, 271) | mid-turn action, with a cab Whistle action | yes | 15 (108 to 124) |

### What each check would say

| Check | draft-1 | draft-2 | draft-3 | draft-4 | draft-codex |
|---|---|---|---|---|---|
| `mechanic.scales`, `mechanic.scales-said` | Fails as stated: "every car 'turns'" (587) | Fails as stated: every coupled face "turns" (527) | Right (532) | Right (427 to 428) | Right (273) |
| `bold.routes`, `bold.spike-proved` | Not read in the check's shape | Not read in the check's shape; its own table has a plain deck's late damage at 26.1 a turn against 3.5 early, which it puts down to the train filling (745, 759 to 762) | Read in shape, targets read at run time: two clear, one of them at the pool-fed line | Read in shape: three arranged, Steam pool-fed, so the check fails until Steam is mended | Not read in shape |
| `search.one-order` | `grow` in every place of the order (580) | `grow` on every free flatcar (519) | `grow` in every place (522) | Not read: installs are actions | Not read: empty payload, no `grow` (267) |
| `fights.safe-wait` | Own waiter (armour cars only) | Own waiter (guard cards only) | The check's waiter and line: holds but at the Devil on dev (776 to 792) | Not measured | Own waiter |
| `endTurn.forecast` | Tomorrow's run; the foes act in between | The highball's fires are a turn end's, as the member is built | Tomorrow's run; the foes act in between | Through `observe` | The rear sweep is a turn end's |
| `mechanic.contract`'s progress probe | States none | Can fall when a model is built (528) | Can fall (530) | Worded so it cannot (429) | States none |
| `fights.every-fight-ends` | One 40-turn fight: every carriage held (429 to 431) | 598 fights, none at the cap | 810 fights, none | Not stated | Planted states all end (389) |

## 5. Routes and parts that ask nothing

| Draft | What pays with nothing arranged | The line | The count the player should have to arrange instead |
|---|---|---|---|
| draft-1 | Flag Stop coupled: each run it couples the top card of the draw pile, free. The train fills itself. | 252 | A coupling it pays for: the top card couples only if its kind is already on the train, or at the card's cost from next turn's energy. |
| draft-1 | Trouble ahead holds one more car each time it acts, without end: the one fight that ran 40 turns. | 162 to 164, 429 to 431 | An answer the player always holds besides killing it: draft-2's highball clears Drag (line 134). |
| draft-2 | Bellows coupled (1 Heat for each car ahead), Armour Plate coupled (2 Block for each car coupled), Flywheel played (3 for each car coupled): each grows with the train's filling, laid last behind anything. | 218, 230, 224 | Cars ahead that made Heat this run (draft-4's Firebox, its line 187); cars of one paint; repeat fires. |
| draft-2 | Dining Car as worded is 1 energy every turn alone. | 207 | The owner's wording, his to move: fork F5 (897). |
| draft-2 | The filling of the train lifts a plain deck's late damage sevenfold by its own table. | 745, 759 to 762 | Read it in the check's shape before T4; the two measured cures are draft-3's upkeep (693 to 695) and draft-4's weak partnerless Run (268 to 271). |
| draft-3 | Express: 2 for each car ahead. Any free car feeds it; it sits at the spike line among random hands. | 244, 689 to 691 | Cars ahead that acted this run, so cold cars and cheap filler do not count. |
| draft-4 | The locomotive makes 1 Heat a pass by itself. | 26, 56 | Heat only from cars and cards. Its own probe reads four routes arranged without it (561 to 565). |
| draft-4 | The run highballs by itself past the red line; decks with no Heat cards highball in 6 to 22% of fights. | 54 to 55, 657 to 659 | A highball the player names and pays for at the turn's end (draft-2, lines 105 to 106). |
| draft-4 | The caboose kicks for 1 a head every pass with no card held. | 29 to 30 | Heads read by herd cards on the train (its own Stampede, Roof Riders, Cowbell). |
| draft-4 | Fitted cars are coupled before the first turn, for no energy and no draw. Ending every turn empty still wins 94, 86 and 85% of fights. | 46 to 48, 353 to 357, 602 | A tier only. The self-playing train is then built in the fight, with the hand. |
| draft-4 | Steam: any common Heat maker partners the Hammer. | 551, 557 to 559 | Its own second probe, with the locomotive's Heat gone. |
| draft-codex | One Heat filler hand reaches a partner trial's height. | 359 to 363 | Not readable from four games an arm. |

Ways to break the game that hold after this reading: draft-1 two (Firebox, Shunting) and a weak third; draft-2 two
strong (Works, Dining) and two mild; draft-4 three (long train, herd, overload); draft-3 one clean (Boiler), with the
Long Train suspect and the Shift under the line; draft-codex two unproved.

## 6. What to take and what to drop

### draft-2 (first)

Take:
- The whistle's order, with the highball as a flag of the payload, 2 energy, run inside `turnEnd` (lines 100 to 111,
  518 to 519). It is LN224's overload on purpose, open every turn to every deck, and the leaf, `forecast` and `heard`
  see it with no new member.
- `ash` as record at `turnEnd(heard)` and bill at `turnStart`, through `addJunk` to the top of the draw pile and
  `loseHp` (250 to 258, 538 to 539).
- `beforeBlock` for a hit on a car: `pass` is what Block can take, the rest comes off the car's Hold (521). It needs no
  write to Block.
- The flatcar picked in the payload, grown on every free flatcar (67 to 68, 519): a set-up can be laid ahead of its
  pay-off whenever it is drawn.
- Each rule tried the other way (822 to 841), and the forks table with a measure each (889 to 898).

Drop or mend:
- `scales` saying "turns" for every coupled face (527). Take draft-3's statement (its line 532).
- `progress` as a share of starting health (528). State none, or take draft-4's wording (its line 429).
- Bellows, Armour Plate and Flywheel's played face as written (218, 230, 224).
- The hook that takes a card for the run (457 to 458): keep it as fork F6; the fight-long theft builds with no core
  verb.
- Read the routes in the check's shape before T4 (section 5).

### draft-1 (second)

Take:
- The two filed asks as worded, the after-draw member with its events reaching the risk module (601 to 605).
- The one-send rule that ends every chain of agains (136 to 138).
- "Beaten, trouble lets go", found by a stalled fight (432 to 434).
- Every carriage a card acts on named by a rule, and the Hangman's theft for the fight (260 to 261, 607 to 608).
- The payback method on paired seeds and the full-against-half reading at the bosses (740 to 763, 791 to 807).

Drop or mend:
- `scales` "every car 'turns'" (587).
- Flag Stop's coupled face (252).
- Coupling into the free carriage nearest the locomotive (100 to 102, 129 to 131): the order is then the order of the
  draw, and a set-up drawn late cannot go ahead of its pay-off. Take draft-2's picked flatcar.
- Soot from a coupled Overdrive car read from the train's public state at `soot`'s `turnEnd` (563 to 565): it lands a
  step late and leans on the new hook's wording.
- Two of its ten counts are tallies of one run or one turn ("Agains this run", "Drawn by the train", 204 to 205): each
  must be declared and read by `content.counts-explained`; fewer is safer.

### draft-4 (third)

Take:
- "A card with no partner runs for a third of its Play; the cards that run big read a partner" (268 to 271, 182 to
  183), with its before and after (647 to 654).
- Firebox's Run: 3 more if the car ahead made Heat this run (187).
- The routes read in the harness's shape with targets read at run time (532 to 540).
- `scales` never "turns" and `progress` as the most taken so far (427 to 430).
- A car knocked loose by an `enemyOp` with no Block step, and the Hold as a second foe (82, 111 to 114).

Drop or mend:
- `couple` as a mid-turn action (39 to 41, 444). If the first run at coupling is wanted, it can ride the payload and
  fire inside `turnEnd`; no draft measured that form.
- The locomotive's Heat, the automatic highball, the caboose's free kick and cars coupled before turn 1 (section 5).

### draft-3 (fourth)

Take:
- The `scales` statement (532).
- Upkeep as a measured cure for a train that grows by filling: with it the starter reads 0.65 and filler clears in 10%
  of hands; without it 2.12 and 58% (686 to 695).
- The waiter in the check's own shape (772 to 792).
- The mark, one foe named in the payload for the cars to shoot (120 to 126, 522).
- A hit on a car meets Block like any hit, and the car is knocked loose if any passes (146 to 149, 525): no count of a
  car's health.
- "Activate" means the car pays again (114 to 116).

Drop or mend:
- The run in `hooks.turnStart` (520, 565, 581). It needs the after-draw hook like the others.
- Express as written (244).
- Steam Hammer at 2 Heat (226): coupled, it never pays back in 9 turns (712), so LN216's three-card engine does not run
  as an engine.

### draft-codex (fifth)

Take:
- A replay never issues a replay, once per source a turn (43, 56).
- The `scales` list, with flat cards stating nothing (273).
- The fixtures for the pilot and for soft locks (82, 102, 389).
- The observation that what fires in `turnEnd` is what the leaf and `forecast` see (15, 146).

Drop:
- The mid-turn install and the cab Whistle (14, 19, 143), the carriage as a target (149), the rear rack (15, 148),
  Bearing Wear and its hook (90, 117, 271), the empty payload (267), and nine asks in all.
- Its win margin as evidence, until a pilot plays on public information (343).

## 7. Late notes

Read at the start, at each append to the notes and before finishing: 23 rows, LN209 to LN225 and LN275 to LN280. None
was added while this seat worked. LN280 was applied: section 3's second table. LN277 was applied: every draft builds
the four race ways-in as states or growing hits, never a count of turns (draft-1 162 to 164; draft-2 475 to 480;
draft-3 487 to 488; draft-4 88 to 93; draft-codex 76). The Company Town builds on a state in draft-1 and draft-codex
and on an alternating intent in drafts 2, 3 and 4; `content.no-clock` reads that when it is built.

## 8. Done, and open

Done: the five drafts and their reports read; the engine's facts checked in the lane's code; the drafts ranked by
simulation, then by this lens; take and drop for each with lines.

Open, worst first:

1. No draft pairs a payload-only install with routes read in the check's shape. Drafts 1 and 2 build cheaply and are
   unread against the growth line; drafts 3 and 4 are read and need more of core or fail a route.
2. Every draft that runs the train after the draw leans on a `value` that projects the next run; none is the harness's
   player, so each simulation's pilot is a guess at T4's.
3. The run after the draw waits on `T3-run-after-draw`, and Dining Car on `T3-drawn-this-turn`; both are open.
4. No draft measured the check's waiter except draft-3.
5. LN280's numbers were taken on five different definitions and cannot be compared as sizes.

Not done: no simulation was run again by this seat; the drafts' numbers are read as reported.
