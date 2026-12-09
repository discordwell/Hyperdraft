# T1 r1 p0 verifier notes

- Started. Lane: yard-trunk-lanes/words. Late notes LN1..LN10 read at start.
- Read architect.md and integrator.md. Planned breaks from architect: untagged bullet, removed reader row, unreachable picture, changed measure.py hash, duplicate address; re-measure three refs.
- Lane clean at 83f3b094; change is 90876505..83f3b094. Tests: tools 15 pass, measure_refs 9 pass. tags.py research.md lists 3 (as claimed); readers+parity list 18 (as claimed); refs.py check exit 0, new prints 0.
- sources/references: 43 refs, 253 pics, 0 failed, ids and sources match. No private paths/hosts in changed files.
- Re-measure of terraria, hokusai, minecraft started in background into scratchpad/remeasure.
- Late notes re-read at this append: LN1..LN10, no new rows.
- Re-measure: terraria, hokusai, minecraft from an empty cache equal references.json field for field (method 6fb7d8d6992a).
- Architect's 5 breaks all caught: planted bullet (tags.py), removed row (refs check), unreachable pictures (failed), measure.py changed (test_recorded_references fails), duplicate address (new prints one).
- Mutations: measure_refs 20 tried, 14 survive (edges kinds, redOrange, chroma, black, upscale, hue spread, roundZero, steam/commons URL, error path). tools: 32 tried, 10 survive; only MT12 (reader word before id mid-segment) changes real output. probe: 17 tried, 7 survive (cap cross-check guard, summary fields).
- Data recomputed: ref means, summary, probe summary all consistent; look.md table equals `table` output; gate counts (309/3/433, 1728/18, 662 rows, 593 entries) verified.
- Breaks that pass: bullet under 'Caption for every table' sections (look.md, what-binds.md); swapped entry brackets pass refs check; [read-only], `[read`, bare [read] count as tags; gate section untagged paragraph not scanned (by spec).
- Parity: 17 rows, all fields, cites resolve; wiki version 26.3/26.66 confirmed via api.php.
- Late notes re-read at this append: LN1..LN10, no new rows.
- Report written: run/results/T1/r1/p0/verifier.md. Gate met; 8 findings (worst 3: measure_refs tests miss chroma/red+orange/near-black/edge breaks).
- Lane unchanged (git status clean at 83f3b094). Late notes re-read before finishing: LN1..LN10, no new rows.
