# A2 r1, solo: the pilot learns beast

Seat: `solo`, round 1, part 1. Lane: the gameplay lane of beast (branch `yard/beast/A2`, from `bbff30ec5`). Scratch:
the seat's folder that `pnpm yard stage scratch A2 --game beast --round r1 --part p1 --seat solo` prints (every script
and output named below is there). Notes: `run/notes/A2-r1p1-solo.md`.

## First: the count no tool makes

The job refuses the count of each mechanic action's uses against the other choices of its turn (`CHOICE_LOG_LACK` in
`yard/harness/jobs/A2.job.ts`). I made it by hand (`count.ts`). It plays the job's runs with the job's pilot (the turn
search on the prior run policy, Regular, dev seeds 0 to 99) and reads every turn of every fight. For each turn it
records the actions taken: each card by its kind, and the turn's end (a press that shuts the door, a press into a
burst, a hold, an end on an empty cage). It then steps the turn's neighbours a person sees at once, on 4 public samples
of the turn's start, through the things' turn: the other end, two plays swapped, one play dropped, a held card played
at any place, and an aimed card aimed at another thing. A neighbour is plainly better when, on every sample, it is no
worse on any count of the fight and a whole point better on one on average. The counts are his health, the fight won,
things caged, things standing, their nerve left, Cornered, bars that hold something loose, Hype where the deck reads
it, prize money, used-up cards kept, forfeits owed and powers down. A run that is won or lost at the turn is equal
whatever else the line left.

| Turn's end | Uses at the head | Uses after the mends |
|---|---|---|
| press, the door shuts | 923 | 1,100 |
| hold | 391 | 339 |
| press into a burst | 4 | 6 |
| end on an empty cage | 561 | 561 |

At the head (the lane's leaf and search as they stood, played again by `count.ts --head`) the job's pilot made 303
plainly worse choices in 132 of 1,767 turns. 143 of them, in 68 turns, cost health or the fight: 507 health in 100
runs, a median of 8 a turn and at most 24, and one fight left unwon. They were of four kinds:

- **Duck before the noise, and the noise into a full cage (134 swaps).** Duck calms the cage, so it belongs after the
  last loud card. Hello, Everybody! panics what is in the cage, so it belongs before the run-in or not at all. The turn
  search's beam keeps a depth's lines by what ending the turn there is worth. Duck's Block put it first in every line
  the beam kept, and the door was then held for 2 to 24 more.
- **A loud card that should not have been played (7 drops).** In a room of three moths, Hello, Everybody! before three
  Surprise! cost 24 more to hold.
- **An aim (2).** Once, a Surprise! aimed at the wrong thing left the fight unwon.
- **Bars and nerve only (160).** Put Up Bars was held while the Thing with a Thousand Eyes stood two from its nerve.
  Duck before the noise made the Old Padlock's door take 3 or 4 more bars. A Hello, Everybody! was held back under
  Make Some Noise!.

The measuring player at the head made 134 such choices in 52 of 1,827 turns. 26 of them, in 15 turns, cost health: 56
in 100 runs, of the same kinds.

After the mends the job's pilot makes no plainly wrong choice in 1,880 turns (`count-job-pilot-final.json`). The
measuring player makes none in 1,901 (`count-measuring-fix8b.json`).

## The plainly wrong uses, listed: none

From the job's counts and the tests, after this round's mends no use of an action is plainly wrong. Each defect is
mended and held by a test that fails without its mend (checked by taking each mend out):

1. **The beam played Duck first and the noise last** (`yard/packages/sim/src/turn-search.ts` `polish`, switched on by
   the new core member `search.reorder` in `yard/packages/core/src/mechanic.ts`, which the cage sets). The search plays
   its best line again with one play moved, two swapped, one left out, or an aimed one at another thing, by the same
   leaf, and keeps a line that rates higher. A game whose module does not set it plays as before. Tests: "the turn's
   order" and "the turn's order, Duck after the noise" (5 fail without it).
2. **A line that stops at a draw ranked the draw last** (`polish`'s chance branch). The chance nodes' small searches
   play the rest of a turn with 12 nodes, so a line that left more to them ranked low. Party Popper's draw on Jump Scare
   came after Last One In ran the rats in, and its noise panicked them. A chance line is now weighed against its draw
   played first, and against the whole turn polished on the sample, each on the chance samples with a search of the
   turn's own size. Test: "a draw first", on the fixture `yard/games/beast/test/fixtures/a2-draw-first.json` (dev seed
   1000584).
3. **Bars standing were worth half of every loose thing's push and nothing past it**
   (`yard/games/beast/mechanics/cage/value.ts` `barsHeld`). Each loose thing now comes in on the next hand with its
   chance: surely at half its nerve or more (Last One In's line), else a half. The bars are worth what they hold on
   average over those sets. Tests: "bars put up for a thing about to run in", and value.test's "bars standing hold
   what the next hand brings in".
4. **A power was worth less as Fright landed** (`value.ts`): priced by the turns the room had left, Make Some Noise!
   made Hello, Everybody! read as a loss. A power is now worth its whole while anything is loose. Test: value.test's
   "a power down is worth its whole while anything is loose".
5. **Make Some Noise! was worth 8 to a deck with no card it doubles** (`value.ts`). It is now worth nothing without a
   card of Loud 3 or more, and The Crowd Goes Wild nothing without a Hype reader. Tests: "Make Some Noise! before the
   big cards" (wrong side), and value.test's "Make Some Noise! down is worth nothing to a deck with no card of Loud 3 or
   more".

What the mends did to whole runs:

| Read | Before | After |
|---|---|---|
| The job's pilot on the prior table, Regular, dev 0 to 99 (the job's own read) | 62 won | 79 won, 0 capped |
| Bars as a cliff at half the push against `barsHeld`, all else mended, Hard, dev 0 to 99, paired | 55 won | 65 won (11 seeds won only by `barsHeld`, 1 only by the cliff) |

## The behaviour tests

The tests are in `yard/games/beast/test/pilot.test.ts`: 35 sides (17 actions with two positions each, and the
fixture), each asked of two pilots, 70 tests, all passing.
The pilots are the measuring player (`measuringRung` in `yard/harness/jobs/ladder.ts`, which every later measure plays
by) and the job's pilot (the turn search on the game's run policy). Each position is a room of the pack with the hand
it names, the rest of the deck in the draw pile, and its things as it sets them. In every position both pilots made the
same choice.

