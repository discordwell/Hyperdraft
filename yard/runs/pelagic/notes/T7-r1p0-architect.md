# T7 r1 p0 architect: notes

- Start 2026-12-20. Lane: the graphics lane of pelagic (stage where T7). Scratch: stage scratch T7 r1 p0 architect.
- Late notes read at start: 91 rows (LN2001..LN2091). T7-placed: LN2009, LN2010, LN2016, LN2035, LN2038, LN2045, LN2048, LN2049, LN2052, LN2054, LN2055, LN2056, LN2061, LN2064, LN2086, LN2087, LN2088, LN2089, LN2090.
- Lane path: the graphics lane (stage where). Graphics lane writes: yard/packages/client/**, games/pelagic/{client,skin,art,style,audio,readers}/**, art-runs/yard-pelagic/**, game.json, docs/yard/pelagic/style/.
- Precedent read: last-train and only-skating T7 r1 architect reports (shape.tsx contract + units table + integrator list).
- Asks to close: T4-snow-word, T4-settings-client, T4-fall-view, T4-card-head (all open, to graphics). Note T4-settings-client etc. name yard/packages/client/src but the slice is a shell client: answer in games/pelagic/client.
- Read: X5 recipe, shell game.ts/engine.ts, scaffold client, skin/ (Theatre, Title exist), FallView, synthesis 3, 6, 9, 11, 12, T6 synthesis/referee/fixer, T4 integrator, last-train/only-skating/delve/beast shape heads.
- Key finding: frames runner (packages/shell/gfx/run.ts controlsMissing) needs every legal action's gesture control (click at / drag from) on the page at rest; drive.ts reads a drag's `to` box before mousedown, so drop targets exist at rest too. Session.act does not check legal: step reads any key.
- Shape decision (draft): engine wraps pack state like last-train/delve: { inner, draft (orders/ink/bite/spend), ring }. Ring in state so the ring's order controls are on the page when legal (the trunk lacks LN2089's "behind" gesture). END TURN = pack's endTurn:<payload of draft>. observe adds the plan of the draft (core endTurnPlan) for the preview.
- Recipe 1-4 done in the lane: template copied to yard/games/pelagic/client/, game.json names the client (core parseManifest ok), tsc -p client and client/test clean, pnpm client:build --game pelagic ok (21 s). Template's tests on pelagic's pack: 18 failed, 11 passed of 29 (expected: hand/aim tests assume the chassis's cards).
- Probe (seed 7): run opens on the board (travel:1a/1b/1c, mech:fall:button; settings add/remove per colour, never in legal). First fight legal: play:N, endTurn:, endTurn:;bite. Hand face carries head ("1 mana, trick"), cost null. map kinds: fight unknown shop rest treasure hard last. Intro: 3 screens panel/intro_1..3 from bible a1-intro (Hollis's line long). map.scenes none.
- Late notes re-read at this append: 91 rows, none new.
- Wrote client/shape.tsx (keys, PgState {inner, draft, ring, spending}, PgObs with turn/gang, Outcome from core endTurnPlan, Local/Msg, FIG/ART/THING/ZONE/DROP/CONTROL/VALUE/GLYPHS/COMPOSED, FightLayout, CardHead/PgFace, exports table) and client/test/shape.test.tsx (6 pass). tsc clean on client and client/test.
- Probe: core legalAction accepts endTurn payloads off the menu (endTurn:;ink ok); endTurnPlan gives total/afterBlock and mech events with about.
- Art handoff written: run/results/T7/r1/p0/art-handoff.{json,md}: 221 keys (card 72, relic 22, pose 104, place 20, panel 3), 3 with a final, 218 nothing; 54 finals no key names. No earlier handoff.
- Filed ask T7-face-head (harness): CardFace has no head field; client widens with PgFace and one cast.
- Late notes re-read: 91 rows, none new.
- Wrote the report run/results/T7/r1/p0/architect.md: eight units (motion merged into frames; index.tsx stays with words), integrator's list, gesture table, decisions, open, left. shape.tsx's exports table now says beats.tsx is the frames unit's. tsc clean; shape test 6 pass.
- Late notes re-read before finishing: 91 rows, none new.
