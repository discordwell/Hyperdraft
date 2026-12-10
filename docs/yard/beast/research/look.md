# Beast research: the look

2026-12-10. Stage T1 (research) of the game `beast`, round 1, the look. Forty-one references in five families were
measured for hue, chroma and edges with the art check's own `measure.py`, and looked at for light, line, figures and
interface: 31 games from 184 store screenshots, and 10 sets of photographs from 59 Wikimedia Commons files [counted].
The list is `references/sources.json`. The measures are `references/references.json`, written by
`references/measure_refs.py` from the list alone [read: the script]. Research informs and does not decide: the style
belongs to T6 [read R51].

**Tags.** Every claim carries one. `[read Rn]`: a source states it or a picture shows it (References, at the end).
`[counted]`: measured or counted by `measure_refs.py`, on the population its table names. `[inferred]`: it follows from
the claims it names. `[judged]`: my opinion. These are the architect's four tags [read:
yard/runs/beast/results/T1/r1/p0/architect.md, rule 3].

## Findings in short

1. **The horror half of the genre is dark and grey; the show half is bright and cool.** The facility games average
   66% near-black, 10% saturated pixels and chroma 9.8; the party and game-show games and photographs average 20%
   near-black, 52% saturated and chroma 25.2 [counted]. Five of the nine "set" references are led by azure; red or
   orange leads five of the eight facility games, whose few strong pixels are emergency red, sodium lamps and rust
   [counted] [read R1 to R8, words mine].
2. **The genres that already mix comedy and horror do it with warm light in black.** Six of the eight mascot-horror
   games are led by orange, and the eight average 61% near-black [counted]: candles, sepia ink, firelight and a pizzeria
   at night [read R18 to R25, words mine]. That is the orange-on-black the owner named as this builder's habit
   [read R46]. They hold the most pictures that are lit and dark at once, 9 of 47 [counted].
3. **The clash also runs across screens.** Twelve references swing between a dark picture (mean L* under 25) and a
   bright one (over 45) [counted]. Content Warning is the clearest: the same figures and camera in a bright cartoon
   field (L* 53, 5% and 8% near-black) and in a black underground (L* 7 to 20, 63% to 90% near-black) [counted]
   [read R11].
4. **Cages photograph as grey metal with warm accents, and they are busy.** The eight cage sets are 40% neutral
   pixels and orange-led in six of eight, from brass, gilt, rust, wood and amber preserving fluid [counted] [read R26
   to R33, words mine]. Their edges where figures stand run 12.5% to 61.3%, against the facility games' 1.5% to 14.5%
   [counted]: bars and mesh are edges [inferred].
5. **On-screen counters are common to show and horror alike.** A countdown on black panels (Crab Game), the hour of a
   night shift (Five Nights at Freddy's), a room number (Spooky's Jump Scare Mansion), a day (Lobotomy Corporation),
   rent due in spins (Luck be a Landlord), a score as chips times mult (Balatro) [read R10, R23, R25, R5, R41, R35].
   The owner's hundred days (LN7) has a place on screen with precedent [inferred].
6. **The camera as a lens is a known device.** Content Warning lays a viewfinder over play; Five Nights at Freddy's
   is played through grainy camera feeds; SCP – Containment Breach builds a wall of monitors into a room; SCP: 5K
   shows a creature through a night-vision scope [read R11, R23, R3, R2].
7. **The set is less orange than either earlier game's.** Red plus orange is 13% of pixels over the 41 (median 11%)
   [counted], against 16% for delve's 43 references [read R50] and 34% for the first game's 40 covers [read R49].
   Near-black is higher: 40% here, 31% for delve's [counted] [read R50], because the horror half is dark [inferred].
8. **Five look directions follow,** none led by orange or near-black, each with its own dominant hue and light:
   studio cyan, institutional green, prize yellow, show rose, and the step further, the Beast's own camera in lime
   [judged]. Three of the five take a hue the references hold only as an accent: no reference is led by green or
   emerald, one by rose and one by lime [counted].

## Method

- **The list.** `references/sources.json`, written by hand: each reference with its family, the directions that cite
  it, its References id, its population and its pictures [read: the file].
- **Games.** The store's first six screenshots as listed on 2026-12-10, at full size (`path_full` in the store's
  public `appdetails` API), each pinned by its file name. Poppy Playtime and Luck be a Landlord list five, and all
  five were taken [counted].
- **Photographs.** Commons files fetched 1920 px wide, or the original where smaller. Each set was picked from one
  Commons category on contact sheets of 330 px thumbnails: landscape where offered, no identifiable person as the
  subject, no human or fetal specimen, no prison kept as a memorial of a real atrocity (LN12 (4)) [judged], and
  their names and licences are under "The photographs by file name".
- **Colour and edges.** The art check's `measure.py`, run unchanged as a subprocess: kind `picture` for colour and the
  edge share at 300 px wide; kind `plate` for the edge share of the whole 1920 x 1080 cover-cropped frame and of rows
  430 to 880, where figures stand [read R42]. Near-black is L* under 20; a pixel is saturated at C* 20 or more and L*
  20 or more; twelve 30-degree hue bands by HSV hue; brown and tan count as orange; chroma is mean C* [read R42].
  The method hash is `6fb7d8d6992a`, the same as `pixels.ts` computes [counted: the test].
- **Means.** A reference's pictures are weighed alike; the summary weighs references alike, with the quantiles of
  `rules.ts` [read R43] [counted].
- **The orange split.** Orange pixels as brown (L* under 45), tan (L* 45 or more, C* under 35) and vivid, read with
  `measure.py`'s own functions [counted].
- **The clash.** A picture is "lit and dark at once" when near-black and saturated pixels are each 25% or more of it;
  dark when its mean L* is under 25, bright over 45. These cuts are mine [judged]; `counts` prints them.
- **Looking.** Each family was laid out as contact sheets of six 240 px thumbnails a reference and looked at for
  light, line, figures and interface [read, words mine].
- **Fetching.** Plain store and Commons APIs, pausing between requests; nothing needed a browser [read: the script].
  Pictures stay in a cache outside the repository [read: the script].
- **Limits.** Store screenshots are the publisher's picks, so they measure the look a game sells [judged]. Six
  pictures can swing a mean: Spooky's Jump Scare Mansion is yellow-led by one bright room; its other five hold 4%
  saturated pixels or less [counted]. A screenshot's edges include figures and interface, so they bound a whole screen, not a
  plate [judged]. 40 of the 243 pictures are enlarged by more than 5% to cover the plate, so their plate edges read
  low [counted].

## The measures

