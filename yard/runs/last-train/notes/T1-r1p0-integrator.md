# T1 r1 p0 integrator notes

- 2026-12-13: started. Lane: yard-trunk-lanes/last-train/words. Scratch: yard-trunk-lanes/last-train/scratch/T1/r1/p0/integrator.
  Late notes read: LN209-LN225 (17 rows), no new rows. Nothing committed in the lane yet (docs/yard/last-train untracked).
  Plan: read 8 unit reports, checkpoint each unit's paths, write research.md, run lints/tags/tests/measure/gate/loop, report.
- Checkpoints: genre 6a305fcfb, order 5678a6c5f, growth dae0a12e4, rails 4753a4192, underworld bbf49e067, cows 9c70296e1,
  look 2bc94ebe9 (6 files), house 1e685cb91 (6 files). Pre-join: belongs lint 0 (8 files, 343 rows); tags.py 0 on each reader.
  Late notes re-read: LN209-LN225, no new rows.
  Next: read readers (sections 1, tables, Q ids, frames, copy checks) and write research.md.
- Read genre (findings, D1e, 3.1 powers count, D1, D1d, sec 5 prices, copy checks, Q-genre-1..12), order (findings, D2,
  D2k, sec 4 chains, sec 5 overload, D2p, sec 7, copy checks, Q-order-1..14), growth (findings, sec 8-11, Q-growth-1..12).
- Read rails (findings, D4t, verbs count, D4, D4w, D4b, damned, owner's names, copy checks, F-rails-1..2, Q-rails-1..11).
- Read underworld (findings, Devil table, comedy, cattle, owner's name, copy checks, F-underworld-1..3, Q-underworld-1..11).
- Read cows (findings, pun craft F15-F19, words F20, harm, Cow Hell, copy checks, F-cows-1..2, Q-cows-1..10).
- Read look (findings 1-9, directions A-E, D7 + sizes, painted/rendered fork, copy checks, T6 notes, Q-look-1..8).
- Read engine-costs (findings 1-12, D8 K1-K14, sec 5 LN212 checks, forks, Q-house-1..7).
- Read what-binds (findings 1-10, spent stories table, yard copy checks, contradictions/forks, Q-house-8..13). Next: check
  the gate code (research.tags) and readers.py map_of, then write research.md.
- Runs so far: refs tests 35 OK (exit 0); tools tests 50 passed; empty-cache re-measure (scratch refcache, -j 2): 49 refs,
  216 pictures, 0 failed, method 6fb7d8d6992a, 0 diffs vs references.json except `measured`. belongs table printed to
  scratch. Fixed a run-together Not reached bullet in cows.md (line 231). Q ids: 91 over 9 files (qids.json in scratch).
  Asks planned: T1-rendered-route (harness), T1-train-growth-reading (harness). Late notes re-read: 17 rows, unchanged.
  Next: write research.md.
- research.md written (1243 lines) and checkpointed as unit "join" (0a7c41694), with fixes: cows.md Not reached newline;
  engine-costs.md and what-binds.md "`wc -l` of R19" / "`grep` of R8.." citations read as reader "of" once the table
  existed (5 unresolved) -> reworded. tags.py folder: exit 0, 10 files, 1573 blocks, 1881 citations. Gate: pass, examined
  1622. 4.4 check exit 0 (plant Moophisto -> cows-11, exit 1). Q ids 91/91. Asks filed: T1-tags-no-map,
  T1-rendered-route, T1-train-growth-reading (harness). Loop running in background. Late notes: 17 rows, unchanged.
- correction: the join checkpoint is 282e1a91b, not 0a7c41694.
- gate rerun at 282e1a91b: pass, examined 1622. Report drafted at run/results/T1/r1/p0/integrator.md; waiting on the loop (intake suite FAIL under load so far, 8 of 8 workers held).
- loop: exit 1, 1 of 35 steps: intake/test/apply.test.ts:228 expects W1 brief lines without LN238 (base 97191afda added LN238); fails alone too; lane changes only docs. Filed T1-loop-w1-ln238.
- final: late notes re-read, 17 rows (LN209-LN225), unchanged. Report at run/results/T1/r1/p0/integrator.md.
