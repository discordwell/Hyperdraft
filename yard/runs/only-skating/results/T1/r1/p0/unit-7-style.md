# T1 r1 p0, unit-7-style: the two style candidates' sources

Unit `style` of the architect's contract (`run/results/T1/r1/p0/architect.md`, unit 7). Lane: words. Written
2026-12-13.

## What was done

- Wrote `docs/yard/only-skating/research/style.md`: findings, the finish's D7 table (Astartes read for its words, then
  Blade Runner's light, Saving Private Ryan's grade, bleach bypass, Aliens, Gears of War, Dead Space), the eighties' D7
  table (2000 AD and its artists, Fighting Fantasy, Ian Miller, Jamie Reid, Crass and Gee Vaucher, Linder Sterling,
  punk zines, 1980s British skate zines, R.A.D., American skate graphics), Games Workshop's 1980s look listed only,
  where the roots cross, where each palette goes, three copy checks, six questions, Not reached, and 48 references.
- Wrote `docs/yard/only-skating/research/belongs/style.json`: 63 rows (Astartes and its maker; the finish films' names
  and looks; 2000 AD, its characters, designs and artists; Games Workshop's 1980s artists, Ratspike and look; Fighting
  Fantasy and its illustrators; the punk makers and sleeves; the zines; the skate brands, logos and artists). Made by
  a script in the scratch folder, so it can be rebuilt.
- Fetched no picture. Read pages for words only. No frame of Astartes was viewed or measured (rule 8).

## Checks, with exit codes

- `python3 -B yard/tools/research/tags.py --dir docs/yard/only-skating/research docs/yard/only-skating/research/style.md`:
  exit 0; 60 blocks, 120 citations, 0 listed.
- `belongs.py lint` on a scratch copy of `own.txt` and `style.json` alone: exit 0, 63 rows.
- `belongs.py lint --dir docs/yard/only-skating/research` (with `house.json` and `look.json` present): exit 0, 143 rows.
- Every single-word match string was tested against `/usr/share/dict/words`; one dictionary word is kept (below).
- The gate was not run: `research.md` is the join's, and the gate fails without it.

## Decisions

- **Astartes' light is taken from cinema read for light, not from the film's frames.** Alternative: view the film and
  describe its light. Evidence: no source read describes its light or grade in words, and the contract bars fetching or
  measuring its frames (rule 8, D5). Overrule: a late note allowing the film to be viewed for its light.
- **Artists are person rows, across both candidates, not only Games Workshop's.** Alternative: rows for Games
  Workshop's artists alone. Evidence: the style stage forbids any word pulling one existing look, and the image tool may
  refuse a living artist's style (`docs/yard/research/art-pipeline.md` section 1). Overrule: delete the person rows.
- **`torquemada` is a match string** (style-16), though Tomás de Torquemada is also history. Alternative: leave it out.
  Evidence: in a game about a fanatic far-future empire the name is 2000 AD's Grand Master. Overrule: drop the string.
- **Name rows for works the Holds table gives no unit:** Blade Runner, Saving Private Ryan, Gears of War, Fighting
  Fantasy, Thrasher (as "thrasher magazine"). Alternative: look rows only. Evidence: the contract gives an unlisted work
  to the first unit that reads it. Overrule: the join keeps an earlier unit's row where one exists.
- **Mega-City One and Termight are left to `grimdark`.** Its brief writes the 2000 AD fanatic states' rows; this unit
  wrote 2000 AD's name, characters, designs and artists, which the Holds table gives `style`.

## Hand-off to the join

### Findings
- No source read describes Astartes' light or grade in words; weight, silence, a "cold, grounded" eye and sound design
  are read (style.md 1, 2.1). [read: style R1; read: style R2; read: style R8]
- The finish's light comes from cinema in its makers' words: Blade Runner's hard backlight and smoke behind warm uplight,
  shafts of light through smoke, neon as source; Saving Private Ryan's desaturated, blue-cast grade (style.md 1, 2.2).
  [read: style R10; read: style R13]
