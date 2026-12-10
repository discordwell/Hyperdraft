# HK check notes (the checker and merger)

Started 2026-12-09 (local). Branch yard-hk-a; base 43a6fca0a (holds trunk 9bd537b63).

## Progress
- [ ] merge origin/yard-hk-b (16 commits) by hand; trunk already in HEAD (HEAD..origin/yard-trunk = 0 at start)
- [ ] typecheck + harness suites at merged head
- [ ] 1. redirect on a scratch copy of the live delve run
- [ ] 2. the art route cold: sixth subject (bat), check, plants, 96 px, BRIEF 5.25 read
- [ ] 3. time and upkeep: thirty figures x four poses
- [ ] 4. first game unchanged: art check, pnpm game at 2 workers
- [ ] reports: harness-HK-check.md, harness-HK.md; push

- [x] merged origin/yard-hk-b at 0475b9200: clean; both sides touched cast.ts, roles.ts, DESIGN.md, apart
- [x] typecheck 31 projects clean; harness unit 29 files 275; briefs 74; intake 69; tools/art 69; tools/art/check 58 + 12 skipped
- scratch is shared with other agents: my folder is scratchpad/hkc/ (runs1/runs2 there are not mine)
- 1. real case copy hkc/r-real: `back --to T2,T6 --keep T3 --note LN48 --stands ...` applied; second run "Already"; briefs in hkc/briefs/
  - T2/T6 again briefs: words quoted, rule pointed to (it names a number), stands listed, T3 kept listed. T6 draft knows it may build.
  - FINDING a: T3 (kept) is told "change only what the change before it forces"; follow duty and critic duty same; LN48's rule asks the mechanic stages for names and the starter's scaler (LN44), which the change before it does not force. The critic would flag the LN44 change as a finding.
  - FINDING b: "What changed before it" prints T3 as "following", never "kept": T7 is not told the mechanic stands.
  - suspect c: two send-backs before the rounds run: a later round's brief finds only the latest back (backOfRound matches round exactly); the first back's words and stages vanish.
- [x] fixes a, b, c committed 823aba1c4 with two unit tests (fail without: 2 failed)
- [x] break: not-yet-run --to (A3), kept before redone (keep T2, to T6), kept only, maintainer's row, no such stage: each refused, nothing written
- [x] caught running in the same lane (T7 caught, back to T6): lanes-run test added; back now names a file outside the stage's paths (fails without). T6 waits on lane.dirty until the file goes, then takes the parked lane; trunk holds T7's caught work.
  - test artifact found: a held run's id reused across rounds is read by advance as a launch recorded twice; held ids now carry the round
- open (not fixed, too big for the checker): the runner's own step back (T4/T5/A1 to T3) reopens a following round not yet run as "rerun": it loses the Sent back section (HK-A listed the general case)
