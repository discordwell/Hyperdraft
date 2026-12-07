# tune-economy: the mid check's defects, then the economy (retuning step 4)

Task (2026-12-06): fix what the mid check (tune-midcheck.md) found in the game (T1, B2, the small text points, the
coverage gate), then step 4: the heal after a case and after the boss, the valve (Study, Rest, the Fence) measured
for the expert first with the refit run policy and bench-aware labels, then the whole act on 200 confirm seeds at
every preset with the leaving builds and their bench scores. Labels: measured, inferred, guess.

Scratch: `yard/packages/sim/out/te/` (git-ignored).

## Progress

- 07:41 start. Merged hyperdraft-yard-design-64a80661: already up to date (bb7ab4f5). rulings.md identical to the
  main line's. Load 32-98 on 16 cores (other projects).
- 07:46 the mid check's text defects fixed (0ac03cde), a regression test each that fails without its fix:
  T1 (observe tells a step swap only when it changes the actor's action given the swaps in force, intents.ts
  `stepSwapChanges`; the wiki opens a boss case with every flag but those that choose an earlier boss case, so the Cage
  and the Vault keep their swap clause and the Roofs says "When it fills, every Debtor flees."); an enemy that comes in
  during a play "intends X" rather than "changes its intent"; rule 146's roll skips names the encounter has shown,
  defeated or fled (the bible's sentence says so, number kept); the text game takes "the Ragman's yard man (Mugger) 4";
  Big Sal's lead and hook say one of his boys. Trace: outcomes and action counts identical in all 101 items, digests
  re-recorded (content and names).
- 07:50-08:05 B2 (the drunk lock). Probe `--eval drunkLater=0.9`, dev[0..300) paired (`out/te/b2-*.txt`, measured):
  expert every elite: won 294 / 294, act damage +0.1 [-0.1, 0.3]; mid (own route): won +1.0 [-1.2, 3.2] points, act
  damage +0.4 [-0.2, 0.9]. Fights with 3+ turns read at Drunk 6+ (`out/te/drunkab.ts`): mid 12 -> 8 (lost in them 5 ->
  1), expert every elite 9 -> 4 (0 lost either way). Replaying seed 2007570 to Twelve Dollars and asking each turn's
  decision of both weights (`out/te/drunkseed.ts`): the first divergence is turn 4 at Drunk 5, where 0.7 spends its 3
  energy on Gumshoe and Rough Up, draws Absinthe with Case File and drinks it (to 7) for three cards it cannot play; 0.9
  plays Rough Up, Case File and Duck. At Drunk 8-9 both still drink Shot of Rye and Absinthe for clean draws (rule
  169), which is a choice the deck was built for, not a defect. Kept 0.9 (eval.ts, dated comment); behaviour test
  drunk.test.ts "T2 does not drink for cards it cannot use" on that turn-4 state (fixture
  test/fixtures/drunk-lock-turn4.json), failing at 0.7. B2 is small: 2 of 2,399 expert fights in the mid check, so no
  run-level number of the expert moves; trace re-recorded (play changed).

## Step 1a: the heal after a case (measured; dev[0..300), the expert, content 6eb2895b, not refit: a probe)

| table, heal | won | act damage | HP as the boss starts / after | Rest a run (share of days off) | boss deaths |
|---|---|---|---|---|---|
| trunk, 5 | 300 | 45.6 | 64.7 / 49.7 | 0.10 (2.5%) | 0 |
| trunk, 3 | 296 | 47.0 | 60.9 / 45.1 | 0.32 (8%) | 4 |
| trunk, 2 | 300 | 48.3 | 58.7 / 42.0 | 0.54 (13.5%) | 0 |
| elite-bench, 5 | 288 (96.0%) | 53.1 | 55.2 / 43.7 | 0.00 | 3 |
| elite-bench, 3 | 286 (95.3%) | 53.3 | 46.1 / 34.9 | 0.00 | 8 |
| elite-bench, 2 | 283 (94.3%) | 52.4 | 41.5 / 30.5 | 0.00 | 10 |

- Paired, trunk 2 against 5: survival +0.0, act damage +2.8 [1.6, 3.9], Rest +0.4 [0.4, 0.5] a run, Study -0.4. The trunk
  table rests when hurt (its rest weight is held at the prior's 63 a missing fraction), so its HP at the boss falls only
  6. elite-bench (the bench-aware refit of tune-fights) never rests at any heal (restBase -5.8: a Rest scores at most
  63.3 x 0.3 - 5.8 = 13.2, a Study about 20): at heal 2 it starts the boss at 41.5 HP and the boss kills 10 of 300,
  the largest share of its 17 deaths, which is the shape the rulings ask for.
- Why the expert never needed Rest (inferred from the rows): its ordinary case cost a mean of 4.4 HP (trunk) or 3.2
  (elite-bench) and the heal after it was 5, so ordinary cases cost nothing over the act; only the elites' 15 HP were
  ever missing, and Study (two upgrades, about 3 bench points a fight) beat Rest's 21 HP at every health the expert held.
- Chosen: 2 (Hard 1), the low end of the rulings' 2 or 3: a bad ordinary fight (11+ HP, one in ten) is still 9 or more
  short at the next case, and the act's ordinary fights now bleed the expert 1 to 2.5 HP a case. Provisional (final with
  Acts 2 and 3); rule 96 and 133 reworded, numbers kept; the bible's 7.3 example and four wiki examples follow.
  Tests that read 5 now read 2; four that pinned seeds found again by a finder (harness-books: 1000164 chained boss,
  1000010 greedy won); trace re-recorded.
- 08:13 refit started on a snapshot of this content (`out/te/snaps/fit1`, `out/te/fit1`): `sim:fit --runs 30,15
  --rounds 2 --policy elite-bench --build-value build-value-paired.json --bench-acts 1 --hold ""` (rest and restLow
  fitted, not held: at heal 2 the labels hold hurt board days). Round 1 is 570 label jobs; about 2.5 h at load 100-170.
- 08:56-09:17 partial labels (fit1 round 1, 170 board labels, days 2-7; `out/te/valve.ts`: each option's value is the
  rollouts' act result plus one act of the STAND-IN bench read off each rollout's build by the build model, as the fit
  sees it): where a day off is allowed, a lead is best on about half, Study 30%, the Fence 3%, Rest 0%; among the
  three days off Study 61%, the Fence 30%, Rest 9% (20% at 45-59 HP). 60 of 70 such decisions come at 60-70 HP.
  An Act 1 death costs a label 100 plus the bench of no build (8 x -170), so a death risk of 1% is worth about 15
  points, more than a Study's two upgrades (about 26 over the bench act) only above 2%: Rest is chosen only where the
  risk is, and on days 2-7 at heal 2 it is not (inferred from the values).
- Fence visits by elite-bench at heal 2 (dev[0..300), measured): 247 visits, day 7 (157, 170 gold) or 9 (90, 197 gold);
  1 or 2 buys a visit, a removal in 193, a relic in 54. The trunk table's single visit is on day 7 at 159 gold (99 and
  four cases' 15), a card and a removal; its runs end Act 1 with about 229 gold unspent (builds.ts, inferred from the
  rewards and the Fence's prices).

## The refit at heal 2 (measured; fit1, 540 labels from 30 runs, round 1 only)

- `sim:fit --runs 30,15 --rounds 2 --policy elite-bench --build-value ... --bench-acts 1 --hold ""` on the snapshot,
  4,772 s for round 1 at load 150-350 (other sessions). Stopped after round 1 (below). Round 1's table played on dev
  [0..300) (`r1-own.json`): won 165 (55%), act damage 78.0, Study 1.87 a run, no Rest, no Fence, no elite; 113 boss
  deaths. Weights moved: urgency -1.2 -> -29, follow 6.8 -> 17, eliteDay 8 -> -16, fence -1 -> -14: it follows leads on
  days it should go off duty, and the act at heal 2 kills it at the boss. Not usable.
- Why (measured from the labels): with the bench in the labels, an Act 1 death costs 100 and the bench of no build
  (8 fights x -170), about 1,460 points, against build differences of 10 to 30. At heal 2 the rollouts die more often
  than at 5, so a board option's value carries +-30 to +-250 at 3 samples (the fit's board-day table), held-out r2 0.05,
  the labels' split-half agreement 33% on board decisions. A linear fit on that moves the board weights far on noise, and
  a one-decision label cannot see what following every lead does to the run. Refit again from the same labels with rest
  held (`fit1b`): the same weights (urgency -27.5). With act-only values (`fit1c`, --bench-acts 0, no build model): the
  board options' values carry +-2 to +-6, every lambda within one SE, weights near the start's (restBase -5.8 -> 0.06).
