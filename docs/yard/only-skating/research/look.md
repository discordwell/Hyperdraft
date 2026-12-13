# only-skating research: the look

2026-12-13. Stage T1 (research) of the game `only-skating`, round 1, the unit `look`. Fifty-two visual references in
six families were measured for hue, chroma and edges with the art check's own `measure.py`, and looked at for light,
line, figures and interface: 28 games from 166 store screenshots, 22 sets of photographs and 2 sets of prints from 116
Wikimedia Commons files [counted]. The list is `references/sources.json`; the measures are `references/references.json`,
written by `references/measure_refs.py` from the list alone [read: docs/yard/only-skating/research/references/measure_refs.py].
It serves LN267 (the fan film's finish on the game's own designs), LN271 and LN272 (a candidate from 1980s British
punk-gothic science fiction and skate-zine ink, with no Games Workshop picture or design copied) and LN258 (skating in
a grim dark far future) [read R62]. It adopts last-train's method, cuts and script [read R58]. Research informs and does
not decide: the style is T6's [read R57].

**Tags.** Every claim carries one. `[read Rn]`: a source states it or a picture shows it (References, at the end).
`[counted]`: measured or counted by `measure_refs.py` or by the family script named, on the population its table
names. `[inferred]`: it follows from the claims it names. `[judged]`: my opinion. These are the architect's four tags
[read R63].

## 1. Findings

1. **The finish, as games sell it, is the barred look.** Four of the five games of the finish are led by orange. The
   five average 55% near-black at mean L* 24, the four orange-led 63% at L* 20; The Callisto Protocol is 78% near-black
   and Scorn 70% [counted]. The owner's barred look is orange on black [read R56]. A finish copied from these games
   would be it [inferred].
2. **Cold light keeps the grit and drops the orange.** Measured picture by picture, Dead Space's teal corridor is led
   by cyan at 34% near-black while its gold-backlit hall is 59% red plus orange; HELLDIVERS 2's blue and azure nights
   are 23% and 28% near-black at chroma 28.4 and 46.6; the arc-welding picture is led by azure while the grinding
   pictures are led by orange (section 5) [counted]. The finish's weight survives when the lamps and the haze are cold
   and the sparks are small [inferred].
3. **The real places of the grim far future are lighter than its games.** The cathedral family is 29% near-black at
   L* 40, against the finish's games at 55% and L* 24 [counted]. Its orange is stone and bone, low in chroma: the
   Sedlec Ossuary is led by orange at chroma 6.9 with 2% red plus orange, and four of its five pictures read grey,
   under 1% saturated [counted]. Concrete blocks and an ironworks under the sky are led by azure: Trellick Tower, the
   Barbican, Völklingen [counted].
4. **Skating's ground is grey concrete under a blue sky.** The bowl is the lightest family and the least orange: 5 of
   10 led by azure, 15% near-black, L* 50, red plus orange 3% [counted]. It is also the least vivid, chroma 10.4
   [counted].
5. **Skate games are warm daylight.** Seven of the nine are led by orange, at 17% red plus orange and L* 39 [counted].
   Their orange is wood, brick and skin in sun, mostly tan and vivid: Tony Hawk's Pro Skater 1 + 2 holds 10 points of
   tan in its 17-point orange band, OlliOlli World 18 points vivid of 28 [counted: `table --orange`]. OlliOlli World is
   the most vivid reference, chroma 31.0, and 46% red plus orange [counted].
6. **The eighties split on where the black goes.** Its prints and stencils are paper-light, L* 56 to 58 at 6% to 24%
   near-black, and three of the five flyers read grey [counted]. Its games put the black under the
   colour: MÖRK BORG Heresy Supreme is led by yellow at 56% near-black and Lorelei and the Laser Eyes by rose at 84%
   [counted]. Return of the Obra Dinn draws in two inks and has no pixel near-black at all: its dark is an olive above
   the line [counted]. Black as line on paper, or black as the ground, is the eighties' fork (Q-look-2) [inferred].
7. **The two candidates measure apart.** The finish's eight references: 48% near-black, L* 29, chroma 14.0, 12.7%
   edges where figures stand; the eighties' nine: 30%, L* 44, chroma 16.1, 24.2% (section 6) [counted]. The finish is
   darker and quieter; the eighties lighter, more vivid and busier [inferred].
8. **The vibrancy band is 6.6 to 22.9.** That is the references' chroma from p10 to p90, with red plus orange at a mean
   of 10% [counted]. The art check fails a cast whose mean chroma leaves the band or whose red plus orange passes the
   mean [read R54]. Six references run above it: Cobalt Core (32.3), OlliOlli World (31.0), HELLDIVERS 2 (27.9), SLUDGE
   LIFE (27.2), Neon White (23.7) and Balatro (23.1) [counted].
9. **Graffiti and concrete are the busiest grounds.** Edges in the figure band: the FDR skatepark 56.3%, the Barbican
   54.0%, the stencils 51.2%, Völklingen 44.3%; the bowl family 29.7% against the skate games' 14.8% [counted]. The
   owner dislikes busy screens [read R57]: the places skating happens are the busy part of the theme [inferred].
10. **Five look directions follow,** none led by orange or near-black, each with its own hue and light: A cold blue
    haze (the finish), B paper and one hot rose (the eighties), C a violet nave, D azure noon in the bowl, and E, the
    step further, acid lime on grey concrete [judged]. A, C and E take a hue their references hold mostly as an accent:
    it leads one of seven references for A and C and none for E [counted: `counts`].

## 2. Method

- **The list.** `references/sources.json`, written by hand, with 52 references, more than the limit
  `research.references` asks [read R65] [counted]: each reference with its family, the directions that cite
  it, its References id, its population, its medium when it is not a game, and its pictures [read: the file].
- **Games.** The store's first six screenshots as listed on 2026-12-13, at full size (`path_full` in the store's public
  `appdetails` API), each pinned by its file name [read: docs/yard/only-skating/research/references/measure_refs.py].
  Where a game lists fewer, all it lists; where a screenshot was passed over, the next one, and the population says so
  [read: the file].
- **Prints and photographs.** Wikimedia Commons files, fetched 1920 px wide or whole where smaller [read:
  docs/yard/only-skating/research/references/measure_refs.py]. A set is one subject, picked by name from the API's
  category listings and file search; flyers, prints and stencils printed on paper count as paintings, and a stencil on
  a wall photographed is a photograph. No file whose title holds a web address was taken, since its title would be one
  in the list [judged].
- **Colour and edges.** The art check's `measure.py`, run unchanged as a subprocess: kind `picture` for colour and the
  edge share at 300 px wide; kind `plate` for the edge share of the whole 1920 x 1080 cover-cropped frame and of rows
  430 to 880, where figures stand [read R53]. Near-black is L* under 20; a pixel is saturated at C* 20 or more and L*
  20 or more; twelve 30-degree hue bands by HSV hue; brown and tan count as orange; chroma is mean C* [read R53]. The
  method hash is `6fb7d8d6992a`, the same as `pixels.ts` computes [counted: the test].
- **Means.** A reference's pictures are weighed alike; the summary weighs references alike, with the quantiles of
  `rules.ts` [read R54] [counted].
- **Cuts.** The orange split, "lit and dark at once", dark and bright pictures, the dark reference at 45% near-black and
  "grey" for a reference with under 1% of its pixels saturated are last-train's and beast's, kept so the games read
  alike [read R58] [judged].
