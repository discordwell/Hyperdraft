# T1 r1 p0, unit-8-look: the deep's measured references, the yard's looks beside them, five look directions

Unit `look` of the architect's plan, stage T1 (research) of `pelagic`, round 1. Written in the words lane at
`afd7a92af`. Files:

- `docs/yard/pelagic/research/look.md`: the reader (shape A). It holds the findings, the method, the measures table
  (`refs.py table`, 58 rows), the references looked at family by family, table Y (the yard's looks), the deep
  without the yard's blue (with `refs.py hues`), the deep without orange on black (`refs.py pictures` and
  `table --orange`), five look directions A to E with distances, 7 copy checks, what this means for T6, 7 questions,
  Not reached, and 61 references (R1 to R61) with every Commons file and its licence.
- `docs/yard/pelagic/research/references/sources.json`: 58 references in the seven families (glow 7, midnight 6,
  floor 8, vessel 7, plates 7, deep games 13, table 10), 276 pictures (139 Commons files, 137 store screenshots),
  directions "ABCDE", the contract's hue groups with blue counted.
- `docs/yard/pelagic/research/references/references.json`: written by `refs.py measure`, not by hand. 58 measured,
  0 failed, method `2bc4891dcaca`.
- `docs/yard/pelagic/research/belongs/look.json`: 23 rows (look-1 to look-23), one a game measured (the 13 deep games
  and the 10 table games), kind `look` or `interface`, `match` [], owners as shape B gives them.

## Checks run

- `refs.py measure --dir docs/yard/pelagic/research --cache <scratch>/refs -j 2`: "58 references, 276 pictures
  measured; 0 failed; method reads:2bc4891dcaca". `refs.py verify`: exit 0.
- `tags.py --dir docs/yard/pelagic/research docs/yard/pelagic/research/look.md`: exit 0, nothing listed, after the
  last edit.
- `belongs.py lint`: look.json alone with shape H's `own.txt` in a scratch folder, exit 0; the real folder, "9 files,
  296 rows read", exit 0.
- No address, host or home path in look.md, sources.json, references.json or look.json (readers.py's address search
  per line, and a search for home and scratch paths: 0).
- The gate, `pnpm yard check --stage T1 --game pelagic`: fails only with "docs/yard/pelagic/research holds no
  research.md", which is the join's.

## Hand-off to the join

### Findings
- The deep's water and glow are the yard's blue: 28 of 58 references lead cyan, azure or blue (9 of 13 deep games, 5
  of 7 glow sets). Subnautica sits 0.20 from beast's look, nearer than delve's voxel look sits to beast's (0.29), the
  look the owner called too like the others [read: look.md sections 1 and 6] [counted: refs.py counts; the distance
  over table Y].
- The barred look, in the deep, is a black ground: Iron Lung's screenshots are 52% to 100% near-black at 0% to 2% red
  plus orange; the deep games average 56% near-black; the deep's red animals filmed at depth are red on black, 68% to
  93% near-black [read: look.md section 7] [counted: refs.py pictures and counts].
- A lead of its own comes from the floor, the craft and the print, not the water: the whale fall leads lime, the
  bathysphere and FNRS-3 yellow, Verne's engravings yellow, the oreo emerald, Panceri's plate green; Trieste and SILT
  are grey [read: look.md section 6] [counted: refs.py table].
- Five directions sit 0.50 to 0.68 from the nearest yard look: A lime mat 0.67, B sulphur yellow 0.59, C cyan smoke
  0.51, D emerald brine 0.50, E an engraved deep with one lime glow 0.68. B carries the most orange (15% of its
  saturated pixels). None is led by orange or near-black [read: look.md section 8] [counted: the distance and
  refs.py counts].
- The references set T6's lines: red plus orange averages 5.5% (the `art.hue-spread` line); chroma's p10 to p90 is
  4.8 to 25.8 (`art.vibrancy`); NOAA's blue-light corals run at 73.4 [read: look.md section 10] [counted:
  references.json summary].
