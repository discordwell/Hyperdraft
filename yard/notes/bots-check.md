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