- **Looking.** Each family was laid out as contact sheets, six thumbnails 240 px wide a reference, and each reference
  looked at for light, line, figures and interface [judged: the reader's own look at the sheets].
- **What was not fetched.** No picture made by or for Games Workshop, no screenshot of a Warhammer 40,000 game and no
  frame of the fan film Astartes (the architect's rule 8, D5) [read R63]. No picture of a real person as its subject:
  a screenshot whose subject is an actor's or a professional skater's likeness was passed over, and so were two skate
  games whose every screenshot is one (Not reached) [judged].
- **Fetching.** The store's and Commons' public APIs, pausing between requests; Commons answered with HTTP 429 and
  waits of 15 to 55 seconds, and the script asks it for 50 titles a request [read: the script]. Nothing needed a
  browser. Pictures stay in a cache outside the repository, named by `--cache` or `$ONLY_SKATING_REF_CACHE`; with
  neither the script refuses to run [read: the script].
- **Limits.** Store screenshots are the publisher's picks, so they measure the look a game sells [judged]. The
  eighties family's prints are American flyers of 1982 to 1991, British stencils of 2022 to 2024 and later riso and
  lino prints, not the British punk, science-fiction comic and skate-zine pages of the 1980s, which Commons does not
  hold under a free licence (Not reached) [judged].

## 3. The measures

Printed by `measure_refs.py table`. Shares are of all measured pixels; "Top three" is the share of the saturated
pixels; a reference with under 1% of its pixels saturated is led by no hue and reads "grey". Each row's population is
its pictures as `references/sources.json` lists them: for a game, the store's first six as listed on 2026-12-13 unless
its population says otherwise; for a set, the Commons files under "The pictures by file name" [counted].

| Family | Reference | Pictures | Dominant | Top three of the saturated pixels (%) | Spread | Red + orange | Near-black | Mean L* | Chroma | Edges: picture / plate / band (%) |
|---|---|---|---|---|---|---|---|---|---|---|
| The finish | Photographs of welding and grinding sparks [R1] | 5 Commons | orange | orange 49; azure 31; red 10 | 3.7 (middling) | 17% | 44% | 29 | 18.4 | 23.9 / 13.7 / 18.7 |
| The finish | Photographs of foundry pours [R2] | 5 Commons | orange | orange 72; red 22; yellow 6 | 2.1 (narrow) | 18% | 40% | 34 | 14.5 | 24.0 / 11.1 / 14.9 |
| The finish | Photographs of rocket engine test firings [R3] | 6 Commons | yellow | yellow 45; azure 24; orange 19 | 3.9 (middling) | 4% | 22% | 50 | 10.8 | 34.1 / 21.2 / 21.3 |
| The finish | Dead Space [R4] | 6 store | orange | orange 92; yellow 4; cyan 3 | 1.4 (narrow) | 13% | 50% | 27 | 11.4 | 17.9 / 11.2 / 13.9 |
| The finish | The Callisto Protocol™ [R5] | 6 store | orange | orange 80; red 17; yellow 2 | 1.8 (narrow) | 4% | 78% | 12 | 6.1 | 11.8 / 3.8 / 4.4 |
| The finish | HELLDIVERS™ 2 [R6] | 6 store | blue | blue 29; orange 27; yellow 13 | 6.4 (wide) | 15% | 24% | 40 | 27.9 | 17.2 / 9.0 / 7.8 |
| The finish | DOOM Eternal [R7] | 6 store | orange | orange 66; red 18; yellow 6 | 3.2 (middling) | 21% | 54% | 24 | 16.7 | 27.2 / 10.3 / 11.9 |
| The finish | Scorn [R8] | 6 store | orange | orange 78; red 19; blue 2 | 1.9 (narrow) | 2% | 70% | 16 | 6.4 | 12.0 / 7.1 / 8.4 |
| The eighties | Punk show flyers, 1982 to 1991 [R9] | 5 Commons* | orange | orange 84; azure 10; yellow 4 | 1.8 (narrow) | 16% | 24% | 58 | 16.9 | 46.5 / 27.9 / 27.2 |
| The eighties | Photographs of stencil graffiti in Britain [R10] | 4 Commons | azure | azure 46; rose 29; magenta 10 | 4.1 (middling) | 0% | 6% | 58 | 3.1 | 33.9 / 51.7 / 51.2 |
| The eighties | Risograph and lino prints in two colours [R11] | 4 Commons* | red | red 68; rose 19; blue 4 | 2.8 (narrow) | 19% | 15% | 56 | 17.2 | 31.0 / 21.2 / 25.6 |
| The eighties | Sable [R12] | 6 store | rose | rose 30; orange 29; emerald 13 | 5.1 (middling) | 16% | 13% | 55 | 18.6 | 17.7 / 11.1 / 13.0 |
| The eighties | Return of the Obra Dinn [R13] | 6 store* | grey | none | 0.0 (narrow) | 0% | 0% | 57 | 12.4 | 41.7 / 26.9 / 29.7 |
| The eighties | SLUDGE LIFE [R14] | 6 store | red | red 52; orange 28; yellow 5 | 3.9 (middling) | 45% | 14% | 41 | 27.2 | 18.6 / 7.1 / 9.5 |
| The eighties | MÖRK BORG Heresy Supreme [R15] | 6 store | yellow | yellow 73; red 11; rose 7 | 2.7 (narrow) | 4% | 56% | 30 | 20.8 | 52.4 / 30.4 / 38.9 |
| The eighties | Lorelei and the Laser Eyes [R16] | 6 store | rose | rose 93; red 6; magenta 1 | 1.3 (narrow) | 0% | 84% | 12 | 8.9 | 10.1 / 3.4 / 5.4 |
| The eighties | APE OUT [R17] | 6 store | red | red 63; orange 23; yellow 9 | 2.8 (narrow) | 19% | 54% | 25 | 20.1 | 20.4 / 16.1 / 17.7 |
| The cathedral | Photographs of the Sedlec Ossuary [R18] | 5 Commons | orange | orange 97; azure 2; yellow 1 | 1.2 (narrow) | 2% | 16% | 45 | 6.9 | 34.4 / 14.0 / 14.6 |
| The cathedral | Photographs of Cologne Cathedral's interior [R19] | 6 Commons | orange | orange 89; azure 5; yellow 4 | 1.7 (narrow) | 12% | 55% | 24 | 11.7 | 34.9 / 20.4 / 23.1 |
| The cathedral | Photographs of Amiens Cathedral's nave [R20] | 6 Commons | orange | orange 72; yellow 24; lime 2 | 2.1 (narrow) | 12% | 24% | 38 | 11.4 | 51.7 / 37.9 / 34.6 |
| The cathedral | Photographs of Trellick Tower [R21] | 6 Commons | azure | azure 56; orange 29; yellow 5 | 3.4 (middling) | 11% | 10% | 55 | 16.4 | 39.1 / 26.4 / 29.5 |
| The cathedral | Photographs of the Barbican Estate [R22] | 5 Commons | azure | azure 32; lime 24; green 19 | 5.6 (middling) | 3% | 12% | 49 | 14.5 | 45.7 / 49.8 / 54.0 |
| The cathedral | Photographs of cooling towers in Britain [R23] | 3 Commons | orange | orange 93; red 7; yellow 0 | 1.3 (narrow) | 12% | 15% | 52 | 6.5 | 11.5 / 10.9 / 15.2 |
| The cathedral | Photographs of the Völklingen Ironworks [R24] | 5 Commons | azure | azure 74; red 12; orange 8 | 2.5 (narrow) | 3% | 31% | 39 | 12.0 | 49.4 / 38.7 / 44.3 |
| The cathedral | Photographs of Landschaftspark Duisburg-Nord at night [R25] | 5 Commons | orange | orange 66; red 10; blue 10 | 3.3 (middling) | 12% | 67% | 20 | 15.2 | 18.0 / 14.8 / 18.7 |
| The bowl | Photographs of concrete skateparks in England [R26] | 4 Commons | yellow | yellow 33; lime 28; azure 25 | 4.9 (middling) | 1% | 8% | 58 | 7.8 | 21.9 / 31.0 / 29.2 |
| The bowl | Photographs of half-pipes and vert ramps in Britain [R27] | 5 Commons* | azure | azure 39; lime 27; orange 23 | 4.0 (middling) | 8% | 15% | 52 | 17.1 | 33.7 / 37.3 / 36.8 |
| The bowl | Photographs of concrete flood channels in Los Angeles [R28] | 5 Commons | azure | azure 58; yellow 21; orange 20 | 2.8 (narrow) | 2% | 9% | 56 | 7.4 | 27.6 / 20.9 / 19.7 |
| The bowl | Photographs of the Venice Beach skatepark [R29] | 6 Commons* | blue | blue 46; azure 31; orange 19 | 3.3 (middling) | 4% | 12% | 56 | 12.2 | 24.6 / 15.5 / 19.7 |
| The bowl | Photographs of the Burnside skatepark under a bridge in Portland [R30] | 6 Commons | azure | azure 55; yellow 15; red 10 | 4.3 (middling) | 1% | 17% | 46 | 5.8 | 23.5 / 16.1 / 14.1 |
| The bowl | Photographs of a DIY skate bowl in Tampere [R31] | 3 Commons | azure | azure 47; red 18; orange 17 | 4.8 (middling) | 6% | 9% | 50 | 12.0 | 43.8 / 42.4 / 42.3 |
| The bowl | A photograph of the South Bank undercroft in London [R32] | 1 Commons | red | red 33; azure 23; rose 12 | 6.8 (wide) | 5% | 9% | 44 | 9.3 | 36.9 / 32.7 / 45.1 |
| The bowl | Photographs of the FDR skatepark under a highway in Philadelphia [R33] | 6 Commons | orange | orange 38; yellow 35; lime 12 | 4.4 (middling) | 5% | 36% | 35 | 11.7 | 32.5 / 48.2 / 56.3 |
| The bowl | Photographs of skateparks at night [R34] | 4 Commons* | yellow | yellow 34; orange 30; red 12 | 5.7 (middling) | 1% | 26% | 43 | 7.9 | 23.0 / 7.8 / 8.0 |
| The bowl | Photographs of empty swimming pools [R35] | 6 Commons* | azure | azure 84; yellow 7; lime 4 | 2.0 (narrow) | 1% | 9% | 55 | 12.7 | 27.2 / 22.4 / 26.1 |
| The skate game | Tony Hawk's™ Pro Skater™ 1 + 2 [R36] | 6 store | orange | orange 76; red 14; azure 7 | 2.2 (narrow) | 21% | 24% | 42 | 15.6 | 25.9 / 11.7 / 10.5 |
| The skate game | Skate Story [R37] | 6 store | red | red 59; cyan 21; azure 7 | 3.8 (middling) | 4% | 62% | 19 | 7.7 | 20.4 / 14.8 / 24.6 |
| The skate game | OlliOlli World [R38] | 6 store | orange | orange 39; red 24; azure 14 | 4.7 (middling) | 46% | 1% | 73 | 31.0 | 20.6 / 8.7 / 12.0 |
| The skate game | Session: Skate Sim [R39] | 6 store | orange | orange 42; yellow 41; red 7 | 3.5 (middling) | 6% | 34% | 37 | 10.2 | 31.9 / 15.0 / 17.6 |
| The skate game | Jet Set Radio [R40] | 6 store* | orange | orange 61; yellow 9; red 9 | 4.0 (middling) | 14% | 54% | 24 | 14.5 | 28.9 / 11.9 / 11.7 |
| The skate game | SkateBIRD [R41] | 6 store | orange | orange 73; rose 18; red 3 | 2.6 (narrow) | 21% | 21% | 42 | 17.1 | 14.6 / 2.4 / 2.1 |
| The skate game | Rollerdrome [R42] | 6 store | orange | orange 44; red 38; blue 16 | 3.2 (middling) | 27% | 16% | 45 | 16.5 | 23.1 / 13.9 / 15.7 |
| The skate game | Bomb Rush Cyberfunk [R43] | 6 store | cyan | cyan 21; yellow 18; green 13 | 7.9 (wide) | 7% | 32% | 38 | 20.1 | 38.4 / 18.6 / 22.4 |
| The skate game | skate. [R44] | 5 store | orange | orange 54; azure 32; red 6 | 3.2 (middling) | 8% | 34% | 34 | 10.5 | 26.0 / 13.0 / 17.0 |
| The table | Slay the Spire [R45] | 6 store | red | red 34; orange 22; yellow 11 | 6.7 (wide) | 6% | 54% | 23 | 11.5 | 25.9 / 8.6 / 9.2 |
| The table | Slay the Spire 2 [R46] | 6 store | rose | rose 35; azure 29; cyan 9 | 6.2 (wide) | 4% | 58% | 22 | 18.6 | 22.0 / 7.4 / 8.3 |
| The table | Balatro [R47] | 6 store | yellow | yellow 19; violet 18; emerald 17 | 7.5 (wide) | 11% | 15% | 50 | 23.1 | 38.1 / 13.7 / 14.0 |
| The table | Monster Train 2 [R48] | 6 store | orange | orange 39; azure 19; red 12 | 6.3 (wide) | 10% | 55% | 25 | 13.5 | 41.4 / 17.0 / 16.3 |
| The table | Inscryption [R49] | 6 store | orange | orange 49; yellow 34; lime 8 | 3.5 (middling) | 9% | 81% | 10 | 12.2 | 15.9 / 5.0 / 6.0 |
| The table | Cobalt Core [R50] | 6 store | azure | azure 33; blue 22; rose 22 | 5.8 (middling) | 2% | 73% | 18 | 32.3 | 29.5 / 10.5 / 9.6 |
| The table | Fights in Tight Spaces [R51] | 6 store | red | red 76; orange 10; emerald 7 | 2.5 (narrow) | 4% | 9% | 65 | 3.5 | 21.1 / 7.3 / 7.0 |
| The table | Neon White [R52] | 5 store* | violet | violet 36; azure 30; cyan 13 | 5.5 (middling) | 1% | 22% | 46 | 23.7 | 37.2 / 17.6 / 19.1 |

Over the 52 references, each weighed alike: red plus orange 10% (median 6%, p10 to p90 1% to 20%); chroma 14.2 (p10 to p90 6.6 to 22.9); near-black 32%; edges in the figure band 20.6% (p10 to p90 7.8% to 42.0%) [counted].

A * after the picture count: at least one picture is enlarged by more than 5% to cover 1920 x 1080, so its plate and band edges read low [counted].

**The hue groups**, as a share of all pixels, printed by `measure_refs.py hues` [counted]:

| Family | Reference | yellow | lime | green + emerald | cyan + azure | violet | magenta + rose | red + orange |
|---|---|---|---|---|---|---|---|---|
| The finish | Photographs of welding and grinding sparks [R1] | 0 | 0 | 0 | 11 | 0 | 1 | 17 |
| The finish | Photographs of foundry pours [R2] | 1 | 0 | 0 | 0 | 0 | 0 | 18 |
| The finish | Photographs of rocket engine test firings [R3] | 8 | 1 | 0 | 4 | 0 | 0 | 4 |
| The finish | Dead Space [R4] | 1 | 0 | 0 | 0 | 0 | 0 | 13 |
| The finish | The Callisto Protocol™ [R5] | 0 | 0 | 0 | 0 | 0 | 0 | 4 |
| The finish | HELLDIVERS™ 2 [R6] | 7 | 4 | 1 | 7 | 2 | 4 | 15 |
| The finish | DOOM Eternal [R7] | 2 | 0 | 0 | 0 | 1 | 0 | 21 |
| The finish | Scorn [R8] | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| The eighties | Punk show flyers, 1982 to 1991 [R9] | 1 | 0 | 0 | 2 | 0 | 0 | 16 |
| The eighties | Photographs of stencil graffiti in Britain [R10] | 0 | 0 | 0 | 1 | 0 | 0 | 0 |
| The eighties | Risograph and lino prints in two colours [R11] | 0 | 0 | 0 | 0 | 1 | 6 | 19 |
| The eighties | Sable [R12] | 1 | 0 | 5 | 5 | 0 | 11 | 16 |
| The eighties | Return of the Obra Dinn [R13] | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| The eighties | SLUDGE LIFE [R14] | 3 | 2 | 3 | 2 | 0 | 0 | 45 |
| The eighties | MÖRK BORG Heresy Supreme [R15] | 20 | 0 | 1 | 0 | 0 | 2 | 4 |
| The eighties | Lorelei and the Laser Eyes [R16] | 0 | 0 | 0 | 0 | 0 | 5 | 0 |
| The eighties | APE OUT [R17] | 2 | 0 | 0 | 0 | 0 | 0 | 19 |
| The cathedral | Photographs of the Sedlec Ossuary [R18] | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| The cathedral | Photographs of Cologne Cathedral's interior [R19] | 1 | 0 | 0 | 1 | 0 | 0 | 12 |
| The cathedral | Photographs of Amiens Cathedral's nave [R20] | 4 | 0 | 0 | 0 | 0 | 0 | 12 |
| The cathedral | Photographs of Trellick Tower [R21] | 2 | 1 | 0 | 21 | 0 | 0 | 11 |
| The cathedral | Photographs of the Barbican Estate [R22] | 2 | 6 | 5 | 8 | 0 | 0 | 3 |
| The cathedral | Photographs of cooling towers in Britain [R23] | 0 | 0 | 0 | 0 | 0 | 0 | 12 |
| The cathedral | Photographs of the Völklingen Ironworks [R24] | 0 | 0 | 0 | 13 | 0 | 0 | 3 |
| The cathedral | Photographs of Landschaftspark Duisburg-Nord at night [R25] | 0 | 0 | 0 | 1 | 1 | 0 | 12 |
| The bowl | Photographs of concrete skateparks in England [R26] | 3 | 3 | 0 | 3 | 0 | 0 | 1 |
| The bowl | Photographs of half-pipes and vert ramps in Britain [R27] | 3 | 9 | 0 | 14 | 0 | 0 | 8 |
| The bowl | Photographs of concrete flood channels in Los Angeles [R28] | 2 | 0 | 0 | 4 | 0 | 0 | 2 |
| The bowl | Photographs of the Venice Beach skatepark [R29] | 1 | 0 | 0 | 6 | 0 | 0 | 4 |
| The bowl | Photographs of the Burnside skatepark under a bridge in Portland [R30] | 0 | 0 | 0 | 2 | 0 | 0 | 1 |
| The bowl | Photographs of a DIY skate bowl in Tampere [R31] | 1 | 0 | 0 | 9 | 0 | 0 | 6 |
| The bowl | A photograph of the South Bank undercroft in London [R32] | 1 | 0 | 0 | 4 | 0 | 2 | 5 |
| The bowl | Photographs of the FDR skatepark under a highway in Philadelphia [R33] | 4 | 1 | 0 | 0 | 0 | 0 | 5 |
| The bowl | Photographs of skateparks at night [R34] | 1 | 0 | 0 | 0 | 0 | 0 | 1 |
| The bowl | Photographs of empty swimming pools [R35] | 2 | 1 | 0 | 20 | 0 | 0 | 1 |
| The skate game | Tony Hawk's™ Pro Skater™ 1 + 2 [R36] | 0 | 0 | 0 | 2 | 0 | 0 | 21 |
| The skate game | Skate Story [R37] | 0 | 0 | 0 | 2 | 0 | 0 | 4 |
| The skate game | OlliOlli World [R38] | 6 | 0 | 1 | 18 | 0 | 0 | 46 |
| The skate game | Session: Skate Sim [R39] | 5 | 1 | 0 | 0 | 0 | 0 | 6 |
| The skate game | Jet Set Radio [R40] | 2 | 1 | 0 | 2 | 0 | 0 | 14 |
| The skate game | SkateBIRD [R41] | 0 | 0 | 1 | 1 | 0 | 5 | 21 |
| The skate game | Rollerdrome [R42] | 0 | 0 | 0 | 1 | 0 | 0 | 27 |
| The skate game | Bomb Rush Cyberfunk [R43] | 6 | 2 | 8 | 12 | 0 | 0 | 7 |
| The skate game | skate. [R44] | 1 | 0 | 0 | 4 | 0 | 0 | 8 |
| The table | Slay the Spire [R45] | 1 | 0 | 0 | 2 | 0 | 0 | 6 |
| The table | Slay the Spire 2 [R46] | 1 | 0 | 1 | 10 | 1 | 11 | 4 |
| The table | Balatro [R47] | 9 | 0 | 9 | 8 | 9 | 1 | 11 |
| The table | Monster Train 2 [R48] | 2 | 0 | 1 | 6 | 0 | 0 | 10 |
| The table | Inscryption [R49] | 6 | 1 | 1 | 1 | 0 | 0 | 9 |
| The table | Cobalt Core [R50] | 0 | 0 | 0 | 8 | 2 | 5 | 2 |
| The table | Fights in Tight Spaces [R51] | 0 | 0 | 0 | 0 | 0 | 0 | 4 |
| The table | Neon White [R52] | 1 | 0 | 0 | 16 | 13 | 3 | 1 |

**Where the orange comes from** [counted: `measure_refs.py table --orange`, points of all pixels]. In the finish's
games it is brown and tan: DOOM Eternal 8 brown and 5 tan of 16, HELLDIVERS 2 8 and 6 of 15. In the naves and the
cooling towers it is brown stone in lamp light: Cologne 9 of 12, Amiens 8 of 12, the towers 10 of 11. Vivid orange is
fire and sun: the foundry pours 7 of 14, the sparks 6 of 14, OlliOlli World 18 of 28, the one yellow punk flyer that
gives its family 15 of 16 [counted].

## 4. The references, looked at

Caption for every table in this section: each row gives the light, the line, how figures are made and where the
interface sits, as the reference's pictures show them [read Rn, words mine]; palette words come from the measures
above [counted].

### The finish

| Reference | Light | Line | Figures | Interface |
|---|---|---|---|---|
| Welding and grinding sparks [R1] | A white-blue arc in the dark; fans of orange sparks off grinders; one pink-lit plate | Photograph | Hands, masks and gloves; no face | None |
| Foundry pours [R2] | A pour of white-orange iron; a converter's shower of sparks; two grey foundry halls under skylights | Photograph | Small figures in heat suits | None |
| Rocket engine test firings [R3] | White steam under a blue sky; an engine's white plume and violet shock light in a dark stand | Photograph | Test stands, steel towers | None |
| Dead Space [R4] | Teal fog and white work lamps in a derelict ship; one hall of gold backlight through steam; one blue-black void | Photoreal 3D | An engineer in segmented armour, his health a strip of lights down his back; limbs of flesh in the dark | None but the lights on the suit |
| The Callisto Protocol [R5] | Black steel and wet rock, one cold lamp; red flesh; a teal corridor in haze | Photoreal 3D | A prisoner in an orange jumpsuit seen from behind; flayed mutants close to the camera | A lit ring in the neck |
| HELLDIVERS 2 [R6] | Violet and blue alien nights with white beams; gold haze through trees; a pale green plain | Photoreal 3D | Caped soldiers in visored helmets against bugs and walkers | Small capture labels only |
| DOOM Eternal [R7] | Fire and red light in ruined gothic machinery; one cold teal ship interior | Photoreal 3D, saturated | A green-armoured fighter; demons in flame and gore | A red warning screen in one |
| Scorn [R8] | Grey-green fog; one violet sky over a tower of bone | Photoreal 3D | Halls grown of bone and flesh; a hand in an organic machine | None |

### The eighties

| Reference | Light | Line | Figures | Interface |
|---|---|---|---|---|
| Punk show flyers, 1982 to 1991 [R9] | Black ink on white or tan paper; one flyer solid orange-yellow; one pasted on a pole in the street | Photocopy, hand lettering, cut-up type, drawn figures | A drawn figure in a chair; spatters; a knot emblem | The flyer is all lettering |
| Stencil graffiti in Britain [R10] | Daylight on white and grey walls | Sprayed stencil, one or two colours | A chimp with a sign, a typewriter, a sitting child, a cartoon face | None |
| Riso and lino prints [R11] | Paper white; one print red and black | Two-colour print; linocut | A dinosaur with a flag, shapes in pink and red | Printed lettering on one |
| Sable [R12] | Flat daylight, pale green, peach and pink; one dark hall with a cyan line | Thin black outline, flat fills, no shading | A small masked rider; a hoverbike; huge ruins | None |
| Return of the Obra Dinn [R13] | Two tones, dark olive and pale white | One-bit dither, hard outline | A ship's decks; a frozen scene of sailors in fine line | A ledger page; a title card |
| SLUDGE LIFE [R14] | Flat pink, red and teal through a fish-eye lens | Low-poly, flat colour | Big-eyed cartoon townsfolk; graffiti tags | One subtitle line |
| MÖRK BORG Heresy Supreme [R15] | Black ground with acid yellow; pink splashes; one green swamp | Scratched ink, cut type | Skulls, side-on figures, a skeletal throng | Character pages set as a zine; small round icons |
| Lorelei and the Laser Eyes [R16] | Grey and black monochrome; one hot magenta | Photoreal 3D, desaturated | A woman in a baroque manor; a man with a gun | None |
| APE OUT [R17] | Muted teal, grey and black grounds; red and orange splash | Flat cut-paper shapes from above | A purple ape; small guards | None |

### The cathedral

| Reference | Light | Line | Figures | Interface |
|---|---|---|---|---|
| Sedlec Ossuary [R18] | Pale daylight on white walls; bone in grey and tan | Photograph | Skulls and bones built into a chandelier, a coat of arms, garlands and pyramids | None |
| Cologne Cathedral's interior [R19] | Tungsten lamps on brown stone; blue and gold glass; candles in the dark | Photograph | Piers and vaults from below; small visitors | None |
| Amiens Cathedral's nave [R20] | Daylight through clerestory windows onto pale stone | Photograph, wide | The nave's height; vaults; rows of chairs | None |
| Trellick Tower [R21] | Bright sky; tan concrete in sun | Photograph | A slab block and its separate lift tower joined by bridges | The building's name over the door |
| The Barbican Estate [R22] | Overcast and sun on board-marked concrete; a green lake | Photograph | Towers, walkways, a planted pool | None |
| Cooling towers in Britain [R23] | Grey sky; rust-brown towers; one chimney in black and white | Photograph | Hyperboloid towers over trees | None |
| Völklingen Ironworks [R24] | Blue sky over rusted steel; one night of red floodlight | Photograph, wide angle | Blast furnaces, stairs, pipes, cowpers | None |
| Duisburg-Nord at night [R25] | Orange dusk through a wheel; a furnace street in violet; fans lit blue on black | Photograph | A winding wheel, furnace walls, ventilation fans | None |

### The bowl

| Reference | Light | Line | Figures | Interface |
|---|---|---|---|---|
| Concrete skateparks in England [R26] | Overcast and pale sun; grey concrete; grass | Photograph | Banks, ledges, quarter pipes, a bowl | None |
| Half-pipes and vert ramps in Britain [R27] | Blue sky; birch-ply ramps; one vert ramp with a crowd | Photograph | Ramps, a scaffold frame, a graffiti mini ramp in a park | Sponsor banners at an event |
| Concrete flood channels in Los Angeles [R28] | Hard sun on sloped concrete walls; one 1937 photograph of the work | Photograph | Channels, a bike path, a bridge | A typed caption on the old print |
| The Venice Beach skatepark [R29] | Blue sky and palms; one sunset; one grey day | Photograph | Bowls and snake runs by the sea; a silhouetted skater in the air | None |
| The Burnside skatepark [R30] | Grey daylight under a bridge's steel | Photograph, wide | Poured bowls round the bridge piers; a full-pipe | None |
| A DIY skate bowl in Tampere [R31] | Blue sky; brick | Photograph | A hand-poured bowl covered in graffiti | None |
| The South Bank undercroft [R32] | Dim daylight under a concrete deck | Photograph | Banks and walls solid with graffiti | None |
| The FDR skatepark [R33] | Daylight in the dark under a highway; trees beyond | Photograph | Poured banks and bowls between graffiti-covered piers; small skaters | None |
| Skateparks at night [R34] | White floodlights on grey concrete | Photograph | Bowls, a full-pipe, rails; small riders with long shadows | None |
| Empty swimming pools [R35] | Hard sun on blue paint; one black-and-white pool of 1979 | Photograph | Drained pools, steps, ladders, a motel's ruin | None |

### The skate game

| Reference | Light | Line | Figures | Interface |
|---|---|---|---|---|
| Tony Hawk's Pro Skater 1 + 2 [R36] | Warm daylight through warehouse windows; blue sky over a rail | Photoreal 3D | Small skaters in mid-trick; ramps, rails, a loop | None in these pictures |
| Skate Story [R37] | Black water, a huge red moon, pink crystal, one cyan bowl | Rendered 3D, motion blur | A skater of cracked glass on a board | None |
| OlliOlli World [R38] | Bright flat daylight; coral, cream and sky blue | Rounded cartoon 3D, side-on | Chunky skaters; giant letters and bananas | A character editor; a speech bubble |
| Session: Skate Sim [R39] | Daylight and dusk at street spots; one gold sunset | Photoreal 3D | Skaters at stairs, ledges and benches; one in silhouette | None |
| Jet Set Radio [R40] | Bright cartoon daylight; one night street | Cel-shaded, thick black outline | Inline skaters with spray cans; police | A health bar, a score and a countdown at the top |
| SkateBIRD [R41] | Warm indoor light; one grey sky | Rounded 3D | Small birds on fingerboards; ramps of books and boxes | Small trick labels |
| Rollerdrome [R42] | Pale daylight on concrete and snow; red rock | Fine ink outline over flat colour | A skater in red flipping and shooting; armoured guards | A few small icons |
| Bomb Rush Cyberfunk [R43] | Saturated cyan, yellow and green city; one night | Cel-shaded, speed lines | Riders and their crews; police in black | A trick-combo count at the bottom; a heat meter |
| skate. [R44] | Overcast city daylight; a sunny rooftop | Photoreal 3D | Skaters on rails, stairs and a cable car | None |

### The table

| Reference | Light | Line | Figures | Interface |
|---|---|---|---|---|
| Slay the Spire [R45] | Painted dark dungeons; a green event room | Painted 2D, outlined | One hero, large monsters | Cards fanned along the bottom; intents over enemies; a card grid |
| Slay the Spire 2 [R46] | A green forest, a magenta hall, a blue cave | Painted 2D, thick soft outline | A hero and monsters; a skeletal merchant | Cards fanned along the bottom |
| Balatro [R47] | Flat; a different swirling felt each screen | Pixel cards under a screen filter | Jokers on cards | A score panel at the left |
| Monster Train 2 [R48] | Fire-lit iron; a gold town | Painted 2D | Units on three stacked floors | Cards along the bottom in gold frames |
| Inscryption [R49] | Candles in a black cabin; a green-lit board | Painted 3D, pixel cards | Carved figurines; eyes in the dark; a cuckoo clock | The cards on the table |
| Cobalt Core [R50] | Flat saturated red, blue or violet starfields | Pixel art | Two ships in one lane; animal crew | Cards along the bottom; a number under each column |
| Fights in Tight Spaces [R51] | Flat white and grey rooms | Low-poly 3D, graphic | Faceless figures in black and red | A grid; cards and a combo count along the bottom |
| Neon White [R52] | White marble under blue sky; violet halls | Cel-shaded 3D, first person | One card held at the lower right; anime portraits | A card and its count at the lower right |

## 5. Grim without orange on black

The theme's gothic dark, rust and fire pull toward the owner's barred look (finding 1). Caption for the table: each
picture of the references that carry grit and dread, measured alone, printed by `measure_refs.py pictures`; the table
in section 3 gives each set's means [counted].

| Reference | Picture | Dominant | Red + orange | Near-black | Saturated | Mean L* | Chroma |
|---|---|---|---|---|---|---|---|
| Dead Space [R4] | ss_b4b02766 | grey | 0% | 62% | 0% | 21 | 5.9 |
| Dead Space [R4] | ss_179cb4f8 | orange | 17% | 23% | 20% | 36 | 13.6 |
| Dead Space [R4] | ss_06f8cc8a | orange | 59% | 34% | 59% | 38 | 26.6 |
| Dead Space [R4] | ss_a7a0bceb | cyan | 0% | 34% | 2% | 33 | 13.0 |
| Dead Space [R4] | ss_97376813 | orange | 1% | 56% | 1% | 24 | 5.2 |
| Dead Space [R4] | ss_ac858a04 | grey | 0% | 88% | 0% | 8 | 4.2 |
| HELLDIVERS™ 2 [R6] | ss_aed08979 | magenta | 0% | 62% | 35% | 16 | 29.7 |
| HELLDIVERS™ 2 [R6] | ss_71ef7c65 | blue | 0% | 23% | 70% | 42 | 28.4 |
| HELLDIVERS™ 2 [R6] | ss_6c8b61a7 | azure | 0% | 28% | 72% | 31 | 46.6 |
| HELLDIVERS™ 2 [R6] | ss_0c79f56f | orange | 47% | 7% | 61% | 48 | 21.1 |
| HELLDIVERS™ 2 [R6] | ss_33e684e9 | orange | 43% | 24% | 53% | 40 | 21.5 |
| HELLDIVERS™ 2 [R6] | ss_8949ed7d | lime | 1% | 2% | 52% | 65 | 20.5 |
| Photographs of welding and grinding sparks [R1] | Welding Sparks (3843951412).jpg | red | 11% | 53% | 17% | 21 | 18.4 |
| Photographs of welding and grinding sparks [R1] | Grinding the sparks.jpg | orange | 36% | 40% | 47% | 36 | 23.6 |
| Photographs of welding and grinding sparks [R1] | Metal sparks.jpg | orange | 7% | 48% | 7% | 25 | 10.4 |
| Photographs of welding and grinding sparks [R1] | Making sparks for parts (8625884).jpg | azure | 0% | 35% | 42% | 35 | 20.1 |
| Photographs of welding and grinding sparks [R1] | Grinding Sparks - Kolkata 2011-11-26 7427.JPG | orange | 31% | 43% | 32% | 27 | 19.6 |
| Photographs of the Völklingen Ironworks [R24] | UNESCO-Weltkulturerbe Völklinger Hütte 01.jpg | grey | 0% | 15% | 0% | 42 | 5.5 |
| Photographs of the Völklingen Ironworks [R24] | UNESCO-Weltkulturerbe Völklinger Hütte 03.jpg | azure | 1% | 30% | 24% | 42 | 13.3 |
| Photographs of the Völklingen Ironworks [R24] | UNESCO-Weltkulturerbe Völklinger Hütte 05.jpg | grey | 0% | 9% | 0% | 53 | 5.0 |
| Photographs of the Völklingen Ironworks [R24] | 2024-10-04-Völklinger Hütte-0010.jpg | red | 15% | 79% | 17% | 15 | 16.3 |
| Photographs of the Völklingen Ironworks [R24] | Hochofengruppe Völklinger Hütte.jpg | azure | 1% | 21% | 46% | 45 | 19.9 |
| Photographs of Landschaftspark Duisburg-Nord at night [R25] | Duisburg, Landschaftspark Duisburg-Nord, Hochofen 5 -- 2024 -- 4243-7.jpg | orange | 19% | 56% | 20% | 28 | 11.8 |
| Photographs of Landschaftspark Duisburg-Nord at night [R25] | Duisburg, Landschaftspark Duisburg-Nord, Hochofen 5 -- 2024 -- 4263-7.jpg | orange | 37% | 41% | 39% | 39 | 20.7 |
| Photographs of Landschaftspark Duisburg-Nord at night [R25] | Duisburg, Landschaftspark Duisburg-Nord, Hochofenstraße -- 2025 -- 7456.jpg | violet | 3% | 57% | 6% | 21 | 10.7 |
| Photographs of Landschaftspark Duisburg-Nord at night [R25] | Duisburg, Landschaftspark Duisburg-Nord, Winderhitzer -- 2025 -- 7404.jpg | grey | 0% | 95% | 0% | 3 | 4.1 |
| Photographs of Landschaftspark Duisburg-Nord at night [R25] | Kühlwerk im Landschaftspark Duisburg Nord.jpg | blue | 0% | 86% | 12% | 9 | 28.4 |
| Photographs of the Sedlec Ossuary [R18] | Interior of Sedlec Ossuary IMG 3335.JPG | grey | 0% | 10% | 0% | 47 | 3.9 |
| Photographs of the Sedlec Ossuary [R18] | Interior of Sedlec Ossuary IMG 3344.JPG | orange | 8% | 14% | 8% | 42 | 14.2 |
| Photographs of the Sedlec Ossuary [R18] | Interior of Sedlec Ossuary IMG 3351.JPG | grey | 0% | 27% | 0% | 36 | 4.5 |
| Photographs of the Sedlec Ossuary [R18] | Bones and skulls in Sedlec Ossuary 01.jpg | grey | 0% | 19% | 0% | 49 | 4.4 |
| Photographs of the Sedlec Ossuary [R18] | Beinhaus Kutná Hora 1.jpg | grey | 0% | 10% | 0% | 52 | 7.3 |
| Skate Story [R37] | ss_8bd0497e | red | 17% | 62% | 18% | 19 | 12.0 |
| Skate Story [R37] | ss_aa61ec52 | red | 1% | 51% | 2% | 21 | 5.0 |
| Skate Story [R37] | ss_b9975ddf | cyan | 0% | 7% | 10% | 44 | 15.0 |
| Skate Story [R37] | ss_5e04cb99 | blue | 0% | 70% | 2% | 17 | 4.3 |
| Skate Story [R37] | ss_78bba3ab | red | 2% | 91% | 2% | 7 | 3.6 |
| Skate Story [R37] | ss_5bfc920d | red | 2% | 93% | 3% | 7 | 6.1 |
| Photographs of the FDR skatepark under a highway in Philadelphia [R33] | FDR Park Skatepark 1.jpg | yellow | 10% | 35% | 22% | 38 | 14.9 |
| Photographs of the FDR skatepark under a highway in Philadelphia [R33] | FDR Park Skatepark 2.jpg | yellow | 3% | 49% | 8% | 36 | 9.9 |
| Photographs of the FDR skatepark under a highway in Philadelphia [R33] | FDR Park Skatepark 3.jpg | orange | 6% | 9% | 12% | 33 | 15.3 |
| Photographs of the FDR skatepark under a highway in Philadelphia [R33] | FDR Park Skatepark 4.jpg | yellow | 1% | 51% | 5% | 31 | 10.6 |
| Photographs of the FDR skatepark under a highway in Philadelphia [R33] | FDR Park Skatepark 5.jpg | orange | 6% | 9% | 10% | 43 | 10.8 |
| Photographs of the FDR skatepark under a highway in Philadelphia [R33] | FDR Park Skatepark 6.jpg | yellow | 2% | 60% | 4% | 31 | 8.4 |
| Photographs of skateparks at night [R34] | Louisville Skatepark-night-2002.jpg | yellow | 0% | 45% | 1% | 33 | 5.7 |
| Photographs of skateparks at night [R34] | LouisvilleExtremePark.jpg | orange | 2% | 24% | 2% | 51 | 11.9 |
| Photographs of skateparks at night [R34] | Skatepark Alajuela por la noche.jpg | yellow | 4% | 19% | 9% | 44 | 9.2 |
| Photographs of skateparks at night [R34] | Tehran Abo Atash Skatepark.jpg | violet | 0% | 15% | 1% | 46 | 4.8 |

Caption for this list: the readings of the table above; what each picture shows is read from it [read Rn, words mine].

- **Cold lamps keep the dark coloured.** HELLDIVERS 2's blue and azure nights are 23% and 28% near-black at chroma
  28.4 and 46.6, with no red or orange; Dead Space's teal corridor is cyan-led at 34%; the arc-welding picture
  azure-led at 35%; Skate Story's cyan bowl 7% at L* 44 [counted] [read R6, R4, R1, R37].
- **Warm lamps make the same places orange.** Dead Space's gold-backlit hall is 59% red plus orange; the grinding
  pictures 31% and 36%; Duisburg's furnace at dusk 37% [counted] [read R4, R1, R25].
- **A black sky wins whatever the lamp.** Duisburg's fans lit blue are 86% near-black, its furnace heaters 95%, the
  Völklingen works under red floodlight 79%, Dead Space's void 88% [counted] [read R25, R24, R4].
- **Dread in daylight.** The Sedlec Ossuary's bone garlands and chandelier read grey at 10% to 27% near-black, four
  of its five pictures under 1% saturated; the Völklingen furnaces under a blue sky grey or azure at 9% to 30% [counted] [read R18, R24].
- **Under the bridge.** The FDR skatepark's undercroft is 9% to 60% near-black, the most where the deck shades it, led
  by yellow and orange at 1% to 10% red plus orange; the skateparks at night under white floodlight 15% to 45% at under 5% [counted] [read
  R33, R34].
- **What this suggests.** Grit and dread hold without orange on black when the lamps are cold, the haze is lit and the
  sky is not black; fire stays as sparks, the smallest hot thing on the screen [inferred from the readings above]. The
  near-black then comes from silhouettes, never from the sky [judged].

## 6. The two candidates measured

Caption for the table: each family's means over its references, each weighed alike, read from the `mean` field of
each reference in `references.json` (hue spread is the mean of the references' `spread`; the top three are the
family's mean bands as a share of their sum; a family is split into its games and its Commons sets where it holds
both) [counted].

| Family | References | Hue spread (mean of references) | Chroma | Saturated | Near-black | Mean L* | Red + orange | Edges in the figure band | Top three of the family's saturated pixels (%) |
|---|---|---|---|---|---|---|---|---|---|
| The finish | 8 | 3.1 | 14.0 | 21% | 48% | 29 | 12% | 12.7% | orange 48; azure 12; yellow 12 |
| The finish: games | 5 | 2.9 | 13.7 | 20% | 55% | 24 | 11% | 9.3% | orange 48; blue 17; yellow 9 |
| The finish: prints and photographs | 3 | 3.2 | 14.6 | 22% | 35% | 38 | 13% | 18.3% | orange 47; azure 20; yellow 15 |
| The eighties | 9 | 2.7 | 16.1 | 22% | 30% | 44 | 13% | 24.2% | red 35; orange 25; yellow 13 |
| The eighties: games | 6 | 2.6 | 18.0 | 25% | 37% | 37 | 14% | 19.0% | red 34; orange 22; yellow 17 |
| The eighties: prints and photographs | 3 | 2.9 | 12.4 | 16% | 15% | 58 | 12% | 34.7% | red 39; orange 36; rose 12 |
| The cathedral | 8 | 2.6 | 11.8 | 17% | 29% | 40 | 8% | 29.3% | orange 45; azure 31; yellow 6 |
| The bowl | 10 | 4.3 | 10.4 | 14% | 15% | 50 | 3% | 29.7% | azure 42; orange 17; yellow 12 |
| The skate game | 9 | 3.9 | 15.9 | 27% | 31% | 39 | 17% | 14.8% | orange 45; red 18; azure 10 |
| The table | 8 | 5.5 | 17.3 | 24% | 46% | 32 | 6% | 11.2% | azure 21; orange 14; violet 13 |

Caption for this list: what the table shows [counted], and what follows [inferred, where said].

- **Light.** The finish is the darkest family, 48% near-black at L* 29, ahead of the table's 46%; its games 55% at L*
  24 [counted].
  The eighties sit at 30% and L* 44; its prints and photographs 15% at L* 58 [counted].
- **Colour.** The eighties are the more vivid, chroma 16.1 against 14.0, and the narrower, hue spread 2.7 against 3.1
  [counted]. Both are led by warm bands: the finish by orange (48% of its saturated pixels), the eighties by red and
  orange (35% and 25%) [counted]. Neither candidate, as found, keeps under the red-plus-orange mean of 10%: the finish
  holds 12% and the eighties 13% [counted]. Both must change their colour to pass the art check [inferred].
- **Edges.** The finish is quiet where figures stand, 12.7%, its games 9.3%; the eighties busy, 24.2%, its prints and
  photographs 34.7% [counted]. Hatching, lettering and halftone are the eighties' texture and the busyness the owner
  dislikes [read R57] [inferred].
- **Hue spread.** Both are narrow, under 3.2: each candidate is one or two hues on a dark or a paper ground [counted]
  [inferred].

## 7. Five look directions

Caption for this section: each direction is my proposal [judged]; its figures are from `measure_refs.py counts` and the
bands of `references.json` on the references it cites [counted]. None is led by orange or near-black (T6's rule) [read
R57]. A direction gives a dominant hue, a light, and the references that carry it; T6's seats take one each [read R57].
The finish (LN267) is carried by A, and the eighties (LN271) by B, the two candidates T6 shows [read R56].

### A. Cold blue haze: the finish

- **Hue and light.** Dominant blue, with azure beside it: a cold haze lit from behind, the light of an arc, a work lamp
  in fog, a night over a works. Mid to low key; the dark is a lit blue haze, not black [judged].
- **The finish.** Heavy armour and steel read by rim light and backlight; sparks and embers the only warm points, and
  small; weight from silhouettes against the haze [judged].
- **Carried by.** HELLDIVERS 2, blue 16% and azure 7% of all pixels, the only blue-led reference; the arc-welding
  picture, led by azure; Völklingen, azure 13%; Cobalt Core, azure 7% and blue 5%; Dead Space's teal corridor and
  Skate Story's cyan bowl; the engine tests' white steam at L* 50 [counted] [read R6, R1, R24, R50, R4, R37, R3]. Its
  seven references: red plus orange 8.3%, near-black 43.8%, figure-band edges 20.0% [counted].
- **Watch.** Its references sit near the black line at 43.8%: a haze over 45% near-black makes the screen black-led
  [counted] [read R57]. Blue sits beside delve's kept indigo and azure [read R60] [inferred]. Sparks stay small: a
  grinding picture alone reaches 36% red plus orange (section 5) [counted].

### B. Paper and one hot rose: the eighties

- **Hue and light.** A paper-white ground at high key; black only as line, hatching and halftone, never as a ground;
  one spot colour, a hot rose, laid flat as a second print colour [judged].
- **The eighties.** Ink line and photocopy texture on the figures; lettering cut and pasted; grotesque humour carried
  by drawing, not by colour [judged].
- **Carried by.** Sable, rose 11% of all pixels, and Slay the Spire 2, rose 10%, both led by rose; Lorelei and the
  Laser Eyes' one magenta; the riso and lino prints, red 18% and rose 5% on paper at L* 56; the stencils on light walls
  at L* 58 and 6% near-black; Return of the Obra Dinn, two inks with no pixel near-black; the punk flyers, black on
  paper at L* 58 [counted] [read R12, R46, R16, R11, R10, R13, R9]. Its seven references: red plus orange 7.8%,
  near-black 28.7%, figure-band edges 22.9% [counted].
- **Watch.** The prints' rose sits beside their red (red 68% of the riso set's saturated pixels), and red counts with
  orange in the art check [counted] [read R54]: keep the spot rose, off red [inferred]. Lorelei's one colour sits on
  84% near-black; here it sits on paper [counted] [judged]. Rose is beast's hero's pink [read R61] [inferred].

### C. Violet nave: the cathedral at night

- **Hue and light.** Dominant violet: a Gothic or brutalist hall at night, lit from inside by violet and magenta lamps,
  glass and screens; low to mid key, the dark a deep violet [judged].
- **Places.** The nave's height, piers and vaults, and the ossuary's built bone, read as shapes against the violet
  [judged].
- **Carried by.** Neon White, violet 13% of all pixels, the only violet-led reference; Balatro, violet 9%; Duisburg's
  furnace street at night, led by violet; HELLDIVERS 2's magenta night; Cobalt Core, violet 2% and rose 5% [counted]
  [read R52, R47, R25, R6, R50]. The naves of Amiens and Cologne give the form, led by orange from stone and lamps
  [counted] [read R19, R20]. Its seven references: red plus orange 9.4%, near-black 40.1%, figure-band edges 18.1%
  [counted].
- **Watch.** Violet is delve's kept dark [read R60]: keep it toward magenta [inferred]. Photographed naves are tungsten
  orange, 9 and 8 points brown of their 12-point orange band: the violet is painted in, not found [counted]
  [inferred]. Tracery is busy: Amiens 34.6% in the figure band [counted].

### D. Azure noon: the bowl

- **Hue and light.** Dominant azure at high key: pale concrete under a full blue sky and the blue paint of an empty
  pool; flat noon light with short hard shadows [judged].
- **The grim.** The far future in daylight: the cathedral's blocks and towers stand in the sun, and the grim is carried
  by scale and shape, not by dark [judged].
- **Carried by.** The empty pools, azure 20% of all pixels and 84% of their saturated pixels; Trellick Tower, 21%; the
  half-pipes, 14%; the Tampere bowl, 8%; the Los Angeles channels, led by azure at L* 56; the Venice Beach skatepark,
  blue 9% and azure 6%; OlliOlli World, azure 10% and cyan 8% beside its coral [counted] [read R35, R21, R27, R31,
  R28, R29, R38]. Its seven references: red plus orange 11.1%, OlliOlli World's 46% among them, near-black 9.2%,
  figure-band edges 26.6% [counted].
- **Watch.** Concrete is low in chroma: the bowl's 10.4 is the lowest family [counted]; the colour must come from paint
  and sky [inferred]. Azure is delve's [read R60]. A daylit far future is the furthest from the kind's dark, 9.2%
  near-black against the finish's 48% [counted]; the story then carries the grim [inferred].

### E. The step further: acid lime on grey concrete

- **Hue and light.** Grey concrete and ash under a white overcast; one acid lime, laid on graffiti, warning paint and
  the skater's board; mid key; no blue sky [judged].
- **Why one step further.** It is the one direction whose lead hue leads none of its references: the lime is the
  game's own [counted] [judged].
- **Carried by.** The half-pipes, lime 9% of all pixels; the Barbican, lime 6% and green 4%; the English skateparks,
  lime 28% of their few saturated pixels; Bomb Rush Cyberfunk, lime, green and emerald 10% together; HELLDIVERS 2's
  lime-led plain at 2% near-black and L* 65; the grey concrete of Burnside, chroma 5.8, and of the FDR skatepark
  [counted] [read R27, R22, R26, R43, R6, R30, R33]. Its seven references: red plus orange 5.6%, near-black 20.6%,
  figure-band edges 31.5%, the busiest direction [counted].
- **Watch.** In the photographs the lime is grass, a lake or a garden, never paint; Bomb Rush Cyberfunk paints its
  city green [read R27, R22, R26, R43, words mine]. The brutes' trope is green (LN269) [read R62]: on a lime ground they lose their outline unless the lime
  stays off the figures [inferred]. Graffiti is busy: FDR 56.3% [counted].

## 8. Copy checks

Caption for the table: the defining thing and what is shared are read from the store screenshots [read Rn, words
mine]; Row is the row in `belongs/look.json`; the line that keeps this game its own is my judgement [judged].

| Game | Its defining thing | What this game shares with it | The line that keeps this game its own | Row |
|---|---|---|---|---|
| Skate Story [R37] | A skater of cracked glass in an underworld of black water under a red moon | A skater in a dark world | Its own skater and far future; no glass body, no red-moon underworld | look-17 |
| Rollerdrome [R42] | A skater in red shooting in arenas, fine ink over flat colour | Skating against armed foes | Cards, not guns; its own line and its own arenas | look-21 |
| Bomb Rush Cyberfunk [R43] | Cel-shaded graffiti crews in a saturated city, a trick-combo count at the bottom | Skaters against an authority; a trick count | Its own figures and city; the combo shown in the shell's own way | look-22 |
| Jet Set Radio [R40] | Cel-shaded inline skaters spraying graffiti while police chase them | Skaters chased by an authority | No graffiti gang, no police of a modern city; the pursuers are the game's parties | look-19 |
| MÖRK BORG Heresy Supreme [R15] | Grim pages in black and acid yellow with scratched cut type | A grim world drawn in a zine's manner | No yellow-and-black page design, no cut-type layouts; B leads with rose on paper | look-12 |
| HELLDIVERS 2 [R6] | Caped troopers in visored helmets, sold as "the fight for freedom across a hostile galaxy" | Armoured troops in a far-future war | Its own armour and helmets; no capes or stratagem beams | look-4 |
| Dead Space [R4] | An engineer in segmented armour whose spine of lights is his health | A cold-lit finish in a derelict hulk | No health drawn on a suit's spine; its own armour | look-1 |
| Lorelei and the Laser Eyes [R16] | A monochrome baroque manor with one hot magenta | One spot colour on a grey picture | B's colour sits on paper, not on black; no manor, no maze | look-14 |
| Slay the Spire [R45] | One painted hero facing monsters, intents above them, cards fanned below | The kind's fight screen | The shell's own plates and hand; the game's own figures | look-23 |

## 9. What this means for T6

Caption for this list: each bullet's figures are from `references.json` and the art check's rules as cited [counted]
[read R54].

- **The red-plus-orange line is 9.8%.** The art check fails a cast whose red plus orange passes the references' mean
  [read R54]; here it is 9.8% (median 6.3%, p10 to p90 1.1% to 20.4%) [counted]. Sparks and fire stay small (section
  5) [inferred].
- **The vibrancy band is 6.6 to 22.9.** A cast's mean chroma outside the references' p10 to p90 fails [read R54]. The
  owner asked for vibrancy [read R57]. A treatment as saturated as Cobalt Core (32.3) or OlliOlli World (31.0) fails
  this reading while doing what he asked (Q-look-5) [counted] [inferred].
- **The references are dark; the rule against black is T6's own.** Near-black averages 32% here (p90 67%) [counted].
  A near-black-led style sits inside these references; T6's rule, not their spread, refuses it [read R57] [inferred].
- **Busyness.** Edges where figures stand run 7.8% to 42.0% (p10 to p90) [counted]. The art check holds plates to the
  accepted screens' busiest once a screen is accepted [read R54]. Graffiti, tracery and hatching are busy (section 3):
  keep them out of the figure band [inferred].
- **Distance from earlier games.** The first game's references lead with orange, red and yellow [read R59]; delve's
  kept style is indigo, violet and azure [read R60]; beast's is cyan-led with a bottle-green line and its hero's pink
  [read R61]. E (lime) is furthest from all three; A, C and D sit by delve's, B by beast's pink [inferred].
- **What was not fetched.** No picture made by or for Games Workshop, no screenshot of a Warhammer 40,000 game and no
  frame of Astartes was fetched; the finish and the eighties are measured on other works [read R63] [judged]. Pictures
  with a real person as their subject were passed over (Not reached) [judged].
- **Share-alike pictures.** 67 of the 116 Commons files are under a share-alike licence [read: Commons' licence data,
  2026-12-13] [counted]. They are measured and never shipped, so nothing is taken under the licence and no credit is
  owed in the game (B5.26-licence) [read R64] [inferred].

## 10. Questions for later stages

- **Q-look-1** (LN267; T6): Which treatment carries the fan film's weight and light without its games' orange on black:
  a cold haze lit from behind, with sparks as the only warm points? The finish's games lead with orange at 55%
  near-black, and the cold-lit pictures keep their grit at 23% to 35%. [inferred: from sections 5 and 6]
- **Q-look-2** (LN271, LN272; T6): Does the eighties candidate put its black in the line on paper or under the colour as
  a ground? Its prints are 15% near-black at L* 58, its games 37% at L* 37, and only the first keeps off T6's black.
  [inferred: from finding 6 and section 6]
- **Q-look-3** (LN258; T6, T2): Where does the skater ride: in the cathedral's places, the bowl's, or a meeting of the
  two (a bowl poured in a nave, a pool in an ironworks)? The two families measure apart, 29% and 15% near-black, orange
  and azure. [inferred: from section 3]
- **Q-look-4** (LN269, LN273; T6, A3): How is each party told from the others at a glance when the ground is one
  direction's hue: by silhouette, by its own colour, by its light? The references' figures read by shape against haze
  or paper. [inferred: from sections 4 and 7]
- **Q-look-5** (L57; T6): Does a treatment as vivid as the owner asked fit the references' chroma band of 6.6 to 22.9,
  or must the references gain the colour it uses? Six references run over 22.9. [inferred: from section 9]
- **Q-look-6** (L57; T6): How do graffiti, tracery and hatching stay out of the figure band? They are the busiest
  references, up to 56.3%. [inferred: from finding 9]
- **Q-look-7** (B5.25-kind; T6): How does a fight screen read as skating as well as a deckbuilder: a trick count, speed
  lines, a board under the hero? The skate games show a combo count and speed lines; every table game keeps a hand
  along the bottom. [inferred: from section 4]

## Not reached

- 1980s British punk, science-fiction comic and skate-zine pages under a free licence: Commons' file search for punk
  flyers, gig posters, fanzine covers, photocopy collage and 1980s skateboarding gave American flyers of 1982 to 1991,
  recent British stencils, riso prints and photographs of one snowboarder; the British pages are read in words by the
  style unit, and none is measured here. The browser was not needed.
- Pictures passed over after looking: The Callisto Protocol's fifth screenshot (an actor's face as its subject); every
  screenshot of Tony Hawk's Pro Skater 3 + 4 and of Skater XL (professional skaters' likenesses front and centre); a
  welder at work, two punk flyers built on photographs of people, the four musicians before the South Bank's graffiti,
  a scooter rider at night and a stencil of a song's words; a railway line and a landscape filed among cooling towers;
  a set of photographs of smoke against the sun that showed sunsets. Tony Hawk's Pro Skater 1 + 2 and Session: Skate
  Sim were kept: their skaters are small in their parks, with no face to read.