| Action (promise) | Plainly right: position | Pilots' choice | Plainly wrong: position | Pilots' choice |
|---|---|---|---|---|
| The turn's end: hold (5, 6) | The Eyes in the cage on 10 bars, one short: 2 health against a burst | hold | A moth with 14 panic on no bars: 36 health against a moth out Cornered | press |
| The turn's end: press into a burst (7) | The moth with 14 panic | press | The Eyes one bar short | hold |
| Surprise! aimed to run a thing in (1, 3) | A moth 5 from its nerve and a fresh one, 6 bars | Surprise! on the first; the door shuts | The same with no bars and none in hand | not on the first |
| A loud card before the run-in (2, 4) | Hello, Everybody! and Surprise!, a moth 4 from its nerve on 4 bars, two fresh | Hello first; the door shuts free | A moth in the cage on bars that just hold it; only Hello in hand | Hello kept; the door shuts |
| Duck's calm (4) | A moth in the cage with 3 panic on 4 bars; Duck | Duck; the door shuts free | Duck and Hello with a moth in the cage on 4 bars | Duck after Hello, no hold |
| Bars standing (5) | The Eyes 2 from its nerve, push 11, on 6 bars; Put Up Bars | played | Last to Leave on 20 bars that hold the Eyes, its dare unwinnable in a room of one | kept |
| A Hundred Days (18) | The Eyes and a moth in the cage, 6 bars short | played; the moth's door shuts; won | The room's three moths in the cage on bars that hold them (one door pays 9) | kept |
| Slam the Door | Two moths in the cage on 8 bars, a third loose | slammed; no hold | Slam the Door and Put Up Bars on a cage 2 short | bars first |
| Last One In | A Night Guard at half its nerve, 6 bars | played; the door shuts | The Hall Monitor at half its nerve, no bars, 25 health (a hold it cannot pay, a burst Cornered) | kept |
| A prize (9) | The Eyes about to Glare for 11, a moth to Batter for 4 | the prize on the Eyes | The last moth 2 from its nerve, Surprise! to run it in on 8 bars | no prize first |
| A dare (19, 20) | Two moths about to run in together, Last to Leave (a door of two) | taken and won | A room of one Hall Moth | not taken |
| Hype made before its reader (16, 17) | Hype Man and The Unboxing on the Eyes | the maker first | The Unboxing and Wait For It | the maker first |
| A power (Make Some Noise!) | The power and Jump Scare on the Rat Swarm and a moth, 12 bars | the power first; the rats run in | No card of Loud 3 or more in the deck, a moth in the cage on bars that just hold it | kept |
| A draw (12) | Read Me the Rules and Take Cover against a fresh guard | the draw first | Nothing to draw | last, if at all |
| A loud card under a power down (regression) | Make Some Noise! down, the Eyes 13 from its nerve on 15 bars; Hello | Hello played | The same with a moth in the cage on bars that just hold it | Hello kept |
| A draw first (regression, the fixture) | Cell Nine at 8 health under Party Popper: Jump Scare and Last One In | Jump Scare first | | |
| The turn's order (regression) | Two Night Guards; Duck, Hello, Put Up Bars and two Surprise! | Duck last; press | Three moths; Hello, Lean on It and three Surprise! | Hello kept; 54 health or more |
| Duck after the noise (regression) | Two Rat Swarms; Jump Scare, Found You!, Duck, Surprise!, Hello | Duck last; 42 health or more | The same | Duck not third |

