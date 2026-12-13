# T1 r1 p0, fixer

Stage T1 (research) of `last-train`, round 1, shape `build`. Words lane (`yard-trunk-lanes/last-train/words`), base
`282e1a91b`. 2026-12-13. Scratch: `yard-trunk-lanes/last-train/scratch/T1/r1/p0/fixer/` (the name searches, the copied
picture cache, the base tree the new tests were run against). Nothing is committed; every changed path is under
`docs/yard/last-train/research/`. No file shrank.

## What was fixed, finding by finding

1. **The 4.4 names check failed, and research.md said it passed.** The closing paragraph of 4.4 named its own plant
   word. It now describes the plant without naming it, and the check exits 0. The gate section's counts are restated
   at this round: 345 rows, 1,591 blocks, 1,897 citations, gate examined 1,640.
2. **"The Hell-Bound Train" was offered as free.** Robert Bloch's "That Hell-Bound Train" (1958, Hugo 1959) holds the
   title. It is a deal with the conductor of a black train bound for Hell. New row `underworld-66` holds `hell bound
   train` and `hellbound train`. The 2011 comic of the story uses the second spelling. 4.4 now offers the 1910 song's
   matter and not its title. underworld.md finding 1, research.md finding 11 and both copy-check tables name the story.
3. **The frame "The Devil's Railroad" is a 2000 AD serial's title.** The name also belongs to a 1981 Longarm novel and
   to the Madeira-Mamoré Railroad, where thousands of workers died. New row `underworld-67` holds the name. The frame is
   now **The Stockyard Line**, which the five sources show no work using. The other wording in the research that used
   the name as a phrase now says "a railroad the Devil runs".
   **The cause behind findings 2 and 3:** 4.4 checked its names only against the belongs match strings. New section 4.5
   searches every 4.4 name in five sources (English Wikipedia, Wikidata, Open Library, MusicBrainz, Steam). It records
   which works share each title. The new underworld references R79 to R83 hold what was read.
4. **"Fight its way out" is unsupported for Steer Madness.** I read the store's long description: Bryce was "recently
   rescued from the slaughterhouse". cows.md now says two games fight out of a slaughterhouse (R1, R3) and a third has
   a rescued steer (R2), each sentence with its own tag. R2's References row and table row now record the long
   description. research.md's "get out" already held, so it is unchanged.
5. **A hand-edited measure passed.** `measure_refs.py measure` now writes `seal`, a digest of every value except the
   date. `references.json` was measured again from a copy of the integrator's cache. Only the seal line changed. The
   new test fails on any hand edit; a +0.2 plant on longhorns' second picture fails it. When `$LAST_TRAIN_REF_CACHE` is
   set, a second test measures one reference per family again and compares the values. I filed ask `T1-refs-seal`
   so the harness's single copy of the script keeps the seal and the gate checks it.
6. **A common word was a match string.** cows-21 now matches `cowmen thugs`, the game's own phrase, and its
   `instead` keeps "cowman" in its plain sense. The other rows were scanned against the system dictionary. Nine
   one-word strings are kept as tied to their work (decision below). Lint's gap (it accepts "train") is ask
   `T1-lint-common-word`.
7. **An address in sources.json passes the gate.** That is the harness's gap, ask `T1-sources-address`. The folder's
   own test now holds both JSON files to the no-address rule. It passes at head, because neither file holds an address.

The verifier also noted two method tags in look.md that named no source: `[read: the script]` and `[read, words
mine]`. The first now cites the script's repository path. The second is now `judged`.

## Checks, with exit codes

