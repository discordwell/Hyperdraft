# Her Mark, stage 4, wave c: Act 3

Run: 2026-12-10, branch `yard-her-acts`, from c4274deea (the split note, on the trunk's 57c14f64a). This is story v3
`BUILD.md` section 5's third wave (story v2 `BUILD.md` section 6, step 4): Act 3. R5 and R4, C8 and C9, C10, K4, and
BUILD-WORDS W11 and W13 for Act 3's screens, with the eight items wave b left. Three builders wrote the units side by side
in one worktree (`her-mark-4c.split.md`; their notes are `her-mark-4c.engine.notes.md`, `.act3.notes.md`,
`.screen.notes.md`) and committed nothing, as their task texts said. The integrator sorted every changed path to its
unit and committed it, joined the parts where they met (the marks screen asked of act3, which act3 never answered; the
art tables, which no part owned), fixed what the plants and the loops found, re-recorded, and ran the loops, the story
checks and the plants (`her-mark-4c.integrate.notes.md` has the log). The game id stays `four-dollars` in every path.

At the head: Act 3 tells the new story from its seam to its end. The Ball is served on Alderman Ashworth at the lectern,
Mayor Hale's portrait in crepe beside him; the Reading Room gives the book; Graves keeps Ashworth's Mirrors; each case
shows the piece it gives; and the last boss is the Ashworth House for the kit the run carries, Ashworth stepping out of
the glass. One kind is named Mayor Hale (Act 2's), so the 2-3 seam no longer contradicts itself: Hale goes under at
Sluice Gate Nine, and the Ball is his memorial. `pnpm game` is red only on the guarded story-check readings the split
foresaw; `pnpm gfx` only on 16 pictures in classes the base already had; `pnpm gfx:input` on the base's map classes met
at the record's new office (the resize sweep's pin jump, and the map's note in the same crowded Flats); the trace's 101
items are recorded and its gate's own check is identical; `pnpm game:soak` passes six of its eight steps and fails two
on timeouts: the slow tests on the ladder's fallible-variant test, which the house made too long and which now plays
Act 1 as the ladder does (dbe692979; the file then passes alone), and the trace gate's two files on one thread, whose
work the house made longer still. The words tools pass and a second run changes nothing. 47 plants: 46 caught at once,
one missing test added.

## What landed, by unit

Commits on `yard-her-acts` after the split (c4274deea), in order. Units that share their files were never built or
tested apart and land in one commit whose message names each unit's paths: engine's R5 and R4 (core/src/content.ts,
observe.ts and run/kit.ts hold both), act3's C8, C9 and C10 (act3/spine.ts, enemies.ts, flags.ts, act2/people.ts,
acts.ts), screen's K4 and W13 (the catalog, stage/look.ts, look-layer.ts, catalog.gen.ts). Item 4 and K4 share three hub
files: item 4's commit holds their item-4 lines only (each staged as a blob built from HEAD plus its item-4 hunks).

| Unit | Commits | What a player meets |
|---|---|---|
| R5 and R4 (engine) | 49a27343b; 14d5fa73b (a plant's missing test) | A step can start with symbols from a capped group of flags or a held piece, and names what started it under the pointer. From Act 3's day 1 the run keeps a kit (Act 1's chalk carried in if either chalk step was filled); a closing case gives its find or 15 gold; an elite's piece always goes in; a thin kit is topped up as the last boss starts; a held piece quiets one of the boss's moves for the whole fight; a beat can act as it opens. The text game says all of it. |
| C8, C9, C10 with R5's and R4's content (act3; the marks, the integrator) | 3a30fee0d; 3961bf8f5 (the rite's spots after the graphics loop) | The Ball: Ashworth at the lectern says the eulogy and, as *Serve the papers* fills, "Thank you, Mr. Sloane. I'll read every word."; the papers start with one symbol for each exhibit held, up to three, and one for the lapel lamp; Hale is out of the picture, his portrait in crepe beside the floor. The Reading Room gives the book; *Read one more page* pays a second card choice. Graves (Act 1's butler) holds the Mirrors. Each pool, street and elite case shows its find. The laundry truck has its own driver; the marked man stands on the Last Car; the black candle on Every Death's counter. The Ashworth House: one step a piece along the dais, then the glass opens, the Ushers go, Ashworth steps through and says "Come in, Mr. Sloane. That one is yours."; his Reflection follows unless the chant holds it back; the chalk starts the way back out. |
| Rules' text, wiki, item 6 (engine) | 73a2d5934, 4fd4b6d39 | Rules 141 and 183 amended, 189 to 193 new, the piece clauses of 105, 107, 139; the glossary's kit and piece; three worked examples; the meter op's bible line and the wiki's stale entries true of the game. |
| R4's property (engine) | 88986b5c4 | Nothing on screen: every kit at the last boss holds the book and 2 or 3 others, over four policies, both difficulties. |
| Item 4 (screen; widened by the integrator) | 39a94df93, 34576508b, 983aa0014 | On a day with one way on (a forced lead, or the board's only lead with no day off open, or walking the beat) the office's door carries it, lit, under the case's name; no card offers a FOLLOW, every lead stays readable, the forced one ringed. |
| Item 5 and W11 for Act 3 (screen) | 3c1156e8e | With Walt home, Down Number Nine's close shows two crates drawn in code by the track with the stencil «Consigned to C. Ashworth» / «Civic Improvement League · Crown Hill». W11 set nothing new: neither Act 3 blank is painted (listed for the art run). |
| K4 and W13 for Act 3 (screen) | a6ba06339 | The run bar's four kit slots, the blotter's pieces, a lead's find on its card and pin, the receipt's find or refused 15 gold, a step's tile wearing its piece, the rite's pieces set along the dais as each step fills, the house of windows in the opened glass; Act 3's people on their paintings, Graves on the butler's, the Reflection silvered, the Forty-First waiting on his own figure. |
| Frames (screen) | 73ef82971 | Nothing: the frames' tags and targets for every surface above; the input specs make the office they check. |
| Art tables (integrator) | 5f70520b4 | Nothing: the art tables load with Ashworth as the boss. |
| Words (act3, integrator's last run) | 53ff07a1c | Every string above is the table's by key. |
| Records | 65a131e1c, 73ffaf73c (again after the rite's spots) | The trace's 101 items and the text digest's sample. |
| Notes and report | 2f259155c, and the commit that adds this note | The four parts' notes and this report. |

## The task's eight items

1. **One kind named Mayor Hale.** C10 retired Act 3's `hale` kind and `hales_shadow`: `mayor_hale` (Act 2) is the only
   kind named Mayor Hale, and no Act 3 case names either id (checked on the content). The person `hale` stays defined for
   no case; `mayor_hale`'s id and `ART_OF` alias stay (wave b's ruling 3; an optional cleanup).
2. **The Ball's opening** is story v3's row as the table words it, "Ambrose Hale gave his whole life to this city.", said
   by the person Ashworth at the lectern (`{ by: "person", person: ashworth }`). No subpoena is named anywhere in Act 3.
3. **The story checks' Act 3 findings.**
   - What stands between the seam and the first fight, on every route (Act 2 has one boss form, so one route): Sluice
     Gate Nine's close; its rewards (the boss relic, the rare card); Act 2's closing, three panels (`panel.a2.under`, the
     dawn with Walt or without, `panel.ledger`); the heal (all missing HP; 90% on Hard); the ACT THREE card; Act 3's
     opening, four panels (`panel.a3.office`, `panel.a3.carbon` with Dot's line, `panel.a3.clerk`, `panel.a3.road`), the
     carried chalk landing in the run bar's first slot as the act starts; then day 1's Ball, its name over its first
     frame, Ashworth's eulogy at the lectern, a fight from turn 1 (the Usher and the footman). This is what the plan says
     Act 3 opens on (BUILD-WORDS W3 took the office off every act's day 1). `story.seams` prints "seam 2-3: boss-close >
     rewards > closing > heal 100%/90% of missing HP > act-card > opening > case" and still lists "act 3 starts with no
     safe place before its first case" and "The Civic Improvement Ball is a forced fight between act 2's boss and the next
     safe place" (ruling 8: stands, answered by W3's note). The check and its test are not edited.
   - The optional steps: *Read one more page* pays a second card choice beside `joe_named`; *Talk Dot down* retired with
     both forms of the old boss. `story.optional-step-pays` passes: 14 optional steps on the content, pays by kind card 2,
     gold 5, heal 5, tip 2; none pays nothing.
   - The pinned readings in `harness/checks/story/test/story.test.ts` that move (not edited; listed under Open).
4. **The forced day.** Screen built `run/hub/way-on.ts` `dayWayOn`: on a day whose one action is following one lead's one
   route (rule 120's midpoint, rule 132's elite, and, the integrator's widening, the board's only lead on a day with no
   day off open), the office's door is the control: lit, the case's name where GO OUT stands, `data-way-on=<lead>`, as
   the door already takes a beat-walk day. No card in the case file or on the map carries a FOLLOW that cannot be pressed
   (`LeadCard` loses `MustFollowLine` and the disabled reason; a FOLLOW only where its key is legal); every lead keeps its
   days, pay, speech and pin, the forced one ringed; the folder tip drops its line that day; a split lead's routes stay a
   choice. The two retired strings are cut in the table. Test: `client/test/run/forced-day.test.ts` (acts 1 to 3 on rule
   120, acts 1 and 2 on rule 132, the lone lead, a day with a choice): fails on the base's files; `e2e/drive.ts` takes the
   door.
5. **Down Number Nine's hint on both closes.** The `walt_home` close lays the same table string on two crates drawn in
   code (`draw/hub.ts crateEndsSvg`, `set-words.ts WALT_HOME_CRATES`). Regression test: `client/test/run/telling.test.ts`
   "shows Down Number Nine's stencilled crates on both of its closes" (fails on the base). The stand-in's key is listed
   for the art run.
6. **The stale rule texts.** `04-cards-and-relics.md` V14 now says the meter op takes boxes off a full meter too and its
   result never happens again. `no-example.json`: 125 is a property (a chance core's reward tests check), 136 and 141 left
   it for worked examples, and 140, 142, 143, 144, 145 and 158 each say what is true of the game as built (each names the
   content that uses the rule and, where no worked example plays it, the core test that does).
7. **The hints, counted again** (the bible, `story.turn-teased`): Act 1 10, Act 2 10, Act 3 11, as wave b left them; none
   added. Act 1: the mark on Tuesday's pillar; the cellar door below that doesn't open; the chalk door with a man in it;
   the men gone, their boots left; the gray homburg chalking from a Packard; the crates of silver plate and hand mirrors;
   the drowned man with chalked palms; his clean hands; "A. Sloane, every row" and the marks past them; the man in gray
   gloves who felt it burn. Act 2: Hale in wet shoes; five tapping where four men are down; the deep shift humming with
   lamps out; the blind white thing; the black glass and the crates consigned to C. Ashworth; salt water in drowned
   miners; the family resemblance; Dunne at the open wheel with Hale standing in the water; the 1889 plate; the diving
   dress at a coal mine. Act 3: the lamp that lit itself; the things with a lit window for a face; Ashworth half through
   the mirror (its drawn line now says what `close/ball` shows; it quoted a cut close); the reading lamps; the lamp on
   Feld's landing; every mirror a moment late; the forty-first voice; Joe in the rain; the long white thing up the chute;
   the faceless thing at Tuesday's fire; the windows opening at the end.
8. **Listed only**, each under Open: Dunne's hat at the open wheel; the Diver's Block landing on the enemy at its left;
   the cobbler with no want; `gfx/known.ts`'s entries keyed by the old record's frame ids; the story reader in
   `packages/lint/src/story/content.ts`.

## The checks

Every loop on 2 workers at a load of 13 to 55 from other sessions' jobs, one browser at a time on port 4871, the art from
yard-wb's `final/B-frozen-words3`.

- **The words tools** (from `yard/`): `census.ts --check` (3,065 rows), `census.ts sections --check`, `join.ts --check`
  (2,318 entries), `apply.ts --check`, `bible.ts --check` pass; `rekey.ts --dry-run` plans nothing and, since the table's
  commit, lists nothing for a person. A second run of every tool changes no file. The words tools' tests: 78 pass.
- **`pnpm game --workers 2`:** 37 of 38 steps in 283.0 s (wave b 240 to 263 s on the same 2 workers; the loop's 120 s
  budget is for 4 workers at ordinary load). Fast tests 4,378 passed, 22 skipped. The red step is the guarded story check
  tests, on the three readings The story checks lists. The wiki check passes: 375 pages, 193 rules, 188 in force with the
  player's text, 172 covered and 21 marked, 62 examples, the manual 11,965 words. The art tables' tests (81) and the
  harness tests (380, `art-disk.test.ts` among them) pass.
- **`pnpm typecheck`:** every project but `games/delve/client`, which fails at the base too (hands off).
- **The records:** `pnpm game:frames --workers 2` ok in 1,532.4 s (307 frames cover 582 of 607 items, 0 needed items
  missing, 59 place frames); the trace and the text digest as What moved in the trace says. The trace gate's own
  check, `trace.ts --workers 2` on the committed record: 101 items, 0 differ, identical (1,819.1 s).
- **`pnpm gfx --workers 2`** (909.8 s): the client's typecheck, unit tests (103 files, 730 tests), build, facts (2,020
  pages, 0 mismatches, 22 of 22 plants) and drawn (21 of 21) pass; frames: 404 frames, 833 pictures, 16 failing, every one
  a base class (The pictures).
- **`pnpm gfx:input --workers 2`:** red on the resize sweep (the map's pin jump) and on 2 of 252 specs (the map's note),
  both the base's classes at the new record's office (The pictures).
- **`pnpm yard art check --game four-dollars`** (the yard-noir art runs): vibrancy, busyness and consistency pass;
  coverage fails on 7 keys: wave b's 5 (`mayor_hale`, `pale_crawler_act2`, `person/clerk`, `office/glass/nell`,
  `office/prop/note.pour_night`) and `graves` and `ashworths_reflection`, the second ids drawn on painted figures by
  design (rulings 11 and 12), until the art run writes the same pixels under them.
- **`pnpm game:soak --workers 2`** (7,233 s at a load of 11 to 19): 6 of 8 steps pass: machine (42), stage (65),
  lanes-run (24) and harness dry run (31) tests; the fire census (small, 2,130.7 s); the sweeps (22 passed, 1,209.1 s).
  Red on timeouts only, each run again alone by the loop and timed out again:
  - the slow tests: 19 of 20 files pass (R4's kit over dev[0..1000) among them); `ladder.soak.test.ts` "the fallible
    variant plays differently but legally" timed out at 600 s (750.9 s, alone 681.9 s): it played the expert's whole
    three-act runs, which now end in the Ashworth House. A defect of this wave's in the slow tier's budget: the test now
    plays Act 1 as the run, as the ladder's own test does (dbe692979); the file alone, 6 of 6 in 270.6 s.
  - the trace gate: `trace.soak.test.ts` (600 s) and `behaviour-digest.soak.test.ts` (2,400 s) on the one thread `--workers
    2` lends them; the trace now takes 1,753 to 2,821 s on two workers (685 s at wave b, when this step already timed out
    the same way). The gate's own check on two workers is identical (above). The behaviour digest, run again by the
    integrator on two trace workers (`YARD_TRACE_WORKERS=2`), timed out at 2,400 s too, so its item-by-item comparison
    over the trace's items has not finished on this content; its fast sample (`behaviour-digest.test.ts`, in `pnpm
    game`) passes.
- **The story checks:** see The story checks below.
- **The unit checks the split names:** R5 `core/test/engine/start-progress.test.ts` (5); R4 `core/test/run/kit.test.ts`
  (16) and `core/test/engine/beat-open.test.ts` (6), `protocol/test/kit-text.test.ts`, R4's property
  `sim/test/kit.test.ts` (fast) and `kit.soak.test.ts` (dev[0..1000)); C8 and C9 `content-noir/test/act3.test.ts`, the
  speakers in `story.test.ts`, optionalPays in `lints.test.ts` with no exception left, `content.test.ts` with
  `dot_willing`'s exceptions gone; C10 `content-noir/test/house.test.ts` (12, with the enumeration and lints 16 and 17 on
  every form); K4 `client/test/run/kit.test.ts` (7) and `gfx/input/chips.spec.ts`; item 4
  `client/test/run/forced-day.test.ts` (7); item 5 `telling.test.ts` and `set-words.test.ts`; W13 `catalog.test.ts`,
  `inside-picture.test.ts`, `paintings.test.ts`, `motion.test.ts`: every one passes.

## The plants

Each break was made once in a scratch worktree (`yard-hm-scratch/acts-c/integrate/wt`, at 53ff07a1c), its check run,
and the file restored with `git checkout -- <file>`; the tree was clean after each set (`integrate/plants/run.py` and its
three lists). 47 plants: 46 caught at once; 1 green, given its test (14d5fa73b), then caught. Two client plants first ran
the whole client suite, which in the scratch tree fails on the frames record it lacks; each was run again on its own
tests and caught there. The integrator's item-4 widening was written test first: its test failed on the commit before.

| Unit | The break | Caught by |
|---|---|---|
| R5 | A group's cap ignored (`run/kit.ts stepStart`) | `core/test/engine/start-progress.test.ts` (0, 2, 3 with 0, 2, 5 set; startedBy) |
| R5 | `startedBy` always empty | start-progress.test.ts |
| R5 | `run/leads.ts caseReads` ignores a group's flags | **green**: no test held it. Added "a case reads every flag of its steps' start groups" (flagReaders, flagStillRead), 14d5fa73b; replanted, caught |
| R4 | A refused find pays 0 | `core/test/run/kit.test.ts` |
| R4 | An elite replaces the newest non-elite piece | kit.test.ts |
| R4 | The top-up's tie against rule 1's order | kit.test.ts |
| R4 | No carried chalk | kit.test.ts |
| R4 | No top-up on the boss's day (`days.ts`) | kit.test.ts |
| R4 | A beat's onOpen after its line (`staging.ts`) | `core/test/engine/beat-open.test.ts` (3 cases) |
| R4 | Piece swaps never in force (`encounter.ts`) | beat-open.test.ts (turn 1, every time round) |
| R4's property | `KIT_CAP` 4 | `sim/test/kit.test.ts` (every line: a kit of 4 at the boss) |
| C8 | The exhibits' cap 4 | `content-noir/test/act3.test.ts` |
| C8 | The lapel lamp +2 | act3.test.ts |
| C8 | The person Hale back at the Ball | act3.test.ts ("stands no one named Hale") |
| C8 | Read one more page pays only its flag | act3.test.ts |
| C8 | Read one more page pays nothing | `lints.test.ts` optionalPays |
| C8 | Ashworth's served line said by Augie | `story.test.ts` "the speakers" (3), act3.test.ts |
| C9 | Stop Press loses its find | act3.test.ts (names; six pool and street cases and three elites) |
| C9 | A find renamed off the table | act3.test.ts |
| C9 | The truck's driver is Act 1's | act3.test.ts |
| C9 | Graves at 90 HP | act3.test.ts |
| C10 | The rite asks 9 | `content-noir/test/house.test.ts` |
| C10 | No chant swap | house.test.ts (the boss's swaps; the meter never advances with the chant) |
| C10 | No chalk start | house.test.ts |
| C10 | A form that ignores the chalk (two forms match a kit) | house.test.ts (the enumeration) |
| C10 | The Reflection's meter 4 | house.test.ts (steps out on his 7th action) |
| C10 | beat 2's onOpen flees before it summons | house.test.ts (the Guests' wave would come in at once) |
| Words | A house step renamed in content | `tools/words/census.ts --check` |
| Item 4 | `dayWayOn` always null (the old screen) | `client/test/run/forced-day.test.ts` (each act and rule) |
| Item 5 | The walt_home close's words gone | `client/test/run/telling.test.ts` |
| Item 5 | No crates drawn | `client/test/run/set-words.test.ts` |
| K4 | No kit slots on the run bar | `client/test/run/kit.test.ts` |
| K4 | A refused find's 15 gold lost on the receipt | client kit.test.ts |
| K4 | No find on a lead's card | client kit.test.ts |
| K4 | A bare blotter in Act 3 | client kit.test.ts |
| K4 | The rite's pieces never set | `client/test/stage/acts-look.test.ts` |
| W13 | A beat's panel with no catalog row | `client/test/assets/catalog.test.ts` |
| W13 | The Forty-First waits under his figure's id (the defect screen found) | `client/test/stage/inside-picture.test.ts` |
| W13 | The Reflection unsilvered | `wiki/test/pages.test.ts` (the stage and the wiki read one shade table) |
| W13 | Graves on his own id, no `ART_OF` | client catalog.test.ts |
| Art tables | A second job for Ashworth's attack painting | `games/four-dollars/art` tests |
| Item 6 | Rule 141's stale no-example entry back | the wiki check's ratchet |
| Rules | Rule 190's content text off the bible's by a number | the wiki check ("every rule in force has the player's text") |
| Story checks | Read one more page pays nothing | `story.optional-step-pays` lists it |
| Story checks | Graves drawn on Hale's figure | `story.one-face-one-person`: "char.hale.idle carries two names: Mayor Hale and Graves" |
| Story checks | Dot on the dais figure again at the Reading Room | `story.one-face-one-person`: Dot's six looks with person.dot_league |
| Story checks | Act 2 with no closing | `story.seams`: "seam 2-3: no closing cutscene caps act 2" |

## What moved in the trace

`node packages/sim/bin/trace.ts --write --workers 2`: 101 items in 2,520.6 s at a load of 13 to 55 (wave b's took 685
s; engine's record of the tree before the marks, 2,821.8 s). Compared item by item (`integrate/cmp-trace.py`: result,
act, day and action count; the digest apart):

- **Against engine's record** (made on the tree with C8 to C10 in, before the integrator's marks): every one of the 101
  keeps its play. 100 digests move, since a run's final state carries the content hash and the marks are content; the
  bench's digest stays. The marks move no play.
- **Against the base (c4274deea): 22 keep their play, 79 moved.**
  - Kept, 22: the 10 runs that end in Act 1 (`mid` regular 1063017, hard 1063045; `newcomer` regular 1063010, 1063031,
    hard 1063045, 1063052; `careless` regular 1063010, hard 1063045, 1063052; `greedy` regular 1063017), the 11 that end
    in Act 2 (`newcomer` regular 1063003, 1063017, 1063024; `careless` regular 1063003, 1063017, 1063024, 1063031;
    `greedy` regular 1063003, 1063010, 1063038, hard 1063045) and `encounter greedy 7300001`'s line. No Act 3 content is
    met in them; their digests move with the content hash.
  - **C8, C9 and C10 with R4's and R5's content, play moved: the 19 runs that reach Act 3.** Each meets the Ball (C8,
    R5's capped start), the Reading Room and its book, Graves's Mirrors and the finds (C9, R4's deal) and the Ashworth
    House for its kit (C10, the top-up, the piece swaps, beat 2's onOpen). All 19 now win: the three the old boss killed
    on day 12 (`expert regular 1063024`, `mid regular 1063031`, `greedy regular 1063031`) win the house. Actions grow in
    most, the house's fight being long (`expert regular 1063003` 526 to 1,279; `careless regular 1063038` 761 to 1,064;
    `mid regular 1063031` 668 to 960); a few shrink (`expert hard 1063045` 1,266 to 1,147; `mid regular 1063010` 768 to
    730; `greedy regular 1063024` 797 to 761).
  - **C8 to C10's tables, play moved: 59 of the 60 sampled encounters.** The fire census's draw reads the case, enemy,
    flag and person tables, which C8 to C10 grew (the ten house cases, Graves, the Reflection, five people) and cut (the
    Long Stair, the Spur, Hale's Act 3 kind and his Shadow, six flags), so each draws another fight: 7300001 is A Truck
    off Pier Nine (`behaviour-digest.test.ts` pins 12 decisions, not 6), 7300005 one the greedy bot wins in 13 actions
    where it lost in 122, 7300012 a long one (the expert 28 to 469 actions).
  - **The bench, play moved (1):** `bench expert-build 1063003` plays the build its expert run leaves: 22 HP lost over
    10 fights, now 33 (the run's Act 3 changed its last picks).
- **The text digest's sample** (`text-digest.ts --sample --workers 1`, 3.2 s): engine's record but its header's commit:
  `greedy regular 1063010` unchanged (it ends in Act 2); `greedy hard 1063052` 829 actions (was 635), its text 4,662,057
  characters (was 3,195,762: the house and the kit's lines); `encounter greedy 7300005` draws another case.
- R5's and R4's rules alone move nothing: on content with no find, carried piece, top-up, start group, onOpen or piece
  swap the kit never starts and every step starts as `startProgress` gives it (the anchor's hash is unchanged; engine's
  reading of the code, not recorded alone).

## The pictures

**Changed, and why.** No painting was touched and no image made; these are the screens that draw differently.

- **The Ball** (C8, W13): Ashworth at the lectern on `person.ashworth_lectern`, his name under him, his face (cut from
  his figure, a drawn bust behind it) beside the eulogy and the served line; Mayor Hale's portrait in crepe on the open
  floor at 0.52, clear of the fighters; no Hale; *Serve the papers*' tile names the exhibits that started it under the
  pointer.
- **The Reading Room** (C8): Dot at the long table on `person.dot_ledgers` in both beats, *Read the marks* worked on the
  books at her table; the receipt with the book.
- **Ashworth's Mirrors** (C9, W13): Graves on the butler's paintings (his fall in his hit painting until `char.butler.
  defeat` is painted), waiting rim-lit at the gate and saying the opening.
- **The laundry truck, the Last Car, Every Death, the Choir** (C9, W13): the truck's own driver in the cab; the marked man
  under the Last Car's shelter; the black candle on the Recorder's counter at 0.46 (at 0.62 the Recorder hid it); the
  Forty-First waiting on the risers on his own figure until his wave comes.
- **The Ashworth House** (C10, K4, W13): the chamber for each of the ten forms; the rite's steps along the dais, each
  tile wearing its piece, each piece set at its spot as its step fills (the book open, the bell, the candle, the hymn
  sheet, the chalked door), Augie at 0.31 to 0.46; beat 2's reverse shot with the house of windows (`scene/landlord`)
  full in the opened glass and the glass's chip on Augie's side; Ashworth on his figure, his Reflection silvered beside
  him; the answered actions under their new names.
- **The kit** (K4): the run bar's four slots in Act 3, landing one after another (the top-up as the boss opens); the
  once-a-profile margin note; Act 3's blotter carrying the pieces; a lead's find on its card, pin and station; the
  receipt's find, what it put out struck through, or a refused find struck through beside its +15.
- **A day with one way on** (item 4, all acts): the office's door lit with the case's name; the case file and the map's
  cards with no FOLLOW, the forced one ringed.
- **Down Number Nine's walt_home close** (item 5): two crates drawn by the track with the stencil set on them.

**Still red in `pnpm gfx`: 16 pictures, each a class the base already showed,** at the new record's ids (the integrator's
first record also had 4 of its own, "Augie (key) and usher paint over each other" on the four-piece rite, fixed by
3961bf8f5; screen's black candle 5, fixed by its spot):

- words at rest: 31 on a ten-card hand at Ashworth's Mirrors (`run/expert/regular/1056010/491`, 4 sizes; the class wave
  b listed at `/493`) and 32 at the house's beat 3 (`run/mid/regular/1056038/932`, *Back through the glass* and a full
  hand);
- the case file's words: 104 over 90 on Act 3's day with four leads (`run/greedy/hard/1056668/400#file`): every open
  lead's speech on file, wave b's class;
- the line's tail not at the pickpocket's face at the School on Cable Street (`run/expert/hard/1056024/103`, 4);
- IN PLAY at 1 to 1 at Glass Plates (`run/expert/regular/1056059/220`);
- a told figure under Augie in Act 3's coal cellar (`run/expert/regular/1056003/427`);
- the room's arrival chip over a Goon in the wine cellar (`run/expert/regular/1056031/51`);
- skin A's "+15" (`run/greedy/regular/1056115/184-A`) and "0" (`run/expert/regular/1056045/770-A`, a wave chip at the
  house's glass);
- a crowded row at the house's beat 1, chips touching and by-then marks at 13.2 px (`run/mid/regular/1056038/787`), the
  class of the lamplighters' row of eight.

None of these has its cause in a screen this wave changed (the band, the case file's speeches, the line's tail and the
chips' layout are the base's); each is listed, none marked known. `gfx/known.ts` (guarded) prints 40 findings "not seen
in any frame": the Spur's and the Long Stair's name retired cases; the rest moved with the record's frame ids.

**`pnpm gfx:input`:** the resize sweep fails on the map: «Twelve Dollars and a Watch»'s pin moves 73 px at 1126 x 749
and 81 px at 1113 x 807 where the window explains 48 and 51 (its 3 plants caught). The sweep reads the map from the
record's first office, now Hard's forced day 10 of Act 1 with five pins in the Flats, and `places.ts separate()` parts
the pins round each other and the signs, so a resize can carry one past its neighbour: the base's class (the map's
layout, not a screen this wave changed), met at a new frame (`loops/resize.ts` is guarded). The input specs, run on
their own after it: 248 passed, 2 failed, 2 skipped (the base's skips): `notes.spec.ts` "the office's and the map's notes
stand over none of their screen's things" at 1440 and 1920, the map's red-pencil note («Leads ringed in red are harder
and pay a relic.») over another pin in the same crowded Flats (note-place.ts finds no clear spot): the base's
note-placement class, same frame. Each listed; neither marked known.

## The story checks

Run: `pnpm yard check --stage T2 --game four-dollars` and the two story gates outside T2 (`--check
story.one-face-one-person`, `--check story.no-text-says-no-effect`), each with `--runs` into scratch so `runs/` is
untouched; the base the same in a scratch worktree at c4274deea (`integrate/cmp-checks.py` compares the findings).

| Check | Base | Head | This wave |
|---|---|---|---|
| `story.optional-step-pays` (advisory) | fail, 3 | **pass** | Cleared all three: *Read one more page* (C8 pays a card), *Talk Dot down* on the Long Stair and on the Spur (C10 retires both forms). |
| `story.one-face-one-person` (gate) | fail | fail | Cleared: Dot's six looks with `person.dot_league`, and the likeness pair person/ashworth ~ person/ashworth_lectern. New: Dot's six looks with `person.dot_ledgers` (C8 seats her at the table; the same count, one figure changed); `char.butler.idle` carries butler and Graves (ruling 11: one man); `char.ashworth.idle` carries Alderman Ashworth and Ashworth's Reflection (ruling 12: his own figure, silvered); "Alderman Ashworth keeps 2 looks as a bystander: person.ashworth, person.ashworth_lectern" (the client's catalog rows `person/ashworth` for the content person, whose face it cuts for his bust, though the game shows him only at the lectern; listed). Stand, not this wave's: the Mugger, the Pickpocket and the Mack (C12's), the Pale Crawler's second id, Benny Lusk, Gorski's two looks, the old miner's two. Likeness pairs differ run to run, for a reader. |
| `story.seams` (advisory) | fail, 6 | fail, 6 | Stand (ruling 8): no safe place before Act 2's and Act 3's first cases; the Ball a forced fight after Act 2's boss (the plan's opening, W3's note). The bible says 80% on Hard at both seams where the content heals 90%: a reading of the bible's, not this wave's. |
| `story.cast-wants` (advisory) | fail, 2 | fail, 2 | Stand: Joe Mercer recurs and no line of his plays; Feld the cobbler recurs with no want (item 8). |
| `story.refrains` (advisory) | fail, 2 | fail, 2 | Stand: the road kid's "Old Tuesday sent me." (W5, pinned). |
| `story.turn-teased` (advisory) | fail, 1 | fail, 1 | Stands: Act 2's hints do not rise past Act 1's (10 and 10); no hint added. |
| `story.no-text-says-no-effect`, `dates-agree`, `pieces-read-as-intended`, `spine-must` (gates) | pass | pass | examined 3,861 (was 3,673), 3, 185 (was 177), 24. |
| `story.boss-reason-felt`, `collectible`, `hook-object`, `turn-on-spine`, `villain-graph` (advisory) | pass | pass | |
| `parity.screen-list` (gate, in T2) | fail | fail | Stands, not a story check: `games/four-dollars/bible/screens.json` does not exist at the base either. |

The pinned readings that move, in the guarded `harness/checks/story/test/story.test.ts` (run: 3 of 51 fail; not
edited), each with its new reading:

- `:166`: "Dot Pruitt keeps 6 looks as a bystander: person.dot, person.dot_vault, person.dot_loft, person.dot_cage,
  person.dot_clerk, person.dot_ledgers".
- `:207`: `story.optional-step-pays` lists nothing on the content (Talk Dot down retired; every optional step pays): the
  check passes with no codes, so the pin's regex finds an empty string.
- `:232-233`: `cases["the_long_stair"]` is gone. On a house case: `cases["the_ashworth_house_bell_candle"].opening` is
  null and its scene's way in is `{ by: "narrator", text: "The Ashworth House" }` (its name over its first frame; read
  with the check's own reader).
- `:71-72` (the bible's turn-teased and seams lists) and `:199-203` (the seams on the content) stand.

## Stand-ins and pictures for the art run

Drawn in code this wave, each for the art run:

- `close/down_number_nine.walt_home`: two crates drawn in code by the track (`draw/hub.ts crateEndsSvg`), the stencil set
  on them. Repaint the close with the two stencilled crates at the cage beside Walt and Nell, their panels blank.
- `bust/ashworth`: Alderman Ashworth's face beside his two lines at the Ball is cut from `person.ashworth`
  (`heads.ts PERSON_HEADS`), a drawn bust behind it (`busts.ts`) until his bust is painted.

Not set, for the art run (W11):

- `panel/a3.clerk`: «PLAINTIFF» and «Dorothy Pruitt» (`new:act3-open-panel-3:form`, `new:act3-open-panel-3:name`) need
  the court's form under the clerk's pen with a blank; the painting shows Ida's carbon folded on her handkerchief and no
  form (blank.py's clearest box is on the carbon, 12.5 px type at 1024).
- The Ball's banner «THE CIVIC IMPROVEMENT LEAGUE» (`new:the-ball:banner`): no Ball picture paints one
  (`bg/case/the_civic_improvement_ball`, `panel/ball`, `close/ball`). A banner over the bandstand, blank.

Missing or shared pictures:

- `char.butler.defeat`: Graves's and Act 1's butler's fall; he drains in his hit painting until then.
- `char.graves.*` and `char.ashworths_reflection.*`: the same paintings as `char.butler.*` and `char.ashworth.*` under the
  second ids (no new image), so the art check's coverage reads each as its own; the art tables now name both
  (`skins.ts ENEMY_NAMES`), as wave b named `mayor_hale`.
- `char.ashworth.attack1`: the boss's first blow reads `char.ashworth.attack`, painted for the elite (`catalog.ts
  POSE_FILE`); the art tables give the painting one job. A copy under the boss's pose name, or nothing.
- Not reached by the art run: Ashworth pointing at the empty window; Graves's study of mirrors (the Mirrors are played on
  the gate's plate); Dunne's hat at the open wheel (item 8).
- No image was generated by any part.

## Numbers for the tuning wave

No number of the game moved to make a story unit pass. The numbers C8 to C10 build are the plan's first pass (the
split's rulings 10 and 20), built as written; the kit's rule numbers are the documents' (`core/src/run/kit.ts`:
`KIT_CAP` 3, `KIT_TOP_UP_TO` 2, `REFUSED_FIND_GOLD` 15). For story v2 section 5's questions:

- **The Ball (question 11):** *Serve the papers* 6 of boot or lips (was 4); the seven exhibits 1 each up to 3; `lapel_lamp`
  +1 (was +2); with no exhibit and no pin it starts at 0 of 6. The expert's own fights on Regular (engine, dev[0..10)): 8
  Balls, mean 4.9 turns and 4.9 HP lost, no deaths.
- **Graves (question 8):** 100 HP; Look You Over 2 Shaken (Hesitate with `letter_found`, Stand Firm 2 Grit with
  `letter_burned`); Carving Knife 14; Bar the Door 18 Block and 2 Grit; Carving Knife 14; Ring for Help (a Faceless Guest,
  up to 1). 7 measured fights: mean 7.1 HP lost, 23.4 turns, no deaths; one of 113 turns with 0 HP lost (dev 1000052): his
  Block and Guest hold a deck that cannot break him.
- **The kit (question 9)**, R4's property, every fight won as it starts, dev[0..1000) a line: kits at the boss by size
  and kind; the top-up never fired.

  | Line | 2 pieces | 3 pieces | bell | candle | chant | chalk |
  |---|---|---|---|---|---|---|
  | Regular, expert | 56 | 944 | 874 | 789 | 999 | 282 |
  | Regular, deferrer | 46 | 954 | 880 | 734 | 1000 | 340 |
  | Regular, every elite | 15 | 985 | 1000 | 670 | 1000 | 315 |
  | Hard, expert | 10 | 990 | 1000 | 867 | 980 | 143 |
  | Hard, deferrer | 18 | 982 | 1000 | 756 | 816 | 410 |
  | Hard, every elite | 0 | 1000 | 1000 | 1000 | 1000 | 0 |

  Forms met most (Regular expert): bell+candle+chant 667, bell+chant+chalk 188, candle+chant+chalk 89; on Hard
  every-elite always meets bell+candle+chant. A fight won as it starts fills no optional step, so these runs never carry
  Act 1's chalk; with the bots' own fights the carried chalk takes a slot from day 1.
- **The house (question 10):** Ashworth 260 HP: His Reflection Stirs (Advance 1, 1 Grit), Glass Edge 14 and 1 Grit, Hide
  in the Dark 18 Block, His Reflection Stirs, Make You Look 8, 2 Shaken, 2 Exposed and 1 Grit, Call a Guest (up to 2);
  answered by the chant (both stirrings), the candle (the dark) and the bell (the guest), each a plain 6. His Reflection
  70 HP, Lunge 16 and 1 Grit, Stand Over You 3 Exposed, out on his 7th action without the chant. Beat 1 eight symbols;
  Open the windows 5 of lips or book; Back through the glass 4 of boot or key, 2 with the chalk; two Ushers (38 HP), two
  Faceless Guests as the last wave; the glass's Something Reaches Out 7. Measured: the 6 expert runs that reached it won
  it, losing 0 to 8 HP (mean 3.2) over 20 to 79 turns (mean 48); every one of the trace's 19 Act 3 runs wins it, Hard's
  four and the three the old boss killed among them. It is no threat and it is long: a kit of three answers three of his
  six actions, and 260 HP behind 18 Block every sixth action is a grind. The length is also the trace's: its 101 items
  took 2,821.8 s on two workers for engine (685 s at wave b), past the trace gate's 600 s test on one thread.
- **Lint 8 on the house** (listed in `lints.test.ts`, read exactly): its first three turns read 25, 0 and 34, a top of 34
  over the boss band's 32 and an average of 19.7 under its 20. act3's reading: the glass's 7 on turn 3 lands with the
  Ushers' grown 10s and the Guest it let out on turn 2; Something Reaches Out at 5, or the glass opening on A Guest Steps
  Out, brings the top inside the band; neither lifts the average.
- **Where Act 3 kills instead:** the Choir (1 of 6) and the Reading Room (1 of 7), each a run that came into the act's
  last days low.
- Not measured: every-elite on Hard with its own fights; the worst kit (the book, the chalk and one top-up) never
  occurred.

## Open

For the maintainer, worst first:

- **The trace gate no longer fits its test.** The trace's 101 items take 1,753 to 2,821 s on two workers (685 s at wave
  b), since the house's fight runs 20 to 113 turns of the expert's search; `trace.soak.test.ts` gives it 600 s on the one
  thread `pnpm game:soak --workers 2` lends it, so the soak's trace gate step fails on its timeout whatever the play (as
  it already did at wave b, at 685 s); the behaviour digest over the same items runs past its 2,400 s even on two
  workers, so its comparison has not finished on Act 3's content. The house's length is the tuning wave's (Numbers for
  the tuning wave).
- **The guarded story readings** in `harness/checks/story/test/story.test.ts` (`:166`, `:207`, `:232-233`), each with its
  new reading under The story checks: `pnpm game`'s one red step.
- **`story.one-face-one-person` reads four new faults** (The story checks): Graves on the butler's painting and the
  Reflection on Ashworth's (rulings 11 and 12, by design), Dot's six looks with `person.dot_ledgers`, and Ashworth's two
  bystander looks: the catalog rows `person/ashworth` (FIGURES) for the content person, whose face `heads.ts` cuts for his
  bust, though the game stands him only on `person.ashworth_lectern`. Cutting his face from the lectern figure would let
  `person/ashworth` leave FIGURES; not done here.
- **The story reader** `packages/lint/src/story/content.ts` (guarded): `:127` reads each of the ten house cases as a boss
  scene of group `a3.boss`; `:180` reads beat lines and no step's, so Ashworth's served line at the Ball joins Dunne's and
  Hale's step lines unseen there; it knows no late case (item 8).
- **`packages/client/gfx/known.ts`** (guarded) keys its findings by the old record's frame ids: 40 print "not seen in
  any frame" on the new record (the list is in the gfx log), for the maintainer to re-key. The Spur's and the Long
  Stair's entries (Hale under the band, the Landlord's chips at x 0.84) name retired cases; the
  Landlord's class lives on in the house's glass at the same spot (seen in sampled three-fighter rite states, not in the
  record's frames).
- **Written under VOICE.md and entered in the table** (act3, engine, screen), for the maintainer to read: "The mayor's
  portrait" (`hale_crepe`, under the pointer), "The laundry driver", "The marked man", "The black candle", "The Glass
  Stands Open" (the glass's idle action in beat 2, ruling 22's first option), the three kit log lines ("Kit: {name}.",
  "Kit: {name}, in place of {old}.", "Your kit has no room for {name}."), the receipt's «{n} gold»; "Off at the car barn"
  (twice) and "Off at Crown Hill" kept as built (the census now reads a Rewrite's step name). Rule 190 names Act 1's chalk
  steps by their cases, since the steps' names say "mark", which the interface keeps for the title.
- **`sal_page`** (ruling 9): the Ball's exhibits are the seven built flags; C1 adds the eighth when it builds it.
- **Item 8, listed only:** Dunne's hat at the open wheel (a W13 picture never built); the Diver's Stand Between gives
  Block to the enemy on its left, not to Hale; Feld the cobbler recurs in all three acts with no want
  (`story.cast-wants`, with Joe Mercer).
- **Base defects seen, one line each, not this wave's:** `games/delve/client` does not typecheck (`table.tsx:931-937`, a
  `follow` op its `CourseOp` lacks; `pnpm typecheck` fails there, `pnpm game` does not run it); the wiki's sentence for a
  flag swap reads "If Mr. Ashworth's letter when the fight starts" (a meaning that is a noun phrase); a one-of-a-kind
  summon prints "Ashworth's Reflection arrives, up to Ashworth's Reflection"; a worked example past day 5 of an act with a
  calendar says the flag's meaning twice; the bible's seams heal 80% on Hard where the content heals 90%;
  `parity.screen-list` has no `games/four-dollars/bible/screens.json`.
- **Optional cleanups:** `mayor_hale`'s id and `ART_OF` alias (wave b's ruling 3: kinds keep their ids); the person `hale`
  defined for no case.
- **The trunk moved on** (origin/yard-trunk at 9cbd0289a, harness unit HR) since c4274deea; this branch does not merge it.
- **The loops' reds, each listed, none marked known:** `pnpm gfx`'s 16 pictures and `pnpm gfx:input`'s sweep and two
  specs (The pictures); the soak's timeouts (The checks).
