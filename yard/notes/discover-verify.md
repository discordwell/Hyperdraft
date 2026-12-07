# The strategy-discovery tool: an independent check

2026-12-07. Checked: `@yard/discover` on branch `yard-meta` at 317ef965, and its report on the noir game, Act 1, Hard
(`notes/discover-noir-act1-hard.report.md`, content 2562539f). The checker did not build the tool.

## Verdict: ready with limits

| | |
|---|---|
| **It can gate now** | A named claim about one card's use, one upgrade's worth in a run, one day-off policy, or one build against the expert's builds, when the claim holds on 48 or more held-out fights and repeats at a second seed. All three of its top noir claims passed a different test here. |
| **It cannot gate yet** | "Has the harness found how a strong player wins this game." It found two of the owner's three lines. Its strongest build is real but is not the owner's, and it cannot draft it. Its card and upgrade tables change with the seed. |
| **Blind?** | To content, yes. On a second generated game it had never seen, it found the pair and never called the trap good (after two fixes), found the day off in 3 of 5 runs, and missed the three-copy card in 17 of 18 runs. |

What is missing, in order of what a tuning run would hit first:

| # | Missing | Evidence here |
|---|---|---|
| 1 | Two seeds by default, and a claim counted only when it repeats. At 16 fights an arm one run's tables are not stable. | Two noir runs: card values Spearman 0.63, 3 of the top 10 shared; upgrade values 0.31, none of the top 10 shared; 1 of 4 flagged card claims repeated. |
| 2 | A read of copies. Every card is read at two copies and the search adds cards by that value. | The probe's three-copy card (+4 HP a fight at two copies, +15 at three) was missed with fights given in 13 of 13 runs, and found once in 5 whole-run runs, by a reference build that happened to hold six. |
| 3 | Flagged claims read again by a second pilot. A claim can hold on held-out fights and be a habit of the pilot. | A card that can never be played was flagged as a pair with a plain card, twice. With the rollout pilot the "pair" is gone (section 1.4). |
| 4 | "Far more than its peers" tested on the held-out fights. Today only the sign is. | talk_him_down's upgrade: +17.9 on the working fights, +4.5 held-out, still reported as "far more than other upgrades". |
| 5 | A gauntlet that holds every boss, or the fights where runs die. | At seed 1 the boss where 16 of the reference's 31 deaths happened (the_ledger_cage) was not in the gauntlet. At seed 2 it was, and another boss was out. |
| 6 | A search that does not stop at the ceiling. The best build ends an act at 69 of 70 HP. HP left cannot rank anything above it. | Section 2, claim 3. The search looked at 50 builds. |
| 7 | Acts 2 and 3. The owner's build is a three-act build. | In Act 1 the Grit and multi-hit pairs add +0.4 to +1.2 damage a turn beyond their sum (64 fights each, none clear of zero). |
| 8 | A drafter that turns the values into runs that beat the expert. | The tool's own line: 70% against 73% (its number). |
| 9 | A pilot and a reference fitted to the game in hand. Both are fitted to noir (the leaf's weights, the run policy's weights, its census of elite losses). | Code reading, section 1.1. |

## 1. Is it blind?

### 1.1 The code

| Looked for | Found |
|---|---|
| Ids or names of noir | None. `test/no-ids.test.ts` passes, and now also holds the probe game's ids and names. |
| A special case for discarding | None by name. The "uses" stage switches off, for any card, its play, its text on being spent, or its marks. Those are the engine's three uses of a card, so the stage is general to the engine. It is also exactly the stage that finds the owner's card: a second use of another shape (a card worth keeping in hand, a card worth removing from the fight) has no stage. |
| Numbers tuned to noir | None read from noir. Fixed numbers that shape results: 2 copies a card (`COPIES`), 3 robust standard deviations for "far", a loss at minus 40% of max HP, 2 cases a tier, stress 1.5, the shell rule (start deck under 50% wins). |
| A planted proof tuned to pass | Yes, once, and said so in the builder's notes: the planted pair was strengthened after the first one was not found. The probe game below was written without that loop. |
| What the tool is handed | `bin/discover.ts` fixes the reference as the engine's turn-search player. Its leaf weights and its run policy (card features, day-off weights, a census of HP lost in elites) were fitted on noir. A new game gets a noir-fitted "strongest preset" until its own fit is made. |

