# Harness unit HL-A: the third game's research asks

Branch `yard-hl-a`, cut from the trunk at `add76bcef`, with `origin/yard-trunk` merged at `12e746944`. Beast's T1
ended on the trunk while this unit worked (round 2, passed), so its research is in this branch now. This unit
answers beast's seven open asks to the harness from its research stage: T1-tools, T1-entries-check, T1-ln12-rows,
T1-census-holders, T1-refs, T1-lane-deps and T1-notice. The harness names no game: each fix reads the game's own
files. The notes are in `yard/notes/harness-HL-a.notes.md`.

## 1. T1-tools: one copy of the research tools, and T1's gate as a check

**What changed.**
- `yard/tools/research` holds the one copy: `readers.py`, `tags.py`, `belongs.py`, `entries.py` and
  `test_tools.py` (38 tests).
- They are promoted from beast's copy, keeping its block rules. Each takes the game's research folder (`--dir`) and
  reads three things from the game's own files:
  - **The reader map** is research.md's table whose header starts "| Short name | File |". Both games' research.md
    already open with one. On beast it gives the same eight readers as beast's hand-written map.
  - **The rule set** is the harness's own, for every game: every claim tagged, the untagged tail, every citation
    resolved, no address. The T1 stage texts already ask for these rules. research.md is read in all of its numbered
    sections.
  - **The hero's own word** moves from a constant in beast's `belongs.py` (`HERO`) to the game's data, an optional
    `belongs/own.txt`. That file has one word a line, and its `#` lines hold the dated note.
- Two outputs are new:
  - `--json` and `--items` let the harness hand the tools a game's words.
  - A names hit prints the row's "use instead".
- `tags.py --repo` reads path citations in a named repository. A planted copy made outside the repository needs it.
  I found the need while showing the plants on beast's research, where every path citation came back unresolved.

**The gate is a check now.**
- `research.tags` (gate, T1) runs `tags.py` over research.md and every reader its table names. It counts the
  measured references in `references/references.json` against the new limit `research.references` (40, from DESIGN
  2.2).
- It fails on:
  - an untagged claim, an untagged tail, an unresolved citation or an address;
  - a reader file the table names that is missing, or a research.md with no table of readers;
  - fewer than 40 references measured, or a picture that failed.
- The plants are `research.untagged-claim`, `research.unresolved-citation` and `research.short-references`. Each
  copies the game's research folder (the fixture's, for a game with none) and plants one fault.
- On the trunk's merged research, `pnpm yard check --check research.tags --game beast` passes: 9 files, 1,378
  blocks, 1,438 citations, nothing listed; 41 references, 243 pictures, 0 failed.
- Shown first on beast's research as it stood in the words lane, read only (scratchpad `demo-tags.ts`):
  - **pass:** 9 files, 1,378 blocks, 1,436 citations, nothing listed; 41 references, 243 pictures, 0 failed. These
    are the fixer's counts exactly. A later read gave 1,438 citations, because the lane's round is still working.
  - **The untagged plant fails** with one fault: `genre.md:3 untagged`.
  - **The citation plant fails** with one fault: `genre.md:3 unresolved: R9999`.
  - **The 39-reference plant fails** with one fault: "39 references measured; the research stage measures 40".
- DESIGN 2.2 said "With no stops, fewer than 40 references is a failure", and beast's run (with stops) read 40 as
  asked. The check fails at 39 with or without stops, as the ask required. DESIGN 2.2 and graph.ts now say so.

**The per-game copies.**
- **Beast's copy goes.** The lane must make these changes; I did not edit the lane:
  - Delete `docs/yard/beast/research/tools/`.
  - Add `docs/yard/beast/research/belongs/own.txt` with these lines:
    `# LN6 (owner, 2026-12-10): "You are the Beast". The hero's own word is never a match string; its brand compounds are (the architect's decision D5).`,
    then `beast`, then `the beast`.
  - In research.md, change the table's `tools` row to `yard/tools/research`.
  - In "The gate", change the commands to `python3 yard/tools/research/tags.py --dir docs/yard/beast/research` and
    `pnpm yard check --stage T1 --game beast`, and drop "No check is registered for this stage".
- Beast's `entries/entries.py` and `references/measure_refs.py` stay. They hold the game's own fetch, build, licence
  rule and measures.
- **Delve's copy stays**, as the record its T1 gate was read by. Nothing calls it.
  - Under the shared rules, delve's folder lists 1,065 lines: 921 addresses that delve's rules kept in its References
    tables, 92 tails and 52 untagged.
  - Its T1 is done, and its documents are written only in the theme phase, so no stage of delve's will remove it.

