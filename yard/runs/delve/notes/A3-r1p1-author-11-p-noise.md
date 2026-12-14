# A3 r1 p1, author-11-p-noise (part P-noise)

Lane: yard-trunk-lanes/gameplay. Scratch: yard-trunk-lanes/delve/scratch/A3/r1/p1/author-11-p-noise.
Paths: mechanics/noise/**, mechanics/course/ops/noise.ts, client/ops/noise.tsx, test/noise.test.ts, test/pool/noise.test.ts.
Builds: ops repeat, noise, hush (S36, S42, S43); port marks, hush, arrived; the 8 noise keepsakes' hooks; the noise's side of Bottomless Sack and Night's Bargain.

## Log

- Read worker.md, brief, contract report, late notes (LN1..LN168, 144 rows), skeleton, family.ts, ops/index.ts, noise module, synthesis 9 and 12, referee 5.
- Built: noise/tuning.ts (keepsake numbers under the noise's tuning, `NoiseTuningAll`), noise/keepsakes.ts (8 RelicDefs, `holds`, ids),
  noise/index.ts (hushed heard, floor at last mark, came uids, Felt Boots/Loud Hammer/Cracked Bell at marks, Sacking Cloth and
  Toll Jar at close, Rope and Bell's `noiseOre` export, Listening Stick view `after`, Bargain/Stick levels, Sack level0),
  ops/noise.ts (repeat, noise, hush real; port marks/hush/arrived), client/ops/noise.tsx lines. test/pool/noise.test.ts 4/4 pass.
- Late notes reread: unchanged (LN1..LN168).
- Tests: test/noise.test.ts 59 pass (16 new: hush x4, arrivals x2, keepsakes x10; rules list updated for noise.hush);
  test/pool/noise.test.ts 11 pass (contract's 4, 5 op-edge, 2 on the pack's fight through the real port).
  Client pool-lines 2/2 pass. tsc clean on game, client, client tests, tsconfig.test.json (others' work.ts error aside).
  Checks in the lane: mechanic.contract, engine.text-from-data, engine.player-text-words pass.
- P-keepsakes already joins NOISE_KEEPSAKES in content/keepsakes/index.ts. Rope and Bell's ore needs one line at
  P-keepsakes's `close` point (`+ noiseOre(es)`): integrator's join, the first open item.
- Late notes reread before the report: 144 rows, LN1..LN168, unchanged since the start.
