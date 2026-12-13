# T1 r1 p0, unit-7-look: notes

- 2026-12-13: started. Lane: yard-trunk-lanes/last-train/words at 97191afda. Scratch: yard-trunk-lanes/last-train/scratch/T1/r1/p0/unit-7-look.
- Late notes read: LN209 to LN225, no new rows at start.
- Paths: docs/yard/last-train/research/look.md, references/**, belongs/look.json.
- Script copied and adapted (families, paintings, UA, cache must be named; job file in the cache, not a temp folder). Tests: 28 pass, 4 wait for the record files.
- Steam app ids found by the store's search API; Commons API answers 429 (retry-after ~40 s) to fast clients: pause 2 s.
- belongs/look.json drafted with game rows cited R21-R43; renumber +8 once Commons sets are R1-R28 (games R29-R51).
- 21 games' first six screenshots fetched and measured in scratch (0 failed). Weird west: 6 of 7 orange-led, near-black 71%. Monster Train, StS, Balatro, Wildfrost, Inscryption measure the same as beast's (same pictures, same method hash).
- Commons candidates: 28 sets, 127 files (scratch work/commons-sources.json), fetching in background. Drafts in scratch work/: looked-games.md, drawn-train.md, method.md.
- Commons API 429s every per-file request (other units share the address). Script now asks imageinfo 50 titles a request (ask_commons), with a test; refetch restarted.
- upload server answered 429 with retry-after 600 (shared address). Trimmed Commons sets to 97 files. Table and counts print 'grey' for a reference under 1% saturated (Russell's prints read red by the tie rule); test added.
- Final: 49 references (28 Commons sets, 90 files; 21 games, 126 screenshots), 0 failed, in lane references/. Redcar picture replaced (its title holds a domain, tags.py lists it). Directions A violet, B lime, C yellow, D azure, E grey+rose.
- look.md assembled from scratch drafts by tools/assemble.py; tags.py exit 0; 35 tests pass; belongs lint (own and folder) exit 0; gate fails only for the join's research.md.
- Filed ask T1-refs-batch (harness). Late notes: 17 rows, unchanged. Report next.
