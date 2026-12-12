# Harness unit HU, builder A: progress notes

Goal: the next game's screen stage takes about three rounds, and its stop can be played and read by eye. Builder A
owns the runner and the stop: (1) a play copy left at a stage that ends before a stop, served from the trunk's
checkout; (2) the stop page's first screen for an owner with five minutes; (3) an unstated shrink asked for at once,
never a round; (4) a regate that never reads a stale record as new; (5) asks T7-input-port, T7-browser-slot,
T7-cold-read-seat-2; (6) why delve's T7 took eleven rounds.

## Log

- 2026-12-11: read worker.md, HT report and HT check whole. No earlier notes; starting fresh.

## Item 1 design (2026-12-11)

Data shape, named first:
- `PlayCopy` (harness/run/play-copy.ts), recorded in `runs/<game>/stops/<n>/copy.json` (tracked, a few hundred bytes):
  game, stop, stage (whose end built it), commit (the merged head), lane (kind, never a folder: the run folder is
  tracked and public), built (time), folder (`play/<game>/stop-<n>`, from the repository's shared git folder), bytes,
  imports (the repository folders outside yard/ and docs/yard/ its client imports, read from its module graph).
- The build itself: `<git common dir>/yard/play/<game>/stop-<n>/`, untracked. Why: delve's dist is 62 MB (measured
  in the shared graphics lane), the first game's 45 to 91 MB (DESIGN 2.4); tracked, each stop would stay in a public
  repository's history for good. One a game a stop, replaced when remade: at most three a game.
- `play.json` inside the build folder: the game as the play page lists it (name, variants, inTuning), written from the
  manifest and the pack at the commit, so the server imports no client code.
- Which stage makes one: graph-derived (`stopAfter`): a stage some page stage needs (T7, J1, F7).
- Where: `stage end`'s step 4, in the stage's lane at the merged head, before the lanes move on; the lane that holds
  the graphics cones (else the primary, its cones widened by holdCones' rule for the graphics lane).
- Cones: a static walk of the client's module graph (relative imports, import.meta.glob, json) from the lane's own
  manifest; the folders it reaches outside yard/ and docs/yard/ are what any checkout that builds the client needs.
  The end's line says whether the trunk's checkout holds them; `yard play --build` refuses a checkout that lacks one,
  with the git command that adds it.

Set aside: storing a copy per merge ("latest", DESIGN 2.4): costs a build and 62 MB at every end, no stop reads it.
Set aside: tracking the build in git LFS: the art store's token renewals and a public history of every stop's build.
