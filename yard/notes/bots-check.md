# Bots check: the four bot steps checked without trusting them, the merges, the baseline

Owner of this file: the bots-check step. Appended as work goes; continue from here.

Labels: measured (I ran it), inferred (read from code or reasoned from runs), guess.

## 2026-12-04 02:55 start

- Branch `yard-bots` at 2234293a (bots-calibrate's notes). yard-fixes head e3f2dfbd (F1/F2 fix 8d98017d), main line head 826195a8. Load 6-19 on 16 cores.
- Read: worker.md, act1-diagnosis-sim.md, balance-bots.notes.md, fixes-check.md, bots-tools/leaf/scorer/calibrate notes, the refuter's notes (big-fluffy act1-diagnosis.notes.md, read only), the content diagnosis section 3.
- Plan: (1) new-content probe, (2) break each fix, (3) dev against confirm, (4) hidden information, (5) merge yard-fixes then the main line and the suite, (6) baseline and the refuter's arms. Checks 1, 2 and 4 on the pre-merge head; 3 and 6 after the merge (F1/F2 move every seed's deals, so numbers before the merge are not the baseline).

## 03:00-03:20 merges first, then the checks on the merged head

- Order changed from the task's (merge last): merged first, so every check and the baseline run on the code that stays. `git merge yard-fixes` (head e3f2dfbd, F1/F2 fixed in 8d98017d): no conflict, 8afc883f. rule129-probe.test.ts has no `it.fails` left: F1 ("a card's place in a shuffle does not depend on the cards gained before it") and F2 ("an enemy's intents do not depend on how many enemies arrived before it") are plain `it` and pass. `git merge hyperdraft-yard-design-64a80661` (826195a8): one conflict, core/src/observe.ts imports (the bill knob's `missesShown, reelMissesOf` here, the main line's `staticTotal` for the new `energyPerTurn` field): resolved as the union, 9b858cb3.
- Suite on 9b858cb3 (measured, load 6-44): `pnpm typecheck` ok; `pnpm test --maxWorkers=4` 2,750 passed, 1 failed in 58 s; `pnpm lint` 20 passed; `pnpm wiki:check` all 8 ok (174 rules, 55 examples, 59 enemy statements); `pnpm sim:coverage --workers 4` exit 0, 0 problems, 0 stalemates, T2 500 of 500 won, 112 s; `pnpm client:build` builds (7 min 55 s, nearly all of it the music step's downloads; it rewrote the "checked" date in two tracked audio files, which I put back with `git checkout --`).
- The one failure is the main line's, not the merge's: client/test/assets/catalog.test.ts "builds a prompt for every image" expects jobs + skipped = the client's catalog rows (306) and gets 313. The main line's bf1b54bf added 7 art rows (char/augie/force and six person/ bystanders) to tools/art/rows.ts that the client's buildCatalog does not list yet. Every file the test reads is identical to 826195a8 (git diff 826195a8 HEAD shows only clip.test and skin-b.test under client and tools), so it fails on the main line alone (inferred). Not fixed here: it is the art step's.
- sim:fights now gives time a run (mean, P90, slowest, over 2.5 s) and each Habit's plays over its draws, from each run's own stats (83898b13; test in fight-log.test.ts), so the baseline comes from the one tool.
- Baseline started 03:08 (scratch bc/base.sh): expert, mid, newcomer, careless, greedy on dev[0..500) and confirm[0..200).

## Check 2: each fix broken on purpose (measured, 03:13-03:24)

Scratch copy of 9b858cb3 (`git archive` into scratch bc/mut, node_modules linked), so the live tree the pool's workers import never changed. Script scratch bc/mutate.py: one exact-string replacement, the named test files run (vitest, 2 workers), the file put back from memory. 20 mutations:

| Blind spot | Mutation | Tests that fail |
|---|---|---|
| 1 Habits | the leaf never adds a Habit's worth (eval.ts) | leaf: Filing System, Con Artist; new-content: Old Grudge (expert, newcomer, one-energy) (5) |
| 1 | habitSamples 3 -> 0 | the same 5 |
| 1 | habitWorth counts only case progress (the rest dropped) | the same 5 |
| 1 | a Habit worth one turn, not the turns left | leaf: Con Artist (1) |
| 2 fill | on-fill arrivals not priced (fillArrivals dropped) | leaf: ja, jb; new-content: Lookouts, Enforcers (4) |
| 2 | swapped-in summons not priced | leaf: jb (1) |
| 3 statuses | enemy statuses at flat weights (no life cap) | leaf: the 6 HP Ragman (1) |
| 3 | Exposed 0.5 -> 2 | **none** |
| 3 draws | chanceShrink 1 -> 0 | leaf: the 100-turn draw calibration (1) |
| 4 run policy | every relic the same | run-policy: relic by what it does; new-content: both relic tests (3) |
| 4 | a card scored by symbols and cost only | run-policy: Jab x3, relic; new-content: Tire Iron/Old Grudge, Case the Joint (newcomer) (5) |
| 4 | Study flat | run-policy: Study (1) |
| 4 | the Fence flat | run-policy: Fence (1) |
| 4 | an elite refused under 91.4% HP | run-policy: no fixed HP line (1) |
| 4 | **the old scorer's table (policy/prior.json) as run-policy.json** | only players.test (the newcomer beats the expert's table) and new-content's pinned D1 test flipping; **no run-policy test** |
| 4 | carry ignored in the labels | run-policy: carry (1) |
| 5 newcomer | newcomer plays by the expert's table | players.test; skills.test spellings (4) |
| 5 | **the rush term (defeatTarget) dropped from the leaf** | **none** |
| 5 | newcomer without its run spread | skills.test spellings only (3) |
| 5 | **newcomer fallible 7 -> 4 (the stale N4)** | **none** among players/new-content (skills.test spells the flags) |

Reading (inferred):
- Every structural fix for blind spots 1-3 fails a behaviour test when broken. The Exposed refit (2 -> 0.5) has none: it is a weight and the task forbids testing a weight's value, but no behaviour test reads what it changed either (T2 stacking Exposed in place of a blow). A half-pin, as fixes-check's R17.
- Blind spot 4's tests pin the scorer's form (it reads what a thing does; no fixed lines), each fails when its part is removed. The fitted table itself (the outcome the step reports: the expert Studies 3 times not 4, goes to the Fence once, takes Applejack, Needle Beer, Spit on Your Hands more, takes Clear Your Head and Dig Up Dirt less) is pinned by no run-policy test: swapping in the old scorer's table is noticed only by players.test's comparison with the expert's table.
- Blind spot 5's behaviour tests read the newcomer's run policy against the players' screens. Its fight half (the dial at 7 and the rush, the part that matched Big Sal's turns 7 against the stale 9-12) has no behaviour test: dropping the rush from the leaf, or putting the dial back to the stale N4's 4, fails nothing but the flag spelling test.

