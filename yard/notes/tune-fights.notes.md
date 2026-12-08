# tune-fights: the elites and the boss, resized for a player who now often arrives hurt (retuning step 3)

Task (2026-12-06, retuning step 3): score every relic an elite can pay (bench and the rest of Act 1), rework the ones
worth nothing; resize each elite (5-6 turns, 10-18 HP for the expert, a small chance to die at full HP and a real one
hurt) and each form of the boss (8-10 turns, 15-22 HP, the Roofs not the easiest, the largest share of deaths), the
weaker presets paying more; the elite decision (safe / one / every elite: survival and the leaving build's bench); the
question each elite and boss form asks; then the whole act on 200 confirm seeds at every preset. Labels: measured,
inferred, guess.

Scratch: the session scratchpad's `tg/`.

## Progress

- (start) Merged hyperdraft-yard-design-64a80661 into yard-core2 (d41a4501; not a fast-forward: the branch held
  tune-fit's four commits, the main line the front-door work; no conflict). rulings.md identical to the main line's.
  `pnpm game` ok (43.7 s at load 12-29).

## Baseline, the elites and the boss (measured, the trunk table, merge head d41a4501)

- Forced every elite (`--run elite=1000`), expert, dev[0..300) (`tg/out/base-elite.*`): won 195 (65%), act damage
  82.7. Big Sal 42.0 HP, median 7 turns, 86 deaths in 300 (days 2-4: 50.3 HP, 42% deaths; day 5: 28.1, 6%): the
  Goons' Punches 15.7, Shakedown 15.1, the Mugger 8.5 a fight. Twelve Dollars 17.0 HP over 4 turns (median), 13 of
  211 deaths (2% at 60+ HP, 50% under 30 HP): Two Swings 12.0 a fight, and its Grit doubled each swing. The Ledger
  Cage 16.9 / 7.
- Why Big Sal kills (inferred from the damage table and the fill turns): two Goons punch 7 from turn 1 while the starter
  deck cannot kill 36 HP of them; the talk brings Sal at turn 2.0, and Call the Boys keeps two Goons in the room, so
  incoming stays 14-22 for 7 turns. The starter's damage (Jab 6, Rough Up 9, Gumshoe 4) is the clock.

## The tool: elites and the boss on their own boards (built; `sim:cases --tiers elite,boss`, `--hp N`)

- case-bench: `harvestBoards(..., tiers)` keeps elite and boss boards (a lead followed, or the step that starts the
  boss); a replay returns the fight the follow started, so a content override that picks the boss's form (rule 107:
  `acts.0.boss.variants=[]`, `acts.0.boss.fallback=<case>`) plays that form on every board; `--hp N` plays every board
  at N HP. Test: case-bench.test "keeps the boss's board ...". Replays reproduce the runs: Big Sal 41.2 at 70 HP
  (runs: 42.0), Twelve 19.3 (17.0 at the runs' HP 55).
- Boards: `tg/out/boards-eb.json` (forced-elite expert, dev[0..300): Big Sal 300, Twelve 211), `tg/out/boards-boss.json`
  (the expert, dev[0..300): 300 boss boards, HP in 64.6). A probe is about 10-40 s (`tg/probe.sh`).

## Resizing (probes measured on those boards, the expert; 1-2 shuffles a board)

Big Sal (300 boards at 70 HP; HP lost, turns median/mean, deaths):
- base 41.2, 7/7.7, 25%. One Goon at the door: 30.7, 6/7.1, 14%. Call the Boys up to 1: 26.1, 2%. Both: 16.2,
  5/5.4, 0.3% (days 2-3: 18.8; day 5: 11.9 over 4.6). Both and Sal 44 HP: 22.6 (days 2-3 27.7): each point of his HP
  costs a day-2 deck about a point of its own. Goon and Pickpocket: 28.1, 8%. Goon and a rat with Sal on turn 2: 20.8.
- Kept: one Goon, Call the Boys up to 1, Sal up on turn 2 at the latest (lint 8's elite floor of 9 a turn: alone at his
  desk the room averaged 6.4): 18.1, 5/5.2, P90 29, deaths 0.8% at 70 HP, 2% at 40, 9% at 25.

The Peacoat (211 boards x 2 at 70 HP):
- base 19.3, 4/5.0, P90 42, 4%. 52 HP: 27.2. 52 HP, swings 6: 24.6. 56, Grit 1: 26.8. 52, Grit 1, swings 6: 20.2.
  56, Grit 1, swings 5: 18.3, 6/6.9, 0.2% (idle 40%). 50, Grit 1, swings 5, Who paid him 5: 16.1, idle 22%; at 6: 16.7,
  19%. His cost is how long he stands times his Grit: at 2 Grit a laugh his swings double over a long fight.
- Lint 1 (a one-symbol deck closes it): fails at 50 HP for every symbol, and at Who paid him 5 for book; passes at 48
  HP and 4. Kept: 48 HP, Two Swings 5 twice, Laugh It Off 1 Grit, Who paid him 4: 15.0, 5/6.0, P90 31, deaths 0.2% at
  70 HP, 3% at 40, 14% at 25.

The boss (300 boss boards, each form forced; HP lost, turns median/mean, no case progress, a spend lost):
- base Cage 13.6, 7/7.6, 29%, 30%; Vault 16.6, 10/9.9; Roofs 11.5, 7/7.7: the warned Ragman was the easiest (ruling 29),
  because he hides behind his Debtors longer and his fight (Count It Twice) starts only once the debts are read.
- Ragman 170: Cage 16.4/8, Roofs 14.6/8, Vault 20.1/11. 160: 15.6/8, 17.8/9 (a picker from the start), 18.9/10.
- The kill alone: in the Cage the page filled on turn 4.5 and the kill went on alone to 7.4, so a third of the turns put
  nothing on the case. Moving the work from HP to the step beside the Defeat: page 6 and 130 HP gave 14.1/9 with idle
  13% (was 33%).
- A Ragpicker on the roof from the start fails lint 8 (21 > the boss's 16), and pickers on a turn fail lint 14 (a boss's
  last wave comes only when his room is cleared) and cost 27.
- Kept: Ragman 150; the Cage 3, 2, 5 (page), 2: 15.1, 8/8.0, idle 23%; the Vault: tickets 3, debts 4: 17.3, 10/9.9,
  idle 41%; the Roofs (warned): both Debtors on the roof and he swings from turn 1 (flag swaps: Hooked Pole for Open
  the Ledger, as after the read for the other two; the cufflink's Hesitate still first), lofts 3, debts 5, page 2,
  escape 2: 19.3, 8/8.2, deaths 3% at 40 HP. Each keeps 12 symbols (section 3.3). Order: Roofs > Vault > Cage.

## What it took beyond the content (built)

- The wiki: one flag's swaps share one sentence, with "(unless X does)" where a swap tried before takes the same action
  (rule 139's order); an action is written out the first time a page names it and by name after (the manual was at
  11,999 words before this step; 11,995 after). The swap claim is checked against every swap of the pattern in the
  engine's order (it counted a look shown by another swap as wrong), the simulation sets flags in subsets so two flag
  swaps on one action are each seen deciding; `swapsBack` holds one action replacing several.
- The warned flag reads "The Ragman was warned." (a condition now; how is Sorkin's case's to say).
- Lint 8 reads a boss case with the flags that choose it (the Roofs is met only warned); the elite band's top is 22 (Big
  Sal's Shakedown and his boy's Punch after a Grab), bible section 3.3 and incoming.ts.
- Tests that staged a long fight in Big Sal's office (Habits, Old Grudge, the Exposed weight) stage his old office by
  override; the examples (exposed-rounds-down, hard-elite, elite-last-wave-again, beats, the-boss) rewritten; the hand
  run re-recorded on seed 19. Trace re-recorded (every item differs: content changed).

## Whole runs on the resized content (measured, the trunk table not refit: fight-level reading only, f200f817)

- Expert, forced every elite, dev[0..300) (`tg/out/r1-elite.*`): won 292 (97.3%, was 65.0%), 2.00 elites a run, act
  damage 70.6 (was 82.7). Big Sal 18.5 HP, 5 turns (days 2-4: 21.2; days 5-8: 13.9), 1 death; Twelve 14.4, 5 turns
  (mean 6.1), 7 deaths (1.8% at 60+ HP, 3% at 45-59); the Cage 15.7 / 7 (mean 7.7). Rest 1.07 a run; HP as the boss
  starts 64.6. Deaths: Twelve 7, Big Sal 1, the boss 0.
- Expert, its own choices: won 300, elites 0.00 a run, act damage 45.4, the Cage 14.6 / 8, the Vault 15.8 / 9, the Roofs
  19.3 / 7 (7 fights). The trunk table takes no elite whatever they cost: its labels saw Act 1 only (tune-fit).
- Reading (inferred): the boss cannot hold the act's deaths for the expert while it starts the boss at 64.6 HP: a 15-22
  HP fight with a P90 near 30 never reaches 60. Open below.

## The policy side (built, play unchanged)

- `--omit` and `--prefer` name leads (run-policy.ts itemOf): the routes are measured by naming the elite leads
  (`--omit a1_10_twelve_dollars_and_a_watch` with `--run elite=1000` is "the first elite only"). Test in run-policy.test.
- The build model (src/build-value.ts, bin/build-value.ts): a build's STAND-IN bench value read off the build: a ridge
  regression on the deck's summed run-policy card features and its upgrades, fitted to builds the expert's T2 played on
  the bench, plus each relic's measured paired bench gain. Labels keep their rollouts' builds (`ends`), and
  `sim:fit --build-value PATH --bench-acts K` values them at fit time (withBuildValue): the bench in every label at no
  cost a rollout (a played T2 bench is about 14 worker-seconds a build, 40 a label). Tests: build-value.test.

## Every relic an elite can pay, scored (measured, f200f817's content, the trunk table)

- Bench: each of the 41 relics (common, uncommon, rare) added to the expert's 24 leaving builds (dev[300..324)), the
  STAND-IN bench played by T2 on one sample, paired with the build as it is (`tg/relic-bench.ts`,
  `tg/out/relic-bench-r1.*`, 944 s at load 25-60; a 48-build, 2-sample pass was stopped at 38 of 504 jobs for the load).
  Act: each relic held from day 1, 150 dev runs paired by seed, HP saved in the act and from day 5 on
  (`tg/relic-act.ts`, `tg/out/relic-act-r1.*`). A relic that does nothing reads 0.56 a bench fight and about 1 HP in the
  act (Pawn Ticket, Ashtray and Ward Boss's Card read alike to the decimal on the bench: adding a relic moves the play).
- Bench gain a fight (95%) / HP saved in Act 1: Matchbook 7.3 [5.3, 9.4] / 23.8, Marked Deck 7.1 / 13.2, Bar Tab 5.7 /
  14.9, Forged Warrant 4.3 / 16.5, Rabbit's Foot 3.7 / 10.6, Umbrella 3.6 / 13.7, Sleeve Holdout 3.4 / 9.6, Union Card
  3.2 / 6.6, Swizzle Stick 3.0 / 5.2, Thermos 2.8 / 5.4, Press Card 2.7 / 8.4, Index Box 2.6 / 7.5, Field Glasses 2.4 /
  1.3, Brass Knuckles 2.3 / 3.7, Fountain Pen 2.2 / 3.6, Lead Pipe 2.2 / 2.3, Rubber Stamp 1.8 / 3.6, Mouthguard 1.8 /
  1.8, Calling Card 1.6 / 5.7, Reading Glasses 1.5 / 3.5, Breath Mints 1.3 / 0.8, Little Black Book 1.0 / 1.2, Prize
  Belt 1.0 / 3.7, Typewriter 0.8 / 3.8, Dime Novel 0.6 / 5.6, Getaway Car 0.6 / 8.9, Pawn Ticket 0.6 / -1.3, Ashtray 0.6
  / 1.1, Ward Boss's Card 0.6 / 0.9, Rap Sheet 0.6 / 1.1, Hip Flask 0.5 / 0.4, Skeleton Key 0.5 / 2.7, Bootlegger's
  Truck 0.4 / 1.8, Iron Liver 0.2 / 0.9, Switchblade 0.1 / 1.3, Rosa's Tab 0.1 / 1.3, Flashlight 0.0 / 1.1, Pocket
  Loupe -0.3 / -0.9, Hair of the Dog -0.5 / 1.3, Telephone Slug -0.6 / 4.5, Bellboy's Tip -1.7 / -1.2.
- Worth nothing on both (bench inside the do-nothing reading and under 2 HP in the act): Pawn Ticket, Ward Boss's Card,
  Bellboy's Tip, Skeleton Key (0.5 / 2.7), and the build-arounds whose deck the expert never drafts: the drinking six
  (Hip Flask, Breath Mints, Iron Liver, Hair of the Dog, Rosa's Tab, Bootlegger's Truck: the expert reads Drunk 3+ on
  2% of ordinary turns), Pocket Loupe, Flashlight, Rap Sheet, Switchblade, Ashtray, Little Black Book. A build-around is
  worth what its deck makes it; the choice of two lets a run pass it, so those stay, and are the next card rework's.
- Reworked (words that do exactly what they say; tests; part 4's rows; the wiki regenerates from data; their pictures,
  a pawn ticket, a ward boss's card, a bellboy's tip, a skeleton key, still fit, so no art line):
  - Pawn Ticket (common): "At the start of your turn, if it is turn 1, gain 1 energy." (was 10 gold a case)
  - Ward Boss's Card (uncommon): "At the start of each encounter, apply 2 Shaken to all enemies." (was 2 boxes off a
    rival's meter on turn 3: two cases of the act have a rival)
  - Bellboy's Tip (rare): "At the start of your turn, if it is turn 1, draw 2 cards." (was the rightmost card back on the
    draw pile: it stopped the deck cycling)
  - Skeleton Key (common): spend limit 2 higher on turn 1 (was 1).
  - Measured after (same builds and seeds): Ward Boss's Card 3.0 [1.8, 4.2] / 9.4; Bellboy's Tip 2.7 [0.8, 4.7] / 11.4;
    Pawn Ticket 1.7 [0.6, 2.8] / 5.1; Skeleton Key 1.0 [-1.0, 3.0] / 6.2.
- The pool now: a relic's mean bench gain 1.39 a fight over the do-nothing reading, the best of a random two 2.39 (if
  chosen by the bench). One act of the bench is 8 fights, so an elite's pair is worth about 19 bench points for Acts 2-3
  per act, against an Act 1 elite fight that costs the expert about 15 HP and 1-2% of runs (each death 100 and the HP).

## The build model, fitted (measured, 815bad40's content)

- `bin/build-value.ts --runs 45 --from 400 --bench-samples 1`: 196 builds left Act 1 alive of 270 runs (expert, expert
  every elite, mid, newcomer, careless, greedy on dev[400..445)), each benched once by T2 (220 s). Five-fold held-out
  r2 by ridge weight: 1 0.29, 3 0.30, 10 0.31, 30 0.31, 100 0.29, 300 0.23; kept 30. Largest weights: fillOptional 6.0,
  grit 3.0, upgraded 2.2, spend -2.0, energy -1.7.
- The upgrade weight is confounded with skill (the expert's decks hold 5.8 upgrades, the newcomer's 0.6). Paired on the
  expert's 48 leaving builds (`tg/upg-bench.ts`): two more upgrades +2.61 [0.67, 4.56] a bench fight, two fewer -3.75
  [-5.47, -2.04]; the refit's model takes 1.6 an upgrade (`tg/out/build-value-paired.json`).
- So a Study (two upgrades) is worth about 3 a bench fight, more than an elite's relic as the pool stands (best of a
  random two 2.4, mean 1.4).

