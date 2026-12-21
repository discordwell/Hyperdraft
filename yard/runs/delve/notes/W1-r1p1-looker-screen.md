# W1 r1 p1 looker-screen notes

Lens: the built wiki at every size of SIZE_GRID (1024x768, 1280x720, 1440x900, 1920x1080, 2560x1440), every control and state.
Lane: words, head 39eac48e9c; wiki data uncommitted in yard/games/delve/wiki/.

## Progress
- Read worker.md, brief, late notes (255 rows LN1..LN689; LN34 is the one row placed at W1), p0 solo report.
- Built the wiki into my scratch (`pnpm wiki:build --game delve --out <scratch>/site`): exit 0, 13 own checks ok, 313 pages.
- Browser: the lane's Playwright wants headless shell 1254, the machine has 1260; the probe passes executablePath. Browser jobs run under `node packages/lock/bin/lock.ts --browser`.
- Sweep of all 313 pages x 5 sizes running (measure: h-overflow, smallest text vs screen.text-floor, broken images, overlaps in grid/flex boxes, dead tip keys).
- Seen in markup so far: the King's moves name his helpers' items ("the King's horn", "the bucket ...") as plain text with no link or tip to flags.html (LN496); Call the Rows' chip row shows only Rise 4 for a move dealing 19 twice and calling a miner.
