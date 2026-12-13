# T1 r1 p0 fixer notes

- Start 2026-12-13. Lane: yard-trunk-lanes/last-train/words, head 282e1a91b. Scratch: yard-trunk-lanes/last-train/scratch/T1/r1/p0/fixer.
- Late notes read at start: LN209..LN225 (17 rows).
- Findings to take (verifier): 1 Moophisto in 4.4 + false "no hit" claims; 2 Hell-Bound Train (Bloch 1958) offered as free;
  3 "The Devil's Railroad" is a 2000 AD serial title; 4 cows.md:9 "fight its way out" unsupported for R2; 5 hand-edited
  measure passes tests; 6 common word `cowmen` as match string (cows-21), lint lets "train"; 7 sources.json address (harness ask filed).
- Read sources: Bloch "That Hell-Bound Train" (Wikipedia API), Milligan bibliography (Wikipedia API; 2000 AD site 403 on page and wp-json), Steer Madness appdetails (long desc: "recently rescued from the slaughterhouse"). Five-source name check of 19 names: scratch namecheck.jsonl. "The Stockyard Line" clean -> new frame name.
- Plan: seal in measure_refs.py + test; test_research.py (4.4 check, collisions held, common-word match strings, slaughterhouse sources); belongs rows (underworld) for Bloch, 2000 AD serial; cows-21 cowmen out; research.md frame rename, 4.4 fix, section 7 rows, counts, belongs table regen; look.md 2 tags; asks: lint common word, refs seal.
- Late notes re-read at this append: 17 rows, unchanged.
- Done: seal in measure_refs.py + references.json re-measured from copied cache (values unchanged, seal 8fafa6817b5e5a1e); tests added (seal, hand edit, no address, cache sample). test_research.py (5 tests; 4 fail at base tree in scratch/base). belongs underworld-66/67, cows-21 -> "cowmen thugs". underworld.md R79-R83, copy checks, not reached. cows.md Steer Madness split. look.md two tags. research.md: frame -> The Stockyard Line, 4.4 fixed, 4.5 added, section 7 rows, finding 11 bullet, belongs table reprinted.
- Next: gate section counts, gate run, asks (lint common word; refs seal for harness script), report.
- Late notes re-read: 17 rows, unchanged.
- Gate pass examined 1640; lint 345 rows; 4.4 check exit 0; test_research 5 OK; test_measure_refs 39 OK (1 skip w/o cache); test_tools 50. Asks filed: T1-lint-common-word, T1-refs-seal. Writing report.
- Late notes re-read before finishing: 17 rows, unchanged.
