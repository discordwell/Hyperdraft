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
  (2) asked and flat-game step backs carried unless they undo nothing (a ladder's end is reached only by a holding
  failure, and is taken); (3) one fix round for every stage,
  then carried (`st.carried`, notes by run/carry.ts `fileCarried`); (5) `yard withdraw` (run/withdraw.ts).
- Green: ia-rounds (10), ia-withdraw (3), back.test (15) locally one file at a time; typecheck clean and
  lanes-run/ia-follow.test.ts (3, the dry run through real lanes) on the second machine.
- Withdraw on a scratch copy of the live only-skating folder (copied, then deleted): T3 back to r2 done, T4 r1 done,
  T5 r3 gating with wf_ce63b729-e72, T7 r1 running with wf_5064ef57-6f1, the bound given back; run twice, nothing.

# Report (builder A)

## Built, item by item

- (1) No build is thrown away. `run/state.ts`: `reopen` leaves a stage at work (ready between parts, running, gating)
  with `follow` owed and logs a `follow|...` row, never `orphan`; `nextRound` folds an owed follow into whatever round
  the stage opens next (its why says so); `followOwed` opens a following round once a stage that owes one has ended
  (cmd/advance.ts `gate` runs it after the end's carries). A stage that had finished goes round "following" (was
  "rerun"). The stage that stepped back is not "at work" (its gate was read). Only the owner's send-back naming a stage
  "again" still writes "its result will not be read". `brief/cast.ts`: "following" of every shape is the fix seats with
  the new `mend` duty (brief/roles.ts); `brief/back.ts followSection` tells the round what changed and that its own
  last result is its base. `cmd/back.ts` no longer checkpoints a following stage at work, and says it goes on.
- (2) The runner sends no game back by itself when that undoes work. `undoneBy(s, from, to)`: the stages after the
  target that have run, besides the asking stage and the stages it needs. A result's ask and the flat-game return are
  taken only when that is empty; else `carryBack` puts a `CarriedBack` on the stage's row (`backs`), the gate reads on
  as if it had not asked, `run/carry.ts fileCarried` files a late note at `backOwner` (the first stage after the next
  stop that owns the work: to T3 or a rules stage, the first later `clientFollows` stage, A1 from the theme), the stop
  page asks it (stop/read.ts `carriedBackQuestions`, first among the questions) with `pnpm yard back --game <g> --to
  <stage> --note <your row>`, STATUS.md's new "Open, carried" column and "Carried, open" section name it, page.md's open
  list too. The owner's send-back over its target closes it. A fix ladder's end is reached only by a holding failure:
  its step back is taken, and (1) keeps the work it reopens.
