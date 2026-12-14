# T1 r1 p0, integrator: the join

Stage T1 (research) of `last-train`, round 1, shape `build`, words lane
(`yard-trunk-lanes/last-train/words`). 2026-12-13.

## What was done

- **Checkpointed each unit's result**, naming its paths, in the contract's order:

  | Unit | Commit | Files |
  |---|---|---|
  | genre | `6a305fcfb` | `genre.md`, `belongs/genre.json` |
  | order | `5678a6c5f` | `order.md`, `belongs/order.json` |
  | growth | `dae0a12e4` | `growth.md`, `belongs/growth.json` |
  | rails | `4753a4192` | `rails.md`, `belongs/rails.json` |
  | underworld | `bbf49e067` | `underworld.md`, `belongs/underworld.json` |
  | cows | `9c70296e1` | `cows.md`, `belongs/cows.json` |
  | look | `2bc94ebe9` | `look.md`, `references/` (4 files), `belongs/look.json` |
  | house | `1e685cb91` | `engine-costs.md`, `what-binds.md`, `engine/` (2 files), `belongs/house.json`, `belongs/own.txt` |
  | join | `282e1a91b` | `research.md`, and three one-line fixes in `cows.md`, `engine-costs.md`, `what-binds.md` |

  No checkpoint shrank a file. All paths are under `docs/yard/last-train/research/`.
