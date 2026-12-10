# T6 r1 p0 judge-rows: the three styles, by the owner's rows and the stage's checks

Stage T6 (style) of `beast`, round 1, 2026-12-10. Lens: the rows this brief names (L13-style, L139, P7, P13, P17,
and the late notes that bind a style: LN6, LN8, LN10, LN11, LN12, LN16) and the stage's checks (`art.hue-spread`,
`art.vibrancy-and-busyness`). I changed nothing. Paths below are from the graphics lane's root; "line N" is a line of
`docs/yard/beast/style/<draft>.md`.

## The rank

1. **draft-2, Gloss Paint and Chalk** (painted, plum Beast on institutional green, one hot pink).
2. **draft-1, Tiled** (painted, cream Beast on pool-tile cyan, lemon chalk). Close behind.
3. **draft-codex, Cold Porcelain** (built from models, cobalt blue).

Between draft-2 and draft-1 the checks split two and two. Draft-2 has the wider hue spread and the calmer fights.
Draft-1 has more strong colour and the better outline. The rows and the cost of the fixes decide it. Draft-2's faults
are two flat fills, one panel and a pair of horns. Draft-1's faults are its fur and its one family of hue, which are
the treatment itself. A reader who weighs strong colour and outline above spread and calm would put draft-1 first.

## By eye, through the lens

I opened all 30 composed screens (ten a draft, 2560 x 1440 and 1024 x 768) and each draft's contact sheets.

- **draft-2** looks like its own game. The plum Beast is the one warm thing on a cool green Site, so the eye finds
  him first on every screen, and his pink marks say what he has caught (LN6). The clash reads at fight size: his grin
  beside a dog standing like a man, a prize rosette handed to a clerk hiding in a cabinet (LN11). The fights are
  calm. Two things work against it. The lower 40% of each fight and of the home is one dark neutral panel. And his
  two short horns on a broad shaggy head bring him near a film's monster that the research lists (below).
- **draft-1** is clean and likeable, and its fence walker is the best frightening thing in the round. But each screen
  is one cool family: teal figures in teal cloth on teal tile. The owner's complaint was a palette of one family; this
  is that fault in cyan. Every figure wears a white sticker rim, and the Beast's fur is a mass of small locks, so the
  fights read dense.
- **draft-codex** reads as the second game's sibling: the same built blocks, in blue. Cast and ground are one hue.
  The Beast reads as a lumpy bear and the hall moth does not read at all. The guard and the Porter read as a
  brick-toy figure. No fight shows a caged foe. Neither the comedy nor the dread arrives (LN11).

## The measures

`pnpm yard art check` on the three `final/` folders in one run, and `tools/art/check/screen.py` and `measure.py`
(unchanged) on all 30 screens and all 62 figures, so the three are read by one hand. The art check prints no
per-screen number while a game has no accepted line.

| Measure | draft-1 | draft-2 | draft-codex | Beside |
|---|---|---|---|---|
| Red plus orange, the cast (`art.hue-spread`) | 0.2%, pass | 1.4%, pass | 0.0%, pass | the references' 12.5% |
| The cast's dominant hue | cyan 24.4%, then azure 8.0% | magenta 9.9%, then emerald 8.2% | blue 53.0%, then azure 23.7% | "they differ" |
| Hues held, the three fights (2560 and 1024) | 1.47 to 2.34 | 2.31 to 3.34 | 1.68 to 2.08 | the first game's accepted screens: 3.83 at least |
| Hues held, the run and the home | 1.57 to 2.27 | 1.28 to 1.53 | 1.36 to 2.03 | |
| Chroma, the cast (`art.vibrancy`) | 18.6 | 15.0 | 25.9 | the references' 8.7 to 26.5, mean 16.9 |
| Strong colour, the cast | 42.6% | 23.0% | 77.0% | the references' mean 29.4% |
| Near-black, the cast | 1.0% | 8.3% | 0.2% | the references' 40.3% |
| Busiest plate, the figure band | 5.1% | 5.7% | 7.6% | the first game's accepted plates: 6.55% at most |
| Fights, the figure band | 14.3% to 20.8% | 8.3% to 11.0% | 9.3% to 13.0% | the first game's accepted screens: 12.06% at 1024, 10.71% at 2560 |
| Fights, the whole frame | 12.6% to 21.9% | 8.9% to 15.3% | 6.8% to 8.8% | |
| A figure's inner edges, median | 35.2% | 27.4% | 24.0% | |
| Weakest outline: median, share under 10 | 21.2, 14% | 14.1, 25% (the caged moth) | 20.7, 0% | `art.outline`'s control: a pass at 19.9 with 7%, a fail at 10.0 with half |

