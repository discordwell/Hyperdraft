# Harness unit HZ, builder A: the stage graph and the gate's rounds

Brief 5.46 (rows LN377 to LN382): gates and measures do not hold a playable game back. Builder A builds items (1) the
screen follows the mechanic, (2) a measured gate is measured in full once, and (6) playable first. Builder B builds (3)
changed-only measures, (4) one way on, (5) a stronger card is no fault. Branch `yard-hz-a`, cut from `yard-hy-a`;
origin/yard-trunk merged at `ef4da3c4e` (nothing newer on the trunk or on yard-hy-a at the end).

## The interface with builder B (agreed 2026-12-14 17:25 UTC, on B's shape)

- Changed-only is every measure tool's default: a tool reads the result at its `--out` and keeps each reading whose
  content is unchanged. A's `harness/jobs/gate.ts` adds `--full` to a measure chunk's command when the stage's gate makes
  its first full measure, and to no later round's. Only a chunk whose tool takes the flag gets it (`ToolChunk.full`: the
  lab tools, census, growth, boss, pool-seen, strength, tiers); `sim:cause` and `sim:ends` refuse an unknown flag today,
  so the player-cause and fight-ends chunks get none.
- Told back: each result file (`<runs>/<game>/lab/<lab>.json`) carries B's `making` record (`mode`, `whyAll`, `made`,
  `stood`, `sample`, `lines`). A's runner reads it at the boundary (`run/measured.ts toldOf`), journals one row a measure
  (`measured|<stage>|r<n>|<lab>`) and keeps the counts on the stage's row. A result with no `making` is said as "made
  before measures said what they made again: its readings are not marked", never as fresh.
- Set aside: my first proposal, a `--changed` flag asked for by the later rounds. B's default-changed shape needs one
  flag on one round only.

## The data shape: what a stage's row keeps of its gate's measuring

```ts
// run/state.ts
StageState.measured?: { full: number | null; reads: MeasuredRead[]; carried: CarriedCheck[] } | null;
MeasuredRead = { round; asked: "full" | "changed"; told: { lab; mode: "full" | "changed" | "unsaid"; made; stood; why }[] };
CarriedCheck = { check; cls: "band" | "advisory"; round; what; to: StageId | null; note: string | null };
LoopState.read?: number | null;   // the round of the loop's first measured reading: a later round is past its fix round
StageState.contract?: { stamp; parts } | null;   // the mechanic's contract the slice's round launched on
```

`full` is kept across steps back: once measured in full, a stage is asked changed only, and B's tools make everything
again when the engine or the players changed, saying why. `loop.read` resets with the loop, so a stage sent round by a
step back gets its one fix round again. Set aside: a file per stage (the row travels with state.json, which the stop
page reads) and counting in the loop's other counters (they mean other things and reset on a step back).

## Step 1: the faults, reproduced on the dry run before any change

`harness/test/lanes-run/hz-rounds.test.ts` on the second machine at `af2c626b4` (graph and runner unchanged):

- A planted game whose T4 and T6 passed and whose T5 gate measures (a held stand-in job): T7 stays `pending`, hold
  `needs T5` (`expected 'pending' to be 'running'`).
