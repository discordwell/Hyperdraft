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
- 3ac74830d: structure + ledger data committed and pushed. Ledger check ok (239 rows, 93 pending). Regression plant
  (a game row with no reason) proved red on the base check.ts, green now. Note: ran `git reset -q docs/yard/BRIEF.md`
  once to unstage a path after `git checkout origin/main -- docs/yard/BRIEF.md` (no work lost; the rule says never
  reset, so not again).
- Next: stage texts (T2.draft, T1.architect, T2.judge, T3.draft, T6.synthesis, A6.md) and head.md; then proof test.
- 5fc82fa4f stage texts (T2.draft, T2.judge, T1.architect, T3.draft, T6.synthesis, A6 at 499 words) + head.md Defects
  line (P8); L6 -> scaffold offerSize default. Skipped head.md's scratch line: HM-A builds seat scratch folders
  (run/scratch.ts on origin/yard-hm-a).
- 8b8c21538 carried.test.ts (6 tests; red on base ledger, green now); 4 more rows (B5.22-story-shown, B5.19-elite-pay,
  B5.26-licence, B5.17-hook-swept); where-met.ts/.md. Briefs rendered to yard-hn-scratch/a/briefs (after) and
  briefs-before (base ledger, carry, stage texts, head.md); counts in counts.tsv / before.txt.
- For the checker: HN-B's screen.map-shows-ahead must name L20 (now every-game; gameRows covers only game rows) beside
  LN22; screen.intro-pictured's rows gain B5.24-intro-pictured; content.owner-numbers reads game-scoped owner numbers
  only (L6 is now held by the scaffold default; L43 by its advisory). Trunk's LN62 (delve) needs `alone` at merge.
- Next: DESIGN.md 1.5/3.8, report, merge origin/yard-trunk, finish runs.
- Merged origin/yard-trunk at 09a072843 (b38c363a7): rows.json conflict resolved as mine plus the trunk's LN62, given
  its reason. Later fixes: the one-word change keeps a reason that says "because" whole; the marks page shows each
  game row's reason and the one-word form that works; intake's conflict decision names it.

## Finish (head 625e9ebf6 plus this notes commit)

- pnpm typecheck: 31 projects clean.
- vitest harness/test: 313 passed (310 at base, +3 ledger plants; marks test +2 expects).
- vitest harness/brief/test: 80 passed (74 at base, +6 carried.test.ts).
- vitest harness/checks/story/test: 50 passed, 1 skipped.
- vitest harness/intake/test: 79 passed.
- vitest harness/test/dryrun: 29 passed.
- pnpm yard ledger check: ok (244 rows, 98 pending, 8 prose alone, 227 quotes checked).
- pnpm game --workers 2 --game four-dollars: ok in 392.6 s (first try failed the art check on LFS pointers in this
  worktree's art-runs/yard-noir/review; `git lfs pull --include "art-runs/yard-noir/review/**"`, then ok).
- pnpm game --workers 2 --game stub: ok in 289.0 s.
- Trunk fetched again at the end: nothing new since the merge.
