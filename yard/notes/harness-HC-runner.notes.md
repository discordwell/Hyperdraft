# Harness HC, the runner, the graph and the jobs: running notes

Appended as I go. Continue from here if this file exists.

## 2026-12-08, start

- Read worker.md, the referee's report (stage-texts-referee.md) and stage-texts.notes.md. No notes file existed.
- Asks this unit closes: 1 (jobs), 2 and 3 (lanes), 4 and 10 and 5 (graph), the machine-fault halt, 9 (blind pair),
  the disk recheck at art launch, 12 (small ones).

## Item 2, lanes: done (b6b3b40d)

- lanes.ts: graphics gets `<game>/client/**`; harness gets `yard/packages/shell/**`.
- guard.ts: `lanesAtEnd` reads the manifest's lanes at the head (end) and the worktree (checkpoint) as well as at the
  base, keeping only additions inside the game's own folder.
- asks.ts: an ask may carry `path`; head.md's ask line names it, and says the shell is the harness's.
- The scaffold's brief table has a `client/` row. The manifest's `lanes` do not repeat `client/**`: lanes.ts gives it
  to every game, including the two made before.
- Tests: stage.test.ts "a game's client and the shell" (2), asks.test.ts "an ask that names a file".
