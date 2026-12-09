# T1 r1 p0, verifier: the research round checked

Stage T1 (research) of `delve`, round 1, shape `build`. Lane: words (`yard-trunk-lanes/words`, branch
`yard/delve/T1`, head `83f3b094`; the change is `90876505..83f3b094`). Paths below are from the lane's root; the
research folder is `docs/yard/delve/research/`. I changed no file in the lane. Every break below was made in a
copy outside the repository.

## The gate, part by part

The gate in `graph.ts`: "every claim tagged read, counted, inferred or judged; 40 references with no stops". The
T1 row of DESIGN 2.2 adds: 40 real references with hue, chroma and edge measures; the parity table, since the
theme names another game; a population on every reference figure.

| Part | Verdict | Evidence |
|---|---|---|
| Every claim tagged | Met, with one small overclaim (finding 7). | `tools/tags.py` re-run: research.md sections 1 to 8 split into 309 blocks, 3 listed (the 3 non-claims round 0 named), 433 citations, none unresolved. The 8 readers and `parity.md`: 1,728 blocks, 18 listed, 2,038 citations, none unresolved. Every figure the gate section states matches. |
| 40 references | Met. | `tools/refs.py check` exits 0; 662 reader rows, 593 entries numbered 1 to 593; `refs.py new` prints nothing. |
| 40 references with hue, chroma and edge | Met: 43 references (37 games, 6 photograph or print sets), 253 pictures, 0 failed. | `references/sources.json`, `references/references.json`. I re-measured Terraria (store), Hokusai (Commons) and the founder's base game (store page) from an empty cache: all three equal `references.json` field for field. Every reference mean and the summary recompute exactly from the per-picture data. `measure_refs.py table` reproduces look.md's measures table row for row. |
| The parity table | Met: 17 screens, each with every field and a `serves` line. | `parity.json`, `parity.md`. Every `source` id resolves in genre.md. The population's versions (Java 26.3, Bedrock 26.66) match minecraft.wiki's version template, read through its api.php. |
| A population on every figure | Met for what I sampled. | Each of the 43 references has one in `sources.json`. The funnel, the HowLongToBeat lengths, the speedrun medians (deckbuilders.md 3.4) and the probe (820 decisions, seeds, difficulty, commit, load) all name theirs. |

The gate is met. The findings below are tests that miss breaks and small holes in the tools. None of them changes
a number in the research as it stands: I checked the numbers directly.

## The architect's breaks, and two more

| Break | Expected | Result |
|---|---|---|
| An untagged bullet planted in `deckbuilders.md` | `tags.py` lists it | Listed. |
| An untagged bullet planted in research.md section 1 | Listed | Listed. |
| genre R75 removed from its References table | `refs.py check` fails | Fails three ways: the row is named by no entry, entry 460 names a missing row, and research.md's citation is unresolved. `tags.py` also lists parity.md's two citations. |
| A missing picture: a Commons title that does not exist, and a store screenshot no longer listed | `failed` names each | Both named, with the reason. A reference whose only picture failed is dropped from `refs`, and the summary counts 1. |
| `measure.py` changed by one comment line | `method` differs | `test_recorded_references_were_measured_by_todays_measure_py` fails and says to measure again. |
| One address planted in two readers' rows, with different scheme, `www.` and trailing slash | `refs.py new` prints one entry | One entry, 594, naming both rows; `check` fails until it is added. |
| A citation to a missing row, in research.md and in a reader | Unresolved | Both listed by `tags.py`; `refs.py check` lists the research.md one. |

## Breaks the tests or tools do not catch

Each was made in a copy, against the code's own tests or tools.

**Tags and references (on copies of the real files).**

| Break | Result |
|---|---|
| An untagged bullet under `### The founder` in look.md, in the section whose caption reads "Caption for every table in this section" | Not listed. The same in what-binds.md's section 1. The section rule (`readers.py` `_cover`) gives the caption's tag to every row and bullet, though the caption names tables only. No real bullet relies on it today: in look.md and what-binds.md it covers only rows; in story-sources.md the caption says "every list". |
| Entries 460 and 461 given each other's brackets | `refs.py check` exits 0. It checks that each row is named and each named row exists, not that the row's address is the entry's. |
| A bullet tagged `[read-only mode]`, one with a bare `[read]` and no source, one holding `` `[read` `` in a code span | All three count as tagged. |
| An untagged paragraph in research.md's "The gate" section | Not listed: the scan covers sections 1 to 8 only, as the architect set it. |

