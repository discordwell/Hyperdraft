# Harness unit HZ, builder A: the stage graph and the gate's rounds

Brief 5.46 (rows LN377 to LN382). Builder A builds items (1), (2) and (6): the screen follows the mechanic, a measured
gate is measured in full once, and a playable build is never held for a measure. Builder B builds (3) to (5).

## Progress

- 2026-12-14 17:10 UTC. Merged origin/yard-trunk (`ef4da3c4e`). Read graph.ts, state.ts afterGate, advance.ts gate and
  measuresFirst, jobs/gate.ts, client-suite.ts, carry.ts. Interface below proposed to builder B.

## The interface with builder B: agreed 2026-12-14 17:25 UTC, on B's shape

Builder B's proposal (yard-hz-b, `yard/notes/harness-HZ-b.notes.md`, commit 48fd24320) is taken as written, and
replaces mine below:

- Changed-only is every measure tool's default: it reads the result at its `--out` and keeps each reading whose content
  it rests on is unchanged. **A's gate.ts adds `--full` to every measure chunk's command when the stage's gate makes
  its first full measure** (`measured.full` unset on the stage's row), and to no later round's. The flag is in the
  chunk's command, so the job's key and its chunks' signatures part the two modes.
- Told back: each result file (`<runs>/<game>/lab/<lab>.json`) carries `making: { version: 1, mode, whyAll, made,
  stood: [{ id, on, at }], sample, replay, lines }`. A's runner reads it from each lab file its gate job's chunks name,
  journals one row a measure (`measured|<stage>|r<n>|<lab>`), keeps the counts on the stage's row, and writes `lines`
  to the gate's log and the stop page. A result without `making` is said as "made before changed-only measures; its
  readings are not marked", never as fresh. A reads the JSON field itself at the boundary; B's `makingOf` reader can
  replace that once both branches are merged (a line for the checker).

My first proposal, set aside for B's (a `--changed` flag asked for by later rounds):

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

## Step 1: the faults, reproduced on the dry run (before any change)

`yard/harness/test/lanes-run/hz-rounds.test.ts`, run on the box at `af2c626b4` (graph and runner unchanged):

- The slice beside the probes: a planted game whose T4 and T6 passed and whose T5 gate is measuring (a held stand-in
  measure job): the next step leaves T7 `pending` (`expected 'pending' to be 'running'`), its hold `needs T5`.
- A measured gate with one band failing every round (T2, `balance.growth-pays`, a stand-in measure keyed by the lane's
  head, as a gate whose content its rounds change is): rounds `[2, 3, 4]` were opened, a measures job each round
  (four in all), none asked in full or changed (the job is keyed by the head: every round measures everything), and the
  band was listed at the band ceiling.
- A gate check failing twice: the gate job was called eight times over three rounds, never with `--full`.

Theory before the run: T7 pending on T5 (the edge T5>T7); band rounds 2, 3 and 4 (T2's fix ladder has three rungs);
each round a new job key, since the stand-in prints no stamp. Right on all three.

## Built (2026-12-14, 18:00 to 19:00 UTC)

- (1) graph: T7 needs T4 and T6 (`onContract: ["T4"]`, `docs: "style"`); T5 no longer `clientFollows`;
  `dependentsOf` skips a contract edge from its own source. A T4 merge reads the contract (`jobs/contract.ts`) against
  the one the slice's round launched on, and sends the slice round only when it changed (`contractFollows`). Briefs: T7
  reads the content as it stands; every gameplay stage after T4 the client does not follow is told a tuned or new card
  asks the graphics lane, and a core change is a step back to T3 (`brief/generate.ts screenPart`). Stage texts sit at
  their 500-word cap, so the words went into the generator, not into `stages/*.md`.
- (2) rounds: `LoopState.read`, `StageState.measured`, `endCarried`, `run/measured.ts`, `--full` from `asking`.
  A round keeps the flag its job started with (no live job is started again).
- (6) playable first: `copyInLane` builds the newest copy again at a stage end that changed the game's folder;
  `playNowLine` opens STATUS.md.
- Rows: LN377 default `harness/run/measured.ts`, LN381 edge T4>T7, LN382 default `harness/run/play-copy.ts`.

Tests green on the box: hz-rounds (dry run, 3), hz-contract (4), hz-measured (5), hz-play-now (1), play-copy (new
case), stage.test (new T7 docs case; 53 alone), client-follows, brief suite, ledger.test. `stage.test.ts:400`
(machine.loaded) failed once beside play-copy at 2 workers and passed alone: load, not code.
