# T7 r1 p0: unit-3-pages, notes

- 2026-12-09: started. Late notes LN1 to LN35 read. My paths: games/delve/client/views.tsx, grid.tsx, bar.tsx, test/pages.test.tsx. Closes T5-client-forge.
- 08:07: wrote grid.tsx (the act's layer: cold open on top, rows dug, the row to dig lit, the boss's cell at the bottom; foes in each cell's tooltip in words), bar.tsx (health, ore by metal, deck; gold left off, LN28), views.tsx (run with the forge, reward with cards/skip/forge, ending, deck drawer with width and tier marks), test/pages.test.tsx (7 tests).
- The client's vitest.config.ts cannot resolve React for a test that imports a page (react/jsx-dev-runtime from games/delve/client). Proved in a scratch copy with an alias to packages/shell/node_modules: 7/7 pass. Report it to the integrator (the config is the architect's file).
- Late notes re-read at this append: LN1 to LN35, no new rows.
- 08:20: cards on my pages now use the fight unit's face (table.tsx `faceOf`: width as blocks and tier on the face, the sentence a tooltip), so the game has one card face; forge offers are compact tiles (a 96 px card cut the long words); deck drawer two columns of full cards. Bar's seam metal reads the played game's tuning (table.tsx `playedGame`).
- Cells and the forge read the presented page's own legal actions (DelveObs.legal), so the page holds still while its step plays.
- Scratch render through the real store (sim greedy player, seeds 1 and 2, 25 run pages, 24 rewards, 2 endings, the deck drawer): every legal key has exactly one enabled control. Pages tests 7/7 in scratch.
- Late notes re-read: LN1 to LN35, no new rows.
- 08:30: forge tiles 184 by 68 (a name wraps to two lines, never cut); unread ground printed faint (opacity) in the night's ink, not a grey filter (LN9); forge caption "Raise a card with ore." (frames unit's run budget is 24 words).
- Answered T5-client-forge with pnpm yard ask.
- Visual check: built the lane's client into my scratch folder (not the lane's dist), served it on 127.0.0.1:4873, shot reward, run (act 1 and 2), ending and the deck drawer at 1024x768 and 1440x900 from fixture states. No page errors. Server and browser closed. My third shoot ran while another agent's browser was open (the slot is one job): about ten seconds.
- Found: the protocol's names for the reward's actions carry ids ("take Sledge+", "Forge Mattock #3 to bluesilver"): they reach aria-labels and the live region through engine.tsx `name`. Engine unit's path: reported, not fixed.
- In place, test/pages.test.tsx fails on React resolution until vitest.config.ts aliases React to packages/shell/node_modules (architect's file). Scratch with the alias: 7/7.
- Late notes re-read before finishing: LN1 to LN35, no new rows.
