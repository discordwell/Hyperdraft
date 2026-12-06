# game2-players: the simulated players learn encounter v2, and the retuning's instruments

Task (2026-12-04): teach the simulated players the new game (waves, the coin, passing, beats, held symbols, drinking's
marks), fix D1, D2 and D4 at their causes and close bots-check's test gaps, take elites as chosen risk, build the
stand-in bench and let the refit look past the act through it, refit the run policy, check the expert against the other
presets and against hand play, then read Act 1 as it stands, the expert first. Labels: measured, inferred, guess.

## Progress

- (start) Read worker.md, README, BRIEF 1.4 and 5.2 to 5.4, rulings 1 to 15, encounter-v2 sections 0 to 4, 6 and 8,
  core2-check, bots-check, act1-rulings, game2-rules, game2-b3 and game2-drink notes; the sim package's eval.ts,
  turn-search.ts, model.ts, bots.ts, cli.ts, policy.ts, run-policy.ts, fit.ts; core's waves.ts and public-sample.ts.
  Base 43ae2754.

## The expert at the base (measured, 43ae2754, dev[0..200), `scratchpad/gp/base-expert-dev200.txt`)

- 200 of 200 won; act damage 42.5 [40.5, 44.6]; Study 3, Rest 0, Fence 1 a run.
- Ordinary 0.9 HP a fight (median 0, P90 4), median 3 turns, 1% one-turn; passed 4%; lethal left standing 44% of turn
  ends; spends lost on 27% of ordinary turns (most of them a two-symbol card's second symbol with no room).
- Elite 11.7 (median 10, P90 21), median 4 turns; boss 21.8 (P90 37), 8 turns; Sorkin's Vault 22.8.
- Big Sal: talk terms filled on turn 1.5 on average, 4 turns, 10.6 HP. The "11 turns" the task names is game2-rules'
  reading before B2 restaged the office and ruling 12's second way; T2 talks terms now (inferred from the step turns:
  1.5 is too early for Sal to have come and fallen). Traced one hand (Duck, Sweet Talk, Gumshoe, two Jabs): T2 kills a
  Goon and spends the Duck only, because the talk brings Sal's Shakedown at once (8, 12 with the Grab's Exposed) and
  the leaf sees the fill's 9 against 10 HP now (`scratchpad/gp/sal2.ts`); a grown deck blocks it and talks.

## Step 1: the leaf sees the waves (eval.ts wavesToCome, LeafContext.dues)

- Each wave still to come that comes on its turn is priced as the same enemies on the board, times the chance it is in
  the room before the case closes at the pace (caseTurnsLeft); a coin not yet tossed at the root is even odds on its two
  turns, read from the root (LeafContext.dues), not from the coin a leaf's enemy turn tosses on the sample.
  A wave an unfilled step's call brings is left to fillArrivals (it would count twice).
- Measured, expert dev[0..200) paired (`gp/w1`, `gp/w2-ab`):
  - weight 1, one-turn ramp: act damage +0.9 [-0.7, 2.4]; ordinary +0.9 HP a run [0.3, 1.5]; lethal left standing 44 ->
    41%; last waves met 217 -> 171 of 1,136 ordinary fights. It rushes to crack before the wave and blocks less.
  - weight 0.5, two-turn ramp, against weight 0: act damage -0.2 [-1.7, 1.3]; ordinary +0.6 [0.1, 1.1]; elite -0.8
    [-1.7, 0.2]; boss 0.0.
  - Why it does not help (inferred): the leaf prices an enemy on the board at 0.6 an HP and 4 a body, a search
    heuristic tuned for kills, while a last wave costs the expert about 2 HP when it comes (HP to wave enemies 0.4 a
    fight over 217 arrivals in 1,136 fights). Priced at the board's rate, a wave to come buys speed the expert pays for
    in Block. A boot deck in Sorkin Writes passes 11 of 12 at every weight (`gp/pass.ts`): the fight-through choice
    needs no wave term at Act 1's numbers.
  - Kept at 0.5: no measured cost overall, the elites lean better, and the coin is read at public odds.
- Optional steps: the leaf valued every filled optional step at a flat 6. Now its reward is read: a heal is already in
  the leaf's HP (so sharing the coffee at full HP is worth nothing), gold at 0.1 an HP a dollar (a guess), a flag at 6.

