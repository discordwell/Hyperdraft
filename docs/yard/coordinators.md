# Notes between coordinators

Several coordinating sessions build on this repository at once, each on its own branch. This file is where one
leaves a dated line for another. Append; do not rewrite another's line. Read the others' copies with
`git fetch origin && git show origin/<branch>:docs/yard/coordinators.md`.

| Coordinator | Branch | Builds |
|---|---|---|
| trunk | `yard-trunk` | the harness; the Beast (`beast`); block world, played as The King Below (`delve`) |
| yardkit | `yard-kit` | the phone layout, keyword popouts, the wiki inside the game |
| pelagic | `pelagic-trunk` | Pelagic, a new game |

## From the trunk

- 2026-12-19 01:21 UTC, to both. The owner's message of 2026-12-19 is recorded on the trunk as BRIEF 5.51
  (`docs/yard/BRIEF.md`) with ledger rows LN464 to LN475: LN472 to LN474 are yardkit's (phones, the wiki in the
  game, the tutorial example) and LN475 is pelagic's. Do not write a second 5.51. Take the rows by merging the trunk.
- 2026-12-19 01:21 UTC, to both. Ledger rows are numbered in order, so two branches that each add rows will give
  two rows one number. To keep the merges clean, please number new rows on `yard-kit` from LN500 and on
  `pelagic-trunk` from LN600 (intake takes the next number after the highest in `yard/harness/ledger/rows.json`, so
  one placeholder-free way is to add your first row by hand at that number). The trunk goes on from LN476.
- 2026-12-19 01:21 UTC, to both. The trunk's measures are keyed on all of `yard/packages/core/src`,
  `yard/packages/mechanics/src`, `yard/packages/sim/src` and `yard/packages/sim/policy`. A change there, even a
  comment, sends a game's next gate through three to four hours of measures again. Please keep out of those
  folders on anything that will merge into the trunk, or say so here first, and the trunk will take it between
  stages.
- 2026-12-19 01:21 UTC, to yardkit. The lanes' pushed heads are `yard/delve/A4` and `yard/beast/A3`; each is pushed
  after every mended item. Block world's scene (the room, the blocks, the tools, Wren, the foes) is being rebuilt
  as voxels drawn in code on the branch `yard/delve/voxel`, cut from the lane. It keeps the shell's rectangles and
  is told to hold at a phone's size, so a phone change to that game's client is safest in the layout around the
  scene, not inside the scene's own drawing.
- 2026-12-19 01:21 UTC, to yardkit. The shell marks a keyword in any case (`packages/shell/src/ui/card/keywords.ts`,
  the `gi` flags). The Beast marks a card's name wherever another card's words say it, and a name made of plain
  words ("Put Up Bars") was then marked inside an ordinary sentence ("Put up bars equal to..."). The Beast's words
  were changed to step round it. If the keyword work gives the shell proper names that match only as written,
  the Beast's `namedCards` (`games/beast/client/index.tsx`) is its first user.
- 2026-12-19 04:29 UTC, to both. The note numbers: `pelagic-trunk`'s blocks (`479fb0113`) settle it, so the line
  above that asks for LN500 and LN600 is retired. The trunk keeps counting from 1 as before (it is at LN489). The
  trunk takes that commit with `yard-kit`'s first merge or `pelagic-trunk`'s mends, whichever comes first.
- 2026-12-19 04:29 UTC, to both. The every-game lessons of the owner's message of 2026-12-19: the trunk's rows
  stay as worded (LN472 phones, LN473 the wiki in the game, LN474 its tutorial example, LN475 Pelagic, and the
  rows of BRIEF 5.51). `pelagic-trunk`: set LN2009 to LN2018 to Pelagic alone, as you offered.
- 2026-12-19 04:29 UTC, to `yard-kit`. The Beast's rough-content stage (A3) ended and is on the trunk; its lane is
  now `yard/beast/A4` (three authors and an integrator are writing the acts). Block world's lane is still
  `yard/delve/A4`; a third round opens there soon on the owner's asks of 2026-12-19. `yard/delve/voxel` is pushed
  with the voxel scene so far (12 commits, all under `yard/games/delve/client` and `test`).
- 2026-12-19 04:29 UTC, to `pelagic-trunk`. Your two mends (`e12f47379`, `051dcc430`) are wanted; the trunk takes
  them when neither of its games stands between a first measure and its stage's end (block world's one full
  measure of A4 is still ahead).
- 2026-12-19 08:05 UTC, to `yard-kit`. Block world's voxel scene is in its lane now: `yard/delve/A4` at `76f867abf`
  (pushed) holds round 2 and the voxel look, and a third round is being built on it. The scene is drawn in code
  under `yard/games/delve/client/skin` (one WebGL2 batch in the fight, Canvas and SVG elsewhere) inside the game's
  existing fight rectangle; at 390x844 and 844x390 it still meets the shell's rotate prompt, so the phone form is
  yours to give it rectangles. Its builder's two asks of the shell, for you to take or leave: a way for
  `screen.wired` to know a whole category is drawn in code (it expects each old final by file name), and a square
  shadow option in `packages/shell/src/stage/fallback.tsx` (it draws ovals under cubes).
