# T7 r1 p0 architect: notes

- 2026-12-09: started. Late notes read: LN1..LN35. Lane folder: yard-trunk-lanes/graphics (head 1158de378).
- Read: recipe (harness-X5.md steps 1-9), T7.md, lanes.ts (graphics: packages/client/**, games/delve/{client,skin,art,style,audio,readers}/**, art-runs/yard-delve/**, game.json, docs/yard/delve/), shell game.ts/engine.ts, template, bench fixture (row of slots wraps chassis; place/lift/fire; pack bridge), delve course module (end-turn payload "uid@block,...", CourseView at obs.screen.mech.course, forecast.ts), noise NoiseView.
- Shape idea: DelveState = { inner: GameState, row: Laid[] } like the bench; actions lay/lift/work/inner; obs carries CourseView, NoiseView, the forecast of the laid row, per-card per-block refusal words.
- Art finals: 31 in final/print (player/villain/risen_stone/salt_eel/heat_hungry idle/attack/hit, 3 grounds, cards, relics, intro well panel). No wolf.
- Steps 1-3 done in the lane: template copied to games/delve/client, game.json names the client, `pnpm install --frozen-lockfile --offline` linked packages/shell/node_modules (it was missing in the lane), tsc -p games/delve/client exit 0.
- Units planned (9): engine, fight, pages, look, motion, frames, words, screens, packet. Contract: client/shape.tsx (mine).
- Asks: T3-course-screen(+r2) -> screens; T5-course-screen-r3 -> fight; T5-client-forge -> pages; T4-fold-client -> engine.
- shape.tsx written in the lane (games/delve/client/shape.tsx), tsc exit 0. Probe (scratchpad t7arch/probe.ts): run opens on Wolves at the Fold; fight legal = endTurn rows only (21); hand cost is null (no energy) so widths go in CourseTurn.widths; second wolf intentHidden; forecast/forecastWork work; variants as-decided*, ring-and-a-half.
- Asks filed to harness: T7-client-tests (no loop runs a shell game's client tests), T7-play-first-fight (play.spec random seed; naive greedy loses fight 1 in 3/20 Regular seeds), T7-stop-play (stop page names a nonexistent `yard play`).
- shape.tsx gained: CourseTurn.widths (hand cost is null), DelveObs.ore, Outcome.noise. tsc exit 0.
- Noir's status table folds the same as the classic four: T4-fold-client is delve's engine.fold only.
- Staging: mechanic 2.1 sets the course along the floor from Wren's feet to the foes; Work at the course's far end; hand under it.
- Recipe step 4 baseline: `pnpm client:build --game delve` builds the copied template (0.7 s). Step 5 not run (integrator's).
- vitest.config.ts written in client/; probe test proved .test.tsx is typechecked by the client tsc and run by vitest; probes removed.
- RowEvent: card null = the Work clears the row (last block of a Work's log). dugOf added. tsc exit 0.
- Writing the report next.
- Report written: results/T7/r1/p0/architect.md. Final late-notes read: LN1..LN35, no new rows. Finishing.
