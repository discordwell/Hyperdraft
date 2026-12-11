# T7 r9 p0: unit-2-fight, notes

- 12:58Z started. Read worker.md, the brief, the architect's report, late notes LN1 to LN111 (no rows past LN111).
- Lane: yard-trunk-lanes/words. Scratch: yard-trunk-lanes/delve/scratch/T7/r9/p0/unit-2-fight.
- My paths: client/table.tsx, fight.tsx, course.tsx, gestures.tsx, test/fight.test.tsx, test/rendered.test.tsx, test/light-leaves.test.tsx.
- 13:40Z late notes re-read: LN1 to LN111, no new rows.
- table.tsx: opLine exhaustive (hitStanding, foldMend, edgeTier; `never` default); tierMaterial by TIER_NAMES; fireMarks keyed by uid
  (+ marksByBlock); faceCover reads turn.after.onFace (fix-face-cover.patch); lookOfData (light-room, temper, lode);
  windowGlyph light-room; scaleWords/scaleSize; movesLine; besideShown/besideOf; besideSlots (column left of block 1);
  figure heights from final/voxel/manifest.json (tallOf), capped at room - 50; HIT_REACH 0.655 (voxel hit pose, measured);
  UNLIT hall "In the dim starlight"; wakeWords via noise `oneOf`; rowShown drops a beside-goer from its block once all fires done.
- course.tsx: rings read noise.heard; spike chip only when grows > 0; idleWords (alone with right > 0); ScaleChip in the
  marks row (VALUE.scale, dashed + idle lead when not counting); Beside column always drawn as the `beside` zone, one item a
  thing, each with Badge (VALUE.besideN / VALUE.scale), lit while it fires at -1.
- fight.tsx: useGlide gone (LN39 (2)); foeWords lists moves (movesLine); oneOf for told names; stageWordsInk page ink everywhere.
- 14:35Z late notes: still LN111 last. Wren's plate anchored to her front (voxel hit reach pushed her in; 4-foe plates fell
  under 0.7 scale). WALL_LINE names Guard now (starter's Braces show it on turn 1; rule course.guard-first).
- Tests: light-leaves.test.tsx (9; red 4 of 9 without the fix, kept in scratch light-leaves-without-fix.txt);
  fight.test.tsx 118+ (figure size at five sizes, beside slots, every op's line, looks); rendered.test.tsx 95 (withNamed
  makes the cards the starter lacks; beside, Fold chips, Drive Home LN107, alone, rings spy, moves). tsc client 0, tests 0.
  My three files: 222 passed.
- 15:05Z LN107 tests red 10 of 213 with the hitStanding line removed (scratch ln107-without-fix.txt), green with it.
  Whole client suite at this moment: 9 files, 337 passed. tsc client 0, client/test 0. Late notes: LN111 still last.
  Writing the report.
