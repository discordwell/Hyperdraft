# T1 r1 p0, integrator: the research joined

Stage T1 (research) of `only-skating`, round 1, the join. Lane: words. Every path is from the lane's root. Written
2026-12-13.

## What was done

- **Checkpoints.** One commit a unit, naming its paths, in the architect's order: skate `b5768b76d`, founder
  `c61db1067`, genre `a75c81e7d`, chaos `20ddaf1cd`, grimdark `8dfcc9bba`, xenos `eefc0b0ea`, style `7a1e0d830`, look
  `4a0dc9967`, house `2bd0781f1`; then the join `cb193128c`. No unit's result shrank a tracked file.
- **`docs/yard/only-skating/research/research.md`.** The head and its reader table (12 rows), the gate's counts, then
  sections 1 to 10 as the architect laid them out: nine findings for later stages; the kind (skating, the founder's
  screens, the deckbuilder and the chain, growth, the bargain); the parties (the census, a cast map of 38 tropes, the
  four wants, how many parties fit); four frames from eight of the nine seeds; tone; what the game takes nothing of; the
  names list (4.4); the look; what binds; one copy-check table of 48 rows; the 93 questions by stage; disagreements and
  forks; what was not reached; and the belongs table `belongs.py table` prints (540 rows).
- **`docs/yard/only-skating/research/test_research.py`.** Ten tests, for rules the harness does not hold yet:
  - section 4.4 passes the names check, and "Trazyn" planted there fails it;
  - the frames (4.1) hit no row, with the seeds' ids taken out, and a planted "Imperial Guard" fails them;
  - the cast map's trope names hit no row (the regression for finding 2 below);
  - no single-word match string is a dictionary word, alone or by stem, but for 11 kept words, each with its reason
    (ask `T1-lint-common-word`);
  - no address in `references/*.json`, `parity.json` or `titles/*.json` (ask `T1-sources-address`);
  - no measured reference is a Warhammer 40,000 work, and a planted one is caught;
  - `parity.json` loads with the harness's reader, and every row has a tagged `serves`, a `source` and `checked`;
  - section 8's question ids and the readers' are the same set;
  - `belongs/own.txt` is shape H and holds none of "imperial guard", "orks", "trazyn" or "chaos" (LN274).
- **Asks filed.** `T1-ln274-holder` to the harness, and `T1-session-clock` to the owner (below).

## Checks, with exit codes

