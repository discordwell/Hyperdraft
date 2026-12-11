# Harness HS-C: notes (builder C)

Progress log. Continue from the last line if this file exists.

## 2026-12-11

- Start. Read worker.md, poteto-mode, WHY.md, BRIEF 5.29 (and 5.9, 5.18, 5.20 to 5.22, 5.27, 5.28), harness-HQ.md, harness-HR.md, the ledger rows LN74 to LN90.
- Read the runner (cmd/advance.ts, graph.ts, run/stage.ts endStage, loops/client.ts gfxPlan), the shell contract (game.ts, engine.ts, page.ts), the template client, the frame fixture, the bench fixture, core's reward and encounter states, the ledger schema and the late-notes module.

### Data shapes (named before code)

- Item 1, a claim the page makes (page.ts `Says`): `{ what: "stays"|"leaves"|"costs"|"hits"|"gains", of, n, on: keys }`, drawn as `data-says`, `data-says-of`, `data-says-n`, `data-says-on` (keys URI-encoded, space apart) on the element that shows it. Held to the engine: stays/leaves of a thing by `FactsTable.where(obs)` (new, optional: thing id to place), costs/hits/gains of a field by `FactsTable.truth(obs)` (exists). A client whose state is not the pack's gives `PackBridge.enter(pack)` (new, optional) so the sweep can start from the pack.
- Item 1 and 2, the sweep (packages/shell/node/sweep.tsx): every card kind x one case per picture the pack's cases stand in x {plain, upgraded}: a fight whose deck is ten of the kind (so its first hand holds it), drawn in hand, after up to 4 undoable steps (laid or played), and offered (a reward screen of that card); at 1024x768 and 1440x900. Out: `{ blind, places, kinds, pages, renders: RenderFault[], claims: {read, held, unread}, says: SaysFault[] }`.
- Set aside: comparing intents against the enemy turn (core's forecast already draws them and screen.truth holds them); parsing tooltip prose for claims (a claim is declared where it is drawn, never guessed from words).

### Plan

1. page says true: page.ts Says + ATTR, game.ts where, engine.ts enter, Card says prop, template cost claim + where, sweep, template test/pages.test.tsx + vitest config; check screen.page-says-true; frame fixture plant (the cost mark kept by the page's own rule, from the card's base face).
2. every card renders: the same sweep's render faults; check screen.every-card-renders; plant (a fight page with its own table of card operations that has no line for one: throws); stage end: a game stage whose diff changes the game's rules runs the client's typecheck and suite; red at head and green-or-less-red at the merge base refuses with the first lines.
3. look-alike: one check screen.look-alike, words at T4 (engine text, opening sentence with numbers masked, fate words) and the drawn page at T7 (sweep: board glyphs and drawn openings, fate after the turn's end by where).
4. judged: judge line prints the referee's two lists; --judged pass --carry "<stage>: <finding>" writes late notes; fail needs --gate-words naming the gate's words; new-drafts rung only after two gate's-words fails in a row.
5. note ids: one counter (late notes of every game and the ledger); ledger check fails a new clash; known clashes listed.
6. send-back with a lane's unmerged checkpoint: list it, carry as a patch for the next round's first agent.
- Sweep on the frame fixture through vite in Node: 246 pages, 498 cost claims all held, 1.2 s.
- Theory before reading delve (trunk client, a scratch copy with `pack.enter = (p) => ({ inner: p, row: [] })`): every page with Drive Home in hand throws (table.tsx opLine has no case for hitStanding), plain and upgraded, at every place and both sizes, and so do its laid pages while another Drive Home is still in hand; every other kind renders; the reward page draws each offered card; no claim is read, since delve's client predates the claim attributes, so the says reading fails as "declares no claim".
- Read on delve (scratch copy, trunk client): 9760 pages in 35 s (20 places, 23 kinds). Held: Drive Home throws in hand and laid, plain and upgraded, at every place and size (table.tsx:1229, "reading 'replaceAll'"), 0 claims read. Wrong: I said the reward page draws every offered card; Drive Home offered throws too (40 pages). With a scratch `where` (row and standing blocks), the look-alike read finds Lampstone and Light the Room: both wear the lamp once laid, the Lampstone ends the turn in the exhausted pile (beside), Light the Room on its block.
- The drawn words of delve's cards are glyphs and numbers, so the page's opening is read with each glyph by name ({lamp}); the board glyph is the card window's alone (the words' glyphs, tier and width, are on every card).
- Items 1 to 3 built: page.says-true, page.every-card-renders, page.look-alike (harness/checks/page; a screen.* check may hold no gameplay stage and must read a record, and these read the client itself); plants page.says-own-rule, page.card-throws, page.look-alike-pack on the frame fixture; rows B5.29-page-says, B5.29-renders, B5.29-look-alike; harness/test/page-checks.test.ts 10 of 10.
- The sweep moved to harness/checks/page/sweep.tsx: the shell's no-game lint bans the chassis and the sim from packages/shell. The shell's node/load.ts gives `loadClientWith(manifest, module)`: the client and a caller's module in one vite graph (one React).
- Item 2's stage end (run/client-suite.ts, called from stage.ts runLoops): a stage whose diff from the trunk changes a file of its game's folder outside the client, of a game whose manifest names a shell client, and none of whose lanes' loops is pnpm gfx, runs the client's typecheck (every tsconfig in the client folder) and suite (vitest JSON report). Red at the merged head is read again with the game's rules files as the trunk holds them (written by blob; lanes.ts refuses a checkout of paths): only red that is green with the trunk's rules refuses (client.red), naming the tsc lines and failing tests. A client red on the trunk already (delve's) refuses no stage that leaves it as red; its next screen stage's pnpm gfx refuses any red, so it mends it. harness/test/client-suite.test.ts 4 of 4.
