# HN-A notes (the ledger and the briefs)

Unit: HN-A. Branch yard-hn-a. Base 3f0c123c6.
Owns: yard/harness/ledger, intake, brief, stages, cmd/note.ts, cmd/ledger.ts, docs/yard/harness/DESIGN.md.

## Progress

- 2026-12-10: started; read worker.md, LESSONS.md (143 lessons, list A).
- Plan: (1) code: LedgerRow.alone (why a game row is that game's alone), ledger check fails a game row with none,
  intake Remark.alone replaces everyGame (default every game), forbidden() refuses, applyWord "<row> <game> because <why>",
  bindRow every-game unless --alone, yard note --alone; maintainer + --quote => a row, every game; maintainer citing the
  owner with no --quote refused. (2) data: BRIEF 5.27 from origin/main; rows.json migration script
  notes/hn-audit/list-a.mjs; carry.json; owner-ledger P19. (3) stage texts + head.md. (4) proof test + briefs render.
  (5) DESIGN 1.5/3.8. (6) report, merge trunk, finish runs.
- Base checks: ledger check ok at base (228 rows, 113 pending).
