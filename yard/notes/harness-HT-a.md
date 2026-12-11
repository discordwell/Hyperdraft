# HT-a: a player as strong as a game's own, fights that cannot end, a run's first choice (2026-12-11)

For the maintainer and the checker. The owner (BRIEF 5.29): "Play smart. Try to figure out a theory for why this stuff
does it." This unit builds the harness's players and the chassis's rules. A run policy now chooses a module's act from
the game's own value of the state after each choice. The turn search no longer loses a felling row to its beam. The
unit also adds the reading of fights that cannot end, a run's own first choice, a stop of one thing or another, and the
open asks in these packages.

Branch `yard-ht-a`. Notes: `yard/notes/harness-HT-a.notes.md`. Scratch: `yard-ht-scratch/a/` (the lane driver's copy
`drive4.ts`, the probes in `tools/`, the readings in `out/`). Every number names its player and its build.

## The build the numbers are on

The trunk's second game is now at T5 r10. There the lane's driver (its own flags: `--beam 60 --ore-share 3 --forge
drive,wall,chisel,mattock,pick,sledge,brace`, takes none) wins **0 of 200** bare Hard runs, dying at fight 6 or 7. So the
brief's 91 / 18 / 0 cannot be read there. They are the T4 r4 build's (`0ef57c4f9`), which is the trunk HS read. Item 1 is
read on a scratch copy of that build (`games/zdelve4`, never committed). Delve's T5 note is applied to it: the course's
`value` passes `runWorth`, and `tuning.runWorth` is 3. That is what HS's "harness strong" wrap was. Both numbers
reproduce there: the driver wins 91 of 200, and t2 at beam 60 wins 18 of 200.

## What was built, item by item

### 1. A harness player as strong as the second game's own

Each cause was found by a probe that changes one thing, on `zdelve4`, bare starter, Hard, dev seeds 0 to 199.

| Probe | Changes | Runs won | Raises a run |
|---|---|---|---|
| The lane's driver | (its own flags) | 91 | 15.6 |
| The driver, forging in the module's own order | `--forge module` | 35 | 13.6 |
| t2 at beam 60 (the harness's best before) | | 18 | 10.7 |
| t2 at beam 60 after cause 1's mend | the reward screen keeps the module's act | 35 | 13.6 |
| P4 with the run search over the module's acts, fights at beam 60 | cause 2's mend | 88 | 15.6 |
| The same with the kill probe (cause 3's first mend): **the strongest player** | | **94** | 15.5 |
| The same with rollouts at beam 4, 2 samples, no day before the boss: **the census's player** | | 88 | 15.5 |
| The census's player at the head, with the loss plateau's two mends | | **95** | 15.5 |

- **Cause 1, a defect (`bbdfe6dc3`).** `tools/diverge.ts` plays the driver's loop and the harness's run side by side
  and prints the first action where they part. On every seed it read, they part at the first reward: the driver forges
  and the harness skips. The run policy's features for a card or relic reward (`policy.ts optionFeatures`) kept only
  the takes and the skip. So the module's act listed on that screen (delve's forge) was never scored, and the player
  skipped with its ore unspent. Mended for every game: the act is scored on a reward as on the board (HUB_FIRST). With
  the mend the harness plays the driver's module-order arm action for action: 35 of 200 and 13.6 raises, both arms. Test:
  `hub-on-reward.test.ts` (red before).
- **Cause 2, the run policy's order (`f55ea746e`).** What is left, 35 to 91, is the forge's order alone. The module
  lists the Mattock, the Sledge and the Pick first, and the Drive Home last, and the driver names Drive Home first by
  hand. The mend is a search over the run's actions, as the turn search is over a turn's. P4, the lookahead run policy,
  gets a decision kind of its own, `hub`, wherever a module lists an act. Each act listed is taken on the same three
  resampled futures and played on: the next day, then the act's boss. The best mean is taken, and the module's order
  breaks ties. A death is worth `-death` times the share of the foes' health still standing, so a deck that nearly
  fells the boss outranks one that does nothing to it (reasoned, not measured: with a flat `-death` a player that dies
  in every probe sees every option alike). No game hands the harness a plan: the order comes from the game's own fights. Read on the same
  seeds, it wins 88 of 200 with 15.6 raises a run against the driver's 91 and 15.6. Paired by seed: both win 84,
  only the driver wins 7, only P4 wins 4. The difference is -1.5 points [-4.8, +1.8], **within the interval**. A drafter
  given takes the cards in P4's place, and `--la-kinds` chooses its decisions. Test: `lookahead-hub.test.ts` (the fixture's
  mason listing guards first; P4 raises a strike).
