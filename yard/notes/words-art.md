# W13: Her Mark's words' pictures (BUILD-WORDS.md section 4)

Run: 2026-12-09, from 16:33 UTC. Branch yard-words-art (cut from yard-words). Goal: the pictures BUILD-WORDS.md
section 4 lists, in the task's order: (1) portraits, Act 1's first, then Acts 2 and 3's; (2) Act 1's pictures; (3) the
seams before Act 2 and the intro; (4) Acts 2 and 3, the ending and Room 9. Method: top-up 4 and 6's notes
(yard/notes/art-topup-4.notes.md, art-topup-6.notes.md). Image calls: codex_image.py batch -j 3, one batch at a time
on the machine (pgrep before each). No client code changes; words are never painted (a blank where W11 sets them).

## Progress
- Read worker.md, BUILD-WORDS.md section 4, top-up 4 and 6's notes, the generic art tools.
- Pulled from the local LFS cache only what the tools read: final/B (55 MB), raw/B (1.2 GB), matte/B (0.6 GB) (finals.ts
  re-renders every row from raw and reads matte/B), and review/b-quiet/img (the art check's screen tests). No network.
- Baseline: `pnpm art:finals B` into scratch reproduces final/B byte for byte (every file); its manifest only gains 25
  `backgrounds` entries for cases this branch's content has (staged on their parents). Art tests: game 73, tools 57,
  check 47 (+12 skipped) green once review/b-quiet's images were pulled.
- Baseline art check (`pnpm yard art check --game four-dollars`): FAIL on consistency only, before any change of mine:
  four falls stand off the manifest's baseline (char.gus.defeat 801 vs 821, char.peacoat.defeat 1187 vs 1190,
  char.picket_captain.defeat 896 vs 992, char.sandhog.defeat 766 vs 834). The rule is new on this branch (88a322b03,
  2026-12-08); top-up 6 ran the older trunk check. Not mine to repaint (§4: "must not touch any other picture").
  Hue 24.8% red+orange (refs 34.2), chroma 20.5, strong 34.8%, busyness 6.5%, coverage 343 keys 0 missing.

## Decisions
- **Portraits are VOICES** (people.ts `WORDS_FACES`): a bust with no figure. A person the stage or the office already
  paints is painted from that picture (`Voice.from`: `figure` an enemy idle or person figure, `portrait` their own
  bust, `half` a door-glass visitor), so the face beside a line is the stage's face: Big Sal, the Ragman, the Peacoat,
  the Professor, Graves (char.butler), Vail, the old miner, the night foreman, the laundry driver, Feld and Mrs.
  Kowalczyk (their door-glass figures), Augie (bust.augie) and Strand (bust.strand). The rest from words, faces of their
  own. A voice now wins over a bystander of the same id (the foreman).
- **Sal's boy** is his own face (no hat, slicked black hair, pock-marked), not the Goon's: the Goon sprite is Fritz
  Haller's face (bust.haller), and one painting is never two people.
