# T3 r3 p0 critic-buildable: notes

Lane: `yard-trunk-lanes/gameplay`, head bd59cf722 at start. The revision is uncommitted there (synthesis.md, synthesis/r3/).
Late notes read at start: LN1 to LN61.

## Log

- Read worker.md, the brief, late notes, the revise report and the reviser's notes, the last verdict.
- Late notes re-read before this append: LN1 to LN61, none new.
- Read the revised document (sections 1 to 12, 13.12, 16 to 19), the probe patch, work.ts, value.ts, tuning.ts, the
  contract's HJ part, discover's routes.ts and scalers.ts, the HJ note's reading of delve as built.
- Seen so far (to check before they are findings):
  - The probe's rule counts a Lampstone on its block in the Work it is laid (patch: `x.at >= 0`); the document's list in
    section 3 leaves it out and promise 25's example does not say. Round 3's other rule frees that block after the Work,
    so this count keeps no block.
  - The harness's routes measure (HJ, on the trunk before this round; LN44 says use it) was not run on the decided rule.
    Its `alone` deck is the starter, which holds the Cairn and the wall. Running it in a scratch copy.
  - 16.3's break for `value` states "never falls when one hit is added"; the measured mend is a cap, which does not give
    that at a kill. To check on states.
  - probe.patch's types do not match its code (driveBase, driveLeaf, firstWallFrom, "raisers", "tiers" not in the type):
    a probe, not the module; note only.
- Late notes re-read before this append: LN1 to LN61, none new.
- Scratch copies (session scratchpad, `crit/` and `crit2/`): the lane's yard/ with r3/probe.patch. Nothing in the lane is touched.
- CHECKED, a finding: the probe's decided rule counts a Lampstone on its block in the Work it is laid. `row.ts 1000290
  "cairn@1,wall@2,drive@3" "lamp@3,drive@4"`: Drive Home on block 4 hits 56 = 8 + 16 x 3 (Cairn, wall, the Lampstone just
  laid); the Lampstone's block is free next turn. Section 3's list and promise 25 do not say it.
- CHECKED, the worst finding: `pnpm discover:routes` on the decided rule (scratch, `--game ./probe/r3game.ts#r3 --scales
  probe/r3scales.ts#scales --runs 0`, 48 fights an arm, the mended leaf): Drive Home is still self-starting: alone 2.60
  [2.38, 2.80] with one copy added, among filler 2.61 [2.50, 2.72], filler's share of its lift 4%, partners Temper x2
  (46.95; 11.29 without it). Routes: Drive Home + Temper, self-starting; arranged routes 0. As built (HJ-a, 96 fights):
  one added 2.34, two added 2.77. Result: scratch `crit/out/r3-routes.md`.
- CHECKED, a finding: the lane's fast test `first-minute.test.ts` "on Hard ... the first fight with the bare starter ...
  holds the same two lines" reads 0.3366 under the rule with the leaf as built and fails (line `FIRST_MINUTE.order`);
  with `standCap` 0.5 it passes. All of delve's fast tests under rule + mend: 3 fail of 341, each a test of the old rule
  (promise 25's, lampFree on the Fell, one forecast).
- CHECKED, a finding: 2.11 says the lamp-eater is the pack's one foe that picks at random; content/foes.ts gives six
  with `weights` (wolf, stone, thaw, eel, crawler, hungry). Core already has `enemyPattern` (plan.ts) and the client's
  session reads it.
- Running: the same measure for one M a thing (`per1`) and as built with the mended leaf (`built`).
- Late notes re-read before this append: LN1 to LN61, none new.
- The routes measure, three rules, same pilot and leaf (48 fights an arm, `--runs 0`; scratch `crit/out/*-routes.md`):
  as built: Drive Home alone 2.94 [2.73, 3.16] at two copies added, filler 2.34, partners Temper x3; self-starting.
  round 3 (2M a thing): alone 2.60 [2.38, 2.80] at one copy added, early 58.2 a turn against the base's 24.0, filler
  2.61 [2.50, 2.72], partners Temper x2 (46.95 / 11.29); self-starting; Temper's partners are now Drive Home x3.
  one M a thing: alone 2.16 [2.02, 2.30] at three copies, filler 1.86, partners Cairn x3 (6.81 / 1.00); ARRANGED, a
  route of its own; "separate arranged routes: 1" (0 under the other two).
- One M a thing with the mended leaf, the first minute (fm.ts, 700 fights): Hard order 44.0%, budget 3.6%, won 88.9%,
  the Tor with the starter 25%, the first fight 56.8%; Regular 47.3%, 3.8%, 93.7%, the Tor 80%, 67.1%.
- The value's break (16.3), probed on leaf states the reference player reaches (6 Hard runs, hits of 1, 3, 8, 15 that
  fell nothing): as built the course's value falls by more than the hit's price (FOE_HP a point) in 66 of 537, worst
  1.43 over, on fight 1 with only lamp, cairn, wall standing; with the cap 0 of 456. The break's wording ("the leaf's
  value of a row never falls when one hit is added") is false by rule: first fight, Hard, seed 1000290, nothing laid
  leaf 4.50, a Pick laid in the open 1.50 (the wolf snaps for 6).
- The King (`stowe`) has an opener, a move made once: "a foe that repeats its moves opens on the first of them" is not
  true of him as worded.
- 13.1 to 13.11 against HEAD: every number the same (two added digits are a section reference); words changed are names.
- Report written next.
- 2M and M a thing (`driveBase` 2, `drivePer` 1) by the measure: self-starting at two copies added, 2.75 [2.56, 2.94],
  filler 2.28, partners Temper x3. Its first minute, mended leaf: Hard 46.0% / 4.5%, the Tor 75%; Regular 47.8% / 4.1%.
- Late notes re-read before this append and before finishing: LN1 to LN61, none new.
- Report written: run/results/T3/r3/p0/critic-buildable.md. Seven findings, worst first: the scaler is still
  self-starting by the routes measure (8); the rule alone fails the lane's first-fight test and the line is held by the
  leaf's mend (6); a Lampstone laid in the same Work is counted and the document does not say (5); `light.order`
  misreads the pack (4); the value's break cannot be proved as worded (4); the patch's types (2); two base items (1).

## State at the end

- Lane untouched. Run folder: this file and the report. No ask filed. No process left.
- Scratch copies `crit/` and `crit2/` in the session's scratchpad hold the measure's results (`crit/out/*-routes.md`);
  they can be thrown away, and the report says how to run each again.
