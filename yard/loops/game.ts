// `pnpm game`: the gameplay loop, run after every change (BRIEF 5.6). Owned by the gameplay side (README.md).
// A skeleton until its builder fills it: it says what it will do and fails, so nothing mistakes it for a pass.

console.error(`pnpm game: not built yet. It will, with no browser and without building or testing the client:
  - typecheck the gameplay packages (core, mechanics, content-noir, protocol, sim, players, wiki) and compile the
    client (tsc -p packages/client), so a protocol change never leaves the trunk uncompiled;
  - run the fast unit tests of those packages and the content's lints;
  - check the rules' text (wiki:check) and play the text game's examples;
  fast enough to run after every change. The slow tests that play whole runs are pnpm game:soak.`);
process.exit(1);
