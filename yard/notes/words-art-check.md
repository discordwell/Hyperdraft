# W13 check: an independent look at the painter's kept pictures

Run 2026-12-09, branch yard-words-art, from f335e2885. I paint nothing. The painter's report is
yard/notes/words-art-report.md; the plan is BUILD-WORDS.md section 4.

## Progress
- Read worker.md, the painter's report and process notes, BUILD-WORDS section 4.
- 160 files changed in final/B between 2d2d369ac and f335e2885: 144 added, 15 painted again, manifest. Every one is a
  real webp (not a pointer). The 15 earlier versions pulled from the local LFS cache into scratch for side by side.
- Art check at f335e2885 (`pnpm yard art check --game four-dollars`, run by me): FAIL on consistency only, the same four
  falls as the base (char.gus/peacoat/picket_captain/sandhog.defeat). Hue spread: red plus orange 25.5% of the cast's
  294 pictures against the references' 34.2% (pass; dominant orange 18.3%); chroma 20.7, strong colour 35.3% (floor
  33.1%); busiest plate band 6.5% (0 of 51 over); coverage 343 keys, 0 missing. Likeness lists 24 pairs at or over
  0.629, new among them bust/yard_man ~ person/motorman 0.639 and bust/pour_man ~ person/drifter 0.667.
- tools/art tests: 57/57 (3 files).
- Busts: sheets b0 (eight shipped busts), b1-b3 (the 24 new), busts96 (all at 96 px). Style matches the shipped busts
  (gouache, warm skin, hard cut-out, same crop). All read at 96 px; truck_driver and foreman are low contrast there.
- Tests (run by me at f335e2885): games/four-dollars/art 76/76; tools/art 57/57; tools/art/check 47 passed, 12
  skipped; client `-t catalog` 14 passed (3 files). An OCR sweep (tesseract, psm 11) over all 159 changed pictures
  found no word: 43 tokens at confidence >= 60, all three-letter noise in brushwork (texture on clothes, slugs, rain).
- set-words.ts boxes are axis-aligned [x, y, w, h] with no rotation or skew. Most new blanks are tilted or in
  perspective (the bag's slip, the glass plate's label, the reading room's row, the proof's band, the fish truck's
  panel): the wiring unit needs a rotated box (an angle, or a quad) or must inscribe an upright box.

