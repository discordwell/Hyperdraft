# T1 r1 p0, unit-2-look: the look

Unit `look` of the architect's contract. Lane: words. Every path below is in the research folder,
`docs/yard/beast/research/`, at the lane's root. Nothing is committed (the stage's end does that).

## What was made

| Path | What it holds |
|---|---|
| `references/sources.json` | The list, by hand: 41 references in five families (the facility 8, the set 9, the mascot 8, the cage 8, the table 8), 243 pictures: 184 store screenshots pinned by file name, 59 Commons files. Each reference names its population, its References id and the directions that cite it. |
| `references/measure_refs.py` | delve's script cut to shape A: `steam` and `commons` sources only (any other kind refuses the whole list, exit 2), five families, `$BEAST_REF_CACHE` or `<tempdir>/yard-beast-refs`, `measure.py` run unchanged as a subprocess, `-j` at most 2. Commands `fetch`, `measure`, `table`, `table --orange`, `counts`, and `hues` (added: the hue groups the directions lead with). Round zero, thumbnails, `compare`, the `page` kind and the first game's table row are dropped. |
| `references/references.json` | Written by `measure`: method `6fb7d8d6992a`, 41 references, 243 pictures, `failed` empty. |
| `references/test_measure_refs.py` | 28 tests (below). |
| `look.md` | Findings, Method, the measures table (printed by `table`), the hue-group table (printed by `hues`), the orange split, the references looked at (five tables), the clash in pictures, five directions A to E, what this means for T6, Not reached, References (R1 to R52), the photographs by file name with licences. |
| `belongs/look.json` | 28 rows: looks, interfaces and names the references own (the bean contestants, the sepia ink studio, the night clock, the cabin table, the grabber hands, the room counter, Balatro's table, a circus brand, and others), each with its `instead`. |

## The gate, part by part

The gate's words in `yard/harness/graph.ts` for T1: every claim tagged read, counted, inferred or judged; 40 references
with no stops.

- **Every claim tagged.** `python3 tools/tags.py look.md` lists nothing (exit 0). Every `why` in `belongs/look.json` is
  tagged (`tools/belongs.py lint` exit 0 over all seven belongs files).
- **40 references.** 41 references, 243 pictures, none failed, five families of at least 8 each (`measure_refs.py counts`).
  Hue (twelve bands, dominant, spread), chroma, near-black and edges (picture, plate, figure band) for each, by the art
  check's own `measure.py`, unchanged. The measures regenerate from the list: three references (Balatro, the jail cells,
  the live traps) measured again from an empty cache came out identical.
- **Recorded by the harness.** Ask `T1-refs` filed to `harness` in `run/asks.jsonl`: record `references.json` in
  `yard/tools/art/check/references/beast.json` with `record.ts` before T6's gate. I did not write
  `yard/tools/art/check/references/`.

## Tests

`python3 references/test_measure_refs.py`: 28 pass.

- The method hash equals `pixels.ts` `method()`; the recorded `references.json` was measured by today's `measure.py`; a
  changed `measure.py` changes the method.
- `spread` and `dominant` equal `rules.ts` on fixtures.
- The summary weighs references alike (one red reference against three blue ones).
- Known values, pinned apart from `measure.py`: a 300 x 200 picture of red, orange and near-black stripes gives chroma
  and L* from the published CIELAB formulas, a third near-black, two thirds red plus orange, picture edges 4/300; a
  1920 x 1080 picture of two steps gives plate edges 4/1080 and figure-band edges 3/450. A two-picture reference is the
  mean of its pictures; every summary field is the spread of three different reference values.
- A screenshot no longer listed, a Commons file that does not exist and a 404 picture each land in `failed`; so do a
  file that is not a picture and a cached file `measure.py` cannot read.
- A `page` source is refused, the whole list with it, nothing is fetched and the command exits 2; a malformed list is
  refused with every fault named.
- A second run fetches nothing the cache holds; a screenshot is found by its pinned file, not its position; Commons
  comes 1920 wide or whole; the upscale mark; the orange split's cuts.
- The printers: `table`, `counts` (per family, dark and bright pictures, the swing list, directions) and `hues`.
- The record agrees with itself: `sources.json` passes its own check; every listed picture is measured or failed;
  `look.md` holds `table`'s output whole.

Mutations tried on `measure_refs.py`, each turning the tests red: chroma read from L*; the summary's chroma from
saturation; red plus orange as red alone; band edges read from the plate; picture edges from the plate; near-black from
saturation; the summary over pictures; the `page` kind allowed; `failed` dropped.

## Hand-off to the join

### Findings

- The horror half is dark and grey, the show half bright and cool: the facility games average 66% near-black, 10%
  saturated, chroma 9.8; the set averages 20%, 52%, 25.2, and five of its nine references are azure-led [counted:
  look.md, The clash in pictures] [read: look R1 to R17].
- Comedy-horror games resolve the clash with warm light in black: six of the eight mascot games are orange-led at 61%
  near-black [counted: look.md], the habit the owner named [read: look R46].
- The clash also runs across screens: 12 references swing between dark and bright pictures; Content Warning shows the
  same figures in a bright field and a black underground [counted: look.md] [read: look R11].
- Cages photograph as grey metal with brass, gilt and rust accents, and they are busy: 40% neutral pixels, 12.5% to
  61.3% edges where figures stand [counted: look.md] [read: look R26 to R33].
