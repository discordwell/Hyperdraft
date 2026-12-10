# Words build: the join

The goal: the owner plays Act 1 of Her Mark in the new words, fewer of them, said by the people in the picture, a face
beside every line, and no screen whose only work was to carry text. This run joined the three screen builders' branches
on `yard-words-build`, brought the words table and the game equal again, set the words the pictures leave blank (W11),
wired the painted pictures (W13), ran the loops, built the play copy and wrote down Act 1 as the built game shows it.
Working notes: `words-build.join.md`. The earlier report on this branch (the merge, W1, W2) is `words-build-apply.md`.

## The merge

- `yard-wb-1` (W3, W4) merged with no conflict (50df13f92). `yard-wb-2` (W5, W6; c68b58feb) and `yard-wb-3` (W7 to W10;
  3b2b13139) conflicted in 25 and 20 files, each read on both sides and joined by hand:
  - **The story's types and `tell`** take W4's arrivals and office days and W6's `HandOn`, found picture and second
    speech. The chalk channel keeps W4's `shows` and W5's `bringer`; Act 3's chalk joint stays cut.
  - **The act story files** were joined by a line 3-way resolver (a hunk resolves when the two sides touch different
    lines of the base): W4's cuts (openings, whats, arrivals, captions, calls) and W6's pictures, heads, answers and
    hands. Imports take the two sides' intersection.
  - **`Close.tsx`**: a day off's picture whole with no walk home (W4), a case's found thing and speeches (W6). The store's
    close gate is W4's, and `sceneSaid` is gone.
  - **The text game's `storyText`** prints a close's speeches, then only a line said in the office.
  - **`RunBar`** keeps W10's cut deck and log tooltips and W5's Casebook line.
  - **The census walk** shows no act and no HARD on any bar. The carbon test's waiting list is empty.
  - **The first fight's showing** (W7) waits for the case's name, since W3 removed the case card's `intro`.
- **The table's generated files** (census, keys, `words.json`, WORDS.md, first-run.md) were made again, not merged by
  text. The section files merged by entry. A client key that both sides moved went back to its 4dace6558 key, so
  `rekey.ts --since 4dace6558` followed git's diff from the merge base (55 keys).
- **What the builders left me:**
  - W9's name under W5's corner: the bringer's name (the content's person, else the enemy of the same id, else the
    plate's cast name) under the lead card's corner once a profile, at 14 px.
  - The catalog, generated once more: 710 keys, no key twice.
  - `bust/road_kid` stands once, in `HUB_BUSTS`.
  - The story's empty `hazed` teasers went, with their readers.
  - The input specs that quoted W1's old words: the merged branches already follow the table (see the loops).

## The table and the game equal

At the head, `census.ts --check`, `census.ts sections --check`, `join.ts --check` and `apply.ts --check` pass. A second
`rekey.ts --dry-run` plans nothing. The table holds 2,220 entries and the census 2,909 rows.

- **Twelve cuts that waited on "a person"** were taken out by hand: the Fence's three tooltip lines, Rest's HP line,
  Study's heading and two tooltip lines, the deck strip's line, a keyword tip's «RULE n», the uncommon mark's line, and
  the Credits' music heading.
- **Still waiting:** 50 strings.
  - **W3 (3), the act names.** They show now only in the log's act line (`protocol/src/narrate.ts`, shared by every
    game; core's `ActDef.name` is required, and rule 186 says number and name). Cutting them is a core change, left open.
  - **The story build (47).** The names and lines of things the plan takes out of Acts 2 and 3.
- **W11's strings** came in by re-keying: every `new:` set string took its built key in `set-words.ts`. Two answers
  are in `notes/words-build-answers-w11.json`: the stove's X, and the Deacon's Furnace's plan line built. The panel 2
  band's five cuts were retired from `seams.words.json`.

## W11: the words set on pictures

- **`set-words.ts`** gains two tools:
  - `quadBox`: a blank measured as a quad becomes the box of its shorter sides, turned along its edges and inset.
  - `laid`: one string of the table is laid on lines and blocks whole. Every word goes once, in order, and a «·» is
    dropped where a line breaks. Each string stands once in the source, so the census reads it at one key; a string set
    twice (the letter, the stencil, the signature) is one constant.
