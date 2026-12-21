# A1 r1 p0 unit-3-words: notes

- Started. Lane: the gameplay lane of last-train. Unit words per architect.md.
- Late notes read at start: 64 rows, LN209 to LN414 (none added since the architect).
- Asks to take (8): T7-early-named, T7-early-highball-words, T7-highball-cinder, T7-early-rod-ends, T7-car-words, T7-ear-tag-words, T7-siding-cap, T7-cold-words; plus the five stop-act word functions.
- Plan: acts.ts swapPair (rod at an end swaps the two nearest it); words.ts Place/placedPart/carWords from the early slice on swapPair; hardJunkWords; Open Her Up face; highball tell at 0 cars; stop words fit core's "<name>, for <price>"; fittings; payload end words keep "lay" (LAY HERE is a control) and say "highball to run the whole train again"; foes clauses plain; Model renamed "Model T-Bone" (keeps the story's "model").
- Cross-unit: runstate.test.ts (chart) asserts "Berth on flatcar N:"; client tests turn on once carWords/hardJunkWords exist; client rod-front test expects "No carriage ahead of it" (one other car) which the new rule words differently.
- Done in the lane: acts.ts swapPair (rod at an end swaps the two nearest, fires in flatcar order); words.ts Place/placedPart/carWords/trainObserve on swapPair, hardJunkWords, Open Her Up face (fits faces.test: "Highball now: your coupled cars run again, the Drag clears, and each throws a Cinder."), highball tell at 0 cars, stop-act words (OfferWords with gives), fittings (gauge, headlamp, gloves, siding); payload.ts "highball to run the whole train again" (read takes old and new); foes.ts plain clauses; content/foes.ts "Model T-Bone"; content/words.ts Ear Tag words; cards.ts rod comment.
- Tests: acts (3 rod-ends, 2 fail without fix), words (chips, Ear Tag, highball face, tell, named via real module, stops, fittings), foes (clauses), payload (names, read). 122 pass. Checks: player-text-words, text-from-data, mechanic.contract, names-list, owner-numbers pass.
- Client: faces.test passes with the shorter Open Her Up face; fight.test's two T7-car-words tests now run and fail on the client's stand-in (table.tsx) and the front-case wording: client unit's.
- Art handoff written to run/ (7 added, from other units' content; the rename keeps key town_model).
- Late notes re-read: 64 rows, unchanged.
- Found and mended: a rod fired its swapped flatcars by number, so a nested swap made it fire itself; "activate both" now fires the two cars by identity (acts.ts), regression test in acts.test.ts.
- run.test.ts promise 7 and the loop test (unit rules) expect the old rule: new values given in the report.
- Asks answered (closed) with pnpm yard ask --answer: the eight above.
- Report written: run/results/A1/r1/p0/unit-3-words.md. Late notes re-read before finishing: 64 rows, unchanged.
