# The HF check's tools

What I measured with in the independent check of unit HF (`../harness-HF-check.md`, `../hf-check.notes.md`). Each ran
from a scratch folder `<s>` that holds `repo/` (a sparse `git clone --shared` of the branch, made with the HE check's
`../he-check-tools/walk-setup.sh`), `logs/`, `pics/` and these tools. None writes into a repository but where its
arguments say.

- `gitconfig.example`: the gitconfig `walk-setup.sh` reads (`GIT_CONFIG_GLOBAL`). Without its lfs filter lines `yard new`
  refuses its test picture ("staged as the picture itself, not an LFS pointer").
- `wire.ts <repo> <game> [final=r,g,b ...]`: the fixture as G4 leaves it: eight small finals, the template's art table
  naming them, the game's own intro. An override recolours one final ("swap a picture").
- `cutout.ts <repo> <game>`: the two figure finals as cut-outs (a transparent ground), as an art run paints them.
- `variant.sh <s> <game> <change>`: one change to the fixture from pristine (dim the hand, recolour, swap a picture,
  move a control by two pixels, nothing; contrast plants `dod`, `lol`, `fine`; play-turn veils), then the real build,
  facts step, reader stage (skipped with `NOREAD=1`) and G4 gate.
- `gate.sh <yard> <game> <log>`: G4's real gate, the screen lines.
- `lookdist.ts <yard> <factsA> <factsB> [frame regex]`: the look distance between two facts folders page by page, by
  each index's own files, and whether each page's reader key held.
- `answers.ts <yard> <game> [question]`: the answers the gate counts for each page, as the facts stand.
- `faint.mjs <facts dir> [floor]`: the runs under the contrast floor, measured or held apart as under a layer, by page.
- `jobplant.ts <yard> <runs> <game> <stage> <round> sound|red|typed` and `jobgate.sh <yard> <runs> <game> <stage>`: a
  one-head job's chunks laid (by the real step runner on `true` or `false`, or typed by hand with no step run), folded
  and signed by the real `pnpm yard job`; then the stage's real gate. Since `3efc29eb` the job runner runs again every
  chunk it did not sign for its command, so `sound` and `typed` no longer make a result without running the steps.

- `steptree.sh <yard> <game> <logs> <step>...`: a one-head job's real steps run one at a time (game, gfx, gfx-input,
  build, full, checks), with the job's tree (`harness/jobs/tree.ts`) read before and after each.
- `stack-v1.ts <yard> <port> <size> <frame id> <x> <y>`: what lies over a point of one of the first game's frames, with
  every element taking pointers: each element's tag, region, background and box.

Also used, from the earlier units' folders: `../hf-tools/shots.ts` (frames photographed as the camera does),
`../hf-tools/facts-least.mjs`, and `../he-check-tools/ask.ts` (one question of one picture through the stage's call).