## Step 1 committed: 98e4bca1 (measured gates: typecheck clean; test 166 files, 2,994 passed, 1 expected fail (D1's pin,
flips with the refit); lint; wiki:check all ok, manual 11,887 words)

Also in it (each with a behaviour test that fails on the old code, measured):
- heldProgress 0.25 -> 0.1 (inside the tests' bracket): 0.3 against 0.1, act damage +0.7 [-0.2, 1.7], boss +0.9 [0.2, 1.7].
- D1, D2 at the cause: the fit holds each benefit's weight at zero or more and each cost's at zero or less (an active
  set in fit.ts ridge; SIGNS). caseHp reads every wave of the lead's case, not the first alone.
- Elites as chosen risk: eliteMiss (a fixed line on missing HP, held at its prior) is gone. An elite lead now carries
  the expected features of the relic it pays (rule 100's pool, scored by the weights that score every card and relic)
  and its fight's risk at the run's HP from the census's elite fights (eliteDeath: P(cost >= HP); eliteCost: E[min(cost,
  HP)]/10; priors -130 and -10). The census now keeps each tier's fight costs as 20 quantiles (PlayRates.loss).
- The stand-in bench (src/bench.ts, `pnpm sim:bench`): ten Act 1 cases made harder (regular enemies HP x1.8, hits
  x1.5; elites and the boss x1.35, x1.25; waves a turn earlier; most fights a symbol more a step), from 70 HP. The fit's
  labels add one act (8 fights) of the bench's value of each sample's leaving build, played by G1, in place of carry
  (buildValue, the act-only weights and --carry are deleted); a dead run scores every bench fight lost.
- The newcomer's table refit by its own command (`sim:calibrate --fit`, plays nothing) for the new features, with the
  census's loss quantiles in run-policy.json's rates: board held-out log-likelihood -1.410 (was -1.413). Marked
  UNCALIBRATED in cli.ts.

## The bench separates builds (measured, `gp/bench-*.txt`, T2 on 2 shuffles a fight unless named)

| build | bench value (mean a fight; higher is better) | notes |
|---|---|---|
| the starter deck | -60.2 | dies in all three elite and boss fights |
| the expert's builds, dev[0..30) | -9.8 [-11.0, -8.5] | 30 of 30 left Act 1; 18.3 cards, 7.3 upgraded, 2.4 relics |
| the same builds without their relics (paired) | -20.6; with less without +10.8 [8.1, 13.5] | Big Sal 22 -> 46 HP, the Peacoat 24 -> 47 |
| careless's builds, dev[0..30) | -19.4 [-27.6, -11.2] | 9 of 30 left Act 1 (before the newcomer's refit) |
| G1 playing the expert's builds | -26.5; relics +15.3 [11.9, 18.8] | per-build agreement with T2's reading low (Pearson 0.12 over 30 similar builds, 2 samples each: noise) |

## Hand play, run 1 (seed 1000004, the text game, my own play; `gp/hand/r1.log`)

Night Court 3 turns 0 HP; Dips 3 turns 4; the Truck 2 turns 0; Sorkin 2 turns 3; Study (Case File+, Rough Up+); Big Sal
3 turns 14 (I spent Lateral Thinking and Night Owl to hold for the ledger, and rule 27 put both wilds on Talk terms and
called Sal at once: my error); Tar Street 2 turns 0; the Water Tower 2 turns 5; Study (Flurry+, Jab+); Twelve Dollars 4
turns 14 (one HP short of the kill on turn 3, through his Laugh It Off); the Jungle 3 turns 0; Sorkin's Vault 8 turns 7
(pre-loaded the loft stairs with held symbols, Bluffed his first Hooked Pole, read the debts the turn he came so the
Debtors fled before they shoved). Won; 10 fights, act damage 47; 2 off-duty days and 364 gold unused (my error: no Fence).
The expert on the same seed (current code, old table): 8 fights, act damage 39, Study 4, Fence 0: Big Sal 13, Twelve
Dollars 4, the vault 13 in 6 turns. It too pre-loaded the stairs (traced, `gp/trace.ts 1000004 sorkins_vault`). I beat
it only at the boss (7 against 13), with a defensive deck it did not have; no expert defect found in this run.

## Hand play, run 2 (dev seed 1000010; `gp/hand/r2.log`)