### 1.2 A second game the builder never saw

`packages/content-probe` (new). 14 reward cards, 4 fights, a whole run layer, roles placed by seed.
`pnpm discover:probe-truth` measures each plant with its own fight and run loops and nothing of the tool.

| Plant | Shape | Truth (seeds 1 and 2; 96 fights an arm; 60 runs an arm) |
|---|---|---|
| lock | A pair by enabling. One card costs 5 energy of a turn's 3 and cannot be played without the other, which gives energy. | The pair beyond its two cards: +11.9 [8.1, 15.7] and +12.8 [8.9, 16.7] HP a fight; +9.4 and +9.7 damage a turn. The locked card alone: -9.0 and -10.0. |
| trio | Strong only at three copies. Each copy is played once a fight; the third gives 6 Grit. | 2 copies +3.7 [1.2, 6.2] and +6.5 [3.5, 9.5]. 3 copies +15.1 [11.1, 19.2] and +14.7 [10.8, 18.7]. 4 copies +19.2 and +18.3. |
| trap | The biggest printed hit for 1 energy; its target gains 3 Grit for the fight. | -4.1 [-8.8, 0.6] and -2.6 [-7.4, 2.1] HP a fight, with +3.6 and +4.1 damage a turn. |
| economy | The day off always spent on Study against the reference's own mix (it Studies on about half its days off). | The build it leaves: +5.7 [2.5, 8.9] and +4.9 [1.4, 8.3] HP a later fight. Survival +1.7 points [-4.1, 7.5]. A moderate effect, not a large one. |

The tool's score, final code:

| Plant | Fights given (13 runs: 4 games at 48 fights an arm; game 1 at 12, 24 and 48 fights, 3 tool seeds each) | Whole runs (5 runs: 3 games, 3 tool seeds on game 1) |
|---|---|---|
| lock | Found 13 of 13. | Found 5 of 5. |
| trio | Missed 13 of 13. A build holds at most 2 of a card there. | Found 1 of 5. A run holds 7 or 8 copies, and the search still adds by the value at 2. |
| trap | Never called good. Called bad once. | Called good once before the fix below, never after (4 runs). |
| economy | Not played. | Found 3 of 5. In the other two the forced arm read +7.6 [5.4, 9.9] and did not hold on fresh seeds, and +2.2 [-0.7, 5.1]. |

Cost of one probe run at 24 or 48 fights an arm: 4.4 to 9.9 thread-minutes, 4,400 to 8,500 fights, 110 to 155 s on 4 workers.

### 1.3 The builder's planted game, on seeds it never ran

Seeds 7, 8, 9, 10, at the acceptance budget: all three plants found on all four, no decoy called good.
Seeds 1 to 6 again with the fixes below: all six pass, with the same extra pair on seeds 1 and 6 that the builder
reported. The builder's claim stands.

### 1.4 Two faults the probe found, fixed with tests

| Fault | Seen | Fix | Test |
|---|---|---|---|
| A card flagged "nobody should take it" in the same report that flags it as half of a pair, or flags its upgrade. | The probe's locked card, every run. The planted game's upgrade card, seeds 2 and 10. | `cardsNobodyTakes` leaves out a card named by a held finding that says when to take it. | `test/claims.test.ts`; `test/probe.soak.test.ts`. |
| A pair flagged by damage a turn though the two together lose HP. | The probe's trap with the energy card: +1.8 damage a turn beyond their sum, 16 HP a fight worse than the energy card alone. | `pairClaims`: a pair must be worth more than neither card, and no less than its better card alone. | `test/claims.test.ts`; `test/probe.soak.test.ts`. |

One false pair is left, and it is a limit, not a bug. On probe game 1 the tool twice flagged the locked card with a plain
card (Shaken 2 and 3 Block). It held on held-out fights (+16.0 [8.9, 23.1]). The locked card was never played. With my
own loop, in the race fight: start deck 6.0 HP left; with the plain card -3.8 (the pilot plays it 9 times and loses the
race); with the plain card and the dead card 22.4. The pilot plays the plain card less when the dead card is in hand.
With the rollout pilot the three read 17.0, 24.8 and 20.4, and the dead card is worth what Junk is worth. So the lab
measured a habit of its pilot. A second pilot on flagged claims would have caught it.