- **Set:**
  - **Act 1's found things:** the jungle's clipping «SERGEANT SLOANE TESTIFIES AGAINST CAPTAIN»; the Alderman's letter in
    the study and at the Anchor (pen); the pier's stencil on both crates; Big Sal's ledger head in ink. Ida's row is in
    pencil on two lines, «PRUITT, IDA · ONE GIRL, ON ACCOUNT» «OCT. 1921 · WITNESS: A. SLOANE», about 20 px on screen
    at 1024 wide.
  - **Sal's card:** printed «BIG SAL» / «LOANS · TAR STREET», and «SEE SAL» pencilled.
  - **The stove's 1921 foot,** measured again at 4x between the hands and their shadows: «OCT. 1921», her «X», «Ida
    Pruitt, her mark», and «Witness: A. Sloane, Fourth Pct.».
  - **Act 2:** the pithead's sign and poster, the handbill's three bands, and the found things.
  - **Act 3:** the found things, with a printed violet ink for the Last Rally's stamp.
- **Panel 2's band is cut:** the paper is folded. The close's found box and a lead card's corner thing now draw their
  set words.
- **Not set:**
  - The cobbler's masthead: `office/glass/cobbler` is a figure blurred behind frosted glass, with no paper painted.
  - Down Number Nine's crates: no built case shows them.
  - The clerk's form on `panel/a3.clerk`: no blank is measured.
  - Act 2's Ledger line «ASHWORTH TRUST SAYS MINERS STILL OWE»: Act 2, left.
- **Checks:** `set-words.test.ts` covers the quad, the laying, the stove's foot clear of the hands, Act 1's strings as
  the table holds them, and a turned block inside its painting. `set-words.spec.ts` draws every set picture through a
  new hook (`__yard.picture`) at its play width at 1024 and 1440: each word's ink inside its blank and on the picture,
  in its face, and at 1024 at 13.5 px or more. It passes, and the photographs were looked at.
- **Exception:** Sal's card in a lead card's corner is about 110 px wide, so its set words are a thumbnail's. The card
  opens large in the office.

## The intro's faces, and the cutscene's

- Panels 2 to 4 are Ida's, each line beside her portrait. Panel 4 adds Augie's «I read her all of it but my name.»
  beside `bust/augie_paper` (first-run.new.md 8, owner-lines.md).
- `INTRO_VERSION` is 5. Its hash, 3d6f81e4edb68357, now covers a panel's second line.
- The panel is as wide as 90% of the frame allows, with room for two lines under it.
- Augie's narrated line in a cutscene stands beside his portrait (owner-lines.md, the end of Act 1).

## W13: the pictures wired

- The catalog holds every key the story names: closes, lead pictures, corners, busts, the intro's faces and the day-off
  pictures. 710 keys, 650 of them real.
- The build mounts `final/B-frozen-words3`, which is byte for byte `final/B` (712 files and the manifest).
- No screen of Act 1 shows a drawn stand-in where a picture was painted; the walk below photographs every one.
- **Dot's room's landlady mid-word** (`person/landlady_word`) stands in the first frame. The client chooses her for
  that case (`stage/scene.ts` `figureIn`), so no content hash moves, and the stage check reads her the same way.
- **Painted, not staged (open):** Mrs. Daly at the cellar stairs, Bridget at the study's door, Doc's back, the newsstand
  man counting, and Dot behind wire, bars and in the loft. Each needs a new person in content and a place measured on
  its plate. The same holds for Acts 2 and 3's people the art report lists.
- **The release pin:** `yard/games/four-dollars/release.json` still pins `B-frozen-story3`. Moving it to
  `B-frozen-words3` is the release's step, with its commit (`tests/test_pinned_art.py` holds the pair).

## The loops at the head

Every step ran on 2 workers, with one browser at a time, on ports 4921 to 4933. The art is
`final/B-frozen-words3`. Commit bd60a342a and after.

- **`pnpm typecheck`:** 27 projects clean.
- **The table:** `census.ts --check`, `census.ts sections --check`, `join.ts --check` and `apply.ts --check` pass.
- **`pnpm game --workers 2`:** 37 of 38 steps. The fast tests pass: 232 files, 4,074 tests. The red step is the story
  check tests, W12's, in a harness file this build does not touch. Its suite now throws on load:
  `harness/checks/story/run.ts:141` reads a case's `opening`, which W3 removed. At the base, 4 of its tests failed.
- **The trace gate,** recorded again (`trace.ts --write`, 738 s): 100 of 101 digests move with the content hash. With
  the digest set aside, every line is the base's: each item's outcome, act, day and action count unchanged.