- The labels as they stand (fit1c's board days, option less the best other lead, act HP): Rest at HP under 60% on
  days 9-12 -3.2 +- 3.1 (best 17% of 6), days 5-8 -5.6 +- 9.0 (best 1 of 2); at 60-89% -6.8 to -10.9 (never best); at
  90%+ -12 to -35. Study -0.4 to -4 at most days and HPs, best 29-41%. The valve read off all 105 bench-valued board
  decisions with a day off allowed (`valve.ts`): best action Study 27%, lead 53%, elite 17%, the Fence 2%, Rest 1%; best
  day off Study 66%, the Fence 26%, Rest 9% (50% of the 4 at 30-44 HP, 11% at 45-59, 5% at 60-70); 73 of 105 come at
  60-70 HP.
- elite-bench never Rests at any HP (its restBase -5.8 against a held rest weight; it rested 0 times in 300 runs and
  starts the boss at 41.5 HP): with `--run restLow=30` (Rest below half HP) it Rests 0.17 a run at a median 26 HP,
  survival +2.0 [0.4, 3.6] points, act damage +1.5 [0.8, 2.2] (dev[0..300), paired). Its leaving builds against the
  trunk table's at heal 2, paired on dev[300..348): -0.5 [-3.3, 2.3] a bench fight (6.1 upgrades and 2.9 relics against
  4.9 and 1.5), survival -3.7 [-5.8, -1.5] points: the risky route still leaves no better build (tune-fights' finding:
  a relic is worth less than a Study), so it is not the expert's table.