The first game's lines are from `yard/tools/art/check/references/four-dollars.json`, `accepted`. Beast has no line of
its own yet, so every draft reads undecided on vibrancy, busyness, screens and outline. That is the same for all three.

What the numbers say, check by check:

- **`art.hue-spread`.** All three pass the one line that decides. None is led by orange or near-black on any screen.
  The spread differs. Draft-2's cast is led by two opposed hues 1.7 points apart. Draft-1's two lead bands are
  neighbours. Draft-codex puts 77% of its cast in two neighbouring blues. No screen of any draft holds as many hues as
  the least of the screens the owner accepted on the first game; draft-2's Offices come nearest.
- **`art.vibrancy`.** All three sit inside the references' chroma band. Draft-1 is mid-band with strong colour well
  over the references' mean. Draft-2 is under the references' mean on both; the floor is recorded on the picked
  style's own measure, so keeping it as it stands would set a low floor for every later picture. Draft-codex is 0.6
  under the band's top with no room for a brighter batch, and a floor at 77% is one that a cream or steel picture
  cannot meet.
- **Busyness.** Draft-1's fights are over the first game's accepted band at both sizes, by a factor of 1.3 to 1.7,
  and its figures are the densest. Its plates are the calmest in the band because the Yard's mesh was moved above
  the band (line 43), not taken out: its Yard at 1024 is the busiest whole frame of the 30. Draft-2's fights are
  inside the band, but for its Offices at 2560 (11.0%). Its figure-band number is helped by its layout, where the
  band's lower part is the flat panel; on the whole frame at 1024 its Deep Cells and Offices fights read as busy as
  draft-1's. Draft-codex is calmest on the whole frame; its Offices are over the band at both sizes, and its Offices
  plate is over the first game's accepted plates.
- **Outline.** Draft-2's weakest figure is the caged one, at both sizes, between the control's pass and its fail.
  Every fight in this game ends with a caged figure (LN6, LN8), so the weakest case is the commonest one.

## The rows

