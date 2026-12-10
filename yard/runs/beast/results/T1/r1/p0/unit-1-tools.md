# T1 r1 p0, unit-1-tools: the research tools

Stage T1 (research) of `beast`, round 1, unit `tools` of the architect's plan. The lane is words. Every path below
is from the lane's root, and `tools/` means `docs/yard/beast/research/tools/`.

## What was built

Four files, all in `tools/`, to the architect's shape C:

- `readers.py`: delve's block reader, copied with its block and caption rules unchanged. It holds the reader maps,
  the References table reader, citations and addresses.
- `tags.py [--map beast|delve] FILE.md ...`: lists `untagged`, `unresolved` and `address` lines. Exits 0 when it
  lists nothing, 1 when it lists something, and 2 on a bad argument.
- `belongs.py lint|table|check [--dir DIR] [FILE...] [--section HEADING]`: lints `belongs/*.json` to shape B,
  prints research.md's "Belongs to one work" table, and checks text against the match strings.
- `test_tools.py`: 28 stdlib unittest cases on planted folders.

delve's `refs.py`, its merged list and its `[added An]` ids are dropped. research.md cites the readers' own ids.

**How tags.py reads a file.**

- Scope. research.md is read in sections `## 1.` to `## 9.`. A reader file is read whole, except its References,
  Not reached and "Belongs to one work" sections and fenced code.
- Citations. An R id resolves against the first table under `## References` in the file that the citation names:
  - a reader's short name (genre, look, licence, format, comedy, capture, engine, binds);
  - a repository path, such as `[read: docs/yard/delve/research/deckbuilders.md R3]`;
  - a file name in the same folder, such as `look.md R1`;
  - when nothing is named, the citing file itself.
- Section marks are not resolved.
- Addresses. Every line is searched, including References rows, code spans and fenced code. A match is anything
  that holds `://`, anything that starts `www.`, or a dotted name that ends in a common top-level domain.

**How belongs.py reads a list.**

- lint checks:
  - the file's keys and their types;
  - `unit` is the file's name;
  - each id has the form `<unit>-<n>` and is unique across the files;
  - each kind is one of shape B's;
  - each `why` carries a tag;
  - a mechanic row has no match strings;
  - each match string is lower-case and trimmed, contains a letter or digit, and is held by one owner only. The
    comparison reads the string as `check` reads it, so "beast-games" and "beast games" are the same string;
  - no match string is "beast" or "the beast", the hero's word (LN6, D5).
- check folds case, accents and punctuation, and matches whole words. A match can run across a wrapped line. It
  skips References and "Belongs to one work" sections. With `--section 4.4` it reads only that section. It exits 2
  when no such section exists.
- table and check refuse to run (exit 2) while lint lists anything.

## Verification

- `python3 tools/test_tools.py`: 28 tests pass. They cover every test the architect named:
  - a planted untagged bullet;
  - a table under a tagged caption;
  - a citation to a missing row;
  - a path-form citation against a planted file;
  - a host in a References row;
  - an upper-case match string;
  - two owners that share a match string;
  - a `check` hit across case and punctuation;
  - `check` skipping References.

  They also keep delve's block-rule regressions and add tests for:
  - the first-table-only rule;
  - a path in a code span;
  - a sparse worktree read from HEAD;
  - Not reached and section 9;
  - the delve map;
  - shape B's other rules;
  - `--section`;
  - check and table refusing while lint fails.
- Parity with delve's tools [counted: `diff` of the two outputs, delve's 11 research files at the lane's head
  61ce7382b, 2026-12-10]:

  | Run | delve's tags.py | tools/tags.py --map delve |
  |---|---|---|
  | 10 reader and join files | 22 lines (22 untagged, 0 unresolved) | the same 22 lines |
  | the same and check.md | 52 lines (52 untagged) | the same 52 lines |

  The outputs are identical line for line, so the new tools are no worse than delve's own on delve's files.
- The beast map on delve's files lists 921 address lines [counted: tools/tags.py on the same 11 files]. I
  grouped them by host and read every distinct host. All of them are real hosts, such as English Wikipedia,
  PC Gamer, the Steam store and fandom wikis. No file name (`.md`, `.py`), abbreviation or version number is
  listed. The delve map leaves addresses unlisted because delve's rules kept them in its References tables.