- The plates and the floor are busy (28.3% and 22.8% edges in the figure band); the midnight, the glow and the deep
  games are quiet (7.0% to 7.9%) [read: look.md section 3] [counted: references.json by family].
- The yard's five composed looks average under 0.3% near-black and lead azure, violet or blue; Her Mark keeps only
  act backgrounds; Mothlight has no art run [read: look.md section 5] [counted: table Y].
- Code can make the deep's light (glow, fog, marine snow, light falling with depth, lamp cones); the midnight's
  animals read by silhouette and need forms [read: look.md section 10] [inferred: from look.md section 4].

### Copy checks
- Subnautica (look-1): the real deep's animals, vents and craft; no alien flora, diver's hands or modular base.
- Barotrauma (look-6): no cutaway of a crewed hull's rooms; no green round sonar as the main screen.
- Iron Lung (look-5): the deep is shown, not withheld; no rust red on black, the owner's barred look.
- In Other Waters (look-8): the animals are seen and fought, never read off a display.
- Diluvion: Resubmerged (look-13): no brass storybook submarine under ice, no crew portrait panels.
- DREDGE (look-4): no hold as a grid, no fishing boat at dusk.
- Slay the Spire (look-14): the shell's own plates and hand; Pelagic's own figures, set in the deep.

### Frames
- none

### Questions
- Q-look-1 (LN2025, LN2034; T6): which direction each seat takes, and whether its composed screens stay as far from
  the yard's looks as its references do.
- Q-look-2 (LN2018, L58; T6): how the midnight stays dark without being led by near-black.
- Q-look-3 (L57; T6): whether a treatment as vivid as the owner asked fits the chroma band or the glow runs above it.
- Q-look-4 (LN2033, LN2035; T6, A3): which animals code builds from primitives and light, and which need a form.
- Q-look-5 (L57; T6): how the floor stays calm in the figure band.
- Q-look-6 (LN2002; T2, T6): whether the light changes as the run goes down.
- Q-look-7 (LN2003; T6): how the fight screen reads as the deep and as a table a Magic player knows.

### Kept words
- none

### Saved lists
- none

### For later stages
- T6: the five directions (look.md section 8) and Q-look-1 to 5 and 7. Its lines: red plus orange at or under 5.5%,
  chroma inside 4.8 to 25.8, near-black never the ground. C is the nearest to the yard (0.51 from beast); B the
  nearest to orange. Each built treatment is measured on its composed screens against table Y before it is taken
  (LN2034).
- T2: Q-look-6, the light by depth.
- A3: the seven copy checks and Q-look-4.

### Not reached
- Mothlight's look: no art run at `afd7a92af`.
- Her Mark's play look: no composed screen kept; its three act backgrounds stand in.
- A sealed record of the yard's looks: `refs.py` takes store and Commons pictures only (ask `T1-yard-looks`); the
  numbers are in look.md.
- Two of Panceri's plates of 1872 (Beroe albens, Beroe rufescens): Commons' API gave their addresses; the image host
  refused the originals four times each over about half an hour (HTTP 429); a thumbnail is not the picture refs.py
  measures; the browser was not needed.
- Firefly squid glowing: English Wikipedia's article images are mostly food and diagrams; its two photographs of the
  animal were not fetched or looked at.

### Asks filed
- T1-refs-originals

## Decisions

- **Directions come from the floor, the craft and the print, and none from the glow itself.** Alternative: a
  direction led by the glow's azure. Evidence: the glow sets lead azure, cyan or blue, the yard's bands, and the
  nearest references sit 0.20 to 0.32 from beast's or delve's look (look.md section 6). Overrule: add a glow-led
  direction and measure its distance.
- **B (sulphur yellow) is kept with a watch line.** Alternative: four directions. Evidence: yellow is the craft's and
  the vents' own lead, 0.59 from Only Skating; its orange (15% of the saturated pixels) is said under Watch. Overrule:
  drop B.
