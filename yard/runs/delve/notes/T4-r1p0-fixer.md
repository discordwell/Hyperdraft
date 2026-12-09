# T4 r1 p0 fixer notes

- 2026-12-09: started. Lane `yard-trunk-lanes/gameplay` at ac68d8bc, tree clean. Late notes LN1..LN25 read.
- Findings to fix (verifier): 15 uncaught-rule examples (W7 W8 W12 W13 W25 W47 W48 C3 C16 C23 D1 D2 P2 P3 N4);
  pack test (night things, sends, fights' places, energy 0, top tier); F1 course-length resize confound; F2 ravenous 2 vs 3;
  F3 lightSet unread; F4 stoned emitted with no stone; F5 forks.json "never digs" wording.
- Done: lightSet removed (types, work, init, fake port, forks test). WorkPort.stone returns whether the foe turned; the
  Work emits `stoned` only then; the real port returns x4b's hesitate (false until X4b). fakeFight(foes, stones=true).
- work.test.ts: W7 folded into promise 7 (bluesilver Mattock), new examples muffledDig, toppleLeft, leftUntouched (+ a
  planted break for Temper reaching left), Chisel farthest, Brace M+1 by tier, Pail says nothing when nothing turned.
  Each verified to fail on its break (scratchpad/breaks/run.py work.json): all 8 caught.
- Late notes re-read: LN1..LN25, no new rows.
- Done: F1. foes.ts sizes foes by `sizedFor(key, lengths)` (sim foeScale: resized only past draft-1's 3/4/5);
  ENEMIES = sizedFor(k, COURSE_TUNING.lengths), identical JSON to before (checked against HEAD's file). `sizeSets(lengths)`
  gives the enemy content paths an arm sets; course-length four-four-five now carries 35 of them. forks.test: every
  arm's foes sized for its lengths (fails with the arm's lengths alone: checked).
- Done: F2 ravenous 3 (game.test regression, fails at 2), F4 engine regression in game.test (fails with stoned always).
- Done: F5 forks.json waits wording: "rarely digs", with unit forks' reading (12.5% of 80 fights at one seed).
- Done: course.test C3 (reach passes a standing wall), C16 (progress ignores loose), C23 (fixture fight "eels": no shy
  in the Salt), D1/D2 (switches reach the module's rows: spikeWidth, dead), P2/P3 (piles through the engine).
  noise.test openedAndMarked + planted levelForgot. pack.test "ports the simulation" (fights, places, tiers, sends,
  night things, foe health, widths, energy 0, top tier, heal, kit pieces). Every new test fails on its break (runner).
- Found while testing: pack healed 17 between fights; sim and the forks runner heal Math.round(70/4) = 18. Fixed to
  Math.round(MAX_HP / 4) in content/index.ts; pack.test pins it.
- All delve fast tests: 13 files, 212 passed, 10 todo. tsc -p games/delve clean.
- Done: C10 (chassis's extra draw kept) and C33 (a case's longer seam) in course.test; both caught on their breaks.
  That covers all 28 of the verifier's uncaught breaks.
- Docs: synthesis.md "never digs" (value-waiting lines) -> "rarely digs" with the reading; course-length row names the
  arm's foe sizes; 16.3 gains the Temper-left and level-forgot breaks.
- Gate in the lane: mechanic.contract pass (7 examined); deleted the verdict file it wrote in the lane.
- Soak (game.soak.test.ts) queued under one worker-lock slot (lock 8/8 held when started).
- 06:43Z: LN26 arrived (06:35Z): X4b on the trunk since 2408503d; wire every stand-in. 2408503d is not in the lane
  (lane HEAD ac68d8bc); wiring needs the trunk merged into the lane, a commit this seat may not make. No dig-price
  chunk files exist (no jobs/T5). Listed as not mine, handed to the next round with what my fixes leave ready.
- Soak still waiting for a worker-lock slot (8/8 held).
- Soak: 4 of 4 passed (1.6 s) after ~40 min waiting for a slot. Report written: run/results/T4/r1/p0/fixer.md.