- **The text digest's sample,** recorded again: its behaviour parts byte for byte the same; only the text hashes and
  lengths moved.
- **`pnpm gfx --workers 2`:**
  - The client's typecheck, unit tests and build pass.
  - Frames: 357 frames, 756 pictures, 33 failing. Every one is a class the base fails the same way: the fight's
    staging (faces under chips, rows, by-then marks, the room's and the scene's lines), 35 and 31 words at rest in two
    fights, and the case file with five leads at 120 words over 108 (wb-2 had 128 to 132 at the base; the budget is
    the case file owner's).
  - Two failures were this join's, and are fixed: the stage check read Dot's room's landlady as content names her, and
    the opening's budget was one line a panel.
  - Facts: 1,785 pages at 5 sizes, 0 mismatches, 22 of 22 plants. Drawn: 21 of 21.
- **The screen checks the harness has,** on these facts (`pnpm yard check --check <id> --runs <scratch>`): text-size,
  text-contrast, hand-veiled and clipping each pass, each having examined 1,785 pages.
- **`pnpm gfx:input --workers 2`:**
  - The resize sweep passes on 13 of 14 screens. The scry panel's labels jump 50 px at 1295 wide, as at the base; that
    stops the loop's lane.
  - The input specs, run by themselves: 232 passed, 4 skipped, 4 failed. Three are fixed: the cutscene spec now knows
    which pictures carry a line (the table: Act 1's closing speaks only on its third), the new-session spec now sees
    the landlady's mid-word figure, and the wiki link passes once the wiki is built. The fourth, the 5K window's drag,
    passes alone; it is the load. All four pass alone (20 of 20).
  - `set-words.spec.ts` covers every set picture at 1024 and 1440.
- **The played Act 1** (`e2e/act1.spec.ts`, "a won Act 1 run, every action clicked") passes: seed 10, Regular, 461
  actions from the title through the Ragman and the seam, 9.6 min. Four drifts had kept it from getting past its first
  fight, at the base as here, and are fixed in its driver:
  - the scry panel shows every card at once, so the answer is arranged by keys;
  - between cases the leads stand in the case file;
  - an elite's relics are reward offers;
  - in an overlapping hand a card is spent by its visible strip.

  The death run and the examples were not run.
- **The art:**
  - The art tests pass (tools/art 18, the game's art 81, the art check's 47).
  - `pnpm yard art check --game four-dollars` passes hue, vibrancy, busyness and consistency, and fails coverage on
    one key, `person/clerk` (Act 3's clerk has no picture of his own). The clerk was a content person at the base too.
    That is art's, Act 3.

## The build to play

The owner's copy is at `art-runs/yard-noir/review/play-build-words` in the main checkout, which git ignores. It holds
`BUILT-FROM.txt`: the commit, the art folder and the save format (schema 13, content 61529b55faba9107). The art is 650
real files from `final/B-frozen-words3`, with 0 stand-ins, and the wiki is 360 pages. To rebuild it, from `yard/` in
this worktree:

```
pnpm wiki:build
YARD_ART_OUT=<repo>/art-runs/yard-noir/final/B-frozen-words3 pnpm client:build
rm -rf <main checkout>/art-runs/yard-noir/review/play-build-words
cp -R packages/client/dist <main checkout>/art-runs/yard-noir/review/play-build-words
```

`YARD_ART_OUT` names the folder the art is copied from (`packages/client/scripts/sync-art.ts`), not where the build
goes. Pointed at the empty play folder, it would have built with stand-ins. So the build takes its art from the frozen
words folder, and `dist/` is copied into the play folder. The art folder exists only as LFS pointers until
`git lfs checkout art-runs/yard-noir/final/B-frozen-words3` fills it from the shared cache.

## Act 1 as the built game shows it

`docs/yard/noir/words/first-run.built.md`. A scratch walker took route.ts's route, the owner's seed on Hard. It opened
every screen in the built client from the route's state, with each day's end played by the client's own action. It
read each screen's drawn text and set words and took a photograph, in first-run.new.md's numbers. Every difference
from first-run.new.md and owner-lines.md is listed there with why. The ones that matter to the owner:

- The frozen first frame keeps the landlady's bubble.
- Tuesday's close is still the built line; owner-lines.md's «The Ragman taught her that.» is the story build's.
- The Ragman's opening line and Dot behind bars are the plan's, not built.
- Mrs. Daly is painted but not staged.
- The cobbler's masthead is not set.
- The boss's day plays the water tower's close as a beat, with no walk home.
- Act 1 ends on its closing cutscene and the heal before ACT TWO.

## Open, by whose

- **The story build:** Tuesday's close line, the Ragman's opening line, and Acts 2 and 3's plan lines (47 waits).
- **A core change:** the act names (3 waits).
- **W12, a harness stage:** the bible and the story checks. The suite throws on W3's removed `opening`
  (`harness/checks/story/run.ts:141`); at the base, 4 of its tests failed.
- **W13:** the six Act 1 figures above, staged with a measured place; Act 3's kit (the engine builds none yet).
- **The fight staging classes** in `pnpm gfx` (33 frames) and the scry panel's resize jump are as at the base.
- **The record notice** shows only where the page records; the walker's page does not.

## The fix: what the owner will see, and what is still open

Three lookers played the join's build: cold (`words-build-look-cold.md`), with the owner's pages beside the screen
(`words-build-look-words.md`) and for the screens (`words-build-look-screen.md`); their notes are committed with them,
their shots are not. The fixer took every finding on `yard-words-build`. Working notes: `words-build.fix.md`.

### What the owner will see

Worst first, as the lookers ranked what they found.

- **Tooltips say one plain sentence.**
  - A word on a card, a relic or an intent shows the glossary's sentence, the wiki's own hover, and never the numbered
    rules: no "(rule 21)", no "Both cards included". A foe's panel no longer prints "(rule N)".
  - A step's tile says what it asks and what filling it does. The tray draws which steps are open together and which
    wait. A Defeat step says "Beat the Peacoat."
  - An intent's hit says "5 damage to you, less your Block."
  - Shaken is a third less everywhere. The hit's math said 25%: a bug, now tested against the glossary.
  - The Paired badge no longer points at a "Paired:" text the card lacks.
  - The fist on Sorkin's room says the Ragman hears of it if the case is closed by fighting.
- **No serial numbers.**
  - The Ragman is "The Ragman" and Big Sal "Big Sal", on the plates, in the tooltips and in the log. A foe is numbered
    only beside another of its name.
  - "Press for its moves and its wiki page." shows until the profile has pressed a foe once.
  - The log's headings are said as a player says them, with no "#10". Its act line is "ACT TWO.": Her Mark's words
    drop the act names the table cuts.
- **The premise holds.**
  - Each intro panel holds long enough to read its words aloud: Ida's third panel about 11 s. A click still moves on,
    and the paintings are fetched during the freeze and the black.
  - The notebook opens on Ida's three lines and Augie's, every run.
  - Act 1's card shows on every run, not only the first.
- **One face per lead, and the lines the owner was sent.**
  - The pin, the lead card and a close's pin show the same face: whoever brought the lead.
  - A close's lead-in goes only on its speaker's own lead. The Fire Bell is the neighbor's shout, and Sorkin's card is
    the landlady's "Here's one for nothing." The Water Tower is the boy from Tuesday's fire, with "Old Tuesday sent
    me."
  - Tuesday's close is "The Ragman taught her that. ..." over Dot's tin and the clipping.
  - Every boss form opens on the Ragman's "Come about a debt, Mr. Sloane? You know this one. You witnessed it, at my
    stove." Dot is staged behind his bars, his wire or in the last pigeon loft. In the vault he speaks from the dark at
    the back, where he waits until the noise brings him down. The vault's forecast names the vault, not the loft.
  - The desk sergeant and the brakeman stand in the picture where they speak.
  - Act 2's opening sets Ida's and Dot's lines beside their faces, as Augie's stands beside his.
- **One name per case.** The run names a case by the lead it followed, as the table's rule says: The Fire Bell over the
  fight's first frame, on the band, the receipt, the summary, the calendar and the log.
- **The office's arrivals read.** The telephone, the face at the glass, the note, the paper, the tag and the chalk each
  name their lead under the pointer. A press turns up that lead's card on the map.
- **Smaller things.**
  - The map's shop sign says SHOP. Its tooltip says buying something or taking out a card takes the day.
  - The padlock says "Follow a lead from the map first."
  - The pawnbroker's empty quote marks are gone.
  - The log keeps its ✕ in sight, and a press outside it closes it.
  - The notes keep off the case's tiles. The day-off note and the last-day note now show.
  - A lead card with no speech gives its room to its picture.
  - A fight with nothing learned yet has no Casebook button.
  - The new-run buttons stay where they were on a second visit.
  - The Peacoat's and Big Sal's faces fill their discs.
  - A figure waiting for its wave is kept clear of a bystander (Sorkin).
  - A day off's picture goes on to the office by itself.
  - "It goes into your deck." and "at elite odds" are gone, and a lead says "1 more day".
  - The two lead lines that went stale on the board are cut: "It's Friday." and "an hour ago".
- **owner-lines.md** shows day 12 as staged and lists every line other runs meet, each with who says it.
  `first-run.new.md` 50 holds Tuesday's close as built.

### Findings that stand, and why

- **The pencil notes stay** (the screen looker's first finding). VOICE.md, what each screen carries: "Pencil notes |
  Once a profile, one plain sentence each". Rule 7's own right examples are "Close the case before this fills." and
  "This one goes cold after today."; "Both pins lead to the same case" is BUILD-WORDS W8's. They no longer cover the
  tiles they teach.
- **A step's on-fill sentence** ("every Debtor flees, the Ragman's Call Another Debtor becomes Two Hooks"; "the Scene
  does “Flames: 8 damage to you” instead of ...") is core's rules text of the step's effect. BUILD-WORDS 0: "Rules text
  is not in the table. Card, relic, status and intent text stays as BRIEF.md 5.4 and the rules have it." The same holds
  for the relic plates' paragraphs, Marked Bill's four keywords and "The Floor gives you 2 wilds"; the Floor now
  explains itself under the pointer.
- **Lines a cold reader would not say** (Sorkin's close, the newsstand man's, Doc's three clues, the Peacoat's card, the
  maid's, the desk sergeant's) are the table's, read under VOICE.md. Sorkin's close is the one owner-lines.md sent the
  owner; the rest are now listed there for him to word.
- **The clipping, the man in gray and the charity's silver are not explained in words.** VOICE rule 6: "Nobody says
  what the picture shows, and nothing is planted for a later act."
- **Big Sal's and the Packard's cards have no line.** VOICE, the lead card: "one short speech by whoever brought it;
  none when the title says it".
- **Rest's look with REST and BACK.** The owner, 2026-12-06: a day off is looked at before it is taken.
- **Room 9's one line and GO ON; a summary that names no killer.** W10's screens: the summary is the run's account, and
  AGAIN, FROM THE TOP is the owner's (BRIEF 5.17).
- **The frozen grey first frame before the intro.** Story v3 7.1: the black that opens every run is the owner's (BRIEF
  5.17).
- **"End without spending? Your hand is discarded."** A guard before a hand is thrown away, in the game's own words.
- **The boss on day 12 with no office before it.** Rule 185's calendar marks the day, and the Ragman's line now opens
  the fight.
- **Period names on plates and steps** (Mack, Yard Bull, Not a bull). VOICE rule 4 and the owner: "Period talk is
  fine."
- **Two informants with one face.** The cobbler carries the building's messages up the stairs (the read-through).
- **A foe's tooltip under a resting pointer as a fight opens.** It is the hover, and it goes when the pointer moves.
- **"Sorkin's pawn tickets" in the Casebook.** An exhibit named as a thing (the table's editor, F7); its log line now
  keeps its stop.

### For a painter, in the painter's words

- **The road kid** in the jungle: "a boy off the rails, cap and bindle, never the green-coat pickpocket with the
  watch." He wears the stock Pickpocket figure.
- **Lottie** at the burning house's window in the fight: "Lottie at the sill in the smoke, coughing, as Find her
  opens." The step fills on a girl the picture never shows.
- **The water tower's close when the mark was not copied**: "the chalk door by matchlight, Augie's notebook shut." The
  close shows the copy whether or not the optional step filled.
- **Closes with no found thing**: Ninth Street ("the newsstand man counting his money back"), Night Court by its steps
  ("June turning on the courthouse steps"), and Sorkin's ("his tickets on their spike").
- **Room 9's speaker**: "Strand in his chair, squaring the statement." His line is now said over an empty chair.
- **Dot's train schedule** on her room's close: "legible rows, one westbound line underlined." It reads as grey bars;
  a blank measured for W11 would do as well.
- **The title picture** ends short of the window at 1024 and 1440, leaving a dark band under it.

### Still open, worst first

- **The log's other words.** The table's twenty rewrites of the log (`protocol/src/narrate.ts` and `core/src/observe.ts`:
  "1 spent symbol lost: no step could take it.", "+15 gold, 129 in all.", "The rival's meter: N.", "The picture
  changes." and the rest) are lines every game's log shares. Each waits on a game's own word for it, as `actNames`
  now gives the act line; the apply tool leaves them by design. The ids and the act's name are fixed.
- **The wiki** (`packages/wiki`, shared by every game's wiki): its case pages still cite rule numbers, print flag ids
  ("set tuesday_taught") and role words ("Pickpocket (shown as the road kid)"). Only the Hot tip's old line is fixed,
  in its glossary sentence.
- **The fight's crowded corners**, each a base class at the join: the lethal end turn's table covers the third foe's
  HP at 1024; a hand of six cuts its cards' text; a selected card's PLAY and SPEND stand over the next card; the scry
  panel hides the spend hint.
- **A pin's dots and its card's.** The pin draws at most 6 days and the card all of them, so the Jungle's pin showed 6
  and its card 8 (`CityMap.tsx` PinTag). The Cigar Box's 5 against 4 was not reproduced.
- **The day-12 staging** was placed by eye on three plates: Dot in the vault's left corner beside the waiting Ragman,
  behind the cage's wire, in the last pigeon loft. The graphics loop's face checks pass on every boss frame and the
  three first frames were looked at; in the cage's reverse shot Augie works the wire where she stood, so she is not
  drawn there. How it reads at play size is the owner's first look at it.

### The loops at the fix's head

Every step on 2 workers, one browser at a time, ports 4831 (the graphics loop's), 4927 and 4318's override.

- **`pnpm typecheck`:** 27 projects clean.
- **The table:** `census.ts --check`, `census.ts sections --check`, `join.ts --check` and `apply.ts --check` pass; a
  second `rekey.ts --dry-run` plans nothing. 2,219 entries, 2,908 census rows. The words tools' tests: 72 pass.
- **Frames and the trace,** recorded again for the content the fix changed (Dot staged, the Ragman's line, the desk
  sergeant and the brakeman in their pictures, the vault's room named): `pnpm game:frames` 2,138 s; `trace.ts --write`
  544.7 s. Against the join's record, 100 of 101 digests move and, the digest set aside, every line is the same: each
  item's outcome, act, day and action count. The text digest's sample: its behaviour parts the same.
- **`pnpm game --workers 2`:** 37 of 38 steps. The red one is the story check tests (W12's harness stage), as at the
  join.
- **`pnpm gfx --workers 2`:** the client's typecheck, unit tests and build pass. Frames: 357, 756 pictures, 33 failing,
  every one a class the join's 33 had (fight staging, words at rest in two fights, the case file at 120 words). Facts:
  1,785 pages, 0 mismatches, 22 of 22 plants. Drawn passes.
- **`pnpm gfx:input --workers 2`:** the resize sweep stops on the scry panel's jump at 1295 wide, as at the join. The
  input specs by themselves: 237 passed, 4 skipped, 3 failed, each the fix's own and fixed (a tile's tooltip, Act 1's
  card on a second run, the glass arrival over the door's middle at 930 x 818); those files and the new ones again,
  55 of 55. New: `words-fix.spec.ts` (the log's ✕ and a press outside it, the shop's quote at two sizes, the notes off
  the band's tiles at two sizes) and the arrivals in `hub.spec.ts`.
- **The played Act 1** (`e2e/act1.spec.ts`, "a won Act 1 run, every action clicked"): passes, seed 10, 461 actions,
  10.3 min.

### The build to play

`art-runs/yard-noir/review/play-build-words` in the main checkout, rebuilt at 6e095002c as the join's section says
(the wiki, 360 pages; the client with `final/B-frozen-words3`, 653 real pictures, 0 stand-ins). `BUILT-FROM.txt` holds
the commit, the art and the save format: schema 13, content 6635ece7facb87e8. A save from the join's build is from
other content and starts a new run.

`first-run.built.md` was walked again on this build (the walker's 95 screens and the seam): the map's SHOP, Tuesday's
close, and the boss's first frame with the Ragman's line and Dot are brought current; every other screen reads as it
did. `owner-lines.md` shows what the game now says on the owner's route and lists the lines other runs meet.