- A measured band failing every round (T2, `balance.growth-pays`, a stand-in keyed by the lane's head): rounds 2, 3 and
  4 opened, a measures job every round, four in all, each measuring everything, and the band listed at the ceiling.
- A gate check failing twice: the gate job was called eight times over three rounds, never asked `--full`.

Theory before the run: T7 pending on the edge T5>T7; band rounds 2, 3, 4 (T2's ladder has three rungs); a new job key
each round. Right on all three.

## Built

- (1) The graph (`graph.ts`): T7 needs T4 and T6; T8 needs T7; A1 needs T8 and T5. T5 no longer `clientFollows` (its
  work tunes content; a probe that changes the view is a step back to T3). `onContract: ["T4"]` on T7: `dependentsOf`
  skips that edge from T4 itself, so the owner's send-back to T4 and T5's rounds do not move T7, while a step back to T3
  still does. At T4's merge (`cmd/advance.ts contractFollows`) the mechanic's contract (`harness/jobs/contract.ts`: the
  plan's promises and modules, each module's id, role, writes, members, hooks, rule ids and part members; never numbers
  or rule words) is read against the one T7's round launched on: changed, T7 and every stage after it go round, the
  journal naming what changed; the same, a `contract-kept` row says the slice stands; unreadable, T7 follows as before.
  `docs: "style"` on T7: beside T5 it writes `docs/yard/<g>/style/` whole and amends other documents only for a finding
  it names (`run/lanes.ts ownDocsFolder`, `run/guard.ts amendFaults`), so the two theme stages never write one document.
- (1) Briefs: T7's inputs name T4's and T6's results and "the content as it stands" (`brief/generate.ts inputs`);
  `stages/T7.md`'s handoff line reads "(the content as it stands)". Every gameplay stage after T4 that the client does
  not follow (T5, A2, A3, A5, A6, A7, F2, F3, F4, F7) gets "What the screen takes from this stage" (`screenPart`): a
  tuned or new card is an ask to `graphics` for its own picture and animation, a core change a step back to T3. The
  stage texts sit at their 500-word cap (`brief/test/stage-texts.test.ts`), so the words are generated, not written in.
- (2) The rounds (`run/state.ts afterGate`, `endCarried`, `firstRead`, `tuningOwner`; `run/measured.ts`): a stage
  whose gate reads measures a job makes (T5, A1, A2, A3, A4, A6, A7, F1, F3, F4, F6, read from `GATE_MEASURES`) is
  asked `--full` at its first gate job (`asking`); a round keeps the flag its job started with. At a reading past the
  loop's first: a gate check still failing goes to the fix loop as before; a non-blocking open defect goes to the page
  as at the look ceiling; every band (frozen ones too) and advisory still failing, and bands waiting on asks, are
  carried, the stage ends `listed`. The fix round itself is unchanged. A tuning stage (A6, F3) keeps its tuning loop.
- (2) The carry: once the stage merges, each carried check is a maintainer's late note placed at the first tuning
  stage after it, not done, whose gate reads the check, else the first such stage (`carryMeasured`); journal rows
  `carried|<S>|r<n>`, `carried|<S>|r<n>|<check>`, `measured|<S>|r<n>|<lab>`, and `measures|...` with `asked`. STATUS.md
  has "Measured gates and open tuning carried"; the stop page's open list names where each band was carried and lists
  carried advisories (`stop/read.ts`).
- (6) Playable first: every stage end whose merge changes the game's own folder builds the newest recorded play copy
  again in its lane (`run/stage.ts copyInLane`, `run/play-copy.ts newestCopyStop`), never widening a lane's cones for
  it (the line names `--build` instead). STATUS.md's first line after its title is `Play now: ...` (`playNowLine`):
  the newest copy, or the trunk's client by `pnpm yard play --game <id> --build`, or the text game. `--build` already
  served a game with a client at any point; nothing else in the runner held a build back for a measure.
- Rows: LN377 `default` at `harness/run/measured.ts`; LN381 `edge` T4>T7; LN382 `default` at
  `harness/run/play-copy.ts`. Bound at the merge by step 0 of `harness-HZ.commands.sh`, as HX bound its rows (`yard note
  --bind` writes the ledger row and drops its intake carry, which `intake/test/apply.test.ts` holds together; tried in
  this worktree, each printed "rebound", then put back). No other row touched.
- Docs: DESIGN.md 2.2 (the graph, the screen following the mechanic) and 2.5 (a measured gate measured in full once,
  playable first); the yard skill's loop table (`Play now`, the carried open tuning).
- Migration: `yard/notes/harness-HZ.commands.sh`.

## Where it differs from the maintainer's design

- The art lane's words went into the brief generator, not `stages/T5.md` and the tuning texts: those are at the
  500-word cap a test holds.
- "A T4 round that changes the plan's promises or the modules' contract" is read by a stamp of the contract, not by
  T4's own say-so: a round that only retunes reopens nothing, one that adds a member or a promise does, by name.
- T5 lost `clientFollows`: with T7 drawing the client beside it, T5 holding the client folder too would put two stages
  on one path. A client red from T5's rules is carried to the next drawing stage, as for any stage that cannot write the
  client (`client-suite.ts`).
- The slice got its own documents folder (`docs`), which the design did not name: T5 and T7 are both theme stages and
  both wrote `docs/yard/<g>/` (the delve slice once wrote `mechanic/synthesis.md`).
- A tuning stage keeps its loop: its band rounds are its work. Its measures are changed only after its first.
- Open defects past the fix round go to the page and are not carried as notes; bands and advisories are.

## For the checker

| Claim | Held by |
|---|---|
| T7 starts while T5's gate measures; both end, no round opened, no lane shared | `test/lanes-run/hz-rounds.test.ts` "the screen follows the mechanic" (red at `af2c626b4`, green after) |
| First gate job `--full`, one fix round changed only, band carried to A6 as a late note, stage done at r2, STATUS names it | hz-rounds "measures in full at the first round ..." (red: rounds 2, 3, 4) |
| A gate check still failing after the fix round holds; later rounds changed only | hz-rounds "holds the stage on a gate check ..." |
| `--full` only to the lab tools; none after the first | `test/hz-measured.test.ts` "the gate job's spec" |
| A job started before `--full` is read as the full measure and not started again; past-first stages read changed | hz-measured "how a round's gate job is asked" |
| `making` read, a result without it "not marked"; one row a measure; STATUS lines | hz-measured "reads what each measure said" |
| Owner tuning stage: reads it, not done, else first, else the page | hz-measured "where a check ... is carried" |
| The beast's T5 at r8 and the skating T5 at r2 read as past their first reading; a fresh stage gets one fix round | hz-measured "a stage already past its first full measure" |
| T4's contract: tuning moves nothing, a member or a promise does, by name; T7 and after go round | `test/hz-contract.test.ts` |
| T7 writes `style/` whole and is refused an unnamed edit of another document | `test/stage/stage.test.ts` "the slice writes its style folder whole ..." |
| A later stage changing the game's folder rebuilds the newest copy; one changing nothing played does not | `test/stage/play-copy.test.ts` "is built again by a later stage ..." |
| STATUS.md's `Play now` line in its three cases | `test/hz-play-now.test.ts` |
| T5 is no longer a client-following stage | `test/stage/client-follows.test.ts` |

Lines for the checker's merge with B:

- When B's `sim:cause` and `sim:ends` take `--full`, set `full: true` on `causeChunk` and `endsChunk`
  (`harness/jobs/T5.job.ts`); `cause-chunk.ts` and `ends-chunk.ts` pass every argument on already.
- `run/measured.ts toldOf` parses `making` itself; B's `makingOf` (@yard/discover) can replace it.
- B's bands that become readings (`bold.far-stronger`) need nothing here: a check that passes is not carried.

## Suites

On the second machine, two workers, the box shared. At `c1716ffa9` (every change but the last test edits):
`pnpm typecheck` 45 projects clean; `pnpm yard ledger check` ok; `harness/test/machine` 67 of 67; `harness/brief/test`
89 (6 skipped); `harness/test/stage` 89 of 89; `harness/test/dryrun` 43 of 43; `harness/test/lanes-run` 59 of 62;
`harness/intake/test` 140 of 142; `harness/test` 616 of 624. The reds, each read:

- `lanes-run/back.test.ts` (3) and `test/back.test.ts` (1): they sent the run back to the probes to catch the slice
  running, and expected the slice after the probes in the launch order. Both are the old graph; the tests now send it
  back to the mechanic and launch the probes and the slice side by side (`fa0aa53bf`, the last commit's parent).
- `intake/test/apply.test.ts` (1): my first binding of LN377, LN381 and LN382 edited `rows.json` alone and left their
  intake carry. The rows are now bound at the merge by `yard note --bind`, as HX did (`4510f98fd`).
- `stop/test/story.test.ts` and `research.test.ts` (7): they read pictures or run the research tools' Python picture
  library, which the box cannot (as at HX and HY). Not run on the Mac: they need the pictures pulled.

At the final head `85b983322`: typecheck clean, ledger check ok, `harness/test` back.test, hz-contract, hz-measured,
hz-play-now, ledger, client-suite 63 of 63 (hz-measured's spec case fixed for the order the chunks were asked in, then
6 of 6 alone), `harness/brief/test` 89 (6 skipped), `intake/test/apply.test.ts` 14 of 14, `lanes-run` back.test and
hz-rounds 11 of 11. `stage.test.ts` once failed `machine.loaded` beside play-copy at two workers and passed alone, 53
of 53: the box's load.

## The first game

No file under `yard/games`, `yard/packages`, `yard/tools` or `yard/runs` changed in HZ-a's commits (`git diff --stat
origin/yard-hy-a HEAD -- yard/games yard/packages yard/tools` is empty). Its trace and text digest cannot move.

## Not built

- The contract stamp is read only at T4's merge. An A-phase stage that changes a module's members (A1's engine work)
  reopens nothing: A1 follows the client itself, and T7 and T8 are behind the first stop by then.
- `stages/T5.md`, `A3.md`, `A6.md`, `F3.md` carry no new words (the cap); the generated section says it.
- No dry-run scenario of a send-back to T4 with a readable contract: the scratch repository's game does not load, so
  the dry run would take the unreadable path only. The decision is held by unit tests (hz-contract) and the
  `contractFollows` code path by the typecheck.
- The stand-in measure in hz-rounds writes no `making`, so the dry run shows `unsaid` rows; the reading of a real
  `making` is held by hz-measured.

## Each live game at the merge

The session runs `bash yard/notes/harness-HZ.commands.sh` from the trunk's `yard/`. Then:

- delve: A3's running gate job is its full measure; at its gate one fix round, then carry to A6.
- beast: T7 round 10 launches now beside T5; T5's round-8 job reads as changed only, and at its gate the bands and
  advisories still failing are carried (counts-explained, dud-census and growth-use to A6, pool-seen-census to F3).
- last-train: T5's finished job is read as its full measure; T7 launches now and starts from `last-train-early-slice`
  by a maintainer's late note (graphics paths taken, the rest asked of gameplay).
- only-skating: T7 launches now; T5's round-2 gate carries what still fails (A6, and boss-threatens and
  pool-seen-census to F3).