## The routes before the refit (measured, the trunk table, dev[0..200) for the act, dev[300..348) for the bench)

| route (expert, forced) | survival | act damage | Rest a run | elites | bench (48 builds) | upgrades, relics |
|---|---|---|---|---|---|---|
| safe (no elite) | 200/200 | 45.1 | 0.10 | 0.01 | -17.2 [-19.7, -14.8] | 5.7, 1.5 |
| first only (Big Sal) | 200/200 | 60.1 | 0.85 | 1.00 | -18.4 [-21.1, -15.7] | 4.0, 2.4 |
| second only (Twelve Dollars) | 200/200 | 47.6 | 0.32 | 1.00 | -17.6 [-19.9, -15.3] | 5.2, 2.5 |
| every elite | 196/200 | 69.1 | 1.09 | 2.00 | -19.2 [-22.2, -16.3] | 2.9, 3.4 |

- Why the risky route leaves no better build (inferred from the columns): each elite's HP sends the trunk table to Rest
  (0.85 a run after Big Sal, from 0.10), and that Rest is a Study not taken: 1.7 fewer upgrades a run, about -2.7 a
  bench fight, against the relic's +1 to +2.4. The relics are too weak against a Study, and the elite's HP is paid in
  Studies. The trunk table also values Act 1 alone. The refit below sees the bench (build model, one act); the routes
  are measured again on it.

