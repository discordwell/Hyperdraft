# Fixes: the simulator's bookkeeping (2026-12-03)

Task: fix R23/R39 (a boss fight booked under its own name whatever step
started it), R26/R40 (HP when the last fight ended, before any heal, beside
final HP; the A/B headline reads it), R24 (SPRT two-sided alpha), R27 (the
relic table says what it can know), R17 (the census counts only what a run
reaches). Turn the triage tests into passing tests. Rerun `pnpm sim 2000 200`,
`pnpm sim:coverage` and the forks' default arms for Forks 1 and 7 on the same
dev seeds, before and after; report every headline number that moved.

Paths: yard/packages/sim (harness, metrics, tables, census, A/B statistics).
Labels: measured, inferred, guess.

## Progress log

### start (base 073b1d2a)
- Base snapshot for the before-numbers: `git archive 073b1d2a` into the
  session scratchpad (base/), node_modules linked, so other runs' edits in
  this worktree cannot leak into the baseline. The after-numbers run on a
  second snapshot: base plus only this task's diff.
- Baseline chain started on base/ (4 workers): forks default arms of 1 and 7
  on dev[0..200) (scratch forks-default.ts: configsOf(forks 1,7, only
  default), the fork tables built from those rows), then `sim 2000 200`, then
  `sim:coverage --workers 4` (defaults 3000/300/500), then `sim:runs --bot t2
  --runs 200 --workers 4` for the relic, encounter and HP tables.

