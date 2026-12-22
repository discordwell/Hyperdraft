# T2 r1 p0 synthesis: notes

- Started 2026-12-19. Lane: the gameplay lane of pelagic (`pnpm yard stage where T2`). Late notes read: LN2001 to LN2040, 40 rows.
- Read the three judges. Ranks: rows 4,3,1,codex,2; buildable 3,2,codex,4,1; bold codex,3,2,1,4.
  Sum of ranks: draft-3 5, draft-codex 8, draft-4 10, draft-2 10, draft-1 12. Base: draft-3.
- Read draft-3 whole, the story lint (packages/lint/src/story), WORDS.md, the parity shape, last-train's bible for shape. Late notes re-read: LN2001 to LN2040, unchanged.
- Decided (details go in the synthesis): base draft-3 (Maren, the gang, the whale, Carmine). Grafts: a kit of "who comes to the whale" (draft-4's freed, judge-bold), a harm that stays (Maren's arm, from draft-codex's lesson), the eggs felt in Carmine's threat, the hook without "race" (L75), the garden as an older whale's bones, late scenes on row 11 (Whisk away), no snacks (core has no potions), three optional deeds, events with no free option and a card only for a card or a real price, Act 2 renamed (near Mothlight's Midnight Sound), treasures off the bible (a picture and a choice of three).
- Names: `names.py search` started in the background on about 90 names (cast, places, every scene title, optional steps, objects, kit pieces, colours); log in this seat's scratch.
- Written in the lane: `yard/games/pelagic/bible/story.ts` (66 scenes: 30 spine, 36 pool; the kit; `chart`; `choices`), `yard/games/pelagic/test/story.test.ts` (28 tests, green: keys by role, all 15 story rules find nothing, LN2015's Unknowns, the scout's absence, L75), `hook` in `yard/games/pelagic/game.json`.
- Late notes re-read at this append: LN2001 to LN2040, unchanged.
- Next: `bible/screens.json`, `docs/yard/pelagic/story/synthesis.md`, `docs/yard/pelagic/words/VOICE.md`, judge each searched name (`names.py taken`), the gate, the report.
- Written: `yard/games/pelagic/bible/screens.json` (39 marks: 15 of the reference's, 24 of Arena's), `docs/yard/pelagic/words/VOICE.md` (its list parses: 14 words, none on a control of the bible's), the synthesis's body in this seat's scratch with section 7's tables printed from the bible by a script.
- Late notes re-read at this append: LN2001 to LN2040, unchanged.
- Waiting on the names search (about half done) before judging names and running the gate.

## Fourth entry: names closed, the research table in step, the stage check passes

- Late notes read again: LN2001 to LN2040, forty rows, none new.
- Four scene titles were existing works' and were renamed: Red and White to Hundreds of Them, The Old Den to Somebody
  Lived Here, Lights Below to Lights All the Way Down, The Garden to Like the Reef. The Eel in the Hold had been missed
  by the search; it is searched (nothing found in the five) and judged. `names/searched.json` holds 95 rows, all judged.
- The research document's names table (`docs/yard/pelagic/research/research.md`, section 4.4) held one row and no
  longer matched what `names.py table` prints, which T1's `research.tags` check reads. It now holds the printed table
  and its sentence says the story's names are in it. The judgment of The Midnight named another game of this yard and
  its coast, which the research's own test refuses inside section 4.4; it is reworded. `names.py lint --research`
  exits 0, `belongs.py check --section 4.4` exits 0.
- `docs/yard/pelagic/story/synthesis.md` assembled again from the bible after the renames (831 lines).
- `yard/games/pelagic/test/story.test.ts`: 28 pass. `pnpm yard check --stage T2 --game pelagic`: 17 of 17 pass, ok.
- Open: MusicBrainz did not answer for 17 names after a second try. The bible's `pictures` is empty. No reader read
  the lines cold. The Unknown stop with priced ways is not in the engine; T3 asks for it.
- Next: the report at `run/results/T2/r1/p0/synthesis.md`, then the result.
