# HS-B: what a card pays for its place, whether taking cards pays, and whether a boss threatens

You said on 2026-12-10: "Maybe when you're playing and you notice that a card is bad, that's good data [...] maybe you
should figure out why it's bad." And of a boss: "It means that he has to do things to threaten you, the player."

**What the harness reads now, for every game, before you play:**

- **Every card it can offer you, in whole runs.** The starter with the card, against the starter with a card that is
  never played, by the strongest player and by the old expert, on the same seeds. A card that pays nothing for its place
  fails, and the failure says why, as measured: whether a rule deals it into the first hand, the turn it starts to pay
  against how long fights last, and the act its runs are lost in. A weak card that feeds the run (Struck Lode's ore) is
  sound when what it gives is spent and the deck ends the act stronger. The fix is always to retune the card from its
  cause. The card stays, and so does the round that found it.
- **A rule that deals cards first.** The harness finds it by what it does to the draw pile, in any game, and reads each
  card it deals both dealt first and dealt as any other card. Dealing a card first that lowers the deck is the rule's
  fault.
- **Whether taking cards pays.** Taking none, taking every first offer, taking at random, and taking by the census's
  table, each read by the second act's boss. It also prints what the starter's next cards cost, and how often the
  starter's engine meets in one hand. It never fails a route because more copies of its own card do not lift it.
- **Whether each boss threatens.** Every boss and elite, turn by turn: a hit aimed at you counts even when you blocked
  it. Two turns of set-up are allowed. A boss felled on your first turn fails nothing; how often it happens is printed for
  each route, and listed when it is common.

**What it reads on your second and third games today**, read only on copies of the games as their lanes hold them
(the second game's T5 at db7939643, the third game's T5 at 653c1d7a4), on Hard, by the harness's players as they are
now. On the second game neither player wins a run (0 of 200), so pay there is in fights a run, not runs won. My guess
before each run is beside what it read.

| Game | Measure | My guess before | What it read |
|---|---|---|---|
| Second | A place in the deck | about half a fight a run | **1.4 fights a run** (both players), three times my guess |
| Second | Cards that pay little or nothing for their place | about half the pool | **8 of 22**: Raise the Fold, Lampstone, Hone, Pick, Topple, Mattock, Sledge, Burst the Vein |
| Second | Light the Room | passes now (it is no longer dealt first) | **passes**, +0.74 fights a run |
| Second | Struck Lode | passes, its ore | **passes**, +1.80 (the old expert +1.99) |
| Second | The rule that deals the first hand | finds Cairn, Wall, Lampstone; lowers nothing | finds them, and Temper, Raise the Fold, Hone. **Raise the Fold is the new Light the Room**: dealt first in every fight it costs 0.78 a run; dealt like any other card it pays +0.45. The rule also lowers the deck for the starter's own Cairn and Lampstone, which I read as this player not using a first Cairn |
| Second | The players disagree on a card | few | **none** |
| Second, as you played it (the old rule) | Light the Room, Struck Lode | Light the Room fails, the rule costs it about a quarter fight | Light the Room **pays** (+0.23) for today's player, but the rule that dealt it first **costs it 0.32** and Struck Lode **0.62**, beyond the noise: the cause WHY found by hand, found by the harness. WHY's 14 points were runs won by a mended player this one is not |
| Second | Taking cards pays | only the census's table beats taking none, by a little | the table beats taking none by **1.3 fights** by act 2's end (30% beat the Mason, against 0%); every first offer and taking at random lose about a fight |
| Second | The next card costs | half a fight dead, two for five | **1.5** dead, **4.8** for five; one live card 1.1, five live about nothing |
| Second | Bosses | all under the line; the King unread | all under the line; the King and the Shield-bearer, which no run reaches, read in the lab at 4% and 5% |
| Third | A place in the deck | about nothing | **+0.13 [-0.05, +0.31]**, about nothing |
| Third | Cards that pay little or nothing | some; I could not say which | **5 of 27**: I Bet I Can (13 fewer runs won in 100), Everybody Back In, Found You!, Head Count, Day One Hundred |
| Third | Cards that play alike | not asked | **Raise the Stakes, Turn It Up, The Unboxing and Crowd Barrier play the same in every run**: what sets them apart does nothing from the starter (a count nothing feeds, or an effect that does nothing) |
| Third | Taking cards pays | the table beats taking none | **every way of taking does**: first offer +1.6, random +1.3, the table +2.5 by act 1's boss (95% beat the Counting Man, against 57%) |
| Third | Bosses | under the line | under it: the Counting Man 0% once the turns he stands at zero, held, are left out (53% before) |
| Control | Aldous Stowe, the boss you called idle | fails | **passes** (5%): his moves still hit and break walls by this reading. The older check that reads a careless player (63%) still fails him |


---

## For the maintainer

Branch `yard-hs-b`, cut from the trunk at 97eb16549, with builder A's types commit (93efc19c3) merged so the census
writes A's `LiftTable`. Notes: `yard/notes/harness-HS-b.notes.md` (the data shape, each theory written before its run,
and the census's own faults the first delve reading showed).

### Built, item by item

| Item | What | Commits |
|---|---|---|
| 1. The dud census | `pnpm discover:census` (`packages/discover/src/census.ts`, `census-read.ts`, `bin/census.ts`): whole runs on Hard, every arm on the same seeds; for every offered card the starter, the starter and the card, the starter and a junk card the census adds to the content (named by no module); pay and the price of a place in fights a run (fights won and the health left), runs won beside. Its parts for a failing card: its place in the first hand against an even deal's exact chance; its pay dealt as any other card where a rule dealt it first; its damage by turn up to half the fights' length and after; the act its extra runs are lost in; and each part its game states (`CensusParts` in `games/<id>/players/census.ts`: holding no place on the board, silent to the risk module). LN81: a weak card feeds the run when its runs end an act with more raises (its own not counted), no more gold, and stand no weaker by then. Result `runs/<game>/lab/census.json` (each arm's runs packed as rows), `.md`, and `lift.json` (A's `LiftTable`), stale when the content, the engine or the players' code (the sim, the census's run, the game's `players/`) change. Check `content.dud-census` (band; targets `census.no-dud`, `census.first-hand-rule`; LIMITS `census.runs`, `census.pay-line`†; plants `content.dud-card`, `content.dealt-first-dud`). | d1164d93c, ad8b40a8d, 5b02594b2, 2cb4cb7b4, 14b3b23dc, 9c2f49b9a, 0cd737167, 509a7e8c2, 256bc5e0a, fc9122fa2, 85db7a4dc |
| 2. Two players on every card number | The census reads every card by the strongest player and the shipped expert. A card whose pay is shown on one side of zero by one player and has its mean on the other by the other is listed (the check's entries), and T5's text says it is explained before any number moves. The failing verdict is the strongest player's. | d1164d93c, ad8b40a8d |
| 3. Taking cards pays | `pnpm discover:growth` (`src/growth.ts`, `bin/growth.ts`): take none, every first offer, one of each offer at random, by the census's pay (the table drafter until A's selective drafter lands), each against taking none by the read act's boss (`growth.act`, the run as it stood at that act's end); the starter with one, two and five cards added, dead and live; the turns whose hand and standing cards hold the starter's engine, by act. Every drafter but the player's own buys and removes no card. Check `balance.growth-pays` (band; target `growth.pays`; plant `balance.growth-never-pays`). Nothing reads copies of a route's card (LN75). | 9adf789b8, 8bf4c6aa9 |
| 4. A rule that deals cards first names its cards | A wrapper on every module's `init` sees which cards a rule moved up before the first hand, in any game; each card it reached (the starter's own and each added one) is read dealt first and dealt as any other (its uids out of the pile while the rule runs, back at the shuffle's place after). Dealing a card first that lowers the deck beyond the noise is the rule's fault (`content.first-hand-rule`). | d1164d93c, 9c2f49b9a, 509a7e8c2 |
| 5. A boss threatens | `pnpm discover:boss` (`src/boss.ts`, `bin/boss.ts`): the boards of the strongest player's whole runs (confirm seeds) and of people's recorded runs, each boss and elite played again three times, every foe turn read for what it took or threatened (a hit aimed at the player counts whatever stopped it). Check `content.boss-threatens` (band; target `boss.threatens`; LIMITS `boss.setup`†, `boss.idle-line`†, `boss.first-turn-line`†; plant `content.boss-waits`; a boss that ramps and one felled on the first turn by one deck in fifty pass in its test; a boss no run reached leaves it blind). | 267b6ebdd, fc9122fa2 |
| 6. The stage texts | T1.architect (LN76's research gap), T3.referee (two lists; a card finding with its cause and its test), T5 and A3 (retune from the census's cause; never drop, never redo the round), A2 (read the census and the boss again with the fitted pilot), A4 (the boss threatens; a first-turn kill allowed). Each within 500 words. | fb051177d |
| The job and the player's trust | T5's job writes the census, the growth measure and the boss reading into the run folder, census first (`harness/jobs/T5.job.ts`). `content.player-cause` (advisory, LN90) lists A's `PlayerCause` reading at `runs/<game>/lab/player-cause.json`; when it names the player the cause, the three checks above are untrusted (held, never acted on). | d3a93cef4, d400c2555 |

**The earliest stage: T5.** A census needs whole runs a player can finish: a pool, the modules, the acts' fights. T4
writes the modules and the plan, so T5 is the first stage with all of them (the second game's WHY ask 3 put the census
at T3 for each new card; T3 holds only the mechanic document for a new game). The checks gate T5, then the pool (A3),
the acts (A4, the boss), and the tuning stages (A6, F1, F3). A T3 round that reworks a built game can run the commands
by hand, and its referee's text now asks for each card finding's cause and the test of it.

### The readings, for the maintainer

Copies, read only, under `yard-hs-scratch/b/` (`y/` the lanes' games, `y2/` the build WHY read, `y3/` the build with
Aldous Stowe), packages linked to this branch; results in `read/<game>/`. Each theory was written in the notes before
its run (`harness-HS-b.notes.md`, "Readings on the live games").

- Second game census: 200 runs an arm, 11,400 runs, 0.41 thread-hours, 745 s on two slots. Third game: 100 runs an arm
  (the machine's load made 200 cost over an hour), 5,800 runs, 0.30 thread-hours, 550 s. The WHY build: two cards,
  2,600 runs, 88 s. Growth: 100 runs an arm; the second game's table arm stalled once at 200 (a run that never ends),
  which is what put the stall cap in (f5e8d4a77).
- The first second-game reading showed five faults of the census itself, each fixed before the reading above: the
  starter's cards read 0% in the first hand; the even deal's chance was capped, not exact; a card's own raises counted as
  feeding the run; Lampstone "fed the run" while more of its runs died by act 1's end; act 3's bosses passed unread.
  The third game showed three more: Tally won 8 more runs in 100 with a flat score (now a pass); Day One Hundred passed a
  line of zero by a fiftieth of a fight (`census.pay-line` is now a tenth, proposed); the Counting Man read idle on turns
  he stood at zero, held (now nobody's turn).
- Where I was wrong: a place's price (three times my guess, both games' scale differs), Raise the Fold (not predicted),
  Light the Room on the old rule (it pays a little for today's player), the third game's drafters (all beat taking
  none), the meet (Drive Home in 60 to 73% of turns, not 45%), and the Aldous control (my reading passes him).


### What the checker must merge

- **LN90's holder.** Builder A's types commit asked B to bind the player-cause reading; I bound LN90 to
  `content.player-cause` (an advisory that lists A's `PlayerCause`, and makes the census, growth and boss checks
  untrusted when it names the player). If A binds LN90 too, keep one holder.
- **Where A's reading writes.** My checks read A's `PlayerCause` at `runs/<game>/lab/player-cause.json` (`tool:
  "player-cause"`). A's writer should write there, or `playerCausePath` in `harness/checks/content/lab-result.ts`
  changes to A's path.
- **A's selective drafter reads `runs/<game>/lab/lift.json`**, which `pnpm discover:census` writes beside `census.json`
  (one context: the starter as dealt, copies listed; unit: fights a run). When A's drafter lands, the growth measure's
  `table` arm (`growthArms` in `src/growth.ts`) should play A's drafter spec in place of the census's pay.
- **A's wider player** becomes the census's, the growth measure's and the boss reading's strongest player in one place:
  `censusPlayers` in `packages/discover/bin/players.ts`. Every number here waits on it.
- **A boss that buffs itself.** The sim's `FoeTurn` (`packages/sim/src/fight-asks.ts`, A's) books no status a foe puts on
  itself or another foe, so a turn that only raises a boss's strength reads as doing nothing. One field (`raised`) and
  one line in `didOf` (`src/boss.ts`) would count it.
- `package.json`: three scripts (`discover:census`, `discover:growth`, `discover:boss`) beside the others' additions.
- `harness/targets.ts`: TARGETS `census.no-dud`, `census.first-hand-rule`, `growth.pays`, `boss.threatens`; LIMITS
  `census.runs`, `census.pay-line`, `growth.act`, `boss.setup`, `boss.idle-line`, `boss.first-turn-line`.
- `harness/ledger/rows.json`: holders for LN74 (`content.boss-threatens`), LN75 and LN77 (`balance.growth-pays`),
  LN79, LN81, LN85, LN86, LN88 (`content.dud-census`), LN90 (`content.player-cause`). No other row was touched. LN76
  stays pending: T1's text now says it, and no check of mine holds it.
- The census avoids WHY ask 11 (`--card` deals the starter a tier down) by building its own deck at the starter's tier
  (a regression test in `packages/discover/test/census.test.ts`); the sim's own fix is A's item 6.

### Not built

Worst first.

1. **Every number waits on A's player.** The strongest player here is the ladder's top rung as built (the one-turn
   search on the prior run policy). On the second game it wins no run, prices ore at 1 and takes no card, so its census
   reads fights, not runs won, and its first-hand readings for the starter's own Cairn and Lampstone are more likely the
   player than the game (LN90). WHY's fourteen points are runs won by the mended player; they read once A's player is
   `censusPlayers`'s strongest (`packages/discover/bin/players.ts`).
2. **The boss reading passes Aldous Stowe**, the boss the owner called idle: his moves hit, break walls and rime blocks
   by this reading, as dealt and holding every flag. `fights.boss-acts` (the careless player) fails him. Until a reading
   fails him, LN74 is held by the two checks together, and `boss.idle-line` has only its plants as failing controls.
3. **A turn a boss spends raising its own strength** reads as doing nothing unless its shown move carries the status:
   the sim's `FoeTurn` books no status a foe puts on itself (A's file).
4. **The starter's engine** is what the modules state (`scales`): the second game's states only Drive Home, so the
   meet reads Drive Home alone, not WHY's four cards. A module member stating what a card lifts would let it read them.
5. **The parts "beside its block" and "silent"** need the game to state them (`CensusParts`); no live game does.
6. **A failing card in its route's deck** is read only when the routes measure's result is beside the census (no live
   run has one in its lab folder today).
7. **The table drafter is the census's pay**, not A's selective drafter (`lift`, which reads `lift.json`).
8. **A first-hand rule in a hook other than a module's `init`** is not seen. **Whether a card is laid in a set-up
   card's place** (WHY ask 3's last print) is not read.
