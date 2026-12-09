# T1 r2 p0, unit-1-confirm: notes

- 2026-12-08: read worker.md, the brief, late-notes (LN1..LN11), the architect's plan (gap-briefs.md). Unit `confirm`: read and run only in docs/yard/delve/research/; write only report and notes. No asks open to words.
- Step 1 (tree): lane yard-trunk-lanes/words, branch yard/delve/T1, HEAD 4e8bef13. status empty; diff 4e8bef13..HEAD on research empty (no later commits); 83f3b094..4e8bef13 lists the 13 named files exactly.
- Step 2 (tests, each alone): test_tools.py 22 ok exit 0; test_measure_refs.py 17 ok exit 0; probe-search.test.ts 13 pass 0 fail exit 0 (node v25.8.1).
- Late notes re-read: LN1..LN11, nothing new.
- Step 3 (gate evidence, from docs/yard/delve/research/): tags.py research.md lists 3 (lines 108, 1034, 1218; non-claims), no unresolved; tags.py on 8 readers + parity.md lists 19 (scope lines, legends, captions), no unresolved; tags.py exits 1 on both because it lists them, as in r1. refs.py check exit 0, nothing printed. refs.py new exit 0, stdout empty (stderr summary: 0 new entries). Tree still clean after the runs.
- Late notes re-read: LN1..LN11, nothing new. Writing report.
- Visual refs read: sources.json 43, references.json 43 measured, 253 pictures, failed empty.
- Report written: results/T1/r2/p0/unit-1-confirm.md. Guard secretsIn scan of report and notes: 0 faults. Late notes at last read: LN1..LN11. Lane tree still clean.
