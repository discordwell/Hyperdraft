# saved-lessons reader: notes

Task: audit the lessons saved outside the repo (memory feedback_*.md, project_hyperdraft_yard.md, claudepad Key Findings, tuning notes) against what holds them for a new YARD game. Output: yard/notes/hn-audit/saved-lessons.md.

## Progress

- 2026-12-10: started; folder made; 35 source files listed (34 feedback_*.md + project_hyperdraft_yard.md).
- Read all 35 memory files, claudepad Key Findings (lines 369-1142), BRIEF 5.19-5.24, harness-HJ.md, delve-balance/READ.md, one-tuning-design.md.
- Harness read: rows.json (228 rows; compact list in yard-hn-scratch/a/rows-compact.txt), registry (64 checks, 0 refused; yard-hn-scratch/a/checks.txt via list-checks.ts), carry.json, generate.ts (briefs carry: rows held by a check/edge at the stage, and brief / pending-then-brief rows named in carry.json; pending-then-check rows reach no brief), graph.ts, stage texts A3, A3.draft, A4, A5, A6, F3, F4, A7, T5, T2.draft, T3.draft/judge, W1, head.md, WORDS.md.
- Rule I apply: a lesson said in a stage text (part of every game's brief for that stage) or head.md counts as "a carried brief line" -> gap none, even when its ledger row is pending or missing; I say so in column 3.
- Findings so far: 5.23 (Act 1 curve, undo, hidden intent) has no row and no stage text (delve LN43 only). 5.19 "trim single over-tuned cards" has no row and F3/A6's proposal gate forbids a player-side cut unless over band after enemy growth failed. 5.19 "tune down from strong" has no row but F3 + A3.draft say it. Routes (5.24): bands at A3/A6/F3 read discover:routes (missing file fails), mechanic.scales gate at T4 reads shape only, T3 has stage text only; beast LN13/LN14 were filed by hand. Most balance bands named in A6/F3 (fights.spread, pace, elites.by-choice, hard.beatable, skill.ladder, bold.goes-off, bold.systems-multiply...) have targets but no check. W1/F5 register only advisories, so the wiki is not gated unless game.json names a wiki for the loop.
- Next: write the table.
- Table written: 88 rows; none 74 (35 of them on a brief line alone), missing 6 (14, 20, 21, 22, 79, 82), pending 5 (48, 55, 71, 72, 78), scoped 3 (9, 40, 51), by-hand 0. Top ten gaps listed in the file. Quotes trimmed to two sentences. Nothing committed (the join step commits the folder).
- Done.
