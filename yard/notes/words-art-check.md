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
