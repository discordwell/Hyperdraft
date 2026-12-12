# Her Mark, stage 4, wave d: screen part's notes

Run: 2026-12-11, branch `yard-her-acts`. Units: K7, K8, item 1, C12's client tables, item 5's hat, C1's frames and
look, the W13 inventory, the frames record and the browser loops. Scratch:
`/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-hm-scratch/acts-d/screen/`.

## Log

- Started. Read the split note.
- Base reading of `story.one-face-one-person` (`one-face.sh base`, scratch): 11 faults with the art on disk (examined
  228) and without (`YARD_ART_RUNS` at an empty folder, examined 225), as the split's table.
- K7 built: `CutsceneId` gains `"ending"`; `seam.ts endingScene(obs, at)`; the store plays the `ending` event as the
  cutscene `ending` from its first picture (`endingShown`/`nextEnding` retired; `showEnding(n)` sets the cutscene, the
  graphics loop's hook); `CutscenePlayer` sets the Ledger's type for `ending` too; `Over.tsx EndingPanels` retired. No
  string added or changed. `fixtures.ts endingState` (the last boss case one blow from won: one man at 1 HP, every
  wave come in as often as it can, rule 182). New `test/run/ending.test.ts` (2 tests): from the winning blow, each
  picture through the player, each line beside its speaker's face (bust/augie, bust/ida, bust/dot), no quote marks or
  names in capitals, the hold at least 3 s, a press goes on, Esc ends it on the account. Fails on the base's four files
  (swapped in, 2 of 2 failed, restored), passes after. `test/encounter/helpers.ts renderWithCutscene`;
  `her-mark.test.ts`'s court test renders the cutscene. `gfx/resize.ts`'s view reads `[data-cutscene]`;
  `gfx/drawn/acts.spec.ts` and `gfx/input/her-mark.spec.ts` read the player (the doorstep spec took `ending(1)`, the
  court, since the court came before it: it now finds the doorstep's index).
- Client unit tests after K7 (two workers): 724 of 733 pass; 8 are "the save is from other content" (the frames record,
  old content: waits for this wave's frames) and 1 is `chips.test.ts:242` pinning the old Rewrite words ("; then
  Rewrite"): engine's item 3 now prints `; then "Before the next stop" turns into "Off at the car barn" (5 of key or
  book)`. I update the test once engine's words settle.
- Where each `person/<id>` row is drawn (a probe over content, the story's glass keys, the pins' contacts, the wiki's
  rule; `rows-drawn-base.txt` in scratch): drawn nowhere as a figure at the base: `person/chairman`, `person/hale`,
  `person/landlady` (her one case draws `landlady_word`, CASE_FIGURES), `person/housekeeper` (a station figure no pin
  names); `person/ashworth` only as the face cut; `person/old_sandhog` only by the wiki (a person with no bust).
- Item 1 built: `heads.ts PERSON_FACE_FIGURE = { ashworth: "ashworth_lectern" }`, `PERSON_HEADS.ashworth` measured on
  the lectern figure (311 x 822: [0.5, 0.085, 0.048], the disc from his nose to his ear, brow to chin; was [0.43, 0.083,
  0.048] on `person.ashworth`; `head-lectern.png` in scratch); `Face.tsx PersonFace` cuts from it. `person-face.test.ts`
  gains the case (fails on the base's files: it cut from `person.ashworth.webp`).
- C12 built: `cast.ts` FIGURES loses `ashworth` and `chairman`, gains `old_sandhog`; `FIGURE_FILE = { old_sandhog:
  "old_miner" }` (his row shows `person.old_miner`); DRAWN_AS_ENEMY and DRAWN_FACING lose `old_sandhog`; `POSE_OF` (each
  alternate figure's person). `catalog.ts` reads FIGURE_FILE; FIGURE_FACING and `busts.ts FIGURE_LOOK` follow.
  `District.tsx KEEPER` exported for the test. Catalog 772 keys (676 real, 96 drawn): `person/chairman`,
  `person/ashworth` gone, `person/old_sandhog` on `person.old_miner`. Shown first that each row was drawn nowhere else
  (above). The wiki's person look (`wiki/src/game.ts:149`) still finds the old miner's figure by `person/old_sandhog`.
- New `test/assets/one-face.test.ts` (4 tests). On the base's tables it lists exactly: Gorski's, the old miner's and
  Ashworth's own figures not the ones the stage stands them on, Ashworth's face cut from a figure never drawn, and
  `person/chairman` and `person/ashworth` drawn nowhere (`one-face-test-base.txt`); passes after. Three rows drawn
  nowhere stay, listed in the test with why (`person/hale` ruling 12, `person/housekeeper`, `person/landlady`).
- `catalog.test.ts`'s list rule takes a person content stands only on poses of them (Ashworth, Gorski).
- Art tables: `rows.ts RETIRED` gains `person/ashworth` (by the lectern), `person/chairman` (by the seat) and
  `person/old_sandhog` (by `person/old_miner`), each "as one person's second look (story v2 C12, Her Mark 4d)"; the
  art's own people loop skips a retired row; `tables.ts` names each skipped with its why. `art.test.ts` follows (81 of
  81). `pnpm yard art check --game four-dollars`: FAIL on coverage's 7 keys, the base's 7 (wave b's 5, Graves, the
  Reflection, as her-mark-4c.integrate notes record); the likeness list still names person/ashworth and
  person/chairman pairs (the files stay in final/B).
- `story.one-face-one-person` after (`one-face.sh after1`): 9 faults with and without the art. Gone: the three
  two-looks (Ashworth, Gorski, the old miner). Standing as the split's table says: the seven painting-two-names (Haller,
  Stanley, Leon Hatch; Graves; the Pale Crawler; Benny Lusk; the Reflection) and Dot's six looks. New:
  `story.no-own-picture: The old miner is shown in a scene and has no painting of their own`: the reader counts a person
  row as the person's own only when its file is `person.<id>` (`packages/lint/src/story/content.ts:191`), and
  `harness/checks/story/run.ts:107` passes a person row with no `owner`; his own row shows `person.old_miner`, named for
  his painting, not his id `old_sandhog`. Listed (For the maintainer). The one remedy outside the guarded files is
  content's: his person id `old_sandhog` becoming `old_miner` (story's file, `act2/people.ts:18`), which the split
  ruled out of C12.
- Engine's ask 1 done: `chips.ts` prints `Gives ${p.name} ${p.amount} Block.` for a named Block target (the Divers'
  Stand Between), test `chips.test.ts` "a Block given to someone by name"; `chips.test.ts:242` now reads Her Mark's
  Rewrite words (`; then "Before the next stop" turns into "Off at the car barn" (5 of key or book)`).
- K7 in the browser loops: the hooks load `{ ending: {} }` (`fixtures.ts endingSession`) and `showCutscene("ending", n)`
  shows the ending (a frame's `cutscene:ending`); `cutscene.spec.ts` gains "the won run's ending" (from the winning blow
  at 1024: each picture's lines, beside a face each, in two rows or fewer under the picture, contrast held; a press goes
  on; Esc ends it on the account).
- Frames: `packages/sim/src/frames.ts` tags `stands:<figure>` (each bystander's figure: `stands:dot` once Dot is out,
  `stands:dot_vault` while held) and `line:<who>` (whose line shows: `line:ashworth` at the Ball); sim `frames.test.ts`
  "tags who stands on which figure ..." (the Vault by greedy: `stands:dot_vault` on beat 1, `stands:dot` after; the
  Ball's first state `line:ashworth`, `stands:ashworth_lectern`). `loops/frames.ts`: targets for each boss form with Dot
  out (first turn of the beat after the gate, and a later beat), the Ball with Ashworth's line; place frames
  `screen:cutscene` `cutscene:ending` `panel:<n>` `ending:<picture>` from a won frame, as played and with each flag the
  ending reads toggled (`joe_put_down`), so both last images are drawn. README rows for each.
- Item 5 built: `stage/look.ts PLATE_PROPS` (Sluice Gate Nine: `fx/dunnes_hat` at x 0.06, 0.2 of Augie's height wide,
  tilted 9 degrees, on the water's surface), `StageLook.props`; `look-layer.ts drawProps` (over the plate, under the
  figures and the water, its waterline three quarters down the picture, so the water's tint covers the sunk quarter;
  `probe().props`); `draw/stage-props.ts` (the stand-in: a bottle-green fedora, black band, read off Dunne's suit on
  `char.dunne.idle`, `standin-inks.ts dunneGreen`); `catalog.ts STAGE_PROPS` (row `fx/dunnes_hat`, act 2; catalog 773
  keys, 97 drawn); `resolve.ts` draws an `fx` row from it. Art tables: `acts.ts OVERLAYS.dunnes_hat` (act 2, a job for
  the art run: frame and subject), `Overlay.act`, the job in its act's core. Test `acts-look.test.ts` "Dunne's hat" (on
  the water at each level, by the wheel, left of Augie's spots; on no other plate; drawn until painted). No words, no
  content change. Art check: the base's 7 faults, no new one.

- C1's flag surfaces, read with story's names in: the Ball's step tile names its exhibits under the pointer by name
  (probe at the Ball's start holding five: "A brass lamp pin", "Mr. Ashworth's letter", "Sorkin's pawn tickets", "Big
  Sal's ledger page"; cap 3 of the exhibits, the pin its own start); `chips.spec.ts` "names the exhibits" now holds Big
  Sal's page and checks every name is a flag's name, never an id. A lead card's marks and the Casebook print each flag's
  meaning, a sentence said to you ("You tore Ida's page out of Big Sal's ledger." is the Casebook's line for sal_page,
  BUILD-WORDS section 3's C1 row). Story's offer (the name in the Casebook) declined: the Casebook is the record of what
  you learned, in sentences; the name stands where a thing is held (the tile). The receipt prints no flag (`Reward.tsx`
  drops flag parts). The live region's lines read core's text, which names a named flag ("gain Sorkin's pawn tickets").
- 07:58 to 08:55, the frames record (frames lock, two workers): ok in 2,211 s, 306 frames cover 591 of 614 items, 0
  needed missing, 64 place frames; every new item covered (Dot out in each form, first turn and later; the Ball with
  Ashworth's line; the ending's five pictures, both last images).
- The look (browser lock, port 4872, `look/shoot.ts` in scratch: frames by tags at 1024 and 1440 through the hooks):
  - The ending through the player (`cutscene.spec.ts`'s shots, 1024): the Ledger's type on its bands; the court line
    by Augie's bust; "What's it say?" by Ida's, "Nothing now, Ma." by Dot's; no names announced.
  - Dot out: x 0.04 reads right in the Vault, the Roofs' beat 2 and the Cage; wrong in the Roofs' last beat (Augie's
    lunge for the fire escape covers her): the number to story (Asks 4), which story built at 08:56 (`{ x: 0.3, lift:
    0.15 }`). That moved the content, so the frames are recorded again (08:59).
  - The Ball: Ashworth's face in his line's disc is cut from the lectern figure, his face whole (`ashworth-face-1440.png`).
  - Sluice Gate Nine: the hat at x 0.06 lay under Augie's back foot as he lunges for the wheel (0.14) and behind his
    coat at the water's high levels (Close the gate at 0.12): moved to x 0.025, 0.17 of his height, clear of both
    (test bound: its right edge left of 0.055). Each Diver's chip showed a shield 12 over the Diver, as if he gained it;
    only the tooltip said Hale: the chip now wears Hale's face (`faces: [mayor_hale]`), as the water's chips wear the
    kinds they hurt. Hale's Block itself shows in the first record's beat-1 frame (run/mid/regular/1056059/362: Hale
    12, the Diver 0). Both looked at again after the new record (below).
- 08:59 to 09:40, the frames record again (story's Roofs change): ok in 2,415 s, 306 frames cover 591 of 614 items, 0
  needed missing, 64 place frames; its content hash is the content's now (153cb73587dac0ba).
- The look again (`look/after*` in scratch, 1024 and 1440): the Roofs' last beat stands Dot a step upstage on the roof
  at x 0.3, clear of Augie's lunge and his book pose and short of the Ragpicker: right. Sluice Gate Nine: each Diver's
  chip is a shield, Hale's face and 12; Hale shows 12 Block by his bar after their turn
  (run/mid/regular/1056059/362); the hat floats at the gate's foot at low water, clear of Augie; at the highest water
  (meter 3, Close the gate) the surface reaches Augie's head in his lunge and the hat floats against his own hat's
  brim (`after2/hat-zoom-m3.png`): kept, a stand-in; the art run paints it into the plate.
- `pnpm gfx --workers 2` (browser lock; port 4883: 4871 is held by another worktree's play server, pid 29137, not
  mine, left alone; 1,239 s): typecheck ok; client unit tests ok (32.5 s; on a first run with port 4871 taken,
  `stage.test.ts` timed out under load and passed alone in 2.4 s); build ok; facts ok (408 frames at 5 sizes, 2,040
  pages, 0 mismatches, 22 of 22 plants); drawn 21 passed (the ending's pictures through the player among them); frames
  FAILED: 408 frames, 852 pictures, 22 failing, every one the base's classes at this record's ids, none of this wave's
  screens:
  - words at rest over the budget: Ashworth's Mirrors, 31 (run/expert/regular/1056010/478, 4 sizes); the house's beat
    3, 32 (run/mid/regular/1056038/934); the case file, 103 over 90 (run/newcomer/regular/1056087/436#file);
  - a face covered: Augie over a told figure in Act 3's coal cellar (run/expert/regular/1056003/424); a room's or an
    arrival chip over a face (the Goon in the wine cellar, run/expert/regular/1056031/51; a Guest from Below at the
    house, run/mid/hard/1056024/564 at 1280); a pour chip over the Bouncer's face at the Bag Man
    (run/newcomer/regular/1056017/487, 4 sizes);
  - the line's tail off the pickpocket's face at the school (run/expert/hard/1056024/103, 4 sizes);
  - skin A's «+15» at 2.33 to 1 (run/greedy/regular/1056115/184-A);
  - a crowded row, chips touching and by-then marks 12.6 to 16.5 px (the Lamplighter's Round,
    run/mid/regular/1056038/789, 4 sizes).
  `gfx/known.ts` (guarded, the integrator's for item 6) prints 40 entries "not seen in any frame"
  (`known-not-seen.txt` in scratch): keyed by the old record's ids.
- `pnpm gfx:input --workers 2` (port 4883, 162 s): build ok; the resize sweep FAILED on 2 of 14 screens, its 3 plants
  caught: the map (two jumps of the pin «Twelve Dollars and a Watch», 73 and 81 px where the window explains 48 and
  51: wave c's class, `separate()` parting the pins round the signs) and the fight, a new frame with this record (the
  Ball's beat 2, run/greedy/regular/1056178/369, the record's first three-enemy turn start): the masked guest's chips
  (Strikes 7, Grit +2) step 50 to 56 px where the window explains 48 to 49, at 1254 to 1280 and 1353 to 1367 wide. No
  chip this wave changed (the named Block chip is the Divers'); the row's layout stepping at a size, as the map's pins
  do. Listed (`loops/resize.ts` guarded). The sweep stops the specs' lane, so the specs ran on their own (below).
- K7's Room 9 check: `Room9.tsx` as W10 has it (no heading, «ROOM 9, FOURTH PRECINCT» set in code in the panel's
  corner, one thing on the table a scene, Strand's face beside his line); `room9.test.ts` passes (2 of 2).
- W13 inventory (`w13/inventory.ts` in scratch, its output `w13/inventory.txt`): every picture BUILD-WORDS section 4
  lists under Act 1 and under "Act 3, the ending and Room 9", by the keys the game shows it by. Painted in final/B: all
  but the lines below. Drawn by the client: the first fight's demonstration (`encounter/Demo.tsx`), the ending's Ledger
  type (`Ledger.tsx`), Room 9's corner (`Room9.tsx`). Missing:
  - `close.peacoat` (his portrait holding his jaw): no key and no file; Twelve Dollars and a Watch's close has no
    picture (its receipt heads with `bust/peacoat`). Key for the art run: `close/peacoat` (proposed).
  - «THE HARROW LEDGER» on the paper at the mat (`new:office-arrival-paper:masthead`): set nowhere. The cobbler's
    arrival shows his frosted figure at the glass and no paper; `office.prop.paper` is painted with a blank masthead
    band (793 x 512; the band's quad, measured: (80, 182), (565, 60), (615, 132), (128, 255)) and opens on no day.
    Needs story's arrival to show the paper (`shows.prop: "paper"`) and a W11 box; not built here (listed).
  - The League's banner «THE CIVIC IMPROVEMENT LEAGUE» (`new:the-ball:banner`): the Ball's plate, `panel.ball` and
    `close.ball` paint no banner (wave c's reading, unchanged); listed for the art run.
  - `panel.end.windows`: painted, shown nowhere (the ending's slots, the words table's "court line and front page",
    do not name it).
  - Not checked by file: the Lamplighter's League livery (a repaint of `char.lamplighter.*`; the file exists) and
    "Ashworth pointing at the empty window" at the house (no key; Ashworth stands on his boss poses).
  - The study of mirrors is Act 1's study painting graded for Act 3, with the mirror's overlay (content `studyLit`); the
    gate is `bg/act/3`.

## Asks

To story:

1. **The words tools' run** (no string of screen's changed; keys moved): `packages/client/src/run/Over.tsx` (K7 took
   `EndingPanels` out: every key after line 54 moved up, `:113` to `:58` and so on; the strings are the same);
   `packages/client/src/encounter/chips.ts` (a comment line at 178: the keys from `:179` moved down one).
2. **A new string** (engine's ask 7, built): `packages/client/src/encounter/chips.ts:180:3`, the Block chip's line for a
   named target, `Gives ${p.name} ${p.amount} Block.` ("Gives Mayor Hale 12 Block." on each Diver's Stand Between at
   Sluice Gate Nine); "Gives the enemy on its left ${n} Block." moves from `:179:3` to `:180:4`. Engine wrote the
   words; enter them with its reason (ruling 10: the move gives Hale the Block wherever the Diver stands). Test:
   `chips.test.ts` "a Block given to someone by name" (fails on the base's chip: "the enemy on its left").
3. FYI, not asked: `story.one-face-one-person` now reads the old miner as having no painting of his own (Log, C12). The
   one remedy outside the guarded files is his content id `old_sandhog` becoming `old_miner` (`act2/people.ts:18`), which
   the split ruled out of C12; it stays listed for the maintainer unless you choose it, and then tell me: the client's
   `FIGURE_FILE` and `POSE_OF.old_miner` go with it.

4. **Dot's mark** (your ask; looked at in the new record at 1024 and 1440, `look/dot/` in scratch): x 0.04 reads right
   in the Vault (beats 2 to 4: she stands clear at the left, behind Augie at 0.3), the Roofs' beat 2 (mirrored, Augie
   at 0.3) and the Cage (beat 3, Augie at 0.12; beat 4, Augie lunging at 0.16 for the rag chute, close but clear). It
   reads wrong in the Roofs' last beat: on *Down the fire escape* Augie lunges left at 0.08 and his figure covers hers
   from 0 to about 0.16 (only her head shows over his shoulder; her name plate lies across his feet: frame
   run/newcomer/regular/1056017/246). In that beat he also works *The book on his wrist* at 0.2 facing right, so no
   mark left of both spots is clear. The number: in the Roofs' last beat alone, `people: [{ who: DOT, at: { x: 0.3,
   lift: 0.15 } }]`, a step upstage, right of both of his spots (his lunge ends about 0.16, the book pose about 0.25)
   and short of the Ragpicker (about 0.55): behind him as he goes for the escape, back on the roof as he reads the
   book. A content change: tell me when it is in, and I record the frames again and look.

5. **The words tools' run again** (09:00): `encounter/chips.ts`'s Block chip now carries the named target's face (Hale's
   on each Diver's 12), and its comment grew to two lines: every key from `:180` moves down one (the new line is
   `:181:3`, "Gives the enemy on its left" `:181:4`). No string changed.

To engine:

1. Story's Roofs change (the Ragman's last beat, `act1/spine.ts`, 08:56) moved the content hash after your trace
   started (08:15, your notes): that record is on the old content. My frames record runs again from 08:59 on the new.

Story's notes: 1 and 2 done (the five words checks pass, rekey plans nothing; `chips.ts:180:3` entered in chrome); 3
not chosen (listed for the maintainer); 4 built (08:56); 5 done (09:10: the chip's line is `chips.ts:181:3`).

Asked of screen, and done here: engine's 1 (the chip's named Block) and 3 (Sluice Gate Nine's chip and Hale's Block in a
frame, below); story's Dot mark and the flag surfaces (Log; the mark below).


## For the maintainer (guarded files, none edited)

- `story.one-face-one-person` reads the game wrongly in these places (its print after this wave: 9 faults with and
  without the art on disk):
  - The old miner: `story.no-own-picture`. `packages/lint/src/story/content.ts:191` counts a picture as a person's own
    only when its file is `person.<id>`, and `harness/checks/story/run.ts:111` passes every person row with no `owner`.
    His own row `person/old_sandhog` shows `person.old_miner` (`cast.ts FIGURE_FILE`). The check would need a person
    row's file read as that row's person's own (run.ts: `owner: true` for a `person` row whose contentId is a content
    person), or content's person id `old_miner` (story declined: the split rules C12 with no content change).
  - Graves on `char.butler.idle` and Ashworth's Reflection on `char.ashworth.idle` (wave c's rulings 11 and 12): one
    man each. The check would need the client's alias table (`catalog.ts ART_OF`: `graves: "butler"`,
    `ashworths_reflection: "ashworth"`) read as one figure under two kind ids, the Reflection the same figure silvered.
  - Fritz Haller, Stanley Kowalczyk, Leon Hatch on the Mugger, the Pickpocket, the Mack: the client draws each on his
    own `char.debtor_*` whatever kind shows him (`client/src/shared/assets/resolve.ts:173`; `one-face.test.ts` holds
    it); `harness/checks/story/run.ts:73-78` gives every client face kind `debtor` and `content.ts:115` matches a face
    by kind.
  - Dot's six looks: five are poses of her own figure (W13); `cast.ts POSE_OF` now says whose pose each alternate
    figure is. The check would read a pose as the person's look (as `content.ts:201` does for a Debtor's face).
  - Benny Lusk (a person drawn as the fighter he is) and `pale_crawler_act2` (an alias): as the split lists them.
- `loops/resize.ts:165` reads `[data-ending-panel]` for its view string; the ending has no such mark since K7 (it plays
  in the cutscene player: `[data-cutscene="ending"]` with `data-panel` and `data-panel-id`), so the sweep's view reads
  "" on the ending's pictures. Harmless while the sweep holds the clock; the client's own `gfx/resize.ts` reads
  `[data-cutscene]`.
- `gfx/input/notes.spec.ts:129` "a three-enemy fight's notes stand over none of its things" fails at 1024 (alone too;
  1440 and 1920 pass): the step note stands over the tell's row («2 Lamplighters and 1 Masked Guest come in») on this
  record's first three-enemy turn start, the Ball's beat 2 (run/greedy/regular/1056178/369). The base's
  note-placement class at a new frame (wave c met it on the map); no note or placement code changed in this wave.
- `gfx/known.ts` (item 6, the integrator's): 40 entries print "not seen in any frame" (`known-not-seen.txt`); the
  frames failing are listed above, each by its id in this record.

## The part's end (section 0 item 11)

### What screen built, and what a player meets

- K7: a won run's ending plays through the cutscene player, from the blow that wins: the Ledger with «THE HARROW
  LEDGER», «ASHWORTH TRUST CLOSES ITS DOORS», «ALDERMAN ASHWORTH MISSING» set on its bands; the court with Augie's line
  by his bust; the doorstep with "What's it say?" by Ida's and "Nothing now, Ma." by Dot's; the last image (alone with
  joe_put_down). A press goes on, the hold is the intro's pace (3 s or the words' time), Esc ends it on the account. No
  string added or changed. Room 9 as W10 has it (checked). Files: `shared/app/seam.ts`, `shared/app/store.ts`,
  `run/Seam.tsx`, `run/Over.tsx`, `run/Ledger.tsx` (comment), `shared/hooks/fixtures.ts`, `shared/hooks/test-hooks.ts`,
  `gfx/resize.ts`, `gfx/drawn/acts.spec.ts`, `gfx/input/her-mark.spec.ts`, `gfx/input/cutscene.spec.ts`,
  `test/run/ending.test.ts` (new), `test/encounter/helpers.ts`, `test/run/her-mark.test.ts`.
- K8: checked (the specs and the test pass; below).
- Item 1: Ashworth's face beside his lines at the Ball is cut from his lectern figure; `person/ashworth` is no row.
  Files: `shared/assets/heads.ts`, `shared/ui/Face.tsx`, `assets/cast.ts`, `shared/assets/catalog.ts`, `assets/busts.ts`,
  `catalog.gen.ts`, `test/shared/person-face.test.ts`, `games/four-dollars/art/{rows,tables,art.test}.ts`.
- C12: Gorski keeps no figure of his own (his face is his bust; he stands in the rally's chair); the old miner's own
  row is the old miner's painting. Files: as item 1's, `run/hub/District.tsx` (KEEPER exported),
  `test/assets/one-face.test.ts` (new), `test/assets/catalog.test.ts`.
- Item 5, Dunne's hat: a bottle-green hat floats on the water at the gate's foot at Sluice Gate Nine, rising and
  falling with it. Files: `stage/look.ts`, `stage/look-layer.ts`, `shared/assets/draw/stage-props.ts` (new),
  `shared/assets/catalog.ts`, `shared/assets/resolve.ts`, `shared/theme/standin-inks.ts`, `catalog.gen.ts`,
  `games/four-dollars/art/acts.ts` (the job), `test/stage/acts-look.test.ts`.
- Engine's ask (the Diver): each Diver's Stand Between chip is a shield, Hale's face and 12, "Gives Mayor Hale 12
  Block." under the pointer. Files: `encounter/chips.ts`, `test/encounter/chips.test.ts`.
- C1's look: Dot out behind Augie in each boss form (the Roofs' last beat a step upstage at x 0.3, story's build of
  screen's number); the Ball's tile names its exhibits, Big Sal's ledger page among them (`gfx/input/chips.spec.ts`);
  the Casebook and a lead's marks keep the meanings.
- Frames: tags `stands:<figure>`, `line:<who>`; targets for Dot out, the Ball's line; the ending's place frames
  (`cutscene:ending`, `panel:<n>`, `ending:<picture>`). Files: `packages/sim/src/frames.ts`,
  `packages/sim/test/frames.test.ts`, `loops/frames.ts`, `loops/README.md`. The record: `loops/frames.jsonl` (ignored
  by git), content 153cb73587dac0ba.
- A spec's frame choice under the new record: `gfx/input/hub.spec.ts` "the close card types its speech" searches every
  office that tells a close (the record's three close frames have no words).

### The checks, as the documents word them

- K7, a client test that fails on today's ending: `test/run/ending.test.ts`, passed; on the base's four files, 2 of 2
  failed. `gfx/input/cutscene.spec.ts` (every ending panel's lines in two rows or fewer at 1024, Esc ends it): passed
  (3 of 3). Frames `screen:cutscene` `cutscene:ending` `panel:<n>`, both last images: recorded (5) and drawn at every
  size, none failing. `room9.test.ts`: passed (2 of 2); Room 9's frames: none failing.
- K8: `gfx/input/her-mark.spec.ts` the blotter in each act (`:91`, three tests): passed; `test/run/her-mark.test.ts`
  "lays Ida's paper on the blotter in Acts 1 and 2, and a bare blotter in Act 3": passed.
- Item 1 and C12: `one-face.test.ts` passed (4 of 4; on the base's tables, the three people's faults: failed);
  `catalog.test.ts` passed; `person-face.test.ts` passed (3 of 3; the lectern case fails on the base's files);
  `story.one-face-one-person` with and without the art: 9 faults each, the three two-looks gone, one new
  `story.no-own-picture` (the old miner; the reader, above).
- The art tables' tests: passed (81 of 81). `pnpm yard art check --game four-dollars`: FAIL on coverage's 7 keys,
  the base's 7; no new fault.
- Item 5: `acts-look.test.ts` "Dunne's hat": passed; looked at in frames.
- The client's unit tests: passed (in `pnpm gfx`, 32.5 s); `cutscene.spec.ts` and `her-mark.spec.ts`: passed.
- sim `frames.test.ts`: passed (7 of 7). `pnpm game:frames --workers 2`: ok (2,415 s, 0 needed missing).
- `pnpm gfx --workers 2`: FAILED, the frames pass's 22 pictures, all the base's classes (above); typecheck, unit tests,
  build, facts and drawn passed.
- `pnpm gfx:input --workers 2`: FAILED, the resize sweep on the map (the base's class) and the fight (a new frame, the
  row stepping at a size; listed); the specs on their own: 250 passed, 2 failed, 2 skipped (the base's skips): the close
  card's frame choice (fixed, passed alone) and the three-enemy notes at 1024 (the base's note-placement class, listed).
- Guarded story tests (`harness/checks/story/test`): 50 passed, 1 skipped; no pinned reading moved.

### Lines written under VOICE.md

None. No string a player reads was added or changed by screen except the Diver chip's line, whose words engine wrote
and story entered (`chips.ts:181:3`, «Gives {p.name} {p.amount} Block.»).

### Pictures and stand-ins for the art run

- `fx/dunnes_hat` (new key): Dunne's green hat on the water by Sluice Gate Nine's valve wheel, drawn in code
  (`draw/stage-props.ts`); an art job with its prompt (`art/acts.ts OVERLAYS.dunnes_hat`, Act 2's core). Better still,
  painted into `bg/case/sluice_gate_nine` by the wheel's rim, at the water's line.
- `bust/ashworth`: still unpainted; his face is cut from `person.ashworth_lectern` meanwhile.
- `close/peacoat` (proposed key): the Peacoat's close, his portrait holding his jaw; nothing shows it.
- The League's banner «THE CIVIC IMPROVEMENT LEAGUE» needs a blank banner on the Ball's plate, `panel.ball` and
  `close.ball` (wave c's listing, standing).
- `office.prop.paper`'s masthead (set in code once the cobbler's arrival shows the paper: the quad above).
- Retired as one person's second look (files kept in final/B, painted no more): `person.ashworth`, `person.chairman`,
  `person.old_sandhog`.
- No image was generated.

### Numbers for the tuning wave

None measured or moved by screen. No number of the game moved to make a unit of screen's pass.

### Guarded checks that read the game wrongly

As "For the maintainer" above: `packages/lint/src/story/content.ts:191` and `harness/checks/story/run.ts:111` (the old
miner), `run.ts:73-78` and `content.ts:115` (Haller, Stanley, Leon Hatch), the alias and pose readings (Graves, the
Reflection, Dot, Benny Lusk, the Pale Crawler), `loops/resize.ts:165` (`[data-ending-panel]`).

### For the integrator's first screen: pictures a run shows that the story documents say should look otherwise

- Sluice Gate Nine: Dunne's hat is a code-drawn stand-in at the gate's foot, small; at the highest water it floats
  against Augie's own hat as he closes the gate.
- The Ball: no League banner on its plate, panel or close (BUILD-WORDS section 4).
- Ashworth's face beside his lines is a disc cut from his lectern figure, not a painted bust.
- The Peacoat's close shows no picture of him holding his jaw.
- The cobbler's arrival shows no paper with «THE HARROW LEDGER»; that masthead stands only on the ending's Ledger.
- Graves is drawn on Act 1's butler's paintings and the Reflection on Ashworth's, silvered (the rulings' one man each);
  Graves has no fall of his own (wave c's listing).
- Not met that the documents name: `panel.end.windows` (painted, in no ending slot); "Ashworth pointing at the empty
  window" (no picture).
- Met as the documents say, this wave: the ending through the player with each face; Dot out behind Augie in every
  boss form; one look each for Ashworth, Gorski and the old miner; Hale's Block from both Divers, his face on their
  chips; Big Sal's ledger page named among the Ball's exhibits.