## What the search grows and the leaf

The cage's end-turn payload is `press` or `hold`. Its `search.seeds` is its menu, so both are tried at every leaf, and
the module grows nothing. A turn's card plays are the chassis's, grown by the turn search's beam. No action went unused
for want of a payload. The engine gives the pilot every action to see and value; no failure goes back to the rules
stage.

The leaf values by the horizon where this round found it did not. A power down is worth its whole, not a share of the
turns the room has left. Bars standing are worth what they will hold when the next hand brings things in. Hype is worth
its best reader's work over the share of a hand that reader is drawn in, as far as the room can still take it. No term
prices a status by one turn's damage.

The win's 150 at the leaf is not what makes the pilot hold. I read the job's pilot's holds that won a fight (`holds.ts`, 100 runs):
235, median price 10, P90 24. With the win's worth at 150, 30, 15 and 8, the median stays 10 and the P90 moves from 24
to 22. A hold is priced against a burst, which lets the thing out Cornered with every bar gone. I left the win alone.

## The weights

From `yard/`: `pnpm sim:fit --game beast --bot t2 --policy prior --hard --seeds dev --dir games/beast/players/fit
--write games/beast/players/run-policy.json --workers 4`. Two rounds, of 40 runs and 20, from dev seed 5000: 948
labelled decisions in 60 minutes.

- **Split-half agreement where the decision matters: 91.9% of 344.** That is 82.9% of 111 card offers, 96.8% of 219
  map and board choices, and 85.7% of 14 shop visits. The line is `trust.split-half` in `yard/harness/targets.ts`, so
  the fit is used. Over every label it is 52.4% of 948, most of them choices that barely matter.
- **Held out** (every fifth seed): 9.70 health of value lost with the prior table, 5.59 with the fit, 11.88 for a
  random pick.
- **What it learned.** A take costs more (-5.3, against -2), rest is worth more (restBase 6.5, against 0.1), and a
  lead is no longer followed for itself (-2.2, against 5). Each card the cage fires has a weight of its own: A Prize
  Nobody Asked For +4.6, You Won a House! +3.8, Encore +3.6, Selfie +1.5, Hype Man +1.2; Cool Down -1.9, Jump Scare
  -1.4, Peer Pressure -1.4, Double Take -1.1. The lookahead's own verdict on each card is in
  `yard/games/beast/players/fit/cards.tsv`, a take against a skip in health an act: You Won a House! +17.4, the prize
  +9.7, Lean In Hard +6.9, Take Cover +6.8, Encore +6.6; The Big Reveal -19.4, Go Viral -17.8, The Crowd Goes Wild
  -16.1, Peer Pressure -15.2. That is A3's tuning data.
