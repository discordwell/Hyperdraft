# T6 r1 p0, draft-2: ink and a hot rose

One complete treatment of direction B (the eighties: paper and one hot rose), in the graphics lane of `only-skating`.
Paths are from the lane's root.

- The document: `docs/yard/only-skating/style/draft-2.md` (the style paragraph, what belongs to one work, the places,
  the cast, the drawn controls, the run page, the pose plan, the screens, the measures, the cost, the decisions, and the
  packet).
- The treatment: `art-runs/yard-only-skating/style/draft-2/` (`raw/`, `final/` with `manifest.json`, `screens/` with
  `masks/` and `screens.json`, `compose/`, `jobs/` stages 1 to 5, `measure/`, `poses.json`).

## The look

A 1980s British comic page crossed with a photocopied punk skate zine: a bold brush-and-pen line, shadow in ink, flat
printed inks on cool paper, faces left paper. The hot rose is the skaters' (Scuff, Wheels, her pen, the controls);
ultraviolet is the dark gods' "dark light" alone; each act prints its own ink (cobalt haze, a white overcast on grey
concrete, the dome's azure noon). The key ink is a photocopier graphite, never true black. Energy is a skate wheel,
End turn a kicktail sticker, the hand five taped cut-outs with rarity stars; the run is the zine's double page with her
rose pen line, dotted roads, struck-out roads, BUST, a lifted square cut out of the page, and the Pay Wagon drawn big.
The Unbending (LN281) stand on the city wall in the intro's first picture and in every Act 1 fight, with none of the
setting's armoured-knight cues.

## What was made

- 35 asks of `yard/tools/art/codex_image.py`, 28 pictures kept: two model sheets (Scuff, Velvet); Scuff idle, attack,
  hit; Velvet idle; Wheels (the bystander); a trooper of the Levy, a brute of the Greedyguts and an Attendant, each in
  idle, attack and hit; one of the Unbending; six cards across the three places; three relics; the intro's first
  picture; the Act 1 midpoint, *The Lift*. One face, one person: every Scuff picture was painted from her sheet.
- Drawn in code: four places, the zine's page, the run bar, plates, intents, chips, the hand, Energy, End turn, piles.
- Five composed screens at 2560 x 1440 and 1024 x 768, each with its figure mask: a fight in each act's place, the run,
  the home.

## Measures

- The cast (17): red plus orange 0.0% (the references 9.8%), near-black 0.0% (32.2%), lead hue rose 14.2%, chroma 21.6
  (6.6 to 22.9), strong colour 28.7%.
- The screens: no red or orange; near-black at most 0.4%; every figure keeps its outline (weakest median 47.5, at most
  4.2% of an edge under 10); figure band 11% to 21% edges.
- `pnpm yard art check`: the finals pass hue spread, coverage and consistency, and read vibrancy and busyness
  undecided; the screens read screens and outline undecided (no picked style, no accepted screens yet).
- `pnpm yard check --stage T6 --game only-skating` in the lane: `art.public-paths` passes (96 files);
  `art.hue-spread` and `art.vibrancy-and-busyness` fail with "names no art run yet": the manifest's `art` block is the
  synthesis's to write.

## Faults found and mended in the draft's own work

- The cast was 35.8% near-black (the tool painted black as masses): the key plate in `finals.py` prints every dark in
  a graphite ink from L* 21; now 0.0%.
- Scuff lost her outline on the narrow screens (17.6% and 35.4% of her edge under 10): a silhouette line under each
  fighting figure and a larger narrow scale; now at most 4.2% for any figure.
- The tool drew the gods' violet where nobody asked (four cards, both panels), hooded skeleton statues as ornament
  (three cards, one a skeleton on a throne), a pentagram on the griptape and a guard's cap on the lord: the core block
  was narrowed and seven pictures asked again. The intro's first picture keeps one small wall crack (section 12).
- An eight-pointed flare in the drawn trench place (near `chaos-27`): drawn as a jagged round burst.

No regression test was written: this seat changes no code of the game or the harness, and its fixes are to its own
draft's pictures and scripts, caught while making them.

## Late notes

| Row | Status | How |
|---|---|---|
| LN257 | taken | This is the sixth game's style draft |
| LN258 | taken | Scuff is on her board in every picture of her; the places are a grim gothic far future |
| LN259 | taken | The Levy's trooper carries an empty sack and lunges with it open; the intent is an empty sack |
| LN260 | taken | The Greedyguts' bite intent and drooling jaw; the story's line "she's the one the Cook wants" |
| LN261 | taken | The Attendants sweep her off a kept plaza; the Lift panel shows the square raised on chains |
| LN262 | taken | Debts drawn as violet cracks on her plate and run bar, every pose (pose plan) |
| LN263 | taken | The Seven-Twenty card: two full turns in ink spin-lines over the pool |
| LN264 | taken | The line belongs to play (T3); the 720 card and spin-lines are drawn for it, the line itself not printed |
| LN265 | taken | Read as given; it changes nothing the session declined |
| LN266 | taken | Section 3 holds every prompt and drawn part off the setting's names, designs and look |
| LN267 | not mine | The fan film's finish is direction A, another seat's; this seat is the eighties candidate shown beside it (BRIEF 5.39) |
| LN268 | taken | No notice of anyone's copyright on any screen |
| LN269 | taken | The conscripts, the knights, the metal dead and the green brutes are drawn by their trope, each of the game's own design; the gods as a crack of dark light |
| LN270 | taken | Lord Alabaster drawn bare-headed in his own design; the theme's name used nowhere |
| LN271 | taken | This treatment is the 1980s candidate, from punk sleeves, photocopied zines and British comic ink |
| LN272 | taken | Drawn from the wider roots, with no Games Workshop picture or design copied; no artist named in any prompt |
| LN273 | taken | Four parties drawn here (Levy, Unbending, Greedyguts, Attendants), six faces on the zine page; the rest are T4's and A3's |
| LN274 | taken | Every party drawn under its game's own name and design |
| LN281 | taken | The Unbending in the intro's first picture and on the wall of every Act 1 fight; no rounded shoulder plates, backpack, eagle, skull, numerals, heraldry, grilled or beaked helm or rifle |
| LN282 | not mine | The story's mends are T7's slice; this draft renames nobody and uses no line it names |
| LN283 | not mine | Placed at A4: the story's Act 2 and Act 3 order; no picture here shows a2-home or the Act 3 drop |

## Done

A complete treatment of direction B: style paragraph and packet, 28 kept pictures, places and controls drawn in code,
five composed screens at both sizes with masks, measures beside the references, the pose plan, the cost and the
tool's faults, and the list of what belongs to one work.

## Open

- The band checks and the screens' and outline lines read undecided or fail until the synthesis names the art run,
  the picked style and its references in the manifest; that is the synthesis's step, not a fault of this draft.
- The places drawn in code are plainer than the painted cards beside them (section 13 of the document).
- No Man's Land holds 8% strong colour, the lowest fight, by the story's grey front.
- The brutes' acid green measures in the lime band, though the story calls them green.
