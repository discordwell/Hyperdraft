# T2 r3 p0 synthesis: notes

Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/gameplay (head d509858ee at start).
Late notes read at start: LN1 to LN56.

## Read so far

- Brief, worker.md, late-notes (LN1 to LN56), five draft reports, three judges.
- Judges' rankings: rows 3,2,1,4,codex. buildable 2,3,4,1,codex. bold 3,2,4,1,codex.
- Base: draft-3 (The King Below). Data shape: draft-2's Appendix A. Foes kind for kind as draft-2 does.

## Plan

1. Read draft-3 whole, draft-2's appendices and section 12, types.ts, current story.ts, tests, WORDS.md, parity.
2. Write docs/yard/delve/story/synthesis.md (On one page first).
3. game.json title and hook; bible/story.ts; bible/screens.json; docs/yard/delve/words/VOICE.md.
4. Tests on my paths (story.test.ts, threads.test.ts, kit.test.ts); pnpm yard check --stage T2 --game delve.
5. Report at run/results/T2/r3/p0/synthesis.md.

## Decided (2026-12-10)

- Base draft-3: The King Below. Hook, title, villain as draft-3. Narration in "you" (draft-4). No genre turn.
- Foes kind for kind (draft-2's method): every built kind has an heir, flags and numbers untouched.
- Kit: role keys door, mend, call, dark, blow. Cap 4, floor 0 (bold judge; rows wanted cap 3 floor 2). Measured by the
  lint's dealer: 1: 4, 2: 46, 3: 217, 4: 437, 5: 296 of 1,000 routes; 16 finales.
- Shield's job is the built warmth job (his first great blow lands on it), so all four are renames.
- One dated span (Marl, fifty years). Keld's forty years cut.
- Late notes read again at this append: LN1 to LN56, no new row.

## Done so far

- bible/story.ts written. All fifteen story rules: 0 found (scratch runner). 66 scenes, 7 people, 14 facts.
- Words: spine 874 with one cold open an act; a dealt run's median 1,297.

## Next

threads.test.ts (no turn), game.json, screens.json, VOICE.md, synthesis.md, the ask for the pictured intro, the gate,
the report.

## Written (2026-12-10, later)

In the gameplay lane, not committed:
- docs/yard/delve/story/synthesis.md (769 lines; On one page first)
- docs/yard/delve/words/VOICE.md (two listed words: tinker, mortar; the harness's voice reader reads it)
- yard/games/delve/bible/story.ts (66 scenes, 7 people, 14 facts)
- yard/games/delve/bible/screens.json (32 marks)
- yard/games/delve/game.json (title, hook)
- yard/games/delve/test/threads.test.ts (no-turn branch; the ending names the harmed in a line every run reads)

Checked:
- pnpm yard check --stage T2 --game delve --runs <scratch>: ok. Four gates pass. story.seams (advisory) fails on the
  built pack's seams, not the bible's; it fails the same on the trunk's checkout with the old bible.
- All fifteen rules: 0 found. Kit unchanged after line edits: 1: 4, 2: 46, 3: 217, 4: 437, 5: 296.
- Words: spine 877 (old 1,312); a dealt run's median 1,301 (old 1,735); intro 76.
- story.test.ts and threads.test.ts pass; threads' two new parts fail on plants (a hint with no turn; Keld only in a
  kit panel). tsc -p games/delve clean. Harness tests, brief tests, story check tests, stop page tests pass.
- The stop page's reader returns the title, the hook, the King with his want and line, and 22 lines of the one page.

Asks filed in run/asks.jsonl: T2-intro-pictures, T2-title-plant (the shell's no-game test plants the old title and
fails in the shell's unit tests, which pnpm gfx runs).

Late notes read again: LN1 to LN56, no new row.

Next: the report.
- Report written: run/results/T2/r3/p0/synthesis.md. Late notes at the last read: LN1 to LN56.
