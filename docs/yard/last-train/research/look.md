# last-train research: the look

2026-12-13. Stage T1 (research) of the game `last-train`, round 1, the unit `look`. Forty-nine visual references in
seven families were measured for hue, chroma and edges with the art check's own `measure.py`, and looked at for light,
line, figures and interface: 21 games from 126 store screenshots, 19 sets of paintings, prints and engravings and 9
sets of photographs from 90 Wikimedia Commons files [counted]. The list is `references/sources.json`; the measures are
`references/references.json`, written by `references/measure_refs.py` from the list alone [read: docs/yard/last-train/research/references/measure_refs.py]. It serves
LN221 (supernatural Western meets industrial Gothic, a side-on locomotive through the underworld) and LN222 (each
installed card seen on the drawn train) [read R63]. Research informs and does not decide: the style is T6's [read R57].

**Tags.** Every claim carries one. `[read Rn]`: a source states it or a picture shows it (References, at the end).
`[counted]`: measured or counted by `measure_refs.py`, on the population its table names. `[inferred]`: it follows
from the claims it names. `[judged]`: my opinion. These are the architect's four tags [read R65].

## 1. Findings

1. **The kind the theme names is the barred look.** The seven supernatural-Western and Gothic games average 71%
   near-black and mean L* 18; six of the seven are led by orange and the seventh by red [counted]. Across all 49
   references, 38 are led by red or orange, 35 of them by orange [counted: references.json, a reference with under 1%
   saturated pixels read as grey]. The owner's barred look is orange on black [read R55]: a style copied from the genre
   would be it [inferred].
2. **Hell in paint is warm but lit; the furnace is the black.** The pit's seven sets hold the most red plus orange of
   any family, 23%, yet only 20% near-black at mean L* 44 [counted]. The furnace's eight hold 43% near-black, and four
   of them are dark [counted]. The orange of old paintings is mostly brown and tan: Bosch's panels 27 points brown of
   37, Charles M. Russell's 11 brown and 14 tan of 28 [counted: `table --orange`].
3. **The sky decides, not the flame.** Fire whose night sky is lit stays an accent: a steam locomotive under a violet
   sodium sky reads 2% red plus orange and 19% near-black, a steelworks at night under white steam and a blue-grey sky
   3% and 32%, Hard West 2's posse chasing a train by moonlight 0% and 28% [counted]. A flame on a black sky reads
   near-black whatever its own colour: a rose-violet gas flare is 83% near-black, the Bessemer blow 80% (section 5)
   [counted].
4. **Two families hold no orange at all.** Doré's five Inferno engravings have no saturated pixel and are 15%
   near-black; Remington's moonlit nocturnes are led by lime and yellow with 0% red plus orange [counted]. Hell drawn
   without colour, and a Western night drawn green, are both measured precedents [inferred].
5. **The engine is a daylight subject.** The engine family is the lightest: L* 56, 11% near-black, 19 of its 25
   pictures bright [counted]. The 19th century painted and photographed its locomotives in daylight, haze and print
   colour; the night and the furnace are what darken the theme [inferred].
6. **These references cap vibrancy low.** Their chroma runs 6.0 to 19.1 (p10 to p90), against beast's 8.7 to 26.5
   [counted] [read R58]. The art check fails a cast whose mean chroma leaves that band [read R53]. The table's card
   games run higher (Cobalt Core 32.3, Wildfrost 24.3, Balatro 23.1) [counted]. A treatment as vivid as those fails
   the reading T6 is judged by, while the owner asked for vibrancy (section 10) [read R57] [inferred].
7. **Busy edges are the period's own.** The paintings average 29.6% edges in the figure band and the photographs 22.4%,
   against 9.9% to 14.7% for the games by finish [counted]. Doré's engravings read 72.4%, the busiest reference
   [counted]. Hatching and ironwork are the look's texture and the busyness the owner dislikes [read R57] [inferred].
8. **Five look directions follow,** none led by orange or near-black, each with its own hue and light: A sodium
   violet, B moonlit lime, C steam yellow, D blue-fire azure, and E, the step further, an engraved grey underworld with
   one hand-laid rose [judged]. Each takes a hue the references hold mostly as an accent: it leads at most two of the
   references that carry it, and orange leads up to six of them [counted: `counts`].
9. **The drawn train.** Games that draw a vehicle built from parts show each part by its own shape: Spiritfarer's
   buildings, Last Train Home's wagons, FTL's rooms [read R51, R36, R50]. Side-on across the narrowest screen, eight
   carriages and the locomotive leave each about 114 by 38 px (section 7) [inferred].

## 2. Method

- **The list.** `references/sources.json`, written by hand: each reference with its family, the directions that cite
  it, its References id, its population, its medium when it is not a game, and its pictures [read: the file].
- **Games.** The store's first six screenshots as listed on 2026-12-13, at full size (`path_full` in the store's public
  `appdetails` API), each pinned by its file name [read: the script]. Every one of the 21 games lists six or more
  [counted].
- **Paintings and photographs.** Wikimedia Commons files, fetched 1920 px wide or whole where smaller [read: the
  script]. A painting set is one painter's works on one subject, or one subject across painters, picked by name
  from the API's file search; prints and engravings count as paintings. A photograph set is one subject. No
  identifiable person is a subject, and no picture of a company's mark was fetched; names and licences are under "The
  pictures by file name" [judged].
- **Colour and edges.** The art check's `measure.py`, run unchanged as a subprocess: kind `picture` for colour and
  the edge share at 300 px wide; kind `plate` for the edge share of the whole 1920 x 1080 cover-cropped frame and of
  rows 430 to 880, where figures stand [read R52]. Near-black is L* under 20; a pixel is saturated at C* 20 or more
  and L* 20 or more; twelve 30-degree hue bands by HSV hue; brown and tan count as orange; chroma is mean C* [read
  R52]. The method hash is `6fb7d8d6992a`, the same as `pixels.ts` computes [counted: the test].
- **Means.** A reference's pictures are weighed alike; the summary weighs references alike, with the quantiles of
  `rules.ts` [read R53] [counted].
- **The orange split.** Orange pixels as brown (L* under 45), tan (L* 45 or more, C* under 35) and vivid, read with
  `measure.py`'s own functions [counted].
- **Lit and dark.** A picture is "lit and dark at once" when near-black and saturated pixels are each 25% or more of
  it; dark when its mean L* is under 25, bright over 45; a reference is dark at 45% near-black or more. These cuts
  are beast's, kept so the two games read alike [read R58] [judged]. A reference with under 1% of its pixels
  saturated reads "grey" in the tables, where `rules.ts` would name red by its tie rule [counted: the test].