Printed by `measure_refs.py table`. Shares are of all measured pixels; "Top three" is the share of the saturated
pixels. Each row's population is its pictures as `references/sources.json` lists them: for a game, the store's first
six as listed on 2026-12-10 (five for Poppy Playtime and Luck be a Landlord); for a set, the Commons files named under
"The photographs by file name" [counted].

| Family | Reference | Pictures | Dominant | Top three of the saturated pixels (%) | Spread | Red + orange | Near-black | Mean L* | Chroma | Edges: picture / plate / band (%) |
|---|---|---|---|---|---|---|---|---|---|---|
| The facility | SCP: Secret Laboratory [R1] | 6 store | red | red 79; orange 15; green 5 | 1.9 (narrow) | 7% | 92% | 8 | 12.3 | 3.9 / 1.5 / 1.5 |
| The facility | SCP: 5K [R2] | 6 store | cyan | cyan 51; red 41; orange 6 | 2.6 (narrow) | 3% | 60% | 22 | 8.7 | 10.3 / 6.0 / 7.9 |
| The facility | SCP – Containment Breach [R3] | 6 store | orange | orange 76; yellow 17; red 7 | 2.0 (narrow) | 0% | 71% | 18 | 1.7 | 10.2 / 3.6 / 3.2 |
| The facility | SCP: Fragmented Minds [R4] | 6 store | orange | orange 36; magenta 30; red 10 | 5.6 (middling) | 4% | 85% | 10 | 9.0 | 14.0 / 5.8 / 7.2 |
| The facility | Lobotomy Corporation [R5] | 6 store* | yellow | yellow 37; orange 24; red 8 | 6.6 (wide) | 4% | 71% | 20 | 10.2 | 31.7 / 13.6 / 14.5 |
| The facility | Control (Ultimate Edition) [R6] | 6 store | red | red 43; orange 23; yellow 19 | 4.6 (middling) | 19% | 38% | 34 | 20.7 | 17.6 / 5.7 / 6.3 |
| The facility | Portal 2 [R7] | 6 store | azure | azure 39; red 24; orange 21 | 4.6 (middling) | 2% | 60% | 24 | 5.8 | 24.4 / 9.0 / 11.3 |
| The facility | Lethal Company [R8] | 6 store* | red | red 44; orange 43; yellow 5 | 3.2 (middling) | 11% | 54% | 23 | 10.1 | 14.6 / 5.3 / 5.3 |
| The set | Fall Guys [R9] | 6 store | azure | azure 32; lime 18; blue 9 | 7.9 (wide) | 8% | 1% | 72 | 41.8 | 23.2 / 6.8 / 8.3 |
| The set | Crab Game [R10] | 6 store | azure | azure 59; orange 15; yellow 10 | 3.6 (middling) | 12% | 19% | 47 | 27.0 | 14.3 / 3.8 / 4.1 |
| The set | Content Warning [R11] | 6 store | azure | azure 24; red 22; emerald 16 | 7.4 (wide) | 10% | 55% | 26 | 22.6 | 18.1 / 6.6 / 7.5 |
| The set | Pummel Party [R12] | 6 store | orange | orange 47; azure 26; yellow 15 | 4.0 (middling) | 26% | 38% | 37 | 31.2 | 23.6 / 6.7 / 5.9 |
| The set | Party Animals [R13] | 6 store | orange | orange 35; red 22; blue 9 | 7.0 (wide) | 27% | 6% | 54 | 20.6 | 25.9 / 3.8 / 4.2 |
| The set | The Jackbox Party Pack 3 [R14] | 6 store | azure | azure 52; red 12; orange 12 | 4.9 (middling) | 13% | 14% | 53 | 21.4 | 25.9 / 7.8 / 7.4 |
| The set | Ultimate Chicken Horse [R15] | 6 store | cyan | cyan 24; orange 23; azure 18 | 6.4 (wide) | 17% | 0% | 71 | 24.2 | 23.2 / 9.8 / 8.3 |
| The set | Six photographs of television studio sets [R16] | 6 Commons* | red | red 43; orange 33; azure 15 | 3.8 (middling) | 11% | 31% | 39 | 11.7 | 36.8 / 14.6 / 14.8 |
| The set | Six photographs of confetti [R17] | 6 Commons | azure | azure 67; blue 21; yellow 3 | 3.0 (narrow) | 2% | 12% | 47 | 26.1 | 27.4 / 11.9 / 15.8 |
| The mascot | Inscryption [R18] | 6 store | orange | orange 49; yellow 34; lime 8 | 3.5 (middling) | 9% | 81% | 10 | 12.2 | 15.9 / 5.0 / 6.0 |
| The mascot | Cult of the Lamb [R19] | 6 store | red | red 30; orange 17; yellow 15 | 7.2 (wide) | 15% | 48% | 27 | 19.6 | 40.1 / 20.5 / 21.8 |
| The mascot | Bendy and the Ink Machine [R20] | 6 store | orange | orange 93; yellow 7; red 0 | 1.3 (narrow) | 21% | 77% | 14 | 15.5 | 18.6 / 6.2 / 9.1 |
| The mascot | Cuphead [R21] | 6 store | orange | orange 33; emerald 33; red 14 | 5.3 (middling) | 18% | 17% | 48 | 18.1 | 36.1 / 10.2 / 12.2 |
| The mascot | Don't Starve [R22] | 6 store* | orange | orange 65; red 20; yellow 16 | 2.5 (narrow) | 34% | 53% | 23 | 19.9 | 20.9 / 9.8 / 11.7 |
| The mascot | Five Nights at Freddy's [R23] | 6 store* | orange | orange 45; yellow 20; red 11 | 5.0 (middling) | 8% | 77% | 13 | 8.8 | 25.8 / 8.0 / 8.7 |
| The mascot | Poppy Playtime [R24] | 5 store | orange | orange 40; yellow 28; cyan 16 | 4.3 (middling) | 1% | 94% | 5 | 5.3 | 5.3 / 1.2 / 1.9 |
| The mascot | Spooky's Jump Scare Mansion [R25] | 6 store* | yellow | yellow 77; orange 8; rose 6 | 2.5 (narrow) | 1% | 39% | 34 | 11.5 | 19.5 / 13.4 / 12.9 |
| The cage | Six photographs of birdcages [R26] | 6 Commons | orange | orange 80; red 8; yellow 7 | 2.2 (narrow) | 19% | 16% | 52 | 13.4 | 34.7 / 22.2 / 24.9 |
| The cage | Six photographs of aviaries and bird enclosures [R27] | 6 Commons* | yellow | yellow 36; blue 19; azure 14 | 5.7 (middling) | 2% | 19% | 46 | 12.4 | 42.0 / 46.8 / 53.5 |
| The cage | Five photographs of circus cage and tableau wagons [R28] | 5 Commons | orange | orange 75; red 19; yellow 4 | 2.2 (narrow) | 39% | 37% | 35 | 23.1 | 41.0 / 29.3 / 35.7 |
| The cage | Six photographs of bank vaults [R29] | 6 Commons | orange | orange 68; red 17; azure 12 | 2.6 (narrow) | 8% | 20% | 48 | 9.3 | 29.3 / 19.8 / 19.8 |
| The cage | Six photographs of safe deposit boxes [R30] | 6 Commons | orange | orange 81; yellow 19; red 0 | 1.7 (narrow) | 25% | 23% | 43 | 15.7 | 31.1 / 16.2 / 16.4 |
| The cage | Six photographs of old jail cells [R31] | 6 Commons | orange | orange 40; yellow 30; cyan 19 | 4.0 (middling) | 3% | 13% | 47 | 7.4 | 27.6 / 20.3 / 20.3 |
| The cage | Six photographs of preserved specimens in jars and tanks [R32] | 6 Commons* | orange | orange 41; yellow 26; cyan 24 | 4.2 (middling) | 14% | 22% | 47 | 16.8 | 30.4 / 12.4 / 12.5 |
| The cage | Six photographs of live-capture cage traps [R33] | 6 Commons | lime | lime 56; azure 14; green 13 | 3.7 (middling) | 2% | 9% | 49 | 16.9 | 45.9 / 57.2 / 61.3 |
| The table | Slay the Spire [R34] | 6 store | red | red 34; orange 22; yellow 11 | 6.7 (wide) | 6% | 54% | 23 | 11.5 | 25.9 / 8.6 / 9.2 |
| The table | Balatro [R35] | 6 store | yellow | yellow 19; violet 18; emerald 17 | 7.5 (wide) | 11% | 15% | 50 | 23.1 | 38.1 / 13.7 / 14.0 |
| The table | Library of Ruina [R36] | 6 store* | orange | orange 31; azure 21; yellow 18 | 6.7 (wide) | 8% | 53% | 27 | 13.9 | 33.4 / 13.6 / 15.4 |
| The table | Monster Train [R37] | 6 store | orange | orange 54; lime 12; red 9 | 4.9 (middling) | 17% | 45% | 31 | 15.0 | 38.2 / 15.8 / 16.7 |
| The table | Cultist Simulator [R38] | 6 store | azure | azure 47; cyan 14; yellow 14 | 5.2 (middling) | 2% | 48% | 28 | 13.0 | 27.2 / 11.1 / 12.6 |
| The table | Dicey Dungeons [R39] | 6 store* | orange | orange 35; cyan 20; red 17 | 6.9 (wide) | 37% | 12% | 57 | 34.7 | 25.6 / 8.2 / 7.9 |
| The table | Wildfrost [R40] | 6 store | red | red 28; orange 21; cyan 17 | 6.2 (wide) | 26% | 20% | 44 | 24.3 | 34.8 / 14.5 / 16.2 |
| The table | Luck be a Landlord [R41] | 5 store* | rose | rose 46; orange 38; red 5 | 3.6 (middling) | 13% | 54% | 29 | 26.5 | 37.0 / 12.1 / 11.8 |