Her Room 3 turns 0 HP; Tar Street 3 turns 1; Study (Case File+, Rough Up+); the Water Tower 2 turns 5 (the gate bull
killed on turn 1, the mark read through its Defeat way); Sorkin 2 turns 0; Big Sal 6 turns 12 (I held the talk while
the Goons' Grab left me Exposed, Bluffed the Grab the turn I called Sal, read the ledger beside him); the Fence (Walk It
Off, Cheap Shot, Sweet Talk removed); the Gray Homburg 3 turns 2; Study (both Jabs); Twelve Dollars 4 turns 18; the
Jungle 3 turns 0; Sorkin's Vault 9 turns 39 (read the debts the turn the Ragman came and pre-loaded the loft stairs, as
in run 1; then a race my deck barely won, ending at 19 HP with the bleed of Cheap Shot finishing him before his Count It
Twice). Won; 9 fights, act damage 77.
The expert on the same seed (the code before the refit): 8 fights, act damage 41, Study 4, Fence 0, one elite (Twelve
Dollars, 18, as mine), and the Roofs (21 HP), since its Sorkin took 4 turns and the runner warned the Ragman. It beat
my run by 36 HP, most of it the boss (the vault my faster Sorkin led to cost me 39, its Roofs 21) and Big Sal, which it
never took. Fight for fight it matched or beat me in both runs except my run-1 boss.

What the two runs say about the expert (inferred): no fight where it does what a competent player would not. It finds
the pre-load line at the boss (rulings open item 2) as I did. The gap between us is run planning: it Studies four times
and takes fewer fights; I took more cases, the Fence, and every elite offered, and paid for it at the boss. That is a
judgment the refit's labels (act damage plus the bench) decide, not a defect.

## Step 2 committed: affd9c11, the retuning's instruments

- Each fight row books the build it was met with (cards past the starter, upgrades, relics, home symbol).
- `sim:fights` prints ordinary fights against the act1-rulings' lines and Slay the Spire's row: clean share, median,
  mean, P90, 11+, deaths, turns median and mean, one-turn closes; the growth thirds (each case's fights split by growth
  as met, pooled); passing by the deck's home symbol. Test: `fight-log.test.ts` "ordinary fights against the rulings' lines".
- `pnpm sim:spread`: each followed ordinary case played again from its board on other shuffles (the run seed changed
  before the follow, so every shuffle and roll of the fight differs and nothing else): spread within a fight against
  between fights. Test: `spread.test.ts`.
- The refit runs on a snapshot of 98e4bca1 (`gp/snap1`, `gp/fit1`), started 14:01 at load 30 to 160 (other sessions).

## Decisions on the merge's list for the players (each with its reason)

- Talking terms with Big Sal: no defect left at the head (talk terms filled on turn 1.5 on average; traced above).
- The wave `call` in fillArrivals: priced since game2-b3 (the vault stall); kept, and wavesToCome leaves a wave a call
  brings to it so nothing counts twice.
- caseHp: reads every wave; its sign held at zero or less by the fit (D2).
- The run policy refit: running (below). D1 is held by the fit's signs; D4's Fence-for-Study trade is now judged by the
  bench in the labels, not by the carry estimate (buildValue) that was the only thing paying for it.
- heldProgress: refit by measurement to 0.1 (above).
- The newcomer: its table refit by its own command for the new board features; its fight dial and rush not re-read;
  UNCALIBRATED, kept as a weaker player.
- The held-symbol line (pre-load later steps, then fill the step that brings enemies so the case closes before they
  act): the leaf treats it as legal play. The expert finds it at the boss (traced, seed 1000004), and I used it by
  hand in both runs: a competent player does it. Whether the game should allow it is the maintainer's open item 2.
- Sacramental Wine forced in still costs the expert (game2-drink): not re-measured here; still open.

## The refit (measured; `gp/fit1`, `gp/fit1-report-*.txt`)

