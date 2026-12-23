# pelagic research: the look

This file measures 58 visual references of the deep sea and of card games for Pelagic, a card game about fighting
through the deep that plays like Magic (LN2002, LN2003), and measures the yard's own kept looks beside them, so that T6
can take a look none of them has (LN2025, LN2034) and never the owner's barred orange on black (LN2018, L58). It was
read on 2026-12-19. It keeps last-train's and only-skating's method, cuts and table shapes through `refs.py`, and adopts
nothing else from earlier research [read: docs/yard/last-train/research/look.md, section 2] [read:
docs/yard/only-skating/research/look.md, section 2] [read: yard/runs/pelagic/late-notes.md, LN2018, LN2025 and LN2034]
[read: yard/harness/ledger/rows.json, L58].

`[counted]`: in the lines `refs.py` prints, counted by `refs.py` over `references/references.json`, 2026-12-19
[read: yard/tools/research/refs.py].

## 1. Findings

- **The deep's water and glow are the yard's blue.** 28 of the 58 references lead cyan, azure or blue, among them 9
  of the 13 deep games and 5 of the 7 glow sets; the comb jellies, the living vampire squid and marine snow are azure
  96% to 100% of their saturated pixels. Subnautica sits 0.20 from beast's look, nearer than delve's voxel look sits
  to beast's (0.29), the look the owner called too like the others (section 6) [counted: refs.py counts and table;
  the distance over table Y] [read: yard/runs/pelagic/late-notes.md, LN2018].
- **The barred look, in the deep, is a black ground.** Iron Lung's screenshots are 52% to 100% near-black at 0% to
  2% red plus orange; the deep games average 56% near-black and 8 of 13 are dark; the deep's red animals filmed at
  depth are red on black, 68% to 93% near-black (section 7) [counted: refs.py pictures and counts].
- **A lead of its own comes from the floor, the craft and the print, not the water.** The whale fall leads lime,
  the bathysphere and FNRS-3 yellow, Verne's engravings yellow, the oreo emerald and Panceri's plate green; Trieste and
  SILT are grey (section 6) [counted: refs.py table and pictures].
- **Five directions, 0.50 to 0.68 from the nearest yard look.** A (lime mat) 0.67 and E (an engraved deep with one
  lime glow) 0.68 are farthest; C (cyan smoke) is nearest, 0.51 from beast's; B (sulphur yellow) carries the most
  orange, 15% of its saturated pixels. None is led by orange or near-black (section 8) [counted: the distance and
  refs.py counts].
- **The references set T6's lines.** Red plus orange averages 5.5% over the 58 references, the line
  `art.hue-spread` holds a cast to; chroma's p10 to p90 is 4.8 to 25.8, the band `art.vibrancy` holds; the most vivid
  glows run above it, NOAA's blue-light corals at 73.4 (section 10) [counted: references.json summary] [read:
  yard/tools/art/check/rules.ts, hueSpread].