Over the 41 references, each weighed alike: red plus orange 13% (median 11%, p10 to p90 2% to 26%); chroma 16.9 (p10 to p90 8.7 to 26.5); near-black 40%; edges in the figure band 13.8% (p10 to p90 4.2% to 21.8%) [counted].

A * after the picture count: at least one picture is enlarged by more than 5% to cover 1920 x 1080, so its plate and band edges read low [counted].

**The hue groups the directions lead with**, as a share of all pixels, printed by `measure_refs.py hues` [counted]:

| Family | Reference | cyan + azure | green + emerald | lime | yellow | magenta + rose + violet | red + orange |
|---|---|---|---|---|---|---|---|
| The facility | SCP: Secret Laboratory [R1] | 0 | 0 | 0 | 0 | 0 | 7 |
| The facility | SCP: 5K [R2] | 3 | 0 | 0 | 0 | 0 | 3 |
| The facility | SCP – Containment Breach [R3] | 0 | 0 | 0 | 0 | 0 | 0 |
| The facility | SCP: Fragmented Minds [R4] | 0 | 0 | 0 | 1 | 3 | 4 |
| The facility | Lobotomy Corporation [R5] | 1 | 1 | 0 | 5 | 1 | 4 |
| The facility | Control (Ultimate Edition) [R6] | 2 | 0 | 1 | 6 | 1 | 19 |
| The facility | Portal 2 [R7] | 2 | 0 | 0 | 0 | 0 | 2 |
| The facility | Lethal Company [R8] | 0 | 0 | 0 | 1 | 0 | 11 |
| The set | Fall Guys [R9] | 34 | 2 | 15 | 7 | 12 | 8 |
| The set | Crab Game [R10] | 41 | 0 | 0 | 6 | 0 | 12 |
| The set | Content Warning [R11] | 13 | 10 | 2 | 1 | 0 | 10 |
| The set | Pummel Party [R12] | 14 | 2 | 3 | 8 | 0 | 26 |
| The set | Party Animals [R13] | 4 | 1 | 2 | 2 | 7 | 27 |
| The set | The Jackbox Party Pack 3 [R14] | 28 | 3 | 0 | 4 | 4 | 13 |
| The set | Ultimate Chicken Horse [R15] | 25 | 2 | 3 | 10 | 1 | 17 |
| The set | Six photographs of television studio sets [R16] | 2 | 0 | 0 | 1 | 0 | 11 |
| The set | Six photographs of confetti [R17] | 43 | 1 | 1 | 2 | 1 | 2 |
| The mascot | Inscryption [R18] | 1 | 1 | 1 | 6 | 0 | 9 |
| The mascot | Cult of the Lamb [R19] | 2 | 5 | 4 | 5 | 2 | 15 |
| The mascot | Bendy and the Ink Machine [R20] | 0 | 0 | 0 | 2 | 0 | 21 |
| The mascot | Cuphead [R21] | 1 | 14 | 1 | 3 | 1 | 18 |
| The mascot | Don't Starve [R22] | 0 | 0 | 0 | 6 | 0 | 34 |
| The mascot | Five Nights at Freddy's [R23] | 0 | 0 | 0 | 3 | 2 | 8 |
| The mascot | Poppy Playtime [R24] | 0 | 0 | 0 | 1 | 0 | 1 |
| The mascot | Spooky's Jump Scare Mansion [R25] | 0 | 0 | 0 | 11 | 1 | 1 |
| The cage | Six photographs of birdcages [R26] | 1 | 0 | 0 | 2 | 0 | 19 |
| The cage | Six photographs of aviaries and bird enclosures [R27] | 3 | 1 | 2 | 7 | 0 | 2 |
| The cage | Five photographs of circus cage and tableau wagons [R28] | 0 | 0 | 0 | 2 | 0 | 39 |
| The cage | Six photographs of bank vaults [R29] | 1 | 0 | 0 | 0 | 0 | 8 |
| The cage | Six photographs of safe deposit boxes [R30] | 0 | 0 | 0 | 6 | 0 | 25 |
| The cage | Six photographs of old jail cells [R31] | 1 | 0 | 0 | 2 | 0 | 3 |
| The cage | Six photographs of preserved specimens in jars and tanks [R32] | 8 | 0 | 1 | 9 | 0 | 14 |
| The cage | Six photographs of live-capture cage traps [R33] | 5 | 5 | 20 | 4 | 0 | 2 |
| The table | Slay the Spire [R34] | 2 | 0 | 0 | 1 | 1 | 6 |
| The table | Balatro [R35] | 8 | 9 | 0 | 9 | 10 | 11 |
| The table | Library of Ruina [R36] | 6 | 2 | 0 | 4 | 2 | 8 |
| The table | Monster Train [R37] | 2 | 1 | 3 | 2 | 1 | 17 |
| The table | Cultist Simulator [R38] | 7 | 0 | 0 | 2 | 1 | 2 |
| The table | Dicey Dungeons [R39] | 17 | 6 | 1 | 3 | 7 | 37 |
| The table | Wildfrost [R40] | 17 | 0 | 0 | 1 | 8 | 26 |
| The table | Luck be a Landlord [R41] | 1 | 0 | 0 | 1 | 14 | 13 |

