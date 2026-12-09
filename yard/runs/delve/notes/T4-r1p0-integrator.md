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
