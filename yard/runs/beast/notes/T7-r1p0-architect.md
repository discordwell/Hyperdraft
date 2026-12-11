# T7 r1 p0 architect: notes

- Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/graphics
- Scratch: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/beast/scratch/T7/r1/p0/architect
- Late notes read at start: LN6..LN44 (LN43 and LN44 added after the brief; LN43 placed T7: mend S21 and the lines/menu in the game's module first).
- Recipe steps 1-4 done in the lane: template copied to games/beast/client; game.json names the client and widens lanes.graphics with mechanics/**, content/statuses.ts, content/relics.ts, test/** (LN43's module mends; guard.ts lanesAtEnd lets the slice name paths inside its game); tsc clean; client:build ok.
- art.screens left out of game.json: the manifest refuses a screens tool that does not exist (core manifest.ts:145); the integrator adds it once the screens unit writes it.
- Filed asks T7-draw-separator (S27), T7-unknown-ahead (M9 chassis half), T7-junk-words (M12) to harness (LN43).
- Design: door is client-engine state ({inner, door}); legal = core plays + door:<other> + endTurn:<effective door>; obs = Observation & {door, turn}.
- Late notes re-read at this append: LN6..LN44, no new rows.
- shape.tsx written and clean under tsc; client/tsconfig.json leaves test/ out; test/tsconfig.json, vitest.config.ts and test/shape.test.tsx added (3 tests pass).
- Report written: run/results/T7/r1/p0/architect.md. Eleven units: module, engine, fight, pages, dress, look, motion, frames, words, screens, packet.
- Final late-notes read: LN6..LN44, no new rows.
