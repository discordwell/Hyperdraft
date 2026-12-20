# T5 r3 p0 fix: notes

- Lane: `yard-trunk-lanes/last-train/gameplay` at 6cfcf3ec3 (trunk merged in), clean at start.
- Gate (`run/verdicts/T5.json`): every gate check passes; blocking is `run.stage-end` alone: `pnpm game` at the merged
  head failed six tests (discover census, hyck-census, hzck-sample, idck-cause; sim players.test.ts "unknown card
  cold_feet"; harness fights.test.ts "the follow into scaffold_last was rejected"). Bands/advisories failing:
  `content.counts-explained` (band, 7 faults), `content.pool-seen-census` (advisory), `players.growth-use` (untrusted).
- Late notes read at start: 61 rows, LN209 to LN409. LN409: this round mends the six tests at their cause in the lane's
  own changes (core mechanic.ts, ops/attack.ts, run/fence.ts; sim policy.ts), changes no content or number;
  counts-explained carried. LN395: removableAt treats an unknown card as not removable, with a test.

## Causes found (13:20)

- players.test "unknown card cold_feet": `removableAt` read every card through core `cardDef`, which throws on a card
  the game lacks; the newcomer's deck is the first game's, priced on the scaffold. Mend: an unknown card is not
  removable (LN395).
- census.test (never-playable card pays -0.21, not 0) and hyck-census (deadwood "open", not "dud"): the census's
  drafters remove none (the run loop turns a removal into leaving the Fence), but its player priced a removal into every
  Fence visit. Before r2 every Hard deck's priced removal was the never-leaving hard junk, the same in both arms; with
  `removableAt`, the card under test (removable) and `census_dead` (never leaves) gave the two arms different Fence
  prices. Probe: removal pricing off, both tests pass. Mend: BotSpec/RunPolicy `removesNone`, set by `censusJob` for
  every arm whose drafter is not `own`.
- harness fights.test "the follow into scaffold_last was rejected": the scaffold's player now studies on its last day,
  so the boss's board follow is `upgrade:1`; the answer probe swaps in its own deck (empty) and replays it. Mend:
  sim fight-asks `playBoard` takes a deck-changing follow's deck-free twin (finishStudy, leaveFence, skipCard) on a
  probe's deck.
- hzck-sample: to check after the census mend (greedy on the probe pack may now win every run).
- idck-cause: passed alone at load 44; timing-bound (estimate = min(budget left, chunks left x chunk cost)).

## Mends made (13:30)

- core fence.ts `removableAt`: a card the game lacks is not removable and counts as no attack.
- sim task.ts BotSpec `removesNone`, policy.ts RunPolicy `removesNone`: fenceFeatures prices no removal for it.
- discover census.ts `censusJob`: an arm whose drafter is not `own` plays its player with `removesNone`.
- sim fight-asks.ts `playBoard`: on a probe's deck a deck-changing follow is taken as its deck-free twin.
- discover hzck-sample.test.ts: the plant marks each card arm's runs the result it played least (it marked them won,
  which moved nothing once the greedy player won every run of the probe pack).
- Tests: run-policy.test.ts two new, fight-asks-probe.test.ts new; each red without its fix (checked by reverting).
- census, hyck-census, hzck-sample, players, harness fights: green alone.

## More (13:40)

- idck-cause: its estimate is min(budget left, chunks lacking x chunk cost); the test held only while the full sample
  cost more than its budget (a stub chunk over 1.8 s). The stub's player now studies where it went to the Fence, and a
  chunk took about 0.75 s at the stage end. Mend: the test's sample 600 runs an arm, not 60. Green alone at load 131.
- counts: `built` and `hardest` declare `standsIn` (a2_town, a3_devil), the r2 promise; counts.test asserts it.
- Late notes re-read: 62 rows; LN411 added (art.screens, placed G1: not this stage's).

## End (13:55)

- Runs: sim + discover + core/run + Drunk 156 files 1042 tests green; the game's suite 414 green; the harness suite 706
  green. tsc clean on core, sim, discover, protocol, the game, the harness, tsconfig.test.json.
- Report written: run/results/T5/r3/p0/fix.md. Late notes at last read: 62 rows (LN411 the newest).
