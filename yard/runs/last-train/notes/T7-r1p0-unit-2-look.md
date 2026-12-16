# T7 r1 p0: unit-2-look notes

- Read worker.md, the brief, the architect's report (unit "look": LN279 packet words, LN357, LN375), late-notes.md (LN209..LN387, 56 rows).
- Lane: yard-trunk-lanes/last-train/graphics, at e063f71d3 plus the architect's uncommitted import.
- My paths: docs/yard/last-train/style/packet-night-line.md, yard/games/last-train/style/**, yard/games/last-train/art/tables.ts, docs/yard/last-train/research/references/**.
- Research (LN357): sources.json gains `families` (the seven, measure_refs.py's FAMILIES order); measure_refs.py and test_measure_refs.py deleted. refs.py verify exit 0; table/counts/hues printouts identical before and after (scratch old-*/post-*); a family outside the list is refused (probe). tags.py: 29 lines before and after (bare tags, pre-existing), no unresolved citation. look.md / research.md / test_research.py still name measure_refs.py in words: outside my paths, for the integrator.
- Pose plan (LN357): pieces "*" -> char.car_{id}.idle; each of the 30 cards with coupled train data -> char.car_{id}.attack.
- Found: handoff reads subjects of places/panels/logos/cast only from the `art` data, cards only from art/subjects/cards.json (not mine). PLACES in artTables have no subject in the handoff. Plan: move places into art.places, add logos, boss cast entries, seam panels, case plates, every car.
- Looked at every Codex car, the bosses, logos, places, panels (contact sheets in my scratch). char.devil.* is the rider in shirtsleeves (finding 2: repaint). car_semaphore's arm carries a raspberry band (packet: nothing of Daisy's is raspberry): words say plum. plates.py finishes only the three act plates: a case plate needs its act's row there (not my path).
- Writing tables.ts: places into art.places (+14 case plates), logos, boss cast (hangman, hook_car, company_town as vehicles; devil as rider with the new coat + contact), every card's car, junk dead cars, seam panels a1_close/a2_close, the four carried cards' words (finding 8), Act 1 sky / cab / intro / rides-up without rose (finding 4).
- tables.ts written; tsc -p games/last-train/art clean; art:handoff (scratch) 211 keys, 189 final, 22 nothing (all with words), 0 finals no key names; catalog note probe for a firing card without its attack piece works.
- Packet: header, raspberry/L58, Act 1 night, home cab, case places line, cast rows (Devil riding coat + bosses), Devil bullet (coat), section 3 foe height + rider 1.5x, cars painted rule, card shows its car, the marks table, pose plan pieces, plates.py row, Act 1 stage line, Devil riding colours.
- Style test (compose/test_style.py): 2 failures, both on files not mine and present before me (logo finals' names; game.json's art.screens).
- Asks filed: T7-handoff-card-words, T7-case-plates (both to harness). Late notes re-read: 56 rows, unchanged.
- Report written: run/results/T7/r1/p0/unit-2-look.md. Late notes re-read before finishing: 56 rows, unchanged. Done.
