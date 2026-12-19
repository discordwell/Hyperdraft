# T1 r1 p0, unit-7-deep: the deep sea as it is, the way down, and the deep in games, film and fiction

Unit `deep` of the architect's plan, stage T1 (research) of `pelagic`, round 1. Written in the words lane. Files:

- `docs/yard/pelagic/research/deep.md`: the reader (shape A). It holds the findings, D7z (the zones, 6 rows), D7l
  (creatures and phenomena, 19 rows), the way down (13 rows, 1872 to 2023), D7w (32 works), the Steam store's deep-sea
  card games (12 searches, 7 games), D7e (12 rows), a section on fighting through, 9 copy checks, 3 frames, 12
  questions, Not reached, and 93 references (R1 to R89, R92 to R95).
- `docs/yard/pelagic/research/belongs/deep.json`: 79 belongs rows (shape B). They hold 49 name rows, 13 mechanic
  rows, 12 persons, 2 creatures, 1 place, 1 character and 1 look. 23 of them have `match` [] and are checked by eye:
  the 13 mechanic rows, the look row and 9 plain-phrase titles.

## Checks run

- `python3 -B yard/tools/research/tags.py --dir docs/yard/pelagic/research docs/yard/pelagic/research/deep.md`:
  exit 0, nothing listed, after the last edit.
- `belongs.py lint --dir docs/yard/pelagic/research`, the real folder: "8 files, 273 rows read", exit 0. deep.json
  alone with shape H's `own.txt` in a scratch folder: "1 files, 79 rows read", exit 0.
- `belongs.py check` on deep.md section 10 (the frames): nothing listed. On section 9 it lists the copy-checked games'
  rows, as it should.
- No address, host or home path in deep.md or deep.json (searched for home-folder paths and web addresses: 0 lines).
- No picture was fetched. The gate was not run: it reads research.md, which is the join's.

## Hand-off to the join

### Findings
- The deep is lit by life: 76% of 350,536 animals seen on 240 MBARI dives (1999 to 2016, surface to 3,900 m) could
  make light, uniform over depth; NOAA gives 80% between 200 and 1,000 m. The light is mostly blue, violet to
  yellow-green, rarely red [read: deep.md section 1; R5, R11].