### 13:20 triage tests flipped to `it` at head (measured, tests-before.txt)
- R23/R39 expected 11 to be 12; R26/R40 expected 65 to be 48; R27 held
  late_hours: expected 1 to be 0; R27 order: 'blank_check' vs 'late_hours';
  R24 0.0907 > 0.05; R17 10 boss relics not in relicsNeverFired. R10 left
  `it.fails` (not in this task's fix list).

### 13:40 fixes written
- R23/R39 (harness.ts): encounters are booked by encounterStarted and
  encounterEnded, read in order through the step's events, never by the
  screen. A track opens at encounterStarted with the HP and relics as they
  stand at that event; it closes at encounterEnded. closingWay reads the
  closing encounter's own events. hpCurve's point waits for the case's close
  (the next encounterStarted or the step's end). bot.ts playRun counts
  encounterStarted events (it missed the chained boss too).
  Check (measured, 300 greedy runs Regular+Hard, dev[2000..2150)): the HP at
  encounterStarted equals the HP after the starting step at all 2,027 starts,
  so bossHp and hpStart keep their meaning; 6 chained steps.
- R26/R40: RunRow.fightHp (HP as each encounter ended, before any heal; 0 for
  a loss). sim:ab's headline HP line is the last fight's HP (0 if not won);
  final HP (after the heals) is the line below it. formatStats prints a second
  HP curve, as each encounter ended.
- R24 (ab.ts): each one-sided test at alpha/2 (accept and reject bounds).
  Exact under H0 (sprt-exact.ts, every pair, up to 400 and 2000 discordant
  pairs): winner 9.07% -> 4.54% (each side 4.54% -> 2.27%) (measured).
  Simulated, 3000 runs, 25% discordant, cap 2000 pairs (sprt-sim.ts, the new
  test's procedure): checked every 1 / 10 / 100 pairs, 9.6% / 8.3% / 4.7% ->
  4.8% / 4.6% / 2.4%; 20,000 runs: 9.2% -> 4.6% (every pair), 4.2% -> 2.2%
  (every 100) (measured).
- R27: RelicStat is offered/taken (relic choices), stocked/bought (the Fence's
  shelf), held/wonHeld (runs holding it as an encounter started),
  passed/wonPassed (offered with an encounter still to come, never held). A
  relic got after the last fight is in neither. run-policy.ts runChoice breaks
  a tie between two relics by a hash of each among the relics on offer, so the
  pick follows the offer's set, not its rolled order, and no relic wins by its
  name (a key-order tie-break would make blank_check 'taken' 100%).
  Tie-break scope kept to relics: greedy 60 dev runs (ties.ts, measured): ties
  at the top on 80/582 board, 255/450 study, 4/464 card decisions and 58/58
  boss relic choices; a global tie-break would move every run.
- R17 (bin/coverage.ts): runs (random, greedy, T2) and sampled encounters keep
  separate Coverage and Counters; the never-fired lists and countersAtZero read
  the runs; a section after lists what only sampled encounters fired. JSON:
  coverage/counters/report are the runs', `sampled` holds the rest.
- New tests: sprt.test.ts simulation test; harness-books R23 playRun count,
  R23 day-11 turns and curve lengths, R27 non-boss relics held once. All new
  and flipped tests fail on base (copied into base/ and run) and pass here.
- Committed 7e4793de (code and tests). Its runChoice also makes the tie
  order total (relics before other actions on an exact tie, relics by the
  hash); the after/ snapshot below was built just before that line (it only
  acts on an exact relic/non-relic score tie; checked inert below).

### 13:30 Forks 1 and 7, default arms, dev[0..200), before -> after (measured)
- Every Fork 1 and Fork 7 table cell and threshold is unchanged (close turns
  39.6% / 42.5%, one-card turns 24.4% / 11.4%, won 98.0% / 91.0%, medians
  2/6/8 and 3/8/10, deaths 1/336, 3/199 and 16/298, 2/184).
- Every ForkRow identical apart from bossHp: T2 fallible 10 seed 1001186
  (chained day-11 case into the boss) bossHp null -> 51, so runs with a boss
  HP go 183 -> 184 of 184 boss encounters, mean 57.80 -> 57.76. T2: 199 of
  199 both times. The relic tie-break changed no T2 run (rows identical).

### 13:45 the rest of the reruns, base -> after (measured)
- `pnpm sim 2000 200`: output identical, every number (random runs 0/200
  won, 518 encounters; greedy-policy 13/200 won, 1174 encounters; counters).
  No run there reaches a day-11 soured close.
- `pnpm sim:coverage --workers 4` (3000/300 per policy, 500 T2, 493 won both):
  the lists now read whole runs. cardsNeverPlayed 0 -> 3 (ahead_of_the_story,
  double_dealing, the_fix_is_in); relicsNeverFired 1 -> 16 (hair_of_the_dog as
  before, plus the 10 boss relics, loaded_dice, pawnbrokers_loupe,
  forged_library_card, wanted_poster, shoeshine_kit); habitsNeverFired 0 -> 1
  (double_dealing); enemy actions (chorister x2), scenes, leads, cases, flags
  unchanged; countersAtZero 0 -> 0. Printed counters are now runs only
  (actions 265,734 -> 142,478; turns 54,864 -> 28,970; pocketKept 5,621 ->
  364; rewrite 374 -> 47; meterFull 452 -> 170; bothSpent 1,414 -> 126 ...).
  Check: after's run coverage + sampled coverage equals before's merged
  coverage and counters exactly (0 mismatches), so the play is the same.
- `sim:runs --bot t2 --runs 200` dev[0..200): all 200 rows identical (result,
  hpCurve, bossHp, encounters); won 196, boss reached 199 at 68.8 unchanged;
  no chained step in these. New line: mean HP as each encounter ended 69 64 65
  63 62 65 67 62 (vs 70 70 66 67 66 66 68 69 68 after heals). Won runs: final
  HP 69.0 (sd 1.8) vs last fight's HP 63.1 (sd 7.5), slope 0.232. Relic table:
  the 10 boss relics held 13-24 runs at 100% won -> held 0, passed 0;
  'taken' moves to the hash tie-break (lamp_pin 37% -> 15%, retainer 42% ->
  21%, late_hours 35% -> 43%, smoked_glasses 38% -> 48%, violin_case 31% ->
  47% ...). Non-boss relics: held counts and won% unchanged; stocked 0 and
  passed 0 everywhere (T2 never visits the Fence here). Card table: offered
  and picked move by 1-2 on 14 cards (the boss card reward after a different
  boss relic; after the last fight).
- `sim:runs --bot greedy --runs 200` dev[0..200) (extra, to see R23 bite): all
  200 results identical; 2 chained runs (1000017, 1001011): encounters 7 -> 8,
  bossHp null -> 62 and 45; reached the boss 189 (95%) -> 191 (96%), mean HP as
  it started 59.3 -> 59.2; the_ledger_cage played 144 -> 146 (HP lost 9.3 ->
  9.2); twelve_dollars_and_a_watch turns 7.7 -> 7.6; encounters with a Heat
  count 1554 -> 1556.
- A/B headline on those rows, G1 (A) vs T2 (B), summarise after the fix: HP
  when the last fight ended +14.72 [12.55, 16.89]; final HP (the old headline)
  +5.66 [3.86, 7.45]; on the 188 seeds both won +13.31 vs +3.16. Boss start
  +9.60 [8.02, 11.17]. SPRT continue (LLR B 2.10; accept was 2.94, now 3.64).
- runChoice's total-order line rerun on greedy and T2 200: rows and every
  table identical to the after runs.

### 13:50 gates (measured)
- `pnpm typecheck` clean; `pnpm lint` 20 passed; `pnpm test -- --maxWorkers 4`
  139 files, 2638 passed, 10 expected fail (triage: 2630 + 16; 6 flipped to
  passing, 2 added). Hidden-state tests pass.

## Summary

| Finding | Fix | Test (fails on base, passes here) | What moved |
|---|---|---|---|
| R23/R39 | harness books encounters by encounterStarted/encounterEnded in event order; playRun counts encounterStarted | harness-books: R23/R39 row, boss turns, curve lengths; R23 playRun | Greedy dev 200: 2 runs regain the boss row and bossHp (reached the boss 189 -> 191); forks eps10: 1 run bossHp null -> 51 (183 -> 184 pairs eligible). T2 dev 200, sim 2000 200: none chained, nothing moved |
| R26/R40 | RunRow.fightHp; sim:ab headline = last fight's HP, final HP beside it; second HP curve in sim:runs | harness-books R26/R40 | G1 vs T2: headline +5.66 -> +14.72 HP (both-won pairs +3.16 vs +13.31) |
| R24 | alpha/2 a side | sprt: exact, and simulated (1/10/100-pair checks) | H0 winner rate 9.07% -> 4.54% exact; simulated 9.6/8.3/4.7% -> 4.8/4.6/2.4% |
| R27 | per-run held / passed-up with wins; offered/taken vs stocked/bought; relic ties by a hash over the offer set | harness-books R27 x2 | Boss relics held 13-24 runs at 100% -> 0; 'taken' shares re-spread by the hash; 14 cards' offered/picked move by 1-2 (post-boss reward) |
| R17 | census lists read runs only; sampled-only list apart | census-reach R17 | never fired: cards 0 -> 3, relics 1 -> 16, Habits 0 -> 1; counters printed are runs only |
| R10 | not in this task's list | still it.fails | - |