- `pnpm sim:fit --workers 4` on the snapshot of 98e4bca1: census 40 runs (16 s); round 1, 745 labeled decisions from 40
  runs of dev[5000..5040), 4 samples each, in 2 h 49 min at load 20 to 160 (other sessions). Round 2 (20 more runs
  played by round 1's table) was stopped: at that pace it was 1.5 to 2 hours more. The tables below are round 1's,
  written by `sim:fit --rounds 1 --refit --bench-acts X` from the saved labels.
- The labels are noisy, and the bench's part most: on one sample, two options' act results differ with an SD of 17.7
  HP; eight times their G1 bench values differ with an SD of 102 (G1 dies often in the bench's elite fights, each
  death -170). The labels' split-half agreement is 27 to 29%, and the fit takes the largest lambda tried (1000) at
  every bench weight, so the weights stay near their priors.
- G1 plays the bench, and that bends what it values: at one act of bench (benchActs 1) draw and energy fit to 0 and
  damage, Block and intents rise (G1 plays one card at a time and uses no draw); at 0.25 they are 1.5 and 1.4; with
  the act alone 2.1 and 2.4.
- Every table holds the signs: scry 0 or above (was -1.26), misc 0 (was -1.29), caseHp 0 or below (was +0.75).
- How the weight between the act and the bench is set: by the stand-in's meaning, one act of later fights (benchActs
  1); and, because G1 is a biased and noisy judge, each candidate table is played by the T2 expert on the act and on
  the T2-played bench, and the weight kept is the one whose expert does best on both (below).

## The table kept, and why (measured; `gp/ev-*.txt`, `gp/bench-t*.txt`)

Each candidate played by the T2 expert on dev[0..200) (act) and its leaving builds on the T2-played bench, 40 builds
of dev[200..240), 2 shuffles a fight; paired by seed:

| table (labels' bench weight) | act damage | elite fights / 200 runs | Study / Fence a run | leaving build | bench value |
|---|---|---|---|---|---|
| the table before (98e4bca1) | 43.4 | 288 | 3 / 1 (about) | 18.3 cards, 7.3 up, 2.5 relics | -9.8 [-10.7, -8.8] |
| refit, 1 | 19.9 | 0 | +0.45 Study, +0.13 Fence over 0.25 | 17.0 cards, 6.2 up, 1.0 relic | -13.5 [-15.9, -11.1] |
| refit, 0.25 | 19.4 | 1 | | 17.1 cards, 7.5 up, 1.0 relic | -10.6 [-12.0, -9.3] |
| refit, 0 (kept) | 14.2 | 4 | Study -0.68, Fence +0.88 against 0.25 | 16.9 cards, 6.0 up, 1.0 relic | -10.0 [-11.9, -8.0] |

Paired: 0.25 less 0, act damage +5.1 [3.5, 6.8], bench -0.7 [-2.9, 1.5]; 1 less 0, bench -3.6 [-6.7, -0.4]; the table
before less 0, act damage +29.2 [26.7, 31.7], bench +0.2 [-1.8, 2.2]. All won every run.
- Kept: the refit at 0, the best on the act and no worse on the bench; `sim:fit`'s default is now 0, with the reason
  in bin/fit.ts and fit.ts labelValues.
- The finding it carries, for the retuning (measured): **every refit learned to skip both elites**, and the safe route
  is as good on the bench (-10.0 against the risky table's -9.8, +0.2 [-1.8, 2.2]) while it saves 29 HP of Act 1.
  act1-rulings: "If the safe route is as good, relics are too weak or elites too cheap to skip: fix that." The labels
  see an elite cost 11 more HP than an ordinary case and its random relic (rule 100) earn nothing measurable later.
- The newcomer's table refit again by its own command on the new rates, its pick fit holding the same signs (scry
  -0.15 free, 0 held): cards held-out -1.080, board -1.392 (both better than the -1.105 and -1.41 the test reads).

## The picture of Act 1 as it stands (measured at 0104d348 from a snapshot, `gp/pic-*`, `gp/bench-*`, `gp/spread-expert.txt`)

The expert (the refit table), dev[0..500) and confirm[0..200):
- Survival 500 of 500 and 200 of 200. Act damage 15.1 [14.3, 15.9] (median 14, P90 27, worst 55) and 14.8 [13.5, 16.0].
  HP as the boss starts 69.8 / 69.7. No deaths anywhere.
- Days: Study on days 2 to 4 (3.00 a run, at HP 70), the Fence on day 4.8 (1.00, at HP 70), six leads on days 5 to 11;
  Rest 0.00 (dev) and one Rest in 200 runs (confirm, at HP 61). It never Rests because it is never hurt: the boss
  starts at 69.8 of 70.
- Ordinary cases (3,483 fights): clean (0-1 HP) 85%; HP lost median 0, mean 0.6, P90 3; 11+ none; deaths none; turns
  median 3, mean 2.8; one-turn closes 2%. Confirm: 84% clean, mean 0.6, P90 3. Against the rulings (clean 30-40%,
  median near 2, mean about 4, P90 near 11, one in ten at 11+) and Spire's row (no damage 40%, P90 16% of the bar):
  the length is Spire's, the cost a tenth of it.
- Growth thirds: bottom 0.7 [0.6, 0.8], middle 0.5, top 0.5 HP a fight; by day, 5 to 8: 0.55, 9 to 11: 0.43 (no
  ordinary case before day 5). The deck's growth decides almost nothing because nothing costs anything.
- The draw's spread (60 runs, 360 followed cases, 8 shuffles each): 0.5 HP a shuffle; within a fight SD 0.9, best to
  worst 2.2; between fights SD 0.5; a clean shuffle and a costly one (5+) in 18% of fights (the Water Tower 56%, A
  Clean Pair 88%, Ninth Street and the Homburg 0%).
- Cracked against passed: passed 2% (boot decks 19 of 829, key 5 of 811, lens 4 of 132). The last wave came in 405 of
  3,483 ordinary fights (318 by a cleared room, 87 on its turn); lethal left standing 38% of turn ends.
- Elites: 17 elite fights in 500 runs (0.03 a run). The safe route is the refit's choice. The risky route (the same
  expert made to follow every elite lead, `--run elite=1000`, dev[0..200)): 1.98 elites a run, survival 194 of 200
  (4 deaths at Big Sal on day 2 with the starter deck in 10 to 16 turns, 2 at Twelve Dollars), act damage 49.0 [45.4,
  52.5] against 15.1, elite fights 18.4 HP (median 14, P90 42) over 6 turns (Big Sal 20.9, Twelve Dollars 15.9), Rest
  1.02 a run (at HP 50.7, day 4.3), Study 2.18. Bench of its builds (3.0 relics, 4.9 upgrades): -11.4 [-14.2, -8.6]
  against the safe route's -10.0 (1 relic, 6 upgrades); paired, risky less safe -5.4 [-13.9, 3.1]. The elite's random
  relic (rule 100) does not repay the Study days and HP it costs; the boss relic, chosen of three, is worth +8.9 [6.8,
  11.1] a bench fight (with less without, paired).
