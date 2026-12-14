# T4 r1 p0 unit-8-pack: notes

Unit `pack` of the architect's plan. Paths: `content/{index,act1,parts,map}.ts`,
`test/{pack,game,example,plan,promises,map}.test.ts`, `test/game.soak.test.ts`.
Lane: `yard-trunk-lanes/only-skating/gameplay`. Scratch: `yard-trunk-lanes/only-skating/scratch/T4/r1/p0/unit-8-pack`.

- Read worker.md, brief, architect report, late notes (LN257 to LN361, 50 rows). Siblings' bodies are stubs at start.
- 18:40 Wrote content/{parts,map,act1,index}.ts. Map: nine rows (story 1,2-5,7-9,11), `first` through row 0, Rests before
  the boss, follow-ups on their own kind `again` (dealt on entry) so `fight`/`hard` deal at make and show marks.
  Census 500 seeds x 3 acts: no fault, every kind on every run; ~6 fights a road.
- CONTRACT DEFECT: keys.ts `fight(k)` returns `caseId(k)` with the story's hyphenated keys, an invalid CaseId (throws).
  Needed: `caseId(k.replace(/-/g, "_"))`. I test locally through a patched copy in scratch (vitest plugin, node hooks).
- test/map.test.ts: 23 pass (patched keys).
- 19:15 Pack loads with siblings' bodies (acts 2/3 built by acts unit). Added Sign Here (debt's SIGN_HERE_DEF), the
  strongbox status (line's) and Dues (debt's) to the pack. Load after the hit (line's check). Gate with patched keys:
  all pass but engine.promise-examples (needs promise 24, now in game.test).
- DEFECT fixed (mine, content): a Wright seized every 3rd act; a typed Hard run (seed 4) had all 7 tricks seized and the
  fight ran 4,967 turns. Each Wright now seizes once (opener). Regression test + break in game.test.ts.
- FOUND (sibling/harness): Tier 0's Incoming invariant fails on landings: line-turn's `none` is `ride` for a line that may
  ride, so Incoming shows Ridden's +2; a landing that fells nothing then takes less (a1-walker: showed 9, took 7).
  game.test's Tier 0 tests fail on it. To file as an ask (harness: hold a payload to its own plan) + tell integrator.
- Tests written: map (23), plan (3), promises (4), pack (9), game (14). Left: example.test, game.soak.test.
- 19:00 example.test (section 9, 9 tests) passes as built: the Bailiff just in sits out turn 1 (core rule 54) and the
  strongbox raises every wagon hit, so she ends on 53 (page 48). game.soak.test (10) passes: promise 22 on eight
  driven states of the real foes (t2), no fight capped (greedy 40 seeds, t2 10 seeds), break caught. 65 s.
- Asks filed: T4-incoming-payload (harness, Tier 0 forecast), T4-follow-marks (harness, marks on entered stops).
- Gate with patched keys: all 10 pass. As the lane stands: pack fails to load (keys.ts fight()).
- Whole fast suite (patched keys): 413 pass, 4 fail (my 2 Tier 0, line-ride's 2 in progress).
- Names search into scratch research/ running (22 names).
- Names: 22 searched (scratch research/names/searched.json); none another game's; kept as proposed.
- Report written: run/results/T4/r1/p0/unit-8-pack.md. Late notes at last read: 50 rows, LN257 to LN361. Done.