- Files whose titles hold a web address (many British skatepark and power-station photographs carry one in their
  names) were not taken, since the title would put an address in the list.
- Commons answered with HTTP 429 and waits of 15 to 55 seconds throughout; the scripts waited each one out, and no file
  was lost to it.

## References

| Id | Site | Title | Read | Used for |
|---|---|---|---|---|
| R1 | Wikimedia Commons | Photographs of welding and grinding sparks (5 files) | 2026-12-13, API (category listings, file search, imageinfo, licence data) | Measured; looked at; direction A |
| R2 | Wikimedia Commons | Photographs of foundry pours (5 files) | 2026-12-13, API (category listings, file search, imageinfo, licence data) | Measured; looked at |
| R3 | Wikimedia Commons | Photographs of rocket engine test firings (6 files) | 2026-12-13, API (category listings, file search, imageinfo, licence data) | Measured; looked at; direction A |
| R4 | Steam store, app 1693980 | Dead Space (Motive) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at; direction A; copy check |
| R5 | Steam store, app 1544020 | The Callisto Protocol™ (Striking Distance Studios) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at |
| R6 | Steam store, app 553850 | HELLDIVERS™ 2 (Arrowhead Game Studios) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at; directions A and C and E; copy check |
| R7 | Steam store, app 782330 | DOOM Eternal (id Software) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at |
| R8 | Steam store, app 698670 | Scorn (Ebb Software) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at |
| R9 | Wikimedia Commons | Punk show flyers, 1982 to 1991 (5 files) | 2026-12-13, API (category listings, file search, imageinfo, licence data) | Measured; looked at; direction B |
| R10 | Wikimedia Commons | Photographs of stencil graffiti in Britain (4 files) | 2026-12-13, API (category listings, file search, imageinfo, licence data) | Measured; looked at; direction B |
| R11 | Wikimedia Commons | Risograph and lino prints in two colours (4 files) | 2026-12-13, API (category listings, file search, imageinfo, licence data) | Measured; looked at; direction B |
| R12 | Steam store, app 757310 | Sable (Shedworks) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at; direction B |
| R13 | Steam store, app 653530 | Return of the Obra Dinn (Lucas Pope) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at; direction B |
| R14 | Steam store, app 1144770 | SLUDGE LIFE (Terri Vellmann, Doseone) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at |
| R15 | Steam store, app 3216800 | MÖRK BORG Heresy Supreme (Morbidware) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at; copy check |
| R16 | Steam store, app 2008920 | Lorelei and the Laser Eyes (Simogo) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at; direction B; copy check |
| R17 | Steam store, app 447150 | APE OUT (Gabe Cuzzillo, Bennett Foddy, Maxi Boch) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at |
| R18 | Wikimedia Commons | Photographs of the Sedlec Ossuary (5 files) | 2026-12-13, API (category listings, file search, imageinfo, licence data) | Measured; looked at |
| R19 | Wikimedia Commons | Photographs of Cologne Cathedral's interior (6 files) | 2026-12-13, API (category listings, file search, imageinfo, licence data) | Measured; looked at; direction C |
| R20 | Wikimedia Commons | Photographs of Amiens Cathedral's nave (6 files) | 2026-12-13, API (category listings, file search, imageinfo, licence data) | Measured; looked at; direction C |
| R21 | Wikimedia Commons | Photographs of Trellick Tower (6 files) | 2026-12-13, API (category listings, file search, imageinfo, licence data) | Measured; looked at; direction D |
| R22 | Wikimedia Commons | Photographs of the Barbican Estate (5 files) | 2026-12-13, API (category listings, file search, imageinfo, licence data) | Measured; looked at; direction E |
| R23 | Wikimedia Commons | Photographs of cooling towers in Britain (3 files) | 2026-12-13, API (category listings, file search, imageinfo, licence data) | Measured; looked at |
| R24 | Wikimedia Commons | Photographs of the Völklingen Ironworks (5 files) | 2026-12-13, API (category listings, file search, imageinfo, licence data) | Measured; looked at; direction A |
| R25 | Wikimedia Commons | Photographs of Landschaftspark Duisburg-Nord at night (5 files) | 2026-12-13, API (category listings, file search, imageinfo, licence data) | Measured; looked at; direction C |
| R26 | Wikimedia Commons | Photographs of concrete skateparks in England (4 files) | 2026-12-13, API (category listings, file search, imageinfo, licence data) | Measured; looked at; direction E |
| R27 | Wikimedia Commons | Photographs of half-pipes and vert ramps in Britain (5 files) | 2026-12-13, API (category listings, file search, imageinfo, licence data) | Measured; looked at; directions D and E |
| R28 | Wikimedia Commons | Photographs of concrete flood channels in Los Angeles (5 files) | 2026-12-13, API (category listings, file search, imageinfo, licence data) | Measured; looked at; direction D |
| R29 | Wikimedia Commons | Photographs of the Venice Beach skatepark (6 files) | 2026-12-13, API (category listings, file search, imageinfo, licence data) | Measured; looked at; direction D |
| R30 | Wikimedia Commons | Photographs of the Burnside skatepark under a bridge in Portland (6 files) | 2026-12-13, API (category listings, file search, imageinfo, licence data) | Measured; looked at; direction E |
| R31 | Wikimedia Commons | Photographs of a DIY skate bowl in Tampere (3 files) | 2026-12-13, API (category listings, file search, imageinfo, licence data) | Measured; looked at; direction D |
| R32 | Wikimedia Commons | A photograph of the South Bank undercroft in London (1 file) | 2026-12-13, API (category listings, file search, imageinfo, licence data) | Measured; looked at |
| R33 | Wikimedia Commons | Photographs of the FDR skatepark under a highway in Philadelphia (6 files) | 2026-12-13, API (category listings, file search, imageinfo, licence data) | Measured; looked at; direction E |
| R34 | Wikimedia Commons | Photographs of skateparks at night (4 files) | 2026-12-13, API (category listings, file search, imageinfo, licence data) | Measured; looked at |
| R35 | Wikimedia Commons | Photographs of empty swimming pools (6 files) | 2026-12-13, API (category listings, file search, imageinfo, licence data) | Measured; looked at; direction D |
| R36 | Steam store, app 2395210 | Tony Hawk's™ Pro Skater™ 1 + 2 (Vicarious Visions, Iron Galaxy Studios) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at |
| R37 | Steam store, app 1263240 | Skate Story (by Sam Eng) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at; direction A; copy check |
| R38 | Steam store, app 1190170 | OlliOlli World (Roll7) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at; direction D |
| R39 | Steam store, app 861650 | Session: Skate Sim (crea-ture Studios Inc.) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at |
| R40 | Steam store, app 205950 | Jet Set Radio (Blit Software) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at; copy check |
| R41 | Steam store, app 971030 | SkateBIRD (Glass Bottom Games) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at |
| R42 | Steam store, app 1294420 | Rollerdrome (Roll7) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at; copy check |
| R43 | Steam store, app 1353230 | Bomb Rush Cyberfunk (Team Reptile) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at; direction E; copy check |
| R44 | Steam store, app 3354750 | skate. (Full Circle) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at |
| R45 | Steam store, app 646570 | Slay the Spire (Mega Crit) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at; copy check |
| R46 | Steam store, app 2868840 | Slay the Spire 2 (Mega Crit) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at; direction B |
| R47 | Steam store, app 2379780 | Balatro (LocalThunk) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at; direction C |
| R48 | Steam store, app 2742830 | Monster Train 2 (Shiny Shoe) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at |
| R49 | Steam store, app 1092790 | Inscryption (Daniel Mullins Games) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at |
| R50 | Steam store, app 2179850 | Cobalt Core (Rocket Rat Games) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at; directions A and C |
| R51 | Steam store, app 1265820 | Fights in Tight Spaces (Ground Shatter) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at |
| R52 | Steam store, app 1533420 | Neon White (Angel Matrix) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at; direction C |
| R53 | This repository | `yard/tools/art/check/measure.py` | 2026-12-13, the file at the lane's head | The colour and edge method; the figure band |
| R54 | This repository | `yard/tools/art/check/rules.ts` and `pixels.ts` | 2026-12-13, the file at the lane's head | Spread, dominant band, the method hash; the red-plus-orange, vibrancy and busyness rules |
| R55 | This repository | `yard/tools/art/check/references.ts`, `record.ts` and `yard/harness/checks/research/run.ts` | 2026-12-13, the files at the lane's head | How the harness and the gate read research measures |
| R56 | This repository | `docs/yard/BRIEF.md` 5.1 and 5.39 | 2026-12-13, the file at the lane's head | "all of your designs are primarily orange/black"; the sixth game and its two style candidates |
| R57 | This repository | `yard/harness/stages/T6.draft.md` and `T6.judge.md` | 2026-12-13, the files at the lane's head | T6's seats; no treatment led by orange or near-black; vibrancy; busy screens |
| R58 | This repository | `docs/yard/last-train/research/look.md` and its `references/` | 2026-12-13, the files at the lane's head | The method, the cuts and the script adopted |
| R59 | This repository | `yard/tools/art/check/references/four-dollars.json` | 2026-12-13, the file at the lane's head | The first game's references' bands |
| R60 | This repository | `docs/yard/delve/style/packet.md` | 2026-12-13, the file at the lane's head | Delve's kept style |
| R61 | This repository | `docs/yard/beast/style/draft-2.md` | 2026-12-13, the file at the lane's head | Beast's kept style |
| R62 | This repository | `yard/runs/only-skating/late-notes.md` LN257 to LN274, and `run.json` | 2026-12-13, the trunk's run folder | The owner's theme and rows |
| R63 | This repository | `yard/runs/only-skating/results/T1/r1/p0/architect.md` | 2026-12-13, the trunk's run folder | The contract: tags, shapes, families, rule 8 and D5 |
| R64 | This repository | `yard/runs/only-skating/briefs/T1/r1/p0/unit.md` | 2026-12-13, the trunk's run folder | The stage's lines, B5.26-licence among them |
| R65 | This repository | `yard/harness/targets.ts`, the limit `research.references` | 2026-12-13, the file at the lane's head | How many references the gate asks |