- **Cause 3, the beam (`d629587ea`).** `tools/plateau.ts` searches each beam-10 turn again at five times the beam.
  On `zdelve4` at ore 3, 9.2% of 426 turns are beaten. None of them is a loss plateau, and none lays nothing. The large
  gains are rows the wider search finds that **end the fight** (leaf 194 to 281 against about 100). A felling row pays
  only once it is whole, and its first cards rank below a guard's, so the beam drops it. At a beam of 10 the plateau is
  one under the win, not an empty row. At 60, `sim:cause` later found the empty row too (3b). The mend is the kill probe: where the defining module
  grows its payloads, the leaf grows them again at the same beam, ranked by what the row leaves of the foes (a felled
  room first), and judges those rows by the leaf as every row is. At beam 10 it brings 9.2% of turns beaten (4.07 HP a
  turn) down to 5.6% (1.81 HP a turn) (`tools/killprobe.ts`). Keeping one arrangement per set of cards laid was worse
  alone (12.7%) and 3.8% with the probe; it was set aside. A game whose module grows nothing (the first game, the
  third) searches as before. Plant: `kill-probe.test.ts`, three strikes that fell an ogre under a guard worth more
  until the third is laid (red before).
- **Cause 3b, the loss plateau (`8ec118c4f`).** `pnpm sim:cause` on the strongest player found it: its five worst
  turns (+1,241 to +1,292 HP) are "Work, laying no card" against a row that lives. Every short row loses, with health
  clamped at 0, so each ties with laying nothing, and the beam kept the first ties. Where the module grows its rows, a
  losing row now ranks below every row that lives by the health it would have needed: the same end of the turn played
  again with more health, read off the leaf, a deeper loss lower. The leaf's value is unchanged. Plant:
  `loss-plateau.test.ts`, a stack of three guards that lives where one or two do not (red before).
- **The readings of the strongest player** (P4 `--la-kinds hub --la-beam 10`, fights at beam 60, the kill probe; 200
  Hard runs). It wins **94 of 200** against the driver's 91, paired +1.5 points [-2.5, +5.5], within the interval.
  `pnpm sim:cause` (2015 s): a search five times as wide beat 136 of 11,138 turns (1.2%, line 2%), and runs won move from
  0.470 to 0.495 wider, +0.025 [-0.004, +0.054]: **trusted**. `pnpm sim:growth` on its rows against the owner's five
  Hard runs: **trusted** (47% won against his 40%; 15.5 growth acts a run against his 24.0, the forge 15.5 against 16.4).
  The loss-plateau mends landed after this reading. The census's player below was read again at the head with them.
