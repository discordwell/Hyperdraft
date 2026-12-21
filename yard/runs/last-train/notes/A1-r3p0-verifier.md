# A1 r3 p0 verifier: notes

- Read worker.md, the brief, late-notes (LN209..LN686, 67 rows; LN360 placed A1), fix.md (r3), r2 verifier and fixer, verdicts/A1.json.
- r3's change: one client test, `game/client/test/art.test.tsx` (G1 r3's bust test), relaxed so Bright waits for words.
- r2 gate: every check pass; only run.client-suite red (the bust test), "beside 42 the trunk had already".
- Plan: lane state and diff; client typecheck + suite; breaks of the test's subject; does any page draw a bust;
  what the trunk merge after fb426ef18 brought; re-run cheap checks and game tests at this head; judge rows.
- Working copy of the lane's yard/ (with the fix's change) in my scratch, `wc/`. Lane head 24bb0f1d6; trunk merge since
  fb426ef18 brought sim `encounter-search.ts` (C3 bound) and BRIEF 5.81, nothing of last-train's.
- Client at this head: tsc clean on client and client/test; suite 258 of 258 (scratch client-head.json).
- No page draws a bust: no `bust` in game/client (outside tests) or packages/shell. art.coverage (G3 gate) wants
  `person.<id>` or `bust.<id>` for every content person (tools/art/check/game.ts), so Bright's picture is still held there.
- catalog.ts gives every person with no words a `wait` with no parentFile, so skipAs is "waiting" by construction:
  the new test's "or a wait" branch catches only a dropped person or a code-drawn face.
- late-notes read at start: no row added since launch (last LN686).
- Game fast tests at this head (wc): 523 of 523 (scratch game-head.json).
- Breaks (probes/mut3.py, mut/results.jsonl): 7 on the r3 test's subject, all caught by the changed test (Buck or
  Clinker without words, Clinker's bust from another figure, catalog drops / marks none / shows a wordless person,
  Buck not a person). 11 on r2's mends at this head (the r2 fixer's value.ts and sentence tests were never verified):
  10 caught; v-hand-guard-one (the hand's hits stop at the first foe they fell, pre-existing handHit) passes -> finding, worst 1.
- Trunk since the lane's merge (9e2b8d9ad..97bd57eb6): run records only, so the merged head's code is the lane head's.
- Checks in wc (verdicts to scratch checks/): mechanic.contract 6, engine.promise-examples 24, engine.text-from-data 63,
  engine.player-text-words 238, content.owner-numbers 0: all pass.
- LN409's six tests (T5's end failures) at this head: discover census/hyck/hzck/idck + sim players.test 14 of 14;
  harness/test/fights.test.ts 9 of 9. The class does not recur here.
- Next drawing stage after A1 is G1 (graph order); art.coverage gates G3, J1, F1. The new test comment's "the next
  stage that draws the game" is G1, where coverage does not run: a comment nit (found, worst 1).
- Running: packages/core/test + packages/sim/test fast (2 workers). Then the report.
- late-notes re-read: still 67 rows, last LN686.
- core + sim fast tests: 1272 pass, 0 fail, 19 skipped.
- Report written: run/results/A1/r3/p0/verifier.md. Findings: 1 v-hand-guard-one (test gap, worst 1); 2 test comment
  names the wrong stage (worst 1). Base line: LN538 shop = reward pool at normal odds.
- Final late-notes read: 67 rows, last LN686; none added during the work.
