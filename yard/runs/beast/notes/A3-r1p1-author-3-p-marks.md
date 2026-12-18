# A3 r1 p1, author-3-p-marks (part P-marks)

- Started. Lane: the gameplay lane of beast (branch yard/beast/A3). Paths: mechanics/cage/pool/{plain,marks}.ts,
  mechanics/cage/ops/marks.ts, content/statuses.ts, test/pool/marks.test.ts (under yard/games/beast/).
- Late notes read at start: 131 rows (LN6 to LN416, S1-Q1, S1-Q2).
- Read: contract report, synthesis 5.1-5.3, 5.11, 7, 9, 10, 12.2; fixer F1, F3, F9; skeleton, kit, family.ts, ops/index.ts, rules.ts, port.ts, value.ts, words.ts, counts.ts.
- Design: family state MarksState {jittery, drawMore, welded, hush, unbonus, hundreds}. Points: init (block's hundred cells), turnStart (weld/hush off, count given back, Night Shift draws, Jittery pruned), loud (hush), played (hush spent), aim (Jittery), burst (unbonus keeps Cornered off), cut (weld).
- Load order: marks.ts imports only core, types, keys, content/statuses, rules.ts (function corneredStacks): words.ts/port.ts/value.ts at top would load words.ts while rules.ts may be mid-load (burstFright TDZ).
- Gap: CagePort has no read of the count's stacks, so unbonus cannot give the count back. Reads an optional `counted` member; integrator to add it (types.ts, port.ts, fake-room.ts).
- B6's status def (Starstruck never ticks, no cap) is in my file content/statuses.ts; P-rules' words already say "until it is caged".
- Built: ops/marks.ts (family whole), pool/plain.ts (19 cards), pool/marks.ts (16 cards), content/statuses.ts (B6 status def, F3 notes rendered from the pack's answer cards), test/pool/marks.test.ts (65 tests pass; weld, hush, Night Shift mutation-checked).
- Look-alike: Steel Bars' weld said "no move takes them down"; the gate's reader reads "move" as a fate word. Reworded "nothing can cut them"; regression test added.
- Dry run: words that only read my state no longer make it (spentForNothing compares JSON); regression test (Free Samples refused with nothing loose).
- Fire census (scratch, 600 enc/60 runs, 2 workers): every P-marks card fires in sampled encounters (21 to 124 plays); in 60 whole runs most are not yet taken. 54 problems, all P-giveaway's useUpHand (removeFromHand while resolving).
- Asks filed: 16 A3-card-<key>, A3-card-renames, A3-jittery-count, A3-starstruck-stacks, A3-hundreds-count (all to graphics). T7-name-five answered.
- Art handoff written (lane yard/runs/beast/art-handoff.*); since the stage's base: my 16 cards added.
- Report written: run/results/A3/r1/p1/author-3-p-marks.md. Late notes re-read before finishing: 131 rows, none new.