| Row | draft-1 | draft-2 | draft-codex |
|---|---|---|---|
| **L13-style**: the picked style exists before the mechanic | Whole and pickable. But the cards carry rules ("Cage a foe at 10 or less", line 183) with no word that they are samples | Whole and pickable. Says so: "No mechanic yet", lines 275 to 276 | Whole and pickable. Says so: lines 68 and 257 |
| **LN6, LN8**: he lives to cage; the goal is to cage | A caged moth with his tag and chalk in the Act 1 fight (line 177) | A caged moth with his pink tag and tally (line 171) | No caged foe in any fight; the cage is a card picture only (line 50) |
| **LN10**: abilities as video formats | Weak: *Chalk It Up*, *Paperwork*, *Floodlight* name no format | *Prize*, *Do Not Hide*, *Cage* show a prize nobody asked for and counting | Strongest names: *Hundred Days*, *Enormous Tip*, *Last to Leave* (lines 50 to 52) |
| **LN11**: comedy against horror | Comedy reads; dread only in the fence walker and Nan's shadow | Both read on the same screen | Neither reads |
| **LN12 (1)**: a send-up, the research's list | Table lines 120 to 133 names the film's monster and holds it off by colour (line 131) | Table lines 78 to 93 does not list `comedy-29`; his horns and shag are the nearest of the three to it | Table lines 227 to 237. The guard and the Porter read as a real toy's figure, which is on no list |
| **LN12 (3)**: caged, not killed | line 250 | line 156 | line 179 |
| **LN16**: painted or built, and why | Painted; the reason is faces (lines 27 to 32) | Painted; the reason is faces and an ordinary official place (lines 12 to 16) | Built; the reason (line 211) does not say why blocks suit a comedy in a horror place |
| **LN16**: scratch, `--runs`, nothing left running | Gate run with `--runs`; three orphan sessions stopped by hand, ask `T6-batch-orphans` | Kept | Kept |
| **P13**: the existing tools, no new pipeline | `codex_image.py` alone (lines 8 to 9) | `codex_image.py`; but `sprites.py` recolours figures after the matte (lines 243 to 244, 254 to 255) | `pnpm art:build` alone (lines 213 to 221) |
| **P7**: a test for each real defect | Its faults were its own; the harness defect it met is an ask that names the test | Its faults were its own (line 217) | The harness defect it met is an ask that names the test (line 275) |
| **P17**: the report ends with done and open | Yes | Yes | Yes |

`docs/yard/beast/research/tools/belongs.py check` exits 1 on draft-1 (8 hits) and on draft-2 (12 hits), and 0 on
draft-codex. Every hit is a work named in a draft's own table of what it holds off, or a reference named in the
measures (draft-2 line 184). The check spares only a section headed "Belongs to one work", which is draft-codex's
heading (line 223). No draft uses a listed name as its own. The kept document should take that heading, or the
names check will fail on it.

## Take and drop

### draft-2 (first)

Take:

- The hero as the one hot spot on a cool Site, and one hot colour that is his alone and marks what he has caught
  (lines 21 to 23, 40 to 41). It is the widest spread in the round and it carries LN6 at screen size.
- The places' grounds and the faults already fixed in them: the quiet Yard (line 222), the grey concrete under a
  pale foe (lines 224 to 227).
- Cards as a glyph and a number with the rarity on a punched tag, and the plain statement that they are placeholders
  (lines 141 to 143, 275 to 276).
- The panel made neutral so it does not lead the screen (lines 220 to 221).

Drop or change:

- **The horns** (line 113). They are the tie to the film's monster on the research's list, and the draft's table
  does not hold that row. Without them the silhouette is his own. This costs a new sheet and his nine pictures again.
- **The grey suit and the grey coat** (lines 113, 114, 272). The Beast is 43.5% neutral and the Porter 69.1%, and the
  Porter's one picture is led by orange from his skin. Give each a colour of the Site. This is the cheapest lift to
  the cast's strong colour, which is the draft's weakest measure.
- **The dark panel as it stands** (line 167). It is about 40% of a fight at L* 24.1, four points above the art
  check's near-black line. A skin a little darker makes every fight pink on near-black. Make it lighter or smaller.
- **The cage read as bars over a figure** (lines 228 to 229). Take draft-1's cage instead (below).
- **`sprites.py`'s recolour** (lines 243 to 244). At the full count every figure would pass through a step outside
  `yard/tools/art`. Hold the pink in the words and take the picture again, as the draft did for the card (line 254).
- **Green on green on the run and the home** (lines 266 to 267): 1.3 and 1.5 hues. The home has room for a second
  hue in Nan's doorway, which the draft already papered lilac (line 227).
- Six buttons on the home (line 175) is the mechanic's count to give, not the style's.

### draft-1 (second)

Take:

- **The cage as the figure**: a frame, four bars, a full keyline on its base, his tag on a string (lines 161 to 162,
  233 to 234). It reads 29.2 to 33.6 where draft-2's reads 14.1 to 15.6. This belongs in whatever is kept.
