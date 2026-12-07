# discover: the strategy-discovery player (notes)

Branch `yard-meta` (cut from `yard-core2` 2562539f on 2026-12-06). Append-only
working notes. The result is in section "Report" at the end once it exists.

## 2026-12-06 start

Task: a tool, generic to any content package on this engine, that plays a game
nobody explained to it and reports what a strong player would learn. Proven on
a planted synthetic package, then run on Four Dollars Act 1 on Hard.

Read first: `docs/yard/harness/audit-players.md` (methods A to M, tests 1 to 7),
`owner-ledger.md`, `audit-tools.md`, `audit-process.md`.

Baseline measured here before any change (`sim:runs --skill expert --hard
--runs 80 --workers 4`, dev[0..80), content 2562539f): 63 of 80 won Act 1
(79%); 1.10 s a run a thread. Deaths: sorkins_vault 6 of 17, the_ledger_cage 7
of 53, the_roofs 2 of 8 (the three boss variants), one each at
ninth_street_shakedown and wine_cellar. Elite big_sals_back_office is entered
79 times of 80 and never lost. Most fights are won on the case track ("by
symbols"), boss fights last 9 to 10 turns.

Plan:

- `packages/discover` (`@yard/discover`): lab, masks, values, pairs, search,
  between-fight actions, gap, regret, report; `bin/discover.ts`.
- `packages/content-plant`: a generated package with hidden answers.
- No content id or name in `packages/discover`; a test scans for them.

## 2026-12-06: the tool and the planted proof

Built `packages/discover` and `packages/content-plant`.

- Lab unit: HP left as a fight ends, a loss counts minus 40% of max HP. Every
  arm is cached and paired on the same fights and shuffles.
- Events cost nothing measurable (noir elite and boss fights: 290 to 340 ms a
  fight with or without them), so every lab fight records card uses and damage
  by turn.
- First pair measure failed and was replaced. On HP left the planted pair read
  -1.0 [-6.8, 4.9] beyond its two cards while each card alone read +4 and +7:
  the outcome saturates (two cards that each save a fight cannot save it
  twice; the audit saw the same, section 2.2). Pairs are now also read by
  damage a turn, which does not saturate. A pair is flagged when its
  interaction stands more than 3 robust SDs from the other pairs' and its
  interval is above 0, then measured again on held-out shuffles.
- The first plant was too weak to be a combo (source 2 stacks, user 2x3: +3
  beyond). Now: the source gives 3 lasting stacks, the user hits 1 six times.
- Planted proof, six seeds, small budget with 12 working and 16 confirm
  shuffles, 4 workers: all six find the pair, the spend card and the upgrade;
  no decoy is flagged as good. Seeds 1 and 6 also flag a second pair (the
  multi-hit user with the spend card, whose spent text gives the same lasting
  stacks): a real combination the generator did not intend, not a decoy.
  Cost: 6 thread-minutes and 7,360 fights a game (96 s wall on a quiet machine).
- A noir fight in the lab costs about 0.3 thread-seconds. The start deck wins
  1 of 18 elite and boss fights at 50 HP, so on noir the shell cards are read
  in is the reference player's median build, not the start deck (the tool
  picks this itself when the start deck wins under a quarter of the gauntlet).

## 2026-12-06: first noir runs, and what they changed in the tool

Two smoke runs on noir Act 1 Hard at tiny budgets (2 shuffles; then 12 cards
only) to prove the whole loop. They changed the tool:

- A real mid-run build costs 0.7 to 2 thread-seconds a fight here (machine
  load 20 to 37 from other runs), against 0.3 for the start deck. A full noir
  run is hours, not minutes. Budget is the binding limit.
- The start deck wins 17% of the gauntlet, so cards are read in the
  reference's median build (the shell).
- The gauntlet is now at most 2 cases a tier, the ones that cost the reference
  most HP. As chosen from 200 reference runs: sorkins_vault at 54 HP,
  the_roofs at 44, the_school_on_cable_street at 60, twelve_dollars_and_a_watch
  at 65. The elite the reference takes in 99% of runs and never loses is not
  in it.
- "Always take X when legal" was the wrong arm for a day's choice (always Rest
  rests on full health). A kind with sibling kinds of the same action type is
  now forced "instead": taken whenever the reference picked a sibling and it
  is legal. Mirrored kinds (take a card, skip a card) run once.
- A bug: an action literal that is also a key of a content table read as a
  content entry (the day-off literal for the shop is a key of the economy).
  Content tables are now only records whose entries carry their own key as
  `id`. Caught by the smoke report, covered by `runs.test.ts`.
