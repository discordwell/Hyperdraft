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