**`references/measure_refs.py`, 20 mutations against its 9 tests: 6 caught, 14 pass.** Caught: spread by nearest
rank, the summary weighed by pictures, a fetch failure dropped, a 10-hex method, the cache ignored, the plate job
run as a picture job. Pass: the band edge read from the whole plate; the plate edge read from the picture; red plus
orange as red alone; chroma set to 0, in a reference and in the summary; near-black read as saturation; every
picture marked upscaled; the brown threshold moved; the hue spread replaced by a band count; `roundZero` always
null; the first of two equal bands no longer dominant; Commons always fetched at full size; a store screenshot
matched by position, not by its pinned file; a picture measure.py could not read kept as a picture. The tests
check that the edge keys exist and that brown, tan and vivid sum to the orange band. They do not check any value
of chroma, red plus orange, near-black or the two figure edges, which are what the T1 row and LN9 ask for.

**`tools/`, 32 mutations against `test_tools.py`: 21 caught, 11 pass.** Of the 11, two change the tools' output
on the real files. In one, a reader's name just before an id mid-bracket ("from L75, deck R16") no longer sets the
reader, and 4 citations in research.md go unresolved (line 255 among them). In the other, `check` requires
check.md's rows to be named too, and lists 33 of them. The other 9 pass on the real files too: ranges in brackets
and in citations, wrapped entries, a file citing its own table, a headline after a heading, bare id brackets, HTML
comments, an empty or unknown reader in a bracket.

**`engine/probe-search.ts`, 17 mutations against its 10 tests: 10 caught, 7 pass.** Pass: the check that the
expansions read from the plans agree with the search's cap flag, removed; the summary's cap hits set to 0; its
`ms` read from the bot's time; chance plays and engine steps set to 0; the summary's leaves read from expansions,
and its expansions from plays. The committed `probe-search.json` is right: its summary recomputes exactly from its
820 decisions, and research.md's probe figures (median 27 expansions, 47 leaves, p90 159; 31 searches at 16 to 29
plays with median 212 leaves, 41 expansions, 12.6 ms; 8.8% worse, 3.5% without chance; 21.8 ms and 2.1 ms) match
it.

## Other checks

- Each unit's commit touches only its paths; the join touches only research.md. No picture is committed;
  `thumbs.json` and `round-zero.json` hold measures, and round-zero.json's rows equal look.md's table at
  `90876505`.
- No private host, address, key or local path in the change. It cites five public GitHub repositories of third
  parties by address (decision 1).
- The 250 rows of the readers' "Belongs to one game" tables all reach research.md's list, some reworded.
- The asks the architect set, `T1-refs` and `T1-parity`, are filed. No open ask is addressed to words.
- look.md's findings 1, 2, 4 and 10 match `measure_refs.py counts` and the table. `measure_refs.py compare`
  flags 0 of 35 against round 0.
- The integrator's finding stands: what-binds.md's rows write `yard-trunk/` paths that `refs.py new` cannot
  merge. Entries 583 to 593 join them by hand, correctly.

## Findings, worst first

Worst is on a 1 to 5 scale; 5 would fail the gate.

1. **3. `test_measure_refs.py` misses wrong measures.** Fourteen mutations pass (listed above), among them
   chroma at 0, red plus orange as red only, near-black read as saturation, and the band and plate edges swapped.
   A fixer adds a fixture test that pins chroma, red plus orange, near-black and the three edge kinds to known
   values (a striped picture whose band and plate edges differ), and one that a measure.py error lands in
   `failed`.
2. **2. A "Caption for every table" covers bullets.** `readers.py` `_cover` gives a section caption's tag to rows
   and bullets alike, so an untagged bullet in look.md's "The references, looked at" or what-binds.md's
   section 1 passes `tags.py`. The fix: a "table" caption covers rows only and a "list" caption covers bullets
   only, with a planted bullet under a table caption in `test_tools.py`.
3. **2. `refs.py check` does not compare an entry's address with its rows' addresses.** Swapped brackets pass.
   The fix: `check` warns when no row an entry names shares its normalised address (site-name rows such as
   "Wikipedia" excepted), with a planted swap in `test_tools.py`. On today's list, 12 entries differ by that
   loose rule, all benign: site names against addresses, and rows that name two files.
