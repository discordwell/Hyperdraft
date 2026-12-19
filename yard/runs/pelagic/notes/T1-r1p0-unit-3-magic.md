# T1 r1 p0, unit-3-magic: notes

- 2026-12-19: started. Read worker.md, the brief, architect.md (the magic unit, shapes A, B, D3r/D3s/D3b, E, G, I, J), late-notes LN2001 to LN2035.
- Lane: the words lane (pnpm yard stage where). Paths: docs/yard/pelagic/research/magic.md, parity.json, belongs/magic.json.
- Scratch: the seat's scratch folder (pnpm yard stage scratch ... --seat unit-3-magic).
- Read (scratch caches): the Comprehensive Rules of 2026-11-06 (txt from Wizards' rules page); Wizards' How to Play page; MTG Wiki api.php pages (Mana burn, Declare blockers step, Mulligan, Summoning sickness, Stack, Interrupt, Evergreen, Mana screw, Land, Archetype, Flying, Reach, Arena, Turn structure, Mana, Magic 2010, Foundations, Sixth Edition, Combat damage step, Instant, Haste, Richard Garfield); Wizards articles: Rosewater "Magic Lessons" 2009-06-22, "On The Stack" 2006-11-20, "As Good As It Gets" 2006-06-05; "The London Mulligan" 2019-06-03; "Magic 2010 Rules Changes" 2009-06-10; Foundations Update Bulletin 2024-11-14; Foundations Mechanics (Tabak).
- Wikipedia api.php rate-limited at 03:15 (other units); retry later with waits.
- Seen: Wizards' nav lists a coming set "Nauctis: The Sunken Realm" (a sea world of Magic's) -> tell owned/join in hand-off.
- Late notes re-read: LN2001..LN2035, no new rows.
- Arena sources read: support site help-centre API (162 articles, patch notes to 2026.66.20), MTG Wiki Arena + How to play + Events + Tooltips, Wizards' Arena product page and FAQ, "The And of MTG Arena" (Wayback, 2019-01-31), Arena Zone interface guide (Heffalump, 2021/2022, Wayback) and hot keys guide (DoggertQBones, 2020/2022, Wayback; the page 403s), Draftsim tips (2025-05-15), devtrackers rope post (2019), Steam appdetails 2141910 (words only, no pictures).
- Garfield: Yorke on Games #8 (Face to Face Games, 2015) on costs and five colours. Rosewater: Evergreen Eggs & Ham (2015), Nuts & Bolts #16 (2024, signposts).
- Limited sets chosen: Lorwyn Eclipsed (ECL, 2026-01-23, 273 cards) and Secrets of Strixhaven (SOS, 2026-04-24, 271 cards). Scryfall lists fetched (unique cards) + classification script in scratch (classify.py); counts via Scryfall API in counts1.json.
- Makers' reasons: ECL vision design handoff part 1 (typal on rails; changeling; hybrid smoothing); SOS handoff part 1-2 and Rosewater "School's in Session, Part 1"; magic.gg SOS draft overview (Sutcliffe).
- Late notes re-read 2026-12-19: LN2001..LN2035, unchanged.
- Next: write magic.md, parity.json, belongs/magic.json; run tags.py, belongs lint, parity load.
- 2026-12-19 (after a context compaction): verified quotes and rule numbers from the scratch caches; ECL multicolour = Scryfall `c:m` 49 (my own colour count of 56 took in 7 two-faced cards with one colour a face, so it is not used). Arena starter guide (2020) read through the Wayback Machine (copy of 2022-11-10). Rosewater's "Mana Action" (2011): page 404, Wayback availability API: no copy. Writing magic.md, parity.json, belongs/magic.json now.
- Late notes re-read: LN2001..LN2035, unchanged.
- 2026-12-19: wrote docs/yard/pelagic/research/magic.md (D3r 23 rows, D3s 11, D3b 3, Q-magic-1..9, R1..R52), parity.json (24 rows; the parity load prints [15, 24]) and belongs/magic.json (15 rows, no name rows). tags.py exit 0; the belongs lint exit 0 in scratch (shape H own.txt) and in the real folder; the address scan found nothing. The gate `pnpm yard check --stage T1` fails only because research.md (the join's) is missing.
- Report: run/results/T1/r1/p0/unit-3-magic.md. Late notes re-read before finishing: LN2001..LN2035, unchanged.