- **The floor and the plates are busy; the glow, the midnight and the games are quiet.** Edges in the figure band
  average 28.3% over the plates and 22.8% over the floor, against 7.0% to 7.9% over the midnight, the glow and the
  deep games (section 3) [counted: references.json, each family's references weighed alike].
- **The yard's composed looks share one frame.** The five composed looks average under 0.3% near-black and are led by
  azure, violet or blue; Her Mark keeps only backgrounds, and Mothlight has no art run (section 5) [counted: table Y].
- **Code can make the deep's light; the midnight's shapes need forms.** Glow, fog, marine snow, light falling off
  with depth and lamp cones are light; the anglerfish, vampire squid and gulper read by silhouette (section 10)
  [inferred: from section 4].

## 2. Method

- **The list.** `references/sources.json`, written by hand: each reference with its family, the directions that cite it,
  its References id, its population, its medium when it is not a game, and its pictures [read:
  docs/yard/pelagic/research/references/sources.json]. The seven families are the architect's, in the contract's order,
  and `sources.json` closes the list to them; its hue groups count blue, which the default groups leave out [read:
  docs/yard/pelagic/research/references/sources.json] [read: yard/tools/research/refs.py].
- **Games.** The store's first six screenshots as listed on 2026-12-19, at full size from the store's public
  `appdetails` API, each pinned by its file name [read: yard/tools/research/refs.py]. GWENT lists five, and all five
  were taken; ABZU's first is an award's badge, so its second to seventh were taken [counted: appdetails lists of 23
  games, 2026-12-19].
- **Photographs and plates.** Wikimedia Commons files, fetched 1920 px wide, or whole when 1920 px or narrower [read:
  yard/tools/research/refs.py]. A set is one subject, picked by title from English Wikipedia's article images and
  from Commons' file search [read R61], then looked at on contact sheets [judged]. A file was dropped
  when it showed no deep: a specimen on a tray or in a hand where the set is of the living animal, a beach with no
  glow, a duplicate, a figure from a paper [judged]. Old prints, plates and engravings count as paintings [read:
  yard/tools/research/refs.py].
- **What was not fetched.** No picture of Magic: The Gathering, Arena, Magic Online or Wizards of the Coast, so the
  table family holds other card games only [read: the architect's contract for T1, D2]. No
  picture whose subject is a real person's face: a submersible's cabin with its pilot was dropped [judged]. No picture
  of the submersible lost in 2023 [read: the architect's contract for T1, rule 8].
- **Colour and edges.** The art check's `measure.py`, run unchanged by `refs.py` as a subprocess: kind `picture` for
  colour and the edge share at 300 px wide, kind `plate` for the edge share of the whole 1920 x 1080 cover-cropped
  frame and of rows 430 to 880, where figures stand [read: yard/tools/research/refs.py]. Near-black is L* under 20; a
  pixel is saturated at C* 20 or more and L* 20 or more; twelve 30-degree hue bands by HSV hue; brown and tan count as
  orange; chroma is the mean C* [read: yard/tools/art/check/measure.py]. The method `refs.py` recorded is
  `2bc4891dcaca` [counted: references.json's `method`, 2026-12-19].
- **Means and cuts.** A reference's pictures are weighed alike, the summary weighs references alike; the orange split,
  "lit and dark at once", dark and bright pictures and "grey" are refs.py's, which keeps last-train's and
  only-skating's cuts [read: yard/tools/research/refs.py] [read: docs/yard/last-train/research/look.md, section 2].
- **The yard's looks.** Every kept screen at 1920 x 1080 of each yard game with an art run, read from Git LFS at the
  lane's head `afd7a92af` into scratch, measured with the art check's `screen.py` unchanged, and averaged a game in
  scratch; Her Mark keeps no composed screen, so its three act backgrounds stand in (section 5) [read:
  yard/tools/art/check/screen.py] [read: the architect's contract for T1, shape C2]. No sealed record
  holds them until the harness answers `T1-yard-looks` [read: yard/runs/pelagic/asks.jsonl, T1-yard-looks].
- **Distance.** A direction's hues are the mean, over the references that carry it, of each reference's saturated
  pixels' shares of the twelve bands; a yard look's are its screens' mean bands as shares. The distance is half the
  summed absolute difference of the two share vectors: 0 is the same hue mix, 1 shares no band; a grey reference (under
  1% of its pixels saturated) counts for light, not hue [judged: the measure chosen]. Near-black and mean L* are given
  beside it, since the yard's screens differ from the deep in light more than in hue (section 5) [inferred: from table
  Y].
- **Looking.** Each family was laid out as contact sheets, five to seven thumbnails 200 to 230 px wide a reference,
  and each reference looked at for light, line, figures and interface [judged: the reader's own look at the sheets].
- **Fetching.** Wikimedia's image host answered this machine's requests for original files with HTTP 429 after about ten
  in a row ("Too many requests ... or instead use thumbnail images in sizes listed" on MediaWiki's common sizes page),
  for minutes at a time, while 1920 px thumbnails of wider files came back at once; the last fetch's 46 originals came
  in one at a time over more than an hour, 44 of them [counted: the fetch logs, 2026-12-19] [read R59] [read R60].
  `refs.py` asks for the original of every file 1920 px wide or narrower, and NOAA's video frames are exactly 1920
  [read: yard/tools/research/refs.py] [counted: imageinfo of the list's Commons files, 2026-12-19]. So the cache was
  filled with `refs.py`'s own fetcher, one picture at a time, waiting after each original, and measured with `refs.py
  measure` unchanged; the ask `T1-refs-originals` asks the harness to fetch standard thumbnail sizes or to pace
  originals [read: yard/runs/pelagic/asks.jsonl, T1-refs-originals]. Where Commons held a file wider than 1920 px of the
  same subject, it was taken over a narrower one [judged]. The two originals still refused were dropped from Panceri's
  set (Not reached) [counted: the fetch logs].
- **Limits.** Store screenshots are the publisher's picks, so they measure the look a game sells [judged]. Commons
  holds the living deep mostly as NOAA's 1920 x 1080 video frames and as small photographs, and its wide files of deep
  animals are mostly specimens; the living midnight is the thinnest family in pictures [counted: the imageinfo sizes
  of the candidates, 2026-12-19]. A photograph taken in a lamp's light shows the lamp's colour as much as the animal's
  [judged].

## 3. The measures

Caption for the table: printed by `refs.py table` from `references/references.json`, 58 references and 276 pictures,
none failed, method `2bc4891dcaca`; "Top three" are shares of each reference's saturated pixels, the rest of all its
pixels; edges are the share at 300 px wide, over the whole 1920 x 1080 plate, and in its figure band [counted:
refs.py table over references.json, 2026-12-19].

| Family | Reference | Pictures | Dominant | Top three of the saturated pixels (%) | Spread | Red + orange | Near-black | Mean L* | Chroma | Edges: picture / plate / band (%) |
|---|---|---|---|---|---|---|---|---|---|---|
| The glow | Photographs of sea sparkle on shores by night [R1] | 5 Commons | azure | azure 52; orange 30; blue 10 | 3.4 (middling) | 4% | 63% | 18 | 14.0 | 9.6 / 8.5 / 8.8 |
| The glow | NOAA's Bioluminescence 2009 expedition photographs [R2] | 3 Commons | blue | blue 49; violet 23; azure 18 | 3.4 (middling) | 0% | 43% | 31 | 73.4 | 16.3 / 2.8 / 3.1 |
| The glow | Photographs of comb jellies [R3] | 6 Commons* | azure | azure 99; cyan 1; blue 0 | 1.1 (narrow) | 0% | 44% | 32 | 20.7 | 5.8 / 3.8 / 4.2 |
| The glow | Photographs of Atolla and the helmet jelly [R4] | 2 Commons* | cyan | cyan 46; azure 25; orange 13 | 3.9 (middling) | 16% | 36% | 32 | 26.3 | 17.1 / 5.1 / 4.5 |
| The glow | Photographs of pyrosomes and salps [R5] | 3 Commons | azure | azure 73; yellow 11; orange 7 | 2.6 (narrow) | 1% | 47% | 29 | 18.5 | 21.7 / 7.4 / 8.2 |
| The glow | Photographs of photophores and glowing fishes [R6] | 3 Commons* | orange | orange 47; red 17; blue 16 | 4.4 (middling) | 20% | 55% | 26 | 25.1 | 23.5 / 15.9 / 15.9 |
| The glow | Photographs of siphonophores and the crystal jelly [R7] | 5 Commons* | orange | orange 51; azure 28; cyan 15 | 3.5 (middling) | 2% | 71% | 15 | 5.6 | 17.9 / 5.0 / 6.2 |
| The midnight | Photographs of the vampire squid alive [R8] | 2 Commons* | azure | azure 96; rose 2; red 1 | 1.2 (narrow) | 1% | 20% | 26 | 31.2 | 3.2 / 0.4 / 0.6 |
| The midnight | Photographs of deep-sea octopuses alive [R9] | 4 Commons* | cyan | cyan 43; yellow 41; lime 10 | 3.4 (middling) | 0% | 55% | 29 | 12.2 | 11.5 / 8.0 / 11.1 |
| The midnight | Photographs of the deep's animals as specimens [R10] | 7 Commons | orange | orange 95; red 4; yellow 1 | 1.3 (narrow) | 15% | 19% | 57 | 12.0 | 13.0 / 4.0 / 4.4 |
| The midnight | Photographs of deep-sea squids [R11] | 4 Commons* | azure | azure 64; red 20; blue 10 | 3.0 (narrow) | 1% | 60% | 23 | 11.0 | 12.0 / 7.1 / 11.3 |
| The midnight | Photographs of deep-sea jellies [R12] | 4 Commons* | red | red 34; orange 30; azure 25 | 4.0 (middling) | 5% | 87% | 10 | 21.6 | 12.8 / 6.9 / 8.9 |
| The midnight | Photographs of deep-sea fishes [R13] | 3 Commons* | emerald | emerald 49; orange 24; red 11 | 4.1 (middling) | 2% | 40% | 40 | 6.6 | 17.6 / 5.9 / 5.9 |
| The floor | Photographs of black smokers [R14] | 4 Commons | cyan | cyan 49; azure 34; red 7 | 3.8 (middling) | 3% | 34% | 35 | 17.7 | 37.3 / 23.7 / 28.5 |
| The floor | Photographs of white smokers and venting gas [R15] | 3 Commons | cyan | cyan 74; yellow 13; orange 11 | 2.2 (narrow) | 4% | 26% | 44 | 18.3 | 20.4 / 17.8 / 22.2 |
| The floor | Photographs of life at vents [R16] | 6 Commons | orange | orange 39; yellow 34; rose 10 | 4.6 (middling) | 6% | 37% | 33 | 10.8 | 53.1 / 23.5 / 25.8 |
| The floor | Photographs of cold seeps and brine pools [R17] | 5 Commons | cyan | cyan 33; azure 26; emerald 19 | 5.8 (middling) | 2% | 30% | 38 | 18.6 | 14.1 / 12.3 / 14.8 |
| The floor | A photograph of a whale fall [R18] | 1 Commons | lime | lime 48; green 26; emerald 14 | 3.6 (middling) | 0% | 17% | 46 | 21.1 | 37.6 / 20.4 / 23.8 |
| The floor | Photographs of deep coral and glass-sponge gardens [R19] | 7 Commons | red | red 47; azure 14; yellow 13 | 5.2 (middling) | 9% | 47% | 31 | 12.7 | 43.4 / 26.3 / 27.3 |
| The floor | Photographs of the abyssal plain and its animals [R20] | 6 Commons* | cyan | cyan 39; emerald 30; lime 12 | 4.9 (middling) | 1% | 11% | 58 | 12.1 | 32.4 / 23.5 / 28.8 |
| The floor | A photograph of marine snow [R21] | 1 Commons* | azure | azure 100; cyan 0; blue 0 | 1.0 (narrow) | 0% | 0% | 60 | 42.4 | 7.6 / 11.2 / 11.2 |
| The vessel | Photographs of the submersible Alvin [R22] | 4 Commons* | azure | azure 68; blue 22; red 3 | 2.6 (narrow) | 1% | 26% | 41 | 25.6 | 25.4 / 13.1 / 16.6 |
| The vessel | Photographs of the bathyscaphe Trieste [R23] | 2 Commons | grey | none | 0.0 (narrow) | 0% | 12% | 66 | 0.0 | 21.4 / 10.2 / 17.8 |
| The vessel | Photographs of the bathysphere and the bathyscaphe FNRS-3 [R24] | 2 Commons | yellow | yellow 40; azure 36; red 13 | 3.9 (middling) | 8% | 22% | 49 | 24.4 | 26.1 / 26.0 / 29.8 |
| The vessel | Photographs of remotely operated vehicles [R25] | 7 Commons | azure | azure 67; cyan 17; lime 7 | 3.1 (middling) | 2% | 29% | 38 | 22.1 | 22.5 / 16.4 / 20.0 |
| The vessel | Photographs of the submersibles Shinkai 6500 and Mir [R26] | 3 Commons | azure | azure 71; orange 14; yellow 6 | 2.8 (narrow) | 3% | 24% | 44 | 10.1 | 36.7 / 20.5 / 24.6 |
| The vessel | Photographs of atmospheric diving suits [R27] | 5 Commons | orange | orange 47; green 16; azure 15 | 4.5 (middling) | 9% | 25% | 45 | 11.7 | 23.5 / 7.3 / 7.4 |
| The vessel | Photographs of later deep craft [R28] | 4 Commons | orange | orange 48; yellow 24; azure 14 | 3.8 (middling) | 13% | 32% | 44 | 16.7 | 25.0 / 14.6 / 20.5 |
| The plates | Haeckel's medusae, Art Forms in Nature [R29] | 5 Commons | orange | orange 41; red 29; emerald 16 | 4.4 (middling) | 8% | 7% | 70 | 11.3 | 55.6 / 44.0 / 46.6 |
| The plates | Haeckel's siphonophores, radiolarians and glass sponges, Art Forms in Nature [R30] | 5 Commons | orange | orange 42; red 26; azure 22 | 3.8 (middling) | 4% | 24% | 59 | 4.9 | 47.8 / 37.9 / 39.2 |
| The plates | Neuville's and Riou's engravings under the sea, Twenty Thousand Leagues [R31] | 4 Commons* | yellow | yellow 66; lime 34; orange 0 | 1.9 (narrow) | 0% | 7% | 50 | 4.1 | 56.6 / 41.4 / 42.5 |
| The plates | Old prints of the luminous deep [R32] | 4 Commons* | red | red 78; orange 15; yellow 7 | 2.0 (narrow) | 7% | 7% | 66 | 11.5 | 26.3 / 22.6 / 30.1 |
| The plates | The Valdivia's and others' plates of deep medusae [R33] | 4 Commons* | orange | orange 79; yellow 14; red 7 | 1.9 (narrow) | 21% | 13% | 64 | 16.6 | 19.0 / 11.2 / 11.2 |
| The plates | Panceri's plate of light organs, 1872 [R34] | 1 Commons | green | green 36; emerald 36; yellow 17 | 4.2 (middling) | 1% | 40% | 59 | 4.6 | 11.1 / 3.8 / 3.9 |
| The plates | Old plates of deep-sea cephalopods and fishes [R35] | 5 Commons* | yellow | yellow 82; orange 18; red 0 | 1.6 (narrow) | 2% | 12% | 72 | 10.5 | 21.1 / 23.4 / 24.3 |
| The deep games | Subnautica [R36] | 6 store | azure | azure 32; cyan 28; blue 13 | 5.8 (middling) | 7% | 35% | 29 | 22.1 | 26.2 / 9.6 / 11.5 |
| The deep games | Subnautica: Below Zero [R37] | 6 store | azure | azure 35; cyan 17; red 14 | 6.5 (wide) | 5% | 56% | 27 | 18.9 | 22.1 / 7.1 / 8.4 |
| The deep games | ABZU [R38] | 6 store | azure | azure 62; cyan 12; emerald 8 | 4.0 (middling) | 6% | 11% | 49 | 33.3 | 18.6 / 7.5 / 9.2 |
| The deep games | DREDGE [R39] | 6 store | orange | orange 93; yellow 4; red 3 | 1.4 (narrow) | 13% | 37% | 27 | 9.6 | 16.9 / 5.7 / 6.3 |
| The deep games | Iron Lung [R40] | 6 store | orange | orange 78; red 12; lime 7 | 2.1 (narrow) | 1% | 89% | 7 | 7.6 | 6.4 / 4.4 / 6.3 |
| The deep games | Barotrauma [R41] | 6 store | orange | orange 23; red 18; azure 18 | 8.1 (wide) | 1% | 89% | 8 | 4.3 | 19.0 / 11.1 / 12.5 |
| The deep games | SOMA [R42] | 6 store* | cyan | cyan 44; orange 26; yellow 14 | 4.5 (middling) | 2% | 82% | 11 | 7.3 | 11.5 / 6.1 / 8.2 |
| The deep games | In Other Waters [R43] | 6 store | cyan | cyan 91; yellow 4; emerald 2 | 1.6 (narrow) | 1% | 43% | 36 | 25.3 | 13.4 / 6.8 / 11.3 |
| The deep games | SILT [R44] | 6 store* | grey | none | 0.0 (narrow) | 0% | 65% | 21 | 0.0 | 18.5 / 10.5 / 11.2 |
| The deep games | Beyond Blue [R45] | 6 store | azure | azure 67; cyan 31; red 1 | 2.1 (narrow) | 1% | 40% | 30 | 23.5 | 13.6 / 3.5 / 4.3 |
| The deep games | Under The Waves [R46] | 6 store | azure | azure 39; cyan 25; red 16 | 5.6 (middling) | 8% | 51% | 23 | 19.1 | 12.5 / 3.5 / 4.5 |
| The deep games | Narcosis [R47] | 6 store | cyan | cyan 62; green 14; lime 9 | 3.5 (middling) | 0% | 87% | 8 | 4.2 | 5.8 / 1.9 / 1.7 |
| The deep games | Diluvion: Resubmerged [R48] | 6 store* | azure | azure 73; cyan 15; magenta 4 | 2.7 (narrow) | 2% | 48% | 25 | 19.3 | 13.5 / 5.1 / 6.9 |
| The table | Slay the Spire [R49] | 6 store | red | red 34; orange 22; yellow 11 | 6.7 (wide) | 6% | 54% | 23 | 11.5 | 25.9 / 8.6 / 9.2 |
| The table | Inscryption [R50] | 6 store | orange | orange 49; yellow 34; lime 8 | 3.5 (middling) | 9% | 81% | 10 | 12.2 | 15.9 / 5.0 / 6.0 |
| The table | Monster Train 2 [R51] | 6 store | orange | orange 39; azure 19; red 12 | 6.3 (wide) | 10% | 55% | 25 | 13.5 | 41.4 / 17.0 / 16.3 |
| The table | Wildfrost [R52] | 6 store | red | red 28; orange 21; cyan 17 | 6.2 (wide) | 26% | 20% | 44 | 24.3 | 34.8 / 14.5 / 16.2 |
| The table | Cobalt Core [R53] | 6 store | azure | azure 33; blue 22; rose 22 | 5.8 (middling) | 2% | 73% | 18 | 32.3 | 29.5 / 10.5 / 9.6 |
| The table | Eternal Card Game [R54] | 6 store | orange | orange 43; red 18; violet 13 | 6.0 (middling) | 13% | 54% | 23 | 14.9 | 27.8 / 12.3 / 11.9 |
| The table | GWENT: The Witcher Card Game [R55] | 5 store | orange | orange 68; yellow 13; red 8 | 3.2 (middling) | 9% | 64% | 20 | 10.2 | 32.2 / 15.8 / 19.3 |
| The table | Faeria [R56] | 6 store | azure | azure 40; cyan 23; orange 13 | 5.9 (middling) | 8% | 21% | 37 | 21.4 | 35.2 / 16.8 / 15.9 |
| The table | Mythgard [R57] | 6 store | orange | orange 41; azure 21; red 11 | 5.9 (middling) | 9% | 48% | 28 | 12.6 | 40.8 / 19.4 / 18.9 |
| The table | Shadowverse: Worlds Beyond [R58] | 6 store | azure | azure 37; blue 17; orange 12 | 6.7 (wide) | 9% | 25% | 41 | 21.9 | 44.0 / 19.0 / 21.3 |

Over the 58 references, each weighed alike: red plus orange 5% (median 3%, p10 to p90 0% to 13%); chroma 16.8 (p10 to p90 4.8 to 25.8); near-black 41%; edges in the figure band 14.8% (p10 to p90 4.4% to 28.6%) [counted].

A * after the picture count: at least one picture is enlarged by more than 5% to cover 1920 x 1080, so its plate and band edges read low [counted].

Caption for this list: printed by `refs.py counts`, each family's references weighed alike [counted: refs.py counts
over references.json, 2026-12-19].

- **The glow** (7): azure 3, orange 2, cyan 1, blue 1; L* 26, near-black 51%, chroma 26.2, red plus orange 6%; 4 dark.
  The two orange leads are the photophores, whose shrimp and specimen read orange (section 7), and the siphonophores,
  dim at chroma 5.6 and 71% near-black, whose few saturated pixels are warm [counted: refs.py pictures] [read R6, R7,
  words mine].
- **The midnight** (6): azure 2, red, orange, emerald and cyan 1 each; L* 31, near-black 47%, chroma 15.8, red plus
  orange 4%; 3 dark. The orange lead is the specimens under museum light [read R10, words mine].
- **The floor** (8): cyan 4, red, orange, lime and azure 1 each; L* 43, near-black 25%, chroma 19.2, red plus orange
  3%; 1 dark.
- **The vessel** (7): azure 3, orange 2, yellow 1, grey 1; L* 47, near-black 24%, chroma 15.8, red plus orange 5%; none
  dark.
- **The plates** (7): orange 3, yellow 2, red 1, green 1; L* 63, near-black 16%, chroma 9.1, red plus orange 6%; none
  dark. Their orange and yellow are mostly paper [inferred: from table --orange's tan, section 7].
- **The deep games** (13): azure 6, orange 3, cyan 3, grey 1; L* 23, near-black 56%, chroma 15.0, red plus orange 3%;
  8 dark (Barotrauma, Diluvion: Resubmerged, Iron Lung, Narcosis, SILT, SOMA, Subnautica: Below Zero, Under The
  Waves).
- **The table** (10): orange 5, azure 3, red 2; L* 27, near-black 50%, chroma 17.5, red plus orange 10%; 7 dark.
- **Across the games.** 10 of the 23 games are led by red or orange, and 15 of 23 are dark, 8 of those warm-led.

## 4. The references, looked at

Caption for this section: what each reference shows is read from its pictures on the contact sheets, and what it
means for a look is marked as judged or inferred where it is said [read R1 to R58, words mine].

### The glow

- **Light.** The light is the animals' own and comes out of black or deep-blue water: blue sparks along a wave's edge
  and round harbour stones, a hatchetfish's belly as a row of blue points, a shrimp's cloud of blue [read R1, R6, words
  mine]. Under a submersible's strobe the animals turn glassy: a comb jelly's eight comb rows break the light into
  lines of colour, a crystal jelly is a rim of white points on black [read R3, R7, words mine].
- **Line.** No drawn edge: a body is an outline of light or a transparency over the ground [read R3, R5, R7, words
  mine]. The figure band is quiet [counted: section 3].
- **Figures.** One animal, small and centred in a large dark field, or one that fills the frame [read R3, R4, R7,
  words mine].
- **Colour.** Blue and cyan glow on near-black; Atolla is red in a lamp's light on black, and the helmet jelly red in
  blue water [read R1, R4, R6, words mine].

### The midnight

- **Light.** A lamp or strobe on black or deep-blue water: a young vampire squid red-brown in blue, a dumbo octopus
  white on black, a bigfin squid's long arms trailing into the dark, a red medusa lit from the front [read R8, R9, R11,
  R12, words mine]. The specimens are under museum or deck light on pale ground [read R10, words mine].
- **Line.** Smooth bodies with soft edges and long trailing lines: arms, filaments, tentacles, a gulper's whip of a
  tail [read R9, R10, R11, R12, words mine].
- **Figures.** One animal, side-on or head-on, small in the frame; read by silhouette: the anglerfish's lure and jaw,
  the gulper's mouth, the vampire squid's webbed arms, the fangtooth's teeth [read R8, R10, R13, words mine].

### The floor

- **Light.** One lamp from the craft: a pool of lit floor that falls to blue-black at the frame's edge; smoke and
  venting gas lit cyan-white [read R14, R15, R16, R20, words mine].
- **Line.** Rough rock, tube-worm thickets with red plumes, mussel beds and crab swarms fill the frame edge to edge
  [read R14, R16, R19, words mine]; these are the busiest photographs (section 3) [counted: refs.py table, the figure
  band].
- **Figures.** Crowds of one animal more than single animals: tube worms, crabs, shrimps, mussels [read R16, R17,
  words mine]. The whale fall is a skeleton lying in a yellow-green mat of bacteria [read R18, words mine].

### The vessel

- **Light.** Mostly daylight on deck or ashore and the light of a museum hall; at depth an ROV is a lit frame of
  yellow floats and green-painted housings [read R22, R25, R26, words mine].
- **Line.** Hard, made shapes: a sphere with one porthole, a float with a crew sphere hung under it, manipulator arms,
  tool skids, ballast tanks, the jointed limbs of a hard suit [read R23, R24, R27, words mine].
- **Figures.** The craft alone, side-on or at three-quarters, often in a cradle or on a crane [read R22, R26, R28,
  words mine]. Their paint is white, yellow and orange [read R22, R24, R28, words mine].

### The plates

- **Light.** None: a paper ground, cream or tan, or Haeckel's black and dark green plates; Verne's engravings are
  grey scenes with a lamp's beam [read R29, R30, R31, words mine].
- **Line.** Fine line, stipple and hatching; Haeckel sets many animals round a centre in symmetry, which makes his
  plates the busiest references [read R29, R30, words mine] [counted: refs.py table, the figure band].
- **Figures.** Specimens laid out as a plate, or, in Verne and the luminous prints, a scene: divers in suits on the
  floor, fishes with rows of lights in a black sea [read R31, R32, words mine].
- **Colour.** Hand-laid reds, pinks and greens on paper; the luminous fishes are white points in a grey-black sea, and
  the 1912 book's deep shrimps solid red [read R29, R32, R33, R34, words mine].

### The deep games

- **Light.** Blue and cyan water that falls off with distance; lamp cones in the dark (SOMA, Narcosis, Under The
  Waves); red light inside a craft (Iron Lung, Barotrauma, Subnautica: Below Zero's cockpit) [read R37, R40, R41, R42,
  R46, R47, words mine]. ABZU alone is sunlit and saturated [read R38, words mine].
- **Line.** Rendered three-dimensional scenes, except SILT's black-and-white ink and In Other Waters' flat display
  [read R43, R44, words mine].
- **Figures.** A diver, a small submarine side-on (Barotrauma's cutaway, Diluvion) or seen from inside, and a large
  animal looming in murk [read R36, R41, R45, R48, words mine].
- **Interface.** Gauges and sonar at the edges; In Other Waters is all interface, a suit's map display in teal and
  yellow [read R41, R43, words mine].

### The table

- **Light.** Mostly dark rooms and boards with the cards as the lit things; Wildfrost is a bright snowfield and Cobalt
  Core a magenta-and-blue space in pixels [read R49 to R58, words mine].
- **Figures and interface.** The kind's fight screen: the player's side on the left, the foes on the right, a hand
  fanned along the bottom, health and energy in the corners [read R49, R51, R52, R53, words mine]. Monster Train 2
  stacks floors upward [read R51, words mine].

## 5. The yard's looks

Caption for the table: each row is one yard game's kept screens at 1920 x 1080, read from Git LFS at `afd7a92af` and
measured with `screen.py` unchanged; bands are shares of the saturated pixels of the screens' mean, hues held is
exp(entropy) of those shares as `refs.py` counts its spread, and the edges are `screen.py`'s figure-band share
[counted: screen.py over the screens named in each row, 2026-12-19] [read: yard/tools/art/check/screen.py]. The last
column reads each game's T6 and G1 verdicts, check `art.hue-spread`, as their evidence records the kept finals' cast
[read: yard/runs/beast/verdicts/T6.json, art.hue-spread].

| Game (title, id, style) | What was measured | Lead band | Bands at 5% or more | Hues held | Near-black | Chroma | Edges in the figure band | The kept finals' red plus orange and lead, as its T6 and G1 verdicts record them | Cite |
|---|---|---|---|---|---|---|---|---|---|
| Everybody Back In, `beast`, gloss | 5 screens, at `afd7a92af`, `art-runs/yard-beast/final/gloss/screens/` | azure (38%) | emerald 9, cyan 29, azure 38, blue 11 | 4.9 | 0.1% | 18.9 | 14.7% | T6: 0.0%, cyan 12.0%; G1: 0.0%, cyan 9.5% | [counted: screen.py, 5 screens] [read: yard/runs/beast/verdicts/T6.json and G1.json, art.hue-spread] |
| The King Below, `delve`, voxel | 12 screens, at `afd7a92af`, `art-runs/yard-delve/final/voxel/screens/` | azure (24%) | emerald 8, cyan 21, azure 24, blue 18, violet 22 | 5.8 | 0.2% | 33.3 | 7.5% | T6: 3.7%, blue 25.8%; G1: 1.1%, blue 37.2% | [counted: screen.py, 12 screens] [read: yard/runs/delve/verdicts/T6.json and G1.json, art.hue-spread] |
| The King Below, `delve`, print (kept beside voxel) | 4 screens, at `afd7a92af`, `art-runs/yard-delve/final/print/screens/` | violet (30%) | emerald 13, cyan 6, azure 24, blue 22, violet 30 | 5.3 | 0.1% | 15.8 | 8.2% | its verdicts record the voxel finals only | [counted: screen.py, 4 screens] [read: yard/runs/delve/verdicts/T6.json, art.hue-spread] |
| Last Train, `last-train`, night-line | 5 screens, at `afd7a92af`, `art-runs/yard-last-train/final/night-line/screens/` | violet (52%) | lime 15, emerald 7, cyan 6, azure 9, violet 52 | 5.1 | 0.2% | 23.5 | 7.4% | T6: 0.9%, yellow 4.1%; no G1 verdict | [counted: screen.py, 5 screens] [read: yard/runs/last-train/verdicts/T6.json, art.hue-spread] |
| Only Skating, `only-skating`, hot-rose | 5 screens, at `afd7a92af`, `art-runs/yard-only-skating/final/hot-rose/screens/` | blue (37%) | yellow 16, cyan 6, azure 11, blue 37, violet 6, rose 18 | 5.9 | 0.0% | 10.2 | 9.1% | T6: 0.0%, rose 11.8%; no G1 verdict | [counted: screen.py, 5 screens] [read: yard/runs/only-skating/verdicts/T6.json, art.hue-spread] |
| Her Mark, `four-dollars`, B | 3 act backgrounds (`bg.act.1` to `3`, 1672 x 941), at `afd7a92af`, `art-runs/yard-noir/final/B/`; no composed screen is kept | emerald (36%) | orange 12, emerald 36, violet 9, magenta 22, rose 14 | 5.6 | 53.3% | 27.0 | 1.3% | no verdict | [counted: screen.py, 3 pictures] [read: yard/games/four-dollars/game.json, art] |
| Mothlight, `mothlight`, none | nothing: its manifest names no art and no art run is kept | none | none | none | none | none | none | no verdict | [counted: `git ls-tree` of `art-runs/` at `afd7a92af`] [read: yard/games/mothlight/game.json] |

Caption for this list: read from the contact sheet of the 31 screens and the measures above [read: the screens named
in table Y, words mine] [counted: table Y].

- **One look across four games.** By eye the yard's screens share one frame: flat figures standing side-on on a band,
  a cool gradient ground, a dark-slate shell bar with light cards, and no black. The measures agree: each composed
  look averages under 0.3% near-black, and every lead is azure, violet or blue [counted: table Y] [judged].
- **The cool bands are taken.** Cyan, azure, blue and violet hold 60% to 86% of the five composed looks' saturated
  pixels (beast 79%, delve's voxel 86% and print 82%, last-train 68%, only-skating 60%), and emerald 3% to 13% more;
  the rest is last-train's lime 15% and only-skating's yellow 16% and rose 18% [counted: table Y, the screens' band
  shares].
- **The casts are cool and clean too.** No kept cast passes 3.7% red plus orange in its verdicts [read: the verdicts
  named in table Y, art.hue-spread].
- **Her Mark is the exception, and only as backgrounds.** Its act backgrounds are emerald and magenta at 53% near-black
  [counted: table Y]; they are not screens, so they say little of its play look (Not reached) [judged].

## 6. The deep without the yard's blue

Caption for this list: leads and shares from `refs.py table`, `hues` and `counts`; each reference's distance from its
nearest yard look by the method's measure (section 2) [counted: refs.py over references.json; a scratch script over
references.json and table Y, 2026-12-19].

- **The sea pulls to the yard's bands.** 28 of the 58 references are led by cyan, azure or blue; so are 9 of the 13
  deep games, 5 of the 7 glow sets and 5 of the 8 floor sets [counted: refs.py counts and table]. The yard's composed
  looks lead azure, violet and blue and hold cyan, azure, blue and violet at 60% to 86% of their saturated pixels
  (section 5) [counted: table Y].
- **The nearest references are the deep games and the lit water.** Subnautica sits 0.20 from beast's look, Faeria
  0.23, the cold seeps 0.27, Under The Waves and the black smokers 0.28, NOAA's blue-light corals 0.31 from delve's
  print, Beyond Blue and Subnautica: Below Zero 0.32 [counted: the distance, each reference alone]. All are nearer
  than delve's voxel look is to beast's (0.29) or close to it [counted: section 8's scale].
- **The glow itself is the yard's blue.** The comb jellies are azure 99% of their saturated pixels, the vampire squid
  filmed alive azure 96%, marine snow in a lamp azure 100%, NOAA's corals blue 49% and violet 23% [counted: refs.py
  table] [read R2, R3, R8, R21]. Bioluminescence cannot carry a lead of its own; it can be the accent on one [inferred:
  from these leads and section 5].
- **What leads elsewhere.** Five references lead a band no yard look leads and that is neither red nor orange: the
  whale fall (lime 48%), the bathysphere and FNRS-3 (yellow 40%), Verne's engravings (yellow 66%), the old cephalopod
  plates (yellow 82%, much of it paper), and Panceri's plate (green 36%) [counted: refs.py table] [read R18, R24, R31,
  R35, R34]. Two are grey: Trieste and SILT [counted: refs.py table] [read R23, R44]. Of the fishes, the oreo leads
  emerald, a band only Her Mark's backgrounds lead [counted: refs.py pictures] [read R13].
- **Where those leads come from.** Not the water: the floor's mats and sediment, the craft's paint, and old paper and
  ink [read R18, R20, R24, R31, words mine]. A deep look with a lead of its own takes it from the floor, the craft or
  the print, and keeps the water's blue as the dark beyond the lamp [inferred: from the bullets above].
- **The per-group shares.** Yellow plus lime is the largest group outside the cool bands in the whale fall (27% of all
  pixels), FNRS-3 (21%), the octopuses (10%) and Verne (9%); green plus emerald in the whale fall (19%), ABZU (10%) and
  the seeps (9%); magenta plus rose reaches 5% only in Cobalt Core [counted: refs.py hues].

Caption for the table: printed by `refs.py hues`, each reference's share of all its pixels in the hue groups
`sources.json` names, in per cent [counted: refs.py hues over references.json, 2026-12-19].

| Family | Reference | yellow + lime | green + emerald | cyan + azure | blue | violet | magenta + rose | red + orange |
|---|---|---|---|---|---|---|---|---|
| The glow | Photographs of sea sparkle on shores by night [R1] | 1 | 0 | 7 | 1 | 0 | 0 | 4 |
| The glow | NOAA's Bioluminescence 2009 expedition photographs [R2] | 0 | 0 | 16 | 28 | 13 | 0 | 0 |
| The glow | Photographs of comb jellies [R3] | 0 | 0 | 36 | 0 | 0 | 0 | 0 |
| The glow | Photographs of Atolla and the helmet jelly [R4] | 0 | 0 | 45 | 0 | 0 | 2 | 16 |
| The glow | Photographs of pyrosomes and salps [R5] | 2 | 0 | 11 | 1 | 0 | 0 | 1 |
| The glow | Photographs of photophores and glowing fishes [R6] | 0 | 0 | 4 | 5 | 1 | 1 | 20 |
| The glow | Photographs of siphonophores and the crystal jelly [R7] | 0 | 0 | 1 | 0 | 0 | 0 | 2 |
| The midnight | Photographs of the vampire squid alive [R8] | 0 | 0 | 76 | 0 | 0 | 1 | 1 |
| The midnight | Photographs of deep-sea octopuses alive [R9] | 10 | 0 | 9 | 0 | 0 | 0 | 0 |
| The midnight | Photographs of the deep's animals as specimens [R10] | 0 | 0 | 0 | 0 | 0 | 0 | 15 |
| The midnight | Photographs of deep-sea squids [R11] | 0 | 0 | 3 | 0 | 0 | 0 | 1 |
| The midnight | Photographs of deep-sea jellies [R12] | 0 | 0 | 2 | 1 | 0 | 0 | 5 |
| The midnight | Photographs of deep-sea fishes [R13] | 0 | 4 | 0 | 0 | 0 | 0 | 2 |
| The floor | Photographs of black smokers [R14] | 1 | 1 | 27 | 1 | 0 | 1 | 3 |
| The floor | Photographs of white smokers and venting gas [R15] | 5 | 0 | 30 | 0 | 0 | 0 | 4 |
| The floor | Photographs of life at vents [R16] | 5 | 0 | 0 | 0 | 0 | 1 | 6 |
| The floor | Photographs of cold seeps and brine pools [R17] | 3 | 9 | 21 | 2 | 0 | 0 | 2 |
| The floor | A photograph of a whale fall [R18] | 27 | 19 | 1 | 0 | 0 | 0 | 0 |
| The floor | Photographs of deep coral and glass-sponge gardens [R19] | 2 | 0 | 2 | 0 | 0 | 1 | 9 |
| The floor | Photographs of the abyssal plain and its animals [R20] | 3 | 6 | 7 | 1 | 0 | 0 | 1 |
| The floor | A photograph of marine snow [R21] | 0 | 0 | 100 | 0 | 0 | 0 | 0 |
| The vessel | Photographs of the submersible Alvin [R22] | 0 | 0 | 17 | 5 | 0 | 0 | 1 |
| The vessel | Photographs of the bathyscaphe Trieste [R23] | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| The vessel | Photographs of the bathysphere and the bathyscaphe FNRS-3 [R24] | 21 | 0 | 16 | 1 | 0 | 0 | 8 |
| The vessel | Photographs of remotely operated vehicles [R25] | 4 | 1 | 37 | 0 | 0 | 0 | 2 |
| The vessel | Photographs of the submersibles Shinkai 6500 and Mir [R26] | 1 | 0 | 12 | 0 | 0 | 0 | 3 |
| The vessel | Photographs of atmospheric diving suits [R27] | 3 | 3 | 3 | 0 | 0 | 0 | 9 |
| The vessel | Photographs of later deep craft [R28] | 6 | 0 | 4 | 3 | 0 | 0 | 13 |
| The plates | Haeckel's medusae, Art Forms in Nature [R29] | 1 | 2 | 1 | 0 | 0 | 0 | 8 |
| The plates | Haeckel's siphonophores, radiolarians and glass sponges, Art Forms in Nature [R30] | 0 | 0 | 1 | 0 | 0 | 0 | 4 |
| The plates | Neuville's and Riou's engravings under the sea, Twenty Thousand Leagues [R31] | 9 | 0 | 0 | 0 | 0 | 0 | 0 |
| The plates | Old prints of the luminous deep [R32] | 1 | 0 | 0 | 0 | 0 | 0 | 7 |
| The plates | The Valdivia's and others' plates of deep medusae [R33] | 3 | 0 | 0 | 0 | 0 | 0 | 21 |
| The plates | Panceri's plate of light organs, 1872 [R34] | 2 | 7 | 0 | 0 | 0 | 0 | 1 |
| The plates | Old plates of deep-sea cephalopods and fishes [R35] | 7 | 0 | 0 | 0 | 0 | 0 | 2 |
| The deep games | Subnautica [R36] | 1 | 3 | 25 | 5 | 0 | 0 | 7 |
| The deep games | Subnautica: Below Zero [R37] | 1 | 3 | 10 | 1 | 1 | 0 | 5 |
| The deep games | ABZU [R38] | 4 | 10 | 58 | 0 | 0 | 0 | 6 |
| The deep games | DREDGE [R39] | 1 | 0 | 0 | 0 | 0 | 0 | 13 |
| The deep games | Iron Lung [R40] | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| The deep games | Barotrauma [R41] | 0 | 1 | 1 | 0 | 0 | 0 | 1 |
| The deep games | SOMA [R42] | 1 | 1 | 3 | 0 | 0 | 0 | 2 |
| The deep games | In Other Waters [R43] | 3 | 1 | 48 | 0 | 0 | 0 | 1 |
| The deep games | SILT [R44] | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| The deep games | Beyond Blue [R45] | 0 | 0 | 47 | 0 | 0 | 0 | 1 |
| The deep games | Under The Waves [R46] | 0 | 1 | 23 | 1 | 0 | 2 | 8 |
| The deep games | Narcosis [R47] | 0 | 0 | 1 | 0 | 0 | 0 | 0 |
| The deep games | Diluvion: Resubmerged [R48] | 0 | 0 | 32 | 0 | 0 | 2 | 2 |
| The table | Slay the Spire [R49] | 2 | 0 | 2 | 0 | 0 | 0 | 6 |
| The table | Inscryption [R50] | 7 | 1 | 1 | 0 | 0 | 0 | 9 |
| The table | Monster Train 2 [R51] | 2 | 1 | 6 | 1 | 0 | 0 | 10 |
| The table | Wildfrost [R52] | 1 | 0 | 17 | 1 | 5 | 3 | 26 |
| The table | Cobalt Core [R53] | 0 | 0 | 8 | 5 | 2 | 5 | 2 |
| The table | Eternal Card Game [R54] | 2 | 0 | 1 | 1 | 3 | 2 | 13 |
| The table | GWENT: The Witcher Card Game [R55] | 2 | 0 | 1 | 0 | 0 | 0 | 9 |
| The table | Faeria [R56] | 2 | 6 | 31 | 2 | 0 | 1 | 8 |
| The table | Mythgard [R57] | 1 | 0 | 5 | 1 | 0 | 0 | 9 |
| The table | Shadowverse: Worlds Beyond [R58] | 1 | 1 | 17 | 6 | 2 | 1 | 9 |

## 7. The deep without orange on black

Lures, vents, red animals, a craft's paint and a submarine's dark inside pull toward the owner's barred look (LN2018,
L58) [read: yard/runs/pelagic/late-notes.md, LN2018] [read: yard/harness/ledger/rows.json, L58]. Caption for the
table: each picture that carries one of them, measured alone, printed by `refs.py pictures` [counted: refs.py
pictures over references.json, 2026-12-19].

| Reference | Picture | Dominant | Red + orange | Near-black | Saturated | Mean L* | Chroma |
|---|---|---|---|---|---|---|---|
| Photographs of photophores and glowing fishes [R6] | Hatchetfish bioluminescence.jpg | azure | 0% | 95% | 5% | 8 | 22.4 |
| Photographs of photophores and glowing fishes [R6] | Porichthys plectrodon photophores.jpg | orange | 37% | 10% | 48% | 51 | 21.1 |
| Photographs of photophores and glowing fishes [R6] | Shrimp Bioluminescence (23503861701).jpg | orange | 22% | 60% | 40% | 20 | 31.9 |
| Photographs of Atolla and the helmet jelly [R4] | Atolla wyvillei (Operation Deep Scope 2004).jpg | orange | 31% | 68% | 31% | 14 | 21.1 |
| Photographs of Atolla and the helmet jelly [R4] | Periphylla periphylla 231613607.jpg | cyan | 0% | 3% | 94% | 49 | 31.5 |
| Photographs of deep-sea jellies [R12] | Halitrephes Maasi.jpg | azure | 0% | 87% | 11% | 16 | 55.5 |
| Photographs of deep-sea jellies [R12] | Expl0393 - Flickr - NOAA Photo Library.jpg | red | 20% | 78% | 20% | 11 | 16.4 |
| Photographs of deep-sea jellies [R12] | Pink Jellyfish (43101678440).jpg | red | 1% | 93% | 2% | 9 | 12.9 |
| Photographs of deep-sea jellies [R12] | Bathykorus bouilloni.jpg | grey | 0% | 89% | 0% | 6 | 1.6 |
| Photographs of black smokers [R14] | BlackSmoker.jpg | cyan | 0% | 37% | 54% | 37 | 21.7 |
| Photographs of black smokers [R14] | MARUM Schwarzer Raucher.jpg | orange | 1% | 72% | 4% | 17 | 11.2 |
| Photographs of black smokers [R14] | Sully Vent.jpg | red | 9% | 9% | 12% | 44 | 12.4 |
| Photographs of black smokers [R14] | Blackdiamante hirez.jpg | azure | 0% | 16% | 61% | 42 | 25.6 |
| Photographs of life at vents [R16] | Campagne Phare 2002 - Vers géants (Riftia Pachyptila) dans leur habitat (Ifremer 00569-68101).jpg | orange | 21% | 25% | 43% | 38 | 20.2 |
| Photographs of life at vents [R16] | Vers géants (Riftia Pachyptila) dans leur habitat (Ifremer 00569-68102).jpg | azure | 0% | 44% | 4% | 33 | 10.6 |
| Photographs of life at vents [R16] | Fauna on hydrothermal vents.jpg | yellow | 0% | 34% | 8% | 28 | 9.0 |
| Photographs of life at vents [R16] | MARUM Schwarzer Raucher Fauna.jpg | orange | 6% | 33% | 9% | 35 | 9.9 |
| Photographs of life at vents [R16] | Dense mass of anomuran crab Kiwa around deep-sea hydrothermal vent.jpg | yellow | 4% | 16% | 9% | 51 | 9.5 |
| Photographs of life at vents [R16] | Alvinocaris.jpg | red | 2% | 69% | 2% | 16 | 5.6 |
| Photographs of later deep craft [R28] | Limiting Factor at the Cumberland East Bay (South Georgia Island).jpg | azure | 1% | 33% | 25% | 46 | 15.4 |
| Photographs of later deep craft [R28] | Submarí Ictineu 3 sencer.JPG | yellow | 19% | 24% | 43% | 39 | 25.3 |
| Photographs of later deep craft [R28] | Nautile (sous-marin de poche) - La Vilette - Paris - 2003.JPG | orange | 30% | 56% | 31% | 24 | 23.1 |
| Photographs of later deep craft [R28] | Orpheus AUV.jpg | orange | 1% | 14% | 1% | 68 | 3.0 |
| Iron Lung [R40] | ss_8f6028d4 | grey | 0% | 96% | 0% | 3 | 2.3 |
| Iron Lung [R40] | ss_1c62a35a | orange | 2% | 98% | 2% | 2 | 3.3 |
| Iron Lung [R40] | ss_88dfadc6 | orange | 2% | 52% | 2% | 23 | 11.2 |
| Iron Lung [R40] | ss_2356416d | orange | 2% | 96% | 2% | 5 | 10.0 |
| Iron Lung [R40] | ss_e17953b9 | grey | 0% | 93% | 0% | 8 | 16.4 |
| Iron Lung [R40] | ss_d05f13e0 | grey | 0% | 100% | 0% | 1 | 2.4 |
| Barotrauma [R41] | ss_cdf5cbde | red | 1% | 92% | 2% | 6 | 3.1 |
| Barotrauma [R41] | ss_3f76fab8 | emerald | 1% | 88% | 4% | 9 | 4.8 |
| Barotrauma [R41] | ss_c56f6f41 | green | 1% | 95% | 2% | 4 | 2.4 |
| Barotrauma [R41] | ss_0158c673 | orange | 2% | 82% | 3% | 9 | 3.7 |
| Barotrauma [R41] | ss_af8b85b2 | azure | 2% | 86% | 6% | 9 | 8.4 |
| Barotrauma [R41] | ss_99e0455c | grey | 0% | 88% | 1% | 11 | 3.4 |

Caption for the table: printed by `refs.py table --orange`, each reference's brown, tan and vivid orange and its
whole orange band, in per cent of all its pixels [counted: refs.py table --orange over references.json, 2026-12-19].

| Reference | Brown | Tan | Vivid | Orange band |
|---|---|---|---|---|
| Photographs of sea sparkle on shores by night | 2 | 0 | 1 | 4 |
| NOAA's Bioluminescence 2009 expedition photographs | 0 | 0 | 0 | 0 |
| Photographs of comb jellies | 0 | 0 | 0 | 0 |
| Photographs of Atolla and the helmet jelly | 4 | 1 | 4 | 8 |
| Photographs of pyrosomes and salps | 1 | 0 | 0 | 1 |
| Photographs of photophores and glowing fishes | 6 | 6 | 3 | 14 |
| Photographs of siphonophores and the crystal jelly | 1 | 1 | 0 | 2 |
| Photographs of the vampire squid alive | 0 | 0 | 0 | 0 |
| Photographs of deep-sea octopuses alive | 0 | 0 | 0 | 0 |
| Photographs of the deep's animals as specimens | 2 | 12 | 1 | 14 |
| Photographs of deep-sea squids | 0 | 0 | 0 | 0 |
| Photographs of deep-sea jellies | 1 | 0 | 1 | 2 |
| Photographs of deep-sea fishes | 1 | 1 | 0 | 2 |
| Photographs of black smokers | 0 | 0 | 0 | 0 |
| Photographs of white smokers and venting gas | 1 | 1 | 2 | 4 |
| Photographs of life at vents | 2 | 2 | 2 | 5 |
| Photographs of cold seeps and brine pools | 0 | 1 | 0 | 1 |
| A photograph of a whale fall | 0 | 0 | 0 | 0 |
| Photographs of deep coral and glass-sponge gardens | 0 | 1 | 1 | 2 |
| Photographs of the abyssal plain and its animals | 0 | 1 | 0 | 1 |
| A photograph of marine snow | 0 | 0 | 0 | 0 |
| Photographs of the submersible Alvin | 0 | 0 | 0 | 1 |
| Photographs of the bathyscaphe Trieste | 0 | 0 | 0 | 0 |
| Photographs of the bathysphere and the bathyscaphe FNRS-3 | 1 | 1 | 1 | 2 |
| Photographs of remotely operated vehicles | 0 | 0 | 0 | 1 |
| Photographs of the submersibles Shinkai 6500 and Mir | 1 | 1 | 0 | 2 |
| Photographs of atmospheric diving suits | 4 | 2 | 1 | 8 |
| Photographs of later deep craft | 7 | 0 | 5 | 12 |
| Haeckel's medusae, Art Forms in Nature | 1 | 2 | 2 | 5 |
| Haeckel's siphonophores, radiolarians and glass sponges, Art Forms in Nature | 0 | 1 | 1 | 2 |
| Neuville's and Riou's engravings under the sea, Twenty Thousand Leagues | 0 | 0 | 0 | 0 |
| Old prints of the luminous deep | 0 | 0 | 0 | 1 |
| The Valdivia's and others' plates of deep medusae | 4 | 14 | 1 | 19 |
| Panceri's plate of light organs, 1872 | 0 | 0 | 0 | 1 |
| Old plates of deep-sea cephalopods and fishes | 1 | 1 | 0 | 2 |
| Subnautica | 1 | 0 | 1 | 2 |
| Subnautica: Below Zero | 1 | 0 | 1 | 2 |
| ABZU | 0 | 2 | 1 | 2 |
| DREDGE | 7 | 6 | 0 | 13 |
| Iron Lung | 1 | 0 | 0 | 1 |
| Barotrauma | 0 | 0 | 0 | 1 |
| SOMA | 1 | 0 | 0 | 2 |
| In Other Waters | 0 | 0 | 1 | 1 |
| SILT | 0 | 0 | 0 | 0 |
| Beyond Blue | 0 | 0 | 0 | 0 |
| Under The Waves | 1 | 0 | 1 | 2 |
| Narcosis | 0 | 0 | 0 | 0 |
| Diluvion: Resubmerged | 0 | 0 | 0 | 1 |
| Slay the Spire | 1 | 0 | 1 | 2 |
| Inscryption | 7 | 0 | 2 | 9 |
| Monster Train 2 | 4 | 2 | 2 | 8 |
| Wildfrost | 2 | 2 | 7 | 11 |
| Cobalt Core | 0 | 1 | 0 | 1 |
| Eternal Card Game | 4 | 1 | 3 | 9 |
| GWENT: The Witcher Card Game | 4 | 1 | 3 | 8 |
| Faeria | 1 | 5 | 1 | 6 |
| Mythgard | 3 | 2 | 2 | 8 |
| Shadowverse: Worlds Beyond | 1 | 2 | 1 | 5 |

Caption for this list: the readings of the tables above; what each picture shows is read from it [read R4, R6, R12,
R14, R16, R28, R40, R41, words mine] [counted: the tables above].

- **The barred look is black with a little orange.** Iron Lung's six screenshots are 52% to 100% near-black at 0% to
  2% red plus orange; Barotrauma's 82% to 95% at 0% to 2% [counted: refs.py pictures] [read R40, R41]. What makes them
  the owner's fault is the black ground, more than the orange on it [inferred: from these readings and T6's rule
  against near-black].
- **The deep's red animals at depth are red on black.** Atolla in a lamp: 31% red plus orange at 68% near-black; a
  red medusa filmed from a submersible (Expl0393): 20% at 78%; the pink jellyfish: red-led at 93% near-black [counted:
  refs.py pictures] [read R4, R12].
- **The same reds against lit water are not.** The helmet jelly photographed in blue water is cyan-led, 94% saturated,
  3% near-black, 0% red plus orange [counted: refs.py pictures] [read R4]. A red animal on a coloured ground keeps its
  red as a small accent [inferred: from the two readings].
- **Lures and photophores split.** The hatchetfish's glowing belly is azure at 95% near-black; the shrimp spewing
  light is orange-led, 22% red plus orange at 60%; the midshipman's photophores, on a specimen, 37% at 10% [counted:
  refs.py pictures] [read R6].
- **Vents are cyan where they are lit.** Two black smokers lit by a craft lead cyan and azure (54% and 61%
  saturated, 0% red plus orange); the darkest frame is 72% near-black with 1%; the giant tube worms' red plumes reach
  21% red plus orange at 25% near-black [counted: refs.py pictures] [read R14, R16].
- **Craft paint.** Nautile in a dark hall is 30% red plus orange at 56% near-black; Ictineu 3 19% at 24%; Limiting
  Factor at sea is azure-led [counted: refs.py pictures] [read R28].
- **Paper makes orange too.** The Valdivia's plates of medusae measure 19% orange band, 14 of it tan, at 13%
  near-black; specimens under museum light 14%, 12 of it tan [counted: refs.py table --orange] [read R10, R33]. That
  orange is a paper's or a jar's, not a fire's [inferred: from the tan split].
- **What this suggests.** The deep keeps its reds, lures and vents without the barred look when the ground is lit
  water, lit smoke or paper, and the red or orange is the smallest warm thing in it; near-black then lives in
  silhouettes and the dark beyond a lamp, never as the screen's ground [inferred: from the readings above] [judged].

## 8. Five look directions

Caption for this section: each direction is my proposal [judged]; its figures are from `refs.py counts` and `hues` on
the references it cites, and its distance is the method's (section 2) over `references.json` and table Y [counted:
refs.py counts and a scratch script over references.json and the yard's screens, 2026-12-19]. None is led by orange
or near-black, T6's rule [read: yard/harness/stages/T6.draft.md, the treatment rule]. For scale, the yard's own looks
sit 0.18 to 0.82 apart; delve's voxel look, the one the owner called too like the others (LN2018), sits 0.29 from
beast's [counted: the same distance over table Y's five composed looks and Her Mark's backgrounds].

| Direction | Lead of the saturated pixels | Its references | Red + orange | Near-black | Mean L* | Chroma | Edges in the figure band | Nearest yard look, distance |
|---|---|---|---|---|---|---|---|---|
| A. Lime mat | lime 31%, yellow 26%, emerald 15% | R18, R20, R31 | 0.5% | 12% | 51 | 12.4 | 31.7% | Last Train, 0.67 |
| B. Sulphur and lamp yellow | yellow 38%, orange 15%, cyan 14% | R9, R16, R24 | 4.6% | 38% | 37 | 15.8 | 22.2% | Only Skating, 0.59 |
| C. Cyan smoke | cyan 71%, azure 12%, yellow 6% | R14, R15, R43 | 2.5% | 34% | 38 | 20.4 | 20.7% | Everybody Back In, 0.51 |
| D. Emerald brine | emerald 33%, cyan 19%, green 14% | R13, R17, R20, R34 | 1.5% | 30% | 49 | 10.5 | 13.4% | Her Mark's backgrounds, 0.50; Everybody Back In, 0.57 |
| E. The step further: an engraved deep with one lime glow | yellow 28%, lime 27%, orange 14% (two of five grey) | R18, R23, R30, R31, R44 | 0.8% | 25% | 48 | 6.0 | 26.9% | Last Train, 0.68 |

### A. Lime mat: the floor where life feeds

- **Hue and light.** Dominant lime and yellow-green, the colour of the bacterial mat round a whale fall and of nodules
  on lit sediment, with emerald beside it. One lamp from above lights a pool of floor at mid key; the dark beyond it
  is deep green, not black [judged].
- **The deep.** The floor as the place where the fight is fought: the skeleton, the mat, the plain's animals walking
  on it [read R18, R20, words mine].
- **Carried by.** The whale fall, yellow plus lime 27% of all pixels; the plain, its nodules led by lime; Verne's
  engravings, one of them tinted yellow-green [counted: refs.py hues] [read R18, R20, R31]. Its three references: red
  plus orange 0.5%, near-black 11.9% [counted: refs.py counts].
- **Watch.** Its references are busy, 31.7% edges in the figure band: rock, bone and sediment texture [counted:
  refs.py counts]. Lime is Last Train's second band (15%) [counted: table Y]. One hue on the whole ground loses the
  figures' outline; the second colour goes on things, never the ground [inferred: from section 10, the outline].

### B. Sulphur and lamp yellow: the craft's light

- **Hue and light.** Dominant lemon and sulphur yellow on teal water: the craft's yellow hull, its lamps, and the
  sulphur round a vent. Low to mid key, lit from the craft [judged].
- **The deep.** The vessel going down, and what its lamps find: an octopus on pale sediment, crabs and shrimps
  crowding a vent [read R9, R16, R24, words mine].
- **Carried by.** The bathyscaphe FNRS-3 ashore, yellow plus lime 21% of all pixels; a deep octopus on the floor in a
  lamp's light, yellow 80% of its saturated pixels; the vent fauna, yellow 34% beside orange 39% [counted: refs.py
  hues and table] [read R9, R16, R24]. Its three references: red plus orange 4.6%, near-black 37.8% [counted: refs.py
  counts].
- **Watch.** This is the direction nearest the barred look: orange is 15% of its saturated pixels, the vent life is
  orange-led, and the craft's paint measures orange as often as yellow (Nautile, Ictineu 3) [counted: refs.py table
  and section 7]. Gold is the orange band; keep it lemon and white [inferred: from section 7]. Yellow is Only
  Skating's third band (16%) [counted: table Y].

### C. Cyan smoke: the vents lit from a craft

- **Hue and light.** Dominant cyan: white smoke and venting gas lit cyan-white in a lamp, over dark rock. Mid key; the
  smoke is the light [judged].
- **The deep.** The vent field: chimneys, smoke, bubbles of liquid gas; In Other Waters' teal display is the same hue
  as an instrument [read R14, R15, R43, words mine].
- **Carried by.** The white smokers, cyan 74% of their saturated pixels; the lit black smokers, cyan 49%; In Other
  Waters, cyan 91% [counted: refs.py table] [read R14, R15, R43]. Its three references: red plus orange 2.5%,
  near-black 34.2% [counted: refs.py counts].
- **Watch.** It is the deep as the sea pulls it, and the nearest to the yard: 0.51 from beast, whose kept screens lead
  azure with cyan 29% [counted: table Y]. It is farther than delve's voxel is from beast (0.29), and only by its one
  hue [counted: the distances above]. Chimneys are busy (20.7% edges) [counted: refs.py counts].

### D. Emerald brine: the seep's green water

- **Hue and light.** Dominant emerald with green and cyan: the green water over a brine lake, a lit oreo in green
  murk, an old plate's green light organ. Mid key, diffuse, with no lamp cone [judged].
- **The deep.** Cold seeps and brine lakes, where the water itself changes; fishes of the midnight lit green [read
  R13, R17, R34, words mine].
- **Carried by.** The brine lakes of the Napoli mud volcano, green plus emerald 9% of all pixels and one picture led
  by emerald; the oreo, emerald 77% of its saturated pixels; Panceri's plate, green and emerald 36% each; the plain's
  grenadier and isopod [counted: refs.py hues and pictures] [read R13, R17, R20, R34]. Its four references: red plus
  orange 1.5%, near-black 30.3%, the calmest of the five at 13.4% edges [counted: refs.py counts].
- **Watch.** Its chroma is low (10.5); its vibrancy must come from the glow on it [counted: the direction's mean]
  [inferred: from section 10, vibrancy]. Emerald leads Her Mark's act backgrounds, at 53% near-black (0.50) [counted:
  table Y], so this direction keeps its ground lit to stay off them [judged].

### E. The step further: an engraved deep with one lime glow

- **Hue and light.** The deep drawn as the 1871 engravings and SILT draw it: grey line and wash at mid key, light from
  a craft's lamp, no black fill. Only the living light is coloured, one lime-yellow glow, so it leads the saturated
  pixels [judged].
- **The deep.** The grey is the pressure and the scale; the glow is the life. A craft is a grey hull with one lit
  port [read R23, R31, R44, words mine] [judged].
- **Carried by.** Verne's engravings, grey but one at yellow plus lime; Trieste and SILT, grey; Haeckel's radiolarians
  and glass sponges, nearly colourless line; the whale fall's lime [counted: refs.py table] [read R18, R23, R30, R31,
  R44]. Its five references: red plus orange 0.8%, near-black 25.0%, two of five led by no hue [counted: refs.py
  counts].
- **Watch.** Its chroma is 6.0, the lowest: vibrancy rests on the one glow [counted: the direction's mean]. Engraving
  and Haeckel's line are busy, 26.9% edges and up to 42.5% (Verne): the hatching goes above and below the figure band,
  coarse where figures stand [counted: refs.py table] [inferred: from section 10, busyness]. Its hue is A's; it
  differs in light and line [judged].

## 9. Copy checks

Caption for the table: the defining thing and what is shared are read from the store screenshots [read R36 to R58,
words mine]; Row is the row in `belongs/look.json`; the line that keeps this game its own is my judgement [judged].

| Game | Its defining thing | What this game shares with it | The line that keeps this game its own | Row |
|---|---|---|---|---|
| Subnautica [R36] | An alien ocean seen first-person from a diver's mask: turquoise shallows, glowing alien plants, a base of round modules | The sea, its glow and its craft | The real deep's animals, vents and craft; no alien flora, no diver's hands, no modular base | look-1 |
| Barotrauma [R41] | A crewed submarine drawn side-on as a cutaway of rooms, a round green sonar, red emergency light | A craft going down among monsters | No cutaway of a crewed hull's rooms; no green round sonar as the main screen | look-6 |
| Iron Lung [R40] | A windowless rust-red cabin in near-black, the outside seen only as grainy stills | A small craft in a hostile deep | The deep is shown, not withheld; no rust red on black, which is the owner's barred look | look-5 |
| In Other Waters [R43] | The whole world drawn as a dive suit's map display, teal contours and yellow markers | Reading the deep through instruments | The deep's animals are seen and fought, never read off a display; any map is the shell's own | look-8 |
| Diluvion: Resubmerged [R48] | A riveted brass submarine in a blue drowned world under a ceiling of ice, its crew as painted portraits on its panels | A craft side-on in the deep | No brass storybook submarine under ice, no crew portrait panels; Pelagic's figures are its own | look-13 |
| DREDGE [R39] | A trawler on a fog-green sea and a hold drawn as a grid of tiles | Something wrong in the water | No hold as a grid, no fishing boat at dusk; the deck of cards is what the player carries | look-4 |
| Slay the Spire [R49] | One painted hero facing monsters, intents over their heads, a hand fanned below | The kind's fight screen | The shell's own plates and hand; Pelagic's own figures, set in the deep | look-14 |

## 10. What this means for T6

Caption for this list: each bullet's figures are from `references.json` and table Y, and the art check's rules are
read where cited [counted: refs.py table and counts over the 58 references; screen.py over the yard's screens].

- **Built in code, in three dimensions, with no picture.** T6 builds the look in the client in code; no flat picture
  is generated and none is committed (LN2033, LN2035) [read: yard/runs/pelagic/late-notes.md, LN2033 and LN2035].
  These references are measured to steer that build and are never shipped [judged].
- **What code can make.** Each direction's cues are mostly light, not texture: a glow (an emissive colour with bloom),
  fog that thickens with distance, particles drifting down for marine snow, light that falls off with depth as a
  vertical gradient of the ground, a lamp's cone, a rim of light that keeps a figure's outline on a dark ground, and
  glassy bodies (a transparent shell with lit edges, as the comb jellies and the crystal jelly show) [inferred: from
  section 4, the glow and the floor] [judged]. Jellies, siphonophores, comb jellies and pyrosomes are rings, bells,
  lines and tubes of light, the forms simplest to build from primitives [inferred: from section 4, the glow].
- **What needs a painter or a modeller.** The midnight's animals read by silhouette: the anglerfish's lure and jaw,
  the vampire squid's webbed arms, the gulper's mouth, the fangtooth's teeth [read R8 to R13, words mine]. Code makes
  their light, not their shapes; a modelled form, or a shape drawn and extruded in code, is needed for each one
  [inferred: from section 4, the midnight]. The floor's crowds (tube-worm thickets, mussel beds) are texture, and
  texture in the figure band is what makes a screen busy (L57) [inferred: from section 3's edges].
- **The red plus orange cap comes from these references.** `art.hue-spread` holds a cast's red plus orange at or under
  the references' mean, here 5.5% (median 3.2%, p10 to p90 0.1% to 13.1%); near-black is printed, not held; each band is
  advisory against the references' mean plus `art.hue-margin` [read: yard/tools/art/check/rules.ts, hueSpread] [counted:
  references.json summary, 58 references].
- **The vibrancy band.** `art.vibrancy` holds the cast's chroma inside the references' p10 to p90, here 4.8 to 25.8
  [read: yard/harness/targets.ts, art.vibrancy] [counted: references.json summary]. The owner asked for vibrancy (L57)
  [read: yard/harness/ledger/rows.json, L57]. A glow as vivid as NOAA's blue-light corals (chroma 73.4) or ABZU
  (33.3) sits above that band (Q-look-3) [counted: refs.py table].
- **The references are dark; T6's rule against black is its own.** Near-black averages 41% (p90 76%) over the 58
  references, and 8 of the 13 deep games are dark (45% near-black or more) [counted: refs.py counts]. A
  black-led look sits inside these references; T6's rule, not their spread, refuses it [read:
  yard/harness/stages/T6.draft.md, the treatment rule] [inferred: from the near-black figures above].
- **Outline on a dark ground.** A figure on a dark ground loses its outline; `art.outline` holds a figure's edge
  against its ground on a composed screen [read: yard/harness/targets.ts, art.outline]. In the deep the rim is the
  animal's own light or a lamp's edge (section 4) [inferred: from section 4, the glow].
- **Busyness.** Edges in the figure band run 4.4% to 28.6% (p10 to p90) across the references; the floor's photographs
  and Haeckel's plates are the busiest [counted: refs.py table]. `art.busyness` holds a composed screen's play area to
  the accepted screens' (L57) [read: yard/harness/targets.ts, art.busyness]: keep thickets, stipple and hatching out of
  the figure band [inferred: from section 3's edges].
- **Share-alike pictures.** 31 of the 139 Commons files are under a share-alike licence [counted: Commons'
  licence data for the list's files, 2026-12-19]. They are measured and never shipped, so nothing is taken under the
  licence [inferred: from LN2033's no committed picture].

## 11. Questions for later stages

- **Q-look-1** (LN2025, LN2034; T6): Which direction does each T6 seat take, and does each built treatment, measured
  on its composed screens, stay as far from the yard's looks as its references do? The deep pulls to cyan and azure,
  which two of the yard's five composed looks lead and all five hold. [inferred: from sections 5, 6 and 8]
- **Q-look-2** (LN2018, L58; T6): How does a screen of the midnight zone stay dark without being led by near-black: a
  coloured ground that darkens with depth, with black kept to silhouettes? The deep games average 56% near-black,
  and the glow's photographs 51%. [inferred: from section 3 and section 7's readings]
- **Q-look-3** (L57; T6): Does a treatment as vivid as the owner asked fit the references' chroma band, or must the
  glow run above it? The vivid glows (NOAA's blue-light corals, ABZU) measure above the band's top. [inferred: from
  section 10]
- **Q-look-4** (LN2033, LN2035; T6, A3): Which of the deep's animals can be built in code from primitives and light
  (jellies, siphonophores, comb jellies, pyrosomes), and which need a modelled or drawn silhouette (anglerfish, vampire
  squid, gulper)? The glow's animals are rings, bells and lines of light; the midnight's read by outline. [inferred:
  from section 4 and section 10]
- **Q-look-5** (L57; T6): How does the floor stay calm in the figure band? Vents, thickets, coral gardens and
  Haeckel's plates are the busiest references. [inferred: from section 3]
- **Q-look-6** (LN2002; T2, T6): Does the light change as the run goes down: daylight and the craft at the surface,
  the glow in open water, a lamp's pool on the floor? The families divide that way by mean L* and near-black.
  [inferred: from section 3, refs.py counts by family]
- **Q-look-7** (LN2003; T6): How does the fight screen read as the deep and as a table a Magic player knows: where do
  the deck's mana sources, the creatures that stay and the attackers and blockers sit, and what light marks each? Every
  table game keeps a hand along the bottom and the two sides facing; the deep games keep instruments at the edges.
  [inferred: from section 4, the table and the deep games]

## Not reached

- Mothlight's look: it has no art run at `afd7a92af`, so nothing of it was measured; the architect's list says the
  same.
- Her Mark's play look: `art-runs/yard-noir/final/B/` keeps no composed screen at 1920 x 1080, only act backgrounds,
  cards and figures; its three act backgrounds stand in, and table Y says so.
- Composed screens of the yard's looks under a sealed record: `refs.py` takes store and Commons pictures only, so the
  yard's looks are measured with `screen.py` in scratch and kept as numbers here (ask `T1-yard-looks`).
- Firefly squid glowing: English Wikipedia's article's images are mostly the squid as food and two diagrams; its two
  photographs of the animal were not fetched or looked at. Commons' file search was not run for it. The glow is
  carried by the comb jellies, hatchetfish and shrimp instead.
- Wikimedia's image host and original files: requests for files 1920 px wide or narrower met HTTP 429 after about ten
  in a row, for minutes at a time. Commons' API gave each file's address; a paced fetch with `refs.py`'s own fetcher
  brought 44 of the last 46; a thumbnail was not taken in an original's place, since it is not the picture `refs.py`
  measures; the browser was not needed. Two of Panceri's plates of 1872, of the comb jellies Beroe albens and Beroe
  rufescens, were still refused after four tries each over about half an hour and are left out of R34.
- Pictures left out after looking: a beach at dusk with no glow; three coral photographs under white light in a
  bioluminescence set; a duplicate Atolla and a dish of preserved ones; a helmet jelly on a tray; three pyrosomes in a
  jar, on a tray and on a beach; a lanternfish's photophores in a hand, a dragonfish on a board and a paper's figure
  panel; a Mir submersible's cabin with its pilot; ABZU's first store screenshot, an award's badge; a shallow-reef
  frogfish filed as an anglerfish; a fossil filed with the vampire squid; a second scan of one luminous print.
- Wide files of the midnight's animals: Commons' search for files wider than 1920 px gave museum specimens and line
  drawings for most of them; the living animals are NOAA's 1920 x 1080 video frames and smaller photographs, fetched
  as originals.

## References

| Id | Site | Title | Read | Used for |
|---|---|---|---|---|
| R1 | Wikimedia Commons | Photographs of sea sparkle on shores by night (5 files) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at |
| R2 | Wikimedia Commons | NOAA's Bioluminescence 2009 expedition photographs (3 files) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at; the glow as the yard's blue (section 6) |
| R3 | Wikimedia Commons | Photographs of comb jellies (6 files) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at; the glow as the yard's blue (section 6) |
| R4 | Wikimedia Commons | Photographs of Atolla and the helmet jelly (2 files) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at; the orange readings (section 7) |
| R5 | Wikimedia Commons | Photographs of pyrosomes and salps (3 files) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at |
| R6 | Wikimedia Commons | Photographs of photophores and glowing fishes (3 files) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at; the orange readings (section 7) |
| R7 | Wikimedia Commons | Photographs of siphonophores and the crystal jelly (5 files) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at |
| R8 | Wikimedia Commons | Photographs of the vampire squid alive (2 files) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at; the glow as the yard's blue (section 6) |
| R9 | Wikimedia Commons | Photographs of deep-sea octopuses alive (4 files) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at; direction B |
| R10 | Wikimedia Commons | Photographs of the deep's animals as specimens (7 files) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at; paper's and a jar's orange (section 7) |
| R11 | Wikimedia Commons | Photographs of deep-sea squids (4 files) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at |
| R12 | Wikimedia Commons | Photographs of deep-sea jellies (4 files) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at; the orange readings (section 7) |
| R13 | Wikimedia Commons | Photographs of deep-sea fishes (3 files) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at; a lead no yard look holds (section 6); direction D |
| R14 | Wikimedia Commons | Photographs of black smokers (4 files) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at; nearest the yard's looks (section 6); the orange readings (section 7); direction C |
| R15 | Wikimedia Commons | Photographs of white smokers and venting gas (3 files) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at; direction C |
| R16 | Wikimedia Commons | Photographs of life at vents (6 files) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at; the orange readings (section 7); direction B |
| R17 | Wikimedia Commons | Photographs of cold seeps and brine pools (5 files) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at; nearest the yard's looks (section 6); direction D |
| R18 | Wikimedia Commons | A photograph of a whale fall (1 file) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at; a lead no yard look holds (section 6); directions A and E |
| R19 | Wikimedia Commons | Photographs of deep coral and glass-sponge gardens (7 files) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at |
| R20 | Wikimedia Commons | Photographs of the abyssal plain and its animals (6 files) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at; directions A and D |
| R21 | Wikimedia Commons | A photograph of marine snow (1 file) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at; the glow as the yard's blue (section 6) |
| R22 | Wikimedia Commons | Photographs of the submersible Alvin (4 files) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at |
| R23 | Wikimedia Commons | Photographs of the bathyscaphe Trieste (2 files) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at; a lead no yard look holds (section 6); direction E |
| R24 | Wikimedia Commons | Photographs of the bathysphere and the bathyscaphe FNRS-3 (2 files) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at; a lead no yard look holds (section 6); direction B |
| R25 | Wikimedia Commons | Photographs of remotely operated vehicles (7 files) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at |
| R26 | Wikimedia Commons | Photographs of the submersibles Shinkai 6500 and Mir (3 files) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at |
| R27 | Wikimedia Commons | Photographs of atmospheric diving suits (5 files) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at |
| R28 | Wikimedia Commons | Photographs of later deep craft (4 files) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at; the orange readings (section 7) |
| R29 | Wikimedia Commons | Haeckel's medusae, Art Forms in Nature (5 files) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at |
| R30 | Wikimedia Commons | Haeckel's siphonophores, radiolarians and glass sponges, Art Forms in Nature (5 files) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at; direction E |
| R31 | Wikimedia Commons | Neuville's and Riou's engravings under the sea, Twenty Thousand Leagues (4 files) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at; a lead no yard look holds (section 6); directions A and E |
| R32 | Wikimedia Commons | Old prints of the luminous deep (4 files) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at |
| R33 | Wikimedia Commons | The Valdivia's and others' plates of deep medusae (4 files) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at; paper's and a jar's orange (section 7) |
| R34 | Wikimedia Commons | Panceri's plate of light organs, 1872 (1 file) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at; a lead no yard look holds (section 6); direction D |
| R35 | Wikimedia Commons | Old plates of deep-sea cephalopods and fishes (5 files) | 2026-12-19, API (imageinfo, licence data); found through English Wikipedia's article images and Commons' file search (R61) | Measured; looked at; a lead no yard look holds (section 6) |
| R36 | Steam store, app 264710 | Subnautica | 2026-12-19, API (appdetails: screenshots) | Measured; looked at; nearest the yard's looks (section 6); copy check; belongs row look-1 |
| R37 | Steam store, app 848450 | Subnautica: Below Zero | 2026-12-19, API (appdetails: screenshots) | Measured; looked at; nearest the yard's looks (section 6); belongs row look-2 |
| R38 | Steam store, app 384190 | ABZU | 2026-12-19, API (appdetails: screenshots) | Measured; looked at; belongs row look-3 |
| R39 | Steam store, app 1562430 | DREDGE | 2026-12-19, API (appdetails: screenshots) | Measured; looked at; copy check; belongs row look-4 |
| R40 | Steam store, app 1846170 | Iron Lung | 2026-12-19, API (appdetails: screenshots) | Measured; looked at; the orange readings (section 7); copy check; belongs row look-5 |
| R41 | Steam store, app 602960 | Barotrauma | 2026-12-19, API (appdetails: screenshots) | Measured; looked at; the orange readings (section 7); copy check; belongs row look-6 |
| R42 | Steam store, app 282140 | SOMA | 2026-12-19, API (appdetails: screenshots) | Measured; looked at; belongs row look-7 |
| R43 | Steam store, app 890720 | In Other Waters | 2026-12-19, API (appdetails: screenshots) | Measured; looked at; copy check; direction C; belongs row look-8 |
| R44 | Steam store, app 1325890 | SILT | 2026-12-19, API (appdetails: screenshots) | Measured; looked at; a lead no yard look holds (section 6); direction E; belongs row look-9 |
| R45 | Steam store, app 883360 | Beyond Blue | 2026-12-19, API (appdetails: screenshots) | Measured; looked at; nearest the yard's looks (section 6); belongs row look-10 |
| R46 | Steam store, app 1975440 | Under The Waves | 2026-12-19, API (appdetails: screenshots) | Measured; looked at; nearest the yard's looks (section 6); belongs row look-11 |
| R47 | Steam store, app 366870 | Narcosis | 2026-12-19, API (appdetails: screenshots) | Measured; looked at; belongs row look-12 |
| R48 | Steam store, app 446790 | Diluvion: Resubmerged | 2026-12-19, API (appdetails: screenshots) | Measured; looked at; copy check; belongs row look-13 |
| R49 | Steam store, app 646570 | Slay the Spire | 2026-12-19, API (appdetails: screenshots) | Measured; looked at; copy check; belongs row look-14 |
| R50 | Steam store, app 1092790 | Inscryption | 2026-12-19, API (appdetails: screenshots) | Measured; looked at; belongs row look-15 |
| R51 | Steam store, app 2742830 | Monster Train 2 | 2026-12-19, API (appdetails: screenshots) | Measured; looked at; belongs row look-16 |
| R52 | Steam store, app 1811990 | Wildfrost | 2026-12-19, API (appdetails: screenshots) | Measured; looked at; belongs row look-17 |
| R53 | Steam store, app 2179850 | Cobalt Core | 2026-12-19, API (appdetails: screenshots) | Measured; looked at; belongs row look-18 |
| R54 | Steam store, app 531640 | Eternal Card Game | 2026-12-19, API (appdetails: screenshots) | Measured; looked at; belongs row look-19 |
| R55 | Steam store, app 1284410 | GWENT: The Witcher Card Game | 2026-12-19, API (appdetails: screenshots) | Measured; looked at; belongs row look-20 |
| R56 | Steam store, app 397060 | Faeria | 2026-12-19, API (appdetails: screenshots) | Measured; looked at; nearest the yard's looks (section 6); belongs row look-21 |
| R57 | Steam store, app 839910 | Mythgard | 2026-12-19, API (appdetails: screenshots) | Measured; looked at; belongs row look-22 |
| R58 | Steam store, app 2584990 | Shadowverse: Worlds Beyond | 2026-12-19, API (appdetails: screenshots) | Measured; looked at; belongs row look-23 |
| R59 | MediaWiki's site | Common thumbnail sizes, the manual page on the standard widths the image host serves | 2026-12-19, API (parse) | The standard widths the ask `T1-refs-originals` names |
| R60 | Wikimedia's image host | Its HTTP 429 reply, "Too many requests", to requests for original files | 2026-12-19, the body of a refused fetch | The originals' rate limit (section 2) |
| R61 | English Wikipedia | The images listed on 71 articles of the deep's light, animals, floor and craft and of its old plates (among them Bioluminescence, Hydrothermal vent, Vampire squid, DSV Alvin, Kunstformen der Natur) | 2026-12-19, API (images, imageinfo) | Finding the Commons files (section 2) |

### The pictures by file name

Each name is the file's title on Wikimedia Commons; the licence is as Commons records it, read through its API on
2026-12-19. The same names are in `references/sources.json`. A game's screenshots are named there by their store file.

| Set | Commons file names |
|---|---|
| R1, Photographs of sea sparkle on shores by night (5) | Mareel - Bioluminescence in Norra Grundsund harbor 1.jpg (CC0); Mareel - Bioluminescence in Norra Grundsund harbor 2.jpg (CC0); Blue Tears in the Matsu Islands.jpg (CC BY-SA 2.0); Sea sparkle at Kamakura Yuigahama Beach, Japan on March 2017.jpg (CC BY-SA 4.0); 發光的藍眼淚.jpg (CC BY-SA 2.0) |
| R2, NOAA's Bioluminescence 2009 expedition photographs (3) | Expl2335 - Flickr - NOAA Photo Library.jpg (Public domain); Expl2336 - Flickr - NOAA Photo Library.jpg (Public domain); Expl2337 - Flickr - NOAA Photo Library.jpg (Public domain) |
| R3, Photographs of comb jellies (6) | Comb Jelly.jpg (CC BY 3.0); Comb jelly (198583323).jpg (CC BY 2.0); Bathocyroe fosteri.jpg (Public domain); Callianira bialata.jpg (CC BY 4.0); Haeckelia rubra.jpg (CC BY 4.0); Lobed comb jellyfish (12105).jpg (CC BY-SA 4.0) |
| R4, Photographs of Atolla and the helmet jelly (2) | Atolla wyvillei (Operation Deep Scope 2004).jpg (CC BY-SA 2.0); Periphylla periphylla 231613607.jpg (CC BY 4.0) |
| R5, Photographs of pyrosomes and salps (3) | Pyrosoma atlanticum.JPG (CC BY-SA 3.0); Pyrosoma atlanticum (12258).jpg (CC BY-SA 4.0); Bioluminescent Salp.jpg (CC BY-SA 4.0) |
| R6, Photographs of photophores and glowing fishes (3) | Hatchetfish bioluminescence.jpg (CC BY 4.0); Porichthys plectrodon photophores.jpg (Public domain); Shrimp Bioluminescence (23503861701).jpg (CC BY-SA 2.0) |
| R7, Photographs of siphonophores and the crystal jelly (5) | Aequorea4.jpg (Attribution); Aequorea3.jpeg (Attribution); Photographs of living siphonophores.jpg (CC BY 4.0); Siphonophora - Turner Brockman - 469221668.jpeg (CC BY-SA 4.0); Muggiaea atlantica.png (CC BY 4.0) |
| R8, Photographs of the vampire squid alive (2) | MBNMS - Juvenile Vampire Squid (27667875204).jpg (Public domain); MBNMS juvenile vampire squid (49041024167).jpg (Public domain) |
| R9, Photographs of deep-sea octopuses alive (4) | Dumbo-hires.jpg (Public domain); Mar22-1-hires.jpg (Public domain); Grimpoteuthis bathynectes.jpg (Public domain); Baby Octopus - Graneledone verrucosa.jpg (CC BY-SA 2.0) |
| R10, Photographs of the deep's animals as specimens (7) | Melanocetus johnsonii by NOAA.jpg (Public domain); Hal - Melanocetus johnsonii - 3.jpg (CC BY-SA 4.0); Hal - Melanocetus johnsonii - 4.jpg (CC BY-SA 4.0); Hal - Eurypharynx pelecanoides - 1.jpg (CC BY-SA 4.0); Hal - Eurypharynx pelecanoides - 2.jpg (CC BY-SA 4.0); Pu - Vampyroteuthis infernalis - 2.jpg (CC BY-SA 4.0); Barreleye-fish GoK.jpg (Public domain) |
| R11, Photographs of deep-sea squids (4) | Magnapinna sp. - Expl8176.jpg (CC BY 2.0); Chiroteuthis sp.jpg (CC BY-SA 2.0); Cranchiidae sp.jpg (Public domain); Histioteuthis reversa (Michael Vecchione, NOAA).JPG (Public domain) |
| R12, Photographs of deep-sea jellies (4) | Halitrephes Maasi.jpg (Public domain); Expl0393 - Flickr - NOAA Photo Library.jpg (Public domain); Pink Jellyfish (43101678440).jpg (Public domain); Bathykorus bouilloni.jpg (Public domain) |
| R13, Photographs of deep-sea fishes (3) | Oreosomatidae.jpg (Public domain); Anoplogaster cornuta 2012.jpg (CC BY-SA 3.0); Lanternfish by NOAA.jpg (Public domain) |
| R14, Photographs of black smokers (4) | BlackSmoker.jpg (Public domain); MARUM Schwarzer Raucher.jpg (CC BY 4.0); Sully Vent.jpg (Public domain); Blackdiamante hirez.jpg (Public domain) |
| R15, Photographs of white smokers and venting gas (3) | Champagne vent white smokers.jpg (Public domain); Eifuku chimneys bubbles.jpg (Public domain); Expl1534 (9734552643).jpg (Public domain) |
| R16, Photographs of life at vents (6) | Campagne Phare 2002 - Vers géants (Riftia Pachyptila) dans leur habitat (Ifremer 00569-68101).jpg (CC BY 4.0); Vers géants (Riftia Pachyptila) dans leur habitat (Ifremer 00569-68102).jpg (CC BY 4.0); Fauna on hydrothermal vents.jpg (Public domain); MARUM Schwarzer Raucher Fauna.jpg (CC BY 4.0); Dense mass of anomuran crab Kiwa around deep-sea hydrothermal vent.jpg (CC BY 2.5); Alvinocaris.jpg (Public domain) |
| R17, Photographs of cold seeps and brine pools (5) | Expl1771 - Flickr - NOAA Photo Library.jpg (Public domain); 2018 Gulf of Mexico Brine Pool.jpg (Public domain); Volcan Napoli et ses lacs de saumure (Ifremer 00577-68902 - 27841).jpg (CC BY 4.0); Volcan Napoli et ses lacs de saumure (Ifremer 00577-68902 - 27842).jpg (CC BY 4.0); Volcan Napoli et ses lacs de saumure (Ifremer 00577-68902 - 27843).jpg (CC BY 4.0) |
| R18, A photograph of a whale fall (1) | Whalefall hires.jpg (Public domain) |
| R19, Photographs of deep coral and glass-sponge gardens (7) | Paragorgia arborea.jpg (Public domain); Lophelia pertusa NOAA.jpg (CC BY-SA 2.0); Rockfish with deep sea coral.jpg (Public domain); Red Bubblegum Coral and Rockfish, Farallon Escarpment - NOAA.jpg (CC BY 2.0); Expl1220 (9667398334).jpg (Public domain); Expl1623 - Flickr - NOAA Photo Library.jpg (Public domain); Expl1607 - Flickr - NOAA Photo Library.jpg (Public domain) |
| R20, Photographs of the abyssal plain and its animals (6) | Scotoplanes globosa and crab.jpg (CC BY-SA 3.0); Scotoplanes globosa.jpg (Public domain); Bathynomus giganteus hi-res.jpg (Public domain); Konkrecje na dnie oceanu.JPG (CC BY-SA 3.0); Macrouridae.jpg (Public domain); Sibogaster-bathyheuretor-hires.jpg (Public domain) |
| R21, A photograph of marine snow (1) | Marine snow.jpg (Public domain) |
| R22, Photographs of the submersible Alvin (4) | ALVIN submersible.jpg (Public domain); Alvin (DSV-2) and Atlantis II(2).jpg (Public domain); ALVIN Panorama.jpg (CC BY 3.0); Alvin (DSV-2) sunk 1968.jpg (Public domain) |
| R23, Photographs of the bathyscaphe Trieste (2) | Bathyscaphe Trieste.jpg (Public domain); Bathyscaphe Trieste with USS Lewis (DE-535) over the Marianas Trench, 23 January 1960 (NH 96797).jpg (Public domain) |
| R24, Photographs of the bathysphere and the bathyscaphe FNRS-3 (2) | Bathysphere.jpg (CC BY 2.0); FRNS III (HDR) 01.jpg (CC BY 2.0) |
| R25, Photographs of remotely operated vehicles (7) | ROV working on a subsea structure.jpg (Public domain); ROV with plankton nets.png (CC BY 4.0); Cutletrov.jpg (CC BY-SA 4.0); Deep Discoverer (51816198671).jpg (CC BY-SA 2.0); ROV and coral - Retriever Seamount.jpg (Public domain); ROV Hercules 2005.JPG (Public domain); ROV JASON AT42-22.jpg (CC BY-SA 4.0) |
| R26, Photographs of the submersibles Shinkai 6500 and Mir (3) | Shinnkai 6500 01.JPG (Public domain); Shinnkai 6500 02.JPG (Public domain); Submersibles MIR 1 and 2 Lausanne.jpg (CC0) |
| R27, Photographs of atmospheric diving suits (5) | JIM suit in Naval Undersea Museum.jpg (CC BY 2.0); Exosuit Side.jpg (CC BY-SA 4.0); Exosuit Back.jpg (CC BY-SA 4.0); 1913 US Navy ADS at Man in the Sea Museum Panama City with mechanical lobster claws Bhargav.jpg (CC BY-SA 4.0); Scaphandre Carmagnolle MnM Paris.jpg (CC BY-SA 3.0) |
| R28, Photographs of later deep craft (4) | Limiting Factor at the Cumberland East Bay (South Georgia Island).jpg (CC BY-SA 4.0); Submarí Ictineu 3 sencer.JPG (CC BY-SA 4.0); Nautile (sous-marin de poche) - La Vilette - Paris - 2003.JPG (CC BY-SA 3.0); Orpheus AUV.jpg (Public domain) |
| R29, Haeckel's medusae, Art Forms in Nature (5) | Haeckel Discomedusae 8.jpg (Public domain); Haeckel Anthomedusae.jpg (Public domain); Haeckel Narcomedusae.jpg (Public domain); Haeckel Peromedusae.jpg (Public domain); Haeckel Cubomedusae.jpg (Public domain) |
| R30, Haeckel's siphonophores, radiolarians and glass sponges, Art Forms in Nature (5) | Haeckel Siphonophorae.jpg (Public domain); Siphonophorae. - Staatsquallen LCCN2015648923.jpg (Public domain); Haeckel Spumellaria.jpg (Public domain); Haeckel Stephoidea edit.jpg (Public domain); Haeckel Hexactinellae.jpg (Public domain) |
| R31, Neuville's and Riou's engravings under the sea, Twenty Thousand Leagues (4) | 'Twenty Thousand Leagues Under the Sea' by Neuville and Riou 031.jpg (Public domain); 'Twenty Thousand Leagues Under the Sea' by Neuville and Riou 039.jpg (Public domain); 'Twenty Thousand Leagues Under the Sea' by Neuville and Riou 079.jpg (Public domain); 'Twenty Thousand Leagues Under the Sea' by Neuville and Riou 107.jpg (Public domain) |
| R32, Old prints of the luminous deep (4) | The depths of the ocean; a general account of the modern science of oceanography based largely on the scientific researches of the Norwegian steamer Michael Sars in the North Atlantic (1912) (20674653149).jpg (No restrictions); FMIB 35304 Luminous Fish of the Deep Sea.jpeg (Public domain); FMIB 45451 Glow-Fishes Whose Phosphorescence is Probably Under the Direct Control of the Will.jpeg (Public domain); FMIB 36342 Luminescent Ctenophora (Pleurobrachia pileus, etc).jpeg (Public domain) |
| R33, The Valdivia's and others' plates of deep medusae (4) | Die acraspeden Medusen der deutschen Tiefsee-Expedition 1898-1899 (17840687966).jpg (Public domain); Die acraspeden Medusen der deutschen Tiefsee-Expedition 1898-1899 (17246614883).jpg (Public domain); Die medusen (Plate X) (5982661966).jpg (Public domain); Die scyphomedusen der Siboga-expedition (1903) (20945391015).jpg (No restrictions) |
| R34, Panceri's plate of light organs, 1872 (1) | Balanoglossus minutus Kowalevsky, 1866 accepted as Glossobalanus minutus (Kowalevsky, 1866).jpg (Public domain) |
| R35, Old plates of deep-sea cephalopods and fishes (5) | Vampyroteuthis infernalis Chun 1910.jpg (Public domain); Vampyroteuthis1.jpg (Public domain); Melanocetus johnsonii4.jpg (Public domain); Résultats des campagnes scientifiques accomplies sur son yacht (CÉPHALOPODES (III) PL. V) (6298609064).jpg (Public domain); Cold-Blooded Vertebrates Part I Plate 30.jpg (Public domain) |
