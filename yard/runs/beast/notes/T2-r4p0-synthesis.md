# T2 r4 p0 synthesis notes

- Lane: yard-trunk-lanes/harness (branch yard/beast/T2). Scratch: yard-trunk-lanes/beast/scratch/T2/r4/p0/synthesis.
- Late notes read at start: LN6..LN24 (19 rows).

## Read (late notes re-read: LN6..LN24, none new)
- Read: worker.md, the brief, WORDS.md, types.ts and the story lint, the game's story test, r3's bible, synthesis and referee, the three judges whole, draft-2 whole, draft-4's frame, map, spine, pools and seams, and the named lines of draft-1, draft-3 and draft-codex.
- Decided (judges disagree on three things):
  - Who tells: the Beast, to his camera; no narrator line (rows, bold; buildable would keep the narrator). People's words he reports; only the frightened old things, and one guard, answer in their own voice, each a minor cast id introduced in its own scene.
  - Whose camera: his, by the rule on his page (draft-4), off its bracket in his fist (draft-3), back on it for "Day one". Ruth is on it, not behind it: "She's got the book." stays.
  - What a room left costs: only a Hard fight left goes to the gate fight (rows, buildable; bold wanted every room). Everything else he passes is the yard's crowd, in pictures.
- Map: the guard post's plan of each floor, the guards' grease pencil for tonight, his chalk route. Key: Fight, Hard fight, Unknown, Stores, Rest, Shop (draft-1). Rows 0 to 12 = the bible's day; every path through row 6 and row 10; a Rest row at 11 (bold would drop it: kept, the reference has it).
- Shop is the tray lift's hatch, Nan at the bottom (draft-4). Rest is a bunk room. Home plays at the seams.
- The runner (the Thing from the Bottom) on each act's spine: a1-close, a2-late, a3-mid. The Counting Man answers at its fight and asks at a3-home, so `gone` comes off it.
- Tip: marks who is in one room ahead (draft-4, draft-codex); fewer steps pay it.
- Bible keys: cast names ban words in keys (the game's test), so the minor voices are `dread-N`, `double`, `sentry`, `runner`.

## Bible written (late notes re-read: LN6..LN24, 19 rows, none new)
- `yard/games/beast/bible/story.ts` rewritten in the lane: no narrator line; cast 16 (8 kept and new on the spine: `runner`; 8 one-scene voices); pools 19, 13, 12; 3 hard fights an act; 8 tip steps.
- `yard/games/beast/test/story.test.ts`: White Room and Lab Four regressions (r3 referee's two open items), the host tells, the runner in every act, the plan's rows, the key's words. vitest 23 of 23.
- Gate in the lane (verdicts in the game's scratch): 16 of 16 pass.
- Next: screens.json, VOICE.md, synthesis.md, report.

## Written (late notes re-read: LN6..LN24, 19 rows, none new)
- synthesis.md (generated act tables from the bible; every bible line and string in it, checked by script), VOICE.md (host tells; period list adds guard post, tray lift, grease pencil), screens.json (15 marks; Top bar now changed; dated LN17/LN18).
- Names tools exit 0 on the four files; entry titles by script on draft-1's extract: only "the Site" (setting word, as r3).
- Regression conditions fail on r3's bible (White Room, Lab Four sweep), pass now. Gate 16/16; vitest 23/23.
- Filed ask T2-plan-settled (harness): T2-site-plan's rules are synthesis section 6.
- Next: report.

## Finished (late notes re-read: LN6..LN24, 19 rows, none new)
- Report: run/results/T2/r4/p0/synthesis.md.
