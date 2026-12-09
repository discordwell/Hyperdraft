# Her Mark 4a, the split: notes

- 2026-12-09: `git fetch`; `git merge --ff-only origin/yard-trunk`, b1301c7d to b1635c50, clean. Lockfile unchanged, no
  install. Pushed.
- Read story-v3 BUILD (sections 0, 1, 5), story-v2 BUILD (R1, R3, R7, R8, C11, K1, K2, K3, K6, section 6), story-v3
  STORY 7 and 10, changes-from-v2, her-mark-1.md; mapped every unit's files on this branch.
- Measured: the manual is 11,999 words of the owner's 12,000 (wiki `buildManual` at b1635c50).
- Found: rule numbers must be contiguous (`wiki/test/rules.test.ts`); the client's maps over every event kind and its
  switches over `PartView` tie R1 to K1/K2 and R7 to K6, so each pair is one part; the guarded story lint's `paysOf`
  does not know a tip.
- Wrote `her-mark-4a.split.md`: three parts, pays, seam and office.
