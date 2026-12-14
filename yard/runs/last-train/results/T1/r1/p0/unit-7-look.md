# T1 r1 p0, unit-7-look: the look

Stage T1 (research) of `last-train`, round 1, unit `look`. Lane: words, at `97191afda`. All paths below are from the
lane's root.

## What was done

- **`docs/yard/last-train/research/references/sources.json`**: 49 references in the seven families, 6 to 8 a family
  (engine 6, furnace 8, pit 7, range 7, weird west 7, line 7, table 7). 21 games, the store's first six screenshots as
  listed on 2026-12-13 (126 pictures); 28 Commons sets of paintings, prints, engravings and photographs (90 files).
  Every reference carries its family, directions, References id, population, medium and pictures.
- **`references/references.json`**: written by `measure_refs.py measure` from the list alone, method `6fb7d8d6992a`
  (equal to `pixels.ts`): 49 references, 216 pictures, 0 failed. The limit `research.references` is met. The art
  check's `asReferences` reads the file as 49 references and 216 sources.
- **`references/measure_refs.py` and `test_measure_refs.py`**: beast's copy, changed for shape C (the game, the seven
  families, `paintings` as a medium, the user agent, a cache that must be named: `--cache` or `$LAST_TRAIN_REF_CACHE`,
  refused with neither; the job file goes in the cache, not a temp folder). Three more changes, each with a test:
  Commons is asked 50 titles a request (per-file requests met HTTP 429 with 45 to 600 s waits); a reference with under
  1% saturated pixels prints as `grey` (A. J. Russell's prints read red by `rules.ts`'s tie rule); a `pictures`
  printer for one row a picture. Beast's checks are kept; the two new ones the contract names are in (a family outside
  the seven is refused; fetch and measure refuse with no cache). `python3 -B -m unittest discover -s references -p
  test_measure_refs.py`: 35 tests, OK.
- **`look.md`**: findings, method, the measures table exactly as `table` prints it, the hue groups, where the orange
  comes from, the references looked at (seven tables), fire without orange on black (per picture), five directions,
  the drawn train (D7 and carriage sizes), the "fully rendered" fork, copy checks (shape G), what this means for T6,
  eight questions, Not reached, References (66 rows) and the pictures by file name with licences.
  `tags.py --dir docs/yard/last-train/research docs/yard/last-train/research/look.md`: exit 0, nothing listed.
- **`belongs/look.json`**: 26 rows. One name row (Darkest Dungeon, which this unit holds); look, interface and creature
  rows for every other game read, with no match strings, so no row clashes with another unit's. `belongs.py lint`:
  exit 0 on my file alone (with `own.txt`) and on the whole folder (8 files, 343 rows).
- **The gate.** `pnpm yard check --stage T1 --game last-train` in the lane: fail, "holds no research.md" (the join's
  file). The references it counts are in place.

## Findings (the strongest)

- The kind the theme names is the barred look: the seven supernatural-Western and Gothic games average 71% near-black,
  six led by orange; 38 of all 49 references are led by red or orange.
- The sky decides, not the flame: fire under a lit or coloured sky reads 0% to 3% red plus orange and 19% to 32%
  near-black; a flame of any colour on a black sky is 80% to 88% near-black.
- Doré's Inferno has no saturated pixel; Remington's moonlit nights are lime-led with 0% red plus orange.
- These references set the vibrancy band at chroma 6.0 to 19.1 (beast's 8.7 to 26.5): a treatment as vivid as Cobalt
  Core or Wildfrost would fail the art check's vibrancy reading while doing what the owner asked (Q-look-4).
- Five directions, none led by orange or near-black: A sodium violet, B moonlit lime, C steam yellow, D blue-fire
  azure, E an engraved grey underworld with one hand-laid rose.

## Decisions

- **49 references, seven a family, with the furnace at eight.** Alternative: beast's six-file sets everywhere.
  Evidence: Commons' 429 waits; sets were cut to 1 to 6 files after looking, so four references are one painting each
  (Turner, Menzel, Loutherbourg, Bell Scott). Overrule: name sets to widen; `measure` regenerates from the list.
- **FTL and Spiritfarer looked at for D7, not measured.** They fit none of the seven families. Alternative: add them to
  "the line". Overrule: add them to `sources.json` and measure again.
- **The script changed beyond shape C's list** (batching, `grey`, `pictures`, the hue groups of the directions, a
  counts line for references neither warm-led nor dark). Alternative: keep beast's lines and fetch one file a request.
  Evidence: the per-file fetch stalled at about 2 files a minute under 429s; the tie rule printed monochrome sets as
  red-led. Overrule: revert those lines; the record shape (`references.json`) is unchanged. Filed
  `T1-refs-batch` so the harness's one copy takes them.
