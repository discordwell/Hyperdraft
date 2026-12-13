# T1 r3 p0, unit-6-names: the titles list, the hero's own word, the copied tools removed

Stage T1 (research) of `beast`, round 3, unit `names` of the architect's plan. The lane is words, at base
`0f4ef5a6b`. Paths below are from the lane's root. This unit reads the repository and saved pages only; it fetched
nothing.

## What changed in the lane

| Path | Change |
|---|---|
| `docs/yard/beast/research/belongs/own.txt` | New. The three lines of shape G, byte for byte. |
| `docs/yard/beast/research/titles/scp-entries.json` | New. Written by `titles.py fill`, never by hand: 10,425 titles. |
| `docs/yard/beast/research/tools/` | Removed (`belongs.py`, `readers.py`, `tags.py`, `test_tools.py`). The harness holds the one copy in `yard/tools/research`. |

Nothing else in the lane changed. research.md, the eight readers and the other belongs files are as the base has them.

## The runs

All from the lane's root unless the line says `yard/`.

| Step | Command | Result |
|---|---|---|
| 1 | `python3 -B yard/tools/research/belongs.py lint --dir docs/yard/beast/research` | exit 0: 7 files, 263 rows |
| 1 | the same lint on a scratch copy with a planted row whose match is `beast` | exit 1: "match 'beast' is the game's own word (own.txt)" |
| 2 | `titles.py fill --dir docs/yard/beast/research --list scp-entries --site "the SCP Wiki" --read 2026-12-10` on the 11 saved pages (series 1 to 10, joke list) under the game's scratch, `T2/r4/p0/draft-1/series/` | exit 0: 11 pages, 10,425 titles |
| 2 | `titles.py lint --dir docs/yard/beast/research` | exit 0: 10,425 titles, no problem |
| 2 | the same fill run a second time | the same bytes (equal checksum) |
| 3 | `titles.py check` on research.md 4.4's 31 names | exit 1: 5 hits (below) |
| 4 | `tags.py --dir docs/yard/beast/research`, before the removal | exit 0 |
| 4 | `tags.py --dir docs/yard/beast/research`, after the removal | exit 0: 9 files, 1,378 blocks, 1,438 citations, 0 listed |
| 4 | `pnpm yard check --stage T1 --game beast`, in `yard/` | pass: `research.tags` (gate), examined 1419 |
| extra | `pnpm yard check --check research.names-list --game beast`, in `yard/` (advisory, read only) | pass: 254 names held to 10,425 titles, 3 hits (below) |