## 04:10: the session scratchpad was emptied under a running refit

- At about 04:00 the scratchpad's `tg/` held only another process's play-session files (session.json, state.json,
  log.jsonl, shown.json): every output, board file, snapshot and script of this step was gone, and the refit (started
  03:15 from `tg/snaps/r3`, `--runs 30,15 --rounds 2 --build-value ... --bench-acts 1`) died at about 300 of 574 round-1
  labels with load at 260 (other projects). Every number above was copied into these notes as it was read, so nothing
  measured is lost; the 170 label files that survived are kept.
- Scratch moved to `yard/packages/sim/out/tf/` (git-ignored, in the worktree): snap.sh, elites.ts, routes.sh, the relic
  gains rebuilt from the table above (`out/relic-gains.json`), the build model fitted again.

## The refit with the bench in its labels (measured; not shipped: `policy/elite-bench.json`)

- `sim:fit --runs 30 --rounds 1 --build-value out/tf/out/build-value-paired.json --bench-acts 1` (one round: the first
  run died with the scratchpad; 170 of its labels were reused), 544 labels, 3,925 s at load 80-300. Held-out decisions:
  the trunk table loses 11.0 HP of act-and-bench value a decision, the fit 7.4, a random pick 20.7; lambda 1000.
  Weights moved: heal 63 -> 0.9, restBase 0.9 -> -5.8, study 5.0 -> 9.7, eliteDay 0.9 -> 8.0, grit 4.9 -> 12.8, block
  1.0 -> 2.9, draw 2.0 -> 5.1, energy 3.2 -> 0.
