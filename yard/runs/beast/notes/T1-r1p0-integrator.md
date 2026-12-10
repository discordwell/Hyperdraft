# T1 r1 p0 integrator: notes

- Lane: words (yard-trunk-lanes/words), head 61ce7382b. docs/yard/beast/ is untracked: no unit committed.
- Late notes read at start: LN6 to LN12. Asks filed so far: T1-tools, T1-census-holders, T1-credits, T1-notice, T1-refs.
- Plan: read the 8 unit reports, commit one checkpoint per unit's paths, then write research.md and run the join's steps.
- All 8 unit reports read. Tests at the units' state: test_tools 28 ok, test_measure_refs 28 ok, test_entries 21 ok; belongs lint ok (7 files, 262 rows); tags.py on the 8 readers lists nothing.
- Checkpoints committed, one per unit: d537cac10 tools, 7bfcf6304 look, 490994fcf genre, 238195639 licence, e21065703 format, cb51fcc99 comedy, d699ac3f8 capture, ca7d2ca92 house.
- Late notes re-read at this append: LN6 to LN12, no new rows.
- Next: read the 8 readers in full, then write research.md; then entries add/check, belongs check 4.4, tags counts, tests, measure from empty cache, pnpm game.
- Read all eight readers (sections, findings, frames, forks). Gate words: "every claim tagged read, counted, inferred or judged; 40 references with no stops"; beast's stops are 1, 2, 3.
- Join step 2: entries.py add scp-079 scp-173-j scp-2006 scp-321 scp-590 --by genre (cache: BEAST_ENTRY_CACHE = the session scratchpad's entry-cache, 102 pages, where licence left it).
  DEFECT: scp-321 and scp-590 came back usable: their pages open the staff's Bright notice, read as the entry. Fixed in entries.py (REMOVED table by notice title -> not used), regression test test_a_page_the_staff_replaced_with_a_notice_is_not_used, fails without the fix (checked by clearing REMOVED). Also LIKENESS scp-173-j (copies 173's text, so its sculpture look). Old 102 entries rebuilt unchanged. Now 107: 29 usable, 58 unsettled, 20 not used. Commit 1277f596c.
- Genre's disagreement (scp-1004 has no use mark) was already settled by licence D-L4 at its finish; the seed marks it not used.
- Late notes re-read at this append: LN6 to LN12, no new rows.
- Next: write research.md.
- Re-measure from an empty cache (integrator-refcache in the scratchpad): 41 refs, 243 pictures, 0 failed, identical to references.json key by key.
- pnpm game --game beast --workers 3: 11 of 35 steps FAIL, all from the lane lacking yard/packages/shell/node_modules (react, vite, @playwright/test, @yard/protocol do not resolve); yard/ is unchanged from base 61ce7382b (empty diff), so it is the base's. Ask T1-lane-deps filed.
- research.md written: gate, sections 1-9, belongs table. tags.py: 0 listed on research.md (208 blocks, 143 citations) and the readers (1,168 blocks, 1,293 citations). belongs check --section 4.4: no hit. entries check: every non-usable entry is named in 3.3.
- belongs/licence.json: licence-6 gains scp 321, scp 590; licence-34 SCP-2006. lint 7 files, 263 rows.
- Asks filed: T1-ln12-rows, T1-entries-check, T1-lane-deps.
- Committed ca352450f. Final tests: test_tools 28, test_measure_refs 28, test_entries 22, probe 16, all pass.
- Late notes re-read at this append: LN6 to LN12, no new rows.
- Next: the report.
- research.md finding 10 carries LN12 (2)'s "a small number of well-known ones" (b8864f821); licence.md R21 count corrected (3c02cde56).
- Report written: run/results/T1/r1/p0/integrator.md. Late notes re-read before finishing: LN6 to LN12, no new rows.