- **At the head (`57f6c41cf`), the census's player** (the same run search at rollouts of beam 4, 2 samples, no day
  before the boss; fights at beam 60) **wins 95 of 200**, against the driver's 91: paired +2.0 points [-3.4, +7.4],
  within. `pnpm sim:cause` (1,706 s): 126 of 11,236 turns beaten (1.1%), mean gain 37 HP, and runs won 0.475 both ways,
  +0.000 [-0.020, +0.020]: **trusted**. The "laying no card" turns are gone from its worst five. `pnpm sim:growth`:
  **trusted** (47.5% against the owner's 40%; 15.5 growth acts a run against 24.0). **Item 1's bar is met at the head by
  this player:** within the driver's interval, trusted by `sim:cause`, passed by `sim:growth`.

The theories, each written in the notes before its run: the driver's 91 reproduces (right); P4's run search, 70 to 95
(right, 88); the plateau is the narrow beam laying nothing (wrong at a beam of 10: none of its beaten turns is a loss or
an empty row, they are felling rows; right at 60, where `sim:cause` found it); the kill probe takes most of the gap
(half right: the HP gap halves, the share stays over 2%); the strongest player's `sim:cause` trusted at about 1% (right).

### What the census's player and the reference rung should be

The ladder (`harness/jobs/ladder.ts`, builder B's) and the census's players (`packages/discover/bin/players.ts`, B's)
take the reference rung, or the search rung where a game has no fitted run policy, as neither delve nor beast does.
On delve that rung is t2 at beam 10 on the prior run policy. It forges in the module's order and reads "player" (12.5%
of turns beaten). What it should be:

- **The run-search rung, for a game whose module lists acts between fights:** `--bot p4 --la-kinds hub --la-beam 4
  --la-samples 2 --la-horizon 0 --probes 1`, at the beam its `pnpm sim:cause` reads trusted (60 on delve). On `zdelve4` it wins 88
  of 200 before `57f6c41cf` and 95 at the head (the driver's 91: +2.0 [-3.4, +7.4], within), and `pnpm sim:cause` reads
  it **trusted** at the head (1.1% of turns, runs won +0.000 [-0.020, +0.020]). It costs 2.8 s a run a
  thread on bare runs against the full P4's 5.3 (rollouts at beam 10, 3 samples, the day before the boss) and t2 at
  beam 10's 0.2. Measured in the census and the growth measure, it costs 1.8 and 4.2 s a run a thread (a drafted deck
  fights longer). The whole census of HS's size on delve (about 6,000 runs) is then about 3 thread-hours, an hour and a
  half on two workers. The growth measure at 200 runs an arm is about 2.3 thread-hours. That is what a stage pays for a
  player it may act on: 10 to 15 times the old player, which it could not act on. The census should take it as its
  strongest player, and the ladder should add it above the reference (P4 with its other kinds is the ladder's
  lookahead).
- **For a game whose module lists no act between fights** (the first game, the third), P4's hub kind does nothing, so
  the rung is the reference as today, at the beam its `pnpm sim:cause` reads trusted. The kill probe and the loss
  plateau's ranking change nothing there, since no module grows its rows.
- **The two search probes are the rung's, not the chassis's default (`de3f08e0e`).** `pnpm game` read delve's own test
  of its T5 r9 fix red: `probes-r9.test.ts` "break: the search that grows by insertion alone" plants the course's older
  growth and expects the strong player to lay the wall before the Fold again. With the kill probe, the chassis's search
  found the Fold first even so. The probes are `T2Params.probes` (`--probes 1`), off when absent. A game's own players
  and its tests that plant an older search play as they did, and the measuring rungs set it. Every reading made
  after the probes landed was made with them on.
- **The beam is the game's own, read, not given:** at beam 10 the mended search still leaves 8.1% of turns to a search
  five times as wide on delve, and at beam 60 1.2%. The rung's beam should be the narrowest that `pnpm sim:cause`
  reads trusted, found once at T5 (60 on delve).

### HS's printed numbers, read again with the census's player

The same build (`zdelve4`, HS's "player that digs"), each reading by B's measures as the trunk holds them, run from a
scratch copy of their bins with the census's player in place of the ladder's (`yard-ht-scratch/a/bins/`). The
theories were written in the notes before each run. The census was read on three cards at 100 runs an arm (the
whole pool with this player is about 3 thread-hours on delve). The growth measure was read at 100 runs an arm.

| Reading | HS (t2 at beam 10, ore at 3) | The census's player | My theory before |
|---|---|---|---|
| The starter, runs won | 25 of 200 (12.5%) | 47 of 100 | about 44% (right) |
| A place's price | 9.5 points of runs won | 1.98 [1.24, 2.72] fights a run, 23.0 [13.4, 32.6] points | 10 to 15 points (wrong: dearer) |
| Light the Room | passes the fights line (+0.24 [-0.31, +0.80]); runs won -2.0 | **dud**: -1.07 [-1.83, -0.31] fights, -8.0 points; "-5.7 damage a turn up to turn 3, +6.5 after" | fails (right) |
| Struck Lode | stands, feeds the run (pay -0.24; act 2 raises +1.50) | stands, feeds the run (pay -2.79; act 1 raises +0.37) | stands (right) |
| Pick | fails (-1.88 fights, -3.0 points) | pays, +0.12 [-0.43, +0.67] (line 0.1) | passes by feeding (half right: it pays, by a hair) |
| The first-hand rule | (Light the Room's cost) | lowers the deck for the Lampstone (-1.98) | not written |
| Growth pays | fails: act 2's boss 40.5% none, 17.5% first, 19.5% random; runs won 12.5% against 0.5% | **fails**: act 2's boss 73% none, 28% first, 43% random; runs won 47% against 3% and 6% | fails; none 44%, first 10%, random 20% (the verdict right; first and random lower) |
| The next card's cost | (not read on this wrap) | 1.98 dead, 1.56 live; five 9.33 dead, 1.09 live | not written |
| The boss reading | 264 fights; every boss and elite 0% idle (the King 4% in the lab) | 372 fights; Ice Cave, Great Tor, the Thing in the Lake, the Mason 0%; Shield-bearer 6%; the King 1% | about 0% (right) |

With a trusted player these readings may be acted on. Taking cards does not pay on this build. Light the Room is a dud
for the reason the census names: its damage comes late, after half the fights are over. Struck Lode stands as the
owner said ("it gives you a source of ore"), and Pick now pays.


### 2. A fight that cannot end is found

- **The shape, first, pushed at once (`f5cb24e5f`), and the reading (`0f21202ab`).** `packages/sim/src/fight-ends.ts`
  holds the shape (`FightEnds`, `LongFight`, `StallWhy`, `TurnFence`, `FIGHT_ENDS_FILE`). `fight-ends-read.ts` holds the
  reading `readFightEnds(arm, { workers, width })`, and `pnpm sim:ends` (`bin/ends.ts`) writes it, stamped with the
  content hash. Builder B's gate reads it (B merged both).
- **How it reads.** It runs in two passes on the worker pool. First, the strongest player's whole runs, with each
  fight's turns and end. Second, every fight past the fence or cut at the cap is played again from its start. The
  strongest player plays it step for step (the players are deterministic, so the run's prefix is replayed, not kept),
  and so does a player five times as wide.
- **"Far beyond" comes from the game's own fights.** It is Tukey's far-out fence over the turns of the ordinary fights
  the strongest player played (no boss's or elite's): Q3 + 3 × max(Q3 - Q1, 1). A game gives no number. A fight at the
  cap (harness.ts STALL_TURNS, 100) is always read.
- **Whose fault.** A long fight is the game's when neither player ends it ("cannot end"). It is slow when both end it,
  far past the fence (the game's, listed). It is the player's when the wider player ends it within the fence, or ends
  it where the strongest player is cut.
- **Why, from the log of its last turns (up to 20).** No one's health moved. A count keeps coming back: health that
  moved and is back, or a status that climbs and drops. The board at a turn's start is one already seen (a rule keeps
  the state). The player laid nothing. Each long fight carries its seed, the board as the text game prints it, and one
  sentence. Plants: `fight-ends.test.ts`, a fight where nobody's health moves (the game's), and a mend a narrow search
  cannot outhit while a five-times-wider one fells it (the player's).
- **The lab's fights and harvest's runs count a stall apart (`3e1b23538`).** Both now cut a fight as turn 101 starts
  and say how, with `endAtCap`. Before, the lab cut a fight at 4,000 actions and read it as lost, and harvest cut a run
  at 40,000 actions inside a fight and read it as survived. `playOut` returns it stopped, with `cut`. A harvest record
  carries `cut` and is not counted as survived. Test: `stall.test.ts` (red before).
- **What it reads** (each theory in the notes before its run):
  - **The third game, S21.** On seed 1001515, Hard, the expert (the looker's player): **Cell Nine cannot end.** Both
    the strongest player and one five times as wide are still going at turn 100 with no health lost in the last ten.
    The board at turn 84 is the board at turn 82: the burst lets them out with their Fright kept, and they run straight
    back in at the next press against 0 bars ("the push will be 19 against 0 bars: it bursts"). The fault carries the
    seed, that board and that reason (2,339 s; the wider replay is most of it). The ladder's search rung dies at the
    Night Shift's Lockers on that seed and never meets Cell Nine. On dev 200 to 229 it reads 215 fights; the ordinary
    ones end by turn 3 (quartiles 2 and 4), so the fence is 10. Six fights are slow (Cell Nine lost in 25 turns on 1001557,
    the Barricade 24, A Thousand Eyes 22, the Counting Man 13 to 15). Two are the player's: the Lockers lost in 28 where
    the wider player won in 3, and the Counting Man 11 against 8. My theory was "cannot end; no health moves; a state
    kept". It was right, except that 3 health moved early in the fight.
  - **The first game, Graves and the Ashworth House.** Regular, dev 0 to 9, the expert (3,204 s on one worker). It reads
    217 fights; the ordinary ones end by turn 4 (quartiles 3 and 5), so the fence is 11. **Ashworth's Mirrors (Graves's
    case) on 1000052 cannot end.** Both players are still going at turn 100 with no health lost, and the reason is "the
    Faceless Guest's health keeps coming back (between 3 and 26, 17 times)". Its board shows why: Graves is already
    down, "Look in the mirror: 4 of lens or book, 3 of 4" and "Break it: 0 of 4" are open, "Clear the room and 2
    Faceless Guests come in again (rule 182)", and the player stands at Grit 798. The deck cannot fill the steps, and
    the room refills. **The Ashworth House is slow** on five seeds: 20 to 69 turns for the expert and 18 to 56 for the
    wider player, every one won. The Ragman's Loft is slow at 13. Ashworth's Mirrors on 1000066 is the player's (18
    turns against the wider player's 8). My theory was that Graves cannot end with a count that comes back and that
    Ashworth is slow. It was right, but the count is the Guest's health, not Graves's Block: Graves is already down.

### 3. The run's first choice (`9310b95c1`)

`Content.firstChoice` holds cards and/or relics to take one of. It comes `at: "start"` (the run opens on it, and day 1
starts once it is made: delve's first morning) or `at: "firstFight"` (after the first fight won, after its own rewards:
the Beast's Nan). It is a reward screen marked `opening`. The players take it by their policy, the drafters and P4 by
theirs, and the text game prints it. A card joins at the starter's tier. A relic choice may be left, as a prize's. A
game that states none starts and goes on as before. Contract test: `first-choice.test.ts`. On the fixture, the offer
is drawn from data, take and skip both start day 1 as a plain run does, the text game prints the names, t2 takes it,
and the first-offer drafter takes the first card. On the first game, the relic choice comes after the first fight's
rewards and only once. **What a client must draw:** the reward view's `opening: true`, titled as the run's own
choice, not a fight's reward: before the first fight with no fight behind it, or after the first fight's own choices.

### 4. The open asks in these packages

The second game (`--game delve`):

- **T5-first-morning**: answered (`9310b95c1`). `Content.firstChoice` at "start" offers cards from the game's data
  before the run's first fight, as a reward screen marked `opening` that the players, the sims and the text game take
  as any reward. Delve names `content/seeds.ts`'s three cards there.
- **T5-strength-tier**: the measure's part is answered (`9091b5579`): the lab deals a slot at its tier where the slot
  names one. The check is builder B's (B `0143948f2`, `pnpm discover:tiers`).
- **T3-routes-tier**: B's (the routes measure's partner search over raises). The lab's part, a slot at its tier, is
  built (`9091b5579`).
- **T3-wave-leaf**: not built. The chassis leaf prices waves that come on a turn. A wave with no turn comes when the
  room is cleared, so felling the last foe can read as a loss. The first game has 18 such waves (of 124, its bosses'
  among them), so the mend moves its leaf and its trace. It needs that trace read against the stall it would cure. Delve
  prices its own written waves in its module (`value.ts` WAVE_TERM, T3 r6), and every harness player reads that.
- **T3-rides-by-damage**, **T4-routes-copies**: B's (B `d4be8ea5b`).
- **T5-census-smith**: B's (the census).
- **T5-unless-held** (`core/src/text/render.ts`), **T5-take-partial**, **T5-status-zero** (`protocol/narrate.ts`),
  **T5-hidden-incoming** (`protocol/text.ts`): C's (the chassis's words).

The third game (`--game beast`):

- **T3-map-rules**: answered whole. Part (2), a stop of rest or study, one or the other, is `StopDoes` either
  (`c0fa01840`). Parts (1), (3) and (4) were built by HP and HR.
- **T5-armplay**: answered (`cab7ea4ce`). `session new --arm FORK:ARM` plays the arm's content paths for the run and
  names it in the run's folder. A size arm is refused by name, since it sizes a measure's fights and not the game.
- **T5-unknown-passed**: answered (`ebffafeaf`). The map's hidden count is the hidden stops still reachable from where
  the player stands.
- **T5-relic-value**: answered by the run search, not by the cheap scorer. P4's relic and Fence kinds value a relic
  choice and a purchase by rollouts of the state after it, so a trophy a module reads by its id is weighed by what it
  does in the game's own fights. The cheap scorer (t2's run policy) still prices passives only. A game whose relics
  are a module's should be measured by P4 with `--la-kinds relic,fence`. Not measured on beast in this unit.
- **T5-search-order**: not built. The kill probe mends the payload growth (a row that fells the room), and beast's turn
  is a tree of plays with no growth. Its fault, a bar line that reads as a burst until its last bar, is the same class
  (a set-up whose prefix ranks low), but the play tree's beam is not mended here.
- **T4-probe-held**, **T4-probe-dares**: C's (`harness/checks/mechanic/contract.check.ts`, the probe's walks).
- **T5-card-now** (`core/src/text`), **T5-strength-out** (B answered, `7f9433cb5`), and the words and screen asks
  (`protocol`): not this builder's.

### 5. A stop of one thing or another (`c0fa01840`; HR's not-built, beast T3-map-rules (2))

`StopDoes` gains `{ does: "either", of: ["rest", "study", "fence"] }`. Entering the stop waits on the player's choice.
The board lists the stop's own off-duty actions and no path on, and the map shows no next stop. The one taken does
what a stop of that kind does and ends the day. The map says both before the stop is reached ("Rest room, heal 18 at
most, or make 2 cards better"). Its spacing counts it as a rest where it offers one, and the run policy scores it by
the best it offers. The text game lists "rest" and "train". Test: `map-either.test.ts` on the map fixture.


## What the checker must merge or change in another builder's files

- **B, `harness/jobs/ladder.ts` and `packages/discover/bin/players.ts`:** the run-search rung above (`--bot p4 --la-kinds
  hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1` at the beam `pnpm sim:cause` reads trusted) where a game's module lists
  acts between fights, and the census's, growth's, boss's and fight-ends' strongest player taken from it. With it, B's
  boss reading meets Aldous Stowe with a player nearer the owner (B's not-built 1).
- **B, `harness/checks/fights/every-fight-ends.check.ts`:** the reading's fault has three values (`game`, `slow`,
  `player`) and the verdict four (`ends`, `game`, `slow`, `player`); B merged `0f21202ab`, which carries them.
- **B, `packages/discover/src/types.ts`:** `FightOut` may say how a cut fight ended. The lab returns `LabOut = FightOut
  & { cut?: "stalled" | "capped" }` (`lab.ts`) until `FightOut` carries `cut` itself. A consumer that reads `won` reads
  a cut fight as not won and `stopped`, as before. The census and the routes measure should count `stopped && cut`
  apart from losses.
- **C, `packages/protocol/src/text.ts`:** a title line for a reward view with `opening: true` (the run's own first
  choice), in the game's words (`Words`). Today it prints as any card or relic reward.
- **C, the words a stop of one thing or another uses:** its actions print as the chassis's off-duty names ("rest",
  "train"). A game that wants others gives them in its words.
- **`yard/package.json`:** one script, `sim:ends` (B adds `discover:tiers` beside it).

## What moved for the first game

**The first game's trace does not move from this unit.** The trace gate at the head (1,620 s on two workers) reads
101 items, and 1 differs: "run expert regular 1063003" was recorded "won act 3 day 12 actions 1144" and now reads
"stalled act 3 day 12 actions 1099". The same item read at the trunk's head with the trunk's own code (read only,
`tools/trace-one.ts`) gives the same moved line. The record was made on the Act 3 wave's branch (`34fc09d2e`) before
HS's stall cap (`3fbbf26fd`, a fight past 100 turns ends the run) met that content, so the trunk's head already
differs. Re-recording is the checker's. The text digest's sample passes (in `pnpm game`'s fast tests).

Each change on its path leaves its play the same: the reward screen's module act (it has no module act), P4's hub
kind (no trace skill is P4), the kill probe and the loss plateau (its module grows no row), the first choice (it
states none), the map's stops (it has no map), and the offer counted once (each of its reward decisions answers the
choice). The damage census's whole-runs test on dev 1000052 now passes. The run is cut at 100 turns in Graves, and
the census leaves that fight out as the fight log does. That was red at the trunk's head, which met HS's stall cap
once Act 3 landed.

## What is not built

- **The chassis leaf's price of a wave with no turn** (delve T3-wave-leaf). It moves the first game's leaf (18 such
  waves) and wants that trace read against the stall it would cure.
- **The play tree's beam** (beast T5-search-order). The kill probe and the loss plateau mend the payload growth only.
- **A cheaper run search.** The census's player costs 1.8 to 4.2 s a run a thread on delve, 10 to 20 times t2 at
  beam 10. The value of a forge order could be read once an act rather than at every raise.
- **HS's full census with the new player.** It was read on three cards (above), not the pool: the whole census with
  the run-search rung is about 3 thread-hours on delve.

## What each live game must change, for its next stage

- **delve (A1):** pass `runWorth` through the course's `value` and set `tuning.runWorth` 3 (HS's T5 note, not on the
  trunk yet). Name `content/seeds.ts`'s three cards in `content.firstChoice` at "start", so the run opens on the first
  morning (T5-first-morning). Its forge order (`FORGE_ORDER`) no longer steers the harness's strongest player.
- **beast (A1):** name Nan's three things in `content.firstChoice` at "firstFight". Write the Rest room as one map kind,
  `{ does: "either", of: ["rest", "study"] }`, in place of two kinds under one word (T3-map-rules (2)). Its player seats
  play every arm with `session new --arm FORK:ARM` (T5-armplay).
- **Both, at T7/A1 (the client):** draw a reward view's `opening` as the run's own first choice, and a map stop of one
  thing or another as a choice on the board with no path on until it is made.

## The suites at the head

Each was run at the head, or before the trunk's last merge (`bdbff2b25`, which brought `9e543a8a3`: a module's own pay
in `core/mechanic.ts` and `sim/fight-pay.ts`, and the live runs' records). After that merge, the typecheck, this unit's
tests and the trunk's new `fight-pay-own.test.ts` were run again.

- `pnpm typecheck`: clean except `games/delve/client` and its test project (the trunk's own red, `table.tsx`).
- This unit's packages, the `game` project (sim, core, players, mechanics, lock, and discover's lab, harvest, strength
  and stall files): 841 tests, every one green at the head. Two fails on the way were fixed with tests: the drafter's
  offer count and the damage census's cut fight (`a6934e09e`).
- `harness/test`: 462 of 462 after the merge (458 of 458 before). `harness/test/dryrun`: 38 of 38. One test timed out under load at 300 s and passed
  alone.
- `pnpm game --game four-dollars --workers 2`: 37 of 38 steps. The failing step's one fail is `loops/client.test.ts`
  ("finds the projects of a folder at any depth"), which expects `harness/scaffold` to hold one project. HS-C's
  `cddf84a1d` added the scaffold client's test project, so it is red at the trunk's head too. Two steps timed out
  under load and passed alone.
- `pnpm game` for the fixtures: stub 33 of 34, stub-map 34 of 35, stub-frame 33 of 34. Each has the same one fail.
- The trace gate: see "What moved for the first game".

## Each ask, in one sentence

- **delve T5-first-morning:** `Content.firstChoice` at "start" offers cards from the game's data before the run's first
  fight, as a reward screen marked `opening` that every player, sim and the text game take as any reward (`9310b95c1`).
- **delve T5-strength-tier:** the lab deals a slot at its tier where the slot names one (`9091b5579`); the check at the
  tiers a run reaches is B's (`0143948f2`).
- **delve T3-routes-tier:** B's (the routes measure's partner search over raises); the lab's part, a slot at its tier,
  is built (`9091b5579`).
