# T4 r2 p0 architect notes

- Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/harness (branch yard/beast/T4, clean at 85a381034).
- Scratch: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/beast/scratch/T4/r2/p0/architect
- Late notes read at start: LN6..LN256 (last LN256). T4-placed: LN14, LN36, LN38, LN229, LN232, LN246, LN248, LN249.
- Read T4 r1 architect report (pen/dare, 8 units). Read T3 r5 revise + synthesis.md whole (the cage, 53 kinds, 15 trophies, 25 promises, 7 forks, sec 13 contract, sec 20 build order, sec 21 plan).
- Big picture: r2 is a REBUILD: pen -> cage (defining), dare kept (risk) with next-door judging. LN248 (G3: slam-the-door last thing wins at once; door told before close; 9th fight promise 19) and LN249 (T7: rules unsaid) are T4's.
- Read: T3 r5 referee (G3, T1-T7), X4 contract + HR-A, harness-X4 T4 steps, core mechanic.ts (CountDef, aimable, pays, counts), checks types Plan, board-ways, card-words, look-alike, scales-said, lanes.ts, current pen pack + players + T7 parked branch diffs (map.ts LN119 + post word; dare words lessons).
- Decisions so far: (1) dare reads the cage's turn marks (CageState.marks) via a reader in types.ts, judging at turnEnd and at cleared.say (G3), no core change; (2) cage writes the Counting Man's count at turnStart (one writer; LN249); (3) A Hundred Days leaves bars; Slam the Door on empty/short cage shuts nothing, judges nothing; Last One In picked by module; (4) every card ends with cage `loud` (0 quiet) and carries mech.cage; draws by cards are the cage's `draw` op (Previously On counts them); (5) Spooked and a prize are cage marks, statuses table = Cornered, Starstruck, Counted; (6) scalers add Go Viral, Double Take, Previously On (21) per B5.24-scales-said; (7) rebuild: pen deleted by architect; tsc red in unit-owned files until join.
- Units planned: paths, rules, cage, worth, words, dare, pack, map, forks, docs.
- Wrote contract: mechanics/types.ts, cage/{tuning,cards}.ts, dare/tuning.ts, content/keys.ts, bible/plan.ts, bible/forks.json (7 forks, 18 arms, job parses via forksJob+parseSpec). Stubs: cage/{rules,data,port,index,value,counts,words,scales}.ts, dare/{index,judge}.ts. Deleted mechanics/pen/** and pen-only tests (press, hand, pen, pen-check, probes-*, helpers/pen-fixture).
- tsc: no error in mechanics/, bible/, content/keys.ts; errors only in unit-owned old files (content/index,things,statuses,relics; players/*; old tests).
- Filed ask T4-cage-marks (graphics). Asks for the integrator to close after the join: T7-burst-half (plan), T7-post-word + T7-call-twice (map), T5-nan-take (pack firstChoice).
- Late notes re-read: no new rows (last LN256).
- Report written: run/results/T4/r2/p0/architect.md (10 units). Late notes at last read: 109 rows (LN6..LN256), none new while working.