## 2. T1-entries-check, and the names check from T2 on

- `research.names` and `research.entries` are gates at F6. `research.names-list` and `research.entries-list` are
  advisory at T2, T4, T7, A1, A3, A4, G4, W1, F1 and F5.
- They read the game's words: the bible, the pack's folder, the wiki and the client.
  - A source file gives its string literals and JSX text, with comments left out.
  - A JSON file gives its string values, and a Markdown file its paragraphs.
  - Tests and settings files are skipped.
  - The literals come from `story/scan.ts`'s reader, which now takes a keep rule, because a card's name is one word.
- **The names check** lists each match string of `belongs/*.json` with the row's "use instead". The hero's own word
  passes, because no row may list it.
- **The entries check** is the game's rule, run by the harness, which names no licence and no wiki.
  - It reads `entries/entries.json`.
  - An entry is named by its number: the `id` or `page` of the form PREFIX-NUMBER[-SUFFIX] makes every
    PREFIX-digits in a text a name, so an entry the file lacks is found too.
  - It lists each entry the file lacks or marks other than usable.
  - A game with no entries file is not asked.
- **The plants:**
  - `research.listed-name`: "WURM GAMES" in a bible line, beside the fixture hero's own word, which passes.
  - `research.unsettled-entry`: XQ-173 beside a usable XQ-049.
  - `research.unknown-entry`: XQ-5000.
- **Shown on beast's lists**, read only from the lane (scratchpad `demo-lists.ts`):
  - Beast's words today, 113 runs from its scaffold pack, give no hit.
  - Planted words fail with each row's "use instead": MrBeast (format-1), Beast Games, Feastables, and SCP-173 (both
    lists).
  - SCP-999 and SCP-096 are listed as unsettled, and SCP-9999 as not in the file.
  - "The Beast" passes.
- **Against beast's own `entries.py check`:** on research.md, licence.md, genre.md, format.md, capture.md and
  what-binds.md, the shared check lists the same lines. One reading differs: beast's pattern reads "SCP-087-B" as
  SCP-087, and the shared one reads it as its own entry, which the file lacks.

**Why it lists before F6 and gates at F6.** The reasoning is DESIGN 6.8's for the cold read, written in DESIGN 6.9 and
`checks/research/run.ts`.
- A hit is a fact about the text, but the list it is read against is a judgment:
  - a reader chose each row and its match strings;
  - an unsettled entry waits on the owner's reading of fork 8.25;
  - DESIGN 1.5 gates only a yes-or-no with no fair exception.
- A gate at every stage would send fixers to rename what a common word caught, or to drop what the owner may yet
  settle. That is writing to a check.
- Names keep arriving until F5. F6 holds the finished words at one head, where a hit costs one rename, once, after
  every stop page has shown the list.

## 3. T1-ln12-rows and T1-census-holders: how a late note becomes a row, and where a row is held

