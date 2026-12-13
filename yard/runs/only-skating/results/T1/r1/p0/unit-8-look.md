# T1 r1 p0, unit-8-look: the measured references and the look directions

Stage T1 (research) of `only-skating`, round 1, unit `look` of the architect's plan. Lane: words. Every path is from
the lane's root. Written 2026-12-13.

## What I wrote

- `docs/yard/only-skating/research/look.md`: method, the measures table as `table` prints it, the hue groups, the
  orange split, the references looked at (six family tables), grim without orange on black (per picture), the two
  candidates measured, five look directions A to E, copy checks, what this means for T6, questions, Not reached,
  References (R1 to R65) and the pictures by file name with their licences.
- `docs/yard/only-skating/research/references/sources.json`: 52 references in the six families of shape C (the finish
  8, the eighties 9, the cathedral 8, the bowl 10, the skate game 9, the table 8), 282 pictures: 28 games from 166
  store screenshots and 24 Commons sets from 116 files.
- `docs/yard/only-skating/research/references/references.json`: written by `measure_refs.py measure` from the list
  alone; 52 references and 282 pictures measured, 0 failed, method `6fb7d8d6992a`, sealed.
- `docs/yard/only-skating/research/references/measure_refs.py` and `test_measure_refs.py`: copied from last-train's
  and changed only where shape C says (the game, the six families, the user agent, `$ONLY_SKATING_REF_CACHE`); the
  test keeps last-train's checks, with "a family outside the six" in place of the seven.
- `docs/yard/only-skating/research/belongs/look.json`: 30 rows. Look, interface and character rows for the games'
  looks; name rows only for the games no other unit holds (The Callisto Protocol, Return of the Obra Dinn, SLUDGE
  LIFE, Lorelei and the Laser Eyes, APE OUT).

The picture cache is in my scratch folder (`scratch/T1/r1/p0/unit-8-look/cache`), outside every checkout.

## Checks run

| Check | Result |
|---|---|
| `python3 -B yard/tools/research/tags.py --dir docs/yard/only-skating/research docs/yard/only-skating/research/look.md` | exit 0: 302 blocks, 301 citations, nothing listed; a planted untagged paragraph in a copy is listed (exit 1) |
| `belongs.py lint` on my file alone with shape H's own.txt, in scratch | exit 0, 30 rows |
| `belongs.py lint --dir docs/yard/only-skating/research` | exit 0, 9 files, 540 rows |
| `python3 -B -m unittest discover -s . -p test_measure_refs.py` in `references/`, with `$ONLY_SKATING_REF_CACHE` set | 39 tests, OK: the method hash against `pixels.ts`, the recorded method, spread and dominant against `rules.ts`, the seal, look.md's table equal to `table`'s output, no address in the JSON files, and one reference a family measured again from the cache equal to the record |
| `measure_refs.py measure references/sources.json --out references/references.json` | 52 references, 282 pictures, 0 failed |
| `pnpm yard check --stage T1 --game only-skating` | fail, examined 0: no research.md yet; that file is the join's |

## Hand-off to the join

### Findings

- **The finish, as games sell it, is the barred look**: four of its five games are orange-led at 55% near-black and
  L* 24 (look.md section 1, finding 1; section 6) [counted].
- **Cold light keeps the grit and drops the orange**: HELLDIVERS 2's blue and azure nights are 23% and 28%
  near-black, Dead Space's teal corridor cyan-led at 34%, while warm-lit pictures of the same games reach 47% to 59%
  red plus orange (section 5) [counted].
- **The bowl is the lightest, coolest and least vivid family**: azure-led, 15% near-black, red plus orange 3%,
  chroma 10.4 (finding 4) [counted].
- **The two candidates measure apart**: the finish 48% near-black, L* 29, 12.7% figure-band edges; the eighties 30%,
  L* 44, 24.2%; both above the references' red-plus-orange mean of 9.8% as found (section 6) [counted].
- **The vibrancy band is 6.6 to 22.9**, and six references, the most vivid card and skate games among them, run over
  it (finding 8, Q-look-5) [counted].
- **Graffiti, tracery and hatching are the busiest grounds**: up to 56.3% edges in the figure band (finding 9) [counted].
- **Five directions**: A cold blue haze (the finish), B paper and one hot rose (the eighties), C a violet nave, D azure
  noon in the bowl, E acid lime on grey concrete (section 7) [judged].

### Copy checks