- belongs.py on delve's folder: `lint --dir docs/yard/delve/research` exits 2 because delve has no `belongs/`
  folder; delve kept its list as Markdown. I then ran `check` on delve's 11 files against beast's list as it
  stood at my finish (only `belongs/house.json`). It gives 6 hits: 5 for house-2 and 1 for house-6. Those are
  delve naming its own things, which house lists.
- Real data [counted: the lane's beast folder at my finish]:
  - `belongs.py lint` passes `belongs/house.json` (38 rows);
  - `table` prints all 38 rows;
  - `tags.py what-binds.md` lists nothing (289 lines).

  The other readers' files did not exist yet.
- Mutation probes [counted: a throwaway script that applies one break to a copy of tools/ and runs the tests].
  17 breaks were tried, and all 17 turn a test red:
  - the tag word;
  - first table only;
  - addresses off;
  - the Not reached skip;
  - path tokens;
  - the git fallback;
  - the domain list;
  - normalise;
  - the References skip;
  - the owner clash;
  - lower-case;
  - the hero's word;
  - mechanic rows;
  - a match on a wrapped line;
  - the section prefix;
  - two breaks of the code-span split.
- The verifier's listed breaks for this unit each map to a test: a planted untagged bullet, a missing row, a host
  in a References row, and a brand from `belongs/format.json` with other case and punctuation.

## The gate, for this unit's part

The gate's "every claim tagged" part now has its tool. `tools/tags.py` lists every untagged block, every
unresolved citation and every address in a reader or in research.md. Each reader runs it on its own file, and the
join runs it on all nine and gives the counts (the architect's join step 4). The "40 references" part is `look`'s.

## Decisions

- **Every line is searched for addresses.** That includes headings, Not reached and the prose under References.
  The contract names blocks, References rows, code spans and fenced code. The wider search matches rule 4: no
  address in any document. Alternative: search only the parts the contract names. Overrule: narrow the
  `addresses()` loop in `tags.py`.
- **The delve map is a profile of delve's rules.** It uses delve's readers, research.md sections 1 to 8,
  parity.md's bare ids citing genre.md, and no address listing. This is what lets the parity check be exact.
  Alternative: switch only the reader names, which lists 921 addresses that delve's rules allowed. Overrule: set
  `addresses=True` on `MAPS["delve"]`.
- **A path in a code span is still a path-form citation.** For example, ``[read: `docs/.../x.md` R3]``. Writers
  backtick paths. Tag detection still blanks every code span, as delve's did.
- **A path that the working tree lacks is read from HEAD.** The lane is a sparse checkout. Alternative: call
  such a citation unresolved. Overrule: delete the git fallback in `Folder.ids`.
- **"Belongs to one work" is skipped in reader files too,** as delve skipped "Belongs to one game".
- **lint enforces shape B's comments as rules.** These are the id form, a tagged `why`, no match strings on a
  mechanic row, and `unit` as the file's name. It also refuses "beast" and "the beast" as match strings. That is
  D5, kept with a dated LN6 comment.
- **Owner strings must agree.** Two readers who list one thing under owner strings written differently fail lint
  on any match string they share. Owners are compared after lower-casing and collapsing whitespace. The join
  aligns the strings. Alternative: a registry of owners. Overrule: compare owners more loosely in `_across`.
- **check and table refuse while lint lists anything.** The names check fails closed. Alternative: check with
  the rows that parse. Overrule: drop the refusal in `main`.
- **The domain list leaves out .md, .py, .sh, .ts, .info, .app, .dev, .ai and .fm.** These are file extensions
  here or common code names. As a result, "itch.io" is listed even when a reader means it as the site's name,
  and the reader should write the site's name without its domain.

## What was done and what is open

**Done:** the four tools to shape C, with 28 passing tests. The new tags.py gives output identical to delve's on
delve's 11 files. I filed the `T1-tools` ask to the harness.

**Open:** promoting the tools into `yard/tools/research` and registering "every claim tagged" as T1's check wait
on `T1-tools`.

## Hand-off to the join

### Findings
none. This unit holds no research claims.
### Frames
none
### For later stages
- T2 | T3 | T4 | T6 | W1: before a stage ships a name, run `python3 docs/yard/beast/research/tools/belongs.py check FILE...` on it. It exits 1 on a hit and 2 while the list fails lint.
- The join: run `belongs.py lint` first. Two readers who list one thing under different owner strings fail lint until the strings agree.
### Forks
none
### Disagreements
none
### Not reached
none
### Asks filed
- T1-tools
