# HG-B's tools

Run from `yard/`. None writes the repository but `plants.py` and `try-plant.py`, which put back each file they change.
The report is `yard/notes/harness-HG-b.md`; the progress notes `yard/notes/harness-HG-b.notes.md`.

- `plants.py [name ...]` with `plants.json`: each plant takes one of HG-B's holds, members or fixes out of the code (one
  text replacement in one file), runs the tests that should hold it, and expects them to fail. Suites: the root tests,
  the harness's, the screen checks', the shell's, and the shell's browser specs (run from `packages/shell/gfx` on
  `YARD_GFX_PORT=4891`). Never stop it mid-plant: the file's copy stays beside it as `<file>.hgb-plant`.
- `try-plant.py <file> <old> <new> -- <command ...>`: one plant, any command.
- `gate-delve.ts`: `mechanic.contract` on the second game as it stands, and with its risk module given a cleared-room
  say that writes the defining module's state only while it has something told or owed. `COUNT_ONLY=1` writes nothing
  and counts the say's calls over the whole probe, and those with something told or owed (the gate's reach).

The first game's text digest and trace were read with the X4c check's `x4c-check-tools/text-shard.ts` and
`trace-shard.ts`, one process each, at a snapshot of each build (`git archive` into the scratchpad with the worktree's
`node_modules` linked).
