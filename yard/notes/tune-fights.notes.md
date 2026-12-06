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
