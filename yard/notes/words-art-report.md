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
