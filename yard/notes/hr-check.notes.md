# HR check — notes

The checker's log for unit HR (builders A, B, C; this worktree is A's and holds the merge).
Scratch: yard-hr-scratch/check/ (outside every checkout).

## Progress

- 2026-12-10: started. Fetched. HQ is not on the trunk yet (origin/yard-hq == trunk base). Read the reports first.
- Merged origin/yard-hr-b (8f258f524, clean) and origin/yard-hr-c (a27c759b1; rows.json conflict: both appended; kept trunk's LN72, B's B5.14-scene-shown and L57-figure-size, C's B5.24-scales-said and L52-examples, and C's rebinds of L26, L141, L142). Ledger check ok.
- Lines left for the checker: A's scales.check.ts moduleData taken, and the same gap in C's scales-said (blind to a card that speaks by a mech op on its face, and to the risk module's statement): 775e43dec, tests on the herd fixture red before, green after; delve's own scales.test.ts pins the evidence wording, kept. C's X4-contract line added (same commit). B's T7 line: T7.md is at 499 of 500 words (stage-texts.test.ts), so the line went to the recipe in notes/harness-X5.md step 6 (commit after).
- Trace gate started at a27c759b1 in the background (packages unchanged since).
- Item 1 (scratch game yard/games/zz-hr-pen, never committed; written from X4-contract.md alone, not from A's herd fixture): pen (defining, atZero stays, door shut/hold, a door holds 2 + bars), dare (risk). Text game (check/pen/textfight.ts drives play.ts --json, replays the commands in the plain text game): whole fights won on seeds 3, 5, 8; "Thing 1 is caged. Thing 2 is caged. The room is cleared: more come in. Thing 3 arrives" (the wave after the batch); a card aimed refused while every thing is at 0 ("it needs a target, and none can be aimed at now"); card words from cardOp.text ("Put up 1 bar, plus 1 for each card you played this turn."). Two caged foes of one name read "Thing is caged." twice (a word nit, not a defect).
- Saves (check/pen/save.ts): 60 seeds, each saved mid-fight after a cage with a thing at 0 still standing: 60/60 the same screen on resume (migrateSave), 60/60 the same end; 103 presses caged two or more.
- Item 3 (check/map/counts.ts, my own rules on the scratch game: 13 rows, widths 2-5, hard weight 1 from row 3, counts hard 3/3/2 ways): 500 seeds, 3 hard a floor on 500 of 500, every hard stop reached by 2+ ways by my own count, 0 maps with a fault; by weight alone the same rules hold 2 to 10. Unmeetable counts (check/map/unmet.ts): least above most, a kind the map does not name -> content.map-unmet; 12 from row 12, ways 5000, most 0 of the fallback kind -> each map's own fault (content.map-fault 500 of 500).
- Queue 1 (check/queue1.sh) started: waits for the trace, then the first game's digest, the scratch game's trace twice, its players, random runs, fire census, the route band on the plan and a flat map, delve's digest at head and at the base (trunk checkout, read only).