- Show and horror games both put a counter on screen: a countdown, a night's hour, a room, a day, rent, a score [read:
  look R10, R23, R25, R5, R41, R35].
- The camera as a lens is a known device: a viewfinder, camera feeds, a monitor wall, a night-vision scope [read: look
  R11, R23, R3, R2].
- Red plus orange is 13% of the references' pixels, under delve's 16% and the first game's 34%; near-black is 40%
  [counted: look.md] [read: look R49, R50].
- Five directions, none led by orange or near-black: A studio cyan, B institutional green, C prize yellow, D show rose,
  E the step further, the Beast's own camera in lime [judged: look.md, Five look directions].

### Frames

none

### For later stages

- T2: the clash can be bright and dark screens in turn (Content Warning) [read: look R11]; the hundred days can be a
  counter set into the scene, as Crab Game's countdown panels are [read: look R10] [judged]; a camera frame over play
  has precedent [read: look R11, R23].
- T6: take seats from directions A to E [judged]; red plus orange is 13% over the references, so the hue ceiling is
  lower than in either earlier game [counted: look.md] [read: look R47]; the references are 40% near-black, so T6's
  own rule, not the references, refuses a dark style [read: look R51]; draw cages as frames and a few thick bars, with
  mesh out of the figure band [inferred: look.md, What this means for T6]; B and E are furthest from both earlier
  games' hues [inferred: look.md].
- T3, T4, W1: none.

### Forks

- The clash within a screen or across screens: the show's cool colour laid on the facility's grey in every screen, or
  one ground a screen with bright and dark places in turn; settled by T6's composed screens and the owner at the
  theme stop.
- Direction E's lens: the whole run seen through the Beast's camera, or only some screens (a fight, a breach);
  settled by T2's screen list, then T6.
- Directions B, D and E take hues the references hold only as accents (no reference is led by green, one each by rose
  and lime): T6 may want more references for whichever it keeps; settled by T6's seats.

### Disagreements

none

### Not reached

- Game-show sets as photographs: tried Commons' category search API; it returned named shows' sets only (brands, with
  hosts and players); generic television studios stand in. The browser was not needed.
- Stage-lighting photographs: the Commons category's files show performers as their subjects; not used.
- Novelty prizes: not searched, since such photographs are mostly of people holding them.
- Fine detail: the pictures were looked at as 240 px contact sheets; small text was not read.

### Asks filed

- T1-refs

## Late notes

Read at the start, at each notes append and before finishing; the file held LN6 to LN12 throughout.

- LN6 taken: the cage family (eight photograph sets of cages, vaults, cells, jars and traps) and the directions put
  the caged things at the centre of every screen; no likeness of the real man in any reference.
- LN7 taken: the on-screen counter precedents (look.md finding 5 and "The counter") give the hundred days a place on
  screen; the number itself is the later stage's, as given.
- LN8 taken: "the cage between" and every direction's ground is the facility with its things locked in, the
  Beast's colour laid on it.
- LN9 taken: the five families are the facility (SCP), the set (the challenge show), the mascot (comedy against
  horror), the cage, and the table (roguelike deckbuilders).
- LN10 not mine: the Beast's abilities are `format`'s and T3's; the look proposes none.
- LN11 taken: the clash is measured (The clash in pictures), and each direction names its horror and its comedy.
- LN12 taken: no picture of the real man, his products, channels or thumbnails, and no SCP Wiki picture, was fetched;
  Commons sets were picked with no identifiable person as subject, no human specimen and no memorial of a real
  atrocity; `belongs/look.json` lists what the references own.

## Decisions

- **The SCP store games are colour references.** Their screenshots may show an SCP entry's figure. Alternative: leave
  out any whose screenshots show an entry that `licence.md` finds not usable. Evidence: the architect named them; only
  colour and edges are kept, no picture. Overrule: remove the reference from `sources.json` and run `measure` again.
- **Photographs vetted on contact sheets.** Left out: identifiable people as subjects, human and fetal specimens, and
  prisons kept as memorials of real atrocities (LN12 (4)). Alternative: a category's first files. Overrule: edit
  `sources.json`.
- **The first game's row is out of the measures table.** It tied `look.md`'s table test to another game's file.
  Alternative: keep delve's `four_dollars_row`. Overrule: add it back.
- **The clash cuts are mine:** lit and dark at once when near-black and saturated are each 25% or more; dark under mean
  L* 25, bright over 45. Alternative: other cuts. Overrule: change `CLASH`, `DIM` and `BRIGHT` and run `counts`.
- **A `hues` command was added** beyond the architect's interface, so each direction's figures regenerate from
  `references.json`. Alternative: prose figures computed by hand. Overrule: delete the command and its test.
- **Three directions take accent hues** (green, rose, lime), because the leading hues are mostly orange, red and dark.
  Alternative: directions only from leading hues. Evidence: `counts`. Overrule: T6's seats.
- **Developers who are individuals are written "its developer"** in References, under the Public rule. Alternative:
  name them as the store does. Overrule: a late note.

## What was done and what is open

Done: the 41 references measured and looked at, the script and its 28 tests, `look.md`, `belongs/look.json`, ask
T1-refs filed.

Open: the art check's references for beast wait on the harness recording them (T1-refs). The directions are proposals
for T6.
