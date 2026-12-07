# N5 notes: intake, the stop page, the restart job

2026-12-07. Builder's working notes for BUILD.md wave 4, row N5. Appended as I go.

## Start

- Read: worker.md, BUILD.md 0 and N5's row, DESIGN 1 (1.1 to 1.5), 2.1, 2.2, 2.8 (restart job), 5.6, 10,
  BRIEF 5.10 to 5.15, wave records 1a, 2a, 3a. No `notes/owner-late-notes.md` at the start.
- Paths: harness/intake/**, harness/stop/**, harness/cmd/{go,direction,stop,restart}.ts and tests beside them.
- What the trunk already gives me: `leaveStop` in run/state.ts (for `go`), `writePage` in advance.ts (writes
  stops/<n>/page.md, "N5 renders the whole page"), `marksPage` in ledger/render.ts, late notes in
  brief/late-notes.ts, decisions.tsv and journal.jsonl readers, `run.json.restartJob` (STATUS.md reads it).
- Pending on N5 in rows.json: L63 (`yard go`: unanswered questions take their default) and L138 (`yard
  direction`: the asked step and one beyond).

## Choices

- The judge (the model) sits behind `Judge`. The real one is a command fed the prompt (the coordinating session
  can also hand in its own reading as a file). Tests use recorded readings only; no model call runs in a test.
- Intake's code owns the table of DESIGN 1.5: binding and holder follow from the mark. The judge owns the mark.
  Code never re-marks; where the remark's own words carry a hedge and the judge read it as kept, intake keeps the
  judge's reading and writes the other reading on the row (`otherReading`), so it heads the marks page.
- The stage binding of brief-held rows lives in `harness/intake/carry.json` (row id to stage ids, or "every").
  rows.json and schema.ts are check files outside N5's paths; generate.ts gets a two-line edit to read it.

## Progress (12:00)

- Written: intake/{types,rules,judge,fixtures,intake,apply,cli,carry,direction,integrate}.ts, intake/carry.json,
  stop/{read,page,write,restart}.ts, cmd/{go,direction,stop,restart}.ts.
- Tests so far: intake.test.ts 18 pass (careful judge passes all four fixtures, the first game's readings fail
  each), page.test.ts 9 pass, go.test.ts 6 pass.
- Seen: another builder (N6) is editing advance.ts, generate.ts, head.md, late-notes.ts, guard, lanes, stage right
  now. My edits' anchors in generate.ts and advance.ts are lines N6 does not touch (checked their diff, read only).
  `tsc -p harness` shows errors only in N6's files (AdvanceOptions.repo), none in mine.
- The Apple plist DOCTYPE line carried a host name: removed (launchd reads the file without it).

## Progress (12:05)

- Bug of my own, caught by a test and given a regression test: integrate.ts marked a file as edited by a marker
  string, and the ledger check's marker ("no stage of graph.ts`") was already in an old line, so `apply` would have
  skipped the edit and `check` called it done. Now a file counts as edited only when every edit's new text is in it.
- The advance edit called the async writeStopPage without await; tsc on a mirror with the edits caught it (planted
  back, the mirror check reports TS2339). Fixed.
- The page drew "not reached yet" when advance writes it (T8 gating, stop not yet reached): now "waiting for you".
- Looked at the page in a headless browser (light, dark, 390 px): no horizontal scroll; tiles, a picture strip,
  then the parts of 1.3. The † table folds shut with its count; the marks page draws each row as "Read as" does.
- All N5 tests: 56 pass in about 2 s. tsc -p harness: 0 errors (26 of my files in the program).

## Finish (12:10)

- Real bug found by a test, fixed, with its test as the regression: `jsonIn` opened a `claude -p --output-format
  json` wrapper only when the outer text failed to parse, and that wrapper always parses, so the command judge read
  the wrapper as the reading ("the reading has no remarks").
- My plants: spoilers drawn open (caught by "folds every spoiler shut"); an example given a gate when the judge names
  a gate kind (caught by two tests of the 1.5 table, and `intake()` would throw on it). Both restored.
- BUILD.md N5's check: all four lines pass (59 tests, about 2.5 s). integrate.ts check: no file carries N5's edits
  yet (the integrator applies them). tsc -p harness: 0 errors. Nothing installed under ~/Library/LaunchAgents by me;
  the yard file there is the browser guard from 12-05. No process or temp folder left.
- Not run: the dry run with the advance edit applied (N6 is rewriting advance.ts and the dry run right now), pnpm game
  as a whole, any real model call, any real install of the restart job. No sim and no lab pass was needed.
- No notes/owner-late-notes.md at the start or the finish.
