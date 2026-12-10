# W13: the pictures of Her Mark's words (report)

Run 2026-12-09, 16:33 to 18:10 UTC (the last batch ended 17:59:51), branch `yard-words-art`. Every line of BUILD-WORDS.md section 4, in its order,
as **kept** (key, file in `art-runs/yard-noir/final/B/`), **exists** (painted before, not painted again), **not
reached**, or a client **draw**. A key is the catalog key; its file is the key with dots for slashes (`close/sal` is
`close.sal.webp`). The process, batch by batch, is `yard/notes/words-art.md`.

## The numbers

- 163 image calls in 8 batches (w1 to w8, `codex_image.py batch -j 3`, one at a time), 163 made, none failed, no usage
  limit met. 4 rejected and painted again, each passed on its second try. 144 new pictures kept and 15 earlier ones
  painted again. final/B holds 693 files (549 before); frozen whole as `final/B-frozen-words` (sha256 lists equal).
- Art check (`pnpm yard art check --game four-dollars`), last run: hue 25.5% red plus orange (24.8% before; the
  references 34.2%), chroma 20.7 (20.5), strong colour 35.3% (34.8%; floor 33.1%), busiest plate band 6.5% (0 of 51
  over), coverage 343 keys with 0 missing. **Verdict FAIL, on consistency only, as before any change here**: four falls
  stand off their baseline (char.gus.defeat, char.peacoat.defeat, char.picket_captain.defeat, char.sandhog.defeat), a
  rule new on this branch (88a322b03) that the base already fails. Not repainted: section 4 forbids touching another
  picture. Likeness lists Dot's own new figures against her old (one person) and bust/pour_man against person/drifter
  (0.667, two men: kept).
- Tests: games/four-dollars/art 76/76, tools/art 57/57, tools/art/check 47 (+12 skipped), the client's catalog test
  12/12, `pnpm typecheck` exit 0. No client code changed.

## Keys

