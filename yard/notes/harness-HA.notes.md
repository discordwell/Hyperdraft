# HA notes (the second game's asks of the harness)

Running notes, appended as I go. Continue from here if this file exists.

## 2026-12-08 start

- Read worker.md, owner-late-notes (join run's; nothing for HA), BRIEF 5.16-5.17 (main worktree copy; yard-w5's BRIEF ends at 5.16).
- HA is not in BUILD.md yet: I add its row (wave 4 table area, beside L2) with its check.

## 1. T1-refs (done)

- References type (tools/art/check/rules.ts): named, picked, accepted nullable; covers.crop nullable; Source a union
  (Commons title, store {appid, id} + ss_ file, a page by the reference's name); summary.black optional.
- New ReadingState "undecided": vibrancy without picked (chroma outside still fails), busyness without accepted.
  batchVerdict pass|fail|undecided; runParts undecided on any undecided part; `yard art check` exits 1 on undecided.
- tools/art/check/references.ts: parseReferences (boundary), fromMeasured (research measures), mergeReferences.
- record.ts --game <id> --from <file> [--from <file>]; delve.json written (43 refs, 253 pictures, no address).
- referencesFor falls back to references/<id>.json when the manifest names no art (delve has none yet).
- Re-record command: cd yard && node tools/art/check/record.ts --game delve --from ../docs/yard/delve/research/references/references.json --from ../docs/yard/delve/style/references.json
- Test: tools/art/check/references.test.ts (10 tests), all art check tests 24 pass / 10 skipped (no art run on disk).
- Paths outside the listed ones: tools/art/check/{rules,check,record,references}.ts and references.test.ts
  (item 1 needs the type changed); harness/run/guard.ts header comment (stale address line).

## 2. T2-stop-page (done)

- harness/stop/story.ts: storyHeadOf(manifest, game, n, budget): title and hook (manifest), villain (bible's
  spine.villain in cast: name, want, voice[0]); at stop 1 the one page (`<docs>/story/synthesis.md`, section "On one
  page") and the composed screens (`<art.run>/style/<art.style>/screens/`). Missing parts are said in place.
- page.ts: h1 is the game's title; the grade is a line under it; sections story, [one-page, screens at the theme],
  then marks, tiles, play... The marks page now comes after the story head (owner 5.17 outranks N5's "marks first").
- Tests: harness/stop/test/story.test.ts (6, on the real delve and probe manifests and a temp root); page.test.ts
  updated (section lists start with "story"; grade line). intake+stop suite: 66 pass.

## 3. Regate (done)

- `yard advance --game <id> --regate <stage> --why "<what was fixed in the harness>"` (harness/cmd/advance.ts):
  the last `gate|<id>|r<n>` row must have failed, the stage must sit at round n+1 pending/ready and not launched,
  and the role must be the fix role that failure took (L.fix given back). Lane held; the lane's head at the round's
  checkpoint is recorded by gate() in results/<id>/r<n>/checkpoint.json; run/stage.ts changedSince() refuses dirty
  files and any commit after it other than stage end's trunk merges (trunkMergeSubject, now shared).
- The re-read gate journals under keys tagged |regate<k> (class Again extends Tx), so both readings are in the
  journal; first reading's gate.log/stage-end.log kept in results/<id>/r<n>/before-regate-<k>/. Record in
  runs/<id>/regated/<stage>.json; the same why again is a no-op.
- Test: harness/test/lanes-run/regate.test.ts (dry run, scratch repo + bare remote): T1's end refused by a red loop,
  loop fixed, stray file and a commit refuse the regate, then the regate merges T1 at round 1, L.fix 0, run carries on.
  lanes-run suite 7 pass (31 s). Dry run of the whole graph: running.

## 4. Human runs read on the build that wrote them (done)

- harness/run/on-build.ts: commitOf ("096dab53-dirty" -> 096dab53), copyBytes, readOnBuild: refuse a commit the repo
  lacks; refuse a copy under the disk plan's floor (fits/realVolume); `git archive` of yard/ minus client/public,
  playtests, notes, runs (LFS filters off: pointers stay pointers, nothing fetched; no write to the repo); untar into
  a mkdtemp; link each package's node_modules (@yard/* to the copy's own packages, relative; others to the live
  tree's); run that build's `node harness/bin/yard.ts owner-runs --from <copy of the files> --lab none`; read its
  record; remove the scratch in finally. A build without harness/cmd/owner-runs.ts is refused with that reason.
- harness/cmd/owner-runs.ts: loadHumanRuns groups refused human logs by the commit they name (when not this tree's);
  ownerRuns reads them on their builds, prints which build each was read on and each build's own report; the record's
  runs carry `build`, and n counts both.
- Test: harness/test/on-build.test.ts (scratch repo, builds A and B; A's run read with A's engine through the copy's
  workspace link; a lost commit refused; a too-small volume refused; scratch empty after).
- End to end: the owner's two runs (big-fluffy .../yard/playtests/runlogs) read on 096dab53 by this tree's
  `yard owner-runs --lab none --workers 1` in 107 s; record n = 2, both build 096dab53; no yard-build-* left in tmp.
- Dry run of the whole graph (harness/test/dryrun): 28 pass in 188 s after the regate and checkpoint changes.

## 5. The small asks (done)

- T2-chronology: packages/lint/src/story/dates.ts reads a null chronology: no dated line -> read, nothing found; a
  dated line -> story.no-chronology finding. Test in packages/lint/src/story/story.test.ts (fails on HEAD's dates.ts
  with "Cannot read properties of null (reading 'now')", checked by swapping the file in and out).
- T1-story-table: harness/checks/story/run.ts placesOf(gameId) from the manifest (telling = pack module's export named
  by `story`; words = the text game packages/protocol/src + client src + wiki folder). The GAMES table is gone. Tests
  in harness/checks/story/test/story.test.ts (four-dollars same set as the old table; delve reads the text game's
  words; unknown game null).
- T1-parity: harness/reference/parity.ts parityTables(gameId): the reference's 15 + `<docs>/research/parity.json`.
  Test harness/test/parity.test.ts. No marking check: no format holds a screen list's marks yet (left).
- T1-clock: answered on the trunk by da35a63b (the address scan removed); guard.ts header comment corrected here.
- LN4/LN5: see the ledger section below.

## 6. Her Mark's bible (done, no git write)

- yard/games/four-dollars/bible/story.ts written byte-equal from 2a2e8d9d (`git show`), not merged: the brief's rules
  forbid a git write. Integrator: commit it, then `git merge origin/yard-new` is clean (both sides hold the same file).
- Plants moved per story-v3 BUILD.md H1; test patterns updated; story suite 40 pass, 1 skipped (likeness, no art).

## 7. Stage texts (done)

- harness/stages/: T1.{architect,gap-briefs,unit,integrator,verifier,fixer}, T2/T6/T3.{draft,judge,synthesis,
  revise,referee}: 21 files, at most 367 words, no digit, no game id or title.
- Test harness/brief/test/stage-texts.test.ts; briefs.test.ts (restates no number) still passes.
- Left for the acceptance run: T4, T5, T7, A1-A7, G1-G5, W1, J1, F1-F7, and the premise seat of every stage.

## Ledger, docs, the check (done)

- rows.json: LN5 scope game:four-dollars; LN4 rebound from pending on T1 to a brief line (the theme's four verbs
  placed in story, mechanic and look), carried at T2, T3, T6 (intake/carry.json). `yard ledger check`: ok.
- DESIGN 1.3 (story head first), 2.6 (regate), 4.6 (runs read on their build), 7.3 (vibrancy/busyness undecided
  before a pick), 8.2 (T1/T2/T6/T3 texts); BUILD.md wave 4 table gains HA's row.
- Demo: `yard art check <main worktree>/art-runs/yard-noir/raw/B --game delve --parts hue,vibrancy,busyness`: hue
  fails (25.2% red+orange vs delve refs 15.7%), vibrancy and busyness UNDECIDED with their reasons.
- With YARD_ART_RUNS on the main worktree's art run, the art check's likeness test "names, on the old cast, the pairs
  that share a face" fails (dot+lottie not listed): the newer pictures, not this unit (likeness reads no references).
- Suites green at the end: art check 24 (+10 skipped), harness 89, brief 60, intake/stop 66, stage 25, story 40
  (+1 skipped), lanes-run 7, dry run 28 (before the late edits that do not reach it). tsc: harness, packages/lint,
  tools/art, tools/art/check, tsconfig.test.json.