**Where the orange comes from** [counted: `measure_refs.py table --orange`]. In the photographs it is metal and wood:
the circus wagons' 31 points of orange are 13 brown, 6 tan and 13 vivid (red-gold paint and gilt); the safe deposit
boxes' 25 are 10 brown, 4 tan, 11 vivid (brass); the specimen jars' 13 are 7 brown, 2 tan, 4 vivid (amber fluid). In
the mascot games it is ink and fire: Bendy and the Ink Machine 16 brown of 21; Don't Starve 14 brown and 10 vivid of
26. Dicey Dungeons' 25 are 18 vivid: a game show's bright flat orange [counted] [read R20, R22,
R28, R30, R32, R39, words mine].

## The references, looked at

Caption for every table in this section: each row gives the light, the line, how figures are made and where the
interface sits, as the reference's pictures show them [read Rn, words mine]; palette words come from the measures
above [counted].

### The facility

| Reference | Light | Line | Figures | Interface |
|---|---|---|---|---|
| SCP: Secret Laboratory [R1] | Dark industrial halls under small sodium lamps; one room flooded emergency red | Realistic 3D | A soldier with a rifle | A handheld radio's green screen in one picture |
| SCP: 5K [R2] | Flashlight in black; a red emergency room; one picture through a cyan night-vision scope | Realistic 3D, gore | Skinless red creatures; a pale screaming figure in the scope | A gun in hand |
| SCP – Containment Breach [R3] | Flat fluorescent white in one test chamber, grey dark halls elsewhere; chroma 1.7, the greyest reference | Plain 3D, concrete and tile | An orange-jumpsuited test subject; a faint red figure in a dark room | Two thin bars bottom left; an item grid; a wall of monitors as a room |
| SCP: Fragmented Minds [R4] | Black halls lit by one coloured source each: violet, red, cyan and yellow strips | Realistic 3D, overgrown | A scientist lit red from one side; a hunched creature | None |
| Lobotomy Corporation [R5] | Flat, on black; each department's rooms framed in its own neon | 2D cut-away, small sprites | Anime portraits; tiny employees | Yellow hazard-striped panels; a DAY counter |
| Control [R6] | Brutalist concrete in haze; red and yellow emergency light; debris in the air | Realistic 3D | A woman with a shape-shifting gun; floating figures | None in these pictures |
| Portal 2 [R7] | Dim ruined test chambers; light from the ceiling, from portal edges and a red laser | Clean white panels, broken | A round robot core with one blue eye | None |
| Lethal Company [R8] | A flashlight in dark factory rooms; one room lit red | Low-poly 3D, grainy | Orange-suited workers | A scrawled scanner overlay; a body outline top left |

### The set

| Reference | Light | Line | Figures | Interface |
|---|---|---|---|---|
| Fall Guys [R9] | Flat, shadowless daylight; pastel sky | Soft round 3D, inflatable shapes | Dozens of jelly-bean contestants in costumes | Round icons; a row of round cards in one picture |
| Crab Game [R10] | Even daylight in the arenas; one dim lobby | Low-poly, flat colour, toy-block walls | Players in matching tracksuits | A big countdown on black panels set into the scene |
| Content Warning [R11] | A bright cartoon field, or a black underground lit orange | Chunky low-poly | Small round-headed figures | A camera viewfinder over the view |
| Pummel Party [R12] | Boards lit from within: lava, ice, neon trails on black | Low-poly dioramas from above | Small round avatars | Scores along the bottom |
| Party Animals [R13] | Soft warm light; pastel snow and toy rooms | Rounded plush 3D | Plush puppies, kittens and other fuzzy animals | A small icon in a corner |
| The Jackbox Party Pack 3 [R14] | No light: flat graphic panels | Flat vector, thick black outline, hand lettering | A black hat silhouette with eyes; T-shirt drawings | Big capitals; the game is mostly words |
| Ultimate Chicken Horse [R15] | Flat daylight | Flat 2D cartoon; graph paper in one level | Small farm animals | An item inventory on graph paper |
| Television studio sets [R16] | Studio lights over a dark floor; coloured set walls | Photographs | None, by choice | Monitors; cameras on pedestals |
| Confetti [R17] | Daylight and blue sky; one night street | Photographs | None, by choice | None |

### The mascot

| Reference | Light | Line | Figures | Interface |
|---|---|---|---|---|
| Inscryption [R18] | Candles and a lamp in a dark cabin | Painted 3D, pixel cards | A dealer's eyes in the dark; carved figurines | The cards on the table |
| Cult of the Lamb [R19] | Red-and-black ritual halls; one bright green farm | Drawn 2D figures in 3D rooms, thick outline | Round cute animals | Small icons |
| Bendy and the Ink Machine [R20] | Sepia in a wooden studio, every picture the same hue | 3D with flat cartoon cut-outs and posters | A grinning cartoon demon on the walls | None |
| Cuphead [R21] | Even cartoon light over watercolour backgrounds | Hand-drawn cel animation, film grain | Rubber-hose characters; huge bosses | A jazz-age title card |
| Don't Starve [R22] | Dim brown daylight; firelight at night | Scratchy ink outline, paper cut-out figures | Thin gothic figures; round-eyed beasts | Little in these pictures |
| Five Nights at Freddy's [R23] | Grainy camera feeds in the dark; the cast lit on a stage | Pre-rendered 3D | Animatronic bear, rabbit and chicken | A camera map; the hour top right |
| Poppy Playtime [R24] | A dark toy factory, neon signs, one cyan beam | Realistic 3D | Blue and red grabber hands; toys in shadow | None |
| Spooky's Jump Scare Mansion [R25] | Dim rose-grey rooms; one bright yellow room | Low-poly retro; checkered floors | A small cute ghost; a pink cat; an axe | Pink and teal bars; ROOM and a number |

