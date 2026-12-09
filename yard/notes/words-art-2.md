# W13, second pass: what the two checks left open (process notes)

Run 2026-12-09, branch yard-words-art, from ed693ff53. Task: (1) the ten pictures the look sent back
(yard/notes/words-art-check.md "For the painter"), blanks sized for the strings at 1024 wide; (2) the painter's
not-reached list where a picture answers it without another's decision: the landlady mid-word, Act 2 and 3 fight-scene
additions that are a figure or a prop of their own, the name plates' portraits under the period names; (3) the chalk
boy's portrait against the jungle's enemy ("the road kid"). Also: the four falls off their baseline, the freeze, the
report (yard/notes/words-art-report.md).

## Progress
- Read worker.md, words-art-check.md, words-art-report.md, words-art.md (the last painter's process), BUILD-WORDS §4.
- The table with the owner's rulings is on origin/yard-words (e0fc0fcd8 and on), not on this branch (cut before it):
  strings are read from `git show origin/yard-words:docs/yard/noir/words/words.json`. Period names back there:
  Nightbird, Mack, Jungle Buzzard, Yard Bull, Torpedo, Flatfoot on the Take, Precinct Dick; Sandhog stays Miner;
  cards Jimmy, Sneaky Pete; relics Telephone Slug ("a slug (a blank coin) beside a pay telephone, not a bullet") and
  Sleeve Holdout ("the rig up a coat sleeve holding a card") (yard-words chrome.pictures.md).
- The jungle's enemy plated "the road kid" is a Pickpocket (content-noir act1/spine.ts:184, street.ts:321).
- Baseline art check (`pnpm yard art check --game four-dollars`, before any change): FAIL on consistency only, the four
  falls (gus 801 vs 821, peacoat 1187 vs 1190, picket_captain 896 vs 992, sandhog 766 vs 834). Each defeat final is in
  two pieces (a prop lying lower: the trowel and bricks, the red cap, the picket sign, the pick); finals.ts sets the
  whole alpha box's bottom on the baseline, the check reads the largest piece's. Across all 241 figures only these four
  differ by more than 2 rows.
- The chalk boy against the jungle's road kid (char.pickpocket): both young men in grey newsboy caps over dark hair;
  at a lead card's corner disc they could be taken for one. Repaint: bare-headed, straw-blond (people.ts, hub.ts).

## Decisions
- **A close painted again from its earlier picture** (words.ts `WordsPanel.repaint`, passed by tables.ts to
  panelPicture): keeps layout, light and the people, changes only what the check named. The earlier raw is copied to
  rejected/B as the reference (catalog/B/words2tools/stage.py `aside`), the new one painted to raw/B/staging/ and
  swapped in on a pass (`swap`), so the finals never lose a picture while a repaint is out.
- **Blank sizes** at the smallest screen: the close fills the frame (Close.tsx `fit="cover"`), so at 1024 wide a
  1672-wide painting is shown at 0.612 or more. A string's type size is measured as the check did (0.6 em a character,
  line height 1.25); the bar is 25 px in the painting (15 px on screen), and Act 1's ledger row aims at 20 px on screen.
- **Two relics under their restored names** (yard-words chrome.pictures.md, the maintainer's ruling): Sleeve Holdout
  is "the rig up a coat sleeve holding a card", and its picture was Inside Pocket's (a coat's inside pocket): painted
  again from a new brief. Telephone Slug's picture is a coin with smooth blank faces in a pay phone's cup, which is a
  slug: kept.

## Images
- x1 (12 jobs): the nine repaints from their earlier pictures (close.dots_room, sal, anchor, numbers_man, last_call,
  hill_account, stewards_report, lead.fish_trucks, the Anchor's plate), card.sneaky_pete and relic.sleeve_holdout from
  new briefs, bust.road_kid from new words. All to staging.
- x1 (18:46:42Z-18:50:42Z, 4:00): 11 ok, 1 failed (relic.sleeve_holdout: the image tool's moderation flagged the prompt
  as violence, no image; reworded). Looked at beside the earlier picture (pair.py) and the blanks measured
  (catalog/B/words2tools/blank.py: the largest clear box at any angle up to 12 degrees, type at 0.6 em and line 1.25,
  then at 1024 wide):
  - PASS close.dots_room: a short double underline under one row of the second column, a tick at its end.
  - PASS close.sal: the clean band the page's full width, 798 x 99 at -11 degrees: the row in two lines at 39 px, 24 px
    at 1024 wide (was 11 by the check's measure); the head band 663 x 147, 36 px at 1024. The hand holds the top corner.
  - PASS close.anchor: a battered brown felt hat, crushed crown, torn band; the letter 441 x 219, 21 px at 1024.
  - PASS bg.case.closing_time_at_the_anchor: 0.04% of pixels moved, all in the hat (brown, crushed, a pale band).
  - PASS close.numbers_man: the two men gone, eight larger slips; the front one 128 x 63, "417" at 31 px at 1024.
  - PASS lead.fish_trucks: the cab dark, nobody seen. PASS close.last_call: a plain ring with a lamp post in it.
  - PASS close.stewards_report: the receipt 429 x 261 flat and square (26 px at 1024), the report's head 621 x 306.
  - PASS card.sneaky_pete: 1774 x 887, the bottle on its side; at 3:1 the whole bottle, at 6:1 neck and cork.
  - PASS bust.road_kid: bare-headed, shaggy straw-blond hair, freckles, the corduroy jacket and the chalk.
  - REJECT close.hill_account (try 1): three ruled rows on a page about 400 px wide, 14 px at 1024 wide.
- Swapped in (stage.py swap); the old raws of the card and the bust moved to rejected/B with reasons.
- The finals tool now stands a fall in several pieces on its largest piece (finals.py `stand`, finals.ts
  `Figure.lift`): only the four falls have a lift (gus 34, peacoat 4, picket_captain 148, sandhog 124 source rows);
  every other figure's layout is unchanged. Tests: a layout unit test and a painted two-piece fall end to end
  (finals.test.ts), red without the change.
- x2 (from 19:00:39Z): 20 jobs: Hill Account try 2, Sleeve Holdout try 2, the boy's door-glass figure, eight name
  plates' portraits (bust/<kind>, from each kind's idle), and nine people of the fight scenes: the landlady mid-word,
  the company guard, Strand, Gorski seated, Dot at the clerk's table, Ashworth at the lectern, Dot with the ledgers,
  the forty-first, the marked man.
- Things (people.ts `thing`, tools/art/people.ts THING_FRAME and THING): a fight scene's prop of its own, staged as a
  bystander with a manifest entry: the black candle (Every Death), Hale's portrait in crepe on its easel (the Ball, his
  bust passed for the likeness), the strikebreakers' wagon with the urn (Coffee on the Picket Line). Packet B's legs
  table gains their rows and the new people's (all at a CIELAB difference of 20 or more from their bands).