4. **2. The probe's silent-failure guard and its summary are untested.** Removing the cap cross-check in
   `measure()` passes, as do wrong summary fields. The fix: a test that plants a SearchResult whose plans disagree
   with its `capHit` and expects the throw, and one that checks each summary spread against its own field.
5. **1. Bracket words that are not tags count as tags.** `TAG` matches `[read-only`, a bare `[read]` with no
   source, and a tag inside a code span. Today only captions use a bare `[read]`. The fix: the tag word must be
   followed by `]`, `:`, `,` or a space and an id, and code spans are stripped first.
6. **1. Two rules the real files depend on are untested.** A reader's name just before an id inside a segment
   ("from L75, deck R16") sets the reader, and 4 research.md citations depend on it. `check` leaves check.md's
   rows out of the required list. No test plants either.
7. **1. The gate's line 1 says none of the 18 listed reader blocks is a claim.** `engine-costs.md:20` holds claims
   (the cap does not bind on a two-play turn; the run layer is 1,624 lines) that point to their sections but
   carry no tag, and `engine-costs.md:248` is a quote tagged `[the kickoff]`, not `[read: ...]`.
8. **1. L55 is met in part.** Some unreached items say the browser or the API was not tried: Reddit's threads
   and the lava lists (genre.md), Polygon's and Sports Illustrated's Stacklands pieces (craft-build-dig.md), and
   pages whose addresses round 0 did not keep (deckbuilders.md, siege-and-space.md). All are "may" items, and
   each gives its reason.

## Late notes

As `run/late-notes.md` stood at my last read: LN1 to LN10, no row added while I worked.

- LN1 taken: I checked the stage as the harness ran it, through its lane, units and join.
- LN2 not mine: how a turn plays is T3's.
- LN3 not mine: the defining mechanic is T3's.
- LN4 taken: I checked that the research covers digging, crafting, building and surviving, and that the founder's
  screens are read as a reference (parity.json).
- LN5 not mine: Four Dollars' animation; the ask `T1-ln5-scope` stands.
- LN6 taken: I checked that the round adopted round 0's reading and did only the T1 row's debts and section 8's
  gaps; the 35 references were measured again only to add chroma and edges, with 0 of 35 moved past 3 points.
- LN7 taken: I checked that every reader's "Belongs to one game" row reached research.md's list.
- LN8 not mine: the story is T2's. Frame B in research.md 4.1 flags its own colliery risk.
- LN9 not mine: the look is T6's. I checked the red plus orange and near-black figures it will read (finding 1
  says their tests are weak; the values are right).
- LN10 not mine: the drafts are T3's. I checked the probe figures they will carry.

## Decisions

| What | Alternative | Evidence | Overrule |
|---|---|---|---|
| Public GitHub addresses of third-party repositories (solvers, mods) are citations, not the "account names" the Public rule forbids | Report them as a breach | The rule guards the run's own hosts and accounts; these are public works cited as sources | Replace each with its project page, or drop it |
| Re-measured three references from the web, into a cache outside the repository | Re-measure from the integrator's cache | The architect asked for a re-measure from the list; an empty cache tests the fetch too | Re-run with `--only` on other ids |
| Counted a rule-set length's population as stated in its reader's section (deckbuilders.md 3.4), not beside each figure in research.md | Ask for the population at every mention | DESIGN 3.4 asks that the figure carry it; the reader states it once over the table, and research.md cites that section | Repeat each population where research.md quotes it |
| Findings ranked on a 1 to 5 scale, 5 a gate failure | No scale | The schema asks for "worst"; the integrator used 1 for a hand-fixed join | Re-rank |

## What was done and what is open

**Done:** the gate checked part by part and met; the architect's five breaks and two more made, all caught; 69 code
mutations run against the three test suites; three references re-measured from an empty cache, equal; the
references, probe and gate figures recomputed from their data, all consistent; the parity table, the "Belongs to
one game" list, the asks, the paths and the public-repository rule checked.

**Open, worst first:**

- Findings 1 to 8 for a fixer; none blocks the gate.
- The integrator's open items stand: the asks `T1-refs`, `T1-parity`, `T1-story-table`, `T1-ln5-scope`,
  `T1-ln4-holder` and `T1-art-poses`; `check.md`'s 29 untagged blocks; the beam test on a board, which waits for
  T3; the unreached sources in research.md section 8.
- I re-measured 3 of the 43 references, not all of them; the integrator reports a full clean-cache run equal.