### The pictures by file name

Each name is the file's title on Wikimedia Commons; the licence is as Commons records it, read through its API on
2026-12-13. The same names are in `references/sources.json`.

| Set | Commons file names |
|---|---|
| R1, Photographs of welding and grinding sparks (5) | Welding Sparks (3843951412).jpg (CC BY 2.0); Grinding the sparks.jpg (Public domain); Metal sparks.jpg (CC BY-SA 3.0); Making sparks for parts (8625884).jpg (Public domain); Grinding Sparks - Kolkata 2011-11-26 7427.JPG (CC BY-SA 3.0) |
| R2, Photographs of foundry pours (5) | Allegheny Ludlum foundry ladle.jpg (Public domain); Bessemer converter (iron into steel), Allegheny Ludlum Steee Corp., Brackenridge, Pa (cropped).jpg (Public domain); Interior of rail mill, now an iron foundry; Foundrymen are pouring the molten iron into the ladle which will then be positioned for pouring into the molds (the final products are HAER PA,48-BETH,19A-4.tif (Public domain); Interior of rail mill, now an iron foundry; The submarine car in the distance is filled with molten iron that will be poured into a ladle which will, in turn, be poured into the HAER PA,48-BETH,19A-3.tif (Public domain); US Navy 030909-N-9954T-005 Foundry workers pour molten steel into a mold to form the bow stem of the Amphibious Transport Dock ship USS New York (LPD 21).jpg (Public domain) |
| R3, Photographs of rocket engine test firings (6) | RS-25 Engine Hot Fire Test.jpg (Public domain); NASA Conducts Latest RS-25 Engine Test in Support of Future Artemis Missions (latest-rs-25-engine-test-in-support-of-future-artemis-missions - 4).jpg (Public domain); NASA Conducts Latest RS-25 Engine Test in Support of Future Artemis Missions (latest-rs-25-engine-test-in-support-of-future-artemis-missions - 2).jpg (Public domain); NASA Tests New RS-25 Engine (new-rs-25-engine).jpg (Public domain); Shuttle Main Engine Test Firing.jpg (Public domain); NASA Conducts RS-25 Engine Test in Support of Future Artemis Missions (SSC-20261021-s00943H).jpg (Public domain) |
| R9, Punk show flyers, 1982 to 1991 (5) | Punk Rock Show Flyer (33411069975).jpg (CC BY-SA 2.0); ABC No Rio Flyer.jpg (CC BY-SA 4.0); Spanky's Cafe Flyer.jpg (CC BY-SA 4.0); Big Black, Urge Overkill, & Squirrel Bait at the Jockey Club (1985-05-26 concert flyer).jpg (Public domain); Ignition Swiz Short Dogs Grow Flyer.jpg (CC BY 2.0) |
| R10, Photographs of stencil graffiti in Britain (4) | Stencil graffiti in a lane off The Leats, Truro, Cornwall - July 2022.jpg (CC BY-SA 4.0); Stencil graffiti, Clinton Passage, off Fore Street, Redruth, Cornwall - September 2023 (1).jpg (CC BY-SA 4.0); Stencil graffiti, Clinton Passage, off Fore Street, Redruth, Cornwall - September 2023 (2).jpg (CC BY-SA 4.0); Stencil graffiti, Roberts Ope, Truro, Cornwall - May 2024.jpg (CC0) |
| R11, Risograph and lino prints in two colours (4) | Impressão em risografia em dua cores, 2014.jpg (CC BY 2.0); Garden Party, close.jpg (CC0); Carteles en riso.jpg (CC BY-SA 4.0); Dinosaur of Solidarity Lino Print.jpg (CC BY-SA 4.0) |
| R18, Photographs of the Sedlec Ossuary (5) | Interior of Sedlec Ossuary IMG 3335.JPG (CC BY-SA 4.0); Interior of Sedlec Ossuary IMG 3344.JPG (CC BY-SA 4.0); Interior of Sedlec Ossuary IMG 3351.JPG (CC BY-SA 4.0); Bones and skulls in Sedlec Ossuary 01.jpg (CC BY-SA 4.0); Beinhaus Kutná Hora 1.jpg (CC BY-SA 3.0) |
| R19, Photographs of Cologne Cathedral's interior (6) | Cologne Cathedral interior.jpg (CC BY 2.0); Cologne Cathedral Interior (54491766984).jpg (CC BY-SA 2.0); Cologne Cathedral (165458653).jpg (CC BY-SA 3.0); Cologne Cathedral (165458669).jpg (CC BY-SA 3.0); Cologne Cathedral 03 (5481509408).jpg (CC BY-SA 2.0); Cologne-choir-interior-and-exterior-02.jpg (CC BY-SA 4.0) |
| R20, Photographs of Amiens Cathedral's nave (6) | Amiens Cathedral Nave 1, Picardy, France - Diliff.jpg (CC BY-SA 3.0); Amiens Cathedral Nave 2, Picardy, France - Diliff.jpg (CC BY-SA 3.0); Amiens Cathédrale Notre-Dame Innen Langhaus Ost 1.jpg (CC BY-SA 4.0); Amiens Cathédrale Notre-Dame Innen Gewölbe.jpg (CC BY-SA 4.0); Amiens - grandes arches, triforium et claire-voie.jpg (CC BY-SA 3.0); Amiens Cathédrale Notre-Dame Innen Langhaus West 2.jpg (CC BY-SA 4.0) |
| R21, Photographs of Trellick Tower (6) | 2002-05-Trellick-Tower-London.jpg (CC BY-SA 4.0); A view of the cliff-like lift shaft above the entrance of Trellik Tower.jpg (CC BY-SA 4.0); Balconies of the Trellick Tower.jpg (CC BY-SA 2.0); Elkstone Rd Trellick Tower NW532 (26619036544).jpg (CC BY-SA 2.0); Greater London - Trellick Tower - 2025-09-21 23-50-45 001.jpg (CC BY-SA 4.0); Golborne Road looking towards Trellick Tower 7 June 2011.jpg (CC BY-SA 3.0) |
| R22, Photographs of the Barbican Estate (5) | 1352667 II BARBICAN, Cromwell Tower City of London London 20250613 0001.jpg (CC BY-SA 4.0); 1352667 II BARBICAN, Defoe House City of London London 20250613 0001.jpg (CC BY-SA 4.0); 1352667 II BARBICAN, Highwalk over Beech Street City of London London 20250613 0001.jpg (CC BY-SA 4.0); 1001668 II Star BARBICAN, Lake City of London London 20250613 0001.jpg (CC BY-SA 4.0); 1352667 II BARBICAN, Shakespeare Tower City of London London 20250613 0001.jpg (CC BY-SA 4.0) |
| R23, Photographs of cooling towers in Britain (3) | Cooling Towers of Ironbridge B Power Station.JPG (Public domain); End of line at Ironbridge PS.jpg (CC BY 2.0); Didcot black and white.jpg (CC BY-SA 4.0) |
| R24, Photographs of the Völklingen Ironworks (5) | UNESCO-Weltkulturerbe Völklinger Hütte 01.jpg (CC BY-SA 4.0); UNESCO-Weltkulturerbe Völklinger Hütte 03.jpg (CC BY-SA 4.0); UNESCO-Weltkulturerbe Völklinger Hütte 05.jpg (CC BY-SA 4.0); 2024-10-04-Völklinger Hütte-0010.jpg (CC BY-SA 4.0); Hochofengruppe Völklinger Hütte.jpg (CC BY-SA 4.0) |
| R25, Photographs of Landschaftspark Duisburg-Nord at night (5) | Duisburg, Landschaftspark Duisburg-Nord, Hochofen 5 -- 2024 -- 4243-7.jpg (CC BY-SA 4.0); Duisburg, Landschaftspark Duisburg-Nord, Hochofen 5 -- 2024 -- 4263-7.jpg (CC BY-SA 4.0); Duisburg, Landschaftspark Duisburg-Nord, Hochofenstraße -- 2025 -- 7456.jpg (CC BY-SA 4.0); Duisburg, Landschaftspark Duisburg-Nord, Winderhitzer -- 2025 -- 7404.jpg (CC BY-SA 4.0); Kühlwerk im Landschaftspark Duisburg Nord.jpg (CC BY-SA 4.0) |
| R26, Photographs of concrete skateparks in England (4) | Devonshire Green 2.jpg (CC BY-SA 3.0); JubileeParkSBoard.JPG (CC0); Skatepark, Hendra Park, Truro, Cornwall - October 2025 (2).jpg (CC BY 4.0); Skatepark, Thomas Playing Field, School Road, Summercourt, Cornwall - February 2024 (1).jpg (CC0) |
| R27, Photographs of half-pipes and vert ramps in Britain (5) | BoardmastersVert 1.jpg (CC BY 3.0); Half-pipe at the skatepark, Hendra Park, Truro, Cornwall - October 2025.jpg (CC BY 4.0); New halfpipe and vert wall 1.jpg (CC BY-SA 4.0); New halfpipe and vert wall 3.jpg (CC BY-SA 4.0); Norton & Malton's Iconic Halfpipe frame.jpg (CC BY-SA 4.0) |
| R28, Photographs of concrete flood channels in Los Angeles (5) | Los Angeles River channelized.jpg (CC BY-SA 3.0); Channel, Van Nuys, CA.jpg (CC BY-SA 3.0); Bell Creek.jpg (CC BY 2.0); Rio Hondo at Rosemead.jpg (CC BY-SA 3.0); Los Angeles channel deepening 1937 - USACE-p15141coll5-18909.jpeg (Public domain) |
| R29, Photographs of the Venice Beach skatepark (6) | Venice bowl.jpg (CC BY-SA 3.0); Venice Beach Skatepark (Unsplash).jpg (CC0); Venice Skate Park filled with sand.jpg (CC BY-SA 4.0); Venice skate park - Los Angeles 2017 - Panorama.jpg (CC BY-SA 4.0); Venice Skate Park - panoramio.jpg (CC BY 3.0); Venice Beach Skate Park (July 2022) - 3.jpg (CC0) |
| R30, Photographs of the Burnside skatepark under a bridge in Portland (6) | Burnside Skatepark May 18, 2019 Southwest corner.jpg (CC BY-SA 4.0); Burnside Skatepark May 18, 2019 South Wall.jpg (CC BY-SA 4.0); Burnside Skatepark May 18, 2019 Southeast corner.jpg (CC BY-SA 4.0); BurnsideSkatePark.jpg (CC BY 2.5); Burnside Skatepark Portland, Oregon.JPG (CC BY-SA 3.0); Burnside Skatepark, Portland, Oregon, 2025.jpg (CC BY-SA 4.0) |
| R31, Photographs of a DIY skate bowl in Tampere (3) | Skate bowl outside Kenneli DIY in Tampere 20250721 001.jpg (CC BY 4.0); Skate bowl outside Kenneli DIY in Tampere 20250721 002.jpg (CC BY 4.0); Skate bowl outside Kenneli DIY in Tampere 20250721 003.jpg (CC BY 4.0) |
| R32, A photograph of the South Bank undercroft in London (1) | The South Bank, London - Queen Elizabeth Hall - Undercroft graffiti.jpg (CC BY-SA 2.0) |
| R33, Photographs of the FDR skatepark under a highway in Philadelphia (6) | FDR Park Skatepark 1.jpg (CC BY 4.0); FDR Park Skatepark 2.jpg (CC BY 4.0); FDR Park Skatepark 3.jpg (CC BY 4.0); FDR Park Skatepark 4.jpg (CC BY 4.0); FDR Park Skatepark 5.jpg (CC BY 4.0); FDR Park Skatepark 6.jpg (CC BY 4.0) |
| R34, Photographs of skateparks at night (4) | Louisville Skatepark-night-2002.jpg (Public domain); LouisvilleExtremePark.jpg (CC BY 2.0); Skatepark Alajuela por la noche.jpg (CC BY-SA 3.0); Tehran Abo Atash Skatepark.jpg (CC BY 4.0) |
| R35, Photographs of empty swimming pools (6) | Empty pool with worn blue surface and visible steps in a backyard on a sunny day.jpg (CC BY 2.0); Ghost Pool (149245169).jpeg (CC BY 3.0); Empty swimming pool in front of demolished Western Motel, Valdosta.jpg (CC BY-SA 4.0); McCarren Pool empty jeh.jpg (CC0); Fleischhacker Pool & Bath House.jpg (Public domain); Outdoor Pool -- Empty for Winter (14859658063).jpg (CC BY-SA 2.0) |
