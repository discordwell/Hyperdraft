# T1 r1 p0 fixer: notes

- Read worker.md, the brief, late-notes (LN2001 to LN2035 at start), the verifier's nine findings, integrator, architect head.
- Lane: the words lane of pelagic, at b77a9f0a8, clean. Scratch: the seat's scratch folder (pnpm yard stage scratch).
- Plan: take findings 1 to 9 in turn; tests for 3, 4, 5, 9 (and 6 if code moves).
- Late notes re-read: LN2001 to LN2035, none new.
- F1 checked: the guide (owned R4, the owned unit's saved copy) says whale demigods' "fallen carcasses create pockets
  of divinity across the ocean floor". Plan: new row owned-38 (mechanic), copy checks, 4.3, F-deep-3, Q-deep-6, finding 9.
- F2: Scryfall notice "literal and graphical information ... including card images and mana symbols" (R23); FCP lists
  "artwork", "pictures", "text" as Wizards IP (R29). Plan: owned-39 card art (look), owned-40 rules text (phrase, eye).
- F6: Karsten 2022 text: "With six-card hands, we bottom a spell if we drew three or more spells". Literal reading in
  scratch: 3 coloured cells move (30 3CCC, 32 1CCCC, 39 5CC, all on the draw, +1); checks unchanged; land drops move.
  Decision: table.py follows the text (option A); re-run every quoted number.
- F7: content-noir act2: Deep Shift (house-61 holds it) and Diver. Fix wording in what-binds item 3 and research 1.11.
- F8: DotP's 99% is a makers' aim (kin R5); Forge wiki "easy to overcome knowing its weaknesses" (foe R22). Reword kin
  and research 2.2, finding 4; add the lean to 10.2.
- Done so far: table.py literal six-card bottom + tables.json rebuilt + mana.md s4 (md output), 3.3, 3.5, 5.1, 5.4,
  7.2 and finding numbers; research.md finding 6. test_table.py: brute London from the text, pin test, md==s4,
  answer tests (7 new). Breaks: all five caught (scratch tools/mut_mana.py).
- F1/F2: owned-38/39/40 added (lint 299 rows); owned.md s1, s2, s5, s6, Q-owned-6; research.md f1, f9, 4.3, 4.4, s5,
  s8, 9.1; deep.md F-deep-3, Q-deep-6. Belongs table regenerated (299).
- F7: what-binds item 3, copy row, R7; research f11, s8. F8: kin finding, research 2.2, f4, 10.2. F9: look.md 611.
- F4: Wikidata P1733 gives Magic's Steam apps 49400, 49470, 97330, 213850, 255420, 316010, 201190, 2141910;
  appdetails today: 49470, 97330, 213850, 316010, 2141910 answer with screenshots, the other three do not.
- Next: test_research.py (F1, F2, F4, F5, F7, F9 tests), gate counts, run tools, report.
- test_research.py: 15 tests OK (122 s; titles.py check is about 18 s a call). Strict tail test found four caption
  tails besides look.md 611 (engine-costs 261, look 199 and 646, what-binds 142); each reworded to end in its tag.
- Reverts on a copy (scratch tools/mut_research.py): all eight caught. Mana breaks (tools/mut_mana.py): all five caught.
- Gate in the lane: research.tags pass, examined 2021; 58 refs, 276 pictures, 0 failed. Tools: tags 0 (1963 blocks,
  2323 citations), belongs lint 299 rows, check 4.4, titles lint, names lint, refs verify: exit 0 each.
- Ask filed: T1-tags-tail-clause (harness, readers.py tail rule).
- Late notes re-read before the report: LN2001 to LN2035, none new.
