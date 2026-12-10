# T1 r2 p0 gap-briefs: notes

- 2026-12-10: read worker.md, the brief, late-notes (LN6..LN12), verdicts/T1.json, r1 gate.log and stage-end.log.
- The r1 gate: session.judged pass; run.stage-end fail, loop.failed: pnpm game at the merged head, tsc of packages/shell and its importers (react, vite/client, @yard/protocol do not resolve).
- Open ask T1-lane-deps (words -> harness) names this fault: the lane checkout has no yard/packages/shell/node_modules.
- Trunk since the gate (05:51Z): only run records (557c7da38, f4714c062, add76bcef). The lane still has no packages/shell/node_modules. So the fault is not fixed yet.
- Root cause (read, harness/run/stage.ts): startStage moves the lane with `git switch -c <branch> <trunk>` (lines 261-270) and never calls installAfterMerge; only trunkIntoLane (a merge) installs, and only when the merge moved a package file. The words lane last held delve T1 at 0c2c1fab6 (2026-12-07), before packages/shell existed (8237fa75d, 2026-12-08); beast T1 switched it to 61ce7382b, so the shell's packages were never installed, and the later merges (94d97487c, bd7f4c159) moved no package file.
- The lane: HEAD bd7f4c159, clean; docs/yard/beast unchanged since the gate's commit 94d97487c; nothing outside docs/yard/beast and yard/runs differs from the trunk.
- Regate (read, harness/cmd/advance.ts:327): refused while the fix round runs (st.run !== null). T1 is running r2 now, so the regate line is open only before a fix round launches.
- Plan: one unit, `confirm`, changes nothing. Open item waits on T1-lane-deps.
- Checks at the lane's head bd7f4c159 (run by me, so the unit's brief is exact): tools/test_tools.py 29 OK, entries/test_entries.py 31 OK, references/test_measure_refs.py 28 OK; tags.py --map beast over research.md and the eight readers exit 0; belongs.py lint 7 files 263 rows exit 0; belongs.py check research.md --section 4.4 exit 0; references.json 41 refs, 0 failed, method 6fb7d8d6992a. Lane still clean.
- Cause proven: tsc -p packages/shell --noEmit passes in the trunk's checkout (shell node_modules present, 1483 files) and fails in the lane ('vite/client' not found); the yard/ trees differ only in yard/runs.
- Filed ask T1-lane-switch (words -> harness, yard/harness/run/stage.ts): the startStage switch skips the install; install once in the words and harness lanes.
- Late notes re-read: LN6..LN12, no new rows.
- Report written: run/results/T1/r2/p0/gap-briefs.md. One unit, confirm (docs/yard/beast/research, writes nothing). Late notes at last read: LN6..LN12.
