# W13 check, second round: an independent look at the second painting

Run 2026-12-09, branch yard-words-art, from e1b3f636d. I paint nothing. The painter's report is
yard/notes/words-art-report.md ("Second pass"); the painter's process is yard/notes/words-art-2.md; the first look is
yard/notes/words-art-check.md.

## Progress
- Read worker.md, the first look, the painter's second-pass notes and report.
- In scope (git show --stat 63614002d): 10 repaints the first look sent back (close.dots_room, sal, anchor, numbers_man,
  last_call, hill_account, stewards_report, lead.fish_trucks, bg.case.closing_time_at_the_anchor, card.sneaky_pete),
  bust.road_kid with office.glass.road_kid, relic.sleeve_holdout; 8 plate busts (flatfoot, jungle_buzzard, mack,
  nightbird, precinct_dick, sandhog, torpedo, yard_bull); 12 person files (ashworth_lectern, black_candle,
  chairman_seated, coffee_wagon, company_guard, dot_clerk, dot_ledgers, forty_first, hale_crepe, landlady_word,
  marked_man, strand); the four falls' re-stood poses (char.gus, peacoat, picket_captain, sandhog; no paint changed).
  All final/B files are real webp here.
- Earlier versions of the 13 repainted files pulled from the LFS cache (e1b3f636d~2) into scratch; pairs side by side.
- Tools I wrote (scratch, not committed): setq.py sets a string into a quad with Times at the largest size its lines fit
  (92% of the box, line 1.25) and shows the picture at 1024 wide; bands.py crops a card to 2:1 to 12:1 as Card.tsx
  does (cover, centred); small.py shows a portrait at 96 px and in a 68 px disc; ocr.sh runs tesseract psm 11 at 1x and
  2x. The words are origin/yard-words's words.json (the owner's rulings), BUILD-WORDS §4 and act/chrome pictures there.

## Looked at
- close.dots_room KEEP: a short double stroke under one row of the second column, a tick at its end; nothing else on
  the timetable. Fault gone, none new.
- close.sal KEEP: the clean band runs the lifting page's width between the two groups of entries, the hand at the top
  corner. Painter's quads hold: row 798 x 99 at -11 deg, set in Times at 36 px, 22 px at 1024 (0.6 em rule: 24); head
  663 x 147 at -12, 50 px, 31 px at 1024. Read at 1024: both plain. Fault gone (was 11 px).
