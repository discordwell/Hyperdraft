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
- 22:40 UTC: harness/test/hzck-strength.test.ts 2 of 2 on the Mac: on stub-map a pool card that wins every Hard run
  with flat later costs fails balance.no-cruise, named; an as strong card whose costs climb passes; a starter card far
  stronger (the starter plant on the strength fixture) is listed for tuning and fails nothing; the check is advisory.
- 22:45 UTC: the four live runs' records copied (state, journal, job plans and specs; read only) to check/live; the
  merged runner reads them: delve A3 r1 asked full (flag false: its running job stands), beast T5 r9 changed, past
  its first reading (full at r6), T7 r10 launchable; last-train T5 r1 full (flag false: its finished job b35525f6450d
  stands), T7 r1 launchable; only-skating T5 r3 changed, past (full at r1), T7 r1 launchable. The commands file's
  beast and only-skating comments were from an older trunk (T5 r8 and r2 gating): mended. Step 0 on copies of the
  ledger and carry map: each bind "rebound", twice the same; ledger check ok, apply.test 14 of 14 with them; LN378
  added (default at packages/discover/src/standing.ts).