### The cage

| Reference | Light | Line | Figures | Interface |
|---|---|---|---|---|
| Birdcages [R26] | Soft daylight or room light | Thin bars, carved wood, lacquer | A bird in two of six, one stuffed | None |
| Aviaries [R27] | Outdoor daylight | Mesh walls on posts; glass and wire domes | None at this size | None |
| Circus wagons [R28] | Museum spotlights in a dark hall | Gilded carving, red and cream paint, bars, sunburst wheels | Carved lions and figures | None |
| Bank vaults [R29] | Even room light; one vault decayed white | Round steel doors, bolts, an inner barred gate | None | None |
| Safe deposit boxes [R30] | Warm room light on brass | A grid of small numbered doors | None | None |
| Jail cells [R31] | Daylight from a skylight or a barred window on peeling green and white paint | Vaulted cells, iron doors, debris | None | None |
| Specimen jars [R32] | Museum light, some cases dark; amber fluid | Glass jars and tanks with labels | Preserved fish, eels, frogs | None |
| Live traps [R33] | Outdoor daylight on grass, gravel and snow | Wire-mesh box traps; a culvert trap on wheels | None | None |

### The table

| Reference | Light | Line | Figures | Interface |
|---|---|---|---|---|
| Slay the Spire [R34] | Painted dark dungeons, lit figures | Painted 2D, outlined | Large monsters; one hero | Cards fanned along the bottom; intents over enemies |
| Balatro [R35] | Flat; a different felt each screen: green, purple, blue, red | Pixel cards under a screen filter | Jokers on cards | A big chips-times-mult score at the left |
| Library of Ruina [R36] | Sepia and grey painted halls; neon fight effects | Painted 2D, anime figures | Librarians and guests | A dense fight panel of dice and cards |
| Monster Train [R37] | Fire-lit stacked floors | Painted 2D | Demons and angels floor by floor | Cards along the bottom; a book-styled menu |
| Cultist Simulator [R38] | Flat dark teal baize | Small painted cards | None beyond the card art | The table is the interface: cards and round timers |
| Dicey Dungeons [R39] | Flat bright colour; a purple spotlit stage | Flat vector, thick outline | Contestants as giant dice | Equipment as coloured panels with dice slots |
| Wildfrost [R40] | Bright snow daylight; warm rooms | Painted 2D, cosy | Small round figures on cards | Units as cards on a board |
| Luck be a Landlord [R41] | Flat: a bright orange slot screen, navy panels | Pixel art | Pixel symbols | Rent due in spins along the top |

## The clash in pictures

Caption for this list: each figure is printed by `measure_refs.py counts` or `hues` from `references/references.json`
[counted], and the reading of it is marked.

- **Light against dark.** The set: mean L* 50, near-black 20%, saturated 52%, chroma 25.2; 37 of its 54 pictures are
  bright and 10 dark. The facility: mean L* 20, near-black 66%, saturated 10%, chroma 9.8; 32 of 48 dark and 2
  bright [counted].
- **Where the colour sits.** In the facility, colour is an accent on grey: red plus orange is 6% of pixels and every
  other hue group 6% or less in each game [counted]. In the set, colour is the ground: cyan and azure are 25% to 43%
  of all pixels in Fall Guys, Crab Game, Ultimate Chicken Horse, the confetti and Jackbox [counted].
- **Both in one picture.** Pictures lit and dark at once: the mascot 9 of 47, the table 8 of 47, the cage 7 of 47, the
  set 5 of 54, the facility 3 of 48 [counted]. The mascot games get there with warm light in black: orange leads six
  of the eight, near-black is 61% [counted]. Their clash is a lamp in the dark [inferred].
- **Both in one run.** Twelve references swing between a dark picture and a bright one [counted]. Content Warning
  alternates a bright field and a black underground; Crab Game a dim lobby and bright arenas; SCP – Containment
  Breach a white test chamber and dark halls; Spooky's Jump Scare Mansion dim rooms and one yellow room [read R11,
  R10, R3, R25]. One ground a screen, two grounds a run, is a way to hold the clash without a muddy middle [judged].
- **The cage between.** The cage photographs sit at the set's lightness (L* 46) with the facility's grey: 40% of
  their pixels neutral, against 10% to 16% in every other family [counted]. A cage is the grey, and its brass, gilt or
  paint is the accent [inferred].
- **What this suggests for beast.** Comedy-horror games have mostly set warm light in black, the habit to avoid [read
  R46]. The set's bright cool colour laid on the facility's grey, or bright and dark screens in turn, are the two
  measured ways that avoid it [inferred from the figures above].

## Five look directions

