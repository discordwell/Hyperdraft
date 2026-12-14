# Harness unit HV, builder A: the runner

You want to one-shot these games, and you do not playtest for defects. This builder mended what made the runner stop
a stage on the harness's own gaps, or pass and fail by where it ran:

1. A play preview no longer holds a lane. `pnpm yard play` runs its server outside every checkout and returns with
   the address and the line that stops it. A preview left in a lane by hand now holds the stage's end and opens no
   round.
2. The audio gate builds a game's music where it reads it, or holds and names the command. It no longer passes in one
   checkout and fails in another.
3. A stage whose work the client follows (T4, T5, A1, A4) holds the client's folder, is told from round 1 to bring
   the client along, and its gate runs the client's tests.
4. Plan asks closed: the client's imports reach every lane; a gate that cannot read a game's declaration holds; a stop
   page asks in plain words; parts you said stand are guarded; your verdict is asked again at the next stop; later
   stages can amend the design document; agents can hold the browser slot; three research tools mended.

Not done: a process older than the round is not treated as foreign (reason below). The checks that cannot read a
game's declaration must still adopt the new verdict (builders B and C).

---

## For the checker

Branch `yard-hv-a`, cut from the trunk after HU's merge. `origin/yard-trunk` had not moved past the branch's merge
when this report was written (fetched at the end; see the suites section). Notes: `yard/notes/harness-HV-a.notes.md`.

### What was built, item by item

