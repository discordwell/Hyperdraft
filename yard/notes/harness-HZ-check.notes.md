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
- 22:50 UTC theory, before the census run (check/census.sh, box, probe pack, strongest player, 20 runs an arm in
  blocks of 5, 2 workers, no chunk cache): full0 makes every arm (16 first-wave arms: base, dead, 14 cards, plus any
  grown arms). Three cards retuned (k04, k07, k12, none of B's): those three arms made again with any grown arm (they
  draft the whole pool), two kept arms replayed on one block and the same; every other arm kept and marked with
  full0's content; time about a quarter of full0's. The same content asked --full with no earlier result: every arm,
  about full0's time. Rats +10 health (the first fight of every run): shared, the paired sample runs; I expect it to
  move (every run meets the rats early), so every shared arm is made again, and the log says which reading moved.
  The earlier result's engine stamp changed: every arm made, "the engine changed".
- 23:40 UTC (the session came back; the box's census rounds had finished, the copy of their output here was cut after
  the foe round; read from the box's files, then removed). Census rounds, probe pack, strongest player, 20 runs an arm,
  2 workers, no chunk cache:
  - full0: 19 arms (16 first wave, 3 grown), 76 chunks, 110 s.
  - three cards (k04, k07, k12): 6 of 19 made (the three cards and the three grown arms), 13 kept exactly and marked
    with full0's content, replay of base and dead the same; 26 chunks, 43 s (39% of the time; my theory said about a
    quarter: wrong by the grown arms and the replay). The 13 kept arms' runs equal a fresh --full census of the same
    content (three-full, 110 s); its verdict the same (k13 a dud in both).
  - rats +10 health (first fight of every run): 0 of 19 made; the sample (4 readings, 15 runs) moved none, the most
    0.495 against 0.812; 15 chunks, 28 s. My theory said moved: wrong on the sample's verdict.
  - the earlier result's engine stamp changed: all 19 made, "the engine changed (0000000000000000 to ...)", 111 s.
  - Refuted: a fresh --full census of the rats round (154 s) reads the same verdicts, but runs won differ far past
    their intervals on kept arms (Probe 11 +50 [26, 74] kept, +5 fresh; Probe 08 +45 to +10; Probe 04 +40 to +10;
    Probe 07 +95 to +70). The sample weighed pay alone; no-cruise and the dud census read runs won. Fixed: the sample
    weighs runs won too (hzck-sample.test.ts, red before on the Mac at 34 s, green after).
- 00:05 UTC: the rats round again at d64b0398b (the fix): the sample (8 readings, 15 runs) moved k07 (runs won) by -20
  against 10.45 and k11 (runs won) by -53.3 against 23.97, so all 19 arms made again, 91 chunks (76 and the sample's
  15), 178 s; the page's runs won are now the fresh census's (Probe 11 +5, Probe 08 +10, Probe 07 +70). The box's
  scratch folder removed.
- No way on at all: a map's dead end is content.map-made's (gate, T4 on); a lead board with no legal action is the
  engine's invariant in tier 0 (sim bot.ts, inside pnpm game at T4's gate) and content.fire-census (A3); board-ways'
  own walk stops there silently (board-walk.ts `if (legal.length === 0) break`). Named, not mended: no plant of a lead
  board with no way could be made in the time (an act with no pool threw in the reward step first).
- 00:10 UTC: final suites on the box at the final head (check/box-suites-2.txt).
- 01:25 UTC: final suites on the box (8fcfcc771, then harness/test at 6b5d97900): all green but the box's research
  Python (7) and the story test's pictures (1); live-games caught my first contract plant naming the third game
  (moved to the fixture). Trunk fetched again: 5be829035, nothing new. Reports finished.