- The reference's runs hold at most 2 upgrades (90th percentile), because it
  Studies on a third of its days off. Bounding the search by the reference
  alone would hide what a player who always Studies or takes every elite can
  build. Bounds are now a union: one set for each way of spending a run that
  was played (the forced arms), and each best build says which runs reach it.
- Uses are read three ways (play, spent text, marks) with a best use.
- The pilot: every number of its leaf is doubled and halved on the best build
  and the shell; kept moves are confirmed together on held-out fights; a
  ladder (greedy, the pilot, twice the search, rollouts) is read on the same
  fights; regret is measured for the pilot and, if a refit is adopted, for the
  pilot before it. The regret judge also tries the pilot's own plays with
  other spends, because the search's leaf picks one spend a plan by its own
  prices.
- `pnpm discover:look` reads single claims of a report on fresh shuffles.

Planted proof after all of that: seeds 2 and 5 pass with fights given; seed 3
passes with whole runs (fights and bounds from the reference's runs).

## 2026-12-06 evening: the noir run, and the machine

The machine was loaded by other runs all evening (load average 100 to 380 on
16 cores; headless browsers and 8-worker sims from other sessions). At its
worst this run played 8 fights in 90 seconds. Three changes to the tool came
from that, and all three are worth keeping:

- **A disk cache** (`src/cache.ts`): every fight, harvest chunk and regret job
  is kept in `cache.jsonl` in the out folder, keyed by the game's content hash
  and everything that decides the result. A stopped run started again replays
  from disk (the planted game: 94 s the first time, 0.3 s the second), and a
  larger budget plays only what is new.
- **Stage snapshots**: each stage writes what it found to `stages/NN-name.json`
  as it ends.
- **First things first**: the shell-level findings are confirmed before the
  search, the horizon stage runs right after it, and the pilot refit and the
  regret are a second pass (`--set refit=0 --set regret=0` first).

Other changes from reading the first results:

- Fights of a real build cost far more than the start deck's: the shell 0.7
  thread-seconds, with a relic that makes every spent card its own choice 1.5
  to 1.9, with eight draw cards 1.2 (all under load). The search's builds
  are the slowest. Budget knobs `neighbours` and `neighbourRelics` limit how
  many cards and relics are read inside the best build.
- A claim its held-out fights leave open (mean on its side, interval across
  zero) gets twice the held-out fights, twice at most. The Spit claim was
  +3.2 [-0.1, 6.5] on 32 held-out fights and +4.8 [2.3, 7.4] on 64.
- The horizon stage (`src/later.ts`): the best build on Act 1's own fights is
  a Block engine that outlasts them in 15 turns. An act's own fights cannot
  say what a later act needs, so mechanics (by tag) and a short build search
  are read again with every enemy's HP times 1.5.

## Report (2026-12-06, end of day)

Commands, from `yard/`:

```
pnpm discover --game @yard/content-noir#noir --hard --budget full --set shuffles=4 --set confirm=8 \
  --set quick=2 --set pairsPool=16 --set pairsKeep=20 --set population=10 --set generations=6 \
  --set children=18 --set modesTop=4 --set armRuns=40 --set neighbours=16 --set neighbourRelics=8 \
  --set laterGenerations=2 --set regret=30 --set pilotOnBest=0 --out packages/discover/out/noir-act1-hard
pnpm discover:plant --seeds 1,2,3,4,5,6
pnpm discover:look --game @yard/content-noir#noir --report packages/discover/out/noir-act1-hard --in shell ...
```

The tool's own report for the noir run is `notes/discover-noir-act1-hard.report.md`
(content 2562539f, Act 1, Hard, pilot the `expert` preset's turn search).

### The planted proof

`pnpm discover:plant --seeds 1,2,3,4,5,6`, final code, 4 workers, 9 min 52 s:

| Seed | Pair | Spend card | Upgrade | Decoys called good | Also flagged | Thread-min | Fights |
|---|---|---|---|---|---|---|---|
| 1 | found | found | found | none | the multi-hit card with the spend card | 6.8 | 8,032 |
| 2 | found | found | found | none | nothing | 5.8 | 8,304 |
| 3 | found | found | found | none | nothing | 9.3 | 8,080 |
| 4 | found | found | found | none | nothing | 6.0 | 8,496 |
| 5 | found | found | found | none | nothing | 4.9 | 7,344 |
| 6 | found | found | found | none | the multi-hit card with the spend card | 4.2 | 7,368 |

The extra pair on seeds 1 and 6 is real: on those seeds the spend card's spent
text gives the same lasting stacks the pair's source gives.

One miss in the other mode. With whole runs (fights and bounds from the
reference's runs, 3 fights, 18 an arm), seed 4 at the small budget: the planted
upgrade was the top upgrade (+19.2 [8.9, 29.4], next +10.6) but 2.7 robust SDs
from its peers, under the 3 the tool asks for. Not flagged.

### Noir Act 1 on Hard: what the blind tool found

Gauntlet (from 200 reference runs, 84.5% survive): sorkins_vault at 54 HP,
the_roofs at 44, the_school_on_cable_street at 60, twelve_dollars_and_a_watch
at 65. 16 working fights an arm, 32 held-out. Unit: HP left, a loss -28.

| Asked | Found? | The tool's numbers |
|---|---|---|
| The card discarded for Grit | **Yes.** Flagged `spend spit_on_your_hands`: "being spent is worth more than its play: its second use is the card". | Spent text +7.4 [2.8, 11.9]; held-out +3.2 [-0.1, 6.5] on 32 fights, +4.8 [2.3, 7.4] on 64. Its play -0.8 [-3.2, 1.6]. The reference plays it 29% and spends it 60% of draws, and takes it at 40 of 86 offers. Its upgrade -1.1 [-7.1, 4.9]. |
| A second card of the same shape | Yes, not asked for: `loose_thread`. | Spent text +8.4 [1.4, 15.3], held-out +7.1 [2.6, 11.6]. The reference takes it at 1 of 32 offers. |
| The value of an upgrade | **Yes**, three ways. | Lab, shell: mean upgrade +2.9 HP a fight (2 copies), 23 of 100 with interval above zero, none below; two outliers confirmed (haymaker +12.1, held-out +9.1 [5.0, 13.1]; talk_him_down +17.9, held-out +4.5 [1.4, 7.6]). Lab, best build: all upgrades +2.9 [0.8, 4.9]; the best single one +2.2 in every later fight; 10 HP +8.6 once; best relic +3.8 [-0.7, 8.2]. Whole runs: never upgrading -20 points of survival [-32.8, -7.2], later value -12.2 [-18.2, -6.1], held again on fresh seeds (-9.5 [-14.8, -4.1]): flagged "always right". |
| Days off | Reported. | Never Rest: survival -17.5 [-31.6, -3.4], later value -3.6 [-10.9, 3.8]. Never Study: survival -10.0 [-22.0, 2.0], later value -7.0 [-13.6, -0.3]. Never the Fence: -7.5, -5.8. So Rest keeps this act alive and Study is what the build keeps. Any one of the three taken on every day off is worse than the reference's mix (-25 to -37 points). |
| An elite for a reward | Reported: it does not pay the reference. | Elite instead of another lead whenever one is on the board: survival -42.5 [-62.6, -22.4], later value -11.4 [-21.6, -1.2]. |
| The build of draw, Grit, multi-hits and big Block | **No.** Two of four. | Best build (52.8 on held-out fights, 100% wins, against 32.2 for the reference's median build): a Habit that gives Block whenever a card is spent and at turn end (filing_system x2), energy and drinks (coffee_royale x2, bourbon, rotgut x2, rainy_day_fund x2), fire_escape, theory, one upgrade, two relics. Block and draw are in it. Grit and multi-hit are not. Reachable only by a run that always buys at the Fence. |
| Nothing pops off | Yes. | The best build's damage by turn: 7, 8, 11, 10, 15, 14, 9, 12, 16, 12, 17. Fights last 15 turns. |
| Where the expert differs | Yes, by decision (report section e). | Builds: 2.1 energy cards against 6, 0 Block-on-spend Habits against 2. Rewards: loose_thread at 3% of offers, rotgut 45%, the_fix_is_in 0%. In fights: plays Spit 29% of draws. Upgrades: never needle_beer or rumor_mill (+3 a fight each). |
| The tool's line beats the expert in whole runs | **No.** | Its values as the drafter, 40 fresh seeds: survival 70% against 73%, -2.5 [-19.3, 14.3] points; later value -1.8 [-9.6, 6.0]. |

### Why the build is not the owner's: three causes tested

| Cause | Test | Result |
|---|---|---|
| The horizon: Act 1's fights can be outlasted | Every enemy's HP times 1.5 | The Block build still wins all 32, at 47.3 HP, in 26 turns. HP alone only makes a fight longer. The first stand-in was wrong, and stress now also scales every hit on the player. |
| The same, with hits times 1.5 too | The horizon stage; 20 builds searched under stress | The Block build 24.3 [15.5, 33.2], 84% wins, and still the best found. The reference's median build wins 2 of 32. Mechanics that rescue it most: draw +31.7 [18.5, 44.9], damage +21.1 [6.5, 35.8], energy +17.0, Grit +8.1 [-2.1, 18.3], Block +2.4 [-2.8, 7.6], multi-hit +2.3 [-2.6, 7.2]. |
| The owner's package by name (my probe, not the blind tool): 2 each of spit_on_your_hands, flurry, knuckle_up, walk_it_off into the shell, 32 fresh fights | `discover:look --with` | As the act stands +5.9 [2.0, 9.9] HP, fights 8.9 to 6.3 turns, damage a turn 17.0 to 22.2. The tool's package (filing_system, coffee_royale, bourbon, rainy_day_fund) +16.0 [11.5, 20.5]. With HP and hits times 1.5: the owner's -4.2 HP, 19 wins of 32; the tool's 33.4 HP, 32 of 32. |
| The pilot | The same two packages by the rollout pilot | Owner's +6.8 [2.4, 11.2], tool's +17.1 [13.1, 21.0]. The order holds. |

So the owner's package is good and the tool measures it as good. On this
worktree's Act 1 a Block engine is better by a wide margin, with either pilot,
and with enemies half again as big. That is a finding about this build of the
game (a fight has no clock, and Block on every spend makes outlasting nearly
free), not a blind spot of the instrument. Whether it holds on the three-act
build the owner played is not tested here.

### The pilot

| Measure | Result |
|---|---|
| Regret, 30 turn-start positions on the shell, against a search with 4 times the beam and 16 times the nodes, 7 plans each played to the end on 12 worlds | Mean 0.8 [-0.3, 1.9] HP a turn. The judge chose another plan at 14 of 30; 4 positions over 3. Earlier, 6 positions each on two other noir builds: 0.2 [-1.2, 1.6] and 0.5 [-1.2, 2.2]. |
| Leaf refit, 87 arms on the shell | One move won on the working fights (+4.2 [0.0, 8.3]) and did not hold (+0.4 [-1.3, 2.0]). Not adopted. |
| Ladder, shell, 32 held-out fights | Greedy 24.8 (-7.3 [-12.5, -2.0]). The pilot 32.1. Twice the beam, three times the nodes 34.9 (+2.9 [-0.4, 6.1]). Four rollouts to the end each turn 38.0 (**+5.9 [2.6, 9.3]**) at 3.4 s a fight, about ten times the pilot. |

A stronger pilot exists and the tool did not use it for the lab: too slow.

### What it still misses

1. The owner's build (above).
2. It does not beat the expert in whole runs. Its card values are per-card
   values in one shell; a drafter needs more than that.
3. Pairs on a large pool: 120 pairs among 16 candidate cards of 4,950. No
   noir pair was flagged. The Grit and multi-hit pair was never tried: neither
   card was a candidate.
4. Multi-hit and Grit read weak as cards (flurry -3.9 [-13.5, 5.6], knuckle_up
   +3.1 [-3.0, 9.2] in the shell). At 16 fights an arm a card needs about 7 HP
   a fight to clear zero.
5. The pilot study ran on the shell only. The best build's fights cost 7
   thread-seconds each.
6. Elites are read through the reference's runs, which die in them. What an
   elite is worth to the best build's run is not measured.
7. "Held" is not a use the masks switch off. Ordinary fights and Acts 2 and 3
   are outside the gauntlet.
8. Regret puzzles solved exhaustively (audit test 4's second half) were not
   built.

### What it costs

| Run | Cost |
|---|---|
| A planted game, fights given | 4 to 9 thread-minutes, about 8,000 fights, 100 s wall on 4 workers. |
| Noir Act 1 Hard at this budget | 14,200 lab fights, 200 reference runs, 24 forced arms of 40 runs, 80 more runs, 30 regret positions. About 12 thread-hours, so about 3 hours on 4 free workers (estimate from the stages' own times). It took 5 hours 40 minutes of wall time here, in eleven starts, because the machine's load was 100 to 450 for most of it. |
| Where the time goes | The forced whole runs with their later fights (40 min). The search and anything on its builds: a fight of the best build costs 7 thread-seconds against 0.7 for the shell. The horizon under stress. |
| A closer look at one claim | Seconds to a few minutes (`discover:look`). |

The per-stage times in the committed report are of the last start only, which
read everything but 896 fights from disk. Results now carry what they cost
when played, so a replayed report gives the whole cost; this run's earlier
results were kept before that.
