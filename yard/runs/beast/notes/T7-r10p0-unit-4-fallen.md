# T7 r10 p0: unit-4-fallen, notes

Unit "fallen" of the architect's plan (run/results/T7/r10/p0/architect.md). Paths:
yard/games/beast/art/fallen.ts, yard/games/beast/client/fallen.tsx, yard/games/beast/client/test/fallen.test.tsx.
Delivers fallenIn, FALLEN_ROLES, fallenFigures, FallenSpots. Answers LN203 to LN208.

- Read late-notes.md at start: 115 rows, LN6 to LN383 (same as the brief's launch list).
- Read shape.tsx, the shell's StageFigure (bystander: breathes at heavy weight, value 0.86, drawn by feet y), Tip.tsx
  useTip, presence.ts useArrived, drag.ts (drops are geometric: a hover spot never blocks a drop), the 2D stand-in box
  (240 by 480: width is half the height), cinema/stage.tsx (3D sizes a rig by its height), figure-size check (tallest).
- Engine unit already calls fallenIn(seed, act, planRow, caseId) with planRow = stop.row + 1 (the bible's row; 1 the
  cold open; 0 off the plan). fallenIn takes that measure.
- Plan: art/fallen.ts self-contained (no client import: the art project's tsc cannot resolve React); client/fallen.tsx
  checks it against shape's FallenIn; exports FallenSpots, fallenFigures, fallenPlaces (layout helper for the fight
  unit's layoutOf), viewerLine.
- Late notes re-read before writing: still 115 rows.
- Wrote art/fallen.ts (fallenIn, FALLEN_ROLES; rows 1-3 of Act 1 at 0.9/0.7/0.5, else 0.12; 1-3 people first, 1-2 later;
  probe over 4,000 runs: 4.7 a run, 77% in rows 1-3), client/fallen.tsx (fallenPlaces, fallenFigures, FallenSpots,
  viewerLine), client/test/fallen.test.tsx (12 tests green; three mutations each fail a test).
- Changed my box convention after reading the shell: the 2D stage scales a drawing by its ink's height and anchors its
  feet at the ink of its bottom 6% (actors.ts measure); the 3D stage by the rig. So a body's figure height is its box's
  height and the box is as long as art.tsx figureReach draws it (the look unit's drawing, 182 by 78).
- Fight unit's table.tsx already calls fallenPlaces(i.fallen, {stage, ground, tall, standing}) and fallenFigures(..., l).
- Filed T7-still-body to harness (a figure the stage never breathes or sways; the fallen breathe as bystanders).
- Tooltip line made one whole sentence (WORDS rule 4): "They liked 14 of your videos and were a subscriber."
- fallenPlaces: three passes (clear within reach, clear anywhere, least cover within reach), as the packet's section 18
  asks the bodies clear of every figure where the floor has room. 13 tests green.
- Measured the look unit's stand-ins at their own aspect (scratch): the 2D stage's feet anchor sits off the body's middle
  by +0.14 (scientist), -0.09 (soldier), -0.06 (D-class) of its length. Noted for the integrator and the look unit.
- fight.tsx draws <FallenSpots fallen={fallenOf(m)} placed={l.fallen} /> before the fighters' hovers; facts.tsx tags a
  frame `fallen`.
- Report written: run/results/T7/r10/p0/unit-4-fallen.md. Late notes at the end: 115 rows, LN6 to LN383.
