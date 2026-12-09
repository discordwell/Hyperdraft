# T7 r1 p0 fixer: notes

## 2026-12-09, start

- Lane: yard-trunk-lanes/graphics, at 7737df31d, clean tree.
- Late notes read: LN1 to LN36. LN36 is new since launch (placed A1).
- Asks this stage must close: T3-course-screen and T3-course-screen-r2, both closed by the integrator.
- Work list from the verifier's found 1 to 8 and the integrator's found:
  1. regression tests for the 18 unguarded breaks (M03, M04, M08, M10, M11, M15, M20, M26-M28, M30, M31, M32, M41, M42, M46, M51/M52)
  2. names test: case and "follow"
  3. told arrival off the window (fightLayout)
  4. two-line titles cut at 1024 (shell Card: ask, or delve layout)
  5. Work replay 3-6 s (beats holds)
  6. front mark reads K (glyphs.tsx)
  7. two ore counts differ only by outline (bar.tsx)
  8. play server's chooser of workshop names: asks

## 10:12, finding 1 and 2 done

- Late notes re-read: LN1 to LN36, nothing new.
- Tests added: engine.test.tsx ("what the turn promises", "the readers of people's runs", names test made case-blind
  plus "names a lead by its title"), fight.test.tsx (told arrival, marks/intent/statuses, drop and key), new
  rendered.test.tsx (statuses under owners, front mark, ore on bar, ending's way back, Work and lift controls, after
  tag, reward with forge).
- fight.tsx: drop handling moved to exported `dropper` so it can be tested.
- table.tsx: told arrival stands inside the rim (RIM_MIN 110), finding 3.
- Breaks: scratch copy at scratchpad/fx/repo, runner scratchpad/fx/tools/breaks.py (the verifier's list). All 18
  everything-missed breaks now caught (breaks-1.json); M33, M34, M39, M40, M44 also caught (breaks-2.json). Left
  missed: M07, M48 (equivalent), M49 (control), M45 (start.spec holds it).

## 10:20, findings 5 to 8

- glyphs.tsx: front mark is a rose pennant (look.test "draws each of a foe's marks with an ink of its own"); ore glyph
  fills by --ore-fill/--ore-vein, bar.tsx OreCount sets them per metal (rendered.test "fills each metal's nugget").
- beats.tsx: holds trimmed (fire 200, strike 100, wall 160, dig 240, ring 160, told 300). Measured with layoutReplay over
  541 Works of 20 greedy runs (dev seeds 1000001-1000010, both difficulties, reach 120): p50 4270 -> 3962 ms, p90 5470
  -> 5076. Of the rest, hits ~1.07 s and card flights ~0.98 s a Work are the shell's timing.
- Each fix taken back alone in scratch (tools/unfix.sh): its test fails.
- Asks filed: T7-card-name-ink, T7-play-chooser, T7-screen-truth, T7-play-loses-first (harness), T7-variant-titles
  (gameplay).
- Late notes re-read: 36 rows, unchanged.

## 10:21, the course's busyness, then the loops

- course.tsx `laidFace`: a laid card's window holds its glyph, not its picture. Proof screens (scratchpad/fx/screens-a):
  busy faults 11 -> 5 (Fell 1024 13.0 -> 11.8 passes; Salt 17.2/14.1/13.4/12.3/12.2 -> 14.7/12.6/11.2/10.5/10.4; Hall-6
  16.3/13.4/12.7/11.6/11.5 -> 13.8/11.8/10.6/9.8/9.7). Hall-8 hues unchanged (no laid card on it), outlines unchanged.
  Test: rendered.test "draws a laid card with its glyph in its window".
- beats test "holds a fire that strikes no longer than Wren's wind-up" (fails at HEAD).
- Next: pnpm gfx, gfx:input, screens into final, the gate.

## 10:35, done

- gfx: green but the 10 pending-choice plants (as before). gfx:input: resize sweep and 10 specs pass; play.spec OFF step
  (as before). Screens written to the art run from that build. Gate (scratch runs folder): every gate and advisory
  passes; art.screens band 10 of 20 (16 before).
- Breaks: 48 of 52 caught by the client's tests (scratchpad/fx/breaks-final.json).
- Report: run/results/T7/r1/p0/fixer.md. Late notes: 36 rows, unchanged at the last read.
