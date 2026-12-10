# T4 r3 p0 fixer notes

- Start. Read worker.md, the brief, late-notes (LN1..LN69), verifier report.
- Lane: yard-trunk-lanes/gameplay. Scratch: yard-trunk-lanes/delve/scratch/T4/r3/p0/fixer.
- Verifier findings: (1) LN67 movesShown not set, lane lacks HO; (2) leaf term held only by on/off; (3) rule text of light.order and course.stands held in part; (4) risingAdds no caller; (5) value.ts weight comment overstates.
- Lane lacks HO (264ce843b): its core has no content `movesShown`. Brief forbids commits, so I do not merge the trunk into the lane; the gate's checkpoint commits the round's work and then takes the trunk before its checks (advance.ts trunkAtGate). I verify on a scratch copy of the lane merged with the trunk (git merge-tree, clean): $S/m. Trunk changes nothing in delve's paths and no dependency (only a script in package.json).
- Plan: (1) movesShown + text-game half of promise 27 + break + stale lines; (2) term examples (count, share, horizon, weight) on planted copies of value.ts; (3) rule-text tests for light.order and course.stands; (4) delete risingAdds; (5) correct value.ts / 6.1 weight sentence.
- Done in the lane (uncommitted): content movesShown; course.test text-game half of promise 27 + break (no movesShown) + full rule texts of light.order and course.stands; value.test four term examples (count, share, horizon, weight) + breaks (planted copies of value.ts via new test/helpers/planted.ts; work.test migrated to it); risingAdds deleted; value.ts and 6.1 weight sentence corrected to 13.13; synthesis 16.1 items 4, 5; 16.2 row 27; 16.3 three rows; 19 item 7.
- Merged copy: tsc clean; 21 files, 388 tests pass; breaks W06 W07 V01 V02 V03 V06 V07 M01 each caught (logs/breaks.jsonl). Lane pre-merge tsc fails only on movesShown (expected until the gate takes the trunk).
- Late notes re-read at this append: LN1..LN69, none new.
- Final: merged copy tsc clean, 388/388 fast, soaks 8/8, 8 breaks caught, gate pass (lane and merged copy). Lane alone: tsc 2 errors and 1 test red on movesShown, both cleared by the gate's trunk merge. Late notes re-read: LN1..LN69. Writing report.
- Report written: results/T4/r3/p0/fixer.md. Late notes at last read: LN1..LN69.