- The boss: 10.7 HP (median 9, P90 20), 9.1 turns; the Ledger Cage 8.9 (280 fights), Sorkin's Vault 13.0 (212), the
  Roofs 8.8 (8). Damage: Hooked Pole 5.9, Count It Twice 3.5, Debtors 1.0. Against the rulings (8 to 10 turns, 15 to
  22 HP): the length is in band, the cost two thirds of it.
- Drinking: turns read at Drunk 3+: ordinary 3% (in 6% of fights), boss 21% (48% of fights); never on a losing turn.
- The build it leaves with: 15.3 cards and 6.0 upgrades at the boss, then the boss's relic and card; home symbol boot
  159, key 151, none 137, lips 34, lens 18, book 1 of 500. Most taken: Fire Escape, Index Cards, Applejack, Inside Man,
  Flurry, Coffee Royale, Cross-Reference; skips 208 of 3,997 offers. Bench value -10.0 (dev[200..240)) and -11.9
  (dev[240..280)).
- The bench separates builds: the starter -60.2; careless's leaving builds -27.6 [-31.7, -23.6] (33 of 60 runs left
  alive; 20.4 cards, 0.9 upgraded, 2.6 relics); the expert's -10.0 to -11.9; the expert's without its boss relic
  -20.8 (+8.9 [6.8, 11.1] with it).

## The other presets, read after (dev[0..500); never the dial)

