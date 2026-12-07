# Q5, human runs: working notes

Unit Q5 of `docs/yard/harness/BUILD.md` (wave 2). Paths: `harness/cmd/owner-runs.ts`,
`harness/checks/players/c0.check.ts`, its plant under `harness/plants/players/`,
`packages/sim/src/runlog-{read,compare,report}.ts` and their tests.

## Found at the start (2026-12-07)

- No `notes/owner-late-notes.md`.
- `runlog-{read,compare,report}.ts` exist from the first game (BRIEF 5.13 work): loadLogs, readRun, decisionRows,
  runAccount, compareRun, runReport, turnsReport, corpus. Q5 extends them.
- No human run on disk: `playtests/owner-runs` does not exist; `packages/client/.runlog` does not exist.
- No `strategy.json` anywhere and no `games/` folder (X1 makes it). No Four Dollars lab report on disk
  (`packages/discover/out/noir-act1-hard-pass` holds caches only). Probe reports exist (gitignored).
- `pnpm play:session turns` is on yard-core2 only (`packages/players/src/turns.ts`). The trunk's turn-by-turn
  account is `turnsReport` in runlog-report.ts; Q5 reuses that.
- yard-core2 (read through git only) has `RunState.tuning` and `RunSetup.tuning`, SCHEMA 11, and no run log in
  protocol at all. So `RunLogSetup.tuning` arrives with the merge; the reader reads it structurally.
- V1 (variants, logs outside git) has not landed.
- C0 is advisory ("C0 as a gate" is among the cuts taken, DESIGN 12, BC 6).

## Decisions

- The lab reading lives in the harness command: `@yard/sim` cannot import `@yard/discover` (discover imports sim).
- C0's plant is DESIGN 10 row 1, "the reference player is weak": a weak rung beside a scripted human run. That is
  robust to any retune, where "a scripted human that beats the expert" would not be.
- "Reached further" is read by progress (won, then act, then day), and the boss table is printed beside it.

## Log
- Built: runlog-read (isHuman, tuningOfLog, Shape of a log or save, deckWork, cardUses, reachOf, further; readRun
  applies the retune's withNamedTuning when core has it), runlog-compare (botLineOn, deckAgainst, daysOffOf,
  LabReading, StrategyHeld/parseStrategy, claimsOf, c0Reading), runlog-report (humanRunsReport, c0Report,
  noHumanRunsLine). Scripted player: packages/sim/test/scripted-human.ts.
- `harness/cmd/owner-runs.ts`; `players.c0` (advisory) and its plant `players.weak-reference` (DESIGN 10 row 1).
- Empty case on the trunk: "Human runs: 0 (n = 0, not a measurement). None on disk in playtests/owner-runs/logs,
  playtests/owner-runs, packages/client/.runlog." Writes nothing.
- Fixture lab report first had the run's deck with no relics as "the best": the run's deck with its relics beat it.
  Fixture fixed (each deck carries its relics); the report now says "each deck with its relics".
- Real reading, noir, 2 scripted people (regular seeds 11 and 12), expert as reference, t2 pilot, a fixture best (the
  starter deck), 2 workers: 41.5 s at load 13-18. Both beat the starter (+30.9 and +36.5 HP over 48 held-out
  fights); "Spit on Your Hands, spent text" is a claim (played 3, spent 14 of 19 draws).
- Real reading, probe1, 3 scripted people who draft the trio card (k10) the Q1 search's best lacks, against that real
  best (packages/discover/out/q1-probe/probe1-lab/report.json), expert, t2, 2 workers: 9.8 s. Seed 21's deck (5 k10,
  4 upgraded) beats it, +1.8 HP (0.4 to 3.1) over 48 held-out fights: discovery reopens, case saved. Seeds 22, 23 do
  not (-18.5, -31.3).
- My plants on my tests: flags moved under ten (caught by 1 sim test, 1 harness test); bot runs counted as people's
  (caught by 3 harness tests). Restored byte for byte.
- Added: a run on disk twice (a log and a sent copy, or an earlier part of it) counts once, as its longest record.