- **A picture swapped for its title.** "Redcar blast furnace at night - geograph.org.uk ..." holds a domain, which
  `tags.py` lists as an address; replaced by a Leoben-Donawitz night photograph. Overrule: none needed.
- **Directions.** Five hues 60 to 330 degrees, none orange; E is the step further. Alternative: a red-led direction
  (red is not barred by the rule). Evidence: the red-plus-orange line is 12.8%. Overrule: T6 takes its seats.

## Done and open

Done: the list, the measures, the script and its tests, look.md, belongs/look.json, the ask `T1-refs-batch`.
Open: research.md and the gate are the join's; the integrator's empty-cache re-measure; no reference set for driving
wheels and connecting rods.

## Hand-off to the join

### Findings
- The barred look is the genre's own: weird west 71% near-black, 6 of 7 orange-led; 38 of 49 references red- or
  orange-led (look.md section 1, items 1 and 2) [counted].
- The sky decides: lit or coloured night skies hold fire as an accent; black skies make any flame near-black-led
  (look.md section 5) [counted].
- Vibrancy band 6.0 to 19.1 chroma, red-plus-orange line 12.8%, near-black 34%, figure-band edges 7.5% to 33.6%
  (look.md section 10) [counted].
- The drawn train: nine across the narrowest box is about 114 by 38 px a carriage, readable by outline and one colour
  (look.md section 7) [inferred].
- "Fully rendered" forks into painted and rendered; T6's built route takes only models of cubes (look.md section 8)
  [inferred].
### Copy checks
- Monster Train: the train side-on from outside, no stacked floors, no heart to defend (look-4).
- Darkest Dungeon: one cow and her train, not a party in a line (look-2).
- The Final Station: its finish, scale and skies are its own (look-20).
- Hard West 2: riders beside a train by moonlight; the Devil beside the train is the owner's boss (look-11).
- Sunless Skies: on rails, side-on, large on screen (look-22).
- Choo-Choo Charles: no train with a face and legs (look-19).
- Spiritfarer: carriages along a line, not buildings on a deck (look-26).
### Frames
- none
### Questions
- Q-look-1 (LN221, LN209; T6): painted or rendered train, and the grounds' finish.
- Q-look-2 (LN222; T6): how an installed card changes a carriage at about 114 by 38 px.
- Q-look-3 (LN221, L58; T6): which ground keeps fire under the 12.8% line.
- Q-look-4 (LN221; T6): vibrancy against the references' chroma band of 6.0 to 19.1.
- Q-look-5 (LN219, LN220; T6, T3): where foes stand beside a side-on train.
- Q-look-6 (LN210; T6): the cow as hero, not cattle.
- Q-look-7 (B5.25-kind; T6): the deckbuilder's fight screen with the train in the figure band.
- Q-look-8 (LN221; T6): a Doré-like underworld without busy screens.
### Owner's names
- none
### For later stages
- T6: take one direction a seat (look.md section 6); the vibrancy band and red-plus-orange line are in section 10;
  the drawn-train sizes in section 7; Q-look-4 before painting.
- T3: Q-look-5 (where foes stand) bears on how foes act on carriages.
### Not reached
- Driving wheels and connecting rods as a set: tried two Commons file searches (API), which gave diesel locomotives
  and diagrams; the browser was not needed and not used.
- Builder's own photograph archives of 4-4-0s: tried Commons' file search (API); the category was not browsed.
### Asks filed
- T1-refs-batch