## 2. Is it right? Its top three noir claims, each tested another way

`packages/discover/test/verify/noir-claims.ts` (new): its own fight and run loops, seeds the tool never used, its own
change to the content. It reads from the tool only the builds its report names.

| Claim (the tool's number) | Tested by | Result |
|---|---|---|
| 1. Spit on Your Hands: being spent is worth more than its play. Spent text +4.8 [2.3, 7.4] HP a fight. | The card with its spent text removed by my own edit, in the report's shell, 48 fights an arm: on all six elite and boss cases at 55 HP; on the report's four at its HP; and by a pilot with twice the beam. | **Holds.** +6.4 [3.5, 9.4]; +12.6 [8.8, 16.4]; +5.8 [2.6, 9.0]. It is played on 30 to 34% of draws and spent on 53%. loose_thread, the second card of this shape: +6.0 [2.7, 9.3]; +8.6 [4.3, 12.8]; +10.6 [6.3, 14.9]. |
| 2. Upgrades. Never upgrading costs 20 points of survival [-32.8, -7.2]. | 100 whole runs on fresh seeds by my own loop: the reference; the reference that ends every Study at once; the reference that never Studies. | **Holds.** Survival 82, 67 and 70 of 100. Never upgrading: -15.0 points [-22.2, -7.8], HP at the end -6.7 [-9.1, -4.4]. Never Studying: -12.0 [-19.7, -4.3]. The reference holds 1.07 upgrades a run, so this is the worth of about one upgrade. |
| 2b. Two upgrades "worth far more than other upgrades": haymaker +9.1 [5.0, 13.1], talk_him_down +4.5 [1.4, 7.6]. | The same three conditions as claim 1. | **Positive, smaller, and not outliers.** haymaker (1 copy): +2.4 [-0.8, 5.6]; +5.6 [1.7, 9.6]; +5.8 [1.5, 10.0]. talk_him_down (2 copies): +5.4 [1.4, 9.4]; +7.7 [3.9, 11.4]; +4.9 [3.0, 6.8]. In the second noir run neither was flagged (haymaker +1.3 [-3.6, 6.1]); two other cards were. |
| 3. The best build: 52.8 HP left and 100% wins, against 32.2 for the expert's median build. | (a) Both builds and the leaving builds of 25 fresh reference runs on all six cases at 55 HP, 36 fights each. (b) Each build held from the first fight through the eight cases of each of those 25 runs, from 70 HP, with the game's heal after a case and no day off. | **Holds as a deck.** (a) 52.8 against 33.2: +19.5 [12.7, 26.4]. The expert's 25 builds: median 37.4, best 48.9; none reaches it. It also wins the two cases outside the gauntlet (55 against 32, 52 against 52). (b) All three clear 25 of 25 acts. HP at the end: 69.4 of 70 for the best build, 41.9 for the shell, 41.0 for the run's own leaving build. |

Does the build beat the expert preset? As a deck, by about 20 HP a fight and 27 HP over an act. As a player, no: nothing
drafts it. The tool's own line, with its values as the drafter, survives 70% against 73% (-2.5 points [-19.3, 14.3], its
number). The build needs two copies each of two uncommon Habits. "Reachable" in the report means the counts fit a run
that buys at every Fence, not that the offers come.

## 3. Does it find what the owner found?

| The owner (BRIEF 5.10, 5.11) | The tool | Checked here |
|---|---|---|
| "The card that gives you a strength when you toss it is actually incredibly powerful." | Found, first in its findings, in both noir runs. | Holds (claim 1). |
| "You should change the power level of upgrading." | Found: one upgrade a run is worth 15 to 20 points of survival. | Holds (claim 2). |
| "The deck that I did well with was draw-heavy, plus strength gain, plus multi-hit, and then plus big blocks." | Not found. Its best build has the draw and the Block, no Grit and no multi-hit. | In Act 1 the pairs do not multiply enough to see. With the tool's own pair measure on 64 fresh fights, damage a turn beyond their sum: spit_on_your_hands with flurry +0.9 [-0.4, 2.2]; knuckle_up with flurry +1.2 [-0.1, 2.5]; knuckle_up with combination +1.2 [-0.2, 2.6]; spit_on_your_hands with sucker_punch +0.4 [-0.8, 1.6]. The owner's deck won three acts on another build of the game; the tool read one act. |
| "The only way to scale damage is the grit." "Nothing that feels like it's going to absolutely pop off." | It says nothing pops off: the best build deals 7 to 19 damage a turn for 15 turns. It does not say Grit is the only scaling. | Not tested. |
| "Study ... is the usual pick. Fence sometimes beats Study if you have a lot of cash. Rest is something that you do when you have to." | Agrees in part: any one day off taken every time is worse than the reference's mix (-25 to -37 points); never Rest -17.5. | Not tested beyond claim 2. |

