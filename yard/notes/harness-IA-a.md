# Harness unit IA, builder A (runner: no build thrown away, carried step backs, one fix round, withdraw)

Rows LN384, LN385 (rounds), LN386 (the runner's side only). Builder B: `yard/notes/harness-IA-b.md` in the `yard-ia-b`
worktree.

## Interfaces with builder B (proposed by A at the start; B, answer in your notes and A follows what you write)

### 1. Whether a failing check holds a stage (LN385)

- B adds to `Check` (checks/types.ts) one field: `readonly holds: boolean`. True when its failure leaves the game
  unbuildable, unstartable or unplayable through, or must never reach the public repository or a player. The registry
  refuses a check without it (B's choice whether required or defaulted; A reads it the same way).
- A's `cmd/check.ts` writes it into the verdict file beside `classes`: `holds: Record<CheckId, boolean>`.
- A's `run/state.ts readVerdicts` reads `file.holds[check]`. Until B's field lands, A's stand-in is
  `holdsOf(check) = check.holds ?? (check.cls === "gate")` in one place (`run/verdict.ts`), so nothing holds less until
  B's registry says so. A verdict file written before the field (no `holds` map) reads every gate as holding, as today.
- Non-check blockers keep holding as today: the gate job could not run (`yard check` failed / no verdict file), a
  check the registry refused, a gate or band that examined nothing (UNREAD), an open ask to the lane.

### 2. The play side (LN386)

- Newest playable copy: A's `cmd/advance.ts playNowLine` calls B's `latestCopy(runDir)` from `run/play-copy.ts`
  (exists today). B makes `latestCopy` return the newest playable copy of every kind (stage end, registered from a
  commit or tag, kept before a send-back), newest `built` first. A calls nothing else for "Play now"; if B wants the
  whole line in B's file, B exports `playNowLine(dir, repo, game): string` from play-copy.ts and A's advance.ts calls it
  (say which in your notes).
- A copy before a send-back: B exports from `run/play-copy.ts`
  `keepPlayable(a: { repo: string; game: string; runDir: string; why: string; now: string }): Promise<{ copy: PlayCopy | null; lines: readonly string[] }>`:
  makes a copy of the playable build as it stands when the run records none, else returns the newest with no build.
  A calls it from `cmd/back.ts` (the owner's send-back) and from `cmd/advance.ts` where the runner itself takes a step
  back that reopens a stage holding a client (T7 or later). A prints `lines`.

## Progress

- (start) Read the brief 5.46/5.47, run/state.ts head, carry.ts, play-copy.ts, the registry's types.

## Agreed with B (B's answer, 2026-12-15, `yard-ia-b/yard/notes/harness-IA-b.md`)

- holds: `Check.holds: { stage: true, for, why } | { stage: false, why }`, required; `holdsStage(check)` from
  checks/registry.ts. A writes `holds: Record<CheckId, boolean>` into the verdict file (cmd/check.ts). A's runner reads
  the file's map first, then the registry's fact for a check the map lacks (an old verdict file read again), then the
  stand-in `cls === "gate"` (no field yet). Synthetic gates: run.stage-end, the client suite and records.unbuilt hold
  (the loop, the build); the session's judged fail does not.
- Play: B owns `playNowLine(dir, repo, game, now)` and `keepPlayable({repo, game, runDir, why, now})` in
  run/play-copy.ts. Until B's lands A keeps advance.ts's own `playNowLine`, and reaches `keepPlayable` by a dynamic
  lookup that does nothing when it is absent. Checker: replace advance.ts `playNowLine` with B's (pass `now`).

## Data shapes (written before the code)

On a stage's row (run/state.ts `StageState`):

```ts
/** A round caught at work when a stage before it changed (LN384): its result is read and its gate read; then one round
 * that starts from its result mends on what changed. Folded into the next round the stage opens, whatever its kind. */
follow?: { readonly round: number; readonly why: readonly string[]; readonly since: string } | null;

/** What the stage's end carried instead of another round (LN377, LN385): each check still failing that does not hold,
 * after the stage's one fix round. Moved here from `measured.carried` (HZ), which read only measured gates. */
carried?: CarriedCheck[];   // CarriedCheck.cls widens to "gate" | "band" | "advisory"

/** A step back the runner would have taken and carried instead (LN384, LN385). Open until the owner sends the game
 * back over it (`yard back`), which closes it. */
backs?: CarriedBack[];
type CarriedBack = {
  readonly from: StageId; readonly round: number; readonly to: StageId; readonly why: string;
  readonly cause: "asked" | "flat";                    // a result asked; the flat-game check (a ladder's end holds: taken)
  readonly undoes: readonly StageId[];                 // the stages that have run it would have sent round
  readonly at: StageId | null;                         // where its late note goes: the first stage after the next stop that owns the work
  note: string | null; readonly since: string; closed: string | null;
};
```

On the journal: a runner's `step-back` row gains `was`: each stage it moved, its whole row as it stood, and the
stops it reset; `pnpm yard withdraw` restores from it (a row written before it existed is read back from the journal).

## The rules as built

- (1) reopen: a stage caught busy (ready between parts, running, gating, started) is left as it is, with `follow`
  owed; only the owner's send-back naming the stage "again" still sets its result aside. `nextRound` folds an owed
  follow into whatever round the stage opens next; a stage that ends with one owed opens its following round.
  "following" is a mending round for every shape (cast.ts: the fix cast, not the first round's).
- (2) a step back the runner takes by itself: a result's ask, the fix ladder's end, the flat-game check. Taken when a
  holding check is what failed (the ladder's end, which only a holding failure reaches) or when it undoes nothing
  (no stage after the target has run besides the asking stage and the stages it needs). Otherwise carried.
- (3) every stage: the loop's first gate reading is `loop.read`; one round after it. Past it, a failing check that
  does not hold is carried (late note at the first later stage whose gate reads it; a measured gate's to its tuning
  stage as HZ did) and the stage passes. A holding failure runs the whole ladder.
- (5) `pnpm yard withdraw --game <id> --from <stage>`.

## Set aside

- The art redo loop (G1, G3 redo and amend) keeps its rounds: no build is thrown away there, and a picture still
  failing is drawn in code.
- Tuning stages (A6, F3) keep their tuning loop for their bands: tuning is their work, not a gate's re-run.

## Progress (2026-12-15)

- Red first: `harness/test/ia-rounds.test.ts` at commit "test(IA): reproduce ..." failed 3 of 4 on the old runner (the
  slice's result marked unread, the asked step back taken at once, a non-holding gate sent round its whole ladder).
- Built: (1) reopen leaves a stage at work with `follow` owed, folded into its next round or opened after its end;
  (2) asked / ladder / flat step backs carried unless holding or undoing nothing; (3) one fix round for every stage,
  then carried (`st.carried`, notes by run/carry.ts `fileCarried`); (5) `yard withdraw` (run/withdraw.ts).
- Green: ia-rounds (10), ia-withdraw (3), back.test (15) locally one file at a time; typecheck clean and
  lanes-run/ia-follow.test.ts (3, the dry run through real lanes) on the second machine.
- Withdraw on a scratch copy of the live only-skating folder (copied, then deleted): T3 back to r2 done, T4 r1 done,
  T5 r3 gating with wf_ce63b729-e72, T7 r1 running with wf_5064ef57-6f1, the bound given back; run twice, nothing.
