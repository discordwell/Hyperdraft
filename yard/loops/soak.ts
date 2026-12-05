// `pnpm game:soak`: the gameplay loop's slow tier, run before a step is called done (BRIEF 5.6). Owned by the
// gameplay side (README.md). A skeleton until its builder fills it: it says what it will do and fails.

console.error(`pnpm game:soak: not built yet. It will, with no browser:
  - run the slow tests that play whole runs (the simulated players' runs, the sims' ladders and fight logs, the
    content's whole-run checks), moved here from pnpm game with the reason for each;
  - before a step is called done, never after every change.`);
process.exit(1);
