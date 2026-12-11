# T5 r10 p0 fixer: notes

## Start (2026-12-11)

- Read worker.md, the brief, late-notes LN1 to LN111 (LN111 is this round's one defect: second Fold drops mason).
- Lane: `yard-trunk-lanes/gameplay` at `82671b52a`, clean.
- Scratch: `yard-trunk-lanes/delve/scratch/T5/r10/p0/fixer`.
- Lookers: rules R1 to R5, first-timer F1 to F6, screen S1, S2.
- Plan: LN111 first (probe per theory, change the one thing the probe names), then R3, R4, R5, F2 to F5, S2; S1 ask
  to graphics; F6 ask to harness; R2 a decision.

## LN111 probes, batch 1 (100 dev seeds 0-99, Hard, strong player, paired; scratch b1/)

- base reproduces looker-rules: mason 90, m2f 50, mpick 82, m2f-forge(one) 44.
- R3 rule (first hand deals larger Fold): m2f 49, +forge-one 77, +lay 71.
- uncounted Fold silent (rule probe): mason 90 (control), m2f 72 (+22), m2f-forge 66, m2f-lay 65.
- So far: the uncounted Fold's ring is the largest single cause (+22); R3+forge-one +27 (player plan + rule).

## Done so far (lane, uncommitted)

- R3 fix in init (tie by tier) + course.test R3 test (fails without fix: checked).
- Words: Temper "one laid that Work", "and more with each one after" (R4, F4); Fold "not counting this one", past four
  (R3, F3); Drive Home "You find Cairns among the rewards." (F5); S2 refusal one sentence with "so".
- F2: noise `coming` member. probes-r10.test.ts holds F2, R4, F3, F4, F5, S2.

## LN111 probes, batch 1 complete

- larger+silent (both rules): m2f 78 (vs Pick 82: -4 [-12, +5]); +forge-one 85; +lay 84. Lay switch adds nothing once
  silent; forge-one residual +7 [-1, +14] (14 gained, 7 lost).
- Named cause: the uncounted Fold's ring (rule working against itself; a second Temper is already silent), with R3's
  first hand. Not the search. Changed: work.ts ring rule (+ R3 already). Forge plan residual -> ask T5-forge-fold (A2).

## Changes after batch 1

- work.ts: Fold type carries uid; foldNow(firing?); a Fold rings only while it is the one foldNow names.
- Rules course.fold-strike, noise.heard, course.first-hand; plan promises 20 and 28 words; Fold card words.
- work.test promise 28: only the larger rings; flat Fold rings as it stands again; two planted breaks.
- forks.json light-room direction (R5). synthesis 2.4, 2.10.
- Asks filed: T5-fold-chip (graphics), T5-hidden-incoming (harness), T5-p34-kind (A3), T5-forge-fold (A2).
- Delve tests 627 pass; tsc clean. Running: batch 2 (fixed lane dev + confirm), full game vitest.

## Batch 2 and the end

- Fixed lane, dev 0-99: mason 90, m2f 78, mpick 82, m2f-forge 85 (matches lsil probe). Confirm 0-99: base mason 91,
  m2f 51, mpick 79; fixed mason 91, m2f 75, mpick 79. m2f vs Pick: -4 on both sets.
- Game vitest: 288 files, 4786 passed, 4 expected fail. tsc clean. Gate pass 1.2, examined 22; lab output moved to
  scratch gate-lab/, lane copy written back from HEAD.
- synthesis T5 r10 entry written. Report written: results/T5/r10/p0/fixer.md.