| Check | Exit | Result |
|---|---|---|
| `python3 -B yard/tools/research/belongs.py lint --dir docs/yard/only-skating/research` | 0 | 9 files, 540 rows |
| `belongs.py check --dir docs/yard/only-skating/research docs/yard/only-skating/research/research.md --section "4.4"` | 0 | no hit |
| `titles.py lint` | not run | no `titles/` file exists; every unit's fill wrote source lines, not names |
| `python3 -B yard/tools/research/tags.py --dir docs/yard/only-skating/research` | 0 | 11 files, 1,584 blocks, 2,249 citations, nothing listed |
| `python3 -B -m unittest discover -s references -p test_measure_refs.py` (in the folder) | 0 | 39 pass with `$ONLY_SKATING_REF_CACHE`; 39 run, 1 skipped, without |
| `measure_refs.py measure` from an empty cache in my scratch, `-j 2` | 0 | 52 references, 282 pictures, 0 failed; equal to `references/references.json` key by key, seal included |
| the parity load (founder's command, from `yard/`) | 0 | `[ 15, 24 ]` |
| `python3 -B -m unittest discover -s docs/yard/only-skating/research -p test_research.py` | 0 | 10 tests |
| `pytest yard/tools/research/test_tools.py` | 0 | 50 pass |
| `node --test docs/yard/only-skating/research/engine/census.test.ts` (house's tool) | 0 | 5 pass |
| `pnpm yard check --stage T1 --game only-skating` (the gate) | 0 | `research.tags` pass, examined 1,636, at `cb193128c` |
| `pnpm game --game only-skating` (the loop) | 0 | ok in 272 s; `intake/test/bind.test.ts` timed out under load and passed run again alone (13 tests) |

**Untagged claims: 0.** **Measured references: 52, none failed** (the limit `research.references` is in
`yard/harness/targets.ts`).

## Findings

1. **Five match strings are dictionary words by stem.** `bloodletters` (chaos-46), `obliterators` (chaos-56),
   `ultramarines` (grimdark-10), `astartes` (style-1) and `goffs` (xenos-9) passed the units' exact-word checks; their
   singulars (bloodletter, obliterator, ultramarine, Astarte, goff) are in `/usr/share/dict/words`. Each names its work
   in a grim far-future game with daemons, so the join keeps them, each with its reason in `test_research.py`. The
   units' own kept words are kept too: hearthstone, chaos, bloodthirster, warcraft, starcraft, lawgiver.
2. **Two of grimdark's trope names hit its own rows.** "The throne-bound god-emperor" hits grimdark-6 and "the street
   judges" hits grimdark-85 (`belongs.py check --items`). research.md calls them "the ruler bound to a throne" and "the
   police who sentence on the spot"; `grimdark.md` section 4 still holds the old names.
3. **One frame seed meets a spent frame.** F-chaos-2 makes the dark gods a crowd that bets and cheers; beast's video
   frame spent a crowd and its hype (what-binds.md finding 6). research.md 4.1 carries the other eight seeds.
4. **The readers lean four ways on the collector's ground** (a skate spot; the metal dead's reclaimed tombs; the series'
   "Stay off my lawn!"; the King Below's King, spent). research.md 9.2 sets them side by side for T2.
5. **LN269's rule names green brutes; the xenos reader did not count green as the trope's** (one work not by Games
   Workshop read). The owner's row stands as given; research.md 9.2 notes it against direction E's lime.
6. **LN274's names half can be held by a check that exists.** `research.names` reads every belongs match string in the
   game's words, and 128 rows are Warhammer 40,000's or Games Workshop's. Ask `T1-ln274-holder`.

## Asks filed

- `T1-ln274-holder` (to harness): bind LN274, and LN270's name half (xenos-15 to xenos-22), to `research.names`.
- `T1-session-clock` (to owner, with a plain question and a default): the founder times each session; L75 bars a
  countdown by default; the clock is the owner's choice at stop 1.

No hand-off named an ask that its unit had not filed: `T1-cite-carry` (genre), `T1-titles-name-left` (xenos) and
`T1-threat-loot` (house) are in `run/asks.jsonl`.

## Decisions

- **Five more dictionary words kept as match strings** (finding 1).
  - Alternative: lengthen each to a phrase (`chaos obliterators`, `ultramarines chapter`) or check it by eye.
  - Evidence: each plural reads as its work in this game; a phrase would miss the bare name.
  - Overrule: drop the word from `kept` in `test_research.py` and change the row.
- **Two trope names reworded in research.md only** (finding 2).
  - Alternative: edit `grimdark.md`, a unit's file.
  - Evidence: research.md is what later stages read; the reader's table stays its own record.
  - Overrule: a fixer rewords `grimdark.md` section 4.
- **F-chaos-2 left out of the frames** (finding 3).
  - Alternative: a fifth frame from it.
  - Evidence: B5.16-own-turn and what-binds.md section 4.
  - Overrule: add it to 4.1.
- **Each question placed once, under the first stage it names**, with A3's listed by id in 8.5.
  - Alternative: repeat a question under every stage it names.
  - Evidence: the test needs each id once; a repeat adds no reading.
  - Overrule: repeat them.
- **Two tests beyond the architect's list:** the frames and the cast map against the belongs rows.
  - Evidence: the verifier checks every frame against the belongs files, and finding 2 is the class.
  - Overrule: delete the two tests.
- **The session clock filed to the owner** with `"to": "owner"`, as beast's T1 filed its licence question, since the
  stop page reads owner asks by that field (`yard/harness/run/asks.ts`, `ownerAsks`).
  - Alternative: `"to": "harness"`.
  - Overrule: change the field.

## Late notes

Read at the start, at each append to my notes file, and before finishing: LN257 to LN274, 18 rows, unchanged.

## Done and open

**Done:** the nine units checkpointed; research.md and test_research.py written and checkpointed; every check above
run; two asks filed.

**Open:**

- The setting's catalogues stay off the titles lists until the harness answers `T1-titles-table` and
  `T1-titles-name-left`.
- A pursuer whose turns only take gold reads idle until `T1-threat-loot` is answered.
- LN274 has no holder until `T1-ln274-holder` is answered.
- The session clock waits on the owner (`T1-session-clock`).
- The folder's test holds `T1-lint-common-word` and `T1-sources-address` until the harness does.
- Thirteen trope rows rest on one source or none for their cues (grimdark 8, xenos 5).
- The sources under research.md section 10 were not reached.
