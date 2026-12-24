# lookback: "Why did I lose?" in Pelagic (branch pelagic/lookback, ~/wt/lookback, from 256ba2851c)

- 05:4x started. Read: docs/yard/shell/looking-back.md, packages/lookback, packages/shell/src/lookback, our engine.
- THE SHAPE: our page's keys are not a player's steps. END TURN's key holds every order (`endTurn:3:s,5:g>h`), orders are keys of the
  page's own, orders carry over from turn to turn, and `pack.enter` drops them. So the fight is looked back on by a small engine of our
  hooks: the page's fight made this engine's, and the turn to show made the page's.
- Tools: ~/coordinator/lookback-tools (run.sh SCRIPT ARGS: on the worker). player.ts: one player beside another on paired seeds.
