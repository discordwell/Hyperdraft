# T1 r1 p0, unit-5-mana: the deck's mana, its published tables, the tools that answer it, and the button's line

Unit `mana` of the architect's plan, stage T1 (research) of `pelagic`, round 1, for LN2023, LN2007, LN2006 and
LN2030. Written in the words lane. Files:

- `docs/yard/pelagic/research/mana.md`: the reader (shape A). Findings; D5t (8 published figures, with reasons);
  the reasoning as formulas; D5s and D5l as `table.py md` prints them; what changes with deck size, cheap draw,
  sources that are not basic, and two colours against three; D5k (10 tools and rules); the button's line on four
  decks; nine questions; References R1 to R26.
- `docs/yard/pelagic/research/mana/table.py`: exact sums (no simulation), standard library only. Commands `build`,
  `again`, `md`, `answer`.
- `docs/yard/pelagic/research/mana/published.json`: the 374 published figures the checks read, typed from the
  articles' text tables, each with its cite; the ones not reproduced say why.
- `docs/yard/pelagic/research/mana/tables.json`: built by `table.py build` from the parameters it records.
- `docs/yard/pelagic/research/mana/test_table.py`: 16 tests.
- `docs/yard/pelagic/research/belongs/mana.json`: 19 belongs rows (shape B).

## Checks run

- `python3 -B docs/yard/pelagic/research/mana/table.py again docs/yard/pelagic/research/mana/tables.json`: exit 0,
  "rebuilds the same".
- `python3 -B -m unittest discover -s docs/yard/pelagic/research/mana -p test_table.py`: 16 tests, OK, about 3.4 s.
  Plants on scratch copies: one published figure changed fails 2 tests and `again` exits 1; off-colour bottoming
  broken fails 31 tests.
- `python3 -B yard/tools/research/tags.py --dir docs/yard/pelagic/research docs/yard/pelagic/research/mana.md`: exit
  0, 286 blocks, 132 citations, nothing listed. A planted untagged bullet in a scratch copy is listed.
- `belongs.py lint` on mana.json alone, with the folder's `own.txt`, in scratch: exit 0, 19 rows. On the real folder
  (6 files, 133 rows): exit 0.