9. **The third game's census ran at 100 runs an arm**, not `census.runs`; its intervals are about half again as wide.


### What each live game must change

- **The second game** (its next stage reads `run/lab/census.md` from T5's job): deal Raise the Fold, and every spike
  that pays late, as any other card, as LN98 did for Light the Room and Struck Lode (dealt first it costs 0.78 fights a
  run, dealt normally it pays +0.45); and it may state `censusParts` in `games/delve/players/census.ts` for the census
  to read a failing card beside its block and silent.
- **The third game** (its next stage reads the same): find why Raise the Stakes, Turn It Up, The Unboxing and Crowd
  Barrier play the same in every run from the starter, and retune I Bet I Can (13 fewer runs won in 100) from its cause.
- **Her Mark**: nothing; its census has not been read (about the strength measure's cost, twenty minutes and more).

### The commands, after the merge, from `yard/`

Each is safe to run twice: the census and the growth measure read their caches, keyed by content, engine and players.

- `node_modules/.bin/vitest run packages/discover/test/census.test.ts packages/discover/test/growth.test.ts packages/discover/test/boss.test.ts`
- `node_modules/.bin/vitest run --config harness/test/vitest.config.ts dud-census growth-pays boss-threatens strength-run`
- `pnpm yard ledger check`
- `pnpm discover:census --game delve --workers 2`, then `pnpm discover:growth --game delve --workers 2`, then
  `pnpm discover:boss --game delve --workers 2` (the same for `beast`); or let T5's job write them into the run folder.
- `pnpm yard check --check content.dud-census --game delve --workers 2` (and `balance.growth-pays`,
  `content.boss-threatens`, `content.player-cause`).
- A's reading, for `content.player-cause`, once A's branch is merged: `pnpm sim:cause --game delve --bot t2 --policy prior --hard --runs 200 --workers 2 --out runs/delve/lab/player-cause.json` (the census's strongest player).