- **E shares A's lime and differs in light and line.** Alternative: a rose or other accent on grey. Evidence: no deep
  reference carries rose (magenta plus rose reaches 5% only in Cobalt Core), and the deep's reds measure red on black
  (look.md sections 6 and 7). Overrule: T6 picks another accent and measures it.
- **Distance is half the summed difference of saturated band shares, and a grey reference counts for light only.**
  Alternative: a mean-colour distance, or near-black as a band. Evidence: `art.hue-spread` works on band shares; the
  yard's own looks sit 0.18 to 0.82 apart on it, and delve's voxel 0.29 from beast's. Overrule: the harness's measure
  once `T1-yard-looks` is answered.
- **The specimens are one reference (R10), apart from the living animals.** Alternative: mix them into R8 to R13.
  Evidence: under museum light they are orange-led (95% of the saturated pixels, 12 of 14 points of orange are tan),
  which would move the midnight's measure to the jar. Overrule: merge R10.
- **A wide file was taken over a narrower one of the same subject.** Alternative: the narrower original. Evidence:
  the image host refuses runs of originals with HTTP 429 while 1920 px thumbnails of wider files come back. Overrule:
  swap back once `T1-refs-originals` is answered.
- **The cache was filled with `refs.py`'s own fetcher, paced, from a scratch script; `refs.py measure` ran unchanged.**
  Alternative: `refs.py measure` alone, or thumbnails in the originals' place. Evidence: refs.py's fetcher met HTTP
  429 on originals in every unpaced run (the scratch fetch logs); a thumbnail is not the picture refs.py measures. Overrule: re-measure from an empty cache after the ask.
- **Two Panceri files were dropped and R34 kept with one plate.** Alternative: wait longer, or drop R34 (renumbering
  R35 to R61 and the belongs cites). Evidence: four refusals each over about half an hour; the plates family keeps
  seven references. Overrule: add the two files back and re-measure.
- **Her Mark's act backgrounds stand in for its look, marked as backgrounds.** Alternative: leave Her Mark under Not
  reached. Evidence: `art-runs/yard-noir/final/B/` keeps no composed screen; its manifest names that run and style.
  Overrule: drop the row.
- **Seven copy checks of the 23 belongs rows.** Alternative: one a row. Evidence: shape G asks one row a nearest work;
  the seven are the deep games nearest Pelagic's craft, instruments and fight screen, and the kind's fight screen.
  Overrule: add rows from look.json.

## Done

- Read the worker rules, the brief, the architect's contract (unit 8 and shapes A, B, C, C2, E, G, I), the late notes
  (LN2001 to LN2035, unchanged at every read, the last before this report), the reads-first files (last-train's and
  only-skating's look.md, T6.draft.md, T6.judge.md, art-lessons-local.md, the yard games' T6 and G1 verdicts), and
  refs.py, screen.py, belongs.py and tags.py.
- Found the Commons files through English Wikipedia's article images (71 articles) and Commons' file search; took the
  store screenshots through `appdetails`. Looked at every family on contact sheets and dropped what showed no deep.
  No picture of Magic, Arena, Magic Online or Wizards of the Coast, no real person's face and nothing of the 2023 loss
  was fetched. Pictures stay in the scratch cache.
- Measured the yard's 31 kept screens and Her Mark's three backgrounds with `screen.py` in scratch; measured the 58
  references with `refs.py`; scored the directions with a scratch script.
- Wrote look.md, sources.json and look.json; references.json is refs.py's. The tags check, the belongs lint and
  `refs.py verify` pass. No subagent was used. The background fetch was stopped; no browser or server was started.

## Open

- Ask `T1-refs-originals` (harness): a fresh `refs.py measure` from an empty cache will meet HTTP 429 on originals
  and record failed pictures until refs.py fetches standard thumbnail sizes or paces originals.
- Ask `T1-yard-looks` (the architect's): the yard's looks are numbers in look.md, not a sealed record T6 can compare
  against.
- Two Panceri plates are not measured; the midnight family is the thinnest (R8 holds two frames of one animal).
- The gate passes only once the join writes research.md.
