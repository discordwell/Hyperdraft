# Her Mark 4b, screen: notes

Part: screen (W11 and W13 for Act 2, the client's follow-ups, K5; the frames and the browser loops).
Base: 9df7781e8 (the split note on c9db978c6). Scratch: `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-hm-scratch/acts-b/screen/`.
Real art for the browser loops: `YARD_ART_OUT=/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-hm-b/art-runs/yard-noir/final/B-frozen-words3`
(this worktree's art is LFS pointers; yard-hm-b's frozen folder is byte for byte the same keys).

## Progress

- 2026-12-10: read the split, BUILD-WORDS W11/W13/section 4, words-art-report's blanks, the client's set-words code.
- W11 written (not yet committed):
  - `close/down_number_nine`: the stencil, two lines a crate, on the measured quads.
  - The Ledger (`run/Ledger.tsx`) now sets its words as measured blocks on the painting's two bands (an SVG over the
    picture, as every set word), so set-words.spec checks it; Act 2's page gains the smaller line
    «ASHWORTH TRUST SAYS MINERS STILL OWE» in the headline band's foot. `fold` (null on both pages) became `below`.
  - Keyed words (`set-words.ts` `wordsKey`, `artOf`, `dayWords`, `leadWords`): a picture shown in several places with
    words in one. Act 2 day 5's toe tag (`office/prop/tag@act2-day5`) opens large in the office (Office.tsx
    `papersToday`, `PropOpens` with `art`/`words`); Pour Night's note (`office/prop/note.pour_night@a2_6_pour_night`)
    in its lead card's corner and opened large in the office the day it arrives.
  - Pour Night's note is a stand-in drawn in code (`draw/hub.ts` `noteSheetSvg`, key `office/prop/note.pour_night`):
    the painted `office/prop/note` is crumpled and already scribbled on, so it has no blank for 18 words.
  - The Last Rally's plate (`bg/case/union_hall_thursday_night`) has no plaques under its three portraits (looked at):
    `new:fight:the_last_rally:painted` listed for the art run. The Torpedo's armband likewise.
  - `office/glass/nell` added to the drawn hub art (the glass's silhouette stand-in).
- K5 started early only where engine's types broke the client's compile: `partSymbol` and `intentChips` draw the
  `harm` (the water's glyph, the kind's face, its number) and `drain` (the advance glyph, a minus) parts.
- W11 looked at in the browser (set-words.spec, 4 of 4 green on port 4871, art from yard-hm-b's B-frozen-words3): the
  Ledger's three Act 2 lines along the paper, the ending's page, the crates' stencil, the toe tag along its length, the
  note between its rules (moved onto the rules after the first look).
- W13 tables (uncommitted; act2's content uncommitted): `ART_OF` (mayor_hale, pale_crawler_act2); `FIGURES` gains
  strand (out of `VOICES`), nell, dunne, strikers, company_guard, coffee_wagon; `ALT_FIGURES` chairman_seated, dot_clerk,
  old_miner; `SPEAKERS` dunne (a drawn bust stands in; his face beside a line is cut from `person.dunne`, heads.ts
  `PERSON_HEADS`, Face.tsx `PersonFace`); facings from the manifest; drawn figures (`ACT_BUILDS` deep_shift, diver; the
  ART_OF kinds drawn as their art's); weights (diver heavy, pale_crawler_act2 small, mayor_hale boss); `HEADS`
  deep_shift and diver; `RIGID` deep_shift (his pick); `STILL` (rig.ts): coffee_wagon, black_candle, hale_crepe stand
  still; the case settings by the new ids; the calendar's day 11 (Calendar.tsx, from `content.acts[n].lateCase`, the
  case's own name); `office/glass/nell` drawn.
- K5 client: trait chips (Sym.tsx `TraitChip`, drawn webbed hand and brass helmet, no count, tooltip the trait's name
  and `says`) in the enemy's status row and panel; the presented stage takes leavers out and says a step's line on
  `stepFilled` (shared/app/stage.ts), and a beat with no line keeps the step's (as core does); the water's level carries
  the meter's boxes it is drawn at, and the stage probe reports it (`levelBoxes`, `levelTop`).
- Frames: tags `meter:<n>`, `meter-down`, `people:<n>` (sim frames.ts), targets for the flood, Act 2's day 5 and a
  `screen:calendar` place frame (loops/frames.ts, README), `__yard.place(["screen:calendar"])` opens the calendar.
- Tests: set-words.test (Act 2's), calendar.test (new), presented-stage.test (new), acts-look (the level), sim
  frames.test (the flood's tags), catalog.test (an ART_OF kind draws as its art), wiki-art.test (the shift boss speaks a
  fight line again, C3).

## The loops (first full run, 06:20 to 06:35)

- `pnpm game:frames --workers 2` (frames lock): ok in 1,268 s, two rounds; 279 frames cover 534 of 547 items, 0 needed
  missing; 50 place frames. Of this wave's: every staged case at every beat; the flood at meter 0, 1, 2, 3 rising, 1
  falling (2 falling none in real play; sampled encounters showed it), the strikers there and gone, Hale's first turn;
  Act 2's day 5; three calendar frames.
- `pnpm gfx --workers 2` (port 4871, browser lock): typecheck, unit tests (stage.test.ts timed out at 36.7 s under load
  and passed alone in 2.4 s), build; frames 367, 772 pictures, 38 failing; facts 1,835 pages, 0 mismatches, 22 of 22
  plants; drawn 21 of 21. The 38, sorted:
  - This wave's, content staging asked of act2 (Asks item 5): the strikers under the second Diver (5), the urn under
    the picket line's second fighter (1), Dot under Augie at The men's debts (1; the same frame's 32 words at rest are
    the three names under figures met at once, Gorski, Dot and Dunne, the base's words-at-rest class).
  - This wave's, fixed: the calendar frames (5) found GO OUT live under the shade that puts the calendar back; the
    office now goes inert under the calendar opened large, as under the case file (Office.tsx). The new frame is its
    regression check.
  - The base's classes, at frames whose ids moved with the content: the chairman on the rally's dais behind the third
    fighter (4; gfx/known.ts:152-156, the Union Hall entry, names the old frames), the trapped miner under Augie at
    Section Four (1; known.ts:344-347), Hale under the band at the Spur (1), the wine cellar's arrival chip over a Goon
    (1), the line's tail at the school (4), "IN PLAY" at 1 to 1 at Glass Plates (1), skin A's "+15" at Rye Under the
    Bread (1), a told figure under Augie in Act 3's coal cellar (1), the Landlord's chips at the Long Stair (2), the
    lamplighter's row of eight (1), 31 words at rest at Ashworth's Mirrors (4), the case file's words, 120 over 108 in Act
    1 (4) and 110 over 90 on Act 2's day 5 with Nell's two leads (1).

- `pnpm gfx:input --workers 2` (first run, 06:36): the resize sweep ok (14 screens, 3 plants caught); 245 passed, 2
  failed, 2 skipped. Failed: seams.spec "every wiki link" (the wiki was not built in that checkout: green once `pnpm
  wiki:build` ran before the client's build; an environment step, not this wave's), and paintings.spec "brings
  pickpocket back ... through its recover painting" (the new record's first pickpocket fight is the school's, where
  the struck pickpocket is cast as Stanley Kowalczyk and drawn as his Debtor's figure, with no recover painting: the
  spec now picks a kind drawn as itself and follows the struck figure by its uid; green). Skipped: paintings.spec's
  Dunne (no enemy now: the spec now strikes with Act 2's Mayor Hale and the Deep Shift, both green in their contact
  paintings) and verify-b's Room 9 seat (the base's skip).
- After those: the calendar's frames green (`pnpm gfx --tag screen:calendar`), the late case's thumb drawn at a lead's
  size, the helmet's glyph drawn plainer (barred faceplate, side ports).

## Checks at the end (07:10 to 07:35, the working tree with act2's content of 05:46 and engine's 1602cdee9)

- Client typecheck clean; client unit tests 92 files, 681 tests, pass (with the record's frames).
- `set-words.test.ts` (Act 2's: crates, toe tag, note, Ledger), `set-words.spec.ts` (4 of 4; every newly set picture
  at 1024 and 1440 in its blank, at 13.5 px or more at 1024; looked at).
- Catalog: `pnpm client:art` (739 keys, 666 real, 73 drawn); the catalog test passes.
- `pnpm yard art check --game four-dollars`: hue, vibrancy, busyness, consistency pass; coverage fails on 5 keys (the
  maintainer's list).
- `chips.spec.ts` (the traits, from turn 1, no count, tooltips) and `stage.spec.ts` (the water at the meter on every
  flood frame rising and falling, the strikers there and gone, a tick's numbers and flinches) pass.
- `pnpm game:frames --workers 2`: ok, 0 needed items missing. sim `frames.test.ts` 5 of 5.
- `pnpm gfx --workers 2`: typecheck, unit tests, build, facts (1,820 pages, 0 mismatches, 22 of 22 plants), drawn 21 of
  21 pass; frames 367, 772 pictures, 33 failing: 7 this wave's staging asked of act2 (strikers 5, urn 1, Dot 1), 26 the
  base's classes (listed above). Red as a step.
- `pnpm gfx:input --workers 2`: green; the resize sweep ok, 249 passed, 1 skipped (verify-b's Room 9 seat, the base's).
- The words tools at the working tree: census, sections, join, apply and bible checks pass; `rekey --dry-run` plans
  nothing (one entry for a person, LeadCard.tsx:215 «New today», act2's list: screen's import line moved it to 216).

## Asks

To act2:

1. **Pour Night's corner** (W11; act2.pictures.md line 10: "Pour Night's card: no portrait; the note in its corner"):
   in `content-noir/src/act2/hooks.ts` add `export const act2LeadCorners: Readonly<Record<LeadId, ArtKey>> = { [A2_6]:
   "office/prop/note.pour_night" };` and merge it in `content-noir/src/hooks.ts`:
   `leadCorners = { ...act1LeadCorners, ...act2LeadCorners }`. The client draws the note (a stand-in) with the table's
   `new:lead:a2_6_pour_night:note` set on it, and opens it large in the office the day the lead arrives.
2. **The words tools after my W11 change** (in the working tree; screen does not commit this wave): it adds set strings
   and moves lines in `client/src/run/set-words.ts` and
   `client/src/run/Ledger.tsx`. Rekeys from the table's entries:
   - `new:close:down_number_nine:painted` to the set-words.ts line of «Consigned to C. Ashworth · Civic Improvement
     League · Crown Hill».
   - `new:act2-close-panel-3:below` to the Ledger.tsx line of «ASHWORTH TRUST SAYS MINERS STILL OWE».
   - `plan:STORY.md §10.2 [2, day 5, Doc's toe tag]` to the set-words.ts line of the toe tag's words.
   - `new:lead:a2_6_pour_night:note` to the set-words.ts line of the note's words.
   - Ledger.tsx's other strings moved lines (the two pages' headlines, «THE HARROW LEDGER»).
   And `tools/words/client.ts` STORY_IN_CLIENT, so these read as what they are: the crates «Consigned to C. Ashworth ·»
   with Act 2's case closes; the toe tag (office passage, Act 2, "the office, Doc's toe tag through the slot, opened
   large under the pointer", "Act 2's day 5"); Pour Night's note (office passage, Act 2, "a lead card's corner and the
   office, Pour Night's note, opened large under the pointer", "the day Pour Night's lead comes"); the Ledger's Act 2
   page («MAYOR LOST IN MINE FLOOD», «GORSKI ELECTED», «ASHWORTH TRUST SAYS MINERS STILL OWE»: seam panel, Act 2,
   "Act 2's closing cutscene, the Ledger's front page set on the painting").
3. **New strings for the table** (K5: the water's chips, `client/src/encounter/chips.ts`), written under VOICE.md rule
   7 (the game's own words, plain, to you; read aloud), each a tooltip:
   - `{i.name} · {p.name} {p.amount}` (the harm chip's title: "Rising · Deep Shift 7"). Why: the chip's name and its
     number, as every chip's title is (an advance's "Rising · Advance 1").
   - `Each {p.name} takes {p.amount}.` (its line). Why: the water hurts a kind of enemy, not you; the line says whom and
     how much, plainly, and the kind's face is drawn on the chip.
   - `{i.name} · −{p.n}` (the drain chip's title: "Draining · −1"). Why: the red track's number going down, beside the
     advance's "+1".
   - `{m.name}: {m.filled} of {m.size}, {p.n} less if you end now.` and `Takes {p.n} off the red track.` (its line, with
     a meter and without). Why: the advance's own line («…, {p.n} more if you end now.») turned the other way.
   - `{t.name}. {t.says}` (`client/src/encounter/PlateParts.tsx`, a trait chip's accessible name). Why: the trait's own
     name and meaning, both the content's (rule 188), read out as the status chips' are («{props.tip.title}.
     {props.tip.line}»).
4. **Down the cage faces left in a pose no painting turns** (`client/test/stage/facing.test.ts:65`: "down_number_nine
   down_the_cage key"): Augie's `key` is painted facing right only (art rows EXTRA_AUGIE_POSES: left-facing are book,
   boot, force, lens, lips, look). Nell stands at the cage at the left; either the step faces right (drop `faces:
   "left"`), or it takes a pose painted facing left. The test guards "content may face left only in those" (screen A4).

5. **Marks that read wrong in their frames** (looked at on sampled encounters of each case, greedy, at 1440x900 and
   1024x768, the art from final/B-frozen-words3; the photographs are in
   `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-hm-scratch/acts-b/screen/looks/`):
   - Down Number Nine, beat 1: *Down the cage* at 0.14 (force, facing left) stands Augie over Nell at 0.06; only her
     face shows over his shoulder. At about 0.2 he works the cage from outside it and she stands clear (his coat spans
     about 0.06 either side of his feet). Beat 3's *Up before the shift change* at 0.16 (boot) leaves her clear.
   - The Last Rally, beat 1: Dunne at 0.58 stands right behind the first fighter (the Union Man at the row's head), his
     green suit hidden but for an arm and his boots; the open floor is 0.3 to 0.5 (Augie works Get the floor at 0.2).
     About 0.44 shows him whole, his name under him.
   - The Last Rally, beat 2 (the reverse shot): Dunne at 0.42 is covered once the last wave is told: its Torpedo and
     Precinct Dick wait rim-lit at about 0.42 to 0.52 (the told wave stands clear of the fighters, left of the row).
     Somewhere he and they do not share, as 0.34 (Augie's Hold the floor is at 0.3, The men's debts at 0.12), or upstage
     behind them.
   - Coffee on the Picket Line, beat 2: the strikers' urn on the wagon at 0.8 stands behind the second fighter (the
     Precinct Dick); the wagon's wheels show, the urn on top is behind his hat. The open ground is about 0.35 to 0.55.
   - Sluice Gate Nine: the strikers at {0.9, lift 0.1} stand behind the second Diver (and the Deep Shift once he comes
     up), showing between the two helmets; they read only once the Divers are down. Upstage over the Divers' heads
     needs more lift than the plate's walkway allows; the open water is about 0.38 to 0.5 (Get the men out is at 0.3).
   - The Last Rally, beat 2: *The men's debts* at 0.12 (book, facing left, the steward's file box at 0.06) stands Augie
     over Dot at the clerk's table at 0.1: `pnpm gfx` reads "augie covers 96% of p:dot's face"
     (run/expert/regular/1056003/264). Gorski seated at {0.08, 0.18} is clear. Dot a little right of the file box with
     Augie working it from her other side, or the step at about 0.2 facing left, clears her.
   - `pnpm gfx` reads the strikers and the urn the same way: "3 covers 53% of p:strikers's face" (Sluice Gate,
     run/careless/regular/1056017/411 and run/expert/regular/1056003/271), "3 covers 53% of p:coffee_wagon's face" (the
     picket line, run/newcomer/regular/1056066/289).
   - Read well: Section Four's guard 0.04 and Strand 0.11 at the gate (the guard just inside the frame's edge); the
     rally's Gorski on the dais at {0.9, 0.18} (beside the told wave's figure at the right edge, both seen); Gorski
     seated with Dot at the clerk's table at the left in the reverse shot (she in front, he behind, both seen); the old
     miner at the barrel on the picket line's beat 1.

## Done for other parts

- engine (types commit ask): `partSymbol` draws `harm` (the water's glyph) and `drain` (the advance's glyph, with a minus
  on the chip); `intentChips` builds both chips. Uncommitted, in the working tree (screen does not commit this wave).

## For the maintainer

- **Act 2's marks** (Asks item 5) were not answered before act2's last note (06:01): the strikers at Sluice Gate, the
  urn on the picket line, Dot under Augie at the rally's reverse shot, Nell under Augie at Down the cage, Dunne behind
  the first fighter at the rally. `pnpm gfx` reads three of them as faces covered (7 frames).
- **Guarded files reading the screen wrongly** (none edited): `packages/client/gfx/known.ts` names its findings' frames by
  id, and the record moved them with the content: the Union Hall entry (lines 152-156, the chairman on the dais behind
  the third fighter: now run/expert/regular/1056003/253, the Last Rally), Section Four's trapped miner under Augie
  (lines 344-347: now run/expert/regular/1056003/145, Act 2's cold open), the Spur's Hale under the band (now
  run/expert/regular/1056003/503) and the others in the sorted list; each is printed as "not seen in any frame" and
  fails again at its new id. `tools/art/check/rules.ts:346-362` (coverage, above).
- The rally's reverse shot puts three named people in the picture at once (Gorski, Dot, Dunne), so a profile's first
  meeting shows three names under figures: 32 words at rest over the fight's 30 (the base's words-at-rest class).
- The case file's words on Act 2's day 5 with Nell's two leads: 110 over 90 (the base's case-file budget class).
- `pnpm full` (the e2e driver over whole runs, into Act 2's day 1 with no enemies) not run: it is the integration's.
  The driver's seam and fight steps (e2e/drive.ts followSeam, perform) need no enemy on the board; the gfx loops cross the seam
  into Section Four (cutscene.spec, her-mark.spec) green.

- **The art check's coverage** (`pnpm yard art check --game four-dollars`, run with `YARD_ART_RUNS` at yard-wb's whole
  art run, final/B, 712 files; this worktree's art is LFS pointers): hue, vibrancy, busyness and consistency pass;
  coverage fails on 5 keys. `person/clerk` is the base's (words-build.join.md:62). The other four are this wave's, by
  design: `enemy/mayor_hale` and `enemy/pale_crawler_act2` are shown with `char.hale.idle` and `char.pale_crawler.idle`
  (the split's rulings 1 and 4: the same man and the same kind under a second id, drawn through `ART_OF`), which the
  guarded rule (`tools/art/check/rules.ts:346-362`, coverage) reads as another's painting; `office/glass/nell` and
  `office/prop/note.pour_night` have no picture (stand-ins drawn in code, for the art run). The second ids' cure is the
  art run's (the finals carry the same paintings under `char.mayor_hale.*` and `char.pale_crawler_act2.*`, no new image)
  or Act 3's C10 retiring `hale`.

## For the art run

Pictures changed: none (no painting touched, no image made). Drawn in code this wave: Pour Night's note (a stand-in,
draw/hub.ts `noteSheetSvg`) and Nell behind the door's glass (the glass's silhouette).

- `new:fight:the_last_rally:painted` («Mayor Hale 1889 · Mayor Hale 1909 · Mayor Hale 1929»): the rally's plate
  (`bg/case/union_hall_thursday_night`) has no plaques under its three portraits; the words wait for a repaint with three
  blank plaques.
- `new:enemy:hired_gun:armband` («SPECIAL POLICE»): no Torpedo figure has a blank armband.
- `office/prop/note.pour_night` (proposed): Pour Night's note, a sheet torn from a ruled pad, flat, its rules blank for
  the words set in code; a stand-in is drawn in code (draw/hub.ts).
- `office/glass/nell`: Nell Pacek behind the door's glass in her husband's pit coat; the glass's silhouette stands in.
- `bust/dunne`: Harlan Dunne's face beside his two lines (the rally's opening, the shout as The men's debts fills); his
  face is cut from `person.dunne` (heads.ts `PERSON_HEADS`) until it is painted, a drawn bust behind that.
- Poses the new kinds lack, each falling back as the stage does for a kind without it (a blow struck as a man's, a kill
  drained in the hit painting; paintings.test.ts "Act 2's new kinds' paintings"): `char.deep_shift.defeat`,
  `char.diver.contact`, `char.diver.defeat`.
- `char.mayor_hale.*` and `char.pale_crawler_act2.*`: the same paintings as `char.hale.*` and `char.pale_crawler.*`
  under the second ids (no new image), so the art check's coverage reads each as its own (see the maintainer's list).

## For the tuning wave

- None from screen: no number moved. (The marks asked of act2, item 5, are staging, not numbers.)