- The zones are real, but each source draws them differently: WHOI's abyss is 3,000 to 6,500 m, NOAA's 4,000 to
  6,000 m. Pressure rises one atmosphere every 10 m, about 1,100 atmospheres at 10,935 m [read: deep.md sections 1
  and 2; R1, R2, R3, R32; inferred: from R3's rate].
- The deep runs on four energies: sunlight at the top, marine snow below it, chemistry at vents and seeps, and the
  odd whale fall [read: deep.md section 1; R1, R6, R7, R22].
- The best-known deep games mostly do not fight. Over 19 deep games, 5 fight as a core verb, 1 fights little, 1
  hunts, 3 evade, 5 fight nothing and 4 were not read for it [counted: deep.md section 5, its last column, 19 rows].
  Subnautica chose to have no lethal guns [read: deep.md section 1; R54].
- The deep games sell dread: 12 of 19 carry a horror tag, 5 "Lovecraftian" and 4 a calm one [counted: deep.md section
  1; R93, store user tags, 2026-12-19].
- Deep-sea card games are few and new. Twelve store searches on 2026-12-19 found 169 apps, and 7 of them put a card
  game in the sea [counted: deep.md section 6; R94]. The nearest is Fathom Reach (released 2026-11-04): a solo
  roguelike deckbuilder that fights "chamber by chamber" down to a "Pressure-Heart" against foes that show their next
  move. None of the seven names mana sources in the deck, colours or blockers [read: deep.md section 6; R95; judged:
  which apps are card games of the sea].
- Depth already shapes runs three ways: zones gated by what the craft can stand, a danger that rises with depth, and
  light or air that runs down [read: deep.md sections 1 and 8; R55, R59, R67, R95].
- People reached the floor late: Challenger 1872 to 1876, the Bathysphere at 923 m in 1934, Trieste in the Challenger
  Deep in 1960, Alvin's vents in 1977, the giant squid photographed alive in 2004. The 2023 Titan loss is recorded
  as fact and left out [read: deep.md sections 1 and 4; R26, R37, R39, R40, R42, R51].
- The public-domain deep is rich, and its Lovecraftian part is spent. Gutenberg marks Verne, Melville and three
  Lovecraft sea stories public domain in the USA, but Chaosium's role-playing game has held "Call of Cthulhu" since
  1981 and a Lovecraftian deep-sea deckbuilder exists [read: deep.md section 1; R79 to R82, R95].
- Many plain phrases of the deep are titles: The Abyss, Under The Waves, Sunless Sea, Song of the Deep, Under
  Pressure, SILT, Narcosis, Sphere, Underwater and The Meg [read: deep.md section 1; belongs/deep.json].
- The King Below has already spent a descent toward a dragon at the bottom, lit by glowing moss [read: deep.md
  section 1; yard/games/delve/game.json; docs/yard/delve/story/draft-4.md, sections 5.6 and 10].

### Copy checks
- Subnautica (deep-2): no alien planet, crash, base-building, crafting loop, leviathan class or depth modules.
- DREDGE (deep-13): down through the water, not across islands; no fishing, day-and-night panic or aberrant catch.
- SUNLESS SEA (deep-15): the real sea's deep, not an underground sea; no ports, terror bar or heir.
- Barotrauma (deep-9): a card fight a Magic player knows, not a crew simulation; no Europa.
- BioShock (deep-23): no fallen undersea city built for an ideal society.
- Fathom Reach (deep-34): plays like Magic, and goes down the sea's own way, not by raiding bases to a core.
- Lagan Salvage Run (deep-36): solo and downward, not a co-op loot of a sinking wreck.
- Bathyscraft (deep-38): cards are spells and creatures in a fight, not rooms of a craft.
- Menace from the Deep (deep-40): nothing of the Mythos' frame, its decade, occult society or monolith.

### Frames
- F-deep-1: an expedition craft and its crew sound the unseen bottom; its own light is a lure.
- F-deep-2: a colony creature, swept up by a storm, fights back down to its home depth; its mana comes from each
  zone's energy.
- F-deep-3: a hunter races every other hunter down to a whale fall; the followers it gathers stay.

### Questions
- Q-deep-1 (LN2002; T2): who the player is down there, and what they want at the bottom.
- Q-deep-2 (LN2002, B5.25-kind; T2, A3): whether the run's acts are the real zones, and how many.
- Q-deep-3 (LN2002, LN2003; T2, T3): what "fighting through" asks of each fight, and why each foe stands in the way.
- Q-deep-4 (LN2002; T2): what the deep holds against the player, and why the way is down.
- Q-deep-5 (LN2002, B5.25-kind; T2, T6): where dread and wonder sit.
- Q-deep-6 (LN2027, LN2003; T2, T3): how the setting gives Pelagic colours of mana of its own.
- Q-deep-7 (LN2003, LN2028; T2, T3): in the chosen frame, what the deck, its mana sources and the creatures that
  stay are.
- Q-deep-8 (LN2002, LN2003; T3): whether pressure, light or air is priced, and in the fight, the run, or the look.
- Q-deep-9 (B5.26-send-up; T2, A3): which of the deep's titles, phrases and spent frames the game keeps clear of.
- Q-deep-10 (LN2002; T2): whether and how the story tells real dives, with no real person's words and no 2023 loss.
- Q-deep-11 (LN2002; T2, T6): how the player sees that they have gone deeper.
- Q-deep-12 (B5.26-send-up, LN2002; T2, T3): what keeps Pelagic from reading as Fathom Reach.

### Kept words
- deep-10 `dredge`: "a sea game titled with this one word is Black Salt Games' fishing horror, which dredges the
  depths for secrets; a card or rules word 'dredge' in a sea game echoes it (Magic's own uses are owned's to rule
  on)".
- deep-12 `aberration`, `aberrations`: "in a game of the sea, 'aberrations' is DREDGE's name for the mutated fish its
  player catches and sells".
- deep-18 `soma`: "a game set under the sea titled SOMA is Frictional Games' undersea horror; a card, place or being
  called Soma in a deep-sea game echoes it".
- deep-23 `rapture`: "a city under the sea named Rapture is BioShock's, the best-known undersea city in games".
- deep-27 `diluvion`: "a submarine game of a flooded world under ice titled Diluvion is Arachnid Games'; a deep-sea
  game's place or flood called so echoes it".

### Saved lists
- none

### For later stages
- T2: three frames (F-deep-1 to F-deep-3) and Q-deep-1, 2, 4, 5, 9, 10, 11 and 12. A descent to a great creature,
  lit by living light, is partly spent by The King Below. Owned's report finds that Magic's deep-sea set has tiers
  down to an abyss lit by bioluminescence, so every frame is held to owned's Nauctis copy check as well as to section
  9 [read: run/results/T1/r1/p0/unit-4-owned.md, Findings].
- T3: Q-deep-3, 6, 7 and 8. Pressure, light and air are the deep games' rising costs (deep.md sections 7 and 8), and
  the fight itself stays Magic's (LN2003).
- T4: every card name and rules word is checked with `belongs.py check`. The 23 rows with `match` [] (the mechanics, the look,
  and plain-phrase titles such as The Abyss, Sphere and Under Pressure) are checked by eye. "The Abyss" is also a whole Magic card
  title (owned's section 4).
- T6: Q-deep-5 and Q-deep-11. Living light is mostly blue, from violet to yellow-green and rarely red, and colours
  fall away with depth until violet and blue are left (Beebe, R39). The measured look is `look`'s.
- A3: the nine copy checks above, and Q-deep-2 and Q-deep-9.

### Not reached
- The Smithsonian's ocean portal, "The Deep Sea": tried the page (403, a request-verification page); no API known;
  the browser not tried, since WHOI and NOAA give the same zones (R1, R2).
- NOAA's JetStream page on the ocean's layers: tried the page (403); no API; the browser not tried; NOAA's own fact
  pages were read instead.
- NOAA Ocean Exploration's fact pages on whale falls and vents at their old addresses: tried the pages (404); the
  site's own WordPress search API found the page on seeps and vents (R7); whale falls were read on Wikipedia (R22);
  the browser not needed.
- Wikipedia articles "Half Mile Down", "Valdivia expedition", "Kaikō (ROV)", "Under the Waves (video game)",
  "Narcosis (video game)", "We Need to Go Deeper", "Deep Sea Adventure", "Abyss (board game)", "Nemo's War",
  "Fugitive (board game)": tried the API (no such article); the games were read from their Steam pages, Deep Sea
  Adventure from delve's file; the browser not tried for the rest.
- The fights in Subnautica: Below Zero, Subnautica 2, Under The Waves and Narcosis, and Sphere's fight and tone: the
  pages read do not say; not tried further.

### Asks filed
- none

## Decisions

- **No belongs row for nature, myth or the science's words** (kraken, leviathan, marine snow, hadal, the Challenger
  Deep, the zones' names). Alternative: list them as the deep's. Evidence: they are nature's or public domain, and
  owned made the same call for the sea words in Magic's pool. Overrule: add a row with the owner "myth" or "nature".
- **Plain-phrase titles get `match` [] and are checked by eye.** These are The Abyss, Sphere, Under The Waves, SILT,
  Narcosis, Below Zero, Under Pressure, the Bathysphere and Limiting Factor. The film Underwater's row matches only
  its station's and company's names. Alternative: match strings
  with a `common` field. Evidence: "the abyss", "underwater" or "under pressure" as a match string would flag every
  plain sentence about the deep. Overrule: add the strings with `common` fields.
- **Five one-word dictionary titles are kept as match strings with `common`** (dredge, aberration(s), soma, rapture,
  diluvion). Alternative: `match` [] by eye. Evidence: in a sea game each word points at one work, and the lint
  accepts them with `common`. Overrule: move them to `match` [].
- **Lovecraft's sea stories get rows (deep-51 to deep-55) although they are public domain.** Alternative: no rows.
  Evidence: 5 of 19 deep games are tagged Lovecraftian, a Lovecraftian deep-sea deckbuilder exists, and "Call of
  Cthulhu" is Chaosium's game title. The rows mark a spent frame, not an owner's right. Overrule: delete those rows.
- **The 2023 loss has one row (deep-75) owned by the company, with `instead` empty.** Its match strings are
  `oceangate` and `titan submersible`. Alternative: no row. Evidence: the contract asks for rows for real craft, and
  rule 8 asks that the loss be recorded as fact only. Overrule: delete deep-75.
- **Three frames, not four.** Alternative: a fourth, of a lone diver. Evidence: the three cover a craft and crew, a
  creature, and a hunter. A lone diver sits nearest the evasion games and DEEP DIVER. Overrule: add F-deep-4 in T2.
- **D7w has an added last column, "What the player fights", and D7e an added "How many".** Alternative: the
  contract's columns only. Evidence: the fighting-through section and the findings need a count over the rows.
  Overrule: drop the columns.
- **21 of the 169 apps the store searches found were read in full, picked by title and short description.**
  Alternative: read all 169. Evidence: the searches' totals and the picks are recorded (deep.md section 6, R94, R95).
  Overrule: read the rest in a later round.
- **MBARI is read through its scientists' 2017 paper in Scientific Reports, not its own pages.** Alternative: MBARI's
  site. Evidence: the paper reports MBARI's own dive data and gives the population a figure needs. Overrule: add
  MBARI's site in a later round.

## Done

- Read the worker rules, the brief, the architect's contract (unit 7 and shapes A, B, D7, E, F, G, I), and the late
  notes. The notes held LN2001 to LN2035 and were unchanged at each read; the last read had 287 lines. Read the
  reads-first files: leads-and-narrative.md, WORDS.md, last-train's underworld.md, and delve's research.md and story.
  Also read the research tools' docstrings and owned's report.
- Read 93 sources: WHOI; NOAA's National Ocean Service and Ocean Exploration (through its search API); Scientific
  Reports; English Wikipedia (about 140 articles, API); the Subnautica, DREDGE and Sunless Sea wikis (API); Project
  Gutenberg's catalogue; and the Steam store (appdetails, searches, user tags). No picture was fetched, and nothing of
  Magic was read. No subagent was used.
- Wrote deep.md and belongs/deep.json. The tags check and the belongs lint and check pass. Proofread deep.md against
  the fetched pages and cut or narrowed every claim that went past its source.

## Open

- The fights of four deep games (Subnautica: Below Zero, Subnautica 2, Under The Waves, Narcosis) are not read, so
  section 5's count has 4 "not read".
- If `owned` later adds Magic's keyword "dredge" as a match string, belongs lint will refuse two owners for it. deep-10
  keeps the string, and its `common` leaves Magic's uses to owned.
- The Smithsonian's ocean portal and NOAA's JetStream page are unread (403).
- Sphere's fight and tone are not read.
