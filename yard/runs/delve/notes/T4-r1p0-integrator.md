# T4 r1 p0 integrator notes

## 1. Start (2026-12-09)
- Read worker.md, brief, late-notes (24 rows; LN24 added after the brief), architect report.
- Lane: yard-trunk-lanes/gameplay, branch yard/delve/T4 at f9e5e76e3. Everything from the units is uncommitted.
- Join order (architect): work, course, noise, pack, forks; docs any time.

## 2. Joined state, core fold fix
- tsc -p games/delve green; delve tests: 4 failed (core fold), 183 passed, 10 todo.
- Fixed core's event fold: foldEvents/foldEventsUntilLast take the game's StatusTable (default classic); sim bot tier0Step
  and core's two example runners pass statusTableOf(game). Regression: protocol/test/view.test.ts (new test) and
  delve game.test.ts (fold tests now pass the table). Verified: 5 fail without the fix, all pass with it.
- Callers outside my lane that fold without the table: packages/client timeline (graphics), harness/scaffold/client
  engine.tsx (harness), packages/shell/test/bench (?). Asks to file.
- Late notes: 24 rows (LN24 after brief).

## 3. Joined and committed (lane yard/delve/T4)
- 6d410b0cd core fold fix; 64f064b0f contract; 98a1abebc work; 8fa23d8a6 course; 8ed91ff4d noise; a1e1997ec pack;
  814200794 forks; ac68d8bcb docs.
- Integrator edits folded into those: course.test promise 18 hit example (named); types.ts Told.due comment (unit 3);
  forks.json: course-length's three-four-five dropped (same as four-four-five on its population), its value wait,
  spike-bill words (quarter of full health, 6 decks), job.arms 26; synthesis 16.2 rows 4/18/19, 16.4 course-length, 26 arms.
- Next: pnpm yard check --stage T4 --game delve; pnpm game --game delve; soak; asks for client/scaffold fold callers.

## 4. Checks
- gate: pnpm yard check --stage T4 --game delve: mechanic.contract pass (examined 7) at ac68d8bcb; lane verdict file deleted.
- pnpm game (default workers) waited on the lock (least 7, 8 of 8 slots held by sims): stopped; rerun --workers 4.
- delve tests direct: 13 files, 188 passed, 10 todo.
- Asks filed: T4-fold-client (graphics), T4-fold-scaffold (harness).
- Pre-existing, reported only: core off-duty.ts Study with studyUpgrades 0 decrements left below 0 and never ends.

## 5. Waiting on the lock
- Report drafted at results/T4/r1/p0/integrator.md (LOOP_RESULT, SOAK_RESULT placeholders).
- pnpm game --workers 4 waited (least 3); stopped; rerun --workers 2 (pid 37131): every step but fast tests ok
  (harness tests 88 s); fast tests wait for 1 slot: 8 of 8 held by sims (pid 25943 holds 3 since 18:57).
- Late notes: 25 rows. LN25 (T7, the client's reader hooks): not mine.
- pnpm game --game delve --workers 2: ok (1836 s wall, nearly all waiting for a slot; fast tests 271.6 s on one
  worker: 209 files, 3770 passed, 22 skipped, 10 todo; harness tests 88 s). Soak under 1 slot started.
- Soak (delve game.soak.test.ts, 1 slot): 4 of 4 passed, 1.4 s. Report finished. Late notes at final read: 25.
