# A1 r1 p0: unit-6-rules notes

Lane: yard-trunk-lanes/harness (branch yard/beast/A1). Scratch: the seat's scratch folder from `pnpm yard stage scratch`.

## Progress
- Read worker.md, brief, architect report, late notes (LN6..S1-Q2).
- Lever: `syncRules(file, game, promises)` (reads `rulesOf`, so tuned sentences) and `rulesJson` in packages/core/src/examples/rules-file.ts, tests in packages/core/test/examples/rules-file.test.ts (11 pass). games/beast/bible/sync-rules.ts is the thin script; `--check` in step.
- Defect found (L26, the brief's first trap): the second Read Me the Rules of a turn drew the card the first put back (core draw takes `window` first), so put-back-twice could never stack. Probed on the pack. Mended in mechanics/cage/port.ts `drawBelowPutBack`: a card's draw takes below the put-back cards first, them only when nothing is below. Regression test/put-back.test.ts (fails at the old draw, passes now).
- Late notes re-read at this append: no new rows.
- Rule words: cage.kept (said as keptWhy), cage.first-hand (built from the switch), cage.put-back (the draw below), cage.count (raises its count; Counted), cage.picks (aimed: any loose thing; a card that picks). words.test.ts kept test now reads cage.kept (41 pass). Synced rules.json.
- Wrote test/rules-file.test.ts and test/examples.test.ts (delve's shape, over core's syncRules). Red until the example units land (43 faults: missing examples). Unit 4's put-back example fails on its own unstated second shuffle, same with or without my draw change.
- Mends from the example units' findings: cage.push words (each thing's own push; "Its class sets it" was false), the text game's hold line says the cell takes every bar (words.ts cageNarrate), the dare's `lands` names both ends where a held door would clear the room (dare/index.ts landsNow: heldFight, heldNow). Regression test/end-said.test.ts (2 pass); words.test.ts line updated.
- Asks: filed A1-loops-press (sim:loops cannot end beast's turn: loopPolicy wants payload "", beast's is "press").
- Fizzle census script in scratch (fizzle.ts): 100 dev runs on Hard by the measuring rung (p4, prior policy, run search), 6619 plays re-stepped on a wrapped game. Written to scratch fizzle-100.json/txt.
- Late notes re-read: 129 rows, none new.
- Edges written in rules.json (cage.put-back, cage.picks). put-back.test.ts gained the across-a-shuffle case (3 pass).
- Checks pass: mechanic.contract, engine.text-from-data, engine.player-text-words, engine.promise-examples, content.owner-numbers, page.says-true (59,923), page.every-card-renders (25,931). tsc clean on core, beast, client.
- Report drafted at run/results/A1/r1/p0/unit-6-rules.md. All five other units reported. Running `pnpm game --game beast` (scratch game-loop.txt).
- Late notes re-read: 129 rows, none new.
- `pnpm game --game beast`: 38 of 40 steps; the 2 red are art-missing in the sparse lane (beast art tests, client look/fight) and a sweep timeout under load that passes alone (235 s). Report finished.
- Late notes re-read before finishing: 129 rows, none new.