| | expert | mid | newcomer (UNCALIBRATED) | careless |
|---|---|---|---|---|
| won | 500 (100%) | 481 (96.2%) | 382 (76.4%) | 241 (48.2%) |
| act damage | 15.1 | 41.7 [40.1, 43.3] | 93.4 [91.2, 95.5] | 103.9 [101.8, 106.0] |
| ordinary: clean / mean / P90 | 85% / 0.6 / 3 | 66% / 1.5 / 5 | 56% / 2.0 / 5 | 48% / 2.6 / 7 |
| elite fights (deaths) | 17 (0) | 17 (0) | 842 (42) | 779 (152) |
| boss HP lost (deaths) | 10.7 (0) | 30.3 (19) | 39.1 (76) | 43.6 (107) |
| Study / Rest / Fence a run | 3 / 0 / 1 | 3 / 0.01 / 0.99 | 0.58 / 0.72 / 1.08 | 0.47 / 0.86 / 0.88 |

Skill pays in the right order on every line (mid's ordinary mean is 2.5 times the expert's; act1-rulings ask half
again). The newcomer's 76% sits in the first-timer band of 70 to 90%, but it is uncalibrated, so the number is no check.

## Is the expert still the strongest? (measured, inferred where marked)

- Against the presets: yes, on every line above.
- Against my own play on the same seeds (the text game, manual and wiki rules read): seed 1000004, mine 47 HP over 10
  fights, the refit expert 2 HP over 8 (it Studies on days 2 to 4, skips both elites, and closes Sorkin's Vault in 11
  turns for nothing); seed 1000010, mine 77 over 9, the expert 23 over 8. Fight for fight I beat the expert once, the
  run-1 boss against the old table's expert (7 against 13), with a defensive deck it had not built; the refit expert's
  vault on that seed cost 0. I found no fight where it does what a competent player would not.
- Its time a run: 3.15 s mean, P90 5.78, 253 of 500 runs over 2.5 s on a thread at load 20 to 120. The wave term costs
  nothing measurable (89 against 91 ms a search over 60 positions, `gp/leafcost.ts`); not re-timed alone (D5 stands).

## Where the expert has it easy, and why (inferred from the tables, with the measure behind each)

1. Ordinary cases cost nothing (85% clean, mean 0.6, P90 3, none at 11+; Spire's P90 is 11). The expert meets its first
   ordinary case on day 5, after three Studies on days 2 to 4 and the Fence on day 4.8, so a deck of 6 upgrades meets
   enemies at the starter's numbers (each enemy 0.2 HP a fight or less; the Ragpicker's Hook 0.2 the most). Its Block
   cards (Fire Escape, Index Cards, Inside Man and Walk It Off are four of its seven most-taken) cover two starter-tier
   hits a turn. Its cases close in a median 3 turns, before the last wave's turn 4 or 5 (the last wave met in 12% of
   fights, 79% of those pulled by a cleared room), and it keeps one weak enemy standing (lethal left standing 38%).
   Ruling 10's held symbols took a quarter-turn off every fight (game2-rules). Spire's answer is the number on the
   enemies: encounter v2's tough-C sizing (decision 5) has not been applied.
2. The draw barely matters (0.5 HP a shuffle, SD 0.9 within a fight) because there is nothing to spread: a 5+ HP shuffle
   comes in 18% of fights, and Ninth Street and the Homburg never have one.
3. The deck's growth does not matter (thirds 0.7 / 0.5 / 0.5 HP): ordinary cases do not get harder through the act, and
   the expert's first case comes after its growth.
4. Elites are skipped, and rightly by the measure: the risky route costs 34 HP of Act 1 and 3% of runs (Big Sal on day 2
   with the starter, 4 deaths) and leaves a build no better on the bench (-11.4 against -10.0), because an elite's relic
   is drawn at random (rule 100) and the days it costs are the Study days that make the build. The boss relic, chosen
   of three, is worth +8.9 a bench fight. act1-rulings: "If the safe route is as good, relics are too weak or elites too
   cheap to skip: fix that." Here relics are too weak against what an elite costs.
5. The boss costs two thirds of its band (10.7 HP over 9.1 turns against 15 to 22 over 8 to 10): the expert reaches it
   at 69.8 HP with 6 upgrades, pre-loads the loft stairs with held symbols so the case closes the moment he falls,
   reads the debts the turn he comes so his Debtors flee unhit, and drinks past 2 in 48% of boss fights for the burst.
6. It never Rests (0 a run): it is never hurt (every off-duty day at HP 70). Rest has no job in this act for the expert.
7. Drinking past 2 is rare where nothing is at stake (3% of ordinary turns) and common at the boss (21% of turns), never
   on a turn it lost.
