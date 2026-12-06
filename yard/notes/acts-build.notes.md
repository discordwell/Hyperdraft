# acts-build notes (Acts 2 and 3, the three-act run)

Task: build Acts 2 and 3 from docs/yard/noir/bible/acts/{act2-staged,act3-staged,run-whole}.md; the three-act run in the engine; sims; a text-game play; game:frames coverage; client asks.

## Progress
- 2026-12-05 start: no notes before; act3/enemies.ts exists (18 lines). Reading designs.
- Read run-whole, act2-staged, act3-staged (whole). Engine already does multi-act in days.ts endDay (act++, day 1, offDuty reset, act-long cards leave) and rewards.ts (bossWithExtras for act !== 3; isLastAct wins).
- Plan: (1) engine bits: meterFilled amount, last boss pays nothing (rule 102), Chalked Palm R7 cap, actCard screen between acts, reach/earth glyphs, close cond defeated, ending as data, BeatDef.panel/Place.dark (maybe data-only), lint 8 bands per act (test/incoming.ts BAND, CALENDAR_TOP); (2) act2/ content; (3) act3/ content; (4) sims; (5) text play; (6) frames tags + client asks.
- No Agent tool in this session: working solo.
- Engine done: meterFilled count; StepGrowth rewrite (rewriteStep `to: {grow, orDefeat?}`, core grownStep/rewrittenTo); HowDone earth/reach (client maps to club/fist); CaseDef.told + event told; ActDef.card + event actStarted (days.ts endDay); ActDef.ending + EndingSlot + event ending + OverView.ending; rule 102: last act's boss pays nothing, winRun (rewards.ts). Text game narrates actStarted/told/ending, Over shows ending panels.
- Act 2 content written: act2/{flags,people,enemies,spine,cases,street,leads,hooks}.ts; hooks merged in src/hooks.ts; index/acts wired.
- Lint deviations from act2-staged (first pass, each commented in code): Sandhog Pick 9; Fall 9/5; cold water 9/12; several last waves without Goons beside Torpedoes; Policy writer's muscle a Torpedo; Raid Wagon two Dicks; Picket coffee foreman a Captain; trolley 3 agents; Tunnel Mouth: Bootlegger + Flatfoot first wave, tunnel brings two (turns 2, 4) then dry; Coyle not called by the dock.
- Tests adapted (Act 1 no longer last): verify-4a run, hand-run seed16, harness-books (ACT1 game), census R17 first half retired, run-policy rollout (ACT1), rewards rule 102, R42 two acts, stalemate seeds pinned to their cases, truth drunk (hidden pourer), properties (every-enemy grit on self), events 90 encounters, lint 20 Dot exemption in Act 1, lead hooks all leads, room spots Act 1 list, on-fill list Act 1.
- Known open until Act 3: lapel_lamp unread (lint 6), manual 12001 words (the "Acts 1 and 2 only" sentence), rule 102 example lost (the-boss now ends the act) -> write a rule 102 example on the Act 3 boss.
- Found: Pour Night + Night Shift/Rainy Day deck under greedy caps (census seed 7000974 drew it); check in census.
- Act 3 written: act3/{flags,enemies,spine,cases,street,leads,hooks}.ts; ending data (act3Ending); staging fields Person.figure, Place.dark, Way.overlay, BeatDef.panel (+ beatOpened.panel). R7 Chalked Palm cap in ops/addJunk.ts. Consequence cold line: once only a later act reads the flag, board says the flag's meaning (leads.ts consequenceCold).
- Rules reworded (bible): 102, 142 (growth), 145 (R7), 150 (Strand), 185 (each act), data paragraph. Manual at 11999 words (owner's 12000).
- Wiki: case swapActions tolerated; swap claims follow the engine chain both orders; chained swaps map to root; shadowed flag swaps seen alone; laterActNames skips Act 1 street names; the-boss example ends the act (teaches 101, 102, 146).
- pnpm game green at this point (2026-12-05 ~20:40).
- Tuning passes (expert, 60 dev runs each): start: Act 2 boss killed 28/55, Act 3 boss reached 5%. After pass 3 (commit "tune(yard)..."): Act 2 boss reached 95%, Act 3 reached 78%, Act 3 boss reached 38%, won 12%; act damage 47 / 83.5 / 81.4. Then Sinker 8x2. 200-run sims for expert/mid/newcomer/careless running in background -> scratchpad fights-<skill>-200.txt/.json; analysis script scratchpad/acts.cjs <json>.
- Soak: trace re-recorded; ladder/leaf on noirAct1/Act-1 draws; hidden-twins Act 1 draw. Need to re-run soak + trace --write after tuning (content changed).
- Text play: session dir scratchpad/play1, seed 7; helper scratchpad/p.sh "<cmds>". Act 1 day 3 reached (mark_copied set).
- Text play (seed 7): Act 1 cold open, Water Tower (mark_copied), Gray Homburg played by me; Act 1 rest by the expert (scratch script, deleted); Act 2 cold open, Section Four and the Sluice boss's first 5 turns by me, rest by the expert (Sluice took 13 turns); Act 3 Ball turn 1-2 by me; the expert then died in the Reading Room on Act 3 day 6. Found and fixed: rule 140 (Guest from Below called by Serve the subpoena fled at once) with a test.
- pnpm game green after the fix (21:5x). Final 200-run sims running (bbshbznut) -> scratchpad fights-<skill>-200.*; then soak, frames.