Caption for this section: each direction is my proposal [judged]; its figures are from `measure_refs.py counts` and
`hues` on the references it cites [counted]. None is led by orange or near-black (T6's rule) [read R51]. A direction
gives a dominant hue, a light, and the references that carry it; T6 seats take one each [read R51].

### A. Studio cyan: the containment wing dressed as a game-show set

- **Hue and light.** Dominant cyan, a pool-tile cyan nearer 180 degrees than the azure of the sky. Flat, shadowless
  studio light from everywhere; high key, as the set's games run (Fall Guys L* 72, Ultimate Chicken Horse 71)
  [counted] [judged].
- **Ground, horror, comedy.** Pale cyan and white tile over the facility's concrete. The caged things are the only
  dark shapes, and the only shadows fall under them. The comedy is the dressing: bunting, a giant counter, confetti
  on a blast door [judged].
- **Carried by.** Fall Guys, Crab Game, the confetti, Jackbox, Ultimate Chicken Horse, Dicey Dungeons: cyan and azure
  17% to 43% of pixels; four of the six azure-led; red plus orange 14.7%, near-black 9.8%, figure-band edges 8.6%
  [counted] [read R9, R10, R14, R15, R17, R39].
- **Watch.** It is the nearest to delve's kept print, which is violet, azure and blue [read R48]: keep it cyan. No bean
  figures (belongs look-2) [read R9].

### B. Institutional green: a government building that keeps monsters

- **Hue and light.** Dominant green and emerald, the green of old institutional paint and of a card-table felt.
  Overhead fluorescent tubes: flat, a little sickly, mid key [judged].
- **Ground, horror, comedy.** Pale green walls, cream tile, grey-green steel. Peeling paint, observation glass, a
  thing behind wire. The Beast's prize colours sit on top: a yellow ribbon on a cell door, a rose banner over a vault
  [judged].
- **Carried by.** Cuphead 14% green and emerald, Content Warning 10%, Balatro 9%, Cult of the Lamb 5%, the live traps
  5% green and 20% lime [counted]. The jail cells' green paint is muted: only 6% of their pixels are saturated
  [counted] [read R31]. The house SCP card game lists institutional green among its palettes [read R45]. Its
  references: red plus orange 9.9%, near-black 25.9% [counted].
- **Watch.** The references hold green only as an accent, so this is a step away from the genre [counted] [inferred].
  It is far from both earlier games' hues [read R48, R49] [inferred]. The house SCP game's art direction forbids a
  comic mascot tone; beast wants one, so this borrows a colour, not that direction [read R45] [read: late notes LN11].

### C. Prize yellow: everything in the facility is a prize

- **Hue and light.** Dominant lemon and hazard yellow. A hard top-down spotlight on each caged thing, with a flat
  mid-grey fill so the ground is concrete, not black [judged].
- **Ground, horror, comedy.** Concrete grey with hazard-striped edges. The horror is the thing in the spotlight; the
  comedy is the reveal: a spot, a tag, a giant number [judged].
- **Carried by.** Spooky's Jump Scare Mansion 11% yellow, Ultimate Chicken Horse 10%, Balatro 9%, the specimen jars
  9%, the aviaries 7%, Lobotomy Corporation 5% with its yellow panels on black; yellow leads four of the six; red plus
  orange 8.2%, near-black 27.6% [counted] [read R5, R15, R25, R27, R32, R35].
- **Watch.** Yellow drifts to gold, and gold is the orange band (15 to 45 degrees of HSV hue) [read R42]: keep it near
  60 degrees. Yellow is the first game's third hue, 14% of its covers' saturated pixels [read R50]. Take Lobotomy
  Corporation's yellow and leave its black [judged].

### D. Show rose: the breach as a television special

- **Hue and light.** Dominant magenta, rose and violet: coloured stage washes from the sides with a white key, mid key
  [judged].
- **Ground, horror, comedy.** The facility's concrete tinted by the wash. The horror is where the wash does not reach;
  the comedy is show light on a monster [judged].
- **Carried by.** Luck be a Landlord 14% magenta, rose and violet, Fall Guys 12%, Balatro 10%, Wildfrost 8%, Party
  Animals 7%, and SCP: Fragmented Minds' violet light in a black hall [counted] [read R4, R9, R13, R35, R40, R41]. Its
  references: red plus orange 14.8%, near-black 30.2%, and only one of the six is led by rose [counted].
- **Watch.** Rose is next to red, and a rose that drifts to red counts as red [read R42]. Magenta is next to delve's
  violet [read R48] [inferred].

### E. The step further: the run seen through the Beast's own camera

- **Hue and light.** Dominant lime, the phosphor green of a night camera. The light is the camera's: an even glow from
  the lens, vignetted at the corners. There is no black; the dark is a deep green [judged].
- **Ground, horror, comedy.** The facility in green monochrome is the horror: grain, things the lens cannot resolve.
  The Beast's own overlays (the counter, a caption, the record dot) are the show, in one hot second colour, rose or
  yellow [judged].
- **Carried by.** The camera as a lens: Content Warning's viewfinder, Five Nights at Freddy's camera feeds, SCP –
  Containment Breach's monitor wall, SCP: 5K's night-vision scope [read R11, R23, R3, R2]. The hue: the live traps
  20% lime, Fall Guys 15% [counted]. Its five references average 54.4% near-black [counted]; this direction keeps
  the camera games' lens and not their black [judged].
- **Watch.** One hue on the whole ground risks the figures losing their outline; the second colour goes on things,
  never the ground [judged]. Lime is far from both earlier games [read R48, R49] [inferred].

## What this means for T6

- **The references set the hue ceilings.** The art check holds each hue band to the references' share plus a margin
  (DESIGN L58) [read R47]. Here red plus orange is 13% (median 11%, p10 to p90 2% to 26%) [counted], lower than for
  either earlier game [read R49, R50]. An orange style has less room in beast than it had before [inferred].
- **The references are dark; the rule against black is T6's own.** Near-black averages 40% here (p90 77%) [counted].
  A near-black-led style would sit inside these references; T6's draft rule, not the reference spread, refuses it
  [read R51] [inferred].
- **Chroma.** p10 to p90 8.7 to 26.5, mean 16.9 [counted]. The set's colour (25.2) is at the top of that band and the
  facility's (9.8) at the bottom [counted]: a treatment that wants the show's colour on the facility's ground will
  read high, and that is the point [judged].
- **Busyness and bars.** Edges where figures stand run 4.2% to 21.8% (p10 to p90) over the references [counted]; the
  first game's 103 accepted plates are at most 6.55% there [read R49]. The cage photographs read 12.5% to 61.3%
  [counted]. Bars and mesh drawn across the figure band will make a busy plate; a cage reads as a frame and a few thick
  bars, with mesh kept above or below where figures stand [inferred].
- **Distance from earlier games.** The first game is orange and red [read R49]; delve's kept print is violet, azure and
  blue [read R48], and yellow is the first game's third hue [read R50]. Directions B and E are furthest from both; C
  is next to the first game's orange and yellow, A to delve's azure, D to its violet [inferred].
- **The counter.** The precedents put a counter in the scene (Crab Game's wall panels), in a corner (Five Nights at
  Freddy's, Spooky's, Lobotomy Corporation) or as the table's score (Balatro, Luck be a Landlord) [read R10, R23, R25,
  R5, R35, R41]. The hundred days can be a thing in the world, not only a corner number [judged].
- **Copy checks.** `belongs/look.json` lists the looks, interfaces and names these references own: the bean
  contestants, the sepia ink studio, the night clock, the cabin table, the grabber hands and others [read: the file].
- **The send-up's lines.** No picture of the real man, his products, his channels or his thumbnails was fetched, and
  none of the references is his [read: late notes LN12]. Several SCP games' screenshots may show an SCP entry's
  figure; which entries the game may use is `licence.md`'s, and no direction proposes an entry's likeness [judged].

## Not reached

- **Game-show sets as photographs.** Commons' game-show categories hold named shows' sets and their hosts and players:
  tried the category search API, which returned named shows only. Television studios stand in. The browser was not
  needed.
- **Stage-lighting photographs.** The category's files show performers as their subjects; not used.
- **Novelty prizes** (giant cheques, prize piles): not searched, since such photographs are mostly of people holding
  them.
