# Balance run: forks 1, 2, 3, 4, 6, 7, 8 (2026-12-03)

Goal: measure bible part 1 section 9's forks 1, 2, 3, 4, 6, 7 and 8 on Act 1 as it stands, with one rerunnable script (`pnpm sim:forks`) that writes a table per fork, and a report (`yard/notes/forks.md`). No default changes.

## Plan

- Policies: T2 (epsilon 0) and T2 fallible epsilon 10 (the middle of the dial's 0, 1, 3, 10, 30; 89.6% Act 1 wins).
- Decks: natural, and the five archetype-forced decks where the measurement is per archetype (forks 2, 3, 4).
- Pairing: every arm on the same dev seeds; differences with 95% intervals (paired delta method on per-run ratios; paired bootstrap for medians).
- Arms as tuning or content overrides. New knobs, all optional in `Tuning`, explicit in noir's tuning, absent = the rule as written:
  - F1: draw=6; spendLimit=3; A's file-the-rest = spendLimit 10 (spending all is weakly dominant, Pocket stays).
  - F2: hunch.threshold=3; C's margin (new knob `margin`, Hunch off).
  - F3: C's leftmost-only and A's Sloshed (new knob `drunkPenalty`); Bourbon prefer/omit per arm and policy.
  - F4: Floor off; A's 3-for-1 (new knob `substitution`); C's pay 2 energy (floor.energy); printed wilds (content: Duck shows a wild, Floor off).
  - F6: extra spends one weaker (content walk: every positive spendLimit delta -1); Heat 1 later (heatTurnOffset=1).
  - F7: elite/boss HP -20% (content walk), elite/boss largest symbol step -1 (content walk).
  - F8: pairs off (new knob `pairs`).
- Instrument with a step observer in the harness (sim/harness.ts `onStep`), a `forkRuns` job kind, and per-run counter rows.

## Progress

- 07:15 Knobs built and tested (content-noir/test/verify/tuning.test.ts): drunkPenalty (sloshed, leftmost), margin, substitution, floor.energy, pairs. Core: engine/forks.ts (drunkPast, drunkPenaltyIs, markMargin), TurnState.margin (optional), rngKeys.sloshedDraw; mechanics spend.ts (Hunch off when Sloshed, Floor energy, substitution as a `floor` event), drunk.ts (no spend loss under the other penalties). Each alternative well under 60 lines.
- Harness `onStep` observer; src/fork-meter.ts (ForkMeter, per-run counter rows; test/fork-meter.test.ts checks it agrees with the harness's turns, zero-progress turns, Hunch and Floor counters); src/fork-matrix.ts (arms, configs, stats, tables); bin/forks.ts (pnpm sim:forks, cache keyed by source hash + overrides); old Fork 9/10 script moved to bin/forks-search.ts.
- Mid dial setting: epsilon 10 (middle of 0, 1, 3, 10, 30).
- Turn types for Fork 3: current step at turn start: defeat (kill/survive only), either (two-way), symbols. Act 1 has no pure fight case (cases are mixed or symbols-only), so case type would not split.
- 07:17 Launched the full matrix: 138 configurations x 200 dev runs (log in scratchpad forks-200.log/.err).
- (times above are approximate; the matrix launched 07:17.) 07:35 Fork 1 done on dev: default T2 close 40.5%, agreement 10%/6% (spend-first/play-first), one-card 24.7% (6.7% leaving out turns that end the encounter); eps10 one-card 11.1%. spend3 and fileRest win +4.0/+4.5 under T2 (easier) and cut close turns 7-8 points. Code committed 8846873e.
- 08:05 Fork 2 done on dev: default Hunch fires 6.3-9.6% of turns per deck under T2 (lens lowest), 4.2-6.9% under eps10 (lens deck 4.2% [3.4, 4.9] fails the 5% line); wilds 17.1% of progress overall (Hunch's own wilds 5.3%; the rest printed wilds, Floor, Fills). Hunch at 3: fires 37%, wilds 29% (over 25%). C's margin: fires 61-68% of turns, wilds 11.8%, passes all three; win and boss HP unchanged for both.
- 08:50 Fork 3 done on dev. T2 drinks 0.54-0.61 per Defeat turn against 0.34-0.36 per Symbols turn in every deck (+0.21 to +0.25), the same under Sloshed and leftmost-only, so the split comes from energy demand, not the penalty; eps10 nearly flat (+0.02 to +0.07). No archetype drinks most on Defeat turns (boot 0.57 vs key 0.59, lens 0.57). Drunk 3+ on 3-9% of turns. Sloshed wins +3.0 [0.6, 5.4] under both policies; leftmost +1.0 (ns). Bourbon prefer +0.0/+0.5, omit within 1 point: not an auto-pick. Owner's BRIEF 5.1 (2026-12-03) retires rule 84's spend loss for Blurred/Reeling (not built yet): flag in the report.
- Machine load 70-130 from other runs around 08:40; my 6 workers slowed to ~6 s per 20-run task.
- Archetype forcing check (T2, 12 dev runs each, sim:runs): cards taken per run ~5.7-8; boot-symbol share of taken cards 76% (boot deck) vs 38% (natural); book 63% (book deck) vs 19%. So the forced decks are about 6 archetype cards on the 10-card starter by the boss: splits by archetype are modest by construction.
- 09:30 Dev phase done (9,421 s). Better-looking arms sent to confirm: spend3, fileRest (F1, by win rate), margin (F2), sloshed (F3, by win rate), ebHp (F7). Confirm: 42 configurations.
- Fork 4 (dev): default T2 zero-progress 13.9-21.9% per deck (book highest), Floor 9.2% of spending turns; eps10 zero-progress up to 30.3% (book) fails. No Floor: +1.7 zero-progress and -2.4 boss HP under eps10. Printed wilds: eps10 -7.5 [-12.7, -2.3] wins.
- Fork 6 (dev): one-turn closes 8.9%/7.9%, two cases make 68% of them (Jungle 49/198, Water Tower 48/124). Every death is past Heat, none within the target length (earliest death: elite turn 10, boss 11 under eps10; 18 and 21 under T2): the stalled-fight deaths Heat is meant for. Table now reads the threshold as Heat deaths within the target length.
- Fork 7 (dev): T2 elite median 6, boss 8 (pass); eps10 elite 8 (fail), boss 10.
- Fork 8 (dev): per-turn play rate when Paired 43.8% (T2) / 56.6% (eps10); not Paired 21.9% / 48.6%. Per-turn counts a kept Pocket card again every turn, so I added per-instance tracking (pi.* counters, per card) to the meter; Fork 8 reruns after confirm with the new meter. Meter change is additive: play is unchanged, so the other forks' rows are unchanged (to verify by comparing the default rows).
- 10:54 Matrix done (218 min under machine loads of 20-210). Confirm held for spend3/fileRest (+2.5 wins T2, close -5.8/-7.6), margin (passes all, no win change), sloshed (+2.0/+2.5), ebHp (+5.5 eps10, T2 +0.0); confirm default T2 boot deck led Defeat-turn drinking by 0.01 (lips on dev): decks drink alike.
- 11:00 Fork 8 rerun with per-instance Paired counts (pi.*): T2 53.4% natural, 58.7% key deck; eps10 62.8/70.0. Per card: Sleeve Card spent 71-80% of Paired instances (the dead text); Pick the Lock 93-100% played. Rerun rows for default natural/key identical to the first run apart from pi.* (raw/before-f8 vs raw/dev-200), so the meter change did not touch play.
- Fork 6 read as Heat deaths within the target turns: 0 of 31 (earliest deaths elite t10, boss t11 under eps10). One-turn closes: Jungle 49/198 and Water Tower 48/124 make 68%; 3.6% without them.
- Tables regenerated with --cached --write (dev-200.md, confirm-200.md, summary-200.json); report spliced from them (out/scratch/splice.py, ignored). Bible part 1 section 9 and part 4 section 13 updated. Typecheck: every package but the client clean; the client fails in stage/actors.ts and test/assets/catalog.test.ts, the client run's in-progress files, not this change. Tests: core, mechanics, content-noir, sim 2,268 passed.