- (3) The rounds. Every check's failure holds or not: the verdict file's new `holds` map (cmd/check.ts writes it from
  the registry, per verdict, honouring B's `only` fault codes), else the registry now (an old file read again), else a
  gate holds. `readVerdicts` puts a non-holding gate in `soft`, a holding band in `blocking`. Every stage: `loop.read`
  is its first gate reading; at it, failures that do not hold open one round (`softRound`: the ladder's first rung
  that keeps the work, no premise, no fresh drafts), as do bands (one band round) and lookers' defects (one look round);
  past it everything that still fails and does not hold is carried (`endCarried`, `st.carried`, a note at
  `checkOwner`: the first later stage whose gate reads it; a measured gate's bands and advisories to its tuning stage
  as HZ did) and the stage passes, listed. A holding failure keeps the whole ladder. The session's judgment names gate
  words, never a holding check (`holds: false`): one round, then carried. A getting-good stage whose certificate does
  not hold gets one round, then the loop's end. A tuning stage keeps its loop and carries such gates at its end. A loop
  written before IA whose stage has run a round is past its first reading (the third game's slice at round 10).
- (4), the runner's side: `run/keep.ts keepPlayable` asks B's `keepPlayable` before the owner's send-back (cmd/back.ts)
  and after a step back the runner takes (cmd/advance.ts `gate`); nothing while B's export is absent.
- (5) `pnpm yard withdraw --game <id> --from <stage> --why "<line>" [--dry]` (cmd/withdraw.ts, run/withdraw.ts): the
  runner's last step back from the stage, restored from its journal row's new `was` (every row it moved, the stops), or
  read back from the journal for an older row; the target back to the round it passed, the stages it reopened to their
  round and status (a workflow set aside is its stage's again, its run id restored), the stepping stage at its gate,
  the bounds given back; with a repository it parks whoever holds the stepping stage's lane and gives the lane back.
  It refuses when a stage it reopened has since launched a round; the target's own launched round is set aside, said.

## Where it differs from the maintainer's shape, and why

- The asked step back is carried whatever else the gate finds; the "a failing check holds" clause applies to the fix
  ladder's end, the only step back a holding failure reaches. The maintainer's expected outcome for only-skating (its
  T5 round 3 also failed fights.every-fight-ends) needs this reading.
- "No stage after the target has run" counts neither the asking stage nor the stages it needs: otherwise every step
  back from a stage that has run would undo work, and the clause would never be true.
- A follow is folded into whatever round the stage opens next (a fix round included) instead of a separate round after
  it: one round, not two, and that round starts from its own result as a following round does.
- Look rounds and band rounds are "fix rounds" too: one each at the first reading. The art redo loop is set aside.
- Carried checks moved from `measured.carried` (HZ) to the stage's own `carried`, one list for one job; `readState`
  moves an old row's.

## For the checker

- Merge with B: replace cmd/advance.ts `playNowLine` with B's (`playNowLine(dir, repo, game, now)`, writeStatus has
  `now`); test/hz-play-now.test.ts imports it from run/play-copy.ts. run/verdict.ts `holdsStageOf(check, verdict)` is the stand-in
  for B's `holdsStage(check, verdict)` and reads `holds.only` per verdict too (B's note 1 predates that); keep one:
  cmd/check.ts and cmd/advance.ts `gateOwners` call it. test/toy.ts and
  test/dryrun/registry.ts give their checks a `holds` fact (B's shape); B's registry test of a check with none can pass
  `holds: null` to toy's `checkFiles`.
- Rows: LN384 bound in ledger/rows.json (default, harness/run/state.ts). LN385 and LN386 are B's to bind (B's notes).
  LN384's line is gone from intake/carry.json, as HZ's binding did (intake/test/apply.test.ts holds it); drop LN385's
  and LN386's there when B's binding lands.
- DESIGN 3.1 (the check record's `holds`) is B's to write.
- Claims and what holds each: a stage at work keeps its round and follows: test/ia-rounds.test.ts ("a stage caught
  running", "the round caught at work"), test/back.test.ts (two LN384 cases), test/lanes-run/ia-follow.test.ts (the
  dry run through real lanes: T7 held building while T5 fails a holding gate past its ladder and steps back to T3; T7's
  result is read, its gate read, it merges at r1, and r2 "following" launches after T4 merges again). An asked step back
  is carried: ia-rounds ("a result that asks", "a step back carried"), ia-follow (stop 1's page and STATUS.md). One fix
  round then carried: ia-rounds ("a failing check that does not hold", "a stage at work when this landed"),
  ia-follow (T3, a scripted soft gate), dryrun.test ("a judged fail opens one fix round"; ceilings). A holding failure
  keeps the ladder: ia-rounds ("one that holds"), dryrun.test ("fresh drafts start once a gate that holds"). Withdraw:
  test/ia-withdraw.test.ts (an old-format row as only-skating's, refusal, a new-format row round trip).
- Red before: ia-rounds.test.ts at its own commit failed 3 of 4 on the old runner.

## The first game's records

No file under yard/packages, yard/games, yard/loops or yard/tools differs from the trunk (`git diff --stat
origin/yard-trunk HEAD -- yard/packages yard/games yard/loops yard/tools` is empty): its trace and text digest cannot
move from this unit.

## Not built

- The art redo loop's rounds (set aside above). Prior-reading look rounds of a legacy stage are not given back.
- The withdraw does not restore lane records beyond parking the lane's holder and starting the stepping stage; a
  parked target with a process left in its lane is said, and the session stops it.
- B's play copy, registration and "Play now" line (B's).

## Live games (commands: yard/notes/harness-IA.commands.sh)

- only-skating: `pnpm yard withdraw --game only-skating --from T5 --why "..."`, then advance: T3 back to r2, T4 r1, T7
  r1 running with wf_5064ef57-6f1, T5 r3 at its gate, read in its lane under the new rules; its ask carried to A1 and
  asked on stop 1's page.
- beast: T5 r9 already passed (regate5). T7 r10 (wf_6e148294-f21) is past its first reading: read when it returns,
  passes with what does not hold carried. `pnpm yard play --game beast --register beast-v0.5` (B's) serves v0.5.
- last-train: T5 r2 past its first reading: carried and passes unless a fight never ends; T7 r1 gets one look round.
- delve: A3 r1 gets one critics-revision round for what does not hold, then carries and passes.

## Verification (second machine, at this branch's head, origin/yard-trunk merged)

- `tsc -p harness/tsconfig.json`: clean. `node harness/bin/yard.ts ledger check`: ok.
- harness/test: 664 of 671; the 7 failures are research.test.ts's python tools (no PIL, its tools' own arguments on
  the box), untouched by this unit. harness/test/stage: 95 of 97; the two failures are the bench's load-scaled budgets
  on the loaded box, and pass on this Mac alone (`-t "the bench before the loop"`, 9 of 9). harness/intake/test: 140 of
  142 then; apply.test.ts fixed since (LN384's carry line), and stop/test/story.test.ts reads the art run's pictures,
  which the box does not check out. harness/checks/story/test 56 of 56; harness/brief/test 91 of 91 (and on this Mac,
  one worker, 97 of 97).
- harness/test/dryrun: dryrun.test.ts 35 of 35 (the other four files passed in the earlier whole run).
- harness/test/lanes-run: 18 of 19 files in the whole run; back.test.ts rewritten for LN384 since, 8 of 8; ia-follow
  3 of 3, hz-rounds 3 of 3, hzck-rounds 2 of 2.
- Not run: `pnpm game --game four-dollars` (no engine, game, loop or tool file differs from the trunk).