Every key section 4 proposes is kept as proposed, but `close.peacoat`, which is `bust/peacoat` (section 4: "his
portrait holding his jaw"; one picture). Where section 4 proposes none, the keys are: `close/<case>[.<variant>]` (a
variant by fighting or with a flag), `lead/<id>` (a lead card's own picture), `dayoff/<id>`, `office/prop/<id>`,
`office/glass/<id>`, `office/window.3.lamps`, `person/<id>`, `panel/room9.<thing>`, `panel/ball.papers`,
`piece/<id>`, `bust/benny_jaw`. Closes, lead pictures, day-off closes and Room 9's things are full pictures,
1672 x 941, finished as panels; busts 1024 square; props and pieces cut-outs; people figures with manifest entries.
Words are never painted: each paper that carries words has a flat blank band for W11.

## Portraits

- Exists: bust.augie, ida, dot, landlady, sorkin, lottie, tuesday, bridget, stanley, brakeman, doc, june,
  desk_sergeant, housekeeper, haller, drifter, motorman, super, vendor, strand, shift_boss, rosa, benny, chairman,
  ostrow, hale; and `bust.nell` (top-up 4).
- Kept: `bust/augie_paper` (from bust.augie, Ida's lilac paper held close, blank); `bust/big_sal`, `bust/ragman`
  (his book is his figure's dark red-brown), `bust/peacoat` (holding his jaw), `bust/professor`, each from its figure.
- Kept: `bust/daly`, `bust/kowalczyk` and `bust/cobbler` (from their door-glass figures), `bust/neighbor`,
  `bust/road_kid` and `bust/fulton_kid` (youths of eighteen, faces of their own), `bust/harbor_cop`, `bust/sal_boy`
  (his own face: the Goon's sprite is Haller's).
- Kept: `bust/miner` (from person.old_miner), `bust/pour_man`, `bust/night_man`, `bust/stevedore`, `bust/pit_miner`.
- Kept: `bust/foreman` (from person.foreman), `bust/graves` (from char.butler, Act 1's butler), `bust/vail` (from her
  figure), `bust/yard_man`, `bust/truck_driver` (from person.laundry_driver, chalked palms).
- Kept: `bust/strand_statement` (from bust.strand, squaring blank pages). Also `bust/benny_jaw` (Act 2's Benny
  holding his jaw, from bust.benny).

## Act 1

- Dot's room, the landlady caught mid-word: **not reached** (person.landlady exists; a speaking pose was not painted).
- Draw: the first fight's demonstration and the doorway figure with «1» (W7).
- Sorkin's back room: kept, `bg/case/sorkin_writes_everything_down` painted again from its picture, the silver on a
  new high shelf, a blank ticket on each.
- `close/dots_room` (the timetable, one pencil line) and `close/dots_room.fought` (the landlady with a broom, glass):
  kept. `close/fire` (Lottie in his coat at the sill): kept on try 2 (try 1 painted him beside her in the same coat).
- `close/jungle` (bedroll, tin, blank ticket, the clipping's headline band blank, a young sergeant's photograph) and
  `close/jungle.tuesday_taught`: kept.
- Sal's card in the door: kept, `office/prop/sal_card` (a blank card, one wine rule; W11 sets both lines on its face).
- `close/sal` (the page torn out; a blank head band and one clean wide row): kept.
- office.glass.cobbler: exists (its masthead is set in code).
- The wine cellar: `person/daly` (from her portrait, pointing down with her ladle) kept; the plate already shows the
  door shut at the top of the stairs (exists). `close/wine_cellar` and `close/wine_cellar.fought`: kept.
- The study: `person/bridget_door` (holding the kitchen door) kept; the butler's face is `bust/graves`; the cufflink on
  the desk: **not reached** (the plate has a stage cut and no desk in its band). `close/study` (blank letter, the
  brass-lamp cufflink in his palm, Bridget at the door), `close/study.fought`, `close/study.letter_burned`: kept.
- The Anchor: `bg/case/closing_time_at_the_anchor` painted again with his hat on the bar; `close/anchor` (the hat
  turned up, its band torn, the blank letter): kept.
- `close/school` (the trolley, Stanley's hands in his pockets) kept; the school's empty coats:
  `bg/case/the_school_on_cable_street` painted again; `close.peacoat` is `bust/peacoat`.
- The water tower's boots: `bg/case/chalk_on_the_water_tower` painted again, its stage cut re-pinned (the way kept).
  `close/water_tower` (the chalk door by matchlight, the notebook) and `close/water_tower.fought`: kept.
- `lead/packard` kept. Under the Pier's new padlock up the ladder: **not reached** (its plate's padlocked door
  exists; a repaint would need its way measured again). `close/under_the_pier` (blank stencils; the harbor police
  lifting the drowned man): kept.
- `lead/no_name`, `person/doc_back`, `close/morgue` (the harmonica, the blank tag): kept.
- `close/night_court.fought`, `close/fulton`, `close/fulton.fought`: kept.
- Ninth Street: `person/vendor_count` kept; `lead/cigar_box`, `lead/smoke`: kept.
- The street's closes: `close/shell_game`, `close/coal_cellar`, `close/truck`, `close/two_drunks`, `close/cart`,
  `close/coffee`, `close/trolley`, and `lead/two_drunks`: kept. The shell man's friend with a pipe: **not reached** (a
  figure with a weapon is an enemy's, not a bystander's).
- The boss forms: the book on its chain at his wrist exists in his figure; Dot behind wire, bars and in the loft:
  `person/dot_cage`, `person/dot_vault`, `person/dot_loft`, kept; the Debtors' faces exist; the cufflink on Augie's
  cuff: **not reached** (a mark on sixteen poses, better drawn); `close/ragman`: kept.
- Day 9: `office/prop/chalk_cage` and `office/glass/road_kid` (composed by hub.py): kept.
- Day-off closes: `dayoff/desk`, `dayoff/cot`, `dayoff/counter`, `dayoff/counter.nailed`: kept.

## The seams

- panel.intro.stove, panel.intro.desk: exist (set in code).
- `panel/a1.book`: painted again, the room dark behind them. panel.a1.pages: exists (top-up 6's witness column).
- panel.a1.lighter: exists. `panel/a1.hill`: painted again with the window over the city's lights.
- bg/act/2 (Augie at the colliery gate): **not reached**. It is the fallback plate of every Act 2 case and a plate
  carries no people; painting him in would stand him twice. Left for a decision.
- panel.a2.home: exists. `panel/a2.office` (an X at each form's foot) and `panel/a2.pithead` (blank sign and poster
  band): painted again.
- Act 2's office: the rain view and the toe tag exist; `office/prop/glove` and `office/prop/handbill` kept.
- `dayoff/study.a2`, `dayoff/rest.a2`, `dayoff/shop.a2`: kept.
- panel.a2.under exists; `panel/a2.dawn` (women waiting) and `panel/a2.dawn_walt` (the same moment) painted again;
  panel.ledger exists with its blanks.
- panel.a3.office, a3.road, a3.carbon, a3.clerk: exist.
- Act 3's office: the gas lamp of day 2 exists in office/window.3; `office/window.3.lamps` (day 5) and
  `office/prop/landing_lamp` (day 9) kept; the bare blotter is a draw. Arrivals: `office/glass/super`,
  `office/glass/motorman`, `office/prop/pawn_ticket` kept; the road kid, Tuesday, Dot's note, the cobbler and the toe
  tag exist; the yard man under the window: **not reached** (his face is `bust/yard_man`).
- `dayoff/study.a3`, `dayoff/rest.a3`, `dayoff/shop.a3`: kept. Draw: the won screen's row of days.

## Act 2

- Section Four as a coal mine, the guard and Strand at the gate: **not reached**. `close/section_four` (four men in
  blankets, Hale in white tie for a camera): kept.
- The Bell's bouncer and Benny at the doors, the Hired Gun's armband: **not reached** (figure repaints).
  `close/last_call` (blank sheet under its seal): kept.
- Down Number Nine's plate, the deep shift, Nell, the miner and the Crawler exist; `close/down_number_nine` (his face
  in the glass turned wrong, blank stencils) and `close/down_number_nine.walt_home`: kept.
- `bust/benny_jaw` and `close/bennys_envelope`: kept.
- The bookkeeper's glass in his left hand: **not reached**; `close/sergeants_game`: kept.
- Pour Night: the note, the three men and Dunne exist; the Union Man: **not reached**; `close/pour_night`: kept.
- `close/coyles_furnace` (a blank band across the scorched page): kept.
- The Last Rally's room exists; `close/last_rally` (the stamp's box blank, three Hales); the lapel pin: **not reached**.
- `close/sluice_gate`: kept.
- The pool and the street: `close/hill_account`, `close/molly_b`, `close/stewards_report`, `close/glass_plates`,
  `close/numbers_man`, `close/pit_mouth`, `close/bag_man`; cards `lead/fish_trucks`, `lead/numbers_man`,
  `lead/pit_mouth` (try 2: try 1 stood a second detective in front), `lead/raid_wagon`, `lead/picket`,
  `lead/rye_trolley`; closes `close/truck.a2`, `close/wake`, `close/raid_wagon`, `close/picket`, `close/rye_trolley`:
  kept. The strikers' urn on the wagon: **not reached**.

## Act 3, the ending and Room 9

- The Ball's banner, Hale in crepe, Ashworth at the lectern: **not reached** (the plate has two stage cuts).
  `panel/ball.papers` and `close/ball`: kept.
- Every Lamplighter in the League's livery: **not reached** (a repaint of every pose of the kind).
- Stop the Presses reversed: **not reached**; `close/stop_press` and `close/stop_press.fire_unanswered` (blank band on
  the proof): kept.
- Ashworth's gate and mirrors with Graves: **not reached**; `close/ashworths_mirrors`: kept.
- `close/reading_room` (one clean row, her finger) and `piece/page_one`: kept.
- The Man in the Rain's plate: **not reached**; `close/man_in_the_rain`, `close/man_in_the_rain.gone`: kept.
- `lead/athenaeum_choir`, `close/athenaeum_choir`: kept; the forty-first with a window for a face: **not reached**.
- `close/every_death` (both ledgers struck through, blank signature lines, the candle snuffed): kept; the Recorder by
  his candle: **not reached**.
- The Last Car's and the New Lamp's fights: **not reached**; `close/last_car`, `close/new_lamp`, and the street's
  `close/split_pea`, `close/coal_cellar.a3`, `close/truck.a3`, `close/ushers`, `close/paddy_wagon.a3`,
  `close/dead_cart.a3` (the tag's name blank), `close/coffee.a3`: kept.
- The finds: piece.chant, bell, candle, chalk and book exist; `piece/taper` (try 2: try 1 had a glow),
  `piece/tallow`, `piece/tuesday_chalk`, `piece/trolley_bell` kept.
- The Ashworth House exists; Ashworth pointing at the empty window: **not reached**; `close/ashworth_house`: kept.
- The ending's panels exist (end.windows, end.court, doorstep, last images; the Ledger's words set in code).
- Room 9: `panel/room9.coffee`, `.tag`, `.statement`, `.face_down` (try 2: try 1 sat a stranger at the table),
  `.last_page`: kept.

## The chrome

- Draw: the run bar, names under the pointer, the calendar, padlocks, dots, the red track, Window, the scry line.
- Name plates' portraits (Camp Bully and the rest): **not reached** (enemy figure repaints).
- Crowbar (`card/jimmy`): exists, already a crowbar on a sill and no man. Cheap Wine (`card/sneaky_pete`): painted
  again, a bottle in a paper bag (its old amendment passing the Jungle Buzzard's sheet is dropped).
- Relics painted again from new briefs: Nickel for the Phone (`relic/telephone_slug`), Address Book
  (`relic/little_black_book`, tan with tabs, unlike Dot's black book), Inside Pocket (`relic/sleeve_holdout`), Head
  Start (`relic/float`, a case file half filled in). Open Tab (`relic/rosas_tab`): not painted again; "a bar tab on a
  spike" is `relic/bar_tab`'s picture already, and the chalked tally slate reads as a tab.
- Intro panel 1's billboard: exists.

## What I would repaint with more time

- `close/bennys_envelope`: the spilled drink is red and could read as blood.
- `close/numbers_man`: two men crouch to gather the slips, not asked.
- `close/reading_room`: which row her finger rests on is not plain.
- `close/every_death`: the signature lines are small for «C. Ashworth».
- `lead/numbers_man`: the slips in his hatband are small.
- `close/dots_room`: the pencil line runs across every column, not under one row.
- `office/prop/sal_card`: one blank face, not a printed and a pencilled band.
- `close/study.fought`: a small red mark at the butler's temple.
- Then the lines not reached above, the plate additions first, each with its stage cut measured again.

## Second pass (2026-12-09, batches 18:46 to 19:10 UTC): what the two checks left open

Process notes: `yard/notes/words-art-2.md`. 37 image calls in 3 batches (x1 to x3, `-j 3`, one at a time), 36 made, 1
refused by the image tool's moderation (Sleeve Holdout's first wording) and reworded; 3 rejected and painted again
(the Hill Account's close, the company guard, Gorski seated; his second came out looking the same way as his first and
was kept, his staging turned to match). The
words are the table on `yard-words` (the maintainer's rulings: period names back), read there by key.

### The check's ten, painted again from their earlier pictures

Each repaint passes its earlier picture (copied to rejected/B) and changes only what the check named (words.ts
`WordsPanel.repaint`); each was painted to raw/B/staging/ and swapped in on a pass. A blank's type size is measured
by `art-runs/yard-noir/catalog/B/words2tools/blank.py` (the largest clear box at any angle up to 12 degrees, 0.6 em a
character, line height 1.25), and given at the smallest screen, where a close covers a 1024-wide frame at 0.612.

| Key | Now | Its blank (painting px), the string's type at 1024 wide |
|---|---|---|
| `close/dots_room` | a short double underline under one row of the second column, a tick at its end | none |
| `close/sal` | the clean row runs the page's full width; the hand holds the top corner | row 798 x 99 at -11 degrees, 67 characters in 2 lines, 24 px (was 11); head 663 x 147 at -12, 36 px |
| `close/anchor` | a working man's battered brown felt hat, crushed crown, torn band | letter 441 x 219 at -2, 5 lines, 21 px |
| `bg/case/closing_time_at_the_anchor` | the same brown hat, small on the bar; 0.04% of pixels moved, no stage cut | none |
| `close/numbers_man` | the two crouching men gone; eight card-sized slips, one flat at the front | front slip 128 x 63, «417» at 31 px |
| `lead/fish_trucks` | the cab dark, nobody seen | none |
| `close/last_call` | the seal a plain ring with a lamp post, no eagle | unchanged (the check's 650 x 80, about 17 px) |
| `close/hill_account` | the book nearer and larger (try 2; try 1's band held 14 px) | row about 560 x 100, 2 lines, 17.6 px |
| `close/stewards_report` | the receipt pinned at the report's lower left, flat, square | receipt 429 x 261, 5 lines, 26 px; report head 621 x 306, 30 px |
| `card/sneaky_pete` | the bagged bottle on its side along the ledge, 1774 x 887 | at 3:1 the whole bottle shows, at 6:1 the neck and cork |

Every blank's corners on its painting are in `catalog/B/words2tools/blanks.jsonl` (`quad`: top left, top right,
bottom right, bottom left), for W11's boxes: most are turned, so a box needs an angle or a quad.

### The not-reached list

- Painted, a figure of its own with a manifest entry (`people`), its staging recorded in acts.ts `ACT_CASES`:
  `person/landlady_word` (Dot's room, the landlady in her doorway mid-word, from her figure);
  `person/company_guard` and `person/strand` (Section Four, at the gate at the left; the guard carries no rifle, as no
  bystander holds a weapon: his olive-drab greatcoat, cap and brass badge say guard); `person/chairman_seated` (Gorski
  in his chair; twice painted looking to screen-right, so he faces right where content's later beat stands him, the
  hall's left) and `person/dot_clerk` (Dot at the clerk's table, beside him at the left); `person/ashworth_lectern`
  (the Ball, at a lectern in white tie, mourning band and grey gloves, from person.ashworth); `person/dot_ledgers` (the
  Reading Room, at the long table with the ledgers); `person/forty_first` (the Athenaeum, a robe with a lit four-paned
  window for a face); `person/marked_man` (the Last Car, a yellow chalk mark on his hat band).
- Painted, a thing of its own staged as a bystander (people.ts `thing`; tools/art/people.ts THING_FRAME and THING):
  `person/black_candle` (Every Death, the candle the Recorder writes by, on its iron stand), `person/hale_crepe` (the
  Ball, Hale's portrait on its easel in crepe, his face from his bust), `person/coffee_wagon` (Coffee on the Picket
  Line, the strikers' urn up on the strikebreakers' cart). Packet B's legs table has a row for each new person and
  thing, every pairing with its plate's band at a CIELAB difference of 20 or more.
- Painted, the name plates' portraits under the period names, each a bust under the kind's id from the kind's idle
  (so the face is the stage's): `bust/jungle_buzzard` (his bottle), `bust/mack` (a closed straight razor),
  `bust/yard_bull` (lantern and railroad badge), `bust/nightbird` (whistling, lit from above), `bust/torpedo` (the drum
  gun), `bust/flatfoot` (a bill into his breast pocket by an envelope), `bust/precinct_dick` (his shield at a raid),
  `bust/sandhog` (Miner, the lit lamp on his helmet). Each reads in a 68 px plate disc. The plate draws a kind's face
  from its idle today (Face.tsx EnemyFace); wiring `bust/<kind>` is the client's.
- Left, with why: anything on a plate that needs its stage cut measured again (Under the Pier's padlock, the study's
  cufflink on the desk, the Ball's banner and dark ballroom, Coyle's stencilled crates along the wall, the Bell's
  coat-room half door, Stop the Presses' reversed type, Ashworth's study of mirrors, the Man in the Rain's dry cinders,
  Every Death's two ledgers on the counter); the cufflink on Augie's cuff (the client draws it); `bg/act/2` (plates
  carry no people); a change to every pose of an existing kind, which is that kind's look and not a figure of its own
  (the Torpedo's SPECIAL POLICE armband, every Lamplighter's livery, the bookkeeper's glass in his left hand, Coyle's
  Bible, Benny's envelope in his pocket; the Union Man already wears a cap, a plain armband and his sign); Benny's two
  men (the case's own Flatfoot and Precinct Dick); the sluice's divers (an enemy kind, painted); Dunne's green hat on
  the water (his figure wears no hat: a hat of his is a change to his look first, and it floats on the water line the
  client draws); the New Lamp's lamp post (its case is not built and its plate not named); Ashworth pointing at the
  empty window (a new pose of the boss, which moves his canvas, and where the window stands in scene.landlord's
  staging); the drawn things (the tap-marks, the truck and the lamps on the red track). Not in this pass's list: the
  shell man's friend with a pipe (a weapon is an enemy's) and the yard man under the Act 3 office window.

### The chalk boy and the relics under their names

- `bust/road_kid` and his door-glass figure (`office/glass/road_kid`, recomposed by hub.py from its new part): the boy
  from Tuesday's fire, bare-headed and straw-blond, where his first bust wore a grey newsboy cap over dark hair, as the
  jungle's road kid (a Pickpocket) does. Likeness with the Pickpocket 0.189. people.ts names him "The boy from
  Tuesday's fire"; the key stays §4's.
- `relic/sleeve_holdout`: Sleeve Holdout again (the maintainer's ruling), the rig up a sleeve holding a card, in place
  of Inside Pocket's coat pocket. `relic/telephone_slug` kept: its coin has smooth blank faces, which is a slug.

### The four falls

`char.gus`, `peacoat`, `picket_captain` and `sandhog` `.defeat` lay behind the prop each dropped, and the finals stood
the prop on the baseline. The finals tool now stands a figure in several pieces on its largest piece, as the art
check reads it (finals.py `stand`, finals.ts `Figure.lift`; tests red without it), the prop hanging below the baseline
on a taller canvas. Only these four have a lift; their canvases are now 765 x 844, 1052 x 1197, 857 x 1092 and
603 x 905, the peacoat's and the picket captain's anchors 495 and 463, baselines unchanged. Consistency: 0 faults.

### The numbers and checks

- final/B 713 files (20 added, 32 changed, manifest), frozen whole as `final/B-frozen-words2` (sha256 lists equal).
  Production still mounts B-frozen-acts.
- Art check: PASS. Red plus orange 25.5% of the cast (references 34.2%), chroma 20.7, strong colour 35.5%, busiest
  band 6.5%, coverage 343 keys with 0 missing, consistency 253 figures with 0 faults. Likeness, read and kept:
  bust/mack ~ bust/leon 0.702 (Leon is drawn on Mack's sprite by the story's design), bust/sandhog ~ bust/stevedore
  0.653 (helmet and lamp against a cap, vest, hook and scar).
- OCR over the 33 new and changed finals: one token, the fish trucks' headframe bracing. No words painted.
- Tests: tools/art 59, the game's art 78, the check 47 (+12 skipped), the client's catalog 14.

### For the wiring unit

- New keys: the eight `bust/<kind>` above; `person/landlady_word`, `company_guard`, `strand`, `chairman_seated`,
  `dot_clerk`, `ashworth_lectern`, `dot_ledgers`, `forty_first`, `marked_man`, and the three things `black_candle`,
  `hale_crepe`, `coffee_wagon` (things: stand them still, with no bystander's sway). catalog.gen.ts holds none yet.
- Blanks: `catalog/B/words2tools/blanks.jsonl`. Production's mount: B-frozen-acts to B-frozen-words2, when the words go in.

## Third pass (2026-12-09, batch y1 20:05 to 20:07 UTC): the four the second check sent back

The second look (`yard/notes/words-art-check-2.md`, "For the painter") sent back four pictures. Each earlier picture was
set aside to rejected/B as `.a1` (stage.py `aside`), the four painted again from them to raw/B/staging/ in one batch (y1,
`codex_image.py batch -j 3`: 4 calls, 4 made, 1:57), each looked at beside the picture it must match, and swapped in
(stage.py `swap`). All four passed on the first try; nothing was rejected.

| Key | Painted again from | Now |
|---|---|---|
| `close/down_number_nine` | its picture (`close.down_number_nine.a1`), the detective's sheet and bust | the lift's cage nearer and in the middle, its two crates stacked and square to us, each with a flat blank stencil panel; the detective at the left edge, the black glass in his taped hand with his face in it, the caged lamp at the upper left. At 1024 x 768 (cover) the glass, its face and both panels show; his own face is cut at the left edge. |
| `person/marked_man` | his figure (`person.marked_man.a1`) for the stance; the Last Car close's man for the face (`raw/B/parts/close.last_car.marked_man.png`, close.last_car cropped to 180, 440, 550, 810) | gaunt, long-faced, hollow-cheeked, dark-haired, clean-shaven, in his fifties; the brown hat with a rough lemon-yellow smear on its band, the worn brown overcoat (a mauve brown, as the close paints his coat), hands in pockets, head bowed |
| `person/strand` | his figure (`person.strand.a1`) and bust.strand | as before, bare-headed, the hand at his side empty: nothing grey on his head or in his hand |
| `bust/stevedore` | his bust (`bust.stevedore.a1`) | face, cap and scar as before; a navy roll-neck jersey under a dark navy double-breasted pea jacket with dark buttons; a short cargo hook hangs from his belt at the portrait's foot. At 96 px and in a 68 px disc he is neither the Miner (no plaid, no tool on the shoulder) nor the Peacoat (royal blue, cream sweater, red cap). |

Tools: a figure painted again takes its face's picture as a file (tools/art/people.ts `repaint.portrait`: a bust, or a
crop of a story picture; the game's people.ts `portrait`), and a bust can be painted again from its own earlier picture
among the rejected images (`REPAINT_BUST_REFERENCE`; a voice's `from.as: "earlier"`; personBust's `ref.from` is a Ref).
art.test.ts holds the four's prompts and references (its words-art 3 block, and the close in the repaint list).

### Down Number Nine's stencil blanks

| Picture (key) | String key | Quad (TL, TR, BR, BL; painting px) | Box, angle | 0.6 em type: painting px; at 1024 wide, cover |
|---|---|---|---|---|
| `close/down_number_nine` | `new:close:down_number_nine:painted` (1 of 2: «Consigned to C. Ashworth», 24) | 762,294 1204,294 1204,394 762,394 | 442 x 100, upright | 40.0; 32.6 at 1024 x 768, 38.2 at 1024 x 900 (24.5 contained) |
| `close/down_number_nine` | `new:close:down_number_nine:painted` (2 of 2: «Civic Improvement League · Crown Hill», 37) | 758,570 1216,570 1216,672 758,672 | 458 x 102, upright | 40.2; 32.8 at 1024 x 768, 38.4 at 1024 x 900 (24.6 contained) |

The quads are blank.py's clear boxes (4 px inside each painted panel; the panels are about 450 x 108 and 466 x 110),
split as the check split the string, two lines a crate. The whole string (64 characters) on each crate sets in three
lines at 26.7 and 27.7 px, 21.8 and 22.6 at 1024 x 768. The cover scale at a 1024-wide frame is 0.816 (768 tall) to
0.956 (900 tall). Both panels lie inside x 758-1216 and y 294-672: inside the check's window (x 400-1270, y 150-800)
and the cover window at every 1024-wide frame (x 209-1463 at 768 tall, x 300-1372 at 900). They were 209 x 62 and
210 x 66 at the right edge, 20.2 and 15.0 px covered and cut at 1024 wide. Recorded in
`catalog/B/words2tools/blanks.jsonl`. Today's close card (from 26% of the frame's height down, 840 px wide) would stand
over both: the wiring unit's condition stands.

### The numbers and checks

- Finals (`pnpm art:finals B`, 3:55): the four files and manifest.json changed (marked_man's canvas 227 x 775, anchor
  94; strand's 282 x 798, anchor 129), nothing else. final/B (713 files) frozen whole as `final/B-frozen-words3`
  (sha256 lists equal; against B-frozen-words2 only the four and the manifest differ). Production still mounts
  B-frozen-acts; point it at B-frozen-words3 when the words go in.
- Art check: PASS. 712 pictures; red plus orange 25.4% of the cast (references 34.2%), chroma 20.7, strong colour
  35.4%, busiest band 6.5% (0 of 51 over), coverage 343 keys with 0 missing, consistency 253 figures with 0 faults;
  likeness 162 faces, 30 pairs listed, bust/sandhog with bust/stevedore no longer among them (0.394, was 0.653). The new
  faces' nearest other person: the stevedore and bust/harbor_cop 0.595 (a grey beard, police cap and green oilskin),
  the marked man and char/hollow_man 0.347; person/strand with bust/strand 0.806 (one man).
- OCR (`words2tools/ocr.py`) over the four: no tokens.
- Tests: tools/art 59, the game's art 81 (3 new), the check 47 (+12 skipped), the client's catalog 14; tsc for
  tools/art, tools/art/check and the game's art clean.