The saved pages were there, so nothing was fetched again (the architect's D6). The file says where it was read: "the
SCP Wiki, the pages SCP Series 1 - SCP Foundation, ..., Joke SCPs - SCP Foundation", read 2026-12-10. The story
stage's hand catch, "The Water Tower", is now listed as SCP-2646's title "Water Tower".

## Research.md 4.4 held to the titles

Five of the 31 names are entry titles. All five are the setting's own words, which 4.4 lists with the wiki's credit;
no frame, no ability seed and no hero's name is a title.

| Name in 4.4 | The title it equals | Entry |
|---|---|---|
| the Foundation | "THE FOUNDATION" | SCP-3301 |
| Site | "Site-██" (the redaction drops out when names are compared) | SCP-2423 |
| Safe | "The Safe" | SCP-216 |
| Euclid | "Euclid" | SCP-4721 |
| Special Containment Procedures | "Special Containment Procedures" | SCP-5101 |

"the Beast" is not listed: no title equals it, and `own.txt` would keep it off the list if one did. research.md is not
edited; the join decides what 4.4 says of these.

## Beast v0.5's names held to the titles

`research.names-list` now reads the titles. Over the game's 254 names at the base (manifest, story, pack), it lists 3:

- the card **Dead Air** (`content/index.ts`, `beast_dead_air`) is SCP-3370's title "Dead Air";
- the move **Ram** (`beast_chair`, action 1) equals SCP-9809's "The Ram.";
- the move **Ready or Not** (`beast_counting`, action 0) is SCP-1629's title "Ready or Not".

The same run lists one belongs hit the base already had: `content/fights.ts:105` names Augie Sloane, the first game's
detective (row `house-2`).

## Files outside my paths that name the removed copy

- `docs/yard/beast/research/research.md` lines 19 (the table's `tools` row), 35, 44, 45, 59, 60, 416, 431, 509, 589 and
  590. The join edits them (its steps 2 to 4).
- `docs/yard/beast/research/format.md` line 373: "check every name with `tools/belongs.py check`". The architect's list
  does not name it. format.md is a round 1 reader, kept whole.
- `docs/yard/beast/research/entries/entries.py` line 375: a comment, "the shape tools/tags.py lists as an address".
  The architect's list does not name it either. It changes no behaviour.
- `docs/yard/beast/story/draft-2.md` line 957: the story stage's, left as it is.

Nothing imports or runs the copy: no import in `entries/` or `references/`, and no harness path names it.

## What the titles file holds that is not a title

- About 17 rows are the pages' navigation, not works: the hub links (their descriptions as titles) and each page's
  "Tales Edition" link. `titles.py check` lists a name "Tales Edition" as the title of "Joke SCPs". This comes from
  the fill's parse, and the file is written by the tool alone, so it is filed as ask `T1-titles-nav` to the harness.
  No game name hits these rows today.
- Three titles are shaped like a web address whose last part is redacted (at lines 6363, 16899 and 22819 of the
  file). They are entry titles, not addresses: no host can be read from them. `tags.py` reads Markdown readers only, and the gate passes.
  They stay as the tool wrote them.

## Carried, dropped, why

- **Carried:** round 1's research whole (the readers, references, entries, belongs rows, research.md). The owner's
  words fault the mechanic's depth, not the theme (LN188 (1)).
- **Dropped:** beast's copy of the research tools. The harness holds the one copy (`yard/notes/harness-HL-a.md`, "The
  per-game copies"). The copy's 32 tests go with it; the harness's own `yard/tools/research/test_tools.py` covers the
  tools now.
- **Added:** `own.txt` (the hero's word moves from the copy's constant to the game's data) and the titles list (ask
  `T2-titles-list`, answered by the harness: the lane runs the fill).

## Decisions

- **The saved pages, not a fresh fetch.** Alternative: fetch the eleven pages again today. Evidence: the pages are
  there, the fill reads 10,425 titles, lint passes, and a second fill gives the same file. Overrule: fetch again into
  the scratch folder and refill with today's `--read`.
- **The three address-shaped titles stay.** Alternative: drop them by hand. Shape G says the file is the tool's alone, and they
  are redacted entry titles, not hosts. Overrule: a fill rule that drops or masks them (ask the harness).
- **The navigation rows go to an ask, not a hand edit.** Alternative: delete them from the file. Overrule: answer or
  decline `T1-titles-nav`.
- **Two more files named.** I named format.md 373 and entries.py 375 beside the architect's list, and edited neither:
  both are outside my paths. Overrule: the join edits them, or leaves them as round 1's record.

## Hand-off to the join

### Findings
- The titles list is in: `titles/scp-entries.json`, 10,425 titles from the 11 series and joke pages read 2026-12-10;
  lint passes and a refill is byte-identical [counted: `titles.py fill` and `titles.py lint`, 2026-12-12].
- `belongs/own.txt` holds `beast` and `the beast`; belongs lint refuses a match string `beast` [counted: lint on a
  planted scratch copy, exit 1].
- research.md 4.4: 5 of 31 names are entry titles, all the setting's own words (the Foundation, Site, Safe, Euclid,
  Special Containment Procedures); "the Beast" is not [counted: `titles.py check`, exit 1].
- Beast v0.5's pack: 3 of 254 names are entry titles (Dead Air, Ram, Ready or Not) [counted:
  `research.names-list`, 2026-12-12].
- `tools/` is removed; `tags.py --dir` exits 0 and the gate passes, examined 1419 [counted: the runs above].

### Questions
- none (this unit writes no reader)

### For later stages
- T2: the story's names are now held to the entry titles; `draft-2.md` line 957 names the removed copy, so its
  command becomes `python3 yard/tools/research/belongs.py check --dir docs/yard/beast/research`.
- T3, A3: v0.5's card Dead Air and its moves Ram and Ready or Not are entry titles. A pool kept from v0.5 renames
  them or answers the list.
- A4: `research.names` gates at the integration on the same titles.

### Not reached
- none (no fetch)

### Asks filed
- `T1-titles-nav` (to the harness)

## Done and open

**Done:** `own.txt` written and linted; the titles list filled, linted and refilled the same; research.md 4.4 held to
it (5 hits, reported, not edited); the copied tools removed with the tag check and the gate passing before and after;
every file outside my paths that names the copy listed; v0.5's names held to the titles (3 hits).

**Open:**
- About 17 navigation rows in the titles list, waiting on `T1-titles-nav`.
- format.md 373 and entries.py 375 name the removed copy; the join's to edit or leave.
- `docs/yard/beast/story/draft-2.md` line 957 names the removed copy; the story stage's.
