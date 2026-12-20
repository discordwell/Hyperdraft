# G2 r1 p0, unit-5-history: notes

Unit `history` of the architect's plan. Paths: `yard/games/beast/client/history.tsx`, `client/slice.tsx`,
`client/cover.tsx`, `client/test/history.test.tsx`, `client/test/cover-still.test.tsx`.

- Read worker.md, the brief, the architect's report, and `run/late-notes.md` (LN6 to LN416, S1-Q1, S1-Q2). None of
  the rows names run history or the book; the ones that bind this unit: LN193/LN200 (no new flat picture), LN172
  (no count on these pages that cannot be explained), L60/L108 (few words), B5.4 (a tip on every control).
- Read the contract (shape.tsx G2 section, slice.tsx wiring, the history.tsx stub, cover.tsx, the shell's Slice.device
  in store.ts). Probe: a pack plan is 4.2 KB in full (28 stops, 40 paths), so a kept plan drops `says`/`pays` (about
  half). An ended won state's block holds the boss's cell (the run close runs), a lost one's block what was caught.
- The observation carries no run seed (core RunView has none, ShellState none): `PastVideo.seed` cannot be read in
  `onStep`. Ask for `BeastObs.seed` in the report (engine.tsx is unit fixtures'); until then the video writes -1.
- A step that ends an act or the run reveals (engine `undoable` false), so plans and videos are never undone.
- Design: list newest first, each video a button (thumbnail = its last picture, #n, result, setting); one video = its
  plans as act tabs (only with two or more), the plan drawn with no stop/path attributes, chalk route and door
  marks; the book = a file card a kind (picture, name, class mark, moves as hit chips with the move's name in the tip).
- Built history.tsx (bodies, `readPlan`/`readPlans`, `PastPlan`, `Videos`, `Book`, `movesOf`, `SEED_UNREAD`),
  cover.tsx (PAST VIDEOS, THE BOOK, each only when the device holds something), slice.tsx (`kept.read` through
  `readPlans`). `historyOf` takes `Finished` (a state, or `{ state, plans }`), so the frames can pass Acts 1 and 2's plans.
- Tests: test/history.test.tsx (17), test/cover-still.test.tsx (+2). Both green; client and test tsc clean on my files.
  Neighbour tests (rest-seen, engine, tips, words, run-pages) pass. Full suite less sweep-sample: 387/389, the two
  failures are the frames unit's Act 2 moment under no-held-door, not these files.
- Looked at the drawers in a browser (static pages from scratch, the browser slot): list, one video, a walked plan, the
  book, the cover at 1024x768 and 1280x720; nothing past the window. The back control became an arrow so the header
  fits the drawer's column on one line; the walked-past arrow stands on the side toward the sheet's middle.