What it found that the owner did not say:

| Finding | Standing |
|---|---|
| loose_thread is a second card whose spent text is the card; the expert takes it at 1 of 32 offers. | Holds here on three reads. Not flagged in the second noir run, whose shell already held one copy. |
| The Habit that gives Block on every spent card is the strongest single card (+14.5 and +15.6 in the two runs), and a Block engine around it ends Act 1 at full HP. | Holds here (claim 3). This is a balance finding about this content: an Act 1 fight can be outlasted. |
| The expert never upgrades rumor_mill. | Repeats: its upgrade is +9.4 [6.5, 12.4] for 2 copies in the second run. |
| Elites do not pay the reference (-42.5 points of survival when forced). | Not tested. |
| A rollout pilot beats the lab's pilot by 5.9 HP a fight; the pilot leaves 0.8 HP a turn. | Not tested. It matters to every lab number: the pilot's slack is as large as the effects read. |

## 4. What a tuning run needs in order to trust it

### 4.1 Run time

| Run | Measured here |
|---|---|
| A planted or probe game, fights given, 48 fights an arm | 110 to 135 s on 4 workers; 4.3 to 8.8 thread-minutes; 6,900 to 8,600 fights. The builder's figure stands. |
| The same with whole runs | 110 to 155 s; 7 to 10 thread-minutes. |
| Noir Act 1 Hard, shell-level stages only (200 reference runs, 6 runs an arm, card values, upgrades, uses, 8 pairs, relics, confirmation; no search generations, no best-build stages, no horizon, no pilot study) | 27 minutes on 3 workers; 80 thread-minutes; 6,047 fights at 0.8 s. |
| Noir at the builder's budget | Not run again. Its 12 thread-hours is consistent with the fight costs seen here. |

### 4.2 Variance between two noir runs with different seeds

Seed 1 is the builder's run. Seed 2 is mine, the same code, the same 16 fights an arm.

