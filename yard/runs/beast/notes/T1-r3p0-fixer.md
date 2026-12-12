# T1 r3 p0 fixer notes

- 2026-12-12T19:39:03Z start. Read worker.md, brief, late-notes (82 rows, LN6..LN189). Lane: yard-trunk-lanes/beast/words. Scratch: yard-trunk-lanes/beast/scratch/T1/r3/p0/fixer. Verifier's 6 findings are the work.
- 2026-12-12T19:49:42Z read verifier (6 findings), integrator. Late notes 82 rows (LN6..LN189), none new. Lane clean at d90468eb0.
- F1 plan: R1-R7 Site cell drops the account and path, says what the copy is (the game's own files, a third party's decompiled copy); R8 re-sourced to the Slay the Spire Wiki Ironclad, Silent, Mechanics (80/70 HP; Energy default 3; draw default 5; read today via API). Quotes rechecked against unit-4's saved copies: all hold (with the files' format tokens).
- F3 plan: D4v gets Fight, Raised by the player, Core mechanic columns; status row split (Shaken, Riled, Counted). My recount by section 2's rule with D4's precedents (Redraw Bell 'yes, by waiting'; Nob's Strength 'yes, unwanted'; piles 'no'): raised 10/16 (was 9/15), core 10/14, tooltip 16/23 unchanged.
- F5 confirmed by breaks in scratch: [read: nosuch R14] and a missing path citation pass tags.py; dup match under one owner and a second owner string pass belongs lint. Asks to file: T1-cite-resolve, T1-belongs-owner.
- 2026-12-12T19:57:40Z correction: late notes hold 77 rows (LN6..LN189), not 82 (82 counted ids cited inside rows too).
- Done: F1 counts.md R1-R7 Site cells (no account/path; the game's files in a third party's decompiled copy), R8 -> the Slay the Spire Wiki (Ironclad; Silent; Mechanics). F2 depth.md Q-depth-5 names Never Seen This Before (+ tag citation), R28-R34 and two lines name the Slay the Spire Wiki; research.md 10.7 line too. F3 D4v: three columns, status row split (25 rows), section 2 rule bullets, section 8 caption, v0.5 raised 10/16; research.md 10.4 D4s and D4v regenerated (scratch tools/d4v.py, copy104.py). F6 research.md 4.4 dated round 1; gate part 4 states 4.4's check over 324 rows; gate lead gives examined 2,328 after fixes.
- Test: docs/yard/beast/research/test_research.py, 9 tests; 6 fail on base d90468eb0 (F1, F2b, F3 x2, F6 x2); F4's 3 fail when own.txt or titles/ is deleted.
- Asks filed: T1-cite-resolve, T1-belongs-owner (to harness).
- Checks: tags 0; belongs lint 12 files 324 rows; titles lint 10425; entries check 0; test_entries 34 OK; test_measure_refs OK; harness tools tests OK; gate research.tags pass examined 2328.
- 2026-12-12T19:59:05Z report written at run/results/T1/r3/p0/fixer.md; late notes at last read: 77 rows, LN6..LN189, nothing new.
