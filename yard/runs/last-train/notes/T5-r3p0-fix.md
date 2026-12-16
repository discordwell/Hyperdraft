# T5 r3 p0 fix: notes

- Lane: `yard-trunk-lanes/last-train/gameplay` at 6cfcf3ec3 (trunk merged in), clean at start.
- Gate (`run/verdicts/T5.json`): every gate check passes; blocking is `run.stage-end` alone: `pnpm game` at the merged
  head failed six tests (discover census, hyck-census, hzck-sample, idck-cause; sim players.test.ts "unknown card
  cold_feet"; harness fights.test.ts "the follow into scaffold_last was rejected"). Bands/advisories failing:
  `content.counts-explained` (band, 7 faults), `content.pool-seen-census` (advisory), `players.growth-use` (untrusted).
- Late notes read at start: 57 rows, LN209 to LN409. LN409: this round mends the six tests at their cause in the lane's
  own changes (core mechanic.ts, ops/attack.ts, run/fence.ts; sim policy.ts), changes no content or number;
  counts-explained carried. LN395: removableAt treats an unknown card as not removable, with a test.
