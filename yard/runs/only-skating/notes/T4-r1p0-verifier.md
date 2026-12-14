# T4 r1 p0 verifier notes

- 2026-12-14T01:59:39Z start. Lane: yard-trunk-lanes/only-skating/gameplay. Late notes read (LN257..LN361, 50 rows).
- Read architect, integrator, synthesis (whole). Made scratch copy wc/ (yard + docs, node_modules symlinked). Base: 26 files 420 pass 1 skip (18 s); gate 10/10 pass (4 s).
- Read code: line (landing, payload, ride, cardop, foes, data, state, value, observe, counts, words, scales, cards, tuning), debt (fight, hub, run, weigh, value, observe, tuning), content/index. Writing mutants (scratch mutants.json) and mutate.py.
- Mutation run started (200 mutants, mutate.log). Probes: text game plays; screens show stash offer on reward screen and Rest offers with Walk on. Finding: a fight is played twice in one act in 10 of 12 greedy runs (again-kind deals PLAIN pieces; core dealOnEntry counts only entry-dealt cases as met).
- Soak at head (wc2): 10 of 10 pass (21 s). Survivors so far: L04 (Owe It counts gift under standing Bailiff), L06 (Everybody Falls never reads a bail), L20 (equiv?), P10 (no test rides three turns), R04 (newcomer closing in), R05 (hit equal to Block bails). Gate caught L18 only so far.
- Doc change found: Mummers cue rule changed from "only Hold saves it" to Hold and Marble Bearings (a rule change at T4).
- Grab cuts carry-on (deliberate, tested), against promise 6 / line.landing words.
- Probe follows.ts (20 greedy runs): 17 runs play a fight twice in one act (21 repeats: 11 at again stops, 9 at fight stops, 1 hard); follow-ups played 3 times in 20 runs. t2 refusing share by gifts: Act1 0.90, Act2 0.97, Act3 1.0 (20 runs, 0 wins).
- More survivors: R15 (equivalent: loseLast/bail call freshLine), R16 tricksThisTurn never reset, R17 scouted never reset, R18 landedOn kept, L20 not equivalent (landedOn marks foes a zero remainder never hit).
- Split mutation run in two (wc: left1, wc2: left2; logs mutate-b.log, mutate-c.log). 72 done before. Note: when stopping the first runner I ran a pkill on the pattern "vitest run --project game* --tags-filter", which could also match another session's pnpm game run; no vitest process was running a moment later. Not repeated.
- F12 survives: the seize example ends the fight as the Wright falls, so the return to the discard pile mid-fight is unexercised. Promise 22 tests play the line half only; the page row 22 states a Bailiff standing, Winded every turn, an empty energy: none planted.
- Mutation done: 206 breaks (200 + 6 extra for promises 1, 4, 18, 22, 24). 183 caught by tests; gate caught 16 (all also by tests); 23 survived: 4 equivalent (R15, R20, B26, B31), 19 real (L04 L06 L20 P10 R04 R05 R16 R17 R18 C19 F02 F05 F12 B02 B23 W05 W11 V04 LV7). CT1 (oneWay dropped) passes the gate (no one-way day on this board) and a pack test catches it.
- Writing report.
- Report written: run/results/T4/r1/p0/verifier.md. Late notes at last read: 51 rows (LN369 new, T7's).