## The valve played: the shipped table's own days off against fixed habits (measured; heal 2, dev[0..300) for the act, dev[300..348) for the bench, the expert; `out/te/arms.sh`)

The shipped table is the trunk's (no usable refit at heal 2, above). Habits by `--run` weights: never Rest (restBase
-1000), always Study (never Rest, never the Fence), always the Fence (never Rest, never Study), safe (no elite), every
elite. B - A paired against the table's own play.

| arm | won | act damage | boss starts / ends | Study / Rest / Fence a run | survival B - A | act damage B - A | bench (build) | bench B - A |
|---|---|---|---|---|---|---|---|---|
| own | 300 | 48.3 | 58.7 / 42.0 | 2.46 / 0.54 / 1.00 (Rest 13.6% of days off, median 57 HP) | | | -18.7 [-21.2, -16.1] (16.9 cards, 4.9 up, 1.5 relics) | |
| never Rest | 295 | 44.7 | 52.9 / 38.2 | 3.00 / 0 / 1.00 | -1.7 [-3.1, -0.2] | -3.6 [-4.5, -2.7] | -17.2 (6.0 up) | +1.5 [0.6, 2.4] |
| always Study | 300 | 43.1 | 51.7 / 39.3 | 4.00 / 0 / 0 | +0.0 | -5.2 [-6.8, -3.7] | -17.6 (8.0 up, 1.0 relic) | +1.1 [-0.7, 2.9] |
| always the Fence | 213 | 71.4 | 36.0 / 15.2 | 0 / 0 / 2.17 | -29.0 [-34.1, -23.9] | +23.0 | -30.2 (32 builds, 19.2 cards, 0 up) | -12.2 [-15.3, -9.1] |
| safe | 300 | 48.2 | 58.7 / 42.1 | as own | +0.0 | -0.1 | -18.5 | +0.2 [-0.2, 0.5] |
| every elite | 287 | 70.9 | 59.2 / 42.0 | 1.12 / 1.52 / 1.00 (Rest 41.8%, median 48 HP) | -4.3 [-6.6, -2.0] | +22.6 | -20.5 (2.1 up, 3.5 relics) | -1.5 [-5.1, 2.1] |

