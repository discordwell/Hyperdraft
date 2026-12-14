# Harness unit HZ, builder A: the stage graph and the gate's rounds

Brief 5.46 (rows LN377 to LN382). Builder A builds items (1), (2) and (6): the screen follows the mechanic, a measured
gate is measured in full once, and a playable build is never held for a measure. Builder B builds (3) to (5).

## Progress

- 2026-12-14 17:10 UTC. Merged origin/yard-trunk (`ef4da3c4e`). Read graph.ts, state.ts afterGate, advance.ts gate and
  measuresFirst, jobs/gate.ts, client-suite.ts, carry.ts. Interface below proposed to builder B.

## The interface with builder B (proposed 2026-12-14 17:10 UTC)

One flag in, one record out.

- **Asked.** `advance` runs `harness/jobs/gate.ts ... --stamp [--changed] -- <checks>` in the stage's lane. It passes
  `--changed` once the stage's row holds a full measure from an earlier round (`measured.full < round`). gate.ts then
  adds `--changed` to the command of every measure chunk it builds (the lab tools `packages/discover/bin/{census,growth,
  boss,pool-seen,strength,tiers}.ts`, and the player-cause and fight-ends tools through `harness/jobs/cause-chunk.ts`
  and `ends-chunk.ts`, which pass it on). Without the flag a tool makes every reading, as today.
- **What `--changed` means to a tool (B's).** Keep each reading of the standing output at its `--out` path whose basis
  (what it rests on: a census arm's card definition and what that card reads, a boss reading's fight, a card's
  strength) is unchanged; make the rest. Make everything when the engine or the measuring players changed. Decide a
  change to what every run meets with the paired sample.
- **Told back (B's tools write it, A's gate reads it).** Each tool's output file (`<runs>/<game>/lab/<lab>.json`, the
  `lab` name of its chunk) gains a top-level `measured` record:
  `{ "asked": "full" | "changed", "made": "full" | "changed", "remade": [<reading id>...], "stood": [<reading id>...],
  "why": "<one sentence: why everything was made when changed was asked, or what the shared-content sample found>" }`.
  The gate journals one row per measure (`measured|<stage>|r<n>|<lab>`) from it and keeps it on the stage's row. A file
  without the record is journaled as "the measure said nothing of what it made again", never as fresh.

## Data shape: what a stage's row keeps of its gate's measuring

```ts
// StageState.measured, absent on a stage whose gate reads no job's measures
type Measured = {
  full: number | null;              // the round whose gate job made the full measures
  reads: {                          // one per gate job read, by round
    round: number;
    asked: "full" | "changed";
    why: string;                     // why this mode (first measure; the engine changed; ...)
    told: Record<string, { made: "full" | "changed" | "unsaid"; remade: number; stood: number; why: string }>;
  }[];
  carried: { check: string; cls: "band" | "advisory"; to: StageId; note: string | null }[];  // at the stage's end
};
```

Set aside: a separate file per stage (the row already travels with state.json and the stop page reads state);
counting rounds in `loop` (the fix and band counters mean other things and are reset on a step back).