**What `yard note` did.** It appended to `late-notes.md` and journaled it, and wrote no ledger row. Only `yard note
apply` (intake of an owner's message) wrote rows. So a maintainer's note had no row, and nothing held it after its
stage took it. Beast's LN12 is one such note.

**The second cause.** Intake's `bind` set a pending check's unit to the remark's stage. A game's stage writes no check
(only a `harness:` stage may), so LN6, LN9 and LN10 waited on T1 for ever. LN8 and LN11 wait on T2 the same way, and
delve's LN1 to LN3 on T0 and T3.

**What it does now.**
- **`yard note --mark <mark> --held "<holder>"`** appends the note and writes its row. The holder grammar is in
  `ledger/held.ts`: `check:`, `brief: | observation:`, `judge:`, `edge:`, `default: | example:`, `stop:` and
  `pending: | then:`. A judge is kept as a holder of kind none, "a judge, no check: <who>", so every stop page lists it
  under "Not measured".
- **A note with no holder** is a note alone, and the command now says that nothing holds it and how to bind it.
- **`yard note --bind <id> --held ...`** writes the row of a note already in the file, or of a part (`LN12-cage`, with
  its own rule), or rebinds a row.
  - It refuses:
    - a check that is not registered, or that holds no game's rows;
    - a gate on a loose row;
    - a game stage as the unit of a pending check;
    - a holder the ledger does not read.
  - It writes `carry.json` for a brief line, `intake.jsonl` (the stop page's "Read as" shows the rebinding) and a
    journal row.
  - Run twice, it changes nothing.
- **Intake** now pends a check on the unit `harness` and files an ask to the harness (`<row>-holder`), never on the
  game's stage.
- **`ledger check`** accepts the harness as a unit. It lists the rows that wait on a game's stage for a check, without
  failing, because the live ledger holds eight such rows.
- **`Check.gameRows`** lets a check written for every game hold a game's rows bound to it. The registry adds those
  rows, so no check names one game's row.

**Beast's rows through it.** The commands are in section 7. I ran them on a copy of the trunk's `runs/beast` and this
worktree's ledger, which equals the trunk's, then put the ledger back. `ledger check` printed ok, beast's list of
stuck rows came out empty, and a second run changed nothing.

| Row | Rule (short) | Held by |
|---|---|---|
| LN12-send-up | a send-up, no likeness or brand | `research.names` (gate F6; listed from T2) |
| LN12-licence | only usable entries | `research.entries` (gate F6; listed from T2) |
| LN12-cage | cage, never kill | a brief line carried to T3, T4, A3 |
| LN12-tone | horror the place, comedy the hero's eye | a judge: T2's judges and referee, T7's lookers |
| LN6 | the player is the Beast, who cages | a judge: T2's and T3's referees; research.names holds its names part |
| LN8 | contain everything, not escape | a judge: T2's and T3's referees |
| LN9 | MrBeast meets SCP | a judge: T2's judges and referee |
| LN10 | abilities send up the formats | a brief line carried to T3, A3 |
| LN11 | comedy against horror | a judge: T2's judges and referee, T7's lookers |

No row is held by the cold read: it asks whether a line is said and understood, not what it mocks. The parts of
LN12 (2) that no check holds go to asks: crediting each entry (T1-credits, to graphics) and the notice (T1-notice, to
the owner).

## 4. T1-refs: the references recorded when research ends

`yard/tools/art/check/references/**` is a check file (3.7), so no game's stage could write the record. The new step:
- At T1's gate in the lane, `advance` runs `recordReferences` (`harness/run/references.ts`). It runs `record.ts
  --game <id> --from <docs>/research/references/references.json` from the lane's own tree.
- The gate's records checkpoint commits the file, and the stage's end merges it with the research.
- The guard adds `references/<game>.json` to T1's declared paths. It lets T1 change that file only when it equals
  `record.ts`'s output from the research at the stage's head (`references.not-recorded` otherwise). Every other stage
  still gets `check-file` for it.

Beast's T1 ended before this merge, so its gate never ran the step. Its file is recorded in this branch:
`yard/tools/art/check/references/beast.json`, with 41 references, 243 pictures and method `6fb7d8d6992a`. It was made
by `record.ts` from the lane's measures, and is byte for byte the record of the trunk's merged
`docs/yard/beast/research/references/references.json`. The art check now reads it:
`referencesFor("beast")` gives 41 references at 12.5% red plus orange, from the harness's fallback. Four Dollars still
reads its own file, with 40 references at 34.2%, unchanged.

## 5. T1-lane-deps: lanes with their packages

**The cause.** The words lane was made, and installed, before `packages/shell` existed. `startStage` moved it to the
trunk without installing, and `installAfterMerge` installed only when a merge moved a package file. The lane's
`node_modules/.pnpm/lock.yaml` (the lockfile pnpm installed from) lacks `packages/shell`.

**The fix** (`run/lanes.ts`):
- `packagesStale` compares that copy with `pnpm-lock.yaml`, and `installIfStale` installs when they differ.
- `makeLanes` installs each lane it makes.
- `startStage` installs each lane it moves to the trunk. A failed install holds the stage back with `lane.install`.
- `installAfterMerge` also installs a stale lane after a merge that moved no package file. So the live words lane
  repairs itself at its next gate once this merges.

**The repair command** for lanes that exist: `pnpm yard stage lanes --install`. It touches no tracked file.

**Tests on scratch lanes** (`test/stage/stage.test.ts`):
- A stale lane is installed at its stage's start and not again.
- A lockfile the trunk moves is installed at the next merge.
- `--install` installs only the stale lane.

## 6. T1-notice: a choice for the owner

**What the page did.** Nothing: `stop/read.ts` read no ask. T1-notice is addressed to the harness, so STATUS.md listed
it among the harness's asks and no stop page showed it.

**What it does now.**
- An ask may be addressed to the owner (`to: "owner"`, with an optional `default`).
- `pnpm yard ask --owner <id> [--default "..."]` readdresses one and journals it.
- An ask to the owner blocks no stage. STATUS.md lists it under "To the owner".
- The stop page's Questions open with each one, before the theme's cap of five, with its default. With no default the
  page says "none: nothing is taken until you answer".
- A test in `stop/test/page.test.ts` shows the ask absent before it is readdressed, then first among the questions,
  while the fifth question moves into "Decided in your seat".

## 7. The maintainer's commands on the trunk after the merge (from `yard/`)

```sh
pnpm yard stage lanes --install
pnpm yard note --game beast --bind LN12-send-up --mark instruction --held "check:research.names" "The game is a send-up of a kind of video and its best-known maker, not a likeness, so its words name nothing the research's list says belongs to the real man, his companies or another work."
pnpm yard note --game beast --bind LN12-licence --mark instruction --held "check:research.entries" "SCP material is used under the SCP Wiki's licence, so the game names only the entries its research's entries file marks usable."
pnpm yard note --game beast --bind LN12-cage --mark instruction --carry T3,T4,A3 --held "brief:The mechanic starts from caging: a fight is won by putting a foe in a cage, never by killing it. | observation:the mechanic synthesis's defining mechanic and worked encounter end each fight in a cage, and T3's referee marks the row held in its owner table" "The goal is to cage, not to kill, and the mechanic stage starts from that."
pnpm yard note --game beast --bind LN12-tone --mark instruction --held "judge:the story's judges and referee (T2) and the slice's lookers (T7) read the bible and every line against it; the cold read asks whether a line is said and understood, not what it mocks" "Horror is the place and the things in it, comedy is how the hero sees them, and nothing real is mocked for what it is."
pnpm yard note --game beast --bind LN6 --held "judge:the story's and the mechanic's referees (T2, T3) hold the bible and the plan against it, row by row; research.names passes the hero's own word and fails the real man's names (LN12-send-up)"
pnpm yard note --game beast --bind LN8 --held "judge:the story's referee (T2) and the mechanic's (T3) hold the outline's goal against it, row by row"
pnpm yard note --game beast --bind LN9 --held "judge:the story's judges rank the drafts on it and its referee (T2) holds the bible against it, row by row"
pnpm yard note --game beast --bind LN10 --carry T3,A3 --held "brief:Most of the hero's abilities send up a challenge-video format, each named for the format and never for a real video, product or brand. | observation:the mechanic synthesis and the pool's set designs list each ability with the format it sends up"
pnpm yard note --game beast --bind LN11 --held "judge:the story's judges read every line aloud and its referee (T2) holds the bible against it; the slice's lookers (T7) read the screens against it"
pnpm yard ask --game beast --owner T1-notice
pnpm yard ledger check
git add harness/ledger/rows.json harness/intake/carry.json && git commit -m "ledger(beast): LN12's four parts written, LN6 and LN8 to LN11 rebound (yard note --bind; HL-A)"
```

Then answer the asks with `pnpm yard ask --game beast --answer <id> --by "harness unit HL-A" --how "<section of this
report>"`, for T1-tools, T1-entries-check, T1-ln12-rows, T1-census-holders, T1-refs and T1-lane-deps.
- T1-notice stays open, as the owner's.
- T1-credits is the graphics lane's.
- Delve's LN1 to LN3 still wait on a stage. `ledger check` lists them, and their holders are delve's maintainer's
  call.

## Checks run

The suites at the merged head (after `12e746944`):
- **Type checks:** `tsc` is clean for `harness` and `tools/art/check`, and `ledger check` prints ok.
- **Harness tests:** `vitest --config harness/test/vitest.config.ts` passes 292 of 292 (263 at the base).
- **The research tools:** `test_tools.py` passes 38. The harness test `research.test.ts` also runs it, so `pnpm game`
  runs it.
- **The other suites:**
  - intake, stop page and restart job: 75 pass;
  - shapes and briefs: 74 pass;
  - stage and lanes, on scratch repositories: 51 pass;
  - the art check: 58 pass and 12 skip.

**The first game reads and plays as before.**
- `pnpm game --workers 2` passed 37 of 38 steps:
  - the fast tests, 4,071;
  - the harness tests, 292;
  - the wiki check, 360 pages;
  - `ledger check`.
- The 38th step, the art check tests, failed 2 tests that read the first game's three accepted screens. Those
  pictures were Git LFS pointer files in this worktree. Once they were pulled (`git lfs pull --include`), the step
  passes 58.
- Nothing of the first game changed: no file of content-noir, of the client or of `four-dollars.json`.
- `research.names` and `research.entries` and their lists, run on it, pass with nothing examined, because it keeps
  no list.

## Open

- **The lane's changes for T1-tools are the words lane's to make:** delete `tools/`, add `belongs/own.txt`, and edit
  research.md's table and gate (section 1).
- **The entries rule:** an entry is found by its number only. Named groups and hubs (Chaos Insurgency) are not
  searched, as beast's own check did not search them.
- **Delve:** its `docs/yard/delve/research/tools` stays as its T1 record, and its LN1 to LN3 wait on a stage until its
  maintainer binds them.
