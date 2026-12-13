# Harness unit HW, builder C: notes

Branch `yard-hw-c`, cut from the trunk at `de94abfe5`. Owns the shell, protocol, core text, wiki, lint, scaffold, the
screen, page, words, art, audio and research checks, tools/art and tools/research, the stage texts T1.*, T6.*, G1,
G3, G4*. Plan: `yard-hw-a/yard/notes/harness-HW-plan.md`, builder C's table.

## Log

- 2026-12-13: read worker.md, HV report and check, the plan. Order: HW-6, research tools (T1-*), HW-7, then the 3s.
- HW-6 done (30072bd85): method.py hashes what the measure runs; restamp.ts; methods.test.ts red on 9 stale blocks
  (delve 5, beast 2, last-train 2), green on scratch copies restamped (pictures from the main checkout and the lanes).
  four-dollars.json restamped, every field but method the same. Theory held (f7384e48c moved no recorded number).
- Research tools done (03e719fa6): refs.py + test_refs.py (38), tags.py data addresses + bare tags, belongs lint owner
  forms + common words (rules listed apart; check/table still run), research.tags runs verify + lint, 6 new plants.
  Red before on the old tools: 15 failures of the new tests. Live games past T1 that the new rules list: beast 34 bare
  tags, 218 owner/common lines; last-train 29 bare, 9; only-skating 3 bare, 11 (incl. 'chaos' alone). Only T1 reads.
- Next: titles table (T1-titles-table, name-left), parity-empty, HW-7 names tool, T1 stage text.
- Merged origin/yard-trunk at e84eb7c2c (2f59ce61c), clean. LN294 bound to screen.money-always-shown (new gate).
  For the checker: harness/intake/test/apply.test.ts line 227 pins G4's told lines with LN294; with LN294 held by the
  gate it leaves G4's list (A's HW-5 derivation, or drop "LN294" there).
- HW-7 done (d114328e7): names.py + test_names.py; research.tags runs names.py lint; research.names-searched (T2 gate,
  rows [], gameRows). Live probe of "Hellbound Train" in the five sources: 25 works found, MusicBrainz 21.
- zero pay + parity marks (8173f0443).
- Finish: suites green but the expected methods.test (11 stale blocks: delve 5, beast 2, last-train 2, only-skating 2)
  and intake apply.test (LN294 pin, A's). gfx and gfx:input on stub-frame green. Report written.