- bg.case.closing_time_at_the_anchor KEEP: only the hat changed, now brown.
- close.anchor: the hat is a brown felt hat, crushed, torn band; the homburg false clue is gone. Left as it was: Haller
  wears his flat cap on his head while the hat on the bar is meant to be his (act1.pictures.md: "his hat in his hand
  and the letter out of its band"). Two hats on one man. Not new; see the verdict.
- close.numbers_man KEEP: the two men gone, eight slips, one flat at the front (quad 78 x 54, «417» at 43 px, 26 at
  1024). Front slip sits at y 861-917 of 941, near the bottom edge (a note for the close's crop).
- lead.fish_trucks KEEP: cab dark, nobody in it.
- close.last_call KEEP: plain ring with a lamp post. Blank under the seal about 630 x 84 (x 530-1160, y 352-436): the
  78-char string in two lines at 31 px in Times, 19 px at 1024 (0.6 em: 16-17).
- close.hill_account KEEP: book nearer; the painter's quad 570 x 72 at 1 deg gives 26.5 px Times, 16 px at 1024 (0.6
  em 17.6). Over the bar, not by much.
- close.stewards_report KEEP: receipt 429 x 261 flat (41 px Times, 25 at 1024), report head 621 x 306 (52 px, 32 at
  1024). The receipt now covers the survey's lower left; the dotted survey line, the lake and the heading's line past
  it still show.
- card.sneaky_pete KEEP: 1536 x 768 final; at 2:1, 3:1, 4:1 the whole bottle; at 6:1 bag, neck and cork; at 12:1 the
  bag's top only (card.jimmy and card.applejack lose as much at 12:1).
- bust.road_kid and office.glass.road_kid KEEP: bare-headed, straw-blond, freckles, the corduroy coat and the chalk;
  beside char.pickpocket (grey cap, teal coat, yellow scarf), fulton_kid, sal_boy, stanley: his own face. The glass
  shows light hair, no cap. A youth with a man's jaw, not a child.
- The four falls (char.gus, peacoat, picket_captain, sandhog): content boxes the same size as before, the figure
  unchanged; only the canvas grew. Nothing to look at.
- Plate busts (each beside its kind's idle): jungle_buzzard (bottle at his chest), mack (closed pearl razor),
  yard_bull (lantern, badge, cap), nightbird (two fingers whistling, cloche, red coat, fur), torpedo (drum gun
  upright), flatfoot (a bill into his breast pocket by an envelope), precinct_dick (gold shield in a wallet), sandhog
  (lamp on the helmet, pickaxe). Each is its figure's face and costume; each prop reads at 96 px; in a 68 px disc the
  prop shows only when the disc takes most of the bust (cropped to the face, the razor, bill and badge leave it).
- OCR (my run, 33 new and changed finals, 1x and 2x): 5 tokens, all 3-letter noise (ist, ray, wid, VAY, cae). The
  flatfoot's banknote has engraving texture, no legible word.
- People: landlady_word KEEP (her figure, mouth open, finger up). strand: his face and spectacles; holds a grey felt
  fedora with a dark band (see verdict). company_guard KEEP (olive drab, cap badge, moustache; not the precinct dick).
  chairman_seated KEEP (Gorski). dot_clerk, dot_ledgers KEEP (Dot's hair, coat, sweater; the likeness tool scores
  dot_ledgers low, 0.25, as her face is turned down to the book). ashworth_lectern KEEP (his face as person.ashworth,
  white tie, black band, grey gloves; Act 3, where his face is already shown). forty_first KEEP (a choir robe, hood,
  a lit four-paned window for a face; not the Faceless Guest's sash window). hale_crepe KEEP (Hale's face from his bust;
  plum crepe, as the house paints black). black_candle KEEP (plum, as piece.candle). coffee_wagon KEEP (urn on a cart).
- person.marked_man REPAINT: his face is not the Last Car close's man (close.last_car: gaunt, long, clean-shaven, older;
  this figure: neat, younger, a clipped moustache, as its brief asked), and his hat's chalk is a crisp stroke and a cross
  ("-+") where the close has a yellow smear.
- relic.sleeve_holdout KEEP: an empty navy sleeve, a brass slide at the cuff, a blank card sliding out; reads at 128 px,
  weaker at 64 px (navy on the dark bar) but the white card still shows. Telephone Slug unchanged.
- bust.sandhog against bust.stevedore (first pass, Act 2 like the Miner): at 96 px one man in two hats (red plaid, a tool
  on the left shoulder, the same turn and jaw; likeness 0.653). The Miner's face and shirt are his stage figure's, so the
  stevedore is the one to change: see the verdict.

## Checks I ran (at e1b3f636d)
- `pnpm yard art check --game four-dollars`: PASS. 712 pictures; cast 314, red plus orange 25.5% (references 34.2%),
  dominant orange 18.3%; chroma 20.7, strong colour 35.5% (floor 33.1%); busiest band 6.5% (0 of 51 over); coverage 343
  keys, 0 missing; consistency 253 figures, 0 faults; likeness 162 faces, 30 pairs listed. The new pictures among them:
  dot_clerk with Dot's other figures, ashworth_lectern with person.ashworth 0.756, chairman_seated with person.chairman
  0.733 (one person each); bust/mack with bust/leon 0.702 (by design); person/coffee_wagon with char/hollow_man 0.689 (a
  false face on a cart); bust/sandhog with bust/stevedore 0.653. No face in person/black_candle.
- Tests: tools/art 59/59 (3 files); games/four-dollars/art 78/78; tools/art/check 47 passed, 12 skipped; client
  `-t catalog` 14 passed (3 files); tsc clean for tools/art, tools/art/check, games/four-dollars/art.
- My OCR: 5 tokens over the 33 new and changed finals, all noise.

## Where a close shows (read from the client, not assumed)
- Close.tsx draws the close picture with fit=cover over the whole frame. screens.ts clamps the frame to 1024-1440 by
  768-900, so at 1024 wide the frame is 768 to 900 tall: the painting shows at 0.816 to 0.956 (not 0.612, the figure the
  first look and the painter used) and only x 209-1463 (768 tall) or x 300-1372 (900 tall) of its 1672 px. At 1440 x 768
  only y 24-917 shows. Seam panels (ActCard.tsx) are contained: 0.612 at 1024 wide, nothing cut.
- Cut at 1024 wide: both of Down Number Nine's crates (x 1308-1548), both of Under the Pier's stencils (x 197-589 and
  1048-1486), the Steward's report head (to 1489); at 1024 x 900 also the jungle clipping (to 1390), the Hill Account row
  (to 1408), Every Death's two signatures (254 and 1456), the sluice's right box (to 1384). The front «417» slip ends at
  y 916, the frame's edge at 1440 x 768.
- Today's close card (Close.tsx) stands from 26% of the frame's height down, 840 px wide, centred: over most blanks.
- Type sizes below are the 0.6 em rule (comparable with the first look). set-words prints in the display face, League
  Gothic, which is condensed; a real face sets larger (Times, mixed case, gave 15-30% more).

## Blanks on this branch, measured
Quads from blank.py (catalog/B/words2tools, my runs, angles to 12 degrees) where it found the blank; by hand on a 10-20
px grid where it did not (jungle, last_call, down_number_nine, glass_plates, pithead); the painter's for hill_account
(wider than my run's). Each string set into its quad in Times and looked at, 2x at screen scale.

| Picture (key) | String key | Quad (TL, TR, BR, BL; painting px) | Box, angle | 0.6 em type: painting px; at 1024 wide |
|---|---|---|---|---|
| `close/jungle` | `new:jungle-close:clipping` | 990,347 1390,412 1378,484 978,419 | 405 x 73, 9.2 deg | 29.2; 17.9 contained, 23.8 covered; cut at 1024x900 |
| `close/study` | `new:letter-close:letter` | 302,728 835,700 844,865 311,893 | 534 x 165, -3.0 deg | 32.9; 20.2 contained, 26.9 covered |
| `close/anchor` | `new:letter-close:letter` | 492,696 933,673 944,892 504,915 | 442 x 219, -3.0 deg | 35.0; 21.5 contained, 28.6 covered |
| `close/under_the_pier` | `new:pier-close:crate-stencil` | 197,800 576,740 589,823 210,883 | 384 x 84, -9.0 deg | 33.6; 20.6 contained, 27.4 covered; cut at 1024x768 and 1024x900 |
| `close/under_the_pier` | `new:pier-close:crate-stencil` | 1065,738 1486,820 1469,906 1048,824 | 429 x 88, 11.0 deg | 35.1; 21.5 contained, 28.6 covered; cut at 1024x768 and 1024x900 |
| `close/last_call` | `new:close:last_call:painted` | 530,352 1160,352 1160,436 530,436 | 630 x 84, upright | 26.9; 16.5 contained, 22.0 covered |
| `close/down_number_nine` | `new:close:down_number_nine:painted (1 of 2)` | 1308,349 1514,316 1517,380 1309,411 | 209 x 62, -9.1 deg | 24.8; 15.2 contained, 20.2 covered; cut at 1024x768 and 1024x900 |
| `close/down_number_nine` | `new:close:down_number_nine:painted (2 of 2)` | 1337,522 1546,500 1548,564 1339,588 | 210 x 66, -6.0 deg | 18.4; 11.3 contained, 15.0 covered; cut at 1024x768 and 1024x900 |
| `close/bennys_envelope` | `new:close:bennys_envelope:painted` | 534,456 1115,548 1072,818 491,726 | 588 x 273, 9.0 deg | 72.9; 44.7 contained, 59.5 covered |
| `close/coyles_furnace` | `plan:STORY.md §6.2 [The Deacon's Furnace, what it reveals]` | 838,439 1234,446 1232,569 836,562 | 396 x 123, 1.0 deg | 32.8; 20.1 contained, 26.8 covered |
| `close/last_rally` | `new:close:the_last_rally:painted` | 766,492 1095,515 1090,587 760,564 | 330 x 72, 4.0 deg | 28.9; 17.7 contained, 23.6 covered |
| `close/sluice_gate` | `new:close:sluice_gate_nine:painted` | 316,429 705,463 700,522 311,488 | 390 x 59, 5.0 deg | 46.5; 28.5 contained, 37.9 covered |
| `close/sluice_gate` | `new:close:sluice_gate_nine:painted` | 923,498 1377,450 1384,516 930,564 | 457 x 66, -6.0 deg | 53.1; 32.5 contained, 43.3 covered; cut at 1024x900 |
| `close/hill_account` | `new:close:the_hill_account:painted` | 838,674 1408,684 1406,756 837,746 | 570 x 72, 1.0 deg | 28.8; 17.6 contained, 23.5 covered; cut at 1024x900 |
| `close/stewards_report` | `new:close:the_steward_s_report:painted` | 868,215 1489,215 1489,521 868,521 | 621 x 306, upright | 49.0; 30.0 contained, 40.0 covered; cut at 1024x768 and 1024x900 |
| `close/stewards_report` | `new:close:the_steward_s_report:receipt` | 322,609 751,609 751,873 322,873 | 429 x 264, upright | 42.1; 25.8 contained, 34.3 covered |
| `close/glass_plates` | `new:fight:glass_plates:painted` | 929,393 1170,450 1160,489 919,432 | 248 x 40, 13.3 deg | 22.9; 14.0 contained, 18.7 covered |
| `close/numbers_man` | `new:close:the_numbers_man:painted` | 759,862 834,861 834,915 759,916 | 75 x 54, upright | 41.7; 25.5 contained, 34.0 covered |
| `close/bag_man` | `new:close:the_bag_man:painted` | 527,528 1061,414 1089,546 555,660 | 546 x 135, -12.1 deg | 53.5; 32.8 contained, 43.7 covered |
| `close/stop_press.fire_unanswered` | `new:stop-press-close:proof` | 395,568 827,568 827,637 395,637 | 432 x 69, upright | 55.2; 33.8 contained, 45.1 covered |
| `close/reading_room` | `new:reading-room-close:roll-row` | 428,244 882,291 866,441 413,393 | 456 x 150, 5.9 deg | 39.9; 24.5 contained, 32.6 covered |
| `close/every_death` | `new:every-death:signature` | 254,545 593,545 593,611 254,611 | 339 x 66, upright | 51.4; 31.5 contained, 41.9 covered; cut at 1024x900 |
| `close/every_death` | `new:every-death:signature` | 1102,547 1456,547 1456,607 1102,607 | 354 x 60, upright | 48.0; 29.4 contained, 39.2 covered; cut at 1024x900 |
| `close/sal` | `new:sal-close:ledger-head` | 405,288 1075,182 1098,330 429,436 | 678 x 150, -9.0 deg | 59.5; 36.4 contained, 48.6 covered |
| `close/sal` | `new:sal-close:ledger-row` | 368,611 1157,486 1172,584 384,709 | 799 x 99, -9.0 deg | 39.2; 24.0 contained, 32.0 covered |
| `office/prop/sal_card` | `new:office-arrival-sal:card-printed` | 20,115 821,115 821,355 20,355 | 801 x 240, upright | 95.4; 18.6 per 100 px of shown height |
| `office/prop/sal_card` | `new:office-arrival-sal:card-pencilled` | 20,395 344,395 344,491 20,491 | 324 x 96, upright | 76.8; 15.0 per 100 px of shown height |
| `office/prop/handbill` | `plan:STORY.md §5.2 [Day 10's office passage] (1 of 3)` | 40,58 319,58 319,253 40,253 | 279 x 195, upright | 51.7; 10.1 per 100 px of shown height |
| `office/prop/handbill` | `plan:STORY.md §5.2 [Day 10's office passage] (2 of 3)` | 37,343 430,329 432,377 39,391 | 393 x 48, -2.0 deg | 36.4; 7.1 per 100 px of shown height |
| `office/prop/handbill` | `plan:STORY.md §5.2 [Day 10's office passage] (3 of 3)` | 51,428 420,409 422,457 54,476 | 369 x 48, -2.9 deg | 38.5; 7.5 per 100 px of shown height |
| `panel/a2.pithead` | `new:act2-open-panel-3:poster` | 194,569 490,569 490,617 194,617 | 296 x 48, upright | 26.0; 15.9 contained |
| `panel/a2.pithead` | `new:act2-open-panel-3:headframe` | 716,508 1016,508 1016,558 716,558 | 300 x 50, upright | 23.8; 14.6 contained |

## Verdict
Repaint 4, keep the rest, drop 0. Of the 10 the first look sent back, every fault it named is gone and no repaint
brought a new one: keep all ten. The second round's additions keep, but person.marked_man and person.strand. Two first-
pass pictures go back on evidence this round found: close.down_number_nine (the first look withdrew its repaint on a
measure of 208 x 95 and 213 x 88; the stencil panels are 209 x 62 and 210 x 66, and the crates stand outside a 1024-wide
close's window) and bust.stevedore (the Miner's plate bust makes him its twin).

Kept with a note: close.anchor (Haller wears his flat cap while "his" hat lies on the bar: two hats on one man, as the
plan's plate staging has it since the first pass; if one hat is wanted, the close's repaint is Haller bare-headed);
close.glass_plates (14.0 px contained by the 0.6 em rule, at the bar; the year is also in Ostrow's line "at the flood in
1889"); panel.a2.pithead's sign (14.6 px contained); bust.road_kid (his own face, likeness to the Pickpocket 0.189).

## For the painter (each repaint in a painter's words; everything not named stays as it is)
- close.down_number_nine, from its picture: the two crates on the cage brought nearer and toward the middle, each
  stencil panel about 450 x 110, flat to us, both inside x 400-1270 and y 150-800; the black glass in Augie's taped
  hand with his face in it, the cage and the light as now. (The close has no line; the stencil is its only words.)
- person.marked_man: the man of the Last Car's close (close.last_car): gaunt, long-faced, clean-shaven, in his fifties,
  hollow cheeks, dark hair; no moustache. The same brown hat and worn brown overcoat, hands in pockets, head bowed. On
  the hat band a rough smear of lemon-yellow chalk, as in the close, not a stroke and a cross.
- person.strand: as now, but the hat in his hand a black felt hat with a black band, or no hat and the hand empty at his
  side; nothing grey on his head or in his hand. (A grey felt hat with a dark band on a man in grey is the gentleman's
  mark; the first look sent the Anchor's hat back for it.)
- bust.stevedore: his face, cap, scar and cargo hook as now; his shirt a navy knit jersey under a dark pea jacket, no red
  plaid and no vest; the hook hanging from his belt, not over his shoulder.

## For the wiring unit (W4, W5, W6, W10, W11): everything on this branch
Key rule: the file name with the kind's dot (and office's second dot) as a slash; a variant keeps its dot
(`close.study.fought.webp` is `close/study.fought`, `office.prop.sal_card.webp` is `office/prop/sal_card`,
`panel.a2.pithead.webp` is `panel/a2.pithead`, as ActCard's `replace(".", "/")` reads it). None of the new keys is in
catalog.gen.ts; `pnpm client:art` writes them once content names them. Files in art-runs/yard-noir/final/B. 197 webp
changed since 2d2d369ac: 164 added, 33 changed.

Sizes (w x h):
- 1672 x 941, RGB: close/* (67; but close/sal and close/numbers_man are 1671 x 941: their set-words `size` is
  [1671, 941]), lead/* (12: athenaeum_choir, cigar_box, fish_trucks, no_name, numbers_man, packard, picket, pit_mouth,
  raid_wagon, rye_trolley, smoke, two_drunks), dayoff/* (10: cot, counter, counter.nailed, desk, rest.a2, rest.a3,
  shop.a2, shop.a3, study.a2, study.a3), panel/ball.papers, panel/room9.{coffee,tag,statement,face_down,last_page};
  changed: panel/a1.book, a1.hill, a2.dawn, a2.dawn_walt, a2.office, a2.pithead; bg/case/chalk_on_the_water_tower,
  closing_time_at_the_anchor, sorkin_writes_everything_down, the_school_on_cable_street (the water tower's stage cut
  re-pinned on the first pass, its report says; the Anchor's changed only at the hat: 0.03% of pixels by more than 80 levels, the rest
  re-encoding along edges).
- 1024 x 1024 RGBA busts (33): augie_paper, benny_jaw, big_sal, cobbler, daly, foreman, fulton_kid, graves, harbor_cop,
  kowalczyk, miner, neighbor, night_man, peacoat (the Peacoat's close portrait), pit_miner, pour_man, professor,
  ragman, road_kid, sal_boy, stevedore, strand_statement, truck_driver, vail, yard_man; the plates' faces by kind id
  jungle_buzzard, mack, yard_bull, nightbird, torpedo, flatfoot, precinct_dick, sandhog (Face.tsx EnemyFace draws the
  idle today; a disc must take most of the bust, about the top 85%, or the razor, bill and badge leave it).
- People and things, RGBA, manifest entries (anchors): person/ashworth_lectern 311 x 822, black_candle 160 x 561,
  bridget_door 378 x 759, chairman_seated 381 x 625, coffee_wagon 715 x 719, company_guard 310 x 798, daly 450 x 719,
  doc_back 296 x 719, dot_cage 245 x 680, dot_clerk 360 x 601, dot_ledgers 445 x 601, dot_loft 365 x 680, dot_vault
  266 x 680, forty_first 301 x 798, hale_crepe 414 x 798, landlady_word 313 x 743, marked_man 234 x 775, strand
  299 x 798, vendor_count 293 x 775. Staging (acts.ts ACT_CASES, for the contrast check; content stages one per beat):
  landlady_word in somebodys_been_in_her_room; company_guard x 0.04 and strand x 0.11 in section_four;
  chairman_seated x 0.08 (in place of person/chairman in the beat content stands him at 0.08) and dot_clerk x 0.10 in
  union_hall_thursday_night; ashworth_lectern x 0.84 (in place of person/ashworth) and hale_crepe x 0.72 at the Ball;
  dot_ledgers x 0.08 in the Reading Room (in place of person/dot at the same x: never both); forty_first x 0.90 in the
  Athenaeum; black_candle x 0.62 in Every Death; coffee_wagon x 0.80 in picket_coffee; marked_man in the Last Car. The
  three things stand still (no bystander's sway).
- office/glass/{motorman, road_kid, super} 256 x 596; office/window.3.lamps 550 x 834 RGB; office/prop/chalk_cage
  300 x 512, glove 743 x 512, handbill 477 x 512, landing_lamp 189 x 512, pawn_ticket 739 x 512, sal_card 975 x 512
  (Office.tsx PROP_ASPECT needs each one's width over 512).
- piece/page_one 922 x 512, tallow 571 x 512, taper 164 x 512, trolley_bell 638 x 512, tuesday_chalk 740 x 512.
- Changed: card/sneaky_pete 1536 x 768; relic/float, little_black_book, sleeve_holdout, telephone_slug 512 x 512;
  char/gus/* 765 x 844, char/peacoat/* 1052 x 1197, char/picket_captain/* 857 x 1092, char/sandhog/* 603 x 905 (canvases
  grown for the fall; anchors in the manifest).

Blanks: the table above (quad corners top left, top right, bottom right, bottom left, painting px). Conditions:
- A close with words needs its blank on screen: with today's cover at 1024 wide, show it contained, or give each close a
  focus x; Under the Pier and Every Death need both edges, so contained. Today's close card must not stand over a blank.
- A prop's words read only when it opens large: 14 px needs sal_card shown at least 75 px tall (printed) and 93 px
  (pencilled), the handbill at least 139 px (top) and 197 px (its two narrow bands). In the office slot (0.06 of the
  picture's height, about 38 px at 1024) none reads.
- No string for: close/dead_cart.a3's tag name, lead/fish_trucks' box panel, close/molly_b's lid (its key's new is
  null), close/last_rally's three plaques (the plaques' key is the fight plate's), the study.fought letter (set none).
- Production mounts B-frozen-acts. B-frozen-words2 is the freeze before the four repaints above; re-freeze after them and
  point production at the new folder when the words go in.
