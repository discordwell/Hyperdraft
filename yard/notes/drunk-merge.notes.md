# Drunk merge: the bill meets main (2026-12-03)

Merge `hyperdraft-yard-design-64a80661` (b6b46e3a) into `yard-drunk` (eb487934).
Ruling: the branch's drinking rule is the game's rule. `drunkPenalty` (Sloshed,
leftmost-only) goes with its code, tests, rng key and DESIGN text; `margin`,
`substitution`, `floor.energy`, `pairs` stay as main has them. Fork 3 is
remeasured on the bill; Fork 1's default arm is rerun to see how far the old
rule's readings moved.

## Checklist

- [x] 1 merge, conflicts listed
- [x] 2 resolve (code, docs), regenerate rules.json and coverage baseline
- [x] 3 Fork 3 arms + meter counters + test; run; forks.md, bible measured list; Fork 1 default rerun
- [x] 4 typecheck, test, lint, wiki:check, sim:coverage, client:build
- [x] 5 commit

## Progress

- 2026-12-03: start. Merge base ac9b608a; main has 24 commits, branch 18.
- Merge (--no-commit): 9 code files conflicted (drunk.ts, spend.ts, core content/encounter/turn/zones/index/state,
  noir tuning test). Docs, BRIEF, rules.json auto-merged; coverage baseline untouched by main.
  - drunk.ts: branch's (main only touched the retired spendPenalty). spend.ts: branch's imports and SpentCard.blurred,
    main's payFloorEnergy and substitution, Sloshed's Hunch-off line dropped.
  - core: Tuning keeps floor.energy, margin, substitution, pairs and the bill's knobs; drunkPenalty gone. encounter.ts:
    branch's drink count and miss/drink hooks, then markMargin. turn.ts/zones.ts/scry.ts/rng-keys.ts: branch's (their
    only main change was Sloshed or leftmost-only; rollIndex import and sloshedDraw key gone). index/state: both.
    forks.ts keeps markMargin only. noir tuning: drunkPenalty dropped; test: branch's list + margin/substitution/pairs,
    the two drunkPenalty tests and their helpers deleted.
  - DESIGN: 5.6 (fork matrix) drops drunkPenalty and says Fork 3's arms are the bill's tuning; the branch's bill
    section renumbered 5.8 (it collided with main's 5.6), V34c/V34d's pointer follows.
  - rules.json regenerated (rule 155 from main). fork-matrix Fork 3 arms: default, blurSpendable, 1000/5000, each
    with Bourbon prefer/omit; title "Drunk's bill".
- typecheck clean after resolution.
- First test run: 3 failures, all the manual at 12,075 words (main's longer rule 155 on top of the branch's 11,998).
  Cut: a glossary term that names a manual section (Hunch, Floor, Scry, Window, Stalling) points to it instead of
  quoting its rule again; 11,925 words; dated comment in wiki/src/manual.ts says so. wiki:check --raise-baseline: 160
  of 174, baseline unchanged.
- Merge committed d7adb074 (typecheck clean, test 130 files / 2616 passed, lint 20).
- Fork 3 meter: bill read from `drunk` events at turnStarted (first turn from the encounter-start step, for Gin
  Mill); Blurred and Reeling at the turn's first decision; misses = Attack plays while Reeling, cost = enemy HP of the
  same play on a non-Reeling copy minus actual; drankPast = Drunk rose past the free line in a non-endTurn step;
  drinkInHand; wonDrankPast. Old drunk3 (max Drunk seen) removed. Test: free 0, reel 100%, Blur 30%, T2 with
  drunkOver 0: meter equals the screen (observe) on turns with a bill (= Reeling), Blurred, misses ("Miss." text);
  free 4: all zero. Mutations caught: bill read off by one (2 vs 20), misses without the Attack check (24 vs 13).
- 11:26 launched `pnpm sim:forks --forks 3 --workers 6` at load 180; log in scratchpad forks3.out/.err.
- Test run during the forks run at load 287: 8 failures, all TestTimeoutError (7 at 5 s, 1 at 120 s); rerun after.
- `pnpm client:build`: exit 0 (music.ts --ensure downloaded the beds from opengameart for this worktree, ~20 min);
  no tracked file changed.
- 12:24 forks run done: 48 configurations, 58.2 min, stamp 294c1844fd75; no arm looked better, no confirm phase.
  Default T2 natural: bill 2.9% of turns, Reeling 0.8%, Blurred 0.032/turn, 0.44 misses a Reeling turn, 5.5 HP a
  miss; boot deck 3.4 HP a Reeling turn. Sanity: Reeling/bill 48/175 = 27% (25% at bill 1); Blurred per billed turn
  1.1 (5 x 20%); 1000/5000 Reeling/bill 95/165 = 58%, Blurred 0.48 a billed turn (5 x 10%). The verifier's 2.5 HP
  a Reeling turn (drunk-verify item 17) matches T2 natural's 2.4.
- Fork 1 default from the same rows (`--forks 1 --cached`): T2 close 40.5 -> 39.6, one-card 24.7 -> 24.4, open
  6.7 -> 6.0, agreement 10.0/6.1 -> 10.6/6.3, wins 95.5 -> 98.0; eps10 close 42.5 -> 42.5, one-card 11.1 -> 11.4,
  wins 89.0 -> 91.0. Unpaired (the first run's raw rows are not in git). Verdicts unchanged.
- forks.md: top note, answer row, Fork 3 reading rewritten, dev tables spliced (scratchpad splice.py), confirm:3
  block dropped. Bible part 1 measured Fork 3 line; part 4 Bourbon line.
- 12:27 sim:coverage --workers 6 launched.
- sim:coverage: problems 0, 493 of 500 T2 runs won, 206 s; relicsNeverFired hair_of_the_dog and the Chorister's two
  actions never shown, as on the branch before the merge.
- Final gates at load 27: typecheck 0; test 130 files / 2618 passed (53.8 s); lint 20; wiki:check all ok (manual
  11,925 words, 160 of 174 rules covered); client:build exit 0.
- [x] all checklist items; follow-up commit next.
