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
