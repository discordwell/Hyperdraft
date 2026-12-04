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