| Command | Exit | Result |
|---|---|---|
| `pnpm yard check --stage T1 --game last-train` (lane's `yard/`) | 0 | `research.tags` pass, examined 1,640 |
| `belongs.py lint --dir docs/yard/last-train/research` | 0 | 8 files, 345 rows |
| `belongs.py check ... research.md --section 4.4` | 0 | no hit |
| `tags.py --dir docs/yard/last-train/research` | 0 | 1,591 blocks, 1,897 citations, nothing listed |
| `python3 -B -m unittest discover -s docs/yard/last-train/research -p test_research.py` | 0 | 5 tests |
| the same 5 tests on a tree of the base (`git archive 282e1a91b`) | 1 | 4 fail, as each regression test should |
| `unittest discover -s references -p test_measure_refs.py`, with and without the cache | 0 | 39 tests; 1 skipped without the cache |
| the same with the base's `references.json` | 1 | `test_references_json_is_as_measure_wrote_it` fails |
| `pytest yard/tools/research/test_tools.py` | 0 | 50 passed |

I did not run the words loop (`pnpm game`): only an integrator runs it. It fails one harness test at the base, which
is ask `T1-loop-w1-ln238`.

## Asks

- Filed: `T1-lint-common-word` (harness) and `T1-refs-seal` (harness).
- Still open and waited on: `T1-sources-address`, `T1-tags-no-map`, `T1-loop-w1-ln238`.

## Late notes

Read at the start, at each notes append and before finishing: 17 rows, LN209 to LN225, unchanged.

| Row | Status | How |
|---|---|---|
| LN209 | not mine | the session builds the game; this round only fixes research text |
| LN210 | taken | the renamed first frame (The Stockyard Line) still holds the plot as the owner said it; 4.1 is otherwise unchanged |
| LN211 | taken | the names that puns or titles would echo were searched (4.5); two near titles are held so a pun cannot take them |
| LN212 | not mine | balance belongs to T3; no finding touched it |
| LN213 | taken | the Devil's train and its damned passengers stay free as matter; the song's title is held (underworld-66) |
| LN214 | not mine | the install rule belongs to T3; no finding touched it |
| LN215 | not mine | the firing order belongs to T3; no finding touched it |
| LN216 | not mine | an example for T3 to build; no finding touched it |
| LN217 | not mine | an example for T3 to build; no finding touched it |
| LN218 | not mine | belongs to T3; no finding touched it |
| LN219 | not mine | belongs to T3; no finding touched it |
| LN220 | taken | the Devil-beside-the-train frame names were searched; the frames still read the three bosses as before |
| LN221 | taken | the references' measures are sealed and measured again from the cache, with no value changed |
| LN222 | not mine | the drawn train belongs to T6; no finding touched it |
| LN223 | not mine | belongs to T3; no finding touched it |
| LN224 | not mine | belongs to T3; no finding touched it |
| LN225 | not mine | the owner's verdict, placed at T0 |

## Decisions

- **The first frame is renamed The Stockyard Line.** Alternatives: The Down Line, a railway term that fills Wikipedia's
  station articles; The Wrong Way Out, which holds a 1967 book and two recordings. Evidence: the 4.5 search. Overrule: rename it
  in 4.1, 4.4, 4.5 and `underworld-67`'s `instead`.
- **One row a title, and its spellings in that row.** Bloch's row holds both spellings, because his story's 2011 comic
  uses the second. The 2000 AD row also covers the novel and the railroad that share its title. Alternative: one row
  for each holder. Lint allows a match string in one row only. Overrule: split the rows.
- **Nine one-word match strings are kept although the dictionary holds them:** supercow, animalism, bobbery,
  metallicize, boneshaker, keld, hearthstone, reckoners, unrailed. In a card game about a train, each would echo the
  work that holds it. `cowmen` is different: it is the plain plural of cowman, so a cattle game uses it in its own
  sense. Alternative: move boneshaker and hearthstone to `instead` as well. Overrule: remove them from `kept` in
  `test_research.py` and change their rows.
- **The 1862 raid, the 1903 film and the traditional songs stay free.** Each title belongs first to a public-domain
  work, and the later works that share it retell that work. Bloch's story is different: it is a separate modern story
  with the game's own premise, a train to Hell. Overrule: hold any of these titles with a row, as was done for Bloch's.
- **A seal, not a re-measure in every run.** A fresh checkout has no picture cache, so only the seal can fail there. The
  re-measure runs when the cache is named. Overrule: drop the seal and require the cache.

## Done and open

**Done:** findings 1 to 6 fixed in the research and its belongs list, each with a regression test that fails at the
base; finding 7 held by a folder test while its ask waits; the two look.md tags fixed; two asks filed; the gate, lint,
the 4.4 check, tags.py and every test pass.

**Open:**
- `research.tags` and tags.py still read no JSON: ask `T1-sources-address`. This game's own test holds the rule.
- A hand-edited references file still passes the gate: ask `T1-refs-seal`. This game's tests catch it.
- belongs.py lint still accepts a common word alone: ask `T1-lint-common-word`. This game's test holds its rows.
- tags.py finds no unknown reader when a folder has no research.md: ask `T1-tags-no-map`.
- The loop fails one harness test, and it fails at the base too: ask `T1-loop-w1-ln238`.
