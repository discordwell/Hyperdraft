# The HE check's tools

Each ran from my scratch folder against a `git clone --shared` of `yard-he`, sparse to `yard`, `docs/yard` and
`scripts/roguelike`. Their results are in `../harness-HE-check.md` and `../he-check.notes.md`.

- `plants.mjs <yard> [id...]`: the planted fixture games: copies of a fixture `quill` (the scaffold's pack on a copy of
  the client template, `yard/games/quill/`, with an intro of its own and a `plant.ts` its `index.tsx` imports), each of
  whose client lays one fault on every page.
- `facts-all.sh <yard> <game>...`: build, the facts step, and G4's gate on each.
- `readers-twice.sh <yard> <question> <game>...`: the reader stage twice, the answers of the first set aside, and the
  question's gate after each. `tally.ts` grades each run's answers page by page as the gate does.
- `stale.sh <yard>`: a game read, then its hand filtered dark, rebuilt, recorded and read again.
- `forge.sh <yard> <game> <logs>`: answers put into a game's folder by hand, and the gate after each.
- `jobplant.ts` and `jobgate.sh`: a one-head job's chunks laid as a stopped start leaves them (each step's result by the
  real step runner on a stand-in command), the real `pnpm yard job` folding them, and the stage's real gate.
- `ask.ts`, `shot.ts`: one question of one picture through the stage's own call; one frame photographed as the camera
  does.
- `walk-setup.sh`, `walk-drive.ts`, `walk-state-after-stop1.mjs`: the walk after the first stop on sparse lanes (the HC
  and HD checks' driver), with finals named by the art catalog, the game's own intro, and with `DRY_REAL_WORK=1` the
  graphics lane's real work at G4, F1, J1 and F6 (gfx, gfx:input, full, the reader stage for the first look and the
  intro). The fixture is `wick`: `yard new` refuses `fx`, which the shell already says.
- The setup needs a `gitconfig` beside it naming a user (the walk's commits are its own).