- **Act 3's speakers** paint in Act 3's core; Strand's Room 9 bust in Act 1's (his portrait's).
- **Closes, lead pictures and day-off closes** (words.ts `WORDS_PANELS`, `WORDS_DAYOFF`) are full 16:9 story panels
  (tools/art/scenes.ts panelPicture), rows of kind `panel` under §4's keys: `close/<case>[.<variant>]`, `lead/<id>`,
  `dayoff/<id>`; finished flat at 1672 x 941 like every panel. Each passes the people in it and the case's plate by
  path. A paper that carries words is painted with a flat empty band (words.ts BLANK); W11 sets the words.
- `close.peacoat` is `bust.peacoat` (§4: "his portrait holding his jaw"): one picture, no second key.

## Images
- w1 (16:44:19Z-16:48:45Z, 4:26): 13 ok. Act 1's portraits, all PASS alone (scratch w1_a.png, w1_b.png) and at line
  size beside the old busts (busts_small.png). The Ragman's book is his figure's dark red-brown, not black.
- w2 (16:49:30Z-16:53:10Z, 3:40): 11 ok. Acts 2 and 3's portraits, all PASS (w2_a.png).
- Finals: 24 busts added to final/B, nothing else changed but manifest.json (the content's 25 backgrounds).
- Commit f24b432a3 (the 24 portraits) pushed with its LFS objects. On the way `issue-token.sh --install` run from this
  worktree pointed the global LFS credential helper at this worktree's script, which has no .env; put back at once by
  running the main checkout's script (/Users/discordwell/Projects/HYPERDRAFT, which has the secret), and the helper
  mints there. Nothing printed.
- Art check with the portraits: still FAIL on the same four falls only; hue 25.8% (24.8 before), chroma 20.8, strong
  35.8%, busyness 6.5%, coverage 0 missing. Likeness lists bust/pour_man against person/drifter at 0.667 (median of one
  person's two paintings 0.647): read and kept, two men (grey cap and concrete, against a green cap and greatcoat).
- w3 (from 16:55:12Z): 37 jobs, Act 1's closes, lead pictures, day-off closes. Looked at in sheets of nine:
  - REJECT close.fire (try 1): the detective painted beside her in his coat while she wore it too, two tan coats.
    Words now leave him out ("nobody else is in the picture").
  - PASS dots_room (the timetable's one pencil line runs across every column, weakest), dots_room.fought, jungle (the
    clipping's top band blank, a sergeant's photo), jungle.tuesday_taught, sal (blank head band, one clean wider row
    mid-page: about 750 x 45 px at full size), wine_cellar, wine_cellar.fought, study (the letter blank), study.fought
    (a small red bruise at the butler's temple, weakest), study.letter_burned, anchor (his cap on, the grey felt hat
    on the bar with its band torn: "the letter out of the hatband"), school, water_tower, water_tower.fought,
    under_the_pier (blank stencil panels; the drowned man's chalked palms small), morgue, night_court.fought, fulton,
    fulton.fought, ragman, shell_game, coal_cellar (white flat flames), truck, two_drunks, cart, coffee.
- Next (w4): close.fire try 2; the office's three (Sal's card, the chalked cage, the road kid at the glass); Dot in the
  three boss forms (person/dot_cage, dot_vault, dot_loft from person.dot); the fight scenes' people (person/daly from
  her portrait, bridget_door, doc_back, vendor_count from their figures; packet B gains Mrs. Daly's legs row); three
  plates painted again from their pictures (the Anchor's hat on the bar, Sorkin's silver with blank tickets, the
  school's empty coats on pegs), each with no stage cuts to lose.
- w3 ended 17:06:41Z: 37 ok, no failure. Also PASS close.trolley, lead.packard (the new brass padlock on the hasp),
  lead.no_name, lead.cigar_box, lead.smoke (small white flames, nobody on the hose), lead.two_drunks, dayoff.desk (a
  plain clock at two), dayoff.cot, dayoff.counter, dayoff.counter.nailed.
- w4 (17:06:57Z-17:11:50Z): 14 ok. All PASS alone (w4_fig.png, w4_wide.png) and in place on their plates at game size
  (inplace4.png): close.fire try 2 (alone in his coat); office.prop.sal_card (all blank, a wine rule; one band, not
  two: W11 sets both lines on it), office.prop.chalk_cage, the road kid's glass part (hub.py compose made
  raw/B/office.glass.road_kid.png, scale 0.439), person.dot_cage, dot_vault, dot_loft (wire, bars and loft part of
  her figure, her red hair and tin), person.daly (pointing with the ladle), bridget_door, doc_back, vendor_count; the
  Anchor (the hat small in the band's shadow), Sorkin's back room (the silver with blank tickets on a new shelf at the
  right) and the school (six small empty coats on pegs), each layout kept exactly against its earlier picture.
- Finals: 51 files added (37 closes, leads and day offs; 3 office; 7 people; the road kid's glass), 3 plates changed,
  manifest (7 people entries). The four seam repaints of w5 are painted to raw/B/staging/ (the batch skips a job whose
  out exists), their earlier raws copied to rejected/B as the repaint's reference, so the finals never lose a panel
  while a repaint is out; on a pass the staged raw replaces the old one.
- Commit d0970799e (Act 1's pictures) pushed, 102 LFS objects. Art check before it: only the four old falls; the check
  first failed 33 close.* and lead.* files as names it cannot place: tools/art/check/batch.ts now files `close` and
  `lead` as panels (regression test in check.test.ts; the class test "places every file the first game's art tables
  name" now covers them).
- w5 (17:18:26Z-17:32:00Z): 45 ok, no failure.
  - Seams, painted to staging/ and put in place on a pass (earlier raws in rejected/B, log.md lines): PASS
    panel.a1.book (the loft gone to dark plum and Prussian blue behind them), panel.a1.hill (a tall window over the
    city's lights in the candle's place, glove and burning book kept), panel.a2.office (forms with grey bars and a big
    X at each foot), panel.a2.pithead (a blank cream band across the poster's foot, a blank signboard on the
    headframe), panel.a2.dawn (four more wives waiting at the fence). a2.dawn_walt, the same moment, is painted again in
    w6 from the new dawn.
  - PASS bust.benny_jaw, office.prop.glove (on Ida's lilac paper), handbill (three blank bands), pawn_ticket, the
    pieces tallow, trolley_bell, tuesday_chalk. REJECT piece.taper: a soft glow round the flame, 27% of the canvas
    half-clear haze; the words now ask a hard-edged flame with no glow.
  - Act 2's closes, all PASS: section_four, last_call (the sheet's top third blank), down_number_nine (his face in the
    glass looking off the wrong way; blank stencil panels), walt_home, bennys_envelope (weakest: the spilled drink is
    red and could read as blood), sergeants_game, pour_night, coyles_furnace (a blank band across the scorched page),
    last_rally (the stamp's violet box blank; three Hales with plaques), sluice_gate, hill_account (one wide clean
    row), molly_b, stewards_report, numbers_man (weakest: two men crouch gathering the slips, not asked), pit_mouth,
    bag_man, truck.a2, wake, raid_wagon (the street paints its rain), picket, rye_trolley.
  - Room 9: PASS coffee, tag, statement (a grey cuff holds the pen out, no face), last_page (Strand). REJECT face_down:
    a stranger in a navy suit at the table; the words now say the room is empty.
  - Day offs: PASS study.a2, rest.a2 (no blood), shop.a2, study.a3, rest.a3, shop.a3 (the men in grey seen from behind).
- Finals after w5: 43 files added or changed (the five seams changed), manifest unchanged.
- Commit 42bb84a57 (the seams and Act 2) pushed, 89 LFS objects. Checks before it: art check only the four old falls
  (hue 25.5%, chroma 20.7, strong 35.3%, busyness 6.5%, coverage 0 missing); tests game 76, tools 57, check 47.
- w6 (17:32Z-17:44:52Z): 31 ok, no failure.
  - PASS panel.a2.dawn_walt (staged; the wives waiting as in the new dawn), piece.taper try 2 (hard-edged flame,
    partial alpha 0.7% where try 1 had 27%), piece.page_one (book, bell, candle, singing mouth, door), close.glass_plates,
    lead.fish_trucks (plain cream sides), lead.numbers_man (weakest: the slips in his hatband are small), lead.raid_wagon,
    lead.picket (placards blank), lead.rye_trolley, panel.ball.papers, close.ball, close.stop_press (slug faces
    marks, no letters), stop_press.fire_unanswered (a blank band across the proof), and every Act 3 close:
    ashworths_mirrors, reading_room (weakest: which row her finger is on is not plain; the clean band is there),
    man_in_the_rain, man_in_the_rain.gone, lead.athenaeum_choir, athenaeum_choir, every_death (weakest: the signature
    lines are small), last_car, new_lamp, ashworth_house, split_pea, coal_cellar.a3, truck.a3, ushers, paddy_wagon.a3,
    dead_cart.a3, coffee.a3.
  - REJECT lead.pit_mouth: a man in a fedora and coat in front, a second detective who is not Augie.
- Act 2's and 3's office (hub.ts): the super and the motorman at the glass (from their portraits), the League's lamp
  on the landing (a prop), and the window of Act 3 day 5 with Cable Street's lamps lit (`office/window.3.lamps`).
- The water tower's boots (scenes.ts repaint, staged), and its stage cut re-pinned in tools/art/cuts.ts to the new raw
  e4bf85a3cff8 after a 4x crop of the yard office's window in both showed it where it stood; the manifest keeps the
  `yard_office` way.
- w7 (17:45Z-17:48:43Z): 7 ok. PASS the water tower (boots small in the band's shadow, layout kept), panel.room9.face_down
  try 2 (the room empty), lead.pit_mouth try 2 (crates, nobody), office.glass.super and motorman (composed by hub.py),
  office.prop.landing_lamp (no glow), office.window.3.lamps.
- Finals after w6 and w7: 38 files added or changed (the water tower keeps its `yard_office` way), manifest's office
  lists gain the new glass, prop and window keys. Checks green but the four old falls. Commit 3c7988986 pushed.
- The chrome's renamed card and relics (chrome.pictures.md): new briefs for Cheap Wine (card/sneaky_pete; its
  amendment passing the Jungle Buzzard's sheet dropped), Inside Pocket, Address Book, Nickel for the Phone and Head
  Start (relic/float, the top-up 6 roll of bills). Crowbar's picture is already a crowbar and no man; Open Tab keeps
  its slate, since a bar tab on a spike is relic/bar_tab's picture.
- w8 (17:57Z-17:59:51Z): 5 ok, painted to staging/, all PASS alone and at 64 px beside the other relics
  (relics64.png); redo.py set each old raw aside, the new one put in place.
- Final checks: art check FAIL on the four old falls only (hue 25.5%, chroma 20.7, strong 35.3%, busyness 6.5%,
  coverage 0 missing); tests game 76, tools 57, check 47 (+12 skipped), client catalog 12; `pnpm typecheck` 0.
- final/B frozen whole as final/B-frozen-words (693 files, sha256 lists equal). Production's mount is not changed here.
- Report: yard/notes/words-art-report.md. 163 calls, all made; 4 redone; 144 new pictures and 15 painted again.