- **Looking.** Each family was laid out as contact sheets, six thumbnails 220 to 240 px wide a reference, and the
  vehicles of the drawn-train table at 720 px; each was looked at for light, line, figures and interface [judged: the
  reader's own look at the sheets].
- **Fetching.** The store's and Commons' public APIs, pausing between requests [read: the script]. Commons answered
  per-file requests with HTTP 429 and waits of 45 to 600 seconds; the script asks it for 50 titles a request and
  honours its waits [read: the script]. Nothing needed a browser. Pictures stay in a cache outside the repository,
  named by `--cache` or `$LAST_TRAIN_REF_CACHE`; with neither the script refuses to run [read: the script].
- **Limits.** Store screenshots are the publisher's picks, so they measure the look a game sells [judged]. A painting
  photographed in its frame or under gallery light measures the photograph too; files were picked frameless where
  Commons offered one [judged]. Old photographs are sepia or grey by their process, not by the place [judged].

## 3. The measures

Printed by `measure_refs.py table`. Shares are of all measured pixels; "Top three" is the share of the saturated
pixels; a reference with under 1% of its pixels saturated is led by no hue and reads "grey". Each row's population is
its pictures as `references/sources.json` lists them: for a game, the store's first six as listed on 2026-12-13; for a
set, the Commons files under "The pictures by file name" [counted].

| Family | Reference | Pictures | Dominant | Top three of the saturated pixels (%) | Spread | Red + orange | Near-black | Mean L* | Chroma | Edges: picture / plate / band (%) |
|---|---|---|---|---|---|---|---|---|---|---|
| The engine | Turner, Rain, Steam and Speed [R1] | 1 Commons | orange | orange 78; yellow 21; red 0 | 1.7 (narrow) | 17% | 2% | 59 | 14.7 | 4.4 / 10.7 / 13.8 |
| The engine | Currier & Ives railroad lithographs [R2] | 6 Commons | orange | orange 56; yellow 34; red 5 | 2.7 (narrow) | 8% | 2% | 65 | 12.4 | 29.8 / 42.0 / 54.1 |
| The engine | Nineteenth-century paintings of trains [R3] | 4 Commons* | orange | orange 56; yellow 36; lime 7 | 2.5 (narrow) | 15% | 12% | 47 | 14.8 | 22.2 / 29.4 / 30.2 |
| The engine | A. J. Russell's Union Pacific photographs [R4] | 4 Commons* | grey | none | 0.0 (narrow) | 0% | 1% | 73 | 6.0 | 28.4 / 23.4 / 33.1 |
| The engine | Photographs of steam locomotives side-on [R5] | 5 Commons* | yellow | yellow 54; orange 46; red 0 | 2.0 (narrow) | 2% | 15% | 59 | 9.0 | 38.6 / 21.1 / 28.8 |
| The engine | Photographs of steam locomotives at night [R6] | 5 Commons | violet | violet 36; rose 24; red 15 | 4.8 (middling) | 12% | 32% | 30 | 18.1 | 14.6 / 7.2 / 8.4 |
| The furnace | Menzel, The Iron Rolling Mill [R7] | 1 Commons | orange | orange 90; red 10; yellow 0 | 1.4 (narrow) | 11% | 48% | 22 | 11.3 | 21.6 / 17.7 / 20.9 |
| The furnace | Loutherbourg, Coalbrookdale by Night [R8] | 1 Commons | orange | orange 85; red 13; yellow 2 | 1.6 (narrow) | 31% | 44% | 30 | 17.9 | 29.8 / 10.4 / 10.5 |
| The furnace | Wright of Derby's forges [R9] | 3 Commons* | orange | orange 97; red 2; yellow 1 | 1.2 (narrow) | 12% | 84% | 12 | 10.2 | 15.6 / 5.4 / 7.3 |
| The furnace | Bell Scott, Iron and Coal [R10] | 1 Commons* | orange | orange 77; red 21; yellow 1 | 1.9 (narrow) | 30% | 23% | 37 | 15.3 | 36.1 / 14.1 / 15.0 |
| The furnace | Monet's Gare Saint-Lazare [R11] | 4 Commons* | orange | orange 87; azure 4; red 3 | 1.8 (narrow) | 7% | 7% | 45 | 10.0 | 30.4 / 29.9 / 32.7 |
| The furnace | Photographs of Bessemer converters [R12] | 2 Commons* | orange | orange 38; lime 33; red 15 | 4.2 (middling) | 13% | 55% | 25 | 13.8 | 27.1 / 12.7 / 10.7 |
| The furnace | Photographs of blast furnaces at night [R13] | 4 Commons | rose | rose 17; blue 16; azure 14 | 8.7 (wide) | 2% | 52% | 26 | 6.8 | 21.9 / 19.2 / 22.9 |
| The furnace | Photographs of a Victorian train shed [R14] | 2 Commons | orange | orange 69; red 10; magenta 6 | 3.2 (middling) | 7% | 30% | 40 | 8.4 | 45.8 / 28.5 / 30.7 |
| The pit | Doré's engravings for the Inferno [R15] | 5 Commons* | grey | none | 0.0 (narrow) | 0% | 15% | 48 | 4.2 | 49.6 / 71.1 / 72.4 |
| The pit | John Martin, Pandemonium and The Great Day of His Wrath [R16] | 2 Commons* | orange | orange 55; red 45; yellow 0 | 2.0 (narrow) | 22% | 40% | 31 | 15.0 | 20.0 / 25.9 / 29.8 |
| The pit | Bosch's hell panels [R17] | 3 Commons | orange | orange 97; yellow 2; red 1 | 1.2 (narrow) | 37% | 30% | 29 | 19.4 | 19.6 / 27.4 / 26.5 |
| The pit | Bruegel's hells [R18] | 3 Commons | orange | orange 76; red 19; yellow 4 | 2.0 (narrow) | 36% | 28% | 33 | 17.9 | 44.4 / 33.5 / 35.4 |
| The pit | Botticelli's Map of Hell and Inferno XVIII [R19] | 2 Commons* | orange | orange 56; yellow 34; red 2 | 3.0 (narrow) | 26% | 13% | 49 | 19.1 | 62.0 / 54.5 / 53.8 |
| The pit | Blake's drawings for the Inferno [R20] | 4 Commons | orange | orange 56; yellow 18; red 17 | 3.5 (middling) | 2% | 3% | 68 | 6.5 | 39.9 / 49.0 / 48.0 |
| The pit | Signorelli's The Damned and Memling's Last Judgement [R21] | 2 Commons* | orange | orange 72; red 26; yellow 2 | 2.0 (narrow) | 37% | 15% | 50 | 18.8 | 65.4 / 32.0 / 32.2 |
| The range | Remington's nocturnes and winter riders [R22] | 5 Commons* | lime | lime 59; yellow 30; green 6 | 2.8 (narrow) | 0% | 24% | 47 | 12.9 | 17.6 / 16.8 / 19.1 |
| The range | Charles M. Russell's range paintings [R23] | 4 Commons* | orange | orange 82; yellow 11; azure 5 | 1.9 (narrow) | 28% | 2% | 61 | 16.8 | 26.1 / 18.8 / 23.7 |
| The range | Moran's canyons [R24] | 4 Commons* | orange | orange 66; red 7; yellow 7 | 3.6 (middling) | 21% | 17% | 50 | 15.8 | 27.2 / 17.4 / 21.2 |
| The range | Bierstadt's Western landscapes [R25] | 4 Commons | orange | orange 53; yellow 44; azure 3 | 2.3 (narrow) | 16% | 29% | 42 | 16.2 | 18.4 / 12.7 / 15.6 |
| The range | Photographs of frontier trestles and grades [R26] | 4 Commons* | grey | none | 1.0 (narrow) | 0% | 7% | 52 | 8.3 | 31.4 / 15.0 / 19.1 |
| The range | Grabill's roundup photographs, 1887 [R27] | 2 Commons | orange | orange 60; yellow 40; red 0 | 2.0 (narrow) | 13% | 0% | 77 | 18.2 | 19.2 / 12.6 / 19.7 |
| The range | Photographs of Texas Longhorn cattle [R28] | 3 Commons* | yellow | yellow 59; orange 26; red 7 | 3.1 (middling) | 11% | 17% | 44 | 19.0 | 34.6 / 26.5 / 28.2 |
| The weird west | Hard West 2 [R29] | 6 store | orange | orange 46; azure 27; yellow 13 | 4.0 (middling) | 17% | 40% | 34 | 16.9 | 41.1 / 24.5 / 26.9 |
| The weird west | Weird West: Definitive Edition [R30] | 6 store | orange | orange 28; azure 17; yellow 14 | 8.2 (wide) | 3% | 65% | 19 | 7.3 | 27.1 / 13.7 / 15.8 |
| The weird west | West of Dead [R31] | 6 store | orange | orange 64; green 16; yellow 6 | 3.3 (middling) | 2% | 89% | 7 | 3.6 | 17.7 / 8.8 / 7.6 |
| The weird west | Hunt: Showdown 1896 [R32] | 6 store | orange | orange 82; yellow 9; azure 8 | 1.9 (narrow) | 6% | 57% | 27 | 6.0 | 23.7 / 14.8 / 17.3 |
| The weird west | Evil West [R33] | 6 store | orange | orange 62; azure 11; red 7 | 4.0 (middling) | 19% | 60% | 23 | 15.8 | 23.4 / 12.4 / 16.3 |
| The weird west | Blood West [R34] | 6 store | orange | orange 63; azure 22; red 9 | 2.9 (narrow) | 2% | 94% | 8 | 5.0 | 9.2 / 3.1 / 4.0 |
| The weird west | Darkest Dungeon® [R35] | 6 store | red | red 45; orange 40; yellow 7 | 3.4 (middling) | 4% | 90% | 7 | 4.2 | 22.0 / 13.4 / 16.1 |
| The line | Last Train Home [R36] | 6 store | orange | orange 45; red 27; yellow 22 | 3.6 (middling) | 4% | 26% | 39 | 7.4 | 43.4 / 26.7 / 22.7 |
| The line | Choo-Choo Charles [R37] | 6 store | orange | orange 78; azure 15; red 4 | 2.1 (narrow) | 19% | 40% | 27 | 13.6 | 18.4 / 5.9 / 6.6 |
| The line | The Final Station [R38] | 6 store | rose | rose 41; azure 27; orange 23 | 3.9 (middling) | 2% | 32% | 43 | 8.2 | 14.2 / 3.8 / 6.1 |
| The line | Unrailed! [R39] | 6 store | orange | orange 39; red 21; cyan 18 | 5.0 (middling) | 19% | 1% | 49 | 16.2 | 40.9 / 12.4 / 13.8 |
| The line | Sunless Skies: Sovereign Edition [R40] | 6 store | orange | orange 74; yellow 14; cyan 5 | 2.6 (narrow) | 8% | 59% | 21 | 9.3 | 19.7 / 8.3 / 11.1 |
| The line | Train Valley 2 [R41] | 6 store | orange | orange 43; yellow 30; cyan 7 | 4.8 (middling) | 22% | 0% | 64 | 21.0 | 42.7 / 14.7 / 14.5 |
| The line | Metro Exodus [R42] | 6 store | orange | orange 59; lime 15; yellow 11 | 3.7 (middling) | 2% | 40% | 34 | 6.4 | 28.0 / 20.7 / 23.6 |
| The table | Monster Train [R43] | 6 store | orange | orange 54; lime 12; red 9 | 4.9 (middling) | 17% | 45% | 31 | 15.0 | 38.2 / 15.8 / 16.7 |
| The table | Monster Train 2 [R44] | 6 store | orange | orange 39; azure 19; red 12 | 6.3 (wide) | 10% | 55% | 25 | 13.5 | 41.4 / 17.0 / 16.3 |
| The table | Slay the Spire [R45] | 6 store | red | red 34; orange 22; yellow 11 | 6.7 (wide) | 6% | 54% | 23 | 11.5 | 25.9 / 8.6 / 9.2 |
| The table | Balatro [R46] | 6 store | yellow | yellow 19; violet 18; emerald 17 | 7.5 (wide) | 11% | 15% | 50 | 23.1 | 38.1 / 13.7 / 14.0 |
| The table | Wildfrost [R47] | 6 store | red | red 28; orange 21; cyan 17 | 6.2 (wide) | 26% | 20% | 44 | 24.3 | 34.8 / 14.5 / 16.2 |
| The table | Cobalt Core [R48] | 6 store | azure | azure 33; blue 22; rose 22 | 5.8 (middling) | 2% | 73% | 18 | 32.3 | 29.5 / 10.5 / 9.6 |
| The table | Inscryption [R49] | 6 store | orange | orange 49; yellow 34; lime 8 | 3.5 (middling) | 9% | 81% | 10 | 12.2 | 15.9 / 5.0 / 6.0 |

Over the 49 references, each weighed alike: red plus orange 13% (median 11%, p10 to p90 2% to 28%); chroma 13.3 (p10 to p90 6.0 to 19.1); near-black 34%; edges in the figure band 21.5% (p10 to p90 7.5% to 33.6%) [counted].

A * after the picture count: at least one picture is enlarged by more than 5% to cover 1920 x 1080, so its plate and band edges read low [counted].

**The hue groups the directions lead with**, as a share of all pixels, printed by `measure_refs.py hues` [counted]:

| Family | Reference | yellow | lime | green + emerald | cyan + azure | violet | magenta + rose | red + orange |
|---|---|---|---|---|---|---|---|---|
| The engine | Turner, Rain, Steam and Speed [R1] | 5 | 0 | 0 | 0 | 0 | 0 | 17 |
| The engine | Currier & Ives railroad lithographs [R2] | 4 | 1 | 0 | 0 | 0 | 0 | 8 |
| The engine | Nineteenth-century paintings of trains [R3] | 10 | 2 | 0 | 0 | 0 | 0 | 15 |
| The engine | A. J. Russell's Union Pacific photographs [R4] | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| The engine | Photographs of steam locomotives side-on [R5] | 2 | 0 | 0 | 0 | 0 | 0 | 2 |
| The engine | Photographs of steam locomotives at night [R6] | 1 | 0 | 0 | 0 | 15 | 14 | 12 |
| The furnace | Menzel, The Iron Rolling Mill [R7] | 0 | 0 | 0 | 0 | 0 | 0 | 11 |
| The furnace | Loutherbourg, Coalbrookdale by Night [R8] | 1 | 0 | 0 | 0 | 0 | 0 | 31 |
| The furnace | Wright of Derby's forges [R9] | 0 | 0 | 0 | 0 | 0 | 0 | 12 |
| The furnace | Bell Scott, Iron and Coal [R10] | 0 | 0 | 0 | 0 | 0 | 0 | 30 |
| The furnace | Monet's Gare Saint-Lazare [R11] | 0 | 0 | 0 | 0 | 0 | 0 | 7 |
| The furnace | Photographs of Bessemer converters [R12] | 2 | 8 | 0 | 0 | 0 | 1 | 13 |
| The furnace | Photographs of blast furnaces at night [R13] | 0 | 0 | 0 | 1 | 1 | 2 | 2 |
| The furnace | Photographs of a Victorian train shed [R14] | 0 | 0 | 0 | 0 | 0 | 1 | 7 |
| The pit | Doré's engravings for the Inferno [R15] | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| The pit | John Martin, Pandemonium and The Great Day of His Wrath [R16] | 0 | 0 | 0 | 0 | 0 | 0 | 22 |
| The pit | Bosch's hell panels [R17] | 1 | 0 | 0 | 0 | 0 | 0 | 37 |
| The pit | Bruegel's hells [R18] | 1 | 0 | 0 | 0 | 0 | 0 | 36 |
| The pit | Botticelli's Map of Hell and Inferno XVIII [R19] | 15 | 0 | 0 | 0 | 1 | 1 | 26 |
| The pit | Blake's drawings for the Inferno [R20] | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| The pit | Signorelli's The Damned and Memling's Last Judgement [R21] | 1 | 0 | 0 | 0 | 0 | 0 | 37 |
| The range | Remington's nocturnes and winter riders [R22] | 7 | 14 | 2 | 0 | 0 | 0 | 0 |
| The range | Charles M. Russell's range paintings [R23] | 4 | 0 | 0 | 2 | 0 | 0 | 28 |
| The range | Moran's canyons [R24] | 2 | 0 | 0 | 2 | 1 | 1 | 21 |
| The range | Bierstadt's Western landscapes [R25] | 14 | 0 | 0 | 1 | 0 | 0 | 16 |
| The range | Photographs of frontier trestles and grades [R26] | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| The range | Grabill's roundup photographs, 1887 [R27] | 9 | 0 | 0 | 0 | 0 | 0 | 13 |
| The range | Photographs of Texas Longhorn cattle [R28] | 19 | 2 | 1 | 0 | 0 | 0 | 11 |
| The weird west | Hard West 2 [R29] | 4 | 0 | 0 | 9 | 0 | 0 | 17 |
| The weird west | Weird West: Definitive Edition [R30] | 1 | 0 | 0 | 2 | 1 | 0 | 3 |
| The weird west | West of Dead [R31] | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| The weird west | Hunt: Showdown 1896 [R32] | 1 | 0 | 0 | 1 | 0 | 0 | 6 |
| The weird west | Evil West [R33] | 1 | 1 | 0 | 3 | 0 | 1 | 19 |
| The weird west | Blood West [R34] | 0 | 0 | 0 | 1 | 0 | 0 | 2 |
| The weird west | Darkest Dungeon® [R35] | 0 | 0 | 0 | 0 | 0 | 0 | 4 |
| The line | Last Train Home [R36] | 1 | 0 | 0 | 0 | 0 | 0 | 4 |
| The line | Choo-Choo Charles [R37] | 1 | 0 | 0 | 3 | 0 | 0 | 19 |
| The line | The Final Station [R38] | 0 | 0 | 0 | 2 | 0 | 3 | 2 |
| The line | Unrailed! [R39] | 1 | 3 | 2 | 6 | 0 | 0 | 19 |
| The line | Sunless Skies: Sovereign Edition [R40] | 1 | 0 | 0 | 0 | 0 | 0 | 8 |
| The line | Train Valley 2 [R41] | 14 | 2 | 3 | 6 | 0 | 0 | 22 |
| The line | Metro Exodus [R42] | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| The table | Monster Train [R43] | 2 | 3 | 1 | 2 | 1 | 0 | 17 |
| The table | Monster Train 2 [R44] | 2 | 0 | 1 | 6 | 0 | 0 | 10 |
| The table | Slay the Spire [R45] | 1 | 0 | 0 | 2 | 0 | 0 | 6 |
| The table | Balatro [R46] | 9 | 0 | 9 | 8 | 9 | 1 | 11 |
| The table | Wildfrost [R47] | 1 | 0 | 0 | 17 | 5 | 3 | 26 |
| The table | Cobalt Core [R48] | 0 | 0 | 0 | 8 | 2 | 5 | 2 |
| The table | Inscryption [R49] | 6 | 1 | 1 | 1 | 0 | 0 | 9 |

**Where the orange comes from** [counted: `measure_refs.py table --orange`]. In the old paintings it is brown and tan:
Bosch's hell panels 27 brown and 7 tan of 37 points; Bell Scott's yard 19 brown of 23; Charles M. Russell's range 11
brown and 14 tan of 28; Signorelli and Memling 15 tan of 27. Vivid orange is fire: Loutherbourg's furnace 14 of 27
[counted] [read R8, R10, R17, R21, R23, words mine]. Remington, Doré, A. J. Russell's photographs and the trestle
photographs hold none [counted].

## 4. The references, looked at

Caption for every table in this section: each row gives the light, the line, how figures are made and where the
interface sits, as the reference's pictures show them [read Rn, words mine]; palette words come from the measures
above [counted].

### The engine

| Reference | Light | Line | Figures | Interface |
|---|---|---|---|---|
| Turner, Rain, Steam and Speed [R1] | A gold and white haze of rain and steam; the engine a dark wedge coming out of it | Loose oil, almost no edge | A locomotive on a bridge, its firebox a red spot; a hare ahead of it | None |
| Currier & Ives railroad lithographs [R2] | Even print light; blue skies; one night sky red with a prairie fire | Hand-coloured lithograph, fine outline | Side-on 4-4-0s in red and yellow paint, balloon stacks, trains of yellow cars | A printed title under each |
| Nineteenth-century paintings of trains [R3] | Afternoon light over green valleys; one snowy station in blue-grey | Oil, soft | A small train far off in a landscape; Monet's engine head-on in snow, its lamps red | None |
| A. J. Russell's Union Pacific photographs [R4] | Flat albumen grey on a white mount | Photograph | A 4-4-0 side-on; a construction train; a trestle over a gulch | The mount's white border |
| Photographs of steam locomotives side-on [R5] | Studio-flat or overcast; sepia or grey | Photograph | 4-4-0, 0-4-0 and 2-4-0 engines broadside, rods and wheels clear | None |
| Photographs of steam locomotives at night [R6] | Sodium yellow and red lamps under a violet sky; steam lit from below | Photograph | A locomotive in its own steam; one engine black and gleaming under a white lamp | None |

### The furnace

| Reference | Light | Line | Figures | Interface |
|---|---|---|---|---|
| Menzel, The Iron Rolling Mill [R7] | One white-orange glow of hot iron in a brown hall | Oil, dense detail | Dozens of workers bent over the rolls | None |
| Loutherbourg, Coalbrookdale by Night [R8] | A furnace's yellow-orange blaze against a blue night | Oil | A town and horses in silhouette | None |
| Wright of Derby's forges [R9] | One hot bar lights the faces; the rest near black; one moon | Oil, candlelit | Smiths at the anvil, a family watching | None |
| Bell Scott, Iron and Coal [R10] | Daylight in a crowded yard; a red-hot bar | Oil, Pre-Raphaelite detail | Three strikers; a train on a viaduct behind | None |
| Monet's Gare Saint-Lazare [R11] | Blue, violet and white steam under an iron roof | Broken oil strokes | Locomotives half lost in their own steam | None |
| Photographs of Bessemer converters [R12] | A converter blowing a cone of fire in the dark; an old converter in a green garden | Photograph | The vessel; a man's shadow | None |
| Photographs of blast furnaces at night [R13] | Floodlit grey steel; a rose-violet gas flame on black; a works at night under white steam and a blue-grey sky; a furnace in rainbow floodlight | Photograph | Towers, pipes, stacks | None |
| Photographs of a Victorian train shed [R14] | Daylight through a glass roof | Photograph | Iron ribs over platforms, red brick | None |

### The pit

| Reference | Light | Line | Figures | Interface |
|---|---|---|---|---|
| Doré's engravings for the Inferno [R15] | Black-and-white engraving; light from above | Wood engraving, dense hatching | Charon, titans, bodies in a whirlwind, demons in the air | None |
| John Martin [R16] | Red lava light under a black sky; a white crack of light | Oil, vast scale | A palace of fire; a world splitting; tiny figures | None |
| Bosch's hell panels [R17] | Fire behind black ruins at the top of tall panels | Oil, crowded detail | Hybrid demons, ears, knives, bodies | None |
| Bruegel's hells [R18] | Brown and red; one grey-blue sky | Oil, crowded | Falling hybrid angels; skeletons in an army; a hellmouth | None |
| Botticelli's Map of Hell and Inferno XVIII [R19] | Parchment light | Pen and colour on parchment | Hell as a funnel of rings; rows of the damned | None |
| Blake's drawings for the Inferno [R20] | Pale paper; washes of blue, red and gold on one | Watercolour and pencil, some unfinished | Minos, Plutus, Lucifer; Dante and Virgil by a tower over a lake | None |
| Signorelli and Memling [R21] | Fresco daylight; a gold triptych | Fresco and oil | Crowds of the damned dragged by demons; a hellmouth with flames in the right panel | None |

### The range

| Reference | Light | Line | Figures | Interface |
|---|---|---|---|---|
| Remington's nocturnes and winter riders [R22] | Green-yellow moonlight on grass; white snow under grey sky | Oil, broad strokes | Riders, a wolf, a stagecoach at night; lone riders in snow | None |
| Charles M. Russell's range paintings [R23] | Bright prairie daylight; one gold dusk | Oil and watercolour, loose | Cowboys roping steers; riders; a street gunfight | None |
| Moran's canyons [R24] | Sun and mist in canyons; gold, rose and blue rock | Oil, luminous | Rock, falls, a rainbow | None |
| Bierstadt's Western landscapes [R25] | Light breaking through storm clouds; a gold sunset | Oil, luminous and detailed | Tiny buffalo in a gold haze | None |
| Photographs of frontier trestles and grades [R26] | Sepia daylight in snow and forest | Albumen photograph | Wooden trestles across gulches; track into a tunnel | Photographer's captions at the bottom |
| Grabill's roundup photographs [R27] | Flat sepia daylight; a low horizon | Photograph on a printed mount | A herd strung across the plain, riders small | The mount's border |
| Photographs of Texas Longhorn cattle [R28] | Daylight on grass | Photograph | Longhorn steers, horns as wide as their bodies are long | None |

### The weird west

| Reference | Light | Line | Figures | Interface |
|---|---|---|---|---|
| Hard West 2 [R29] | Blue moonlight on a train chased by riders; flat desert daylight on the tactics maps; one snowfield | 3D, three-quarter view from above | A posse on horseback; small gunfighters on the maps | A character sheet; a grid of playing cards beside a posse member |
| Weird West [R30] | Lamps in black rooms; one teal crypt | 3D, isometric, painted textures | Small figures from above | A violet radial wheel lower right; yellow ability tiles |
| West of Dead [R31] | Near-total black cut by hard white and a few orange lamps | Flat comic-ink shapes in 3D | A gunslinger with a flaming skull | Small icons at the corners |
| Hunt: Showdown 1896 [R32] | Hazy daylight in mountains and bayou; a burning town; blue moonlight indoors | Photoreal 3D | Stitched hulking monsters; hunters with rifles | None in these pictures |
| Evil West [R33] | Violet, blue and red light; a yellow-green blast; one warm dusk | Realistic 3D, saturated | A cowboy with an electric gauntlet; winged vampires | None in these pictures |
| Blood West [R34] | Candles and moonlight in dark wooden rooms | First-person 3D | A masked figure; an undead gunslinger's revolver | Small text bottom left |
| Darkest Dungeon [R35] | Torchlight on black stone; blood red | Inked 2D, heavy black outline, side-on | Four heroes facing four monsters | A dark panel across the lower third; a torch meter above |

### The line

| Reference | Light | Line | Figures | Interface |
|---|---|---|---|---|
| Last Train Home [R36] | Overcast daylight on marsh and snow; explosions | Realistic 3D, three-quarter view from above | The armoured train on a trestle; small soldiers | Portraits along the bottom; a clock and gauges |
| Choo-Choo Charles [R37] | Fire and lamps at night; one moonlit yard | Realistic 3D, first person | A spider-legged train with a face; a yellow locomotive in a shed | An upgrade board in blue chalk |
| The Final Station [R38] | Pastel sky: cream, pink, pale blue; dark interiors | Pixel art, side-on | The train side-on; silhouetted buildings | Small bars along the bottom; a green crafting tablet |
| Unrailed! [R39] | Flat bright daylight | Voxel cubes, isometric | A little train and players on a track of tiles | Small counters at the top |
| Sunless Skies [R40] | Lamps and a sun-like glow in violet and brown haze | Painted, top-down | A small flying locomotive among huge towers; a clock face | A text panel; region names in a serif face |
| Train Valley 2 [R41] | Flat bright daylight | Low-poly 3D, from above | Toy trains on islands | Round buttons around the edges |
| Metro Exodus [R42] | Grey snow light; one green-lit monster | Photoreal 3D | A gas-masked view; a monster | None in these pictures |

### The table

| Reference | Light | Line | Figures | Interface |
|---|---|---|---|---|
| Monster Train [R43] | Fire-lit iron | Painted 2D | Demons and angels on three stacked floors, a burning heart on top | Cards along the bottom; a book-styled menu |
| Monster Train 2 [R44] | Fire-lit iron; a gold-and-violet heaven | Painted 2D | The same three floors; a town with a train depot | Cards along the bottom |
| Slay the Spire [R45] | Painted dark dungeons, lit figures | Painted 2D, outlined | One hero, large monsters | Cards fanned along the bottom; intents over enemies |
| Balatro [R46] | Flat; a different swirling felt each screen | Pixel cards under a screen filter | Jokers on cards | A score panel at the left |
| Wildfrost [R47] | Snow daylight; warm rooms | Painted 2D, cosy | Small round figures on cards | Units as cards on a two-row board |
| Cobalt Core [R48] | Flat saturated red, blue or violet starfields | Pixel art | Two ships, one above the other; animal crew portraits | Cards along the bottom; a number under each column |
| Inscryption [R49] | Candles in a black cabin | Painted 3D, pixel cards | Carved figurines; eyes in the dark | The cards on the table |

## 5. Fire without orange on black

The theme's fire, furnaces and Hell pull toward the barred look (finding 1). Caption for the table: each picture that
carries fire, a furnace, Hell or a Western night, measured alone, printed by `measure_refs.py pictures`; the table
before it gives each set's means [counted].

| Reference | Picture | Dominant | Red + orange | Near-black | Saturated | Mean L* | Chroma |
|---|---|---|---|---|---|---|---|
| Turner, Rain, Steam and Speed [R1] | Turner - Rain, Steam and Speed - National Gallery file.jpg | orange | 17% | 2% | 22% | 59 | 14.7 |
| Photographs of steam locomotives at night [R6] | RZD ER-774-38 steam locomotive at night. (16342810617).jpg | violet | 2% | 19% | 44% | 32 | 18.6 |
| Photographs of steam locomotives at night [R6] | RZD ER-774-38 steam locomotive at night. (15908546523).jpg | rose | 26% | 26% | 69% | 28 | 21.8 |
| Photographs of steam locomotives at night [R6] | RZD ER-774-38 steam locomotive at night. (16528743835).jpg | violet | 20% | 10% | 85% | 49 | 33.1 |
| Photographs of steam locomotives at night [R6] | RZD ER-774-38 steam locomotive at night. (16341116158).jpg | orange | 8% | 18% | 9% | 32 | 13.7 |
| Photographs of steam locomotives at night [R6] | Night Steam- Locomotive 542 - November 2016.jpg | orange | 4% | 88% | 5% | 10 | 3.1 |
| Loutherbourg, Coalbrookdale by Night [R8] | Philipp Jakob Loutherbourg d. J. 002.jpg | orange | 31% | 44% | 32% | 30 | 17.9 |
| Photographs of Bessemer converters [R12] | Bessemer converter (iron into steel), Allegheny Ludlum Steel 1a35063v.jpg | orange | 18% | 80% | 18% | 16 | 11.2 |
| Photographs of Bessemer converters [R12] | Bessemer converter Långshyttan.jpg | lime | 9% | 30% | 31% | 33 | 16.4 |
| Photographs of blast furnaces at night [R13] | DSC03739 Blast Furnace 1 at Night, voestalpine Donawitz, 2026-02.jpg | grey | 0% | 19% | 0% | 50 | 0.0 |
| Photographs of blast furnaces at night [R13] | Flaring of Blast Furnace Gas at Night.jpg | rose | 3% | 83% | 16% | 9 | 7.9 |
| Photographs of blast furnaces at night [R13] | DSC03947 Blast Furnaces and Sinter Plant at Night, voestalpine Leoben-Donawitz, 2026-02.jpg | orange | 3% | 32% | 3% | 30 | 8.8 |
| Photographs of blast furnaces at night [R13] | Duisburg Landschaftspark blast furnace 2 at night.jpg | azure | 4% | 74% | 16% | 17 | 10.4 |
| Doré's engravings for the Inferno [R15] | Gustave Doré - Dante Alighieri - Inferno - Plate 9 (Canto III - Charon).jpg | grey | 0% | 29% | 0% | 42 | 4.2 |
| Doré's engravings for the Inferno [R15] | Gustave Doré - Dante Alighieri - Inferno - Plate 65 (Canto XXXI - The Titans).jpg | grey | 0% | 9% | 0% | 49 | 5.4 |
| Doré's engravings for the Inferno [R15] | Gustave Doré - Dante Alighieri - Inferno - Plate 22 (Canto VII - Hoarders and Wasters).jpg | grey | 0% | 8% | 0% | 60 | 7.0 |
| Doré's engravings for the Inferno [R15] | Wrathful souls fighting upon the Styx, illustration to Dante’s Inferno by Gustave Doré.jpg | grey | 0% | 18% | 0% | 47 | 2.1 |
| Doré's engravings for the Inferno [R15] | Francesca da Rimini and Paolo among the lustful, carried by the infernal whirlwind, illustration to Dante’s Inferno by Gustave Doré.jpg | grey | 0% | 9% | 0% | 43 | 2.1 |
| Blake's drawings for the Inferno [R20] | Illustrations to Dante's Divine Comedy object 14 Butlin 812-14 Plutus.jpg | grey | 0% | 0% | 0% | 74 | 4.2 |
| Blake's drawings for the Inferno [R20] | Illustrations to Dante's Divine Comedy object 9 Butlin 812-9Minos.jpg | orange | 4% | 9% | 6% | 55 | 8.0 |
| Blake's drawings for the Inferno [R20] | Illustrations to Dante's Divine Comedy, object 72 Butlin 812-69 recto Lucifer.jpg | orange | 3% | 2% | 3% | 69 | 5.9 |
| Blake's drawings for the Inferno [R20] | Illustrations to Dante's Divine Comedy object 17 Butlin 812-17 Dante and Virgil about to Pass the Stygian Lake.jpg | grey | 0% | 0% | 0% | 74 | 7.8 |
| Remington's nocturnes and winter riders [R22] | Frederic Remington - Fired On - Google Art Project.jpg | lime | 0% | 50% | 46% | 31 | 20.7 |
| Remington's nocturnes and winter riders [R22] | Frederic Remington - The Herd Boy - Google Art Project.jpg | orange | 1% | 5% | 1% | 72 | 4.9 |
| Remington's nocturnes and winter riders [R22] | Frederic Remington - Moonlight, Wolf.jpg | yellow | 0% | 18% | 44% | 35 | 17.8 |
| Remington's nocturnes and winter riders [R22] | A Taint on the Wind.jpg | lime | 0% | 43% | 23% | 31 | 12.0 |
| Remington's nocturnes and winter riders [R22] | Frederic Remington The Scout Friends or Foes.jpg | grey | 1% | 2% | 1% | 67 | 9.2 |

Caption for this list: the readings of the table above and of Hard West 2's first screenshot, printed by `pictures
--only hard-west-2` [counted]; what each shows is read from the picture [read Rn, words mine].

- **Lit skies hold fire as an accent.** Under a violet sodium sky a locomotive's lamps and firebox read 2% and 20% red
  plus orange with 19% and 10% near-black; the Leoben-Donawitz works at night, its steam lit white against a
  blue-grey sky, 3% and 32%; Hard West 2's riders beside a train by blue moonlight 0% and 28%, led by azure at chroma
  25.8 [counted] [read R6, R13, R29].
- **Black skies make any flame black-led.** The gas flare burns rose and violet, and is 83% near-black; the Bessemer
  blow 80%; Locomotive 542 under one lamp 88% [counted] [read R13, R12, R6].
- **Fire in daylight is gold.** Turner's engine comes out of rain and steam lit gold: 17% red plus orange but 2%
  near-black at L* 59, still orange-led [counted] [read R1].
- **Hell without colour.** Doré's five engravings hold no saturated pixel at 8% to 29% near-black; Blake's drawings 0%
  to 4% red plus orange on pale paper [counted] [read R15, R20].
- **A Western night drawn green.** Remington's Fired On and A Taint on the Wind are led by lime at 0% red plus orange,
  though 50% and 43% near-black; Moonlight, Wolf is led by yellow at 18% [counted] [read R22].
- **What this suggests.** Fire and Hell can stay without orange on black when the ground is coloured (a violet,
  blue or green night) or light (haze, paper), and fire is the smallest hot thing in it [inferred from the readings
  above]. The near-black then comes from silhouettes, never from the sky [judged].

## 6. Five look directions

Caption for this section: each direction is my proposal [judged]; its figures are from `measure_refs.py counts` and
`hues` on the references it cites [counted]. None is led by orange or near-black (T6's rule) [read R57]. A direction
gives a dominant hue, a light, and the references that carry it; T6 seats take one each [read R57].

### A. Sodium violet: the night line

- **Hue and light.** Dominant violet, with rose beside it: the underworld's night is a violet sky lit from below by
  lamps, the firebox and the damned's own glow, never black. Low to mid key [judged].
- **Train, Hell, comedy.** The train is dark iron edged in lamp yellow; Cow Hell's stockyards and furnaces glow violet
  through steam. The fire is the small yellow-white of lamps and sparks [judged].
- **Carried by.** The steam locomotives at night, violet 15% and magenta plus rose 14% of all pixels; Balatro violet
  9%; Wildfrost 5%; Cobalt Core 7% rose and violet; The Final Station, led by rose; the blast furnaces at night, led
  by rose from the gas flare [counted] [read R6, R13, R38, R46, R47, R48]. Its six references: red plus orange 9.3%,
  near-black 37.4%, figure-band edges 12.9% [counted].
- **Watch.** Violet sits by delve's kept indigo, violet and azure [read R60]: keep it warm, toward rose. The night must
  stay violet, not black: a sky over 45% near-black makes the screen black-led (section 5) [inferred].

### B. Moonlit lime: Remington's range

- **Hue and light.** Dominant lime, the yellow-green of Remington's moonlight. Flat, dim moonlight with no black: the
  dark is a deep green, and figures are dark shapes against a lit ground [judged].
- **Train, Hell, comedy.** The range of Cow Hell at night: grass, cattle and track in lime and green, the train a
  dark silhouette with lit windows. Hell's fires are white-yellow points [judged].
- **Carried by.** Remington's nocturnes, lime 14% and yellow 7% of all pixels, the only reference led by lime; the
  Bessemer converter in a green garden 8%; Unrailed! and Monster Train 3%; the Longhorns 2% [counted] [read R22, R12,
  R39, R43, R28]. Its five references: red plus orange 12.0%, near-black 28.3% [counted].
- **Watch.** Only one reference holds lime as a ground; the rest hold it as an accent [counted]. One hue on the whole
  ground risks the figures losing their outline, as beast found for its own lime direction [read R58]: the second
  colour goes on things, never the ground [judged]. Lime is next to beast's kept bottle green [read R61] [inferred].

### C. Steam yellow: rain, steam and speed

- **Hue and light.** Dominant lemon yellow near 60 degrees: a high-key haze of steam and smoke lit from inside, out
  of which the engine and "enormous silhouettes" come dark [judged] [read R63].
- **Train, Hell, comedy.** Cow Hell as weather: sulphur steam, yellow sky, the train cutting through it; Hell is what
  looms in the haze. Fire is white heat, not orange [judged].
- **Carried by.** The Longhorns 19% yellow of all pixels, Botticelli's map 15%, Bierstadt 14%, Train Valley 2 14%,
  the train paintings 10%, Grabill's roundup 9%; Turner gives the light at 2% near-black and L* 59 [counted] [read R1,
  R3, R19, R25, R27, R28, R41]. Its seven references: red plus orange 17.3%, near-black 10.5%; six of the seven are
  led by orange [counted].
- **Watch.** Yellow drifts to gold, and gold is the orange band (15 to 45 degrees of hue) [read R52]: Turner himself
  measures orange-led [counted]. Keep it lemon and white. Yellow is the first game's third hue, 14% of its
  references' saturated pixels [read R59] [counted].

### D. Blue-fire azure: the works at dusk

- **Hue and light.** Dominant azure and cyan: a blue dusk or moonlit night in which Hell's fires burn blue-white, as
  gas and the Bessemer blow do. Mid key, cool [judged].
- **Train, Hell, comedy.** The Company Town and the furnaces are blue steel under floodlight; the train's lamps and
  the fire are the only warm points [judged] [read R63].
- **Carried by.** Wildfrost 17% cyan and azure of all pixels, Hard West 2 9% (its moonlit train chase led by azure),
  Cobalt Core 8% (led by azure), Unrailed! and Monster Train 2 6%, Monet's Arrival of the Normandy Train led by azure
  [counted] [read R11, R29, R39, R44, R47, R48]. Its six references: red plus orange 13.5%, near-black 32.9%; four of
  the six are led by orange [counted].
- **Watch.** Azure is delve's [read R60] and cyan beast's lead [read R61]: this direction is the nearest to both
  earlier games [inferred]. Blue fire must read as fire: white cores and sparks [judged].

### E. The step further: an engraved underworld with one hand-laid rose

- **Hue and light.** The underworld drawn as Doré drew the Inferno: grey hatching at mid key, light from above, no
  black fill. Only the train and the cow are coloured, by hand, in one hot rose, so rose leads the saturated pixels
  [judged].
- **Train, Hell, comedy.** The grey is the horror and the scale; the rose is the joke and the hero: a pink cow on a
  rose-painted stolen train cutting through an engraving of Hell. Each installed carriage adds its colour to the
  only coloured thing on screen (LN222) [judged] [read R63].
- **Carried by.** Doré's engravings (grey, 15% near-black), A. J. Russell's photographs and the trestle photographs
  (grey), Blake's drawings (2% red plus orange), Currier & Ives' hand-coloured prints, The Final Station's rose skies
  [counted] [read R2, R4, R15, R20, R26, R38]. Its six references: red plus orange 1.9%, near-black 10.0%, three of
  six led by no hue [counted].
- **Watch.** Its references are the busiest: figure-band edges 38.8%, Doré alone 72.4% [counted]. Hatching goes
  above and below the figure band, coarse where figures stand [judged]. Rose drifts to red, and red counts with
  orange [read R52]. Rose is the Beast's own pink in beast's kept style [read R61] [inferred].

## 7. The drawn train (LN222)

Caption for the D7 table: each row is read from the store screenshot it names, at its full 1920 x 1080 size; part
sizes are my reading by eye of that picture, rounded [read Rn, words mine; sizes judged].

| Game | How it draws it: side-on, top-down, cutaway; painted or rendered | How an added part shows on it | Parts at once, and how each reads at the screen's size | Cite |
|---|---|---|---|---|
| Sunless Skies | Top-down, painted; the locomotive is a small lit shape among huge dark structures | No part shows on the drawn locomotive in these six pictures | One locomotive about a fifteenth of the screen's width, read by its headlamp beam alone | [R40], its fourth screenshot |
| Last Train Home | Three-quarter view from above, rendered 3D | Each wagon is its own model: armoured, covered, flat | The locomotive, its tender and about six wagons along a diagonal, the locomotive about a third of the width | [R36], its first screenshot |
| FTL: Faster Than Light | Top-down cutaway, drawn 2D | A system shows as an icon in its room; a weapon as a mount on the hull and a slot in the bar below | About a dozen rooms across half the screen, each roughly 70 px square, with crew sprites a third of a room tall | [R50], its first screenshot |
| Spiritfarer | Side-on, hand-drawn 2D | Each building stands on the deck as its own house shape, stacked upward on a build grid | About a dozen buildings across two-thirds of the width, each 100 to 250 px wide, read by its outline and roof colour | [R51], its second screenshot |
| Monster Train | Side-on cutaway of the inside, painted 2D | A unit stands on one of three stacked floors; the train's outside is not shown in a fight | Three floors over about 60% of the width, up to four units a floor, each about 150 px tall | [R43], its first screenshot |
| Cobalt Core | Top-down, pixel art | A part is one more tile in the ship's row | About six parts, each about 50 px wide, read by its icon and the number under its column | [R48], its first screenshot |
| The Final Station | Side-on, pixel art | Not shown in these pictures | Two or three carriages across the frame, each 400 to 650 px wide, with vents, boxes and windows in grey | [R38], its first and fourth screenshots |

**How many carriages fit side-on.** The shell's design box is 1024 to 1440 px wide; a 2560 px screen draws the
1440 box 1.6 times larger [read R62]. Counting the locomotive as one carriage long, as The Final Station draws it,
and a carriage three times as long as it is tall, as The Final Station's and Currier & Ives' are [read R38, R2, words
mine; proportion judged by eye], a train across the box's whole width gives [inferred]:

| Locomotive and carriages | Each at 1024 wide | Each at 1440 wide | Each at 2560 wide |
|---|---|---|---|
| 6 | 171 x 57 px | 240 x 80 px | 384 x 128 px |
| 9 | 114 x 38 px | 160 x 53 px | 256 x 85 px |
| 12 | 85 x 28 px | 120 x 40 px | 192 x 64 px |

Caption for this list: what the table means, from the rows above and the D7 table [inferred].

- At nine across the narrowest box a carriage is about the size of Spiritfarer's smaller buildings at 1920 px scaled
  to 1024 (100 px wide becomes 53) and larger than FTL's rooms (70 becomes 37): big enough to read by outline and one
  colour, too small for a card's art and words [inferred from the D7 rows].
- A train across the whole width leaves the foes no ground beside it on the same line; across half the width, nine
  carriages are 57 px wide at 1024, the size of FTL's rooms [inferred]. The figure band, rows 430 to 880 of 1080, is
  42% of the screen's height [read R52]: the train, the foes and the hand share it [inferred].

## 8. "Fully rendered" (LN221): painted or rendered

The owner asked for "a fully rendered side-on locomotive" [read R63]. Caption for this section: the readings of each
finish, by the means of `references.json` over the games named [counted], and what they suggest [inferred].

| Finish | Games | Chroma | Near-black | Red + orange | Mean L* | Band edges |
|---|---|---|---|---|---|---|
| Rendered 3D, realistic | Hard West 2, Weird West, West of Dead, Hunt: Showdown 1896, Evil West, Blood West, Last Train Home, Choo-Choo Charles, Metro Exodus, Inscryption | 9.4 | 59% | 8% | 23 | 14.7% |
| Rendered 3D, toy | Train Valley 2, Unrailed! | 18.6 | 1% | 21% | 57 | 14.2% |
| Painted or drawn 2D | Darkest Dungeon, Sunless Skies, Monster Train, Monster Train 2, Slay the Spire, Wildfrost | 13.0 | 54% | 12% | 25 | 14.3% |
| Pixel art | The Final Station, Cobalt Core, Balatro | 21.2 | 40% | 5% | 37 | 9.9% |
| Paintings, prints, engravings | the 19 Commons sets of paintings | 14.2 | 23% | 19% | 43 | 29.6% |

- **The fork.** "Fully rendered" reads two ways [judged]: painted to a finish, as Monster Train and Slay the Spire are
  [read R43, R45]; or rendered from models, as Last Train Home's train is [read R36]. The owner had the third game's
  pictures made fully 3D by another model [read R56]; for this game this session makes the pictures (LN209) [read R63].
- **Painted.** A painted train is one picture or a set of painted carriages composed side-on; the period's paintings
  give its light (Turner, Monet, Remington) [read R1, R11, R22]. Each carriage a card changes is a new painting, and
  the image tool must keep one train across them [inferred] [read R64].
- **Rendered.** T6 allows a built treatment, models of cubes rendered by the yard's own tool, only where the theme's
  kind of game is made of blocks [read R57]. A train is parts in a row, so a carriage per model, swapped as cards are
  installed, is the closest fit to LN222 [inferred]; a rendered train that is not made of blocks has no route in the
  harness yet (Q-look-1) [inferred]. The realistic rendered games are the greyest and darkest finish (chroma 9.4,
  59% near-black) [counted]: a rendered look needs its colour put in on purpose [inferred].
- **Either way.** The drawn train is side-on and seen whole (LN221); Last Train Home's view from above and Monster
  Train's cutaway are other games' choices [read R36, R43] [judged].

## 9. Copy checks

Caption for the table: the defining thing and what is shared are read from the store screenshots [read Rn, words
mine]; Row is the row in `belongs/look.json`; the line that keeps this game its own is my judgement [judged].

| Game | Its defining thing | What this game shares with it | The line that keeps this game its own | Row |
|---|---|---|---|---|
| Monster Train [R43] | A train to Hell drawn as a cutaway of three stacked floors, a burning heart on top | A train, Hell, cards that stay and fight | The whole train side-on from outside, one carriage after another; no floors, no heart to defend | look-4 |
| Darkest Dungeon [R35] | Four heroes side-on facing four monsters, inked, torch-lit gothic | Side-on fights in a Gothic underworld | One cow and her train, not a party in a line; no torch meter; not its black | look-2 |
| The Final Station [R38] | A side-on pixel train under pastel skies | A train drawn side-on | Its finish, scale and skies; carriages that change with each card | look-20 |
| Hard West 2 [R29] | A posse riding beside a train by moonlight, chasing the Ghost Train | Riders beside a moving train | The game's own riders and night; the Devil beside the train is the owner's boss | look-11 |
| Sunless Skies [R40] | A small flying locomotive from above among huge dark painted towers | A Gothic locomotive | On rails, side-on, large on screen | look-22 |
| Choo-Choo Charles [R37] | A train monster: a locomotive with a face on spider legs | A train in horror | No train with a face and legs among the foes | look-19 |
| Spiritfarer [R51] | A boat with houses stacked on its deck, a build grid over it | A vehicle that grows by what is built on it | Carriages along a line, each one card | look-26 |

## 10. What this means for T6

Caption for this list: each bullet's figures are from `references.json` and the art check's rules as cited [counted]
[read R52, R53]; what follows from them is marked.

- **The red-plus-orange line is 12.8%.** The art check fails a cast whose red plus orange exceeds the references'
  mean [read R53]; here it is 12.8% (median 10.9%, p10 to p90 1.7% to 28.4%) [counted]. Fire stays small (section 5)
  [inferred].
- **The vibrancy band is 6.0 to 19.1.** A cast's mean chroma outside the references' p10 to p90 fails [read R53].
  These references are old paintings and dark games, and their p90 is 19.1, under beast's 26.5 [counted] [read R58].
  The owner asked for vibrancy [read R57]. A treatment as saturated as Cobalt Core (32.3) or Wildfrost (24.3) fails
  this reading while doing what he asked (Q-look-4) [counted] [inferred].
- **The references are dark; the rule against black is T6's own.** Near-black averages 34% here (p90 75%) [counted].
  A near-black-led style would sit inside these references; T6's rule, not their spread, refuses it [read R57]
  [inferred].
- **Busyness.** Edges where figures stand run 7.5% to 33.6% (p10 to p90) [counted]. The art check holds plates to the
  accepted screens' busiest, once a screen is accepted [read R53]. The period's hatching and ironwork are busy (Doré
  72.4%, the paintings 29.6%) [counted]: keep them out of the figure band [inferred].
- **Distance from earlier games.** The first game's references are orange and red with yellow third, 44%, 31% and 14%
  of their saturated pixels [read R59] [counted]; delve's kept style is indigo, violet and azure [read R60]; beast's
  kept style is cyan-led with a bottle-green line and its hero's pink [read R61]. B (lime) and C (yellow) are furthest
  from delve and beast; A sits by delve's violet, D between delve's azure and beast's cyan, E's rose by beast's pink
  [inferred].
- **The send-up's lines.** No picture of a real person or a company's mascot was fetched: a photograph of named
  officers at the Union Pacific's last rail was passed over, and a train-shed photograph with a passer-by as its
  subject was left out after looking [judged]. The look rows in `belongs/look.json` list what each game owns [read: the
  file].
- **Share-alike pictures.** 8 of the 90 Commons files are CC BY-SA [read: Commons' licence data, 2026-12-13]
  [counted]. They are measured and never shipped, so no credit is owed in the game (B5.26-licence) [read R66]
  [inferred].

## 11. Questions for later stages

- **Q-look-1** (LN221, LN209; T6): Is the train painted or rendered from models, and which finish do the grounds
  take beside it? "Fully rendered" reads both ways, the finishes measure apart, and T6's built route takes only
  models of cubes. [inferred: from section 8]
- **Q-look-2** (LN222; T6): How does an installed card change its carriage at about 114 by 38 px: by outline, by one
  colour, by an emblem? The D7 games show parts by their own shapes at sizes like these. [inferred: from section 7]
- **Q-look-3** (LN221, L58; T6): Which ground keeps fire, sparks and Hell under the 12.8% red-plus-orange line: a lit
  sky, a coloured night or paper? Section 5 measures each. [inferred: from sections 5 and 10]
- **Q-look-4** (LN221; T6): Does a treatment as vibrant as the owner asked fit the references' chroma band of 6.0 to
  19.1, or must the references gain the colour it uses? The table's card games run over 19.1. [inferred: from
  section 10]
- **Q-look-5** (LN219, LN220; T6, T3): Where do foes stand beside a side-on train: ahead on the track, alongside, on
  the roof, behind, and does the figure band hold the train and the foes at once? A train across the whole width
  leaves foes no ground on its line. [inferred: from section 7]
- **Q-look-6** (LN210; T6): How is the cow drawn so that she reads as the hero, not as cattle? The range's cattle
  are a herd: Grabill's roundup, the Longhorns. [inferred: from the range family, section 4]
- **Q-look-7** (B5.25-kind; T6): How does the screen still read as a deckbuilder's fight, hand below, foes with
  intents, when the train takes the figure band? Every table game keeps a hand along the bottom. [inferred: from the
  table family, section 4]
- **Q-look-8** (LN221; T6): How does a Doré-like Gothic underworld stay clear of busy screens? Its references measure
  the busiest edges of all. [inferred: from sections 3 and 10]

## Not reached

- Builder's photographs of 4-4-0s from a builder's own archive: Commons' file search gave scattered locomotive
  photographs, used as R5; the category was not browsed. The browser was not needed.
- Driving wheels and connecting rods as a set: two file searches gave diesel locomotives and diagrams; not pursued, so
  "connecting rods pumping" has no reference of its own beyond R5's broadside engines.
- Commons' rate limit: per-file requests met HTTP 429 with waits of 45 to 600 seconds; the script now asks 50 titles
  a request. Sets were cut to 1 to 6 files each to keep requests few.
- Pictures left out after looking: an encyclopedia figure and a scanned page among the Bessemer files, two unfinished
  Botticelli drawings, a train-shed photograph with a passer-by as its subject, a station exterior, a duplicate
  Longhorn photograph.

## References

| Id | Site | Title | Read | Used for |
|---|---|---|---|---|
| R1 | Wikimedia Commons | Turner, Rain, Steam and Speed (1 file) | 2026-12-13, API (file search, imageinfo, licence data) | Measured; the light of direction C |
| R2 | Wikimedia Commons | Currier & Ives railroad lithographs (6 files) | 2026-12-13, API (file search, imageinfo, licence data) | Measured; the train as a print; direction E; the carriage's proportion |
| R3 | Wikimedia Commons | Nineteenth-century paintings of trains (4 files) | 2026-12-13, API (file search, imageinfo, licence data) | Measured; direction C |
| R4 | Wikimedia Commons | A. J. Russell's Union Pacific photographs (4 files) | 2026-12-13, API (file search, imageinfo, licence data) | Measured; direction E |
| R5 | Wikimedia Commons | Photographs of steam locomotives side-on (5 files) | 2026-12-13, API (file search, imageinfo, licence data) | Measured; the broadside engine |
| R6 | Wikimedia Commons | Photographs of steam locomotives at night (5 files) | 2026-12-13, API (file search, imageinfo, licence data) | Measured; fire under a lit sky; direction A |
| R7 | Wikimedia Commons | Menzel, The Iron Rolling Mill (1 file) | 2026-12-13, API (file search, imageinfo, licence data) | Measured; the furnace |
| R8 | Wikimedia Commons | Loutherbourg, Coalbrookdale by Night (1 file) | 2026-12-13, API (file search, imageinfo, licence data) | Measured; fire on a night sky |
| R9 | Wikimedia Commons | Wright of Derby's forges (3 files) | 2026-12-13, API (file search, imageinfo, licence data) | Measured; the forge in the dark |
| R10 | Wikimedia Commons | Bell Scott, Iron and Coal (1 file) | 2026-12-13, API (file search, imageinfo, licence data) | Measured; the furnace by day |
| R11 | Wikimedia Commons | Monet's Gare Saint-Lazare (4 files) | 2026-12-13, API (file search, imageinfo, licence data) | Measured; steam; direction D |
| R12 | Wikimedia Commons | Photographs of Bessemer converters (2 files) | 2026-12-13, API (file search, imageinfo, licence data) | Measured; fire on black; direction B |
| R13 | Wikimedia Commons | Photographs of blast furnaces at night (4 files) | 2026-12-13, API (file search, imageinfo, licence data) | Measured; fire on black and at dusk; directions A and D |
| R14 | Wikimedia Commons | Photographs of a Victorian train shed (2 files) | 2026-12-13, API (file search, imageinfo, licence data) | Measured; the train shed |
| R15 | Wikimedia Commons | Doré's engravings for the Inferno (5 files) | 2026-12-13, API (file search, imageinfo, licence data) | Measured; Hell without colour; direction E |
| R16 | Wikimedia Commons | John Martin, Pandemonium and The Great Day of His Wrath (2 files) | 2026-12-13, API (file search, imageinfo, licence data) | Measured; Hell in fire |
| R17 | Wikimedia Commons | Bosch's hell panels (3 files) | 2026-12-13, API (file search, imageinfo, licence data) | Measured; where the orange comes from |
| R18 | Wikimedia Commons | Bruegel's hells (3 files) | 2026-12-13, API (file search, imageinfo, licence data) | Measured; Hell crowded |
| R19 | Wikimedia Commons | Botticelli's Map of Hell and Inferno XVIII (2 files) | 2026-12-13, API (file search, imageinfo, licence data) | Measured; direction C |
| R20 | Wikimedia Commons | Blake's drawings for the Inferno (4 files) | 2026-12-13, API (file search, imageinfo, licence data) | Measured; Hell on paper; direction E |
| R21 | Wikimedia Commons | Signorelli's The Damned and Memling's Last Judgement (2 files) | 2026-12-13, API (file search, imageinfo, licence data) | Measured; Hell in paint |
| R22 | Wikimedia Commons | Remington's nocturnes and winter riders (5 files) | 2026-12-13, API (file search, imageinfo, licence data) | Measured; a Western night drawn green; direction B |
| R23 | Wikimedia Commons | Charles M. Russell's range paintings (4 files) | 2026-12-13, API (file search, imageinfo, licence data) | Measured; the range by day |
| R24 | Wikimedia Commons | Moran's canyons (4 files) | 2026-12-13, API (file search, imageinfo, licence data) | Measured; the range's rock |
| R25 | Wikimedia Commons | Bierstadt's Western landscapes (4 files) | 2026-12-13, API (file search, imageinfo, licence data) | Measured; direction C |
| R26 | Wikimedia Commons | Photographs of frontier trestles and grades (4 files) | 2026-12-13, API (file search, imageinfo, licence data) | Measured; trestles; direction E |
| R27 | Wikimedia Commons | Grabill's roundup photographs, 1887 (2 files) | 2026-12-13, API (file search, imageinfo, licence data) | Measured; the herd; direction C |
| R28 | Wikimedia Commons | Photographs of Texas Longhorn cattle (3 files) | 2026-12-13, API (file search, imageinfo, licence data) | Measured; the cattle; directions B and C |
| R29 | Steam store, app 1282410 | Hard West 2 (Ice Code Games) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at |
| R30 | Steam store, app 1097350 | Weird West: Definitive Edition (WolfEye Studios) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at |
| R31 | Steam store, app 1016790 | West of Dead (Upstream Arcade) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at |
| R32 | Steam store, app 594650 | Hunt: Showdown 1896 (Crytek) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at |
| R33 | Steam store, app 1065310 | Evil West (Flying Wild Hog) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at |
| R34 | Steam store, app 1587130 | Blood West (Hyperstrange) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at |
| R35 | Steam store, app 262060 | Darkest Dungeon® (Red Hook Studios) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at |
| R36 | Steam store, app 1469610 | Last Train Home (Ashborne Games) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at |
| R37 | Steam store, app 1766740 | Choo-Choo Charles (Two Star Games) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at |
| R38 | Steam store, app 435530 | The Final Station (DO MY BEST) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at |
| R39 | Steam store, app 1016920 | Unrailed! (Indoor Astronaut) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at |
| R40 | Steam store, app 596970 | Sunless Skies: Sovereign Edition (Failbetter Games) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at |
| R41 | Steam store, app 602320 | Train Valley 2 (Alexey Davydov, Sergey Dvoynikov, Timofey Shargorodskiy, Flazm) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at |
| R42 | Steam store, app 412020 | Metro Exodus (4A Games) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at |
| R43 | Steam store, app 1102190 | Monster Train (Shiny Shoe) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at |
| R44 | Steam store, app 2742830 | Monster Train 2 (Shiny Shoe) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at |
| R45 | Steam store, app 646570 | Slay the Spire (Mega Crit) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at |
| R46 | Steam store, app 2379780 | Balatro (LocalThunk) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at |
| R47 | Steam store, app 1811990 | Wildfrost (Deadpan Games, Gaziter) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at |
| R48 | Steam store, app 2179850 | Cobalt Core (Rocket Rat Games) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at |
| R49 | Steam store, app 1092790 | Inscryption (Daniel Mullins Games) | 2026-12-13, API (appdetails: screenshots, short description) | Measured; looked at |
| R50 | Steam store, app 212680 | FTL: Faster Than Light (Subset Games) | 2026-12-13, API (appdetails); its first six screenshots fetched to the cache and looked at, not measured | The drawn train (D7) |
| R51 | Steam store, app 972660 | Spiritfarer®: Farewell Edition (Thunder Lotus) | 2026-12-13, API (appdetails); its first six screenshots fetched to the cache and looked at, not measured | The drawn train (D7) |
| R52 | This repository | `yard/tools/art/check/measure.py` | 2026-12-13, the file at the lane's head | The colour and edge method; the figure band |
| R53 | This repository | `yard/tools/art/check/rules.ts` and `pixels.ts` | 2026-12-13, the file at the lane's head | Spread, dominant band, the method hash; the hue, vibrancy and busyness rules |
| R54 | This repository | `yard/tools/art/check/references.ts` and `record.ts` | 2026-12-13, the file at the lane's head | How the harness records research measures |
| R55 | This repository | `docs/yard/BRIEF.md` 5.1, the owner at review stop 1 | 2026-12-13, the file at the lane's head | "all of your designs are primarily orange/black" |
| R56 | This repository | `docs/yard/BRIEF.md` 5.35 | 2026-12-13, the file at the lane's head | The third game's pictures made fully 3D by another model |
| R57 | This repository | `yard/harness/stages/T6.draft.md` and `T6.judge.md` | 2026-12-13, the file at the lane's head | T6's seats and built treatments; no treatment led by orange or near-black; vibrancy; busy screens |
| R58 | This repository | `docs/yard/beast/research/look.md` | 2026-12-13, the file at the lane's head | Beast's method, cuts, references and directions |
| R59 | This repository | `yard/tools/art/check/references/four-dollars.json` | 2026-12-13, the file at the lane's head | The first game's references' bands |
| R60 | This repository | `docs/yard/delve/style/packet.md` | 2026-12-13, the file at the lane's head | Delve's kept style |
| R61 | This repository | `docs/yard/beast/style/draft-2.md` | 2026-12-13, the file at the lane's head | Beast's kept style, gloss |
| R62 | This repository | `yard/packages/shell/src/layout/screens.ts` and `yard/tools/art/check/screens.test.ts` | 2026-12-13, the file at the lane's head | The design box; the size grid |
| R63 | This repository | `yard/runs/last-train/late-notes.md`, LN209 to LN225, and `docs/yard/BRIEF.md` 5.37 | 2026-12-13, the file at the lane's head | The owner's theme, pitch and art direction |
| R64 | This repository | `docs/yard/research/art-lessons-local.md` | 2026-12-13, the file at the lane's head | Keeping one look across an image tool's pictures |
| R65 | This repository | `yard/runs/last-train/results/T1/r1/p0/architect.md` | 2026-12-13, the file at the lane's head | The contract: tags, shapes, families |
| R66 | This repository | `yard/runs/last-train/briefs/T1/r1/p0/unit.md` | 2026-12-13, the file at the lane's head | The stage's lines, B5.26-licence among them |

### The pictures by file name

Each name is the file's title on Wikimedia Commons; the licence is as Commons records it, read through its API on
2026-12-13. The same names are in `references/sources.json`.

| Set | Commons file names |
|---|---|
| R1, Turner, Rain, Steam and Speed (1) | Turner - Rain, Steam and Speed - National Gallery file.jpg (Public domain) |
| R2, Currier & Ives railroad lithographs (6) | American railroad scene- snowbound LCCN90708619.jpg (Public domain); American railroad scene- lightning express trains leaving the junction LCCN90708612.jpg (Public domain); The express train LCCN92520194.jpg (Public domain); Through to the Pacific LCCN2002697130.jpg (Public domain); Prairie fires of the great west LCCN96502161.jpg (Public domain); American Express Train (76446).jpg (Public domain) |
| R3, Nineteenth-century paintings of trains (4) | George Inness - The Lackawanna Valley - Google Art Project.jpg (Public domain); Adolph Menzel - Die Berlin-Potsdamer Bahn - Google Art Project.jpg (Public domain); Claude Monet - Train in the Snow.jpg (Public domain); Pissarro - Lordship Lane Station, Dulwich (1871).jpg (Public domain) |
| R4, A. J. Russell's Union Pacific photographs (4) | Pony engine Union Pacific Railroad by Andrew J Russell.jpg (Public domain); Construction train Bear River Union Pacific Railroad by Andrew J Russell.jpg (Public domain); Temporary and permanent bridges and Citadel Rock Green River by Andrew J Russell.jpg (Public domain); Trestle at Promontory by Andrew J Russell.jpg (Public domain) |
| R5, Photographs of steam locomotives side-on (5) | Baldwin 4-4-0 locomotive of 1856, said to be sister of renowned locomotive "The General" of the American Civil War.jpg (No restrictions); Boston & Maine 0-4-0 locomotive by Baldwin, 1871.jpg (Public domain); Baldwin 2-4-0, Denver & Rio Grande Montezuma, 1871.jpg (Public domain); Northern Pacific Railway, Steam Locomotive No. 1383, October 16, 1935 - Moscow, Idaho.jpg (CC BY 2.0); Northern Pacific Railway, Steam Locomotive No. 2193, October 5, 1935 - Moscow, Idaho.jpg (CC BY 2.0) |
| R6, Photographs of steam locomotives at night (5) | RZD ER-774-38 steam locomotive at night. (16342810617).jpg (CC BY 2.0); RZD ER-774-38 steam locomotive at night. (15908546523).jpg (CC BY 2.0); RZD ER-774-38 steam locomotive at night. (16528743835).jpg (CC BY 2.0); RZD ER-774-38 steam locomotive at night. (16341116158).jpg (CC BY 2.0); Night Steam- Locomotive 542 - November 2016.jpg (CC BY-SA 2.0) |
| R7, Menzel, The Iron Rolling Mill (1) | Adolph Menzel - Eisenwalzwerk - Google Art Project.jpg (Public domain) |
| R8, Loutherbourg, Coalbrookdale by Night (1) | Philipp Jakob Loutherbourg d. J. 002.jpg (Public domain) |
| R9, Wright of Derby's forges (3) | Joseph Wright of Derby (1734-1797) - An Iron Forge - T06670 - Tate.jpg (Public domain); Joseph Wright of Derby. An Iron Forge Viewed from Without. 1773.jpg (Public domain); Joseph Wright of Derby - The Blacksmith's Shop - Google Art Project.jpg (Public domain) |
| R10, Bell Scott, Iron and Coal (1) | William Bell Scott - Iron and Coal.jpg (Public domain) |
| R11, Monet's Gare Saint-Lazare (4) | Claude Monet - The Saint-Lazare Station - Google Art Project.jpg (Public domain); Claude Monet - Arrival of the Normandy Train, Gare Saint-Lazare - Google Art Project.jpg (Public domain); La gare Saint-Lazare, Les signaux 1877 Claude Monet.jpg (Public domain); Claude Monet - Saint-Lazare Station, the Western Region Goods Sheds.jpg (Public domain) |
| R12, Photographs of Bessemer converters (2) | Bessemer converter (iron into steel), Allegheny Ludlum Steel 1a35063v.jpg (Public domain); Bessemer converter Långshyttan.jpg (CC BY-SA 3.0) |
| R13, Photographs of blast furnaces at night (4) | DSC03739 Blast Furnace 1 at Night, voestalpine Donawitz, 2026-02.jpg (CC BY 4.0); Flaring of Blast Furnace Gas at Night.jpg (CC BY 4.0); DSC03947 Blast Furnaces and Sinter Plant at Night, voestalpine Leoben-Donawitz, 2026-02.jpg (?); Duisburg Landschaftspark blast furnace 2 at night.jpg (CC BY-SA 4.0) |
| R14, Photographs of a Victorian train shed (2) | Barlow train shed, St Pancras railway station - DSC08182.JPG (CC BY-SA 3.0); St Pancras railway station MMB I5.jpg (CC BY-SA 4.0) |
| R15, Doré's engravings for the Inferno (5) | Gustave Doré - Dante Alighieri - Inferno - Plate 9 (Canto III - Charon).jpg (Public domain); Gustave Doré - Dante Alighieri - Inferno - Plate 65 (Canto XXXI - The Titans).jpg (Public domain); Gustave Doré - Dante Alighieri - Inferno - Plate 22 (Canto VII - Hoarders and Wasters).jpg (Public domain); Wrathful souls fighting upon the Styx, illustration to Dante’s Inferno by Gustave Doré.jpg (Public domain); Francesca da Rimini and Paolo among the lustful, carried by the infernal whirlwind, illustration to Dante’s Inferno by Gustave Doré.jpg (Public domain) |
| R16, John Martin, Pandemonium and The Great Day of His Wrath (2) | John Martin - Pandemonium - WGA14149.jpg (Public domain); John Martin - The Great Day of His Wrath - Google Art Project.jpg (Public domain) |
| R17, Bosch's hell panels (3) | Hell panel, Garden of Earthly Delights.jpg (CC BY-SA 4.0); Bosch - Hell, circa 1515, St 27 recto.jpg (Public domain); Bosch - Haywain Triptych right panel ('Hell').jpg (Public domain) |
| R18, Bruegel's hells (3) | Pieter Bruegel the Elder - The Fall of the Rebel Angels - Google Art Project.jpg (Public domain); Dulle Griet, by Pieter Brueghel (I).jpg (Public domain); The Triumph of Death by Pieter Bruegel the Elder.jpg (Public domain) |
| R19, Botticelli's Map of Hell and Inferno XVIII (2) | Sandro Botticelli - La Carte de l'Enfer.jpg (Public domain); Botticelli Inferno XVIII.png (Public domain) |
| R20, Blake's drawings for the Inferno (4) | Illustrations to Dante's Divine Comedy object 14 Butlin 812-14 Plutus.jpg (Public domain); Illustrations to Dante's Divine Comedy object 9 Butlin 812-9Minos.jpg (Public domain); Illustrations to Dante's Divine Comedy, object 72 Butlin 812-69 recto Lucifer.jpg (Public domain); Illustrations to Dante's Divine Comedy object 17 Butlin 812-17 Dante and Virgil about to Pass the Stygian Lake.jpg (Public domain) |
| R21, Signorelli's The Damned and Memling's Last Judgement (2) | Luca Signorelli - The Damned - WGA21220.jpg (Public domain); Hans Memling - Last Judgment Triptych (open) - WGA14829.jpg (Public domain) |
| R22, Remington's nocturnes and winter riders (5) | Frederic Remington - Fired On - Google Art Project.jpg (Public domain); Frederic Remington - The Herd Boy - Google Art Project.jpg (Public domain); Frederic Remington - Moonlight, Wolf.jpg (Public domain); A Taint on the Wind.jpg (Public domain); Frederic Remington The Scout Friends or Foes.jpg (Public domain) |
| R23, Charles M. Russell's range paintings (4) | Charles Marion Russell - In the Enemy's Country - Google Art Project.jpg (Public domain); Charles Marion Russell - Buccaroos (1902).jpg (Public domain); Charles Marion Russell – Smoke of a .45 – Google Art Project.jpg (Public domain); 'Roping Fresh Mounts' by Charles Marion Russell, Cincinnati Art Museum.JPG (Public domain) |
| R24, Moran's canyons (4) | Thomas Moran - Grand Canyon of the Yellowstone - Smithsonian.jpg (Public domain); Thomas Moran - Grand Canyon with Rainbow.jpg (CC BY-SA 4.0); Moran Thomas Under the Red Wall Grand Canyon of ArizonaMOT005.jpg (Public domain); A Showery Day Grand Canyon Thomas Moran 1919.jpeg (Public domain) |
| R25, Bierstadt's Western landscapes (4) | Albert Bierstadt - Among the Sierra Nevada, California - Google Art Project.jpg (Public domain); Albert Bierstadt - A Storm in the Rocky Mountains, Mt. Rosalie - Google Art Project.jpg (Public domain); Albert Bierstadt - The Rocky Mountains, Lander's Peak.jpg (Public domain); Bierstadt Albert The Buffalo Trail.jpg (Public domain) |
| R26, Photographs of frontier trestles and grades (4) | Northern Pacific switchback bridge 4, ca 1888 (MOHAI 6381).jpg (Public domain); White's Creek Bridge and Three Tunnels, British Columbia, ca 1887 (LAROCHE 30).jpeg (Public domain); Northern Pacific line in Green River Valley, ca 1888 (MOHAI 6385).jpg (Public domain); Tracks and entrance to Stampede Pass tunnel, Northern Pacific Railway, Washington, winter, ca 1887 (WASTATE 2374).jpeg (Public domain) |
| R27, Grabill's roundup photographs, 1887 (2) | Grabill - Roundup scenes on Belle Fouche in 1887-3.jpg (Public domain); Grabill - Roundup scenes on Belle Fouche in 1887-2.jpg (Public domain) |
| R28, Photographs of Texas Longhorn cattle (3) | Texas Longhorn Steer Rocksprings.jpg (CC BY 2.0); Texas Longhorn grazing (8426057223).jpg (Public domain); Longhorn LBJ State Park Texas 2023.jpg (CC BY 4.0) |