- The finish falls to near-black (rich blacks, a dark hive) and to orange where fire is the only light; it keeps its hue
  in coloured practical light through haze (style.md 4). [read: style R10; read: style R12; read: style R14] [judged]
- The eighties falls to black (punk's black and grey, photocopy), to red-orange (Reid's dayglo red and yellow) and to
  busy (cut-and-paste zines); it keeps vivid in one flat spot colour off red on a pale ground (style.md 4).
  [read: style R30; read: style R32; read: style R42] [judged]
- Both candidates share roots with Games Workshop's 1980s look (Priestley's 2000 AD; Blanche's punk, Bladerunner,
  Aliens), so the game takes the roots at first hand and no Games Workshop picture (style.md 3.3).
  [read: style R26; read: style R27] [inferred: from style.md 3.3]
- No source read says British skate zines drew on American skate graphics; two say the British scene went its own way
  (style.md 1). [read: style R42; read: style R44]

### Copy checks
- Astartes: the finish is taken; its armour, squad, ship, chapter, shots and story never (style-2).
- 2000 AD: the way of drawing is taken; its characters, costumes, places and title are not (style-13).
- Games Workshop's 1980s look: the roots at first hand; no Games Workshop picture, figure or design (style-35).

### Frames
- none (the `style` unit gives no frames).

### Questions
- Q-style-1 (LN267; T6): which parts of the finish a still card picture carries.
- Q-style-2 (LN271, LN272; T6): black as line or mass; one spot colour or a painted plate.
- Q-style-3 (LN267, LN271, L57; T6): how each stays vivid, calm and off orange on black.
- Q-style-4 (LN258, LN267, LN271; T6): which candidate suits a skater's speed.
- Q-style-5 (LN266, LN272, LN274; T6, A3): how prompts keep to the roots and off Games Workshop's look.
- Q-style-6 (LN271, LN269; T6): how a trope known at a glance reads in each candidate.

### Kept words
- `lawgiver` (style-14): Judge Dredd's pistol. In a card game about a grim far future with a fanatic empire's
  enforcers, a gun called Lawgiver is Dredd's, so the word is tied to its work.

### Saved lists
- none (this unit keeps no titles list).

### For later stages
- T6: take the finish's light from the cinema rows (backlight, haze, shafts of light, coloured practicals, a cold grade),
  never from Astartes' designs; build the eighties as black line on a pale ground with one flat spot colour off red;
  hold every prompt to the belongs rows, which name the artists no prompt may name.
- A3: no card art or name echoes a 2000 AD character, a punk sleeve, a skate brand's mark or Games Workshop's 1980s look.
- T2: none.
- T3: none.
- T4: none.

### Not reached
- Astartes' tools: the maker's interview, the press and his profile page name none; a secondary wiki was not used.
- Astartes' light and grade in words: the interview, six press pieces and the official announcement describe neither.
- Lexicanum (Tony Ackland, Jes Goodwin, Rogue Trader's credits): the page and its API gave a security challenge; a
  headless browser in the machine's browser slot gave the same page. Neither artist has an English Wikipedia article or
  a Warhammer 40k Wiki page.
- Huck's history of R.A.D. (403); Grimdark Magazine's "Astartes sets a new benchmark" (520).

### Asks filed
- none

### For the join: possible clashes
- `astartes` (style-1, the film's title) may clash with a `grimdark` Space Marine row that holds the same word.
- 2000 AD character rows (style-14, style-16, style-18) and `grimdark`'s rows for Termight and Mega-City One: this unit
  left the two places out of its match strings.
- Name rows for Blade Runner, Saving Private Ryan, Gears of War, Fighting Fantasy and Thrasher yield to an earlier
  unit's row for the same work.

## Late notes

Read at start, at each notes append, and before finishing: LN257 to LN274, 18 rows, unchanged.

## Done and open

Done: style.md and belongs/style.json, both clean under tags.py and belongs lint. Open: the measured references
(`look`), research.md and the gate (the join), and the sources under Not reached.
