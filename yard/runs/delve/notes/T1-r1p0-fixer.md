# T1 r1 p0 fixer: notes

Lane: yard-trunk-lanes/words, head 83f3b094, clean. Late notes LN1..LN10 read at start; no new rows.
Task: fix verifier findings 1-8 (+ integrator's yard-trunk/ prefix finding) at cause, each with a regression test.

## Plan (late notes re-read: LN1..LN10, unchanged)
Baseline green: test_tools 15, test_measure_refs 9, probe-search 10.
- F2 section caption: table→rows only, list→bullets only (readers._cover) + planted test.
- F5 TAG: word must be followed by ] : , ; or space; code spans blanked first (own_tag, citations, trailing caption).
- F6 tests: "L75, deck R16" reader-before-id; check.md rows not required.
- F3 refs check: entry address vs named rows' addresses (mergeable only; trailing '.' stripped). Real files: 1 hit (326 R.U.R. trailing dot) → strip dot.
- Integrator: what-binds rows `yard-trunk/...` → repo paths; research.md entries 365-387,581,582 too; refs check flags a repository row whose first folder is not at the repo root.
- F1 measure_refs tests: pinned values; fake Commons/Steam APIs; planted unreadable cache file; roundZero; dominant tie; hue_spread.
- F4 probe: expansionsOf throws on cap disagreement; summarise field test; chance/steps test.
- F7 engine-costs.md:20 tags, :248 [read: the kickoff]; research.md gate counts.
- F8 L55 items: Reddit, lava lists, Polygon/SI Stacklands, EGS/Automaton/GamesRadar, Medium essays.
## Done so far
- F2, F5, F6, F3, integrator: readers.py/refs.py fixed; what-binds 35 rows + research.md 21 entries rewritten to repo paths "(yard-trunk)" (scratch trunk_paths.py). 7 new tests in test_tools.py (22 pass); mutate_tools.py: all 8 mutations caught.
- Real files: refs check 0, new 0. tags: +3 legends now listed (craft:11, look:15, engine:25) since code-span tags no longer count; check.md 30.
- F7: engine-costs.md:20 tagged [read: check §3.4; ...], :248 [read: the kickoff]; research.md gate line 1: readers list 19 (was 18; +3 legends whose only tag was in code, -2 fixed), check.md 30.
- F1: 8 new tests in test_measure_refs.py (17 pass); scratch mutate_refs.py: all 14 surviving mutations + 2 control caught.
- Late notes re-read: LN1..LN10, no new rows.
Next: F4 probe tests, then F8 fetching.
- F4: expansionsOf throws on cap disagreement (measure passes seed/turn as `at`); tests: disagreement throws, summarise field-by-field, chance/steps equal a fresh re-run. 13 pass; scratch mutate_probe.py: 7/7 caught.
- F8 so far: Reddit thread 4u3ygg read whole via Wayback old.reddit copy 2023-06-06 (41 comments, 32 top-level; 30 stories coded: 13 deaths, 15 shelter, 6 lost, 4 couldn't break). SI + Polygon Stacklands reviews via Wayback (folded craft R76, R77). Medium MT (2023-11-27) + FiTS (2024-05-31) via Wayback; Epic FiTS feature via store content API (2024-02-28) → siege R95-97 (not folded yet). Automaton S&D via WP API (deck R84, not folded). GamesRadar not found. Lava lists: listicles, one % page (expertbeacon) 403 + Cloudflare on WP API, no Wayback → browser next (lock taken).
- Browser used once (expertbeacon), pane closed, lock released.
- Folded: genre (R112, §7, §12), craft (R76, R77), siege (R95-97), deck (R84); research.md entries 594-600 "Added for the gaps", finding 15, §8, gate counts (600 refs, 669 rows, 1,730 blocks, 434 citations).
- Final: test_tools 22, test_measure_refs 17, probe 13 pass; refs check 0; report written to results/T1/r1/p0/fixer.md. Late notes at last read: LN1..LN10.