- Skate Story (look-17): a glass skater in an underworld.
- Rollerdrome (look-21): an inked skater who shoots in arenas.
- Bomb Rush Cyberfunk (look-22): cel-shaded crews against police, a combo count.
- Jet Set Radio (look-19): cel-shaded graffiti skaters chased by police.
- MÖRK BORG Heresy Supreme (look-12): grim pages in black and acid yellow.
- HELLDIVERS 2 (look-4): caped, visored troopers in a far-future war.
- Dead Space (look-1): segmented armour with a spine of lights for health.
- Lorelei and the Laser Eyes (look-14): one hot magenta on a monochrome picture.
- Slay the Spire (look-23): the kind's fight screen.

### Frames

None (`look` gives no frames).

### Questions

- Q-look-1 (LN267; T6): a cold haze lit from behind as the finish without orange on black.
- Q-look-2 (LN271, LN272; T6): the eighties' black as line on paper or as a ground.
- Q-look-3 (LN258; T6, T2): where the skater rides: the cathedral's places, the bowl's, or both met.
- Q-look-4 (LN269, LN273; T6, A3): how each party is told apart at a glance on one direction's ground.
- Q-look-5 (L57; T6): a treatment as vivid as asked against the chroma band of 6.6 to 22.9.
- Q-look-6 (L57; T6): keeping graffiti, tracery and hatching out of the figure band.
- Q-look-7 (B5.25-kind; T6): a fight screen that reads as skating and as a deckbuilder.

### Kept words

None. Every match string has two words or more.

### Saved lists

None.

### For later stages

- T2: the skater's ground is a fork between the cathedral's places and the bowl's (Q-look-3); a daylit far future
  (direction D) asks the story to carry the grim.
- T3: none.
- T4: none.
- T6: seat the finish on A and the eighties on B; the art check's lines from these references are red plus orange
  9.8%, chroma 6.6 to 22.9 and figure-band edges 7.8% to 42.0% (p10 to p90); four of the finish's five games and
  three of the eighties' six sit at 45% near-black or more, which T6 refuses, so the light and the ground must change,
  not only the hue.
- A3: the brutes' green trope sits against direction E's lime; a party's colour must stay off its ground (Q-look-4).

### Not reached

- 1980s British punk, science-fiction comic and skate-zine pages under a free licence: tried Commons' file search and
  category listings through its API (punk flyers, gig posters, fanzine covers, photocopy collage, 1980s skateboarding):
  it gave American flyers of 1982 to 1991, recent British stencils and riso prints, measured instead. The page route
  and the browser were not tried, since Commons' API answered and the missing pages are not on Commons under a free
  licence.

### Asks filed

None.

## Done and open

**Done:** the six families measured, 52 references with none failed; the five directions; 30 belongs rows; the
script and its test adapted and passing; look.md tagged and checked.

**Open:**

- The gate stays red until the join writes research.md and its reader table names `look.md` and `references/`.
- The eighties family measures American flyers and recent British stencils, not the British 1980s pages LN271 names;
  those are read in words by `style`.

## Decisions

- **Pictures of a real person's likeness were passed over, in games too.** The Callisto Protocol's close-up of its
  lead's face, and every screenshot of Tony Hawk's Pro Skater 3 + 4 and Skater XL (professional skaters front and
  centre), were left out; Jet Set Radio and SkateBIRD took their places. Alternative: measure them, since a store
  screenshot is the game's own picture. Evidence: the architect's rule 8 bars a picture of a real person as its
  subject. Overrule: add those screenshots to `sources.json` and measure again.
- **No file whose title holds a web address.** Many British skatepark and power-station photographs on Commons carry
  a photo site's address in their titles; listing them would put an address in `sources.json` and look.md, which
  tags.py and the folder's test refuse. Alternative: take them and rename nothing (impossible: the title is the
  source's name). Overrule: answer `T1-sources-address` with a rule that a file title is not an address.
- **Directions by hue and light, with E's lime the game's own.** A blue and D azure are neighbouring bands, set apart
  by light (a dark haze against high noon). Alternative: four directions only. Evidence: the brief asks for four or
  five; the owner asked for designs bolder by one step. Overrule: drop E, or move A to cyan.
- **Family means computed from `references.json` outside the script.** Section 6's table reads the `mean` fields; no
  command was added to `measure_refs.py`, which shape C keeps unchanged but for the listed items. Alternative: a new
  `families` command. Overrule: answer `T1-refs-tool` with one shared script that prints it.