- Decided: the company guard carries no rifle (a bystander holds no weapon: BYSTANDER, and the art test's word list);
  his cap, greatcoat and brass badge say guard. He was painted in x2 slate blue on the Prussian band; the table now
  says olive drab with khaki trousers (legs ΔE 54).
- x2 (19:00:39Z-19:07:23Z, 6:44): 20 ok. Looked at alone, at 96 px and in a 68 px plate disc (the plates' portraits),
  and the people beside their reference figures:
  - PASS close.hill_account try 2: the book nearer and larger, the band about 560 x 100 on the right page, the row in
    two lines at 29 px, 17.6 px at 1024. PASS relic.sleeve_holdout try 2 (an empty navy sleeve, a brass slide at the
    cuff, a blank card sliding out). PASS the boy's door-glass figure (no cap; the frosted blur shows loose light hair).
  - PASS the eight plates' portraits: Jungle Buzzard hunched over his bottle, Mack with the closed razor, Yard Bull with
    the lantern and the railroad badge, the Nightbird whistling with two fingers, Torpedo with the drum gun upright,
    the Flatfoot slipping a bill into his breast pocket by the envelope, the Precinct Dick showing his shield, the Miner
    with the lit lamp on his helmet. Each reads in a 68 px disc.
  - PASS person.landlady_word (mouth open, finger up), strand, dot_clerk, ashworth_lectern, dot_ledgers, forty_first
    (a hood with a four-paned lit window), marked_man (a yellow stroke and cross on his hat band).
  - REJECT person.company_guard (slate blue, police-like, on the Prussian band) and person.chairman_seated (looking to
    screen-right, staged on the dais at the right).
- Dot at the clerk's table looks to screen-right: kept, her table's facing set right and her place the hall's left.
- x3 (19:08:21Z-19:10:00Z, 1:39): 5 ok. PASS company_guard try 2 (olive drab, khaki, hands behind him); chairman_seated
  try 2 looks to screen-right again: kept, faced right and staged where content's later beat stands the chairman (x
  0.08, lift 0.18). PASS the black candle (a flat flame, no glow), Hale's portrait in crepe (his face from his bust;
  the crepe came plum, as packet B paints black), the strikebreakers' wagon (a two-wheeled cart with the urn; weakest:
  a cart more than a wagon's tail).
- Finals (`pnpm art:finals B`, 3:03): 32 files changed (the 13 repaints, the glass, and every pose of the four fallen
  characters, whose canvases grow below the baseline for the dropped prop and whose anchors move to the man's feet),
  20 added, manifest. Nothing else moved.
- Art check: PASS (consistency 253 figures, 0 faults; hue 25.5% red plus orange, refs 34.2%; chroma 20.7, strong 35.5%;
  busiest band 6.5%; coverage 343 keys, 0 missing). Likeness, read: bust/mack ~ bust/leon 0.702 (the Debtor Leon is
  drawn on Mack's sprite, story §10: one face by the base's design, not new here); bust/sandhog ~ bust/stevedore 0.653
  (two men: steel helmet and lamp against a flat cap, vest, hook and scar; kept); the wagon ~ char/hollow_man 0.689
  (the detector's false face on a cart). The boy's bust against the Pickpocket: 0.189.
- OCR (words2tools/ocr.py, tesseract psm 11) over the 33 new and changed finals: one token, "VAY" in lead.fish_trucks,
  the headframe's X bracing. No words.
- Tests: tools/art 59, the game's art 78, the check 47 (+12 skipped), the client's catalog 14; tsc for tools/art,
  tools/art/check and the game's art clean.
- Frozen: final/B copied whole to final/B-frozen-words2, 713 files, sha256 lists equal. Production's mount unchanged.
- Commits: 06a5d0251 (the finals fix), 63614002d (the art), pushed with 88 LFS objects.
