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
