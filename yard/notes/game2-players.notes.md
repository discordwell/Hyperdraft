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