- **Against the default drafting, paired** (`sim:ab`, Hard, the job's pilot):

| Read | Runs won | Paired |
|---|---|---|
| Prior table against the fit, dev 100 to 150 | 54.9% against 94.1% | +39.2 points [+24.6, +53.8] for the fit; discordant 1 to 21 |
| The fit against the fit taking no card, dev 300 to 399 | 98% against 82% | -16 points [-24, -8] for none; discordant 17 to 1 |
| Prior taking cards against prior taking none, dev 0 to 49 | 68% against 36% | -32 points [-46, -18] for none |
| The measuring player, prior against the fit, dev 0 to 39 | 24 of 40 against 38 of 40 | |

I moved the fit's label files (28 MB) to the scratch folder (`fit-labels/`). The lane keeps the config, both rounds'
tables and decisions, the census, `cards.tsv` and `board.tsv`, 348 KB in all.

## Read it again

The measuring player (the turn search with its probes and one line of each outcome) read the same 100 runs. At the
head it shared every kind of the job's pilot's misses, but a ninth as often (56 health against 507). On my test
positions built from the job's misses, without the polish, it already played Duck last and left Hello, Everybody! out of
the room of three moths. So the misorders were mostly a habit of the narrow beam, which the measuring player's distinct
lines and probes mostly avoid. The leaf's bars and its Make Some Noise! were both pilots' faults: each of those tests
fails for both pilots without its mend. The draw ranked last was the job's pilot's alone on its fixture. After the
mends neither pilot makes a plainly wrong choice in its 100 runs.

## Read the game again

On the mended pilots (output in scratch). The boss was read with the measuring player on the prior table, which plays
fights as the fitted one does:

- **`pnpm sim:ends`** (the measuring player on the prior table, Hard, 40 dev runs, `ends-prior.json`): 325 fights.
  Ordinary fights end by turn 2 (median; quartiles 2 and 3), and "far beyond" is past turn 6. Four run past it, all the Counting Man, won in 7
  or 8 turns, and a player five times as wide takes the same turns. None cannot end and none is the player's. T7's read
  had him up to 15 turns. No fight needed mending in the rules (LN152, LN154).
- **`pnpm sim:ends` with the fitted measuring player** (Hard, 40 dev runs, `ends-fit.json`): 310 fights. Ordinary
  fights end by turn 2 (quartiles 1 and 2), and "far beyond" is past turn 5. The 22 past it are all the Counting Man,
  won in 7 or 8 turns, and a player five times as wide takes the same. None cannot end. This player wins 38 of these
  40 Hard runs.
- **`pnpm discover:boss`** (24 confirm runs, each board played 3 times, `boss-prior.md`): the Counting Man met in 57
  fights. Of his 126 turns after set-up none did nothing, and 100 took health. No deck felled him on the first turn. He
  threatens (LN44's last item). No run reached the three elites, so each was read in the lab: the Eyes took health on all
  12 of its turns and the Hall Monitor on all 26.
- **Room by room** (`wall.ts`: each room from full health with the starter, 40 dev seeds, Hard). The job's pilot and the
  measuring player read alike:

| Room | The job's pilot | The measuring player | The careless player | The careless player, holding whenever it may |
|---|---|---|---|---|
| Three Hall Moths | 6.2 | 6.2 | 22.1 (P90 55), 1.2 bursts a fight | 13.6 (P90 23) |
| The laundry (three moths) | 7.3 | 7.5 | 16.4 (P90 38), 0.8 bursts | 12.4 (P90 24) |
| The Barricade (three Night Guards) | 17.8 | 18.3 | 29.2 (P90 60), 3 of 40 lost | 25.3 (P90 48) |
| The Thing with a Thousand Eyes | 6.3 | 5.9 | 8.6 | 8.7 |
| The Hall Monitor | 23.3 | 23.3 | 25.3 | |
| Side by Side (two Rat Swarms) | 17.4 | 17.4 | 15.5 | |
| The Counting Man | 37.8 | 38.6 | 44.1 | |

  In whole Hard runs (`pnpm sim:fights`, the job's pilot, 100 dev runs), the Eyes costs 6.6 a fight, the Monitor 16.4,
  Side by Side 13.0, the Barricade 20.9 and the Counting Man 27.7.
- **One room where the careless player beats the pilots: Side by Side, by 2 health.** The pilots leave both Rat Swarms
  one from their nerve, with 18 bars standing, and shut one door on both the turn after. The careless player cages the
  nearer rat at once and takes one fewer hit. The leaf prices the 18 standing bars for both rats above a door that takes
  every bar for one. I tested one cause: the bars the next hand brings, priced as a shortfall at the door's price
  (`variants/value-shortfall.ts`). It won 58 of 100 Hard runs against the lane's 65 (discordant 1 to 8), so I did not
  take it. Under the old cliff the pilots lost 15.3 here, but 55 runs against 65. This is open.
- **`pnpm discover:census`**: not run. It is A3's census job, about 145 thread-hours at its size on delve's measure.
- **The player-cause reading** (`content.player-cause`, the gate's advisory): the measuring player is trusted.


## Asks

- **T7-act1-wall: answered.** I read Act 1's rooms on this build with the mended pilots (above, "Read the game
  again"). The Eyes is no wall for any of the three players: 5.9 to 8.7 health from full with the starter, on Hard. The
  rooms that cost most are the Counting Man (38), the Hall Monitor (23), the Barricade and Side by Side (17 to 18). The
  cause I tested is the first-timer's play. The careless player (every card in the order dealt, the door held at 7 or
  less) loses 16 to 29 in the open rooms, with 0.8 to 1.2 bursts a fight. Holding whenever it may, it loses 12 to 25.
  So bursts are about two fifths of its extra cost, and the order of its turn (Duck first, noise into a full cage) is
  the rest. The 70 to 0 at 9A was read on a build whose pen burst every turn (LN152 to LN156, mended at T7). The
  Counting Man now ends in 7 or 8 turns, where T7's read had up to 15. The act's tuning (the Barricade's and the boss's
  cost, how much a first turn's order should cost) is A3's and A4's, with these readings.
- **T5-larger-deck: answered,** for the part that is the pilot's. On the mended pilot, taking cards beats taking none:
  the job's pilot with the prior policy wins 68% of Hard runs against 36% for the same pilot taking nothing (50 paired
  dev seeds, -32 points [-46, -18] for none; `sim:ab`). With the fitted policy the same holds: 98% against 82% for
  none (100 paired dev seeds, -16 [-24, -8]). The census that read +0.02 played Duck before the noise and the noise into
  a full cage. Its per-card lifts and theories (1) to (3) are A3's census to read again on this pilot (LN247, LN256).
- **A2-choice-log: filed** to the harness. The job should make the count above itself, so `players.pilot` reads it.

## Late notes

The file held 131 rows (LN6 to LN416, S1-Q1, S1-Q2) at my last read, with none added while I worked. My result lists
every row. Those this stage took:

- **LN44** (placed here). Each item read on the mended pilot. The draw that led the reference player into a burst is
  found and mended: the search ranked a line that stops at a draw by small searches, and played Duck before the noise
  (tests "a draw first" and "the turn's order"). Surprise! is played on 2,318 of its 2,612 turns in hand. The Counting
  Man threatens: 38 health from full with the starter on Hard, and none of his 126 turns after set-up idle. A Hundred
  Days is played where it is plainly right and kept where it would split a cell (test). The pot and Tally Stick are not
  in this build. Everybody Back In's worth is the pool's (A3); the pilot plays it on 53 of its 55 turns in hand.
- **LN293** (placed here). The fights and the boss are read again on this stage's mended pilots (above).
- **LN152, LN154.** `sim:ends` finds no fight the pilots cannot end, and none undone every turn.
- **LN172, LN174, LN175.** No count changed. The gate's two count bands pass at this head.
- **LN179, LN180.** `fights.safe-wait` passes at this head: waiting 4 turns costs 20.0 health in the middle fight. Its
  tuning was carried to A6 (LN388).
- **LN187, LN384, LN385, LN386.** This stage follows the redone mechanic, discards nothing, and changes no screen.
- **L129, LN90** (the stage's rows). Every behaviour test passes, and the plainly wrong list is empty. A card that lifts
  what follows goes first (the power, the Hype maker). One measure is still not trusted: in Side by Side the careless
  player beats the pilots by 2 health (open).

## Decisions

- **The polish is switched by a module, not on for every game** (core `search.reorder`, set by the cage). The
  alternative was to polish every game's best line, which would change the first games' players and their records.
  Evidence: the cage's own rules make order matter (Duck's calm, the noise into the cage). To overrule, make `polish`
  run whenever `params.maxNodes > 1` in `turn-search.ts`, and drop the member.
- **A line that stops at a draw is polished on the chance samples with a search of the turn's own size.** The
  alternative was to leave such lines unpolished. Evidence: 1 plainly wrong turn in 1,892 left that way, 0 after. The
  cost: the job's 100 runs took 73 s with no polish, 86 s with the polish of whole lines, and 123 s with this. To
  overrule, return null in `polish` when `best.chance`; the test "a draw first" then fails.
- **Bars standing as `barsHeld`, not the old cliff and not a shortfall.** Evidence: 65 of 100 paired Hard runs won
  against 55 for the cliff (discordant 11 to 1) and 58 for the shortfall (discordant 8 to 1). To overrule, put back
  `BAR * Math.min(s.bars, need)` in `cageValue`; the bars tests then fail.
- **The leaf's win (150) is left alone.** Evidence: at 150, 30, 15 and 8 the holds that won a fight cost a median 10
  each time, with a P90 of 24 to 22. To overrule, give the game a win of its own at the leaf (`eval.ts` `evaluate`).
- **T7-act1-wall answered, not declined.** I read the act and tested a cause. Its tuning goes to A3 and A4 with the
  readings. To overrule, reopen it with `pnpm yard ask --assign T7-act1-wall --stage <stage>`.
- **T5-larger-deck answered for the pilot's part.** The census's per-card lifts are A3's job to read again. To overrule,
  reopen it the same way.
- **The census was not run.** It is A3's census job, and a slice this seat could run would not judge a dud. To
  overrule, run `pnpm discover:census --game beast` with the fitted measuring player.
- **The fit's 28 MB of labels are kept in the scratch folder, not in the lane.** The brief says `--dir` under
  `players/`, but the label files would ride every clone of a public repository, and a refit after any card change
  makes new labels. To overrule, move `fit-labels/round-*/labels` back under `yard/games/beast/players/fit/`.

## Done and open

**Done.**

- The count no tool makes, by hand (`count.ts`): 0 plainly wrong uses for the job's pilot in 1,880 turns, and 0 for
  the measuring player in 1,901, after 143 and 26 health-costing ones at the head.
- Five pilot defects mended, each held by a test that fails without its mend: the turn's order (the search's polish),
  a draw ranked last (the chance line's polish), the bars standing, a power priced by the turns left, and Make Some
  Noise! priced without a card it doubles. Changed: `yard/packages/core/src/mechanic.ts`,
  `yard/packages/sim/src/turn-search.ts`, `yard/games/beast/mechanics/cage/index.ts` and `value.ts`.
- 70 behaviour tests in `yard/games/beast/test/pilot.test.ts` (35 sides, two pilots), all passing; value.test's two
  old leaf tests rewritten to the mended leaf, and one added.
- `pnpm game --game beast`: ok in 229 s at this head, with the fitted table in place (6,839 fast tests, the 70 here
  among them).
- The run policy fitted at 91.9% split-half where it matters, written to `yard/games/beast/players/run-policy.json`.
  The job's pilot wins 94% of Hard runs with it against 55% with the prior table; the measuring player 38 of 40.
- The game read again with the fitted pilot: fight ends, the boss, room by room.
- The gate at this head (`pnpm yard check --stage A2 --game beast`, in the lane): `content.count-twice`,
  `content.counts-explained`, `content.player-cause` and `fights.safe-wait` pass; `players.growth-use` is untrusted
  (no reading; carried to A6). `players.pilot` fails in the lane only because the job's result lives in the run
  folder. Read there (`--runs` at the trunk's run folder), it passes on the job's 100 runs. That read wrote a verdict
  file into the run folder, which I moved to scratch. The job's own command with the fitted table wins 96 of 100
  Regular runs, never leaves a run unended, and draws no card a run on average without playing it.
- Asks T7-act1-wall and T5-larger-deck answered; A2-choice-log filed to the harness.
- No card, relic, foe or place was added, renamed or dropped, so there is no new art handoff.

**Open.**

- Side by Side: the careless player beats both pilots by 2 health (15.5 against 17.4 from full with the starter). The
  leaf prices 18 bars standing for two rats above a door now that takes every bar for one. The one cause I tested (a
  shortfall price) did worse in whole runs.

**Left.**

- The job's own count of each action's uses (ask A2-choice-log): the job's result is still the head's (62 of 100); the
  stage's end may run it again on the mended pilot.
- The census with the fitted measuring player (A3's census job), and each card's lift read again (T5-larger-deck's
  theories, LN247, LN256).
- A weight per card cannot value a partner or a deck: the same picks in different decks are not tested, nor refunds,
  enablers and payoffs counted together.
- `players.growth-use` cannot read: it needs a file in the run's lab folder and a person's runs of this build.
- Nothing is committed. The stage's end commits the lane.
