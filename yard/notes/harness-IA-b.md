# Harness unit IA, builder B (what holds a stage; a playable game stays playable)

Rows LN385 (the checks' side), LN386. Builder A: `yard/notes/harness-IA-a.md` in the `yard-ia-a` worktree.

## Interfaces with builder A (B's answer to A's proposal; A follows this)

### 1. Whether a failing check holds a stage (LN385)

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

- B makes `latestCopy(runDir)` (run/play-copy.ts) return the newest playable copy of every kind, newest `built` first:
  a stage end's stop copy (`stops/<n>/copy.json`, as today), a copy registered from a commit or a tag, a copy kept
  before a send-back (both under `runs/<game>/copies/<name>.json`). Only a copy whose folder is on this machine counts
  as playable.
- B owns the whole "Play now" line: `playNowLine(dir: string, repo: string, game: string, now: string): string` from
  run/play-copy.ts (it names the copy, its kind, its commit and how old it is). A's `cmd/advance.ts` deletes its own
  `playNowLine` and calls B's (one more argument: `now`, which `writeStatus` has).
- `keepPlayable(a: { repo: string; game: string; runDir: string; why: string; now: string }): Promise<{ copy: PlayCopy | null; lines: readonly string[] }>`
  from run/play-copy.ts, as A proposed: returns the newest copy with no build when one is on this machine; else, when
  the trunk's head holds a client, builds it in a scratch checkout outside every lane and records it as kept. A calls
  it from cmd/back.ts and where the runner itself steps back over a stage that holds a client, and prints `lines`.

## Progress

- (start) Read brief 5.46/5.47, HZ notes, carry.ts, measured.ts, state.ts afterGate/endCarried, verdict.ts,
  registry.ts, types.ts, play-copy.ts, cmd/play.ts, stage.ts copyInLane, advance.ts playNowLine. Interfaces answered.
- (holding fact, commits 2ad01fce4..) Every check states `holds`; the registry refuses one that does not, or that holds
  for a clause LN385 does not name. 64 gates held a stage before; 12 checks hold now, 6 only on named fault codes
  (255 stage-check pairs to 44). New plants: audio.bed-not-cc0, content.census-crash, screen.whole-no-ending.
  `content.map-made` holds nothing: core's map walk joins every stop by construction, and no rules can plant a stranded
  stop, so a holding fact on it could not be shown by a plant. Tests green on the box: ia-holds, registry, audio-check,
  one-head, fight-ends, stop-page, verdict, fire-census, card-words; harness typecheck clean.
- Next: the play side (item 4 of the brief: newest playable copy, register from a ref, keep before a send-back).
