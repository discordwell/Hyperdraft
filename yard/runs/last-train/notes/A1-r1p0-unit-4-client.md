# A1 r1 p0 unit-4-client notes

- Started. Paths: yard/games/last-train/client/** except client/skin.tsx and client/art.tsx.
- Late notes read at start: 64 rows (LN209..LN414). Client-relevant: LN360 (marks on map stops), LN379 (no single option drawn as a choice), LN222, LN311/313, LN328/330 (skin not mine), LN371/374.
- Baseline: client tsc red only on core-stops' stub bodies (core examples/run.ts, run/map.ts, sim policy.ts); client suite 253 pass, 4 skipped (the words asks), 26 s.
- Plan: chart.tsx becomes the run page over the shell's RunMap (layer from run.map; marks via RunMap `under` by stop id; Berth row kept; The Offer row from board mech offers; water's choice; plain buttons for any other legal action). Drop Local.taken/kept, Stop/StopKind, lead-board chart and ahead.test. Row scenes join the seam pictures in `over`; lay/lift clear the map's scenes as core's passRowScenes does. Tests on a stub chart via vi.mock of content/map.ts until unit chart lands.
- Unit chart's CHART is live in the lane (content/map.ts), core-stops' bodies are filled: tests run on the real chart, no stub needed.
- Written: chart.tsx (RunMap run page, runParts, Offer row, Water's choice, Pick-up note, marks under stops + key), pages.tsx (Rest over RunBody, row scenes in seamPictures, straight = next row's one stop), slice.tsx (taken/kept/straightInto gone, picked added, Won.pickUp gone), shape.tsx, facts.tsx (map walk frames, scene frames, picked tag, scenes facts), engine.tsx (lay/lift see the row's scenes). Client tsc green.
- Unit words landed carWords/hardJunkWords/TrainView.named: table.tsx stand-in gone (imports carWords), scene.tsx gives StageScene.marked from named (test/marked.test.tsx), skipIf tests turned on; front-rod test now reads the module's "Only one other carriage" words (rod-ends).
- Straight = { to } (fight by name, any other stop by its kind's word); RestOver now over any page past the rest's own (a drink on a one-stop onward row runs straight on, the shop/Find included).
- Gate reads on the lane at e1312b6a3+dirty (load 50): page.says-true pass (19343 claims, 0 unclaimed), page.every-card-renders pass (9647), engine.player-text-words pass, mechanic.contract pass. Client suite 23 files / 247 tests green, 0 skipped.
- Dropped the unused "passed" glyph; fight's whereTip line no longer states the lead board's one-way rule.
- Late notes re-read: 64 rows, none added.