- The labels' board days (option less the best other lead, act HP plus one act of bench): an elite lead on days 2-4 at
  90%+ HP -37.5 +- 18.3; days 5-8 -1.8 +- 5.3; days 9-11 +6.0 +- 2.5 (best 59%). Study +13.4 on days 5-8; Rest -30 to
  -40 at every day and HP the labels hold (the bench starts every later fight at 70 HP, so Act 1's HP is worth only
  Act 1's survival).
- Played (dev[0..200), paired by seed with the trunk table): elites 1.67 a run (trunk 0.01; Big Sal 146, Twelve 187),
  survival 189/200 = 94.5% (trunk 200/200; deaths Big Sal 6, the Cage 2, ordinary 2, the Vault 1), act damage 52.8
  (+7.7 [4.5, 10.9]), Rest 0.00 a run, Study 3.13, HP as the boss starts 55.2. Leaving builds (dev[300..348)): 6.5
  upgrades and 2.9 relics (trunk 5.7, 1.5), bench -18.7 against -17.4, paired -1.2 [-4.0, 1.6] a fight.
- Reading: the expert now takes elites, mostly on days 5-11 and at full HP, as the owner asks, and pays for it in Act 1
  (5.5 points of survival, 7.7 HP); but its build is no better on the bench for two more relics and an upgrade: the same
  finding as the routes. Not shipped: worse on the act and no better on the bench. The cause is the content's (below).

## The whole act on confirm[0..200) (measured; content 815bad40; benches on confirm[200..240), T2, 2 samples)

The shipped table is still the trunk's (the expert's and mid's); `elite-bench` is the refit above, read beside it.

| | expert (trunk) | expert (elite-bench) | mid | newcomer | careless |
|---|---|---|---|---|---|
| survival | 200/200 | 195/200 (97.5%) | 175 (87.5%) | 98 (49.0%) | 30 (15.0%) |
| deaths | none | Big Sal 2, Twelve 2, the Cage 1 | Cage 16, Vault 4, Roofs 2, ordinary 3 | Vault 38, Twelve 33, Cage 18, Roofs 6, Big Sal 4, ordinary 3 | Twelve 66, Big Sal 35, Vault 23, Cage 18, Roofs 15, ordinary 13 |
| elites a run | 0.03 | 1.61 | 0.02 | 1.88 | 1.61 |
| act damage | 47.2 | 52.7 (+5.6 [2.4, 8.8] paired) | 92.1 | 119.5 | 121.4 |
| HP as the boss starts / after it | 64.3 / 49.0 | 54.9 / 43.5 | 53.4 / 22.9 | 45.6 / 12.4 | 38.6 / 5.4 |
| Rest / Study a run | 0.12 / 2.88 | 0.00 / 3.13 | 0.84 / 2.15 | 1.26 / 0.45 | 1.20 / 0.30 |
| ordinary: clean, median, mean, P90, 11+ | 28%, 3, 4.5, 10, 10% | 38%, 3, 3.3, 8, 4% | 13%, 8, 8.9, 18, 32% | 20%, 6, 6.9, 15, 23% | 13%, 8, 9.3, 20, 33% |
| ordinary turns median / mean | 3 / 3.5 | 3 / 3.4 | 4 / 3.8 | 3 / 3.3 | 3 / 3.6 |
| Big Sal: HP, turns med/mean, deaths | (1 fight) | 13.3, 5 / 5.8, 1.5% | - | 22.3, 5 / 4.8, 2.1% | 33.2, 6 / 5.8, 18.7% |
| Twelve Dollars | (5) 6.2 | 15.9, 8 / 8.8, 1.0% | (4) | 28.6, 5 / 6.0, 18.1% | 36.3, 6 / 6.7, 48.5% |
| the Cage | 14.8, 8 / 8.0 | 11.3, 10 / 10.1 | 29.9, 10, 9.3% | 29.9, 8, 28.6% | 32.1, 9, 56.3% |
| the Vault | 20.3, 10 / 10.4 (19) | 11.2, 11 (13) | 37.2, 12, 26.7% (15) | 35.6, 10, 50.7% (75) | 35.6, 11, 65.7% |
| the Roofs | 15.8, 9 (5) | 11.4, 9 (5) | 29.2, 11, 20% (10) | 34.4, 8, 27.3% (22) | 30.8, 7, 78.9% |
| leaving build: deck, upgraded, relics | 17.2, 5.7, 1.3 | 17.5, 6.4, 2.7 | 17.2, 4.3, 1.3 | 20.0, 1.4, 2.9 | 19.7, 0.0, 3.0 |
| bench (builds) | -20.3 [-23.6, -17.1] (40) | -16.6 [-19.6, -13.7] (38); paired +3.5 [-0.7, 7.7] | -21.5 [-25.2, -17.8] (33) | -25.6 [-29.8, -21.5] (25) | -25.1 (3) |

- Each weaker preset pays clearly more at every elite and form of the boss (the Cage: 14.8, 29.9, 29.9, 32.1 HP; Twelve
  Dollars: 15.9, -, 28.6, 36.3; deaths 0-1%, 9%, 29%, 56% at the Cage), and the boss holds the largest share of mid's
  deaths (22 of 25) and the newcomer's (62 of 102); careless dies most at the elites it takes hurt (101 of 170).
- The expert's boss: the Cage 14.8 over 8 turns (just under the 15-22 band; dev 14.6-15.7), the Vault 20.3 over 10,
  the Roofs 15.8 over 9 (5 fights; on the 300 boss boards forced: 19.3 over 8, the dearest form). Taking elites
  (elite-bench) it turtles the boss: 10-11 turns, 11 HP, a case moving in about half the turns.
- The question each asks, in the gap: Big Sal, whom to put down first (his boy comes back while he stands; the expert
  13-18 HP, careless 33); the Peacoat, when to block (his laugh leaves him behind 12 Block before his swings; 15.9 against
  36.3); the Cage, when to spend on the page and when to hit (expert 14.8, mid with the same table 29.9: the fight
  dial alone doubles it); the Vault, when to bring him down (read the tickets to his three shields or clear them
  first: 20.3 against 37.2); the Roofs, whether to talk his Debtors off before he is down (he swings from turn 1: 15.8
  against 29.2).
- Spends lost and idle turns are not rare: in the elites and the boss the expert loses a spend on 25-45% of turns (a
  dual-symbol card spent where one step takes one of its two symbols counts) and puts nothing on the case on 21-47%
  (turns of killing while the step beside the Defeat is full). The resize took the worst down (the Cage's idle 33% ->
  21-23%, the Peacoat's 40% -> 26%); open below.

## The elite decision, and why the safe route is still as good (measured above; inferred where said)

- Forced routes (trunk table, dev): safe -17.2 bench, 100%; first elite -18.4, 100%, +15 HP; second -17.6, +2.5 HP;
  every -19.2, 98%, +24 HP. With the bench in its labels (elite-bench) the expert takes 1.6-1.7 elites a run on its own,
  never Rests, survives 94.5% (dev) and 97.5% (confirm), and leaves with 6.4-6.5 upgrades and 2.7-2.9 relics; its bench
  against the safe trunk table is -1.2 [-4.0, 1.6] (dev) and +3.5 [-0.7, 7.7] (confirm): not clearly better.
- The cause (measured): the relics are too weak against a Study. A relic's mean bench gain is 1.4 a fight over doing
  nothing, the best of a random two 2.4 (and the policy picks by its own weights, not the bench), while two upgrades are
  worth 2.6 to 3.8. An elite's HP is paid in Studies whenever the policy Rests (trunk: 0.85 Rests after Big Sal), and when
  it does not (elite-bench) the relics add about what the HP and deaths cost. The elites are in their band and the leads
  are two an act; neither is what keeps the risky route level.
- Not fixed in this step (open): four relics worth nothing were reworked; the build-arounds no expert deck supports
  (the drinking six, Pocket Loupe, Flashlight, Rap Sheet, Switchblade, Ashtray, Little Black Book) and the general level
  of relics against an upgrade are the card and relic rework's. Candidates to measure there, with the routes script:
  relic numbers up by a third across the elite pool, or a choice of three for an elite (ruling 23 says two: the
  maintainer's call).

## Open

1. Relics against a Study (above): the risky route is not yet clearly better; elite-bench is not shipped.
2. The boss as the act's largest killer holds for mid and the newcomer but not the expert, who starts it at 55-64 HP
   against a fight of 15-20 (P90 26-36); only a costlier act or less healing would change that (the heal after a case
   is 5; Rest heals 30%).
3. Spends lost on 25-45% of elite and boss turns and idle turns on 21-47%: the lost-spend share counts the half of a
   dual-symbol card a one-symbol step cannot take; a measure that counts symbols lost against symbols spent, and steps
   beside each Defeat sized to the kill, are the next step's.
4. Bench-aware labels draft defence again (elite-bench's grit 4.9 -> 12.8, block 1.0 -> 2.9) and turtle the boss (10-11
   turns): the build model's card weights (fillOptional 6.0, grit 3.0) carry what the stand-in bench's fights reward.
5. The Professor (Hard's elite) was not resized or measured.
6. The newcomer is still not calibrated (tune-fit open 6).

## Gates and the census (the last commit)

- `pnpm game` ok (45.8 s); `pnpm game:soak` ok (168.6 s at load 80+: fire census 0 problems, 0 stalemates; 10 slow files);
  the trace gate identical at this commit (no play changed since 815bad40, which re-recorded it); `pnpm game:frames` ok
  (44.3 s; the game changed at f200f817 and 815bad40, so its frames were played again).
- `pnpm sim:coverage`: 0 problems, 0 stalemates. The reworked relics fire in sampled encounters (Pawn Ticket 144,
  Ward Boss's Card 156, Bellboy's Tip 162, Skeleton Key 174 held); in whole runs by the shipped table Skeleton Key is
  held in 137 encounters, Bellboy's Tip and Ward Boss's Card in 1, Pawn Ticket in none, because that table takes no
  elite, which is where these relics come from (open 1).
- No new picture is needed: the reworked relics keep their names and objects, and the resized cases use the plates and
  people they had (the Roofs' second Debtor is a Debtor).