- **Fine detail.** Pictures were looked at as 240 px contact sheets; small text and interface detail were not read.
- **Fall Guys** is absent from the store's search but its `appdetails` still lists its screenshots; it was measured
  from those.

## References

| Id | Site | Title | Read | Used for |
|---|---|---|---|---|
| R1 | Steam store, app 700330 | SCP: Secret Laboratory (Northwood Studios) | 2026-12-10, API (appdetails: screenshots, short description) | Measured; looked at |
| R2 | Steam store, app 872670 | SCP: 5K (Affray Interactive) | 2026-12-10, API (appdetails) | Measured; the night-vision scope |
| R3 | Steam store, app 2178380 | SCP – Containment Breach (Undertow Games and others), on the store since 2026-02-20 | 2026-12-10, API (appdetails) | Measured; the monitor wall |
| R4 | Steam store, app 1184790 | SCP: Fragmented Minds (HST Studios) | 2026-12-10, API (appdetails) | Measured; coloured light in black |
| R5 | Steam store, app 568220 | Lobotomy Corporation (ProjectMoon) | 2026-12-10, API (appdetails) | Measured; the cut-away facility, the day counter |
| R6 | Steam store, app 870780 | Control Ultimate Edition (Remedy Entertainment) | 2026-12-10, API (appdetails) | Measured; looked at |
| R7 | Steam store, app 620 | Portal 2 (Valve) | 2026-12-10, API (appdetails) | Measured; the test chamber |
| R8 | Steam store, app 1966720 | Lethal Company (its developer) | 2026-12-10, API (appdetails) | Measured; the helmet view |
| R9 | Steam store, app 1097150 | Fall Guys (Mediatonic) | 2026-12-10, API (appdetails; absent from the store's search) | Measured; the show's colour |
| R10 | Steam store, app 1782210 | Crab Game (its developer) | 2026-12-10, API (appdetails) | Measured; the countdown panels |
| R11 | Steam store, app 2881650 | Content Warning (its developers) | 2026-12-10, API (appdetails) | Measured; the viewfinder; two worlds |
| R12 | Steam store, app 880940 | Pummel Party (Rebuilt Games) | 2026-12-10, API (appdetails) | Measured; looked at |
| R13 | Steam store, app 1260320 | Party Animals (Recreate Games) | 2026-12-10, API (appdetails) | Measured; looked at |
| R14 | Steam store, app 434170 | The Jackbox Party Pack 3 (Jackbox Games) | 2026-12-10, API (appdetails) | Measured; a deadly quiz show |
| R15 | Steam store, app 386940 | Ultimate Chicken Horse (Clever Endeavour Games) | 2026-12-10, API (appdetails) | Measured; looked at |
| R16 | Wikimedia Commons | Six photographs of television studio sets (Category:Television studios) | 2026-12-10, API (imageinfo, licence data) | Measured; looked at |
| R17 | Wikimedia Commons | Six photographs of confetti (Category:Confetti) | 2026-12-10, API (imageinfo, licence data) | Measured; looked at |
| R18 | Steam store, app 1092790 | Inscryption (Daniel Mullins Games) | 2026-12-10, API (appdetails) | Measured; the cabin table |
| R19 | Steam store, app 1313140 | Cult of the Lamb (Massive Monster) | 2026-12-10, API (appdetails) | Measured; cute and dark |
| R20 | Steam store, app 622650 | Bendy and the Ink Machine (Joey Drew Studios) | 2026-12-10, API (appdetails) | Measured; sepia ink |
| R21 | Steam store, app 268910 | Cuphead (Studio MDHR) | 2026-12-10, API (appdetails) | Measured; 1930s cel animation |
| R22 | Steam store, app 219740 | Don't Starve (Klei Entertainment) | 2026-12-10, API (appdetails) | Measured; looked at |
| R23 | Steam store, app 319510 | Five Nights at Freddy's (its developer) | 2026-12-10, API (appdetails) | Measured; camera feeds, the night clock |
| R24 | Steam store, app 1721470 | Poppy Playtime (Mob Entertainment) | 2026-12-10, API (appdetails) | Measured; the grabber hands |
| R25 | Steam store, app 356670 | Spooky's Jump Scare Mansion (Lag Studios) | 2026-12-10, API (appdetails) | Measured; the room counter |
| R26 | Wikimedia Commons | Six photographs of birdcages (Category:Bird cages) | 2026-12-10, API (imageinfo, licence data) | Measured; looked at |
| R27 | Wikimedia Commons | Six photographs of aviaries and bird enclosures (Category:Aviaries) | 2026-12-10, API (imageinfo, licence data) | Measured; looked at |
| R28 | Wikimedia Commons | Five photographs of circus cage and tableau wagons (Category:Circus wagons) | 2026-12-10, API (imageinfo, licence data) | Measured; looked at |
| R29 | Wikimedia Commons | Six photographs of bank vaults (Category:Bank vaults) | 2026-12-10, API (imageinfo, licence data) | Measured; looked at |
| R30 | Wikimedia Commons | Six photographs of safe deposit boxes (Category:Safe deposit boxes and Category:Bank vaults) | 2026-12-10, API (imageinfo, licence data) | Measured; looked at |
| R31 | Wikimedia Commons | Six photographs of old jail cells (Category:Prison cells and Category:Prison cells in the Eastern State Penitentiary) | 2026-12-10, API (imageinfo, licence data) | Measured; looked at |
| R32 | Wikimedia Commons | Six photographs of preserved specimens in jars and tanks (Category:Wet specimens) | 2026-12-10, API (imageinfo, licence data) | Measured; looked at |
| R33 | Wikimedia Commons | Six photographs of live-capture cage traps (Category:Cage traps and Category:Live capture traps) | 2026-12-10, API (imageinfo, licence data) | Measured; looked at |
| R34 | Steam store, app 646570 | Slay the Spire (Mega Crit) | 2026-12-10, API (appdetails) | Measured; the reference game's look |
| R35 | Steam store, app 2379780 | Balatro (its developer) | 2026-12-10, API (appdetails) | Measured; a felt a screen, the score |
| R36 | Steam store, app 1256670 | Library of Ruina (ProjectMoon) | 2026-12-10, API (appdetails) | Measured; looked at |
| R37 | Steam store, app 1102190 | Monster Train (Shiny Shoe) | 2026-12-10, API (appdetails) | Measured; looked at |
| R38 | Steam store, app 718670 | Cultist Simulator (Weather Factory) | 2026-12-10, API (appdetails) | Measured; the table as interface |
| R39 | Steam store, app 861540 | Dicey Dungeons (its developer) | 2026-12-10, API (appdetails) | Measured; a game-show stage |
| R40 | Steam store, app 1811990 | Wildfrost (Deadpan Games, Gaziter) | 2026-12-10, API (appdetails) | Measured; looked at |
| R41 | Steam store, app 1404850 | Luck be a Landlord (TrampolineTales) | 2026-12-10, API (appdetails) | Measured; the rent counter |
| R42 | This repository | `yard/tools/art/check/measure.py` | 2026-12-10, the file at the lane's head | The colour and edge method |
| R43 | This repository | `yard/tools/art/check/rules.ts` and `pixels.ts` | 2026-12-10, the files at the lane's head | Spread, dominant band, the method hash |
| R44 | This repository | `yard/tools/art/check/references.ts` and `record.ts` | 2026-12-10, the files at the lane's head | How the harness records research measures |
| R45 | This repository | `.codex/skills/card-art-director/references/scp-art-direction.md`, the house SCP card game's art direction | 2026-12-10, `git show` at the lane's head | Its palettes; its ban on a mascot tone |
| R46 | This repository | `docs/yard/BRIEF.md` 5.1, the owner at review stop 1 | 2026-12-10, the file | "all of your designs are primarily orange/black" |
| R47 | This repository | `docs/yard/harness/DESIGN.md`, the hue-spread row and L58 | 2026-12-10, the file | How the art check reads references |
| R48 | This repository | `docs/yard/delve/style/packet.md`, delve's kept style | 2026-12-10, the file | Delve's hues |
| R49 | This repository | `yard/tools/art/check/references/four-dollars.json` | 2026-12-10, the file | The first game's covers, kept cast and accepted plates |
| R50 | This repository | `docs/yard/delve/research/look.md` | 2026-12-10, the file | Delve's 43 references |
| R51 | This repository | `yard/harness/stages/T6.draft.md` | 2026-12-10, the file | T6's seats; no treatment led by orange or near-black |
| R52 | This repository | `yard/runs/beast/late-notes.md`, rows LN6 to LN12 | 2026-12-10, the trunk's file | The owner's theme and the send-up's lines |

### The photographs by file name

Each name is the file's title on Wikimedia Commons; the licence is as Commons records it, read through its API on
2026-12-10. The same names are in `references/sources.json`.

| Set | Commons file names |
|---|---|
| R16, television studio sets (6) | BBC TV Studio.jpg (CC BY-SA 4.0); 13 съемочная студия.jpg (CC BY-SA 4.0); 2020 DTV Studio.jpg (CC BY-SA 4.0); Hala Studio 3 mat. Baumschlager Eberle Lustenau.jpg (CC BY-SA 4.0); Estúdio - TV Cultura Montenegro.jpg (CC BY-SA 2.5 br); Debattstudion.jpg (CC BY 3.0) |
| R17, confetti (6) | Confetti on asphalt (Unsplash).jpg (CC0); Coloured 'coriandoli' in the ground.jpg (CC BY-SA 4.0); Confetti (5878997537).jpg (CC BY 2.0); Confetti (5879576562).jpg (CC BY 2.0); Bluesky with confetti.jpg (CC0); Confetti (42959081992).jpg (CC BY 2.0) |
| R26, birdcages (6) | Bird cage - 01.jpg (CC BY-SA 4.0); An old bird cage.jpg (CC BY-SA 4.0); Bird cages of Japan; August 2020.jpg (CC BY 2.0); Vogelkooi, AK-MAK-962.jpg (CC0); Birdcage MET cdi52-121-1.jpg (CC0); Artenara - Museo Casas Cuevas 7 Vogelkäfig.jpg (CC BY-SA 4.0) |
| R27, aviaries (6) | Bird enclosures - QRpedia at Skopje Zoo.JPG (CC BY-SA 4.0); Aussenvoliere.jpg (CC BY-SA 4.0); Flying cage (6780588420).jpg (public domain); Budai Straße 39, Voliere, 2025 Pilisborosjenő.jpg (CC BY-SA 4.0); Free Flight Bird Aviary 2.jpg (CC BY 3.0); Bad Säckingen, Schlosspark — Volieren.JPG (CC BY 2.0 de) |
| R28, circus wagons (5) | Circus cage wagon.jpg (CC BY-SA 4.0); and four public-domain photographs of the John and Mable Ringling Museum's wagons, titled "Animal cage wagon no. 70 ...", "Griffin wagon, replica after Moeller Bros. Wagon Works, 1902 ...", "Lion Tableau bandwagon no. 67, Hagenbeck and Wallace ..." and "Roman Soldier cage wagon no. 71, c. 1900 ...", each title given whole in `sources.json` |
| R29, bank vaults (6) | Bank of Quitman Interior 03.jpg, Bank of Quitman Interior 13.jpg, Porcelanosa Bank Doors.jpg, Knowledge Vault, Bank of Thailand Learning Center, December 2024.jpg, Vidmar Panzertüre1.jpg (CC BY-SA 4.0); WinonaSavingsBankVault.JPG (CC BY-SA 3.0) |
| R30, safe deposit boxes (6) | Ehemalige Länderbank Schließfächer.jpg (CC BY-SA 4.0); Safe Deposit Boxes (5588034454).jpg (CC BY-SA 2.0); Safe Deposit Boxes.png (CC0); Zürich Switzerland-Safe-deposit-boxes-01.jpg (CC BY-SA 3.0); Budapest, Lukács fürdő, régi értékmegőrző.jpg (CC BY-SA 4.0); Tresorraum Deutschland 2.jpg (CC BY-SA 3.0) |
| R31, jail cells (6) | Eastern State Penitentiary - Cell 1..jpg, Eastern State Penitentiary - Cell 2..jpg, Esp-typical-cell-seeminglee.jpg (CC BY-SA 3.0); ESP-cell.jpg, Den Gamle Arrest - Celle.jpg, Spike Island cell.jpg (CC BY-SA 4.0) |
| R32, specimen jars (6) | Deep Sea Specimens from the Discovery Collection.jpg (CC BY 4.0); Especies conservadas en alcohol.jpg (CC BY-SA 4.0); Creepy specimens.jpg (CC BY 2.0); División Herpetología (Anfibios).jpg (CC BY-SA 4.0); "Palembang pufferfish (Pao palembangensis), starry triggerfish ... Lee Kong Chian Natural History Museum, Singapore - 20150808.jpg" (CC BY-SA 4.0); Largefang whiptail.jpg (CC BY-SA 3.0) |
| R33, live traps (6) | 2016-04-05-box trap.jpg, RK 1912 P1790904 Kastenfalle.jpg, RK 1912 P1790906 Kastenfalle.jpg, Bear trap GTNP1.jpg (CC BY-SA 4.0); 高森町の森林に据えられた箱罠.jpg (CC0); Bear traps (6360703145).jpg (CC BY 2.0) |