- **Wrote `research.md`** (1,243 lines) to the architect's outline: the reader table (genre, order, growth, rails,
  underworld, cows, look, engine, binds, belongs, tools), the tags paragraph, the gate, and sections 1 to 10:
  sixteen findings that change later stages; the kind and the train as a machine (D1e, D1, D2, D3 side by side in one
  table; D2k and D2p; two-use cards; growth); the train as a battlefield (D4, D4w, D4b, the damned); story matter
  (three frames joined from the seven seeds, each holding LN210; tone and puns; the owner's names as checked; every
  proper name proposed, checked); the look (the families' measures, five directions, the drawn train); what binds, what
  the yard has spent, the engine's D8; one copy-check table of 35 rows from all seven readers' 41 rows and the yard's
  own; the 91 questions by stage and row; where readers agree, lean apart, and the forks; what could not be reached;
  and the belongs table as `belongs.py table` prints it.
- **Fixed what the join surfaced in the readers** (each a line):
  - `engine-costs.md` line 107 and `what-binds.md` line 40: five citations ("`wc -l` of R19", "`grep` of R8, R9, R10,
    R11") resolved while no reader table existed and became "no reader 'of'" once `research.md` named the readers.
    Reworded so the id starts the segment. Ask `T1-tags-no-map` files the tool gap.
  - `cows.md` line 231: two "Not reached" bullets run together on one line; split.
- **Filed four asks to the harness** in `run/asks.jsonl`: `T1-loop-w1-ln238`, `T1-tags-no-map`,
  `T1-rendered-route`, `T1-train-growth-reading`. No owner ask: every choice the research leaves is a later stage's (decisions below).

## Checks, with exit codes

All from the lane's root unless marked; scratch output in
`yard-trunk-lanes/last-train/scratch/T1/r1/p0/integrator/`.

| Command | Exit | Result |
|---|---|---|
| `python3 -B yard/tools/research/belongs.py lint --dir docs/yard/last-train/research` | 0 | 8 files, 343 rows |
| `python3 -B yard/tools/research/belongs.py check --dir docs/yard/last-train/research docs/yard/last-train/research/research.md --section 4.4` | 0 | no hit; a planted "Moophisto" on a scratch copy lists cows-11, exit 1 |
| `python3 -B yard/tools/research/tags.py --dir docs/yard/last-train/research` | 0 | 10 files, 1,573 blocks, 1,881 citations, nothing listed (before the join's fixes: 5 unresolved, exit 1) |
| `python3 -B -m unittest discover -s references -p test_measure_refs.py` (in the research folder) | 0 | 35 tests OK |
| `python3 -B -m pytest yard/tools/research/test_tools.py` | 0 | 50 passed |
| `measure_refs.py measure references/sources.json --cache <empty scratch folder> -j 2` | 0 | 49 references, 216 pictures, 0 failed, method `6fb7d8d6992a`; key by key equal to `references.json` but `measured` |
| `grep -oh 'Q-[a-z]*-[0-9]*'` over `research.md`, and over the nine readers, compared | — | 91 and 91, the same set |
| `pnpm yard check --stage T1 --game last-train` (lane's `yard/`) | 0 | `research.tags` pass, examined 1,622: 1,573 blocks over 10 files, 49 references (216 pictures, 0 failed) |
| `pnpm game --game last-train` (lane's `yard/`) | 1 | 1 of 35 steps fails (fast tests 5,351 and harness tests 556 pass); it fails at the base: `harness/intake/test/apply.test.ts:228` expects W1's brief lines without LN238, the pool row 97191afda added. It fails alone too, not from load; no `yard/` file differs from the base (ask `T1-loop-w1-ln238`) |

**The gate's counts, as the brief asks:** untagged claims left: 0 (tags.py lists nothing over 1,573 blocks); visual
references measured: 49, none failed, at least the limit `research.references`.

## Asks

- **Filed:** `T1-loop-w1-ln238` (harness): the loop's one failing test, at the base; the stage's end runs the loop.
  `T1-tags-no-map` (harness): tags.py lists no unknown reader when the folder has no `research.md`, so units
  cannot catch it; a test should fail on the plant. `T1-rendered-route` (harness): LN221's "fully rendered" may mean
  rendered from models, and T6's built route takes only cube models. `T1-train-growth-reading` (harness): how the
  LN212 checks (`bold.spike-proved`, `bold.routes`, `bold.far-stronger`, `fights.safe-wait`) read an installed card that
  fires every turn.
- **Already open, not this stage's to close:** `T1-refs-tool` and `T1-refs-batch` (harness, filed by the architect and
  `look`); the fourteen `LN*-holder` asks intake filed.
- **Hand-offs:** no unit's hand-off names an ask it did not file.

## Late notes

Read at start, at each notes append and before finishing: 17 rows, LN209 to LN225, no row added.

| Row | Status | How |
|---|---|---|
| LN209 | taken | the join is this session's; the drawn train and its route for pictures this session makes are carried (finding 15, ask `T1-rendered-route`) |
| LN210 | taken | the three frames of 4.1 each hold the plot as the owner said it; tone in 4.2; told until `words.cow-plot-census` exists (ask `LN210-holder`, intake's) |
| LN211 | taken | 4.2 (where puns sit, the spent moo pun, one mouth, off-limits jokes); Q-cows-2, 6, 8, 10 in 8.1 |
| LN212 | taken | findings 2, 9 and 10; section 2.2's cost column; 6.3; ask `T1-train-growth-reading` |
| LN213 | taken | 3.5 (the damned); finding 5 (the boiler as overload); the stops fork in 9.3 |
| LN214 | taken | 2.1 to 2.3; K1; the install fork in 9.3 |
| LN215 | taken | findings 1 and 9; 2.2's order column; the firing-point fork |
| LN216 | taken | finding 4 (chains of two against the owner's three); finding 9 (where the three cards work) |
| LN217 | taken | 2.4's D2k table, one row a kind, with the owner's card beside it; finding 4 |
| LN218 | taken | findings 6 and 7; 2.5; K3 |
| LN219 | taken | finding 8; 3.2 and 3.3; K8, K9 |
| LN220 | taken | 3.4 (the three bosses' kinds); 4.3 (their names checked); K10, K11 |
| LN221 | taken | findings 14 and 15; 5.1 to 5.3; ask `T1-rendered-route` |
| LN222 | taken | 5.3 (sizes at the narrowest box); K13; Q-look-2, Q-house-7 |
| LN223 | taken | finding 3 (rare, reached, answered by foes); 2.4's D2p table; Q-order-8 |
| LN224 | taken | finding 3 (the hand beside the engine); 3.3 (the way ahead); finding 5 (overload on purpose) |
| LN225 | not mine | the owner's verdict on the idea, placed at T0; nothing for research to do |

## Decisions

- **No owner ask.** The hero's sex (Q-cows-1), the death on screen, who runs Cow Hell, the track ahead against L75, the
  train's finish and vibrancy are each a later stage's choice with a stated way to settle it (research.md 9.3).
  Alternative: carry the hero's sex or "fully rendered" to stop 1 now. Evidence: BRIEF 5.37 leaves the cast to T2; T6
  writes its own references file; L75's variant is built beside the example by DESIGN. Overrule: an owner ask naming
  the choice.
- **Three frames, not four.** The seven seeds fall into three readings: the Devil's railroad (four seeds' shared
  stockyard and stock cars), the round-up and final sale, and the company works. Alternative: a fourth from F-cows-2's
  dairy town alone. Evidence: F-cows-2 and F-rails-2 both make Cow Hell a company, so they join F-underworld-3.
  Overrule: split The Company Line in 4.1.
- **One copy-check row a work.** Where two readers checked one work (Monster Train, Cobalt Core, Sunless Skies,
  Choo-Choo Charles, Hard West 2, Spiritfarer), research.md joins their lines and lists both row ids. Alternative: keep
  41 rows. Overrule: split a row.
- **Section 8 lists each question once, under its first stage.** A question for T2 and T6 sits under T2, its stages
  shown. Alternative: repeat it under each stage. Overrule: regroup.
- **The readers' three faults fixed at the join** rather than sent back: each is one line of form, not of content.
  Alternative: a fixer round. Overrule: revert `282e1a91b`'s three reader lines and send them to their units.
- **Cow and Chicken's Red Guy stays `underworld-65`; Moo Moo Farm stays `cows-15`.** Lint lets one match string have one
  owner row; both are where they were found (9.2). Overrule: move the strings.

## Done and open

**Done:**
- Every unit's paths checkpointed; `research.md` written and checkpointed; three reader lines fixed.
- belongs lint, the 4.4 names check, tags.py, the reference script's tests, the research tools' tests, the empty-cache
  re-measure, the Q-id grep and the gate, each passing; the loop failing one base test (above).
- Four asks filed.

**Open:**
- The loop fails one harness test at the base, so the stage's end will meet it until `T1-loop-w1-ln238` is answered.
- `T1-tags-no-map`, `T1-rendered-route`, `T1-train-growth-reading` (filed here); `T1-refs-tool`, `T1-refs-batch` and the
  fourteen `LN*-holder` asks stay with the harness.
- The makers' reasons and the counts listed in research.md section 10 were not reached by any reader.