| | Seed 1 | Seed 2 |
|---|---|---|
| Gauntlet | sorkins_vault, the_roofs, the_school_on_cable_street, twelve_dollars_and_a_watch | the_ledger_cage, the_roofs, the_school_on_cable_street, twelve_dollars_and_a_watch |
| Shell (the reference's median build) | 18 cards, 2 relics | 17 cards, 1 relic. The two share 2 of the 8 and 7 cards they added to the start deck. |
| Cards with an interval clear of zero | 7 above, 21 below | 17 above, 2 below |
| Flagged and held | spend spit_on_your_hands; spend loose_thread; upgrade haymaker; upgrade talk_him_down | spend spit_on_your_hands; upgrade case_file; upgrade shoe_leather |

| Table | Spearman between the runs | Top 10 shared | Opposite sign |
|---|---|---|---|
| Card value in the shell (100 cards) | 0.63 | 3 (filing_system, coffee_royale, fire_escape) | 32 |
| Upgrade value (100 cards) | 0.31 | 0 | 31 |
| Relic value (56 relics) | 0.88 | 7 | 11 |

Of the 42 cards whose interval excluded zero in either run, 5 did so in both. talk_him_down read -8.5 [-19.2, 2.2] in one
run and +12.1 [6.6, 17.5] in the other. A value is a value in one shell on one gauntlet, and both moved with the seed.

On the generated games the plants are two to three times the size of noir's real effects, and they are found at every
seed. That proof says the method works on large effects. It does not say the budget is enough for noir's.

### 4.3 The smallest budget at which its top claims are stable

| Fights an arm | What repeats |
|---|---|
| 12 (generated games) | Every plant but the three-copy card found, 6 of 6 runs. Two false flags in 6 runs (a decoy's upgrade; a false pair). |
| 16 (noir, the budget used) | 1 of 4 flagged card claims repeats across two seeds. A paired difference has a standard deviation of 12 to 14 HP a fight for a card and 8 to 10 for an upgrade, so an interval is plus or minus 6 to 7 HP and plus or minus 4 to 5. Noir's real effects are 5 to 8. |
| 24 and 48 (generated games) | Every plant but the three-copy card found, 12 of 12 runs; no false flag with fights given. |
| 48 (noir, my re-reads of its four flagged claims, three conditions each) | 11 of 12 intervals clear of zero. |

So: 48 fights an arm (12 shuffles of 4 fights), three times the budget used, with held-out confirmation on 64, at two
seeds. At 0.8 s a fight the shell-level stages are then about 4 thread-hours a seed, 1 hour on 4 free workers. That
figure is worked out from the costs measured here, not run.

## 5. Rules for a tuning run that uses it now

- Act on a finding only when it holds in two runs with different seeds.
- Read a table row (a card's value, an upgrade's value) as "in this shell, on these four fights, by this pilot". Do not
  rank cards by one run.
- Treat "the strongest build" as a strong deck that exists, not as the best line or the only one. Check it for a
  ceiling: if it ends fights near full HP the act can be outlasted, and that is the finding.
- A pair or a card that pays at three copies may be there and not reported.
- Before a new game: fit the pilot and the run policy to it.

## 6. What changed in the repository

Branch `yard-meta`.

| File | Change |
|---|---|
| `packages/content-probe/` | New: the probe game and its test. In the gameplay loop (vitest's game project, `loops/game.ts`, the typecheck script). |
| `packages/discover/bin/probe-truth.ts`, `bin/probe-check.ts`, `src/probe.ts` | New: the plants measured without the tool; the tool's report scored against them (`pnpm discover:probe-truth`, `pnpm discover:probe`). |
| `packages/discover/src/discover.ts`, `src/stages.ts`, `src/stats.ts` | The two fixes of section 1.4 (`cardsNobodyTakes`, `pairClaims`, `PairRow.overBetter`; `robustZ` moved to `stats.ts`). |
| `packages/discover/test/claims.test.ts` | New: 10 fast tests for the two fixes. |
| `packages/discover/test/probe.soak.test.ts` | New: the probe acceptance. The three-copy card is held with `it.fails`, so closing the miss turns the test red. |
| `packages/discover/test/no-ids.test.ts` | Also holds the probe game's ids and names. |
| `packages/discover/test/verify/noir-claims.ts` | New: the noir checks of section 2. |
| `README.md`, `packages/discover/README.md` | The new commands and the probe's score. |

Final acceptance, this code:

| Check | Result |
|---|---|
| `pnpm game` (every gameplay typecheck, the fast tests, the wiki check) | 151 test files, 3,002 tests pass. |
| `pnpm discover:plant --seeds 1,2,3,4,5,6` | All six pass. |
| `pnpm discover:probe --seeds 1,2,3,4 --mode lab` | The pair found 4 of 4; the three-copy card missed 4 of 4; the trap never called good. |
| Soak: `test/probe.soak.test.ts`, `test/plant.soak.test.ts` | 9 pass, 2 expected failures (the three-copy card, with fights given and with whole runs). 273 s. |

Outputs of every run above are in `packages/discover/out/verify*/` on this machine (ignored by git).

## 7. Run it again

```
pnpm discover:probe-truth --seed 1 --shuffles 24 --runs 60
pnpm discover:probe --seeds 1,2 --mode lab
pnpm discover:probe --seeds 1 --mode runs
node packages/discover/test/verify/noir-claims.ts --part uses|upgrade|runs|build|replay [--at gauntlet] [--bot JSON]
pnpm discover --game @yard/content-noir#noir --hard --budget full --seed 2 --workers 3 --set armRuns=6 --set shuffles=4 \
  --set confirm=8 --set quick=2 --set modesTop=3 --set pairsTop=4 --set pairsPool=8 --set pairsKeep=8 --set generations=0 \
  --set laterStress=0 --set regret=0 --set refit=0 --set pilotOnBest=0 --deadline 1 --out DIR
```
