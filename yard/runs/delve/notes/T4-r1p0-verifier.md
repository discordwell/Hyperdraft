# T4 r1 p0 verifier notes

- Started 2026-12-08/09. Late notes LN1..LN25 at first read (LN24 T4: build on contract as it stands, X4b waits by name; LN25 T7 client hooks).
- Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/gameplay
- Read architect.md.
- Read all builder reports, the synthesis (1-12, 16-19), X4 contract, harness-X4 steps, gate check source, the modules (work, row, tiers, kinds, course index/data/port/forge, noise, x4b, types), pack foes/fights/kit/statuses/index, measures.
- Cloned lane yard/ + docs/ to scratchpad (cp -c) to make breaks without touching the lane.
- Baseline in clone: delve fast tests 13 files, 188 pass, 10 todo; gate mechanic.contract pass (examined 7).
- Early observations: Ravenous tuning 2 vs sim.ts hard-coded 3; CourseState.lightSet written, never read by production; stoned emitted though hesitate stand-in does nothing.
- Next: mutation harness (scratchpad/mut) over work/row/tiers/course/noise/data/port/pack/measures.
- screens.json: 32 marks, parity.ts unmarkedLines [] and strayMarks [] (read-only script on the lane). plan.counts {acts 3, places 3, people 10, bosses 3, archetypes 4, spikes 4, seamsPerFight 1, promises 23}; growth 5.
- 16.3's sixteen breaks each have a titled test; first-hand-of-three is planted by tuning (firstHand 3), acceptable since it is a fork switch.
- Mutation run (partial): PASSED (not caught) so far: W7 dig past the seam's ore, W8 Muffle not quieting a seam dig, W12 Topple throwing down walls to its right, W13 Topple throwing down the Fold, W25 Temper raising edges to its left. Real code is right on each; the tests do not pin them.
- forks.json says the reference player "never digs" until value lands; unit 5's own reading was seam touched in 12.5% of fights (wording claim, low).
- Mutation run done: 127 breaks; results in scratchpad/mut/results.jsonl. Clone restored (diff -r same); lane untouched (git status clean).
  Not caught: W7 W8 W12 W13 W25 C3 C10 C16 C23 C33 D1 D2 P2 P3 N4 K3 F1 F2 F4 F5 FI2 FI3 FI4 I1 I2 I3(waits) I4.
  Gate caught only data faults (D7 rime:N, F3 rime on a sent kind).
- Next: scratch regression tests in the clone proving the real code right and each break caught; tuning readers (T1/T2) batch.
- Totals: 149 breaks, 119 caught, 30 not (PL1 is a legal plan, I3 waits on starterTier: 28 real gaps). Also W47 Chisel-farthest and W48 Brace-tier not caught.
- Scratch examples (clone only, scratchpad mut/zz-verifier.test.ts): 15 pass on the real code; each of W7 W8 W12 W13 W25 W47 W48 C3 C16 C23 D1 D2 P2 P3 N4 caught by its example. So these are test gaps, the code is right.
- Extra: T1/T2 (tuning readers ignore content) caught. tsc clean; soak 4/4.
- Confound: fork course-length arm four-four-five keeps the Salt/Hall foes resized for 5/6 blocks; sim.ts foeScale undoes the resize at those lengths. Ravenous 2 vs sim 3.
- Next: write report.
- Report written to run/results/T4/r1/p0/verifier.md. Late notes still LN1..LN25 at last read. Lane git status clean.