## Check 1: content no bot has seen (fixtures, measured 03:05-03:20)

Probe content in packages/sim/test/probe-content.ts (new ids, built on noir; nothing in the game changes): Old Grudge, a Habit (1 energy, upgraded 0: at the start of each of your turns, 3 damage to every enemy; no existing Habit fires on turnStart); Tire Iron, an Attack (1 energy, 9 damage; Jab is 6); Case the Joint, a scry card (Snoop's scry 3 and draw 1 at no cost); two new enemies of 20 HP that walk in two at a time when Dot's bedroll fills in the Jungle (as the refuter's ja, the Scene's turn-3 bulls gone): Enforcers that swing for 7 at once, or Lookouts whose first turn does nothing; Brass Matchbook (3 Block a Paired draw; Matchbook 2) and Brass Knuckles (3 Block at each turn's start; Umbrella 8 once). Decisions, from new-content.test.ts and scratch zz/ probes (bot code untouched):
- Fight bot, Habit: T2 plays Old Grudge on Big Sal's turn 1 (expert: Old Grudge, Gumshoe, Duck; newcomer: Old Grudge, Jab, Duck); with 1 energy it plays Old Grudge over a Jab on turn 1; with Big Sal at 6 HP on his Defeat step and 1 energy it plays the Jab that kills him; on the turn the case closes it does not play it. Pass.
- Fight bot, arrivals: T2 fills Dot's bedroll on turn 2 with either pair walking in; with the Enforcers it takes 9 HP that enemy turn and closes on turn 3. Pass (fixture; whole runs below).
- Fight bot, Attack and scry card: T2 plays Tire Iron first on Big Sal's turn 1 and plays Case the Joint (with its three scry placements). Pass.
- Run policy, card reward (a dev run's second reward, 13 cards, day 6; 108 options scored):
  - expert: Haymaker 19.5 (rank 1), Cheap Shot 14.2 (7), **Old Grudge 13.8 (9)**, **Tire Iron 12.8 (13)**, Jab 8.0 (32), Filing System 8.0 (33); skip 0 (88). Sensible.
  - expert: **Case the Joint -0.15 (89, below skip)**, the same card without its scry 3.63 (64), Snoop -3.02 (100), Canvass -5.2 (107). A free scry lowers the score: **defect D1** below.
  - newcomer: Haymaker 12.4 (4), Cheap Shot 12.2 (5), Tire Iron 8.3 (22), Old Grudge 8.2 (24), Case the Joint 5.2 (63) over the bare cantrip 3.7 (80), Jab 5.5 (59); skip (104). Sensible.
- Run policy, relics at the Fence (each at 150, 1000 gold held): expert Brass Matchbook 16.5 (rank 1 of 49), Lead Pipe 12.8, Forged Warrant 9.6, Matchbook 8.7, Brass Knuckles 6.3, Umbrella 2.8, leave 0 (13th); newcomer Brass Matchbook 12.2, Matchbook 5.5, Brass Knuckles 3.3, Umbrella 0.3. Each new relic above the one it improves on. Pass.

**Defect D1 (measured): the expert's run policy scores a free benefit below nothing.** Its table (policy/run-policy.json, fitted by sim:fit) weighs `scry` at -1.26 a card scried and `misc` (every operation the features do not name: topdeck, exhaustFromHand, giveBoth, setDrunk, and the pocket and both keywords at 0.5) at -1.29. Adding scry 1 to any of the 100 reward cards lowers its score (100 of 100), adding topdeck 1 lowers it (100 of 100), adding the pocket keyword lowers it (96 of 100); draw, Block, damage, heal, an optional Fill and a lower cost never do (scratch zz/mono.ts). The newcomer's table (scry +0.47, misc +0.73) and the prior are monotone. So a new card that scries, topdecks or keeps is under-priced before any refit, for a reason no strong player would give: the labels found Act 1's scry cards weak (their slot costs a draw), and a linear fit with free signs put that on the scry. Fix belongs to sim:fit (sign constraints on benefit features, or a slot term that carries the dead-card cost); pinned in new-content.test.ts as `it.fails` ("takes Case the Joint over the same card without the scry, and over nothing").

**Defect D2 (measured): both run policies score a lead higher when its case's enemies have more HP.** The board feature `caseHp` (a lead's case's enemy HP at the start, /10) is fitted at +0.75 (expert) and +1.55 (newcomer). On 150 normal-lead follow options from 6 dev runs (greedy play), giving the case's first enemy 30 more HP raised the option's score in 300 of 300 readings (expert +2.3, newcomer +4.7; the Water Tower's Yard Bull 16 -> 46: 7.89 -> 10.15 expert). Rewards go by tier (rule 100), so a strong player never prefers the harder normal case for the same pay; a new case with a tougher enemy is drawn to, not away from (scratch zz/casehp.ts). Inferred cause: in today's Act 1 a normal case costs about 0 HP whatever its enemies, so the labels cannot see enemy HP as a cost and the fit took whatever it correlates with; the feature reads only the case's starting slots, not on-fill arrivals.

## Check 4: hidden information (measured)

- `vitest run packages/protocol/test/truth packages/sim/test/hidden.test.ts packages/sim/test/plan-cache.test.ts`: 15 files, 79 tests pass (9b858cb3).
- hidden-twins.test.ts now takes `YARD_TWIN_SKILL` (decide with a named skill in place of greedy). Default size (6 runs, 23 encounters): greedy, expert and newcomer all pass, 0 differences.
- Larger: expert, 30 dev runs: 4,121 seed twins, 2,875 unseen-order twins, 2 hidden-pick twins, 0 differences (encounters and newcomer below).

## The baseline (measured, 03:08-03:26, `pnpm sim:fights --skill NAME --seeds dev --runs 500` and `--seeds confirm --runs 200`, --workers 4, code 83898b13 = 9b858cb3's bots; rows in scratch bc/base/)

Runs are deterministic: expert dev[0..100) played again gave 100 of 100 identical rows (time a run aside), so later arms pair with these rows by seed.

| | expert | mid | newcomer | careless | greedy |
|---|---|---|---|---|---|
| won, dev | 500/500 (100%) | 489/500 (97.8%) | 475/500 (95.0%) | 351/500 (70.2%) | 497/500 (99.4%) |
| won, confirm | 200/200 (100%) | 198/200 (99.0%) | 186/200 (93.0%) | 126/200 (63.0%) | 199/200 (99.5%) |
| act damage, dev (95%) | 21.8 [21.0, 22.6] | 45.6 [44.1, 47.1] | 70.1 [67.9, 72.3] | 86.5 [84.2, 88.9] | 40.0 [38.7, 41.3] |
| act damage, confirm | 22.7 [21.3, 24.0] | 44.7 [42.5, 46.9] | 69.9 [66.8, 73.1] | 87.1 [83.6, 90.7] | 40.3 [38.3, 42.3] |
| HP as the boss starts, dev / confirm | 68.9 / 68.8 | 59.6 / 59.8 | 59.4 / 58.1 | 53.2 / 52.6 | 61.2 / 60.9 |
| HP after the boss fight (before its heal), dev / confirm | 63.6 / 63.3 | 49.1 / 49.4 | 46.1 / 45.6 | 35.1 / 35.1 | 53.3 / 53.1 |
| Study / Rest / Fence a run, dev | 3.00 / 0.00 / 1.00 | 3.00 / 0.00 / 1.00 | 1.15 / 0.94 / 0.50 | 0.98 / 1.01 / 0.42 | 3.00 / 0.00 / 1.00 |
| Study / Rest / Fence, confirm | 3.00 / 0.00 / 1.00 | 3.00 / 0.00 / 1.00 | 1.14 / 0.91 / 0.53 | 0.86 / 0.94 / 0.45 | 3.00 / 0.00 / 1.00 |
| leads followed, fights a run (dev) | 6.00, 8.00 | 5.96, 7.94 | 7.19, 9.14 | 6.28, 8.01 | 5.98, 7.98 |
| deaths by case, dev | none | Twelve 10, Vault 1 | Big Sal 10, Twelve 14, Vault 1 | Big Sal 80, Twelve 55, Vault 5, Roofs 5, Cage 4 | Twelve 3 |
| deaths by case, confirm | none | Twelve 2 | Big Sal 5, Twelve 6, Roofs 2, Vault 1 | Big Sal 38, Twelve 27, Roofs 4, Cage 3, Vault 2 | Twelve 1 |
| time a run on its thread, dev: mean / P90 / slowest / over 2.5 s | 0.75 / 1.49 / 5.06 / 14 | 0.67 / 1.17 / 3.88 / 5 | 1.14 / 2.01 / 9.08 / 31 | 1.08 / 1.82 / 14.28 / 21 | 0.06 / 0.11 / 0.32 / 0 |
| time, confirm | 0.71 / 1.25 / 8.71 / 2 | 0.62 / 1.01 / 2.33 / 0 | 1.01 / 1.76 / 3.97 / 5 | 0.98 / 1.67 / 8.79 / 5 | 0.06 / 0.12 / 0.35 / 0 |

Load during the baseline 7-69 on 16 cores (others' processes), 4 worker threads plus my test runs at times: the times are a loaded machine's; the slowest runs are replayed alone below.

Per case, dev[0..500): HP lost a fight (a death counts the HP going in) / median turns / deaths of fights:

| case | expert | mid | newcomer | careless | greedy |
|---|---|---|---|---|---|
| normal (all) | 0.4 / 2 / 0 of 2835 | 1.2 / 3 / 0 of 2821 | 1.2 / 2 / 0 of 3201 | 1.7 / 3 / 0 of 2864 | 0.9 / 3 / 0 of 2838 |
| elite (all) | 10.7 / 6 / 0 of 665 | 21.7 / 7 / 10 of 659 | 27.8 / 6 / 24 of 895 | 40.8 / 8 / 135 of 777 | 20.8 / 6 / 3 of 654 |
| boss (all) | 5.4 / 7 / 0 of 500 | 10.5 / 9 / 1 of 490 | 13.3 / 8 / 1 of 476 | 18.1 / 10 / 14 of 365 | 7.9 / 8 / 0 of 497 |
| big_sals_back_office | 6.5 / 6 / 0 of 169 | 16.3 / 7 / 0 of 168 | 30.8 / 6 / 10 of 447 | 43.8 / 9 / 80 of 422 | 17.8 / 6 / 0 of 169 |
| twelve_dollars_and_a_watch | 12.1 / 5 / 0 of 496 | 23.6 / 7 / 10 of 491 | 24.9 / 6 / 14 of 448 | 37.4 / 7 / 55 of 355 | 21.9 / 7 / 3 of 485 |
| sorkins_vault | 5.5 / 7 / 0 of 297 | 10.3 / 9 / 1 of 260 | 13.1 / 8 / 1 of 250 | 16.0 / 10 / 5 of 156 | 8.2 / 8 / 0 of 295 |
| the_ledger_cage | 5.4 / 7 / 0 of 125 | 10.1 / 9 / 0 of 118 | 11.7 / 8 / 0 of 170 | 17.4 / 10 / 4 of 141 | 7.6 / 8 / 0 of 125 |
| the_roofs | 4.8 / 8 / 0 of 78 | 11.3 / 10 / 0 of 112 | 18.9 / 9 / 0 of 56 | 24.2 / 10 / 5 of 68 | 7.3 / 9 / 0 of 77 |
| night_court | 2.0 / 2 / 0 of 174 | 2.1 / 3 / 0 of 174 | 2.3 / 2 / 0 of 174 | 1.9 / 3 / 0 of 174 | 2.4 / 2 / 0 of 174 |
| fulton_street_at_dawn | 1.1 / 4 / 0 of 166 | 4.0 / 4 / 0 of 166 | 3.4 / 4 / 0 of 166 | 4.0 / 4 / 0 of 166 | 2.8 / 4 / 0 of 166 |
| somebodys_been_in_her_room | 0.8 / 3 / 0 of 160 | 2.3 / 3 / 0 of 160 | 1.6 / 3 / 0 of 160 | 2.5 / 3 / 0 of 160 | 1.8 / 3 / 0 of 160 |
| wine_cellar | 0.6 / 2 / 0 of 321 | 1.7 / 3 / 0 of 322 | 1.4 / 2 / 0 of 368 | 2.5 / 2 / 0 of 311 | 0.9 / 2 / 0 of 328 |
| ninth_street_shakedown | 0.2 / 2 / 0 of 428 | 1.2 / 2 / 0 of 425 | 1.5 / 3 / 0 of 453 | 2.1 / 3 / 0 of 415 | 1.0 / 2 / 0 of 421 |
| ashworth_study | 0.3 / 3 / 0 of 216 | 1.0 / 3 / 0 of 221 | 1.0 / 2 / 0 of 149 | 1.6 / 3 / 0 of 134 | 0.6 / 3 / 0 of 224 |
| sorkin_writes_everything_down | 0.1 / 3 / 0 of 375 | 0.9 / 3 / 0 of 377 | 0.9 / 3 / 0 of 315 | 1.7 / 3 / 0 of 272 | 0.4 / 3 / 0 of 374 |
| the_gray_homburg | 0.3 / 3 / 0 of 108 | 0.9 / 3 / 0 of 104 | 0.6 / 2 / 0 of 99 | 0.8 / 2 / 0 of 79 | 0.4 / 3 / 0 of 105 |
| smoke_over_tar_street | 0.5 / 2 / 0 of 38 | 1.8 / 3 / 0 of 38 | 1.6 / 3 / 0 of 269 | 2.1 / 3 / 0 of 249 | 1.3 / 3 / 0 of 39 |
| chalk_on_the_water_tower | 0.1 / 2 / 0 of 304 | 0.3 / 2 / 0 of 299 | 0.9 / 2 / 0 of 363 | 1.3 / 2 / 0 of 334 | 0.3 / 2 / 0 of 304 |
| the_jungle_under_the_viaduct | 0.0 / 2 / 0 of 500 | 0.1 / 2 / 0 of 492 | 0.1 / 2 / 0 of 487 | 0.1 / 2 / 0 of 416 | 0.1 / 2 / 0 of 497 |
| closing_time_at_the_anchor | - | - | 0.2 / 3 / 0 of 84 | 0.6 / 3 / 0 of 75 | - |

Confirm[0..200) per case agrees within noise (rows in scratch bc/base/*-confirm.json; full tables in each run's .txt). Highlights: expert Big Sal 8.1 HP, Twelve 11.9; newcomer Big Sal 30.6 HP (5 of 178 die), Twelve 26.3 (6 of 178); careless Big Sal 44.3 (38 of 175), Twelve 37.9 (27 of 141).

Habit play rates, played of drawn (a card drawn again after a reshuffle counts again), dev[0..500):
- expert: Rainy Day Fund 61/228 (27%), Filing System 53/172 (31%), Mean Drunk 71/170 (42%), Long Way Round 1/57 (2%), Back Alley Rules 22/43 (51%), Train of Thought 6/26 (23%), Night Shift 7/17 (41%), The Long Con 4/15 (27%), Bad Temper 0/14, Con Artist 5/12, Eureka 0/3, Case Board 0/2.
- mid: Rainy Day Fund 46%, Mean Drunk 48%, Filing System 47%, Long Way Round 21% (14/67), Back Alley Rules 51%, Train of Thought 32%, Night Shift 50%, The Long Con 22%, Con Artist 33%, Bad Temper 42% (5/12), Eureka 44% (4/9).
- newcomer: Rainy Day Fund 50% (86/171), Filing System 55% (90/164), Long Way Round 19% (19/98), Mean Drunk 44%, Back Alley Rules 29%, Train of Thought 41%, Old Partner 12% (4/33), Mind Palace 31%, Double Dealing 48%, Bad Temper 29%, The Long Con 19%, Eureka 33%, Master Plan 13% (2/15), Case Board 0/11, Night Shift 30%, Ahead of the Story 44% (4/9), Con Artist 50%.
- careless: most 21-64%; Old Partner 16%, Ahead of the Story 16%, Master Plan 28%.
- The expert drafts few Habits (the run policy), so its counts are thin; the newcomer drafts by the players' table and meets 18 of them.

## Check 1 in whole runs, and defect D3 (measured, 03:26-03:30)

Probe content through the pool (scratch zz/probe-runs.ts; game module test/probe-content.ts), dev[0..200), each run paired by seed across the two Jungles:

| | probeSwing expert | probeSwing newcomer | probeLook expert | probeLook newcomer |
|---|---|---|---|---|
| won | 200/200 | **147/200** | 200/200 | **160/200** |
| the Jungle: deaths, HP lost a fight, Stalling a fight | 0 of 200, 5.3, 0.03 | **48 of 196, 17.2, 16.9** | 0 of 200, 0.6, 0.00 | **33 of 196, 16.1, 16.0** |
| Dot's bedroll filled (mean turn) | 200/200 (2.5) | 150/196 (4.1) | 200/200 (2.0) | 164/196 (4.9) |
| Old Grudge taken / played when drawn | 24 of 24 offers, 64/142 | 13 of 25, 45/78 | 24 of 24, 67/136 | 14 of 26, 46/79 |
| Tire Iron taken (Fence bought) | 57 of 77 (17) | 32 of 85 (6) | 57 of 77 (17) | 32 of 87 (6) |
| Case the Joint taken | **1 of 91** | 21 of 84 | 1 of 91 | 22 of 85 |
| Brass Matchbook / Knuckles at the Fence: stocked (affordable), bought | 15 (0), 0 / 13 (0), 0 | 7 (3), 3 / 8 (5), 2 | same as Swing | same as Swing |

- The expert reads every new thing: it fills the step whatever walks in (5.3 HP a fight against two swinging Enforcers), plays Old Grudge on 45-49% of draws, takes it every time and Tire Iron 74%, and skips Case the Joint (D1). It never meets an affordable relic at the Fence: it goes on day 2-4 with about 114 gold (mean over 501 baseline visits), and relics cost 150 or more, so "never buys a relic" is the Fence's timing, not the relic scores (newcomer: 3 of 3 Brass Matchbooks bought when affordable).
- **Defect D3 (measured): the newcomer and careless presets bring blind spot 2 back.** The newcomer died in the Jungle in 48 (Enforcers) and 33 (harmless Lookouts) of 196 fights, every death Stalling (16-17 HP a fight), with Dot's bedroll left unfilled. Fixture (scratch zz/d3.ts, the refuter's ja content and the Lookouts): `--bot t2 --eval defeatTarget=0.6` never fills the bedroll and Stalling kills it from 70 HP; `--bot t2 --fallible 7` fills on turn 2; `--skill newcomer --eval defeatTarget=0` fills on turn 2. Cause (read in eval.ts): bots-calibrate's rush term adds defeatTarget for every HP on an enemy an unfilled Defeat way names, and "Out before dark" is "Defeat all, or 3 symbols", so every enemy on the board is named; but fillArrivals (bots-leaf) priced an arrival at enemyHp alone. So for the newcomer a fill that brings two 20 HP enemies read as a loss of 0.6 x 40 = 24 HP-equivalents, the exact mechanism the leaf fix removed for the expert. Today's content has no on-fill summons (its five on-fill effects are flees), so no baseline number moves; every on-fill wave the retuning tries (content proposal 3, the refuter's ja, jb, wav) would read as the newcomer stalling.
- Fixed (26eb6463, one function): fillArrivals prices each arrival as evaluate's board loop prices the same enemy, defeatTarget included when an unfilled Defeat way names it. Regression tests: new-content.test.ts's two fill tests now run at `--skill newcomer` too; on the unfixed eval.ts both fail ("--skill newcomer: fills Dot's bedroll on turn 2 though two Lookouts walk in"), on the fix all pass, with leaf.test and search.test.
- Why the leaf step's tests missed it: they ran T2 at expert weights; defeatTarget came later (bots-calibrate) and its own step tested only the run policy.

## The refuter's arms under the fixed bots (measured, 03:30-03:38)

Overrides exactly as the refuter ran them (its scratch m1/arms-b1.json and leaf/arms.json, saved to scratch bc/arms.json): **bcon140** = Count It Twice an attack of 7 twice, a third Ragman swap Foreclose -> Hooked Pole on "Read the debts", Ragman 140 HP; **elint** = Big Sal 36 HP, "Past the door" 2 symbols, the Peacoat 42 HP; **ja** = a Yard Bull and a Goon when Dot's bedroll fills, the Jungle Scene's turn-3 bulls removed; **wav** = the Water Tower's bull on its first step's fill, the Room's second Ragpicker on the floorboard's fill, the Anchor's two Goons on "Through his friends", each Scene's timed arrival removed. Pools as the refuter used them: bcon140 and elint on confirm[0..100), ja and wav on dev[0..100). Only the B side was played; A is the baseline's rows for the same seeds (the runs are deterministic, checked above). B - A, 95%. ja and wav at newcomer and careless ran on the D3 fix (26eb6463); every other cell is unaffected by it (no on-fill summons).

| arm | skill | won A -> B (B - A, points) | act damage B - A | HP after the boss fight B - A | the arm's own cases, A -> B (deaths of fights; Stalling HP a fight) |
|---|---|---|---|---|---|
| bcon140 | expert | 100 -> 100 | +5.3 [3.9, 6.6] | -5.3 [-6.6, -3.9] | boss 5.7 -> 10.9 HP, 7 -> 8 turns, 0 -> 0 deaths |
| bcon140 | mid | 98 -> 96 (-2.0 [-4.8, 0.8]) | +10.0 [8.1, 12.0] | -10.2 | boss 10.2 -> 20.4, 9 -> 10 turns, 0 -> 2 of 98 |
| bcon140 | newcomer | 91 -> 89 (-2.0 [-5.9, 1.9]) | +13.5 [10.9, 16.0] | -14.5 | boss 13.2 -> 27.7, 9 -> 10 turns, 2 -> 4 of 93 |
| bcon140 | careless | 65 -> 51 (-14.0 [-21.4, -6.6]) | +10.4 [7.7, 13.1] | -14.9 | boss 17.9 -> 32.7, 10 -> 11 turns, 5 -> 19 of 70 |
| bcon140 | greedy | 100 -> 97 (-3.0 [-6.4, 0.4]) | +11.9 [10.0, 13.8] | -11.9 | boss 8.3 -> 20.2, 8 -> 9 turns, 0 -> 3 of 100 |
| elint | expert | 100 -> 100 | -2.2 [-3.5, -0.9] | +0.9 | Big Sal 8.1 -> 6.1 (6 -> 5 turns); Twelve 11.8 -> 10.4 |
| elint | mid | 98 -> 100 (+2.0 [-0.8, 4.8]) | -3.8 [-6.5, -1.0] | +2.3 | Big Sal 15.8 -> 10.4 (7 -> 4 turns); Twelve 22.3 -> 18.9, deaths 2 -> 0 |
| elint | newcomer | 91 -> 98 (+7.0 [1.3, 12.7]) | -18.4 [-23.7, -13.1] | +4.0 | Big Sal 31.7 -> 17.9 (7 -> 4 turns), deaths 3/88 -> 0/73; Twelve 26.6 -> 19.9, 4/88 -> 1/94 |
| elint | careless | 65 -> 85 (+20.0 [9.2, 30.8]) | -10.6 [-16.1, -5.1] | +8.1 | Big Sal 44.1 -> 26.2 (9 -> 6 turns), deaths 20/86 -> 2/71; Twelve 35.5 -> 32.7, 10/66 -> 10/85 |
| elint | greedy | 100 -> 100 | -6.1 [-8.2, -4.0] | +3.8 | Big Sal 18.3 -> 10.0; Twelve 22.6 -> 18.9 |
| ja | expert | 100 -> 100 | +1.0 [0.2, 1.8] | -0.3 | Jungle 0.0 -> 1.5 HP (paired +1.5 [1.0, 1.9]), 2 -> 3 turns, 0 deaths, Stalling 0.00 |
| ja | mid | 98 -> 97 | +0.6 [-0.9, 2.2] | -0.3 | Jungle 0.0 -> 1.7, 0 deaths, Stalling 0.00 |
| ja | newcomer | 95 -> 97 (+2.0 [-0.8, 4.8]) | -1.8 [-5.3, 1.6] | +2.7 | Jungle 0.2 -> 1.3, 0 deaths, Stalling 0.01 |
| ja | careless | 74 -> 70 (-4.0 [-9.5, 1.5]) | +1.7 [-0.5, 3.9] | -0.6 | Jungle 0.2 -> 1.4, 0 deaths, Stalling 0.00 |
| ja | greedy | 99 -> 99 | +1.9 [0.8, 2.9] | -1.2 | Jungle 0.2 -> 1.8, 0 deaths |
| wav | expert | 100 -> 100 | +0.9 [0.3, 1.5] | -0.3 | Tower 0.0 -> 0.1; Room 0.7 -> 1.8; Stalling 0 |
| wav | mid | 98 -> 98 | +0.3 [-1.3, 1.9] | -0.1 | Tower 0.5 -> 0.6; Room 2.2 -> 2.9 |
| wav | newcomer | 95 -> 95 | -0.1 [-3.6, 3.5] | -1.6 | Tower 0.7 -> 1.1; Room 1.8 -> 3.3; Anchor 0.0 -> 4.0 (19-20 fights); Stalling 0 |
| wav | careless | 74 -> 69 (-5.0 [-13.5, 3.5]) | +3.5 [-0.3, 7.4] | +0.3 | Tower 1.1 -> 3.0; Room 1.9 -> 3.2; Anchor 0.6 -> 5.1; Stalling 0 |
| wav | greedy | 99 -> 99 | +0.5 [-0.2, 1.2] | +0.3 | Tower 0.3 -> 0.3; Room 1.6 -> 3.1 |

Whether the diagnosis's reading holds (inferred from the table):
- **bcon140 (do it): holds.** It puts the boss at the bottom of its band for the newcomer (27.7 HP over 10 turns; band 24-31 HP, 8-10 turns), costs the expert 5 HP and no run, and survival moves -2 points for the newcomer (refuter's N4 -1.5) and -14 for careless (refuter's f10 -12.0). Skill pays at the boss: deaths 0 / 2 / 4 / 19 at expert / mid / newcomer / careless. The newcomer now reaches the boss at 58 HP, so it still rarely dies there (the refuter's entry-HP point stands).
- **elint: holds, and is larger at the fitted newcomer.** Big Sal 7 -> 4 turns and 31.7 -> 17.9 HP for the newcomer (refuter's N4: 10 -> 7 turns, 29.3 -> 19.8), deaths gone; survival +7.0 [1.3, 12.7] (refuter's N4 +5.0 +-5.8). It makes both elites easier for everyone (expert -2.2 HP), so it must be paired with something that puts risk back, as the refuter said. Big Sal at 4 turns is now under the elite band (5-6) for the newcomer, whose rush (defeatTarget) shortens Big Sal more than N4 did.
- **ja: the reading flips at its premise.** The refuter found ja's cost (19-27 HP, 9-30% deaths) a Stalling artifact and concluded no wave can be sized "until the leaf sees Stalling coming". Under the fixed bots (and the D3 fix) nobody stalls: Stalling 0.00-0.01, no Jungle deaths at any skill, and the bull and Goon cost 1.1-1.8 HP a fight. So the waves can now be measured, and measured they make the midpoint cost about 1.5 HP: the refuter's verdict ("do not, as a way to make normal cases cost HP") holds, now on measurement instead of on the artifact.
- **wav: same.** No Stalling anywhere; the arrivals cost 0.1-1.9 HP at the Tower and Room, 4.0-5.1 at the Anchor (newcomer, careless; 18-20 fights). Under the bible's 2-5.6 band except the Anchor; no deaths.
- Without the D3 fix the newcomer and careless would stall again in ja and wav (the probe's 33-48 Jungle deaths in 196); those readings are being replayed on the unfixed leaf in a scratch copy (below).

## Check 3: dev against confirm (measured, 03:38-03:53)

Two readings. (a) Each preset's headline numbers on dev[0..500) against confirm[0..200), unpaired (different seeds), 95% on the difference. (b) Each refit reverted by its flag, paired by seed with the baseline on each pool, and the refit's effect on dev (where it was fitted) against its effect on confirm. Overfitting shows as (b)'s dev effect beyond its confirm effect, or (a)'s gaps beyond pool noise.

(a) Dev minus confirm, every preset:

| preset | won (points) | act damage | HP as the boss starts | HP after the boss fight |
|---|---|---|---|---|
| expert | 100.0 / 100.0: 0.0 | 21.8 / 22.7: -0.8 [-2.4, 0.8] | 68.9 / 68.8: +0.2 [-0.4, 0.7] | 63.6 / 63.3: +0.3 [-0.6, 1.2] |
| mid | 97.8 / 99.0: -1.2 [-3.1, 0.7] | 45.6 / 44.7: +0.9 [-1.8, 3.5] | 59.6 / 59.8: -0.2 [-2.0, 1.6] | 49.1 / 49.4: -0.3 [-2.5, 1.9] |
| newcomer | 95.0 / 93.0: +2.0 [-2.0, 6.0] | 70.1 / 69.9: +0.2 [-3.7, 4.0] | 59.4 / 58.1: +1.2 [-0.8, 3.3] | 46.1 / 45.6: +0.5 [-2.0, 3.0] |
| careless | 70.2 / 63.0: +7.2 [-0.6, 15.0] | 86.5 / 87.1: -0.6 [-4.9, 3.7] | 53.2 / 52.6: +0.6 [-2.2, 3.4] | 35.1 / 35.1: 0.0 [-3.4, 3.4] |
| greedy | 99.4 / 99.5: -0.1 [-1.3, 1.1] | 40.0 / 40.3: -0.3 [-2.7, 2.1] | 61.2 / 60.9: +0.3 [-1.3, 1.9] | 53.3 / 53.1: +0.2 [-1.7, 2.0] |

Every interval holds 0. Careless's 7.2 points is past the diagnosis's 5 points of newcomer pool noise, but careless survives 63-70%, where 200 runs carry a binomial SE of 3.3 points (the gap's SE is 3.9), and careless is fitted to nothing; its act damage, the number that does not saturate, differs by -0.6. Not a finding (inferred). A cleaner reading of pool noise: the F1/F2 merge re-dealt every seed, so the same pools before and after it are two realizations of the same game. The newcomer went 93.8% -> 95.0% on dev and 97.5% -> 93.0% on confirm (bots-calibrate's rows, then these): 4.5 points on confirm from re-dealing alone, and its pre-merge dev/confirm gap (-3.7) became +2.0. So the pre-merge gap was noise.

(b) A refit reverted, B - A paired, on dev[0..500) (where it was fitted) and confirm[0..200):

| refit (the flag that reverts it) | act damage B - A, dev | confirm | dev - confirm | HP after the boss, dev / confirm |
|---|---|---|---|---|
| Exposed 0.5 (`--eval enemyStatus.exposed=2`), expert | +0.9 [0.5, 1.4] | +0.3 [-0.3, 0.9] | +0.6 [-0.1, 1.4] | -0.4 / +0.1 |
| draws at mean - 1 SE (`--chance-shrink 0`), expert | +0.2 [-0.3, 0.8] | +0.6 [-0.2, 1.5] | -0.4 [-1.4, 0.6] | 0.0 / -0.3 |
| Habit worth in play (`--habit-samples 0`), expert | +0.3 [0.1, 0.6] | +0.5 [0.1, 0.8] | -0.1 [-0.6, 0.3] | -0.2 / -0.3 |
| Habit worth in play, newcomer | +1.1 [0.4, 1.9] | +0.2 [-0.5, 0.8] | +1.0 [0.0, 2.0] | -1.0 / -0.7 |
| the refit run policy (`--policy prior`), expert | **-3.8 [-4.9, -2.8]** | **-4.9 [-6.6, -3.2]** | +1.0 [-1.0, 3.0] | **+2.2 / +2.4** |
| the refit run policy, mid | +2.9 [0.9, 4.9] | +1.4 [-1.5, 4.4] | +1.5 [-2.1, 5.0] | +0.8 / +2.9 |

No refit is better on dev than on confirm past its interval: **no overfitting found.** What the table does show:
- The Exposed and draw refits are now small. Reverting Exposed costs 0.9 HP of act damage on dev and an interval around 0 on confirm (bots-leaf: 1.33 on dev, 1.22 on confirm[0..400) before the merge and the run policy refit). The draw shrink sits inside 0 on both pools, as it did on dev when it was taken. Both lean the right way; neither is large enough to matter to the retuning (measured).
- **Finding D4 (measured): the expert's refit run policy loses to the untuned prior table by 3.8 HP of act damage on dev and 4.9 on confirm** (same wins, 100%; HP after the boss fight +2.2 and +2.4 for the prior). The prior Studies 4 times and never goes to the Fence; the refit Studies 3 times and buys 1.9 cards at the Fence. The prior fights more elites (1.65 against 1.33 a run) and still takes less damage in every kind of fight (elites 7.3 against 10.7 HP, Twelve Dollars 8.6 against 12.1, the boss 3.8 against 5.4). So the refit expert is a weaker Act 1 player than a table nobody fitted; the bots-scorer claim "expert unchanged in act damage" was against the old scorer (764e0f72), not against the prior table. The refit's labels value the build one act ahead (carry 1), which act damage does not see, but the prior's build is the one that fights the boss cheaper, the only proxy for Act 2 there is (inferred). For mid the refit still wins (+2.9 / +1.4 for the prior). The expert's targets read off the expert, so the retuning should know its expert is about 4 HP (17%) short of the best table measured here. A decomposition arm (the refit with the Fence turned off) is queued below.

## Blind spot 5 re-read on the merged code (measured, 03:53-03:56)

`pnpm sim:calibrate --skill newcomer --salts 50 --dev 0 --workers 4` on 26eb6463 (F1/F2 re-dealt every seed, so this is a fresh realization of the players' four seeds): sum of z^2 over the 13 survival, HP, turn and off-duty lines 21.7 (bots-calibrate: 22.9 at 100 salts). Won 0.93 against 0.86 +- 0.10 (z 0.7); Big Sal 7.06 turns against 6.86 (z 0.3), kill turn 6.01 against 5.77 (z 0.4); leads followed 7.44 against 7.21 (z 0.7); Study 0.82 / Rest 0.84 / Fence 0.66 against 1.00 / 0.50 / 0.79 (z -1.0 / 2.3 / -1.1). Still missed, as bots-calibrate said: Sorkin's Vault 15.2 HP against 8.0 (z 2.9), HP as the boss starts 58.4 against 67.0 (z -5.9), cards played a turn 3.16 against 2.44 (z 8.1). Draft: best option is their pick 56.5%, -1.055 a pick (unchanged: the record is fixed). Of the four cards blind spot 5 named: Jimmy 32% against their 56%, Night Owl 42% against 50%, Deduce 15% against 67% (still far), Bluff not offered to them 4 times. So the stale N4's three misses (Big Sal turns, leads, picks) are fixed for turns and leads and narrowed for picks; the calibration survives the re-deal.

## D3 at scale, and the fix's no-change check (measured, 03:54-04:00)

- The fix moves nothing on today's content: newcomer and careless dev[0..100) on the fixed leaf gave 100 of 100 and 100 of 100 rows identical to the baseline's (time aside). So the baseline above stands for the fixed code.
- The refuter's ja and wav at newcomer and careless on the unfixed leaf (scratch copy of 9b858cb3 + the fight log, 26eb6463's eval.ts swapped back), paired with the baseline:
  - ja newcomer: won 95 -> 77 (-18.0 [-26.1, -9.9]); the Jungle 0.2 -> 18.1 HP a fight, deaths 0 -> 20 of 97, Stalling 18.0 a fight. Fixed: 95 -> 97, 1.3 HP, 0 deaths, Stalling 0.01.
  - ja careless: won 74 -> 53 (-21.0 [-30.4, -11.6]); the Jungle deaths 0 -> 18 of 89, Stalling 18.3. Fixed: 74 -> 70 (-4.0 [-9.5, 1.5]), 0 deaths, Stalling 0.
  - wav: no Stalling on either leaf (each wave lands while an enemy still stands), Anchor 3.7-4.9 HP; unchanged by the fix.
- So the refuter's ja arm read with the bots-calibrate newcomer would have reported an 18-point survival loss that is all artifact, the exact error blind spot 2 was meant to remove.
- The probe content again on the fixed leaf (dev[0..200)): newcomer won 193/200 (Enforcers; unfixed 147) and 192/200 (Lookouts; unfixed 160); the Jungle 0 deaths, Stalling 0.04 and 0.01 a fight, Dot's bedroll filled 196 of 196 at turn 2.7 and 2.1; the two Enforcers cost 5.6 HP a fight, the Lookouts 1.3. The expert's rows are unchanged (defeatTarget 0).

## D4 decomposed, check 4 complete, time a run alone (measured, 03:58-04:05)

- D4: the refit with the Fence turned off (`--skill expert --run fence=-100`, so it Studies 4 times on the same draft) against the refit, dev[0..500): act damage -4.4 [-5.4, -3.5], HP after the boss +1.9 [1.4, 2.5]; the prior table: -3.8 [-4.9, -2.8]. So the whole gap is the one Fence day the refit takes in place of a fourth Study, not its draft: the expert trades 4.4 HP of Act 1 damage (20%) for about 1.9 Fence cards, which only the labels' carry term (the build's worth one act ahead, an estimate: Act 2 does not exist) can pay for. Not fixed here: whether carry 1 is right is the scorer step's and the owner's ruling (the act judged by the build that leaves it); the retuning should read the expert's Act 1 damage as about 4 HP above what Studying every day gives.
- Hidden twins, larger runs (`YARD_TWIN_SEEDS=30 YARD_TWIN_ENCOUNTERS=150`), 0 differences everywhere: greedy 30 runs 3,752 seed / 2,573 unseen-order / 8 hidden-pick twins and 150 encounters 2,452 / 1,670 / 1; expert 4,121 / 2,875 / 2 and 3,197 / 1,672 / 9; newcomer (fixed leaf, fallible and run spread on) 6,455 / 4,774 / 3 and 3,101 / 2,039 / 2. Model key, samples 0-2, plan key and the decision match on every twin. The expert's encounters took 37 CPU minutes (T2 on random decks).
- Time a run, the slowest baseline runs replayed alone on one thread (load 5-10; scratch zz-scripts/slow.ts), batch -> alone: expert dev 1002838 4.91 -> **4.52 s**, 1001816 4.19 -> **3.42**, 1000864 5.06 -> 2.12, the rest of the top 6 1.1-1.3; expert confirm 2000570 8.71 -> **3.89**; mid 1001816 3.88 -> **3.96**, 1002838 **3.27**, 1003006 **2.73**, 1001018 **2.55**; newcomer 1001018 9.08 -> **8.39**, 1001585 **5.66**, 1000899 **4.96**, 1003006 **4.98**, 1001361 **4.74**, confirm 2000864 **4.06**; careless 1000017 14.28 -> **13.93**, 2001018 **8.16**. **Finding D5 (measured): the mean T2 run is well under 2.5 s at every preset (0.6-1.1 s on a loaded thread), but individual runs are not**: at least 3 expert runs in 700, 4 mid, 6 newcomer and 6+ careless are over 2.5 s on an unloaded thread, up to 4.5 s (expert) and 14 s (careless). The slow runs are not the longest (expert 1002838: 33 turns, no Habit; the median run 28), so it is per-turn search cost, not length (inferred). bots-leaf saw the tail double with the Habit probe (over 2.5 s 6 -> 12 of 300). Not investigated further.
- Final suite on 26eb6463 (load 18): `pnpm typecheck` ok; `pnpm lint` 20 passed; `pnpm test --maxWorkers=4` 2,763 passed, 1 expected fail (D1's pin), 1 failed (the main line's client catalog test, as at the merge), 80 s; `pnpm wiki:check` all 8 ok; `pnpm sim:coverage --workers 4` exit 0, 0 problems, 0 stalemates, T2 500 of 500, 93 s. `pnpm client:build` built at 9b858cb3; nothing since touches the client or what it imports.

## Report

**Verdict.** Blind spots 1-3 are fixed where they were put and each fails a behaviour test when broken, but one of them came back through a later step: bots-calibrate's rush term made the newcomer and careless presets stall on any fill that brings enemies a Defeat step names (D3), which I fixed (26eb6463) with regression tests; today's content has no such fill, so no baseline number moved (200 of 200 rows identical). The run policy reads new content from its data and prices a new Attack, Habit and relic sensibly, but the expert's table scores a free scry, topdeck or keep below nothing (D1) and both tables prefer the harder of two normal cases (D2). No refit is better on dev than on confirm beyond noise; the expert's refit loses 4 HP of Act 1 damage to an untuned table because it spends a day at the Fence instead of a fourth Study (D4). Hidden information holds at every preset. Both merges are in; the suite passes except one main-line client test. The baseline at five presets and the refuter's four arms are above.

**Defects found** (D numbers as in these notes):
1. D1: the expert's run policy (policy/run-policy.json) weighs scry at -1.26 and unnamed operations (topdeck, exhaustFromHand, the pocket and both keywords) at -1.29, so adding a free scry, topdeck or pocket lowers every reward card's score (100, 100, 96 of 100); a 0-cost Snoop scores below skipping (-0.15, rank 89 of 108) and is taken 1 of 91 times in runs. Pinned as `it.fails` in new-content.test.ts. Open (sim:fit: sign constraints or a slot term).
2. D2: both run policies fit `caseHp` positive (+0.75 expert, +1.55 newcomer), so a lead scores higher the more enemy HP its case has: 300 of 300 readings with +30 HP. Open.
3. D3: fillArrivals priced an on-fill arrival without defeatTarget, so the newcomer and careless (defeatTarget 0.6) never filled a step whose arrivals a "Defeat all" step names and died to Stalling at full HP: probe Jungle 33-48 deaths in 196, the refuter's ja -18 / -21 survival points. **Fixed** in 26eb6463, tests at the newcomer; no change on today's content.
4. D4: the expert's refit policy takes 3.8 [2.8, 4.9] (dev) and 4.9 [3.2, 6.6] (confirm) more act damage than the prior table; all of it is the Fence day in place of a fourth Study (-4.4 with the Fence off). A trade only the labels' carry estimate can justify. Open, for the scorer step and a ruling on carry.
5. D5: individual T2 runs exceed 2.5 s on an unloaded thread (expert up to 4.5 s, newcomer 8.4, careless 13.9); means 0.6-1.1 s. Open.
6. Test gaps (check 2), each a mutation no behaviour test caught: the Exposed refit (2 -> 0.5); the run policy's fitted table itself (swapping in the old scorer's table fails no run-policy test, only players.test's comparison); the newcomer's rush term (dropped from the leaf, nothing fails); the newcomer's fight dial (7 -> 4, only the flag spelling test fails).
7. Main line, not this branch: client/test/assets/catalog.test.ts fails (313 jobs against 306 rows) since bf1b54bf added art rows the client does not list.

**What limits these numbers.** Every number is one realization per arm: dev[0..500) and confirm[0..200) for the baseline, 100 paired seeds for each refuter arm (an arm's interval is about +-3-8 points of survival and +-1-4 HP), dev[0..200) for the probe runs. The expert wins 100% on both pools, so its survival cannot show a change; act damage and HP after the boss can. Times were taken on a shared machine at load 5-70 with 4 workers; only the replays are single-thread, and they ran beside one other test process. The probe content is mine and small (one Habit, one Attack, one scry card, two enemies, two relics), built beside existing things so a right answer exists; it shows the bots read data, not that they read every possible card well. The newcomer is still 14 model-player runs on 4 seeds of an old build, and no human is in any of it. The verdicts on the refuter's arms are inferred from these tables. D4's "Act 2 proxy" (the boss fight's cost) is a guess about what carry should value.

Head: see the commit that adds this report.