## Looked at (second pass written as I go; first-pass sheets were dropped from my view before I noted them)
- Act 2 rest: hill_account keep (clean row about x 860-1240, y 690-750, 380 x 55; its string is 63 chars: two
  lines at about 22 px, tight; the wiring may widen to the page's full width). stewards_report keep (report's top half
  blank about x 860-1260, y 210-520; the pinned receipt about 180 x 130 and tilted, for an 83-char string: three or
  four lines at about 16 px, small at play size). glass_plates keep (label about x 935-1150, y 395-470, tilted ~12
  degrees; 18 chars). numbers_man REPAINT (two crouching men not asked; one in a blue suit and red tie reads as a
  second detective; slips small). pit_mouth, bag_man (slip about 700 x 200 at x 450-1230, y 400-700, tilted ~-12),
  truck.a2, wake, raid_wagon, picket, rye_trolley keep. lead.fish_trucks REPAINT (the driver: brown fedora, brown
  coat, red tie: Augie's costume on another face). lead.numbers_man keep (slips in the hatband read as a band; the
  title carries it). lead.pit_mouth, raid_wagon, picket, rye_trolley keep. dayoff.study.a2, rest.a2, shop.a2 keep
  (study.a2 matches office.base's layout).
- Act 3: ball.papers keep (glove only). close.ball keep (face turned into the glass, back of the head only).
  stop_press keep (nine slugs, not eleven; nobody counts at play size). stop_press.fire_unanswered keep (band about
  x 390-1450, y 562-623 in perspective; 13 chars). ashworths_mirrors keep. reading_room keep (the finger rests on the
  clean row's right end, plain; row about x 323-1100, y 250-445, tilted ~5; the box must stop left of the finger).
  man_in_the_rain, .gone keep. lead.athenaeum_choir keep (about 49 robes, not 41; window face at the back row's right
  end, small). close.athenaeum_choir keep. every_death keep (two bands about 575 x 55 at x 223-797, y 552-607 and
  510 x 52 at x 1070-1583, y 544-596: ample for «C. Ashworth»; the candle is plum, like the shipped piece.candle).
  new_lamp, ashworth_house, split_pea, coal_cellar.a3, truck.a3, ushers (adults only), paddy_wagon.a3, dead_cart.a3
  (tag about x 820-1000, y 290-620; NO string in words.json for its name), coffee.a3, study.a3, rest.a3, shop.a3 keep.
- Room 9: coffee, tag, statement, face_down, last_page keep; each matches panel.room9's bulb, door, chair, table.
- Plates: Sorkin (silver shelf above the head line at y < 0.4 H), school (six small coats, no children), water
  tower (boots, layout same; 0.4% of pixels moved) keep. The Anchor's plate: hat at about x 880-1000, y 545-595,
  visible beside the first enemy slot in place; BUT the hat is a grey felt hat with a black band, while Haller wears a
  flat cap (bust.haller, char.goon): read with close.anchor below.
- Seams: a1.book keep (flat dark ground, no brushwork; dark enough to read as the room), a1.hill keep (back turned),
  a2.office keep (X at each form's foot), a2.pithead keep (poster band about 300 x 50, sign about 308 x 48: each fits
  its 19-21 chars at about 24 px), a2.dawn and dawn_walt keep (four wives at the rail; faces otherwise unchanged).
- Office and people: sal_card keep (one red rule; printed line above, pencil below), chalk_cage, glove, handbill,
  landing_lamp, pawn_ticket keep; glass road_kid, super, motorman keep (match cobbler's and Tuesday's blur);
  window.3.lamps keep; person.daly (ladle points right and a little down), bridget_door, doc_back, vendor_count
  (matches bust.vendor), dot_cage, dot_vault, dot_loft keep.
- Chrome: pieces taper, tallow, trolley_bell, tuesday_chalk, page_one keep (in the shipped pieces' lilac style);
  relics telephone_slug, little_black_book, sleeve_holdout, float keep (all read at 64 px, none cut at the edge);
  card.sneaky_pete keep (1536 x 1024, as card.jimmy).
- Faces: miner, cobbler, harbor_cop, night_man and super against Sorkin and the motorman: seven different men.
- Busts again (b0 shipped: dot, sorkin, tuesday, lottie, augie, strand, landlady, haller; b1-b3 the new 24): every
  new bust is in the shipped hand (gouache, warm skin, soft rim light, cut-out at the chest, three-quarter turn).
  Each is what §4 asked: augie_paper (lilac paper, blank), big_sal (camel coat, wine suit, grey fedora), ragman (coats,
  chained red-brown book), peacoat (red knit cap, holding his jaw), professor (mortarboard, gown, pointer), daly (mob
  cap, ladle), kowalczyk (church hat with flowers), neighbor (shouting), cobbler (apron, newspaper), road_kid and
  fulton_kid (late teens, adult proportions, stubble-free but not children), harbor_cop (oilskin cape, anchor cap),
  sal_boy (slicked hair, pock marks, palm out; not Haller's face), miner (walrus moustache, mug), pour_man (concrete,
  wrists tied), night_man (shaved head), stevedore (hook), pit_miner (lamp), foreman (eyeshade, ink apron), graves
  (service bell), vail (baton), yard_man (striped cap), truck_driver (chalked palms), strand_statement (Strand's face,
  glasses, squaring blank pages). Act 3's three (foreman, vail, truck_driver) carry Act 3's lilac wash, as its plates
  do. The foreman's green eyeshade echoes Sorkin's, but the faces differ (wild hair, no glasses, no moustache): keep.
- Busts beside their sources (src1, src2): big_sal, ragman, peacoat, professor, graves (char.butler), vail, miner
  (person.old_miner), foreman (person.foreman), truck_driver (person.laundry_driver), cobbler and kowalczyk (their
  door-glass figures) each keep the stage's face and costume; daly is not the housekeeper. At 96 px (busts96) all 25
  read; truck_driver is the weakest (lilac on lilac), its chalked palms still read. benny_jaw is Benny's face.
- Act 1 closes, c1: dots_room REPAINT (the double pencil line runs across all four columns at one height, so it
  reads as a fold or a crossing-out, not one train chosen). dots_room.fought keep (the landlady's face). fire keep
  (alone, in his coat, coughing). jungle keep (headline box blank, about x 895-1430, y 310-415, ~530 x 95 for 41 chars
  on two lines; the sergeant's photo reads as a younger Augie; a second buff card beside the ticket is unexplained
  but harmless). jungle.tuesday_taught keep. sal REPAINT for size: the page head is blank (curling, about 650 x 120)
  but the clean row is about x 415-1110, y 590-645 (~690 x 55, tilted ~-5) for a 66-char row, about 18 px type in the
  painting, 11 px on a 1024-wide screen: the game's key fact, too small to read at a glance.
- Act 1 closes, c2: wine_cellar, wine_cellar.fought keep. study keep (the letter about x 228-984, y 538-890, a
  trapezoid with a soft fold at y ~665; an upright box about x 240-740, y 555-880 holds the 107-char letter in five
  lines at ~40 px; the cufflink a small brass oil lamp in his palm). study.fought keep (a red mark at the temple and a
  spot on his shirt; the letter on the rug is small, about 260 x 135: set no words there, or the five lines fall to
  ~20 px). study.letter_burned keep (flourishes only). anchor REPAINT: the hat on the bar is a grey felt hat with a
  black band while Haller wears his blue-grey flat cap; act1.pictures.md asks for Haller's hat, and a grey felt hat
  with a black band reads as the gentleman's grey homburg, a false clue. Letter about x 485-1080, y 650-860, his hands
  at both ends: the box must stop inside them.
- The Anchor's plate: same fault, smaller; its hat at the bar is grey with a black band (x 880-1000, y 545-595).
- Act 1 closes, c3: school keep (Stanley reads nineteen). water_tower keep (chalk door, notebook copy, a small flat
  match flame). water_tower.fought keep. under_the_pier keep (two blank stencil panels, about x 103-650 and
  1035-1598, y 698-859; the drowned man's chalk-white palms read at 2x; OCR's "WAY" is his hair). morgue keep
  (dented harmonica, blank tag). night_court.fought keep. lead.picket's OCR "the" is cap brushwork, no letters.
- Act 1 closes, c4: fulton, fulton.fought keep (at 2x the kid has a man's jaw, brow and nose: late teens, not a
  child; same face as bust.fulton_kid). ragman keep (dying and laughing, the broken chain on the book in Augie's hand,
  Dot apart by the open cage with her tin, not taking his hand). shell_game, coal_cellar (white flat flames), truck
  (the existing driver's figure, blue lips, in Augie's coat) keep.
- Act 1, c5 and c6: two_drunks, cart, coffee, trolley, lead.packard (brass padlock on the hasp), lead.no_name,
  lead.cigar_box, lead.smoke (nobody on the hose), lead.two_drunks keep; dayoff.desk (plain clock at two), cot
  (asleep in coat and shoes), counter, counter.nailed (a raw plank across the curtain, nail heads) keep.
- Act 2 closes, d1: section_four keep (four men in blankets, Hale in white tie for the flash; the photographer in a
  grey fedora is seen from behind: a reader might take him for the man in grey, a small risk). last_call REPAINT the
  seal only: it is the eagle of the United States' Great Seal, which says federal government on a sheet the words
  call the Office of the Mayor, City of Harrow; ask a plain embossed ring with a small city device (a lamp or a
  tower) or nothing in it. Its blank: between the seal and the first bar, about x 480-1130, y 355-435 (two lines at
  ~28 px for 77 chars). down_number_nine REPAINT for size: the two stencil panels are about 208 x 95 (x 1308-1516,
  y 316-411) and 213 x 88 (x 1335-1548, y 498-586) for 64 chars: ~15 px type split over both crates; bring the crates
  nearer so each panel is about 450 x 110. walt_home keep. bennys_envelope keep (the red pool lies at the coupe's
  mouth, a drink; envelope about x 206-1331, y 424-810, rotated ~15, ample for 36 chars). sergeants_game keep.
- Act 2 closes, d2: pour_night keep. coyles_furnace keep (band about x 820-1270, y 450-560, tilted ~5: two lines at
  ~24 px for 59 chars). last_rally keep (violet stamp box about x 727-1209, y 489-585, tilted; two lines for 38
  chars; the three Hales' plaques blank). sluice_gate keep (two violet boxes, ample for «Ashworth Trust»). hill_account
  keep (see above). molly_b keep (lid plain).
- last_car keep: the yellow chalk smudge on the marked man's hat band is about 35 x 25 px, plain at 2x.
- card.sneaky_pete REPAINT: Card.tsx shows card art in a 3:1 band (2:1 on the bar skin, down to 12:1 on long text),
  object-fit cover. The new 1536 x 1024 picture stands the bagged bottle up the full height, so the 3:1 band cuts
  off its neck and cork and shows a crumpled paper bag (sheet cardcrop). card.jimmy, also 1536 x 1024, keeps its
  crowbar in the band. The old 1536 x 768 picture fit.
- final/B-frozen-words: 693 files, sha256 list equal to final/B (checked). Production still mounts B-frozen-acts.
- client catalog.gen.ts holds none of the 144 new keys (generated from content by `pnpm client:art`).

## Blank sizes, measured (painting px; type size the longest string allows, at line height 1.25 and ~0.6 em a char)
The shipped set-words print at 30-40 px and write at 30-64 px (set-words.ts). My bar: about 25 px or more (15 px on a
1024-wide screen). Under it: sal's row (~22), hill_account's row (~20), stewards_report's receipt (~15). At it:
down_number_nine's crates (~25 split over both), glass_plates' label (~24 on two lines in a rotated box). So I take
back the REPAINT I wrote above for down_number_nine: keep, borderline. Over it: everything else.

## Verdict
Repaint 10, keep 149, drop 0. Repaint: close.dots_room, close.sal, close.anchor with the Anchor's plate,
close.numbers_man, lead.fish_trucks, close.last_call, close.hill_account, close.stewards_report, card.sneaky_pete.

## For the painter (each repaint, in a painter's words; everything not named stays as it is)
- close.dots_room: underline one row only, a short double pencil stroke under one row of one column with a pencil tick
  at its end; the rest of the timetable untouched.
- close.sal: the one clean row about twice a ruled row's height (~110 px) and the page's full width, flat where it
  crosses the lifting page, no finger over it.
- close.anchor and bg.case.closing_time_at_the_anchor: the hat on the bar is a working man's battered brown felt hat,
  crushed crown, sweat-stained band; nothing grey, no black ribbon, no homburg curl. The plate keeps its layout and
  stage band; only the hat changes.
- close.numbers_man: the two crouching men gone; fewer, larger slips (~150 x 90 px), one flat and square to us at
  the front for «417»; Big Sal in the doorway as now.
- lead.fish_trucks: the driver in a flat cap and dark work jacket, no tie, or a dark cab with nobody seen; no brown
  fedora, tan or brown coat or red tie (the detective's).
- close.last_call: the seal a plain embossed ring with a small lamp inside, or empty; no eagle, no national emblem.
- close.hill_account: the clean row ~110 px tall and the right page's full width (~430 px), or across both pages.
- close.stewards_report: the pinned receipt at least 330 x 220, flat to us, untilted.
- card.sneaky_pete: the bagged bottle lying on its side along the ledge, cork, neck and bag all inside the middle third
  of the picture's height.

## For the wiring unit (W5, W6, W10, W11)
- Keys: catalog key = file name with the kind's dot as a slash (`close/sal` is `close.sal.webp`; variants keep their
  dot: `close/study.fought`). Kinds: bust (25), close (69), lead (12), dayoff (10), panel (ball.papers, five room9),
  office prop/glass/window, person (7), piece (5). `close/peacoat` is `bust/peacoat`. None is in catalog.gen.ts yet.
- Sizes: closes, leads, day offs, Room 9 and ball.papers 1672 x 941 RGB; busts 1024 x 1024 RGBA (subject x 31-993);
  office glass 256 x 596; window.3.lamps 550 x 834 RGB; props 189-975 x 512; people 245-450 wide; pieces x 512.
- set-words boxes are upright rectangles; most new blanks tilt or sit in perspective. Give a block an angle (or quad).
- Blanks and strings (painting px, about): jungle 895-1430 x 310-415 (new:jungle-close:clipping); sal head ~650 x 120
  curling and row 415-1110 x 590-645 (new:sal-close:ledger-head, :ledger-row; row too small until repainted); study
  letter upright 240-740 x 555-880 (new:letter-close:letter); study.fought letter ~260 x 135, set none; anchor letter
  485-1080 x 650-860 between his hands; under_the_pier panels 103-650 and 1035-1598 x 698-859
  (new:pier-close:crate-stencil); last_call 480-1130 x 355-435 (new:close:last_call:painted); down_number_nine
  1308-1516 x 316-411 and 1335-1548 x 498-586 (split the string); bennys_envelope 206-1331 x 424-810, ~15 deg
  (new:close:bennys_envelope:painted); coyles_furnace 820-1270 x 450-560 (plan §6.2 key); last_rally 727-1209 x
  489-585 (new:close:the_last_rally:painted); sluice_gate's two violet boxes (new:close:sluice_gate_nine:painted);
  hill_account 860-1240 x 690-750 (repaint pending); stewards_report top half 860-1260 x 210-520 and receipt
  (repaint pending); glass_plates label 935-1150 x 395-470, ~12 deg; numbers_man slips (repaint pending); bag_man slip
  450-1230 x 400-700, ~-12 deg; stop_press proof band 390-1450 x 562-623; reading_room row 323-1100 x 250-445, ~5 deg,
  stop left of her finger; every_death 223-797 x 552-607 and 1070-1583 x 544-596; a2.pithead poster band ~300 x 50 and
  signboard ~308 x 48; sal_card above and below its red rule; handbill's three bands.
- No string in words.json: dead_cart.a3's toe tag name (blank about 820-1000 x 290-620); the fish trucks' lettering.
- After the repaints: re-freeze final/B and point production from B-frozen-acts to the new frozen folder.
