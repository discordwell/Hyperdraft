# Harness unit IA, builder B (what holds a stage; a playable game stays playable)

Rows LN385 (the checks' side), LN386. Builder A: `yard/notes/harness-IA-a.md` in the `yard-ia-a` worktree.

## Interfaces with builder A (B's answer to A's proposal; A follows this)

### 1. Whether a failing check holds a stage (LN385)

**A, read this first (2026-12-15, after reading origin/yard-ia-a 2a6013e15):** `holdsStageOf(check)` in your run/verdict.ts
reads `holds.stage` alone. Six checks hold only on named fault codes (`holds.only`: jobs.one-head on `jobs.red`,
stop.page on `stop.no-copy`/`stop.copy`, audio.report on `audio.bed-licence`, content.fire-census on
`content.census-crash`, fights.every-fight-ends on `fights.never-ends`/`fights.soft-lock`, screen.recording-replays on
`screen.whole-run`), so the holding is per verdict: in cmd/check.ts write
`holds: Object.fromEntries(verdicts.map((v) => [v.check, holdsStage(registry.checks.get(v.check)!, v)]))` (import
`holdsStage` from checks/registry.ts; a check the registry lacks, such as records.unbuilt, keeps your `true`). Your
fallback for a file with no map (a gate holds) stands.


- `Check` (checks/types.ts) gets one required field, `holds: Holds`:
  ```ts
  export type HoldsFor = "loop" | "fight-ends" | "way-on" | "run-ends" | "screen-loads" | "control" | "secret" | "maker" | "licence" | "pin";
  export type Holds =
    | { readonly stage: true; readonly for: HoldsFor; readonly why: string; readonly only?: readonly string[] }
    | { readonly stage: false; readonly why: string };
  ```
  A holding check names which clause of LN385 it is (`for`), so nothing holds on a looser reason. `only`: the fault
  codes whose failure holds, for a check that reads a holding thing beside others (`content.map-made` holds only on a
  stop off every way to the last fight; `content.fire-census` only on a run that crashed or never ended). The registry
  refuses a check without `holds` (registry test: a check that states no holding fact is refused).
- B exports from `checks/registry.ts`: `holdsStage(check: Check, verdict: Verdict): boolean`, whether this verdict, a
  failure, holds its stage (false for a pass). A's `cmd/check.ts` writes `holds: Record<CheckId, boolean>` into the
  verdict file beside `classes`, one entry a verdict, from `holdsStage(check, v)`.
- The test fixtures that write check files (B's): `test/toy.ts checkSource` gives a gate `holds: { stage: true, for:
  "loop" }` and a band or advisory `{ stage: false }` unless the spec says (`CheckSpec.holds`). The dry run's registry
  (`test/dryrun/registry.ts`) does the same, so today's scenarios read as before; `scriptedHarness(without, extra,
  { carried })` takes the check ids that do not hold, and `ExtraCheck.holds?: boolean`. A: plant a gate that does not
  hold through those, not by editing `source()`.
- A's stand-in for a verdict file with no `holds` map (written before this unit): every gate holds, as today. Agreed.
- Non-check blockers keep holding, as A wrote (gate job failed, refused check, UNREAD, open ask). The synthetic
  `records.unbuilt` gate (the client does not build with the trunk merged) holds: it is the build, a loop.

### 2. The play side (LN386)

- As built (changed from the first answer, so A's advance.ts keeps compiling until the checker merges): `latestCopy`
  stays the stops' copies (a stop page reads it). The newest playable copy of every kind is
  `newestPlayable(runDir): Playable | null` (run/play-copy.ts), newest `built` first: a stage end's stop copy
  (`stops/<n>/copy.json`, `made: "stage-end"`), a copy registered from a commit or a tag, a copy kept before a send-back
  (both `runs/<game>/copies/<commit12>.json`, `made: "registered" | "kept"`).
- B owns the whole "Play now" line: `playNowLine(dir: string, repo: string, game: string, now: string): string` from
  run/play-copy.ts (it names the copy, its kind, its commit and how old it is, and says when its build is not on this
  machine). Checker: advance.ts deletes its own `playNowLine`, imports B's and passes `now` (writeStatus has it);
  `test/hz-play-now.test.ts` then imports it from run/play-copy.ts with a `now`.
- `keepPlayable(a: { repo: string; game: string; runDir: string; why: string; now: string }): Promise<{ copy: Playable | null; lines: readonly string[] }>`
  from run/play-copy.ts: the newest copy with no build when one is on this machine; else, when the trunk's head holds a
  client, a copy of it built in a scratch checkout beside the game's lanes (never a lane) and kept; else none, with a
  line. A calls it from cmd/back.ts and where the runner itself steps back over a stage that holds a client, and prints
  `lines`. It can take minutes (an install and a build) when it builds.

## Progress

- (start) Read brief 5.46/5.47, HZ notes, carry.ts, measured.ts, state.ts afterGate/endCarried, verdict.ts,
  registry.ts, types.ts, play-copy.ts, cmd/play.ts, stage.ts copyInLane, advance.ts playNowLine. Interfaces answered.
- (holding fact, commits 2ad01fce4..) Every check states `holds`; the registry refuses one that does not, or that holds
  for a clause LN385 does not name. 64 gates held a stage before; 12 checks hold now, 6 only on named fault codes
  (255 stage-check pairs to 44). New plants: audio.bed-not-cc0, content.census-crash, screen.whole-no-ending.
  `content.map-made` holds nothing: core's map walk joins every stop by construction, and no rules can plant a stranded
  stop, so a holding fact on it could not be shown by a plant. Tests green on the box: ia-holds, registry, audio-check,
  one-head, fight-ends, stop-page, verdict, fire-census, card-words; harness typecheck clean.
- (play side, commits up to the kept copy's scratch fix) `newestPlayable`, `playNowLine`, `keepCopy`, `keepPlayable` in
  run/play-copy.ts; `pnpm yard play --game <id> --register <ref>`; `yard play` serves the newest copy without reading
  the trunk's manifest; the stop page check reads a recorded copy whatever the trunk holds. test/stage/ia-play.test.ts
  5 of 5 on the box. A scratch checkout goes by its folder and `git worktree prune`: the runner's git refuses
  `worktree remove --force`.
- Next: ledger check and suites on the box, merge origin/yard-trunk, `pnpm game --game four-dollars`, the trace gate.

## Rows (proposed to A and the checker)

Bound at the merge as HZ bound its rows (`pnpm yard note --game <any> --bind <row> --held "..."`, once, from the
trunk's yard/). B proposes, A says if it wants LN385 on its own file instead:
- LN385: `default:harness/checks/registry.ts | example:every check states whether its failure holds a stage, read from the registry, and a holding one names the clause of LN385 it falls under (12 of 114 hold); a failure that holds opens fix rounds as before, every other gets one fix round and is carried to the stage that owns it (harness/test/ia-holds.test.ts, harness/test/ia-rounds.test.ts)`
- LN386: `default:harness/run/play-copy.ts | example:a game's newest playable copy (a stop's, one registered from a commit or a tag, one kept before a send-back) is served by pnpm yard play and named first on STATUS.md with which build it is and how old, whatever the trunk holds (harness/test/stage/ia-play.test.ts)`
- LN384: A's.