| Item | What | Commit |
|---|---|---|
| 1. A play preview never holds a lane (gap 2, S-play-lane) | `yard play` bundles the play server (`tools/play-server/serve.ts`, rolldown, 25 KB, Node's own modules only) to `<git common dir>/yard/play/play-server.mjs` and runs it detached, working in the folder it serves (`<git common dir>/yard/play/<game>/stop-<n>/`, or `--build`'s copy at `.../<game>/build/<checkout>/`). That folder lies outside every worktree, and the command line names only it, so `processesUnder` (cwd in a lane, or a lane in the command) never finds the server. It prints the address and `kill <pid>`, and returns. Run again, it says the same server serves. A held port gives way to a free one, which it prints. A play server whose `--dir` is outside the lane is `process.foreign`, a MACHINE_FAULTS member. It is not `statedOnly`: a stated line moves the lane's head and the hold waits for that; stopping a process moves nothing. An end refused for it alone halts with the kill line and the regate (`PROCESS_HOLD`) and opens no round. Park, drop and a start's park say the same line. A loop's and an end's reap leave it alone. T7 and J1 name `pnpm yard play` and no other way to serve | `7e23657ee` |
| 2. A build another checkout needs (G5-bed-build) | Gates that read a file a build wrote outside git: `audio.report` (G5, J1) reads built beds and downloads; it now builds the missing beds first with the table's `bedBuild` (offline from kept downloads, else online against pinned hashes), and where neither builds here it examines nothing and names the command (holds, no round); a table with no `bedBuild` fails with the field to add. A copy (`yard play --copy`) builds missing beds first. The screen gates (T7, G2, G4, J1, F1, F6) read the frame facts, sweep, whole record and screens, which `records.ts` already makes at the gate or holds naming the command (RECORDS_HOLD). `stop.page` (T8, J2, F8) reads the copy in the shared git folder and names `pnpm yard stage copy`. Shown: delve's beds 0 of 6 on the trunk, 6 of 6 in its audio lane; in this worktree with its downloads copied (read only) and `bedBuild` given, built offline in 58 s, 6 of 6 | `3de26368e` |
| 3a. A1-client-follows | `graph.ts clientFollows` on T4, T5, A1, A4; `declaredPaths` adds the client's folder; `clientAtGate` adds `run.client-suite` to the gate's verdict file as a gate; the brief's section "The game's client" and paths line; the end treats such a stage as able to write the client | `f24d392eb` |
| 3b. HU-NH1 | `holdCones` adds the folders outside the yard that the client imports (`importedBy`) in every lane, at start, gate and copy | `14eb39df2` |
| 3c. HU-NH8 (class E) | `verdict.harness-unread` and `harnessUnread()` in `run/verdict.ts`; read as unexamined; a gate failed by it alone halts with what the harness cannot read and the regate (`HARNESS_HOLD`), no round | `9aa3e50b3` |
| 3d. HU-NH3 | `plainQuestion`: a question's own plain words (`plain` on an ask to the owner, a result's or the session's question), refused by `yard ask --owner --plain` while it names an id; else its clauses that name an id go to the fold; never dropped | `8cf612bb6` |
| 3e. LN192 | `yard back --keep <stages>` with no `--to` records his words (journal `kept`); a send-back's `--keep` too. A kept stage's end holds each file of its result it changes or removes until a checkpoint names the finding (`--kept`, a `Kept:` line): stated fault `kept.changed`, no round. Its brief says so | `102618dc1` (guard in `e5be4f6d4`) |
| 3f. LN135 | A kept verdict of a game bound to the stop's questions is asked again at each later stop, plain, default "it still is" | `102618dc1` |
| 3g. A1-doc-forge-prop | Every later stage with a lane holds `docs/yard/<game>/`; its end holds each changed file until a checkpoint names the finding (`--amends`, an `Amends:` line): stated fault `docs.amend-unsaid` | `c700abfd4` |
| 3h. T1-browser-hold | `node packages/lock/bin/lock.ts --browser "<what>" -- <command>` | `0291cdf57` |
| 3i. T1-cite-resolve | A name in a reader's place that no table row holds is unresolved (a reader file's stem is its reader; `from`, `also` and the tag words are no reader); a repository path cited with no id is unresolved when its file is missing (`run/` is the game's run folder); plants `research.unknown-reader`, `research.missing-cited-file` | `456dc9925` |
| 3j. HU-NH2 | P11 holds a data table (json, yaml, tsv, csv under `yard/games` and `yard/packages`, less the release pin and the references record) | `e5be4f6d4`, `c447d5f26` |
| 3k. T1-titles-nav | `titles.py fill` leaves out the site's navigation (a work that is a page's own title, a slug beginning with a page's slug, an item more than half the pages list alike) | `456dc9925` |
| 3l. T1-belongs-owner | `belongs.py lint` lists a match string two rows of one owner hold, and one work under two owner strings that read alike | `456dc9925` |
| 3m. HU-NH11 | A slot an ancestor holds covers the child: no wait on itself | `0291cdf57` |
| 4. Pending rows | LN192 bound `default` (`harness/run/guard.ts`); LN135 bound `stop` (Questions); both left `harness/intake/carry.json` (no brief tells a row the code or the stop holds) | `102618dc1` |

Every defect has a test, red before (shown red by restoring the old files: `preview.test.ts` 4 of 4; the NH1 cone
test; the rest red by construction: the new field, path or code did not exist).

### Measures, each theory first

- **Bundle size:** I expected 300 to 500 KB, since serve.ts imports the core. It came to 25 KB. Rolldown dropped the
  core: only the CLI path that reads no `play.json` reaches it, and a copy always has one.
- **Delve's beds:** I expected the offline build in 1 to 3 minutes and 6 of 6 beds passing. It took 58 s, and 6 of 6
  passed.
- **Titles navigation:** I expected about 17 rows out, as the ask said. 15 came out: 3 hub links and 12 "Tales
  Edition" links. My first rule was wrong twice. It dropped a real entry named by a slug (`scp-3-j`). It kept the hub
  links, which sit on 10 of 11 pages, not on every page. Now 0 entries are lost and 0 rows added.
- **Research tools on both live games:** I expected no change. `tags.py` lists the same as before on both games (beast
  nothing; delve 921 addresses, 92 tails, 52 untagged). `belongs.py` passes beast's list clean.

### Each ask, answered (run from the trunk's `yard/` after the merge)

- `pnpm yard ask --game delve --answer A1-client-follows --by "harness HV" --how "harness HV-a (f24d392eb): graph.ts clientFollows marks T4, T5, A1 and A4; while the game has a client the shell draws, such a stage holds the client's folder beside its lane's paths (guard.ts declaredPaths), its brief says from round 1 that one unit brings the client to the new view with the shell's parts, its look left to the next screen stage, and its gate runs the client's typecheck and suite as the gate run.client-suite (stage.ts clientAtGate), as its end does"`
- `pnpm yard ask --game delve --answer G5-bed-build --by "harness HV" --how "harness HV-a (3de26368e): an audio table names its bed build (bedBuild: offline from the kept downloads, online against the pinned hashes); audio.report builds the beds not built where it runs, and where neither builds there it examines nothing, names the command and holds the gate with no round; a table with no bedBuild fails a missing bed naming the field; yard play --copy builds missing beds before a stop's copy"`
- `pnpm yard ask --game delve --answer A1-doc-forge-prop --by "harness HV" --how "harness HV-a (c700abfd4): every stage after the theme phase with a lane holds docs/yard/<game>/, and its end holds each changed file until a checkpoint names the finding it follows (pnpm yard stage checkpoint <stage> --game <id> --unit reasons --path <p> --amends <p>=\"<finding>\"); the brief's paths line says so"`
- `pnpm yard ask --game delve --answer LN135-holder --by "harness HV" --how "harness HV-a (102618dc1): LN135 is held by the stop's questions: each stop after a kept verdict of the game asks it again in plain words, its default 'it still is' (stop/read.ts verdictQuestions); no check reads fun"`
- `pnpm yard ask --game beast --answer T1-browser-hold --by "harness HV" --how "harness HV-a (0291cdf57): node packages/lock/bin/lock.ts --browser \"<what>\" -- <command> waits for the browser slot, runs the command with the slot's cover and gives the slot back with the command's exit code; a child of the slot's holder never waits on it"`
- `pnpm yard ask --game beast --answer T1-cite-resolve --by "harness HV" --how "harness HV-a (456dc9925): tags.py lists a name in a reader's place that research.md's table lacks (a reader file's stem names its reader; from, also and the tag words are no reader) and a repository path cited with no id whose file does not exist (run/ read as the game's run folder); plants research.unknown-reader and research.missing-cited-file beside research.unresolved-citation"`
- `pnpm yard ask --game beast --answer T1-titles-nav --by "harness HV" --how "harness HV-a (456dc9925): titles.py fill leaves out a work that is a page's own title, a slug beginning with a page's slug, and an item more than half the pages list alike; on the eleven saved series pages 15 rows go (3 hub links, 12 Tales Edition links) and every entry stays; the lane refills with the same command"`
- `pnpm yard ask --game beast --answer T1-belongs-owner --by "harness HV" --how "harness HV-a (456dc9925): belongs.py lint lists a match string held by two rows of one owner, and one work under two owner strings that read alike (a copy with ' Inc.' added); tests in yard/tools/research/test_tools.py"`
- `pnpm yard ask --game beast --answer LN192-holder --by "harness HV" --how "harness HV-a (102618dc1, e5be4f6d4): pnpm yard back --game <id> --keep <stages> --note <row> with no --to records the owner's words that those results stand; a kept stage's end holds each file of its result it changes until a checkpoint names the finding that made it false (--kept), as a shrink states its reason; row LN192 is held by harness/run/guard.ts"`

The items that are not asks (S-play-lane, HU-NH1, HU-NH2, HU-NH3, HU-NH8, HU-NH11) are answered above by commit.

### For the checker to merge or change in another builder's files

1. `yard/harness/stages/G4.md`: the looker serves with `pnpm yard play --game <game> --build`, not
   `pnpm client:build` and `node tools/play-server/serve.ts`; then delete `"G4.md"` from `NOT_YET` in
   `yard/harness/brief/test/stage-texts.test.ts`.
2. `yard/harness/stages/A1.md` (B): one line that A1's architect gives one unit the client's new view, its look left
   to G2. The brief already carries it as "The game's client".
3. B and C: a check that meets a game's declaration it cannot read returns
   `harnessUnread(check, stamp, what, why)` from `yard/harness/run/verdict.ts`. A1-map-module-pay in
   `screen.harder-way` (C) is the first.
4. `yard/harness/head.md` "Asks": an ask to the owner also gives `"plain"`, the question as said to him with no id
   or path.
5. I took `yard/harness/checks/research/tags.check.ts` (its `plants` list) and the two new plants under
   `yard/harness/plants/research/`, which no builder held. Keep them, since A holds T1.
6. `yard/harness/ledger/rows.json`: LN135 and LN192 are bound here. Union by row at the merge; I touched no other row.
7. `docs/yard/harness/DESIGN.md` 2.4, if it describes the command: `yard play` returns, its server outside every
   checkout, and `kill <pid>` stops it.

### What moved for the first game

Nothing. No file that plays it or records its trace changed. Nothing under `packages/core`, `sim`, `protocol`,
`content-noir` or `client`, and nothing under `games/four-dollars` or `loops`. Its audio table names no `bedBuild`,
so the report reads its beds as before, with a clearer line when one is missing. Its client is an app of its own, so
no stage holds it by `clientFollows`.

### What is not built

- A process older than the round is not counted as foreign. The run's clock can be a given one (`--now`; the dry run
  starts on 7 December), and an earlier round's leftover is the stage's own (L83): its fix round is told the pid.