- Reading (inferred from the table): Study is still the answer on every free day. Four Studies keep every run alive,
  take 5.2 HP less in the act and leave a build no worse on the bench than the table's own mix of Study, Rest and the
  Fence. The table's Rests come at a median 57 HP, where the HP was not needed; its one Fence day buys a card and a
  removal worth less than two upgrades (bots-check's D4, again). Rest has a job only on the risky route (1.52 a run,
  42% of its days off, at a median 48 HP), and that route still leaves no better build (-1.5 [-5.1, 2.1]) for 4.3
  points of survival: an elite's relic is worth less than the Study its HP costs.
- So the cause of "the expert never needs Rest" is now Study's size, not the heal: two upgrades a day off outvalue 21
  HP at any health the expert holds and outvalue an elite's relic. The rulings' lever for that (item 9: "Change Study
  itself (one upgrade a visit, or a cost) only by a whole-run measurement") is probed next: Study at one upgrade.

## Study at one upgrade (probe; measured, the shipped table not refit, heal 2, dev as above; `arm-s1-*`)

| arm (Study 1) | won | act damage | boss starts / ends, boss HP over turns | Study / Rest / Fence a run | survival B - A | bench (build) | bench B - A |
|---|---|---|---|---|---|---|---|
| own | 295 (98.3%) | 60.5 | 57.4 / 34.4, 23.0 over 9 | 2.00 / 1.00 / 1.00 (Rest 25% of days off, median 59 HP) | | -27.8 [-30.9, -24.6] (2.0 up, 1.5 relics) | |
| never Rest | 286 | 56.4 | 47.1 / 26.7 | 2.98 / 0 / 1.00 | -3.0 [-5.1, -0.9] | -23.9 | +4.0 [2.1, 5.8] |
| always Study | 279 | 56.3 | 46.1 / 26.4 | 3.98 / 0 / 0 | -5.3 [-8.6, -2.1] | -24.4 | +3.8 [1.3, 6.4] |
| every elite | 282 (94.0%) | 76.1 | 59.7 / 40.4 | 0.73 / 1.87 / 0.99 (Rest 52%, median 50 HP) | -4.3 [-7.4, -1.2] | -22.8 (0.7 up, 3.5 relics) | +5.0 [1.7, 8.4] |

- Against Study 2 (the table's own play, paired): survival -1.7 [-3.1, -0.2], act damage +12.1, bench -9.2 [-11.4,
  -7.0] a fight (2.0 upgrades leave Act 1, not 4.9).
- Reading (inferred): at one upgrade a day off, the three are a real choice. Rest is taken on a quarter of days off; a
  player who never Rests or always Studies gives up 3 to 5 points of survival for 4 bench points; and the every-elite
  route now leaves a clearly better build (+5.0 [1.7, 8.4]) for 4.3 points of survival, resting on half its days off
  at about 50 HP before or after an elite: the owner's "risky Act 1 intentionally". The table was fitted at two upgrades,
  so its own mix (Rest at a median 59 HP) is not yet the expert's; a refit is needed for the run-level numbers.
- 10:40 the cost of never going to the Fence at Study 1, and Fence relics priced 100 / 150 / 200 (common, uncommon,
  rare; the Fence-only relics at the common price), started.
- Never the Fence at Study 1 (`arm-s1-nofence`): survival -0.3 [-2.5, 1.8], act damage +1.5 [-0.2, 3.2], bench -0.3
  [-2.6, 2.0]: the Fence day is worth what a Study or Rest day is; the table already buys a relic at 118 of its 300
  visits (common 150 at about 160 gold on day 7) and a removal at 182.
- Fence relics at 100 / 150 / 200 (`arm-s1f-own`, disproved): the table goes to the Fence on day 3 in every run (129
  gold: a removal and a card), buys fewer relics (82 of 310 visits), survival -0.3 [-2.3, 1.6], act damage -1.5 [-3.4,
  0.5], bench -0.3 [-2.3, 1.7]. Cheaper relics move the visit and change nothing measured, so the prices stay: the
  common relic is in reach from day 7 (gold 159-174), the uncommon and rare are Act 2's purchases (a run ends Act 1 with
  about 230 gold, the boss's 100 included).
- Kept: Study upgrades 1 card (the owner's "Upgrade a card", BRIEF 1.4; rule 110, the bible's 3.1 table and its note for
  the owner, Forged Library Card's generated text "Study upgrades 2 cards, not 1."); Rest heals 30% (21 HP, taken on a
  quarter of days off at Study 1 before any refit); the Fence as it is. Tests that read 2 upgrades read 1; the hand run
  re-recorded on seed 19 (its recorder checked "Two Swings 7x2", stale since tune-fights made it 5x2; now 5x2 as the test
  reads); trace re-recorded.
- 10:54 refit on this content (`out/te/snaps/fit2`, `out/te/fit2`): `sim:fit --runs 30,15 --rounds 2`, act-only labels
  (the default; game2-players measured bench weight 0 best on the act and no worse on the bench, and the bench-valued
  labels at heal 2 were noise, above), from the shipped table.
- 11:58 fit2 round 1 (573 label jobs, 281 board labels). The valve read off the labels at Study 1 (`valve.ts`; the
  states the shipped table reaches, 107 of 122 at 60-70 HP):
  - act-only values (what the fit sees): best action Study 34%, lead 33%, the Fence 19%, Rest 7%, elite 7%; best day off
    Study 57%, the Fence 27%, Rest 16% (days 2-4: 33 / 47 / 20; days 5-7: 57 / 28 / 15; days 8-11: 81 / 6 / 13).
    Always Study gives up 3.4 HP a decision against the best day off, always Rest 8.9, always the Fence 5.5.
  - with one act of the STAND-IN bench read off each rollout's build: best action Study 37%, elite 27%, lead 21%, the
    Fence 14%, Rest 1%; best day off Study 71%, the Fence 23%, Rest 6%. At Study 2 (fit1's labels) elites were best on
    17% and Study's day-off share was 66%, the Fence 26%, Rest 9%.
  - Reading (inferred): at one upgrade the lookahead sends the expert to the Fence early (days 2-4: 40-47% of days off),
    to Study late, and to Rest on about one day off in six by the act alone; with the bench in the value, the elite
    lead is now the best action on a quarter of the board decisions.
- 12:10 fit2's round 2 (293 jobs) read about 6,000 s at load 250; paused (it resumes from its directory) to read round
  1's table first. fit2 round 1 (act-only labels at Study 1) played on dev[0..300), paired with the shipped table at the
  same content: survival +0.0 [-2.1, 2.1], act damage -22.7 [-25.1, -20.4], ordinary fights clean 38%, mean 3.6; but it
  turtles the boss (12.3 HP over a median 16 turns) and its builds are worse on the bench, -4.5 [-8.0, -1.0] a fight
  (2.5 upgrades, 1.5 relics): act-only labels draft defence for the Ragman, as tune-fit's act1-only table did. Not shipped.
- So no refit at this content beats the shipped table on both the act and the bench: bench-valued labels are noise at
  heal 2 (fit1), act-only labels draft for Act 1 alone (fit2). The shipped table (the trunk's, run-policy.json) stays the
  expert's and mid's, and every run-level number below is its play at the new content, said so.
- 12:45 the whole act on confirm[0..200) at every preset and the leaving builds of confirm[200..248) started
  (`out/te/confirm.sh fin`).

## The act at heal 2 and Study 1 (measured, confirm[0..200), the shipped table; `cf-fin-*`), and why the heal went to 3

- Expert: won 198 (99.0%), act damage 62.0, elites 0.03 a run; Rest 1.06 a run (26.8% of days off, median 59 HP), Study
  1.91, the Fence 1.00; ordinary fights clean 22.7%, median 5, mean 5.6, P90 12, 11+ 15.2%, turns 3 / 3.5, one-turn
  0.6%; boss 22.5 HP over 9 / 8.8 turns, 2 deaths. Leaving builds: 17.1 cards, 1.8 upgraded, 1.3 relics, bench -30.5.
- Mid 93 (46.5%), newcomer 65 (32.5%), careless 19 (9.5%). Mid's drop decomposed on the same seeds (measured): the old
  economy (heal 5, Study 2) 177 (88.5%); heal 2 alone 142 (71.0%, -17.5 [-24.5, -10.5]); Study 1 on top 93 (-24.5
  [-31.8, -17.2]). Mid's ordinary fight costs 8.8-10.3 HP against the expert's 4.5-5.6, and its boss 30-35 against 22.5,
  so every point of heal and every upgrade it loses is twice the expert's: the skill gap became a cliff.
- Heal 3 against 2 at Study 1 (dev[0..300), paired, measured): expert won +1.0 [-0.1, 2.1], HP at the boss +1.9, Rest
  -0.21 a run (to about 0.8, one day off in five); mid won +7.0 [1.1, 12.9] points. Kept 3 (Hard 2), still the
  rulings' "2 or 3": a bad fight (11+, one in seven for the expert now) is still 8 or more short at the next case.
- The heal after the boss, from the gaps at the end of the boss fight (survivors, confirm, heal 2): expert 34.2 HP,
  mid 13.1, newcomer 13.6, careless 14.5. At 75% of missing they left Act 1 with 60.7, 55.4, 55.5, 55.7: a quarter of the
  expert's 21-HP lead over mid carried (5.3). Set to 50% (Hard 25%), so half carries (expert about 52, mid about 42).
  Nothing in Act 1 moves (the boss is its last fight); what Acts 2 and 3 inherit is below. Rules 101 and 133, the
  bible's 3.1 table, the boss example and three tests follow.
- 13:12 trace re-recorded; the act at every preset on confirm[0..200) and the valve arms on dev at the final content
  started (`out/te/final.sh`).

## Step 3: the whole act on confirm[0..200) at the final content (measured; heal 3, Study 1, boss heal 50%, the shipped table not refit as said above; benches on confirm[200..248), T2, 2 samples; `cf-fin3-*`, `cfb-fin3-*`)

| | expert | mid | newcomer | careless |
|---|---|---|---|---|
| survival | 197 (98.5%) | 103 (51.5%) | 59 (29.5%) | 21 (10.5%) |
| act damage | 60.2 | 107.2 | 117.7 | 113.4 |
| deaths | Cage 2, Vault 1 (all at the boss) | Cage 85, Vault 7, Roofs 2, ordinary 3, Twelve 1 (boss 94 of 97) | Twelve 45, Vault 39, Cage 33, Roofs 13, Big Sal 7, ordinary 4 (boss 85 of 141) | Twelve 83, Big Sal 32, Vault 21, Cage 18, Roofs 11, ordinary 14 (elites 115 of 179) |
| elites a run | 0.03 | 0.03 | 1.83 | 1.56 |
| Study / Rest / Fence a run | 2.15 / 0.82 / 1.00 | 1.24 / 1.75 / 1.00 | 0.10 / 1.60 / 0.32 | 0.10 / 1.32 / 0.27 |
| Rest share of days off (median HP) | 20.7% (59) | 43.9% (56) | 79.6% (37) | 78.4% (32) |
| ordinary: clean, median, mean, P90, 11+ | 22.8%, 4, 5.5, 12, 14.6% | 9.3%, 8, 10.2, 20, 38.4% | 19.0%, 6, 7.2, 16, 25.1% | 13.5%, 7, 8.8, 18, 32.3% |
| ordinary turns median / mean / one-turn | 3 / 3.5 / 0.7% | 4 / 3.7 / 0.6% | 3 / 3.4 / 1.9% | 3 / 3.5 / 1.8% |
| elites (HP, turns) | 12.8, 5 (5 fights) | 36.0, 9 (5) | 26.4, 5 | 35.2, 6 |
| boss: HP, turns med/mean, deaths | 21.1, 9 / 8.7, 3 | 35.9, 10 / 10.6, 94 | 32.1, 9 / 8.8, 85 | 30.2, 9 / 8.9, 50 |
| HP as the boss starts / after it (survivors) | 58.6 / 38.1 | 45.0 / 17.2 | 40.4 / 20.2 | 33.7 / 12.0 |
| HP leaving Act 1 (after 50% of missing) | 53.8 [52.8, 54.8] | 43.3 [42.0, 44.6] | 44.9 [42.9, 46.9] | 40.8 [38.3, 43.2] |
| leaving build: deck, upgraded, relics, Habits | 17.1, 2.2, 1.3, 0.46 | 17.0, 1.5, 1.3, 0.57 | 20.1, 0.1, 3.2, 0.53 | 20.3, 0.0, 3.0, 0.25 |
| symbols | boot 29, key 23, lips 16, lens 15, book 11, wild 5% | boot 30, key 24, lips 17, lens 14, book 10, wild 4% | boot 25, key 20, lips 19, lens 17, book 11, wild 7% | key 26, boot 23, lips 16, lens 15, book 14, wild 5% |
| gold leaving (counted, boss's 100 in) | about 221 | about 224 | about 300 | about 323 |
| bench (builds) | -28.8 [-32.4, -25.1] (48) | -30.3 [-35.3, -25.2] (28) | -29.4 [-34.5, -24.4] (19) | -25.6 [-28.2, -23.1] (4) |

## The valve at the final content (measured; dev[0..300) act, dev[300..348) bench, the shipped table; `arm-f3-*`)

| arm | won | Study / Rest / Fence a run | survival B - A | act damage B - A | bench (build) | bench B - A |
|---|---|---|---|---|---|---|
| own | 298 (99.3%) | 2.21 / 0.79 / 1.00 (Rest 19.8% of days off, median 59 HP; days 3, 5, 9) | | | -26.7 (2.2 up, 1.5 relics) | |
| never Rest | 285 | 2.98 / 0 / 1.00 | -4.3 [-7.0, -1.7] | -3.5 [-4.6, -2.5] | -23.9 (3.0 up) | +2.8 [1.0, 4.6] |
| always Study | 286 | 3.98 / 0 / 0 | -4.0 [-6.6, -1.4] | -2.8 [-4.5, -1.1] | -24.1 (4.0 up, 1.0 relic) | +2.6 [0.3, 4.9] |
| always the Fence | 247 | 0 / 0 / 2.17 | -17.0 [-21.5, -12.5] | +13.6 | -30.0 (19.1 cards, 0 up) | -4.4 [-7.3, -1.5] |
| every elite | 290 (96.7%) | 0.82 / 1.80 / 1.00 (Rest 49.6%, median 52 HP) | -2.7 [-4.9, -0.4] | +17.8 | -21.8 (0.8 up, 3.5 relics) | +5.1 [1.9, 8.3] |

- Against the bar: the expert Rests on one day off in five (19.8% dev, 20.7% confirm), and a player who never Rests
  pays 4.3 points of survival (it gets 2.8 bench points back: Rest is a real price, not a free lunch). Study is no longer
  the answer on every free day: always Study costs 4.0 points. The Fence is worth its one visit (never the Fence at Study
  1: -0.3 [-2.5, 1.8], -0.3 bench) and ruinous as a habit. Each is one sentence: Rest heals 30% of max HP; Study
  upgrades a card; the Fence sells cards, relics and a removal.
- Ruling 22 checked: the expert's days off fall on days 3, 5, 7 (the Fence) and 9, one after each of its first four
  leads, and it meets its first lead with no upgrade; the first Rest comes on day 3 in 9% of runs and day 9 in 53%.
- Elites: the every-elite route now leaves a clearly better build (+5.1 [1.9, 8.3] a bench fight, 3.5 relics) for 2.7
  [0.4, 4.9] points of survival, Resting on half its days off around its elites. By the labels' own prices (a death
  about 1,460, a bench act 8 fights) that is even (2.7% x 1,460 = 39 against 5.1 x 8 = 41): the risky route is now a
  real choice. The shipped table still takes none (0.01 a run): its elite weights were fitted at the old economy, and
  no refit at this content beat it on both the act and the bench (above).

## Verdict and what is still off (inferred from the tables above)

- Done to the bar: Rest's job (one day off in five, never-Rest pays), Study no longer the answer every day, the Fence a
  thing worth a day once, the risky route's better build, the boss as the expert's killer (21.1 HP over 9 turns, every
  one of its 3 deaths), ordinary length (3 / 3.5 turns, one-turn 0.7%), weaker presets each paying more (98.5, 51.5,
  29.5, 10.5% survival), the heal after the boss carrying half the gap (expert 53.8 HP into Act 2, mid 43.3).
- Off, worst first:
  1. The expert takes no elite and survives 98.5%: the act at the risk it chooses is still easy. The table, not the
     game, is now the cause (the every-elite route pays by the bench); the run policy needs a refit that sees both the
     act and the bench with less noise than one rollout's death at 1,460 points allows: more samples a board decision
     (8 at least, at about 2.5x the time) or a death priced by its chance rather than its draw.
  2. The expert's ordinary fights overshoot the rulings' lines: clean 22.8% (30-40), median 4 (near 2), mean 5.5
     (about 4), 11+ 14.6% (one in ten). The cause is Study 1: the expert meets its leads with half the upgrades it had
     (2.2 leaving Act 1, was 4.9-5.7), and the cases were sized to the old deck. Next: the ordinary cases' first waves
     down by about a fifth, or the day-scaled sizes (rule 185) from day 5 instead of the first lead, by the fight tool
     on the expert's own boards.
  3. The skill gap became a cliff: mid 51.5% against 88.5% on the old economy (heal 2 alone -17.5 points, Study 1 -24.5;
     heal 3 gave back 7.0). Mid pays twice the expert in every fight, so every point of heal and every upgrade it loses
     is twice the expert's. With Acts 2 and 3 to come, the newcomer's 29.5% in Act 1 cannot reach one win in four over
     the run; that check waits for those acts, as the rulings say, but item 2's softening would move mid most.
  4. Growth for the day still pays nothing in ordinary fights (bottom / middle / top thirds 6.2 / 5.1 / 5.4 for mid),
     as tune-attrition left it.
  5. The coverage gate: 12 cards never played and 41 relics never fired in whole runs (Pawn Ticket among them; 10 are
     boss relics that cannot fire while Act 1 is the last act). The shipped table takes no elite, which is where most
     relics come from; item 1 is the fix.
  6. Bench values fell for every preset (expert -28.8 against -20.0 before): one upgrade a day off leaves Act 1 with
     fewer upgrades. That is the size of growth Acts 2 and 3 inherit, to be judged when they exist.

## What Acts 2 and 3 inherit (confirm, final content; table above)

Expert: 53.8 HP of 70, 17.1 cards, 2.2 upgraded, 1.3 relics, about 221 gold, 0.46 Habits, boot-heavy symbols (29%),
bench -28.8. Mid: 43.3 HP, 17.0 cards, 1.5 upgraded, 1.3 relics, about 224 gold, bench -30.3. Newcomer: 44.9 HP, 20.1
cards, 0.1 upgraded, 3.2 relics (its elites), about 300 gold, bench -29.4. Careless (21 survivors): 40.8 HP, 20.3
cards, no upgrades, 3.0 relics, about 323 gold, bench -25.6 over 4 builds.