- **delve T3-wave-leaf:** not built: the chassis leaf's price of a wave with no turn moves the first game's leaf (18 such
  waves), and delve prices its own in its module (T3 r6's WAVE_TERM).
- **delve T3-rides-by-damage, T4-routes-copies, T5-census-smith:** B's.
- **delve T5-unless-held, T5-take-partial, T5-status-zero, T5-hidden-incoming:** C's (the chassis's words, in
  `core/src/text` and `protocol`).
- **beast T3-map-rules:** all four parts built; (2), a stop of rest or study one or the other, is `StopDoes` either
  (`c0fa01840`).
- **beast T5-armplay:** `session new --arm FORK:ARM` plays a fork's arm and names it in the run's folder (`cab7ea4ce`).
- **beast T5-unknown-passed:** the map's hidden count is the hidden stops still reachable from where the player stands
  (`ebffafeaf`).
- **beast T5-relic-value:** P4's relic and Fence kinds weigh a trophy by rollouts of the state after it, so a game whose
  relics are a module's is measured with P4 (`--la-kinds relic,fence`); the cheap scorer still prices passives only.
- **beast T5-search-order:** not built: the kill probe and the loss plateau's ranking mend a module's row growth, and
  beast's turn is a play tree.
- **beast T4-probe-held, T4-probe-dares:** C's (the probe's walks are in `harness/checks/mechanic/contract.check.ts`).