- The fence walker (line 59): dread from a shape, in plain light.
- The rim of the place's light round a figure on a dark ground (lines 231 to 233), where a keyline meets a ground of
  its own colour.
- The word list that fails a prompt (lines 135 to 137) and the finding that blue-leaning colour words drift to azure
  (lines 285 to 288).
- Rarity as chalk tallies on the frame, so it reads without colour (lines 155 to 157).

Drop or change:

- **One family of hue** (lines 77 to 78, 203). Cyan cloth on cyan tile, with a lemon that sits next to the green. If
  this is kept, the Beast needs a colour from the other side of the wheel.
- **The white rim on every figure on every ground**, and **the fur drawn as many small locks** (line 54). They are
  why its figures read 35.2% inside and its fights 14% to 21% in the band. Keep the rim for dark grounds only.
- **The mesh of the Yard** (line 43). Moving it above the band calmed the plate's number and not the screen.
- **Rules written on the cards** (line 183). The mechanic is not designed. Mark them as samples or show a glyph and a
  number.
- A status chip lies on a card at 2560 x 1440 in the Act 2 fight; card text cannot be read at 1024 x 768 (line 184).

### draft-codex (third)

Take:

- The card names that are the formats themselves (lines 50 to 52, 265).
- Seven poses a figure from one model at no cost to the image plan (lines 34, 205), if a later game wants built
  figures. Its pictures rendered in under four minutes in all (line 192).
- The heading "Belongs to one work" (line 223), which the names check reads.
- Its section "Decided in your seat" (lines 247 to 257): each choice with how to overrule it.

Drop:

- **The built look for this game** (lines 26, 211). It is the second game's toolkit, and the draft's own table has
  to argue the difference. LN16 asks why it suits a comedy in a horror place; line 211 does not answer.
- **Blue on blue** (line 2). 77% of the cast in two neighbouring bands, on blue grounds. The first measured cast was
  over the chroma band (line 192) and the last is 0.6 under its top.
- **Fights with no cage** (lines 68 to 70). The game's one act is to cage.
- The guard and the Porter as block figures (lines 39, 41): they read as a toy that exists.
- The fire plan (line 70): near grey, and a door's swing line runs through a room's caption.

## Cost

| | Spent | At the full count |
|---|---|---|
| draft-1 | 32 image sessions, 25 pictures kept | about 200 pictures, about 250 sessions (lines 277 to 281) |
| draft-2 | 27 calls, 25 pictures kept | about 230 pictures; an hour of the tool alone, 3 to 6 hours shared (lines 236 to 240) |
| draft-codex | no image session; under 4 minutes of build | no image session; 24 to 46 hours of modelling and review by its own estimate (line 205) |

The two painted drafts cost the same within their own error. Cost does not move the rank.

## Done

- Read the three seat reports and the three documents.
- Opened all 30 composed screens at both sizes, and each draft's contact sheets.
- Ran the art check on the three `final/` folders and the three `screens/` folders; ran `screen.py` on the 30 screens
  with their masks and `measure.py` on the 62 figures; ran the names check on the three documents; ran the stage's
  gate with `--runs` set to my scratch folder (both checks examined 0, as for every draft).
- Ranked the drafts and named, with lines, what to take and what to drop.

## Open

- The stage's gate cannot read any draft: `game.json` names no art run until the synthesis. Ask `T6-art-hint` covers
  its misleading message.
- Beast has no accepted line for the strong-colour floor, busyness, hues held or outline. They are recorded on the
  kept style, so what is kept sets them. The hues line is the least of the accepted screens: a style accepted with
  1.3 hues on its run records a line that holds nothing.
- I did not open every one of the 104 final pictures alone; I read them on the contact sheets. Draft-2's and
  draft-codex's raw folders and draft-1's Act 3 picture were not opened.
- Whether draft-2's Beast is too near the film's monster is a reading by eye. No measure reads a likeness on fur.