- The play copy carries built beds only once the shell's build includes them (C's G5-shell-plays). The copy builds
  them first.
- HU-NH8 is the runner's half: no check emits `verdict.harness-unread` yet (item 3 above).
- A4 runs beside G2, and both may edit the client. A conflict is named at the later end's merge, by its files.
- LN135's line is no longer told in A3's and A6's briefs: the stop asks it instead.
- Beast's send-back of 12 December kept no stage, so LN192's guard applies only once the session records it (below).

### What each live game must change for its next stage

- **The second game (delve):** its audio table states `bedBuild: { offline: ["node", "games/delve/audio/build.ts", "--offline"], online: ["node", "games/delve/audio/build.ts"] }`, so J1's gate builds its beds in its own lane (`pnpm yard note --game delve --by maintainer --placed J1 "..."`).
- **The third game (beast):** the session records the owner's words with `pnpm yard back --game beast --keep T2,T6 --note LN192`, and gives stop 1's licence question its plain words with `pnpm yard ask --game beast --owner T1-notice --plain "Which licence do you offer this game's SCP text and pictures under: CC BY-SA 3.0, or 4.0?"`. Its T4 and T5 bring its client to the new mechanic in the same round, as their briefs now say.
- **The first game (four-dollars):** nothing.

### Suites at the final head

At most two workers, on a machine shared with the live runs (load 30 to 68 on 16 cores). `origin/yard-trunk` had not
moved past this branch's merge when it was fetched at the end, so no merge was needed.

- `pnpm typecheck`: 38 projects clean.
- `harness/test` 525 of 525; `harness/brief/test` 93; `harness/intake/test` (with the stop page) 140;
  `harness/test/stage` 81; `harness/test/lanes-run` 31; `harness/test/dryrun` 43 of 43.
- `packages/lock` 44; `tools/audio` 15; `tools/play-server` 31; `tools/research` (python) 50.
- `pnpm yard ledger check`: ok.
- The first game's trace gate was not run: no file that plays it or records it changed (above).
