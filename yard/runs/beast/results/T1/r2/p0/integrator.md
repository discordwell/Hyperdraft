# T1 r2 p0, integrator: the research folder stands, and only the lane's install fails the loop

Stage T1 (research) of `beast`, round 2 (gap-briefs), shape `build`. Lane: words (`pnpm yard stage where T1 --game
beast`), branch `yard/beast/T1`, head `bd7f4c159`, clean before and after this report. Trunk: `add76bcef`. Every
path below is from the lane's root.

## What was done

**The checkpoint.** This round has one unit, `confirm`. It wrote nothing, so its result adds no path. I made no
commit. The lane's head stays `bd7f4c159`, and `docs/yard/beast` is unchanged since `94d97487c`, the commit round 1's
gate read.

**The research folder.** It is as round 1 joined it. `docs/yard/beast/research/research.md` (856 lines) says what was
found, section by section (1 findings, 2 capture, 3 what the game may use, 4 frames, tone, look and names, 5 what
binds, 6 disagreements, 7 later stages, 8 forks), and ends with its gaps (9 what the readers could not reach) and the
"Belongs to one work" table. The eight readers' files, `references/`, `entries/`, `engine/`, `belongs/` and `tools/`
sit beside it.

**The research's own tests**, at `bd7f4c159`, from `docs/yard/beast/research`, with `python3 -B`:

| Command | Result |
|---|---|
| `-m unittest discover -s tools -p test_tools.py` | 29 tests, OK |
| `-m unittest discover -s entries -p test_entries.py` | 31 tests, OK |
| `-m unittest discover -s references -p test_measure_refs.py` | 28 tests, OK |
| `tools/tags.py --map beast research.md` and the eight readers | exit 0, nothing listed |
| `tools/belongs.py lint` | exit 0, 7 files, 263 rows |
| `tools/belongs.py check research.md --section 4.4` | exit 0 |

**The counts.** I counted with the tag tool's own library (`readers.blocks`, `readers.citations`,
`untagged_tail`, beast's map) over research.md and the eight readers:

| Files | Blocks | Untagged | Untagged tails | Citations | Unresolved |
|---|---|---|---|---|---|
| research.md, sections 1 to 9 | 208 | 0 | 0 | 143 | 0 |
| the eight readers | 1,170 | 0 | 0 | 1,293 | 0 |
| all | 1,378 | 0 | 0 | 1,436 | 0 |

`references/references.json`: 41 references, 243 pictures, `failed` empty, method `6fb7d8d6992a`.
`entries/entries.json`: 107 entries, 18 usable, 69 unsettled, 20 not used, as research.md section 3 states them.

**The loop.** `pnpm game --game beast --workers 3` in the lane: **11 of 35 steps failed** in 124.9 s; the wiki step
is not run (beast names no wiki). They are round 1's 11 steps:
- tsc: `packages/shell`, `harness/scaffold/client`, `tools/play-server`, `tools/art/check`, `loops`,
  `tsconfig.test.json`, `harness`;
- tests: play-server, screen check, harness, and the fast tests (`facts-frames` and `facts-plants` on
  `@playwright/test`, `runlog-read` on `@yard/protocol`).

Every error is a package of `yard/packages/shell` that does not resolve (`react`, `vite/client`, `@yard/protocol`,
`@playwright/test`) or a type error that follows from one. The lane has no `yard/packages/shell/node_modules`.

**The install alone clears it.** I cloned the lane's head into a scratch folder outside the repository, ran
`pnpm install --frozen-lockfile --offline` in its `yard/` (76 packages from the store), and ran the same loop:
**`pnpm game: ok in 139.2 s`**, 34 steps ok, the wiki not run, none failed (harness tests 263 of 263, screen checks
179 of 179, fast tests 4,071 passed and 22 skipped). The clone is deleted. The lane itself was not touched.

**Asks.** The research leaves the harness no new ask. The ones it needs are filed: `T1-tools`, `T1-refs`,
`T1-census-holders`, `T1-ln12-rows`, `T1-entries-check`, `T1-notice` (round 1), `T1-credits` (to graphics),
`T1-lane-deps` (round 1) and `T1-lane-switch` (this round's gap-briefs). No open ask is addressed to `words`.

## The gate, part by part

The words are stage `T1`'s `gate` in `yard/harness/graph.ts`.
- **Every claim tagged read, counted, inferred or judged.** Met. 0 claims left untagged, 0 untagged tails, 0
  unresolved citations, over 1,378 blocks in research.md and the eight readers (the counts above). Unchanged since
  round 1's judged pass.
- **The references, with no stops.** Met. 41 visual references measured, 243 pictures, none failed; that meets the
  count in the gate's words. `references/test_measure_refs.py` passes.

## Defects

None in the research. One base problem: the lane lacks the shell's packages, so the loop and the stage's end fail
(`T1-lane-deps`, `T1-lane-switch`). Installing them is the harness's. The stage's end will fail again unless
`pnpm install --frozen-lockfile` runs in the words lane's `yard/` first.

## Late notes

As `run/late-notes.md` stood at my last read (LN6 to LN12; none added during this round). This round changes no
research, so each row is carried as round 1 joined it.
- **LN6, taken.** The Beast as an SCP who cages frames every story seed (research.md 4.1) and finding 2.
- **LN7, taken.** The hundred days is kept as the owner's example, unmoved (findings 3 and 4, fork 8.1).
- **LN8, taken.** Every frame locks up the Foundation too (4.1); finding 1; row in 5.1.
- **LN9, taken.** SCP (genre, licence) and the challenge video (format) read as a roguelike (capture, engine, binds).
- **LN10, taken.** Format's 15 ability seeds in 4.4; the names check finds no hit there (exit 0 above).
- **LN11, taken.** The comedy reader and the ten tone rules of 4.2.
- **LN12, taken.** (1) the belongs list, 263 rows, and 3.1; (2) the licence reader, 107 entries, 3.2 and 3.3;
  (3) capture, section 2, findings 7 and 8; (4) tone rule 1 and the not-a-target rows. Its checks wait on
  `T1-ln12-rows` and `T1-entries-check`.

## Decisions

- **I did not install the lane's packages.** Alternative: `pnpm install --frozen-lockfile` in the lane's `yard/`, so
  this round's end passes. Evidence: `node_modules` is no words-lane path, lane installs are the harness's
  (`stage.ts`), and the round's plan made the same call; the scratch run shows that command is the whole fix.
  Overrule: the session runs it in the words lane before the gate.
- **The loop failure is open, waiting on its two asks, and not a finding.** Alternative: list it in `found`.
  Evidence: no fixer may write the path it needs. Overrule: the session moves it to `found`.
- **No empty checkpoint commit.** Alternative: `git commit --allow-empty` for the unit. Evidence: the unit added no
  path, and the brief names the paths a checkpoint adds. Overrule: the session makes one.

## Done and open

Done:
- Confirmed the research folder and research.md are unchanged since round 1's gate.
- Ran the research's tests and checks: all pass. Counted 0 untagged claims and 41 measured references.
- Ran the loop in the lane: 11 of 35 failed, all on the missing shell packages.
- Proved on the same tree, with the packages installed, that the loop passes.

Open:
- The stage's end fails `pnpm game` until the words lane's shell packages are installed (`T1-lane-deps`,
  `T1-lane-switch`).
- The harness lane lacks the same packages (`T1-lane-switch`).
- The other asks from round 1 wait on the harness, graphics and the owner; 69 entries stay unsettled; 37 of them
  wait only on the owner's fork 8.25, the rest on a source for a picture's licence.
