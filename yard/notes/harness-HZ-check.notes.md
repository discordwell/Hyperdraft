# Harness unit HZ, the check: progress log

- 2026-12-14 21:47 UTC: merged origin/yard-hz-b (22dd21f8d) into yard-hz-a (7f96eb61d) at bf9fa14a6, no conflict;
  origin/yard-trunk (5be829035) already held by hz-b; yard-hy-a/b/c hold nothing the trunk does not.
- 21:55 UTC: merge lines applied (7893ec282, 8535031a2, 53ef0b808): screen.harder-way binds B5.21 and LN379, and a
  map's one stop ahead is no longer read as a page with one choice (red before: 5 screen.one-way faults on the planted
  map page; green after); cause and ends chunks asked --full; T4, A3.revise, DESIGN words.
- 22:00 UTC: box suites started at 53ef0b808 (check/box-suites-1.txt).
- 22:05 UTC: my dry-run plants (harness/test/lanes-run/hzck-rounds.test.ts) 2 of 2 on the Mac (65 s, one worker):
  the probes fail a band and a gate check beside the slice; r1 full, r2 and r3 changed only, made/stood read from the
  stand-in's making; band carried to A6; slice and first stop end while the probes measure; A1 waits on T5; no slice
  round from the probes' rounds. A gate check failing every round ends in the probes' step back to T3 and the slice's
  round 2, with no second full measure. First draft's "beside" probe was mine and wrong (it looked for T7 busy at a
  step where T5 measured; the slice ended within the steps before), mended to the statuses.
