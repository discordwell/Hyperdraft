# T1 r1p0 unit-2-look: notes

- 2026-12-10: started. Lane: yard-trunk-lanes/words. Paths: docs/yard/beast/research/{look.md,references/**,belongs/look.json}.
- Late notes read at start: LN6..LN12. LN12 (1): fetch no picture of the real man, products, thumbnails. (4): no real target.
- measure_refs.py written (delve's, cut to steam+commons, 5 families, BEAST_REF_CACHE, check_sources refuses other kinds).
- sources.json: 41 refs (facility 8, set 9, mascot 8, cage 8, table 8), 243 pictures. Commons sets vetted on contact sheets in scratchpad (no identifiable person as subject; no fetus/human specimens; no memorial prisons).
- Earlier games: Four Dollars orange/red pulp; delve kept print, violet/azure/blue. So beast directions should lead with magenta/rose, green, yellow, cyan, lime.
- Late notes re-read: LN6..LN12 unchanged.
- Next: run measure in background; write tests.
- tests written: 23 unit tests pass (KnownValues, Fetching, Refusals, Printers, RulesTs). 9 mutations of measure_refs.py all turn the tests red (chroma, red+orange, band edge, picture edge, near-black, summary by pictures, page kind, failed dropped).
- measure done: 41 refs, 243 pictures, 0 failed, method 6fb7d8d6992a, 6 min. Summary red+orange 13% mean, chroma 16.9, near-black 40%, band edges 13.8%.
- Added `hues` printer and dark/bright picture counts to `counts` (the clash, measured). Printer tests updated.
- Clash: set L* 50 / near-black 20% / sat 52% (azure-led 5 of 9) vs facility L* 20 / 66% / 10%. Mascot: 9 of 47 pictures lit and dark at once, orange-led 6 of 8 (warm glow in dark = orange/black habit). 12 refs swing dark/bright across pictures (Content Warning the clearest).
- Directions planned: A studio cyan-azure, B institutional green, C prize yellow, D show rose/magenta, E camera lime (step further).
- look.md written (tables inserted by the script's own printers); tags.py clean; belongs/look.json 28 rows, lint clean; 28 tests pass; 3 refs re-measured from an empty cache: identical.
- Ask T1-refs filed to harness in run/asks.jsonl.
- Late notes re-read: still LN6..LN12.
- Report written to run/results/T1/r1/p0/unit-2-look.md. Final: 28 tests pass, tags.py clean on look.md, belongs lint clean. Late notes at finish: LN6..LN12 (7 rows), unchanged.
