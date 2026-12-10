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
- [x] 2. cold subject: gloomwing (cave bat-thing) written from the format heads; three tries (first spread went edge-on, a stick: a wing spread sideways is seen edge-on from this camera; second rabbit-like ears; third reads). Art check on it: built pass, busyness reads nothing (no plate) as for any batch without one; with the example's plate: PASS.
  - my own three plants on the bat: loose tail below feet (3 poses faulted 30-90 px), hit = idle (0.1%), mothling recolour (100%, 0.74): each caught
  - probe p4: a wing NOT marked loose dropped below the feet: the footing stands the figure on its wings, feet float, check passes. Gap, not fixed (needs rest-vs-pose footing); reported.
  - 96 px sheets in hkc/all: miner reads in every pose (walks only by legs); prowler reads; boss reads by arms; gloomwing reads by eyes and wing panel, dark on dark.
  - BRIEF 5.25 read: miner = cube head + pick + teal top over blue: near Steve's colours; boss = grey stone + green moss + glowing seams: near the iron golem / warden; gloomwing (mine) = blue-violet + green glowing eyes + membranes: near the phantom's colours. Prowler: its own. No textures, no interface taken.
  - same bytes twice (bat: raw png and final webp identical)
  - built against delve's own catalog and finals table (scratch dirs): 10 rendered, 94 listed not modelled, no error
- [x] 3. cast of 30 x 4 = 120 pictures from nothing, M4 Max 16 cores, load 10-15: 192 s total; render 62 s (one Node thread, ~0.5 s a picture); finals ~130 s (2 jobs); peak RSS 1.3 GB; a rebuild with nothing changed still 140 s (finals laid out again whole; load 28)
- [x] 4. first game: art check same 36 lines at trunk (sparse worktree of 9bd537b63 in scratch, removed) and head; art.built passes, 0 examined (it wrote runs/four-dollars/verdicts, untracked, deleted); pnpm game --workers 2: ok 38/38, 246 s, fast 4071
- [x] Blender: scratch clone without quarantine: --version exit 0 in 3.4 s under alarm 60; /Applications app: no output until alarm 25
- [x] the report's exact commands run on a fresh copy (hkc/r-final): note, dry, apply; Sent back sections hold no number; decision line clean
- [x] reports: harness-HK-check.md, harness-HK.md; kept files in hk-check/ (pictures by LFS)