- No address, host, account or home path in any unit file (grep and the tools' own address reader).
- The gate was not run: it reads research.md, which is the join's.

## Hand-off to the join

### Findings
- The method is rebuilt and checked: `table.py` reproduces Karsten's 2022 40-card table whole, his 60-card tables at
  25 and 30 sources, his 2018 40- and 60-card tables, and every 2017 land-drop, hand and flood figure; three figures
  miss by one source at the margin of his simulated figures, and the 99-card ones are not modelled
  [counted: mana.md section 3.5, 374 figures].
- The aim (90% on curve for one mana, a point more a mana) is Karsten's judgment from experience; no Wizards text
  read gives a probability [read: mana.md R1, R6, R7].
- Designers want some screw: Rosewater's five upsides, Karsten's "shouldn't be 0%, as in Hearthstone", Duke's
  "enriches Magic"; the makers who removed sources from the deck say why (speed, randomness, an auction)
  [read: mana.md section 2.4].
- A 15-card deck holds 6 sources at a mean of 3: no seven-drop on curve, a two-pip two-drop asks 5 of 6, no flood
  of 8; its early land drops are steadier than a 40-card deck's at the same share and its later ones less so
  [counted: mana.md section 5.1].
- Two colours fit the count at single pips; two-pip three-drops in both colours never fit from 15 to 40 without
  sources that make both colours; three colours with single-pip three-drops never fit [counted: mana.md section
  5.4].
- Arena's Suggest Lands, Magic Online's Add Basic Lands and Forge's dialog add basics for the player; none shows a
  reason or a probability [read: mana.md section 6].
- The line "N sources: a of one colour, b of another, for a curve of c" is computed by `table.py answer`; it reads
  the same when its counts miss the aim (70.2% against 92% on a 39-card example) [counted: mana.md section 7].

### Copy checks
- none (mana is exempt)

### Frames
- none

### Questions
- Q-mana-1 (LN2006, LN2030; T3): what consistency the button aims at, and whose reason.
- Q-mana-2 (LN2003, LN2023; T3): the opening hand, draws, first-turn draw and mulligan the tables must assume.
- Q-mana-3 (LN2006, LN2030; T3): how the button counts a source that is not basic.
- Q-mana-4 (LN2023, LN2030; T3): whether and how it counts cheap card draw.
- Q-mana-5 (LN2030; T3, T4): what the line says when the player overrules it, or when its counts miss the aim.
- Q-mana-6 (LN2023, LN2030; T3): what it can promise a 15-card deck against a 40-card deck.
- Q-mana-7 (LN2003, LN2030; T3): whether Pelagic smooths the opening hand.
- Q-mana-8 (LN2008, LN2030; T3): how many colours the line can serve.
- Q-mana-9 (LN2030; T3, T4): what "curve" means on screen.

### Kept words
- mana-4 `sigil`, `sigils`: "in a card game whose deck holds its own mana, a basic source called a sigil is
  Eternal's word for one".

### Saved lists
- none

### For later stages
- T3: build the button from mana.md section 7.1 and the D5s table; the aim, hand, draws and mulligan are arguments
  of `table.py build`, so a different choice is one rebuild. Under a hand of 7 and one draw a turn, a 15-card deck
  draws its last card on turn 9 on the play.
- T4: the line's words ("sources", "curve") and what it adds when the aim is missed are Q-mana-5 and Q-mana-9.
- The join: kin.md lists the makers' reasons for dropping lands as not found; mana.md section 2.4 reads them
  (Hearthstone's panel, Deconstructor of Fun's account of Runeterra's reveal, Gwent's design article).
- The join and `owned`: Wizards' site navigation showed a coming Magic product, "Nauctis: The Sunken Realm", on
  2026-12-19. It is a sea name Magic holds; it is not in mana's rows, and is for `owned`'s name rows if they lack it.

### Not reached
- Magic Online's Limited guide: tried the page (no answer, twice) and a fetch tool (timed out); its API: none; read
  the Wayback Machine's copy of 2026-09-16 instead.
- Wizards' own description of Suggest Lands: tried the support site's search API (patch notes only); read MTG Arena
  Zone's guide through the browser after its page and its API gave 403.
- Wizards' thread "Best-of-One Starting Hand and Mulligan Rules": the forum has moved; the Wayback Machine's copy is
  a script page with no text; read through the MTG Wiki (Fandom, API) and English Wikipedia (API).
- The makers' reason for Eternal's opening hand: the Eternal Wiki's pages by API give the rule only; a web search
  found none; the browser was not tried.
- Riot's own words on randomness: the reveal is a video; read through Deconstructor of Fun.
- Karsten's 2013 tables: images, not read; his 2022 simulation code: not read.
- Garfield on why Magic has lands: his essay gives none; a podcast interview is audio.

### Asks filed
- none

## Decisions

- **Exact sums, not simulation.** Alternative: simulate as R1 does. Evidence: brute force agrees on a 12-card deck;
  the published tables reproduce whole but for three margin figures. Overrule: none needed; the margins are listed.
- **The coloured table conditions on the 2022 fit's count at a mean of 3** (17 at 40, 25 at 60). Alternative: a flat
  share. Evidence: these are R1's own counts. Overrule: `--ref-mean-cost`.
- **Six-card bottoming read as "four or more spells".** Alternative: the literal "three or more". Evidence: both
  give the same 40-, 60- and 80-card tables.
- **The order test holds the direction R1 reads**: more pips never ask fewer sources; a later turn never asks more.
  The contract said sources "never fall as pips or turn rise"; R1's one-pip column at 60 cards falls (14 to 9).
- **The cheap-draw term is unscaled at every size**, as R3 keeps it for 80 cards. Alternative: scale it by N/60.
  Evidence: R3's only rule for another size.
- **`answer` gives each colour its need first**, then splits the rest by pips; when the needs exceed the count, it
  splits in proportion to the needs. Alternative: split by pip share alone (Forge, Magic Online, the repository's
  picker). Evidence: a pip share ignores which spell sets the need. Overrule: T3's choice.
- **99-card figures are not modelled** (Commander's free mulligan and draw). They are kept in published.json, marked.
- **published.json added under `mana/`**, which the contract's `mana/**` covers; the test reads it.
- **Person and site rows** for the writers and sites named (mana-7, mana-9 to mana-13, mana-15 to mana-19).

## Done and open

Done: the reader, the script, its data and tests, the belongs rows, and every check above.

Open: the sources under Not reached; the Nauctis name for `owned` and the join; the questions for T3 and T4.
