# Her Mark 4c, screen: notes

Part: screen (K4, W11 and W13 for Act 3, item 4 the forced day, item 5 Down Number Nine's close; the frames and the
browser loops). Base: c4274deea (the split note). Scratch:
`/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-hm-scratch/acts-c/screen/`.
Real art for the browser loops: `YARD_ART_OUT=/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-wb/art-runs/yard-noir/final/B-frozen-words3`
(this worktree's art is LFS pointers; yard-wb's frozen folder holds the 712 real pictures).

## Progress

- 2026-12-10: read the split, wave b's screen notes, BUILD-WORDS W11/W13.
- Item 5 built (uncommitted; the task says the integrator commits): `set-words.ts` gains `drawn` on `PictureWords`
  (a stand-in drawn in code under the words, `SetWords.tsx` draws it first), `WALT_HOME_CRATES` (two crate ends by the
  track, x 1348-1666, y 622-936, clear of Nell's coat at x 1335) and `close/down_number_nine.walt_home` with the same
  string (`CRATES`, hoisted so it stands once) two lines a crate at 30 (16 px at 1024). `draw/hub.ts crateEndsSvg`.
  Tests: telling.test "shows Down Number Nine's stencilled crates on both of its closes" (fails on the base's
  set-words.ts: run with the HEAD file, 1 failed), set-words.test (the crates' blanks inside each drawn crate, clear of
  Nell, 13.5 px at 1024). `set-words.spec.ts` PLAYED gains the walt_home close.
- Item 4 built: `run/hub/way-on.ts dayWayOn` (the day's one way on: walking the beat, or a forced lead's one route).
  The office's door takes it, lit, its label the forced case's name (`data-way-on=<lead>`; walking the beat keeps
  `data-walk-door` and GO OUT, so the margin's «No leads today» note stays the beat's). `LeadCard` loses
  `MustFollowLine`, `followWhy` and the disabled reason; it gains `follow` and draws a FOLLOW only where its key is
  legal (a forced split lead's routes stay; nothing disabled ever). The case file's folder tip drops its line on such a
  day. Test: `test/run/forced-day.test.ts` (acts 1 to 3 on rule 120, acts 1 and 2 on rule 132: every card readable, the
  forced one ringed, no FOLLOW, nothing disabled, no action key on the map, the office's door the one control with the
  key, under the case's name; a day with a choice keeps FOLLOW on every card). Fails on the base's three files (5 of 5).
  `e2e/drive.ts`: `oneWayOn` (the observation, as dayWayOn reads it): home to the office, the case file shut, the door.
- Engine's ask 1 done: `piece` and `pieceRefused` rows in the six event tables (run/cues.ts flies a piece to
  `[data-kit-piece=<kind>]` on the run bar).
- W11 for Act 3 measured (blank.py, the real paintings in yard-wb's B-frozen-words3): `panel/a3.clerk` shows Ida's
  carbon folded on her handkerchief and the clerk's hand, no court form and no pen; its clearest box is on the carbon
  (147 x 51 at -11 degrees, 20 px type, 12.5 px at 1024). Not set: listed for the art run. The Ball's plate
  (`bg/case/the_civic_improvement_ball`), `panel/ball` and `close/ball` paint no banner (the plate's clearest box is the
  mirror's glass): «THE CIVIC IMPROVEMENT LEAGUE» listed for the art run.

- K4 built against engine's working-tree types (uncommitted): `shared/ui/Piece.tsx` (`PieceMark`, `KitSlots`, the
  slots landing one after another for the last step's `piece` events); the run bar's four slots (`RunBar.tsx`); the margin
  note `kit` («You'll need these in the last case, and you can carry four.», `new:run-bar:kit:note`, Margin.tsx, once a
  profile, on any screen where a piece first shows); Act 3's office blotter (`Office.tsx BlotterKit`, x 0.29-0.445, y
  0.62-0.71 of the office picture, clear of the lamp's, deck's and notebook's presses); a lead's find beside its pay on
  its card (`data-lead-find`), its map pin and its station (`data-pin-find`); the receipt's find, what it put out struck
  through, or the refused find struck through with its own +15 (`receipt.ts find`, `Reward.tsx FindPaid`); a step's tile
  wears its piece (`data-tile-piece`) and its tooltip names the piece and what started it (`startedBy`, the exhibits on
  Serve the papers); the stage sets each filled step's piece at its mark (`look.ts pieces`, `look-layer.ts`, beat 1 only,
  not in the reverse shot); the house's beat 2 draws `scene/landlord` full in the opened glass (`HOUSE_GLASS`, ruling 21).
- W13 tables: `ART_OF` graves→butler, ashworths_reflection→ashworth; `POSE_FILE` (Ashworth painted as an elite: the
  boss's attack1 is `char.ashworth.attack`); the Reflection silvered (`figure-shade.ts`, `LATER.silver`, k 0.5);
  `BLOW_BY_BLOW` (director: Ashworth takes his two paintings blow by blow as the elite did); FIGURES + ashworth,
  hale_crepe, laundry_driver, marked_man, black_candle; ALT_FIGURES + ashworth_lectern, dot_ledgers, − dot_league;
  SPEAKERS + ashworth (his face cut from `person.ashworth`, PERSON_HEADS; a drawn bust behind it, `bust/ashworth` for the
  art run); `WAITING_FIGURES` (the Forty-First waits on `person.forty_first`, then fights as his kind); heads butler and
  ashworth measured again; weights graves heavy, ashworth and his Reflection boss; RAISES hale→mayor_hale; settings: the
  ten house cases (from content's boss variants) in the chamber, the Long Stair and the Spur out; figures.ts draws an
  ART_OF kind as its art's own figure (graves as the butler), hales_shadow out; the piece pictures in the catalog
  (`pieceArt`). Catalog 773 keys, 678 real, 95 drawn (the new drawn one: `bust/ashworth`).
- Client tests at this point: 709 of 718 pass; the 9 are the record's (8 "the save is from other content": recorded saves
  of the old content, engine records) and none of screen's.
- 19:00 to 19:20, looked at by eye (saves from the engine's own encounter start, and sampled house encounters played by
  greedy with their form's kit; `looks/`): two real defects of this wave found and fixed, each with a regression test:
  the Forty-First's waiting figure took the figure's id as the enemy's, and the fight screen threw «unknown enemy
  forty_first» (a blank screen): `StageWaiting.drawn` keeps the person apart (inside-picture.test "the Forty-First
  waiting"); `panel.mirror_open` had no catalog row, a blank screen for the beat panel's hold: the catalog rows every
  panel a beat names (catalog.test "knows every wordless panel a beat opens on"). The 8 "save is from other content"
  failures read `loops/frames.jsonl` (the old record): they wait for this wave's frames.
- Frames: `packages/sim/src/frames.ts` tags `forced:<rule>`, `find`, `last:<case>`, `kit:<n>`, `found:in|refused`,
  `rite:<n>`, `set:<n>`, `foe:<id>`, `started-by`; a sampled encounter of a boss form plays with that form's kit
  (`formKit`); `loops/frames.ts` targets each act's forced office, Hard's, the morning after Down Number Nine, the kit's
  counts, a lead's find, the receipt's find and refusal, the rite at three and four pieces, the Reflection, Graves, the
  Ball's exhibits, and samples three house forms while their items lack frames; place frames: a forced day's case file
  and map (`#forced-file`, `#forced-map`) and both Down Number Nine closes (`#close-crates`, `#close-walt_home`).
  README's vocabulary row for each. sim `frames.test.ts` 6 of 6 (new: the house's kit, rite and foes).
- Specs added: `chips.spec.ts` "every piece of the kit names itself under the pointer on the run bar, and a pin's piece
  goes the day the kit fills" and "names the exhibits that started Serve the papers under its pointer"; both pass on
  port 4871. Client unit tests: `kit.test.ts` (new, 7), `forced-day.test.ts` (new, 6).

## The loops (20:50 to 22:20)

- `pnpm game:frames --workers 2` (frames lock; the machine's worker slots held by other sessions' sims, so mostly one
  worker): ok in 2,964 s, two rounds; 307 frames cover 582 of 607 items, 0 needed items missing, 59 place frames. Every
  item of this wave has a frame (`loops/.cache/frames-2ec531f744f29112.report.txt`): each act's forced office and
  Hard's, the morning after Down Number Nine (both closes drawn), the kit at 0 to 4 pieces, a lead's find, the receipt's
  find and refusal (their states; a receipt is drawn from the step's events, so a still frame shows the offers alone:
  looked at by playing the step, `looks/receipt-sheet.png`), the rite at three pieces (none, one, two set) and four
  (none, one, three set), the Reflection, Graves, the Ball's exhibits, every house form at beats 1 and 2 and six at beat
  3 (four forms' beat 3 never shown: real play and the samples lost or stalled before it).
- `pnpm gfx --workers 2` (port 4871, browser lock): typecheck, unit tests (with the new frames, the 8 record failures
  pass), build, facts (2,020 pages, 0 mismatches, 22 of 22 plants), drawn 21 of 21 pass; frames 404, 833 pictures, 25
  failing at first. Sorted:
  - This wave's, fixed: the Forty-First's waiting figure (4: the figures check compared the stage's figure with the
    enemy's kind; `checks.ts` now reads `WAITING_FIGURES`). Redrawn: 21 failing.
  - This wave's, asked of act3 (Asks 4): «1 covers 100% of p:black_candle's face» (5: run/expert/hard/1056024/466 at
    four sizes and /472), the black candle behind the Recorder.
  - The base's classes at the new record's ids (16): 31 words at rest at Ashworth's Mirrors (4, run/expert/regular/
    1056010/491); 32 at the house's beat 3 (1, run/mid/regular/1056038/932) and the case file's 104 over 90 (1,
    run/greedy/hard/1056668/400#file): the words-at-rest and case-file budget classes; a told figure under Augie in Act
    3's coal cellar (1, run/expert/regular/1056003/427); the line's tail off the pickpocket's face (4,
    run/expert/hard/1056024/103); a room's and an arrival chip over a Goon's face (1, run/expert/regular/1056031/51);
    «IN PLAY» at 1.00 to 1 (1, run/expert/regular/1056059/220); skin A's «+15» at 2.33 (1, run/greedy/regular/
    1056115/184) and «0» at 2.11 (1, run/expert/regular/1056045/770-A, a wave chip at the house's glass); a crowded row
    at the house's beat 1, chips touching and by-then marks at 13.2 px (1, run/mid/regular/1056038/787).
  - `gfx/known.ts` (guarded) names these classes at the old record's frame ids; 40 entries print «not seen in any
    frame» (the list in For the maintainer).

- `pnpm gfx:input --workers 2` (port 4871): the resize sweep FAILED on the map (two jumps of a pin, «Twelve Dollars and
  a Watch» moved 73 px where the window explains 48, at 1126x749 and 1113x807): the sweep reads the map from the
  record's office, and the record of 2026-12-10's is Act 1's day 10 with five pins in the Flats; `separate()` parts the
  pins round the signs and a resize carries one past its neighbour. The base's class (the map's layout), met at a new
  frame; `loops/resize.ts` is guarded. The specs run on their own after it: 242 passed, 8 failed, 2 skipped (the
  base's skips). The 8 were the specs' frame choices under the new record (the first Act 1 office is Hard's forced day
  10, no Act 1 office has a day off open, the first close drawn has no words): fixed in the specs
  (`gfx/input/frames.ts officeWithDaysOff`, used by hub, notes and tidy; the close spec takes the first close with
  words). Run again: 33 of 35 pass; notes.spec "the map's notes stand over none of their screen's things" fails at 1440
  and 1920 (1024 passed on the rerun, failed on the first): the map's note «Each pin is a lead.» over a pin's tag in the
  crowded Flats of that forced day (the pins drop in on the map's first visit), the base's note-placement class at a
  new frame. Listed.
- At the end (22:40): client typecheck clean; client unit tests 103 files, 729 tests, pass; sim `frames.test.ts` 6 of
  6; `join.ts --check` and `bible.ts --check` pass; `census.ts --check` reads the census stale (Asks 5).

## Asks

To act3:

1. **Cut from the table** (item 4, the forced day): «You must follow the ringed lead today.» (`LeadCard.tsx`
   `MustFollowLine`, retired) and «Another lead must be followed today.» (`LeadCard.tsx`, FOLLOW's disabled reason,
   retired). Kept: «Follow one, or go out to the map.» (the case file's folder tip, on a day with a choice) and
   `dayoff.tsx`'s «A lead must be followed today.» (a padlock's reason under the pointer).
2. **The words tools' run** after screen's edits (no new string): `set-words.ts` (the crates' string now stands once in
   `const CRATES`, read by both Down Number Nine closes: `new:close:down_number_nine:painted` moves to that line);
   `LeadCard.tsx`, `hub/Office.tsx`, `hub/CityMap.tsx` lines moved.
3. **The words tools again** (K4 and W13, 18:55): lines moved in `shared/ui/RunBar.tsx`, `run/LeadCard.tsx`,
   `run/hub/Office.tsx`, `run/hub/CityMap.tsx`, `run/hub/District.tsx`, `run/hub/Margin.tsx` (the kit note
   `new:run-bar:kit:note` is the `kit` note's line), `run/Reward.tsx`, `run/set-words.ts`, `encounter/CaseBand.tsx`,
   `assets/cast.ts`, `shared/assets/catalog.ts`. New files with no string of their own: `shared/ui/Piece.tsx` (a
   piece's name under the pointer is its content name), `run/hub/way-on.ts`. Possibly new census rows: `run/Reward.tsx`
   `${f.gold} gold` (the refused find's gold, as every coin's tooltip title, «{n} gold»), and `assets/cast.ts`
   `WAITING_FIGURES`'s key «the Forty-First» (the content's cast name, as in `CAST`). The office's door on a forced day
   shows the forced case's name (content's), and a step's tooltip the piece's and the exhibits' names (content's).
   `census.ts --check` reads the census stale at 18:55 (read-only run; I did not write it).

4. **Marks that read wrong in their frames** (looked at 19:00 on saves built from the engine's own encounter start,
   1440x900 and 1024x768, the art from yard-wb's B-frozen-words3; photographs in
   `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-hm-scratch/acts-c/screen/looks/`):
   - **The Ball**: the mayor's portrait in crepe (`hale_crepe` at {0.72, 0.08}) stands half behind the Usher, the second
     fighter (its slot at 0.77): his face shows, the frame's right half is under the Usher's coat. The open floor is
     about 0.45 to 0.55, between Augie and the first fighter (0.62); about {0.52, 0.08} shows it whole beside the
     lectern's side of the room. Ashworth at the lectern (0.84) reads, his name under him.
   - **Every Death in Harrow**: the black candle (`black_candle` at 0.62) is not seen: the Recorder, the first fighter,
     stands on 0.62. About 0.46 (the counter's floor between Augie at about 0.2 and the Recorder) shows it. `pnpm gfx`
     reads it the same way: «1 covers 100% of p:black_candle's face» (run/expert/hard/1056024/466 at four sizes, /472).
   - **The Ashworth House, beat 1**: the rite's marks (three at 0.16, 0.26, 0.36; four at 0.12, 0.2, 0.28, 0.36) set
     the pieces by the stair and its gate, not along the dais (the dais is 0.38 to 0.67 of the plate, the brazier at
     0.52, the glass at 0.84): about 0.38, 0.45, 0.52 for three and 0.36, 0.42, 0.48, 0.54 for four put the book, the
     bell, the candle, the hymn and the chalked door along the dais's front before the glass (each piece is set 0.035
     toward the glass from its mark). The first Usher stands at 0.62.
   - Read well: Dot at the Reading Room's table (0.08) with her name, clear of Augie; the marked man under the Last
     Car's shelter (0.08); the laundry driver in the truck's cab; Graves waiting rim-lit at the Mirrors' gate saying its
     opening; the Forty-First waiting on the choir's risers on his own painting (screen built, W13); Ashworth speaking at
     the lectern, his face cut from his figure beside his line.
5. **The words tools, last** (22:40): `census.ts --check` reads the census stale after screen's last edits (lines moved
   in `run/Reward.tsx`, the find on a line of its own; `encounter/CaseBand.tsx`; `shared/hooks/checks.ts`;
   `run/set-words.ts` lost the `repaint` note, which was a workshop string and no player's). No new player string.

To engine:

1. **The Scene's spot in a reverse shot** (`core/src/observe.ts`, the encounter view's `scene.at`): at the Ashworth
   House's beat 2 (the reverse shot behind the glass, ruling 21) the glass's chip hangs at 0.84, over the stair and the
   second Guest, while the glass stands at 0.16 behind Augie (photograph `looks/house-candle_chant-b2-1440.png`). The
   Scene's `at` is the case's (content authors it on the case's first place); a beat whose place's `mirror` differs
   from the case's `place.mirror` shows the room flipped, so its things flip with it. Ask: give `scene.at` as
   `{ x: 1 - x, lift }` when the open beat's place's `mirror` differs from `kase.place.mirror`. Only the ten house cases
   change ({0.84, 0.3} to {0.16, 0.3} in beat 2); the Gray Homburg's place and its beat 2 are both mirrored, so its
   0.52 stands. The client reads `scene.at` as given (WayChips, SceneChips, the stage's room arrivals, the checks'
   tail), so no client change follows.

## Done for other parts

- engine, ask 1: the `piece` and `pieceRefused` rows in `durations.ts`, `cue-rows.ts`, `encounter/cues.ts`,
  `run/cues.ts`, `audio/cues.ts`, `stage/cues.ts` (uncommitted).

## For the maintainer

- **A lone lead with no day off** (WORDS rule 8, the same class as item 4, not built): on a day no rule forces, when the
  board holds one lead and no day off is open (day 2 after a cold open, "no day off until you have followed a lead"),
  the case file and the map offer one FOLLOW: a chooser with one choice. `run/hub/way-on.ts dayWayOn` takes a day with
  one way on only when it walks the beat or a rule forces the lead; widening it to any lone follow is one line (drop
  the `mustFollow` test), with `gfx/input/hub.spec.ts:37`'s frame choice to move with it (it picks an office with a
  lead and no forced day).
- **The Scene's spot in a reverse shot** is asked of engine (Asks, To engine, 1); until it lands the glass's chip at the
  house's beat 2 hangs at 0.84 over the stair.
- **A beat's panel had no catalog row**: `panel.mirror_open` (C10's beat 2) opened on a blank screen for its hold
  (filmed: `looks/open-02.png` to `open-04.png`); the catalog now rows every panel a beat names (`catalog.ts`; test
  "knows every wordless panel a beat opens on").
- **The record's frames move the specs' choices**: four input specs picked the record's first frame of a kind and broke
  when the record changed it (fixed by making the state they need, as `officeWithDaysOff` now does for all three).
- **The resize sweep's map jump** and **the map's note over a pin's tag** (above, the loops): the base's classes at the
  new record's frames, not fixed here.
- **`packages/client/gfx/known.ts`** (guarded) names its findings by the old record's frame ids; 40 entries print «not
  seen in any frame» on the new record. The classes that failed again at new ids (the loops, above): the words at rest
  (run/expert/regular/1056010/491, run/mid/regular/1056038/932), the case file over budget (run/greedy/hard/1056668/
  400#file), a told figure under Augie in Act 3's coal cellar (run/expert/regular/1056003/427), the line's tail off a
  face (run/expert/hard/1056024/103), chips over a Goon in the wine cellar (run/expert/regular/1056031/51), «IN PLAY»
  under a plate (run/expert/regular/1056059/220), skin A's chip numbers (run/greedy/regular/1056115/184,
  run/expert/regular/1056045/770-A), a crowded row (run/mid/regular/1056038/787). The Spur's and the Long Stair's
  entries (Hale under the band, the Landlord's chips at x 0.84) name cases C10 retired: they can go.
- **Engine's ask 5** (a beat's onOpen events before its `beatOpened`): looked at, filmed at Normal speed
  (`looks/open2-sheet.png`): the panel holds over the arrival, then the reverse shot with Ashworth in and saying his
  line. Nothing held back.

## For the art run

Pictures changed: none painted or touched (no image made). Drawn in code this wave: Down Number Nine's crates on its
walt_home close (`draw/hub.ts crateEndsSvg`, laid in `set-words.ts`), and Ashworth's bust behind his face cut from his
figure (`busts.ts`).

- `close/down_number_nine.walt_home`: a repaint with the two stencilled crates at the cage beside Walt and Nell, their
  panels blank (the stencil, `new:close:down_number_nine:painted`, is set in code). The crates stand in, drawn in code.
- `panel/a3.clerk`: «PLAINTIFF» and «Dorothy Pruitt» (`new:act3-open-panel-3:form`, `new:act3-open-panel-3:name`) need
  the court's form under the clerk's pen, with a blank: the painting shows Ida's carbon folded on her handkerchief and
  no form (blank.py's clearest box is on the carbon, 147 x 51 at -11 degrees, 12.5 px type at 1024). Not set.
- The Ball's banner «THE CIVIC IMPROVEMENT LEAGUE» (`new:the-ball:banner`): no Ball picture paints a banner
  (`bg/case/the_civic_improvement_ball`, `panel/ball`, `close/ball`; the plate's clearest box is the mirror's glass).
  A banner over the bandstand, blank. Not set.
- `bust/ashworth`: Alderman Ashworth's face beside his two lines at the Ball; cut from `person.ashworth` until painted
  (heads.ts PERSON_HEADS), a drawn bust behind that.
- `char.butler.defeat`: Graves's (and Act 1's butler's) fall; he dies in his hit painting until then.
- `char.graves.*` and `char.ashworths_reflection.*`: the same paintings as `char.butler.*` and `char.ashworth.*` under
  the second ids (no new image), so the art check's coverage reads each as its own (it fails on both now, by design:
  rulings 11 and 12, as wave b's `mayor_hale` and `pale_crawler_act2`).
- `char.ashworth.attack1`: Ashworth was painted as an elite (`char.ashworth.attack`); the boss's first blow reads that
  file (`catalog.ts POSE_FILE`). A copy under the boss's name, or nothing.
- Not reached (listed): Ashworth pointing at the empty window; Graves's study of mirrors (Ashworth's Mirrors is played on
  the gate's plate); Dunne's hat at the open wheel (a W13 picture never built, item 8).

## For the tuning wave

- None from screen: no number moved. (The marks asked of act3 are staging, not numbers.)
