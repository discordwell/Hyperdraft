# Her Mark, stage 4, wave d: the split

Run: 2026-12-11, branch `yard-her-acts`, at the trunk's 850dca4d5. This note splits the last story wave (story v2
`BUILD.md` section 6, steps 5 and 6: C1, then C12, C13, K7 and K8; story v3 `BUILD.md` section 5's rows and
`BUILD-WORDS.md` section 3's rows for the same units; W11 and W13 for this wave's pictures) and the eight items wave c
left, into three parts for builders who work side by side in this one worktree. It writes no game code. Paths are
relative to `yard/` unless they start with `docs/` or `art-runs/`.

## The branch

`git fetch`; `origin/yard-trunk` was 850dca4d5, ahead of `yard-her-acts` (02017cabf) and none behind, so the merge was a
fast-forward with nothing to resolve. The trunk brought wave c's merge, its pinned story readings, and the delve and
beast T5 lanes' changes to shared code (`packages/core/src/{content,mechanic,engine/clone,engine/encounter,run/leads,
run/map,text/render,text/words}.ts`, `packages/protocol/src/{names,narrate,text}.ts`, `packages/players/src/turns.ts`).
`pnpm-lock.yaml` did not move: no install. Pushed; `origin/yard-her-acts` is 850dca4d5.

**The words tools at the base.** `join.ts --check` (2,318 entries) and `bible.ts --check` pass. `census.ts --check`,
`census.ts sections --check`, `apply.ts --check` (1 moved, 39 gone) and `rekey.ts --dry-run` fail on the trunk's
`packages/protocol/src/narrate.ts`: 39 of its keys moved by two lines, and three of its texts changed (the draw line at
`:322` now joins with "; " when a name holds a comma; the Block-stops line at `:399` says `heroHealthWord`; the line
at `:518` moved to `:520`). No string of this game moved. Measured by writing the census and copying the three files
back byte for byte (`yard-hm-scratch/acts-d/census-probe/`); the tree was clean after.

**The story checks at the base** (`pnpm yard check --check story.<id> --game four-dollars --runs <scratch>`, no art on
disk, `yard-hm-scratch/acts-d/checks/`): `story.one-face-one-person` fails with 11 faults (below, C12 and item 1);
`story.refrains` lists the road kid's "Old Tuesday sent me." in three scenes; `story.cast-wants` lists Joe Mercer and
Feld; `story.seams` lists the three it has listed since W3; `story.optional-step-pays` passes (22 examined);
`story.turn-teased` lists Act 2's 10 hints against Act 1's 10. The guarded story tests
(`harness/checks/story/test/story.test.ts`): 50 pass, 1 skipped.

## The wave

| Unit or item | What | Part |
|---|---|---|
| C1 | What is left of Act 1: *sal_page* (the flag, Big Sal sets it, the Ball's eighth exhibit), *ragman_paying*'s day-9 meaning, Dot stepping out behind Augie in each boss form | story (content and words); screen (the frames and the look) |
| C1p | Act 1's optional steps pay: built since the one tuning; check it | story |
| C12 | One person on one look: Ashworth, Gorski, the old miner; the one-face test; story v3's refrains | screen (the client's tables); story (the refrains, reported) |
| C13 | The bible's prose made true of the game, with S4's bible rows | engine |
| K7 | The ending through the cutscene player; Room 9 (built by W10) | screen |
| K8 | The rest of the screen words: built; check it | screen |
| Item 1 | Ashworth's face cut from his lectern figure | screen |
| Item 2 | Every flag a name beside a meaning that is a sentence, all acts; a test over every flag-built sentence of the wiki | story (content, words); engine (the test, any wiki code) |
| Item 3 | The Rewrite tip in a person's words, on Her Mark's side only | engine |
| Item 4 | A worked example's repeated meaning (engine); the bible's Hard heal (story); `bible/screens.json` (story) | engine; story |
| Item 5 | Dunne's hat (screen); the Diver's Stand Between (engine); Feld and Joe (story, reported); the person `hale` and `mayor_hale`'s alias (listed, ruling 12) | screen; engine; story |
| Item 6 | `gfx/known.ts` re-keyed after the wave's last record | the integrator, not a part |
| Items 7, 8 | The tuning wave's list and the maintainer's list | every part lists; the integrator joins |
| Records | The trace (all 101 items) and the text digest's sample; the frames | engine; screen |

---

## 0. How three parts share one worktree

1. **Own paths only, and commit nothing.** A part edits only the paths section 4 gives it and commits nothing; the
   integrator sorts every changed path to its unit and commits by unit, as wave c's did. Never `git add -A`,
   `git commit -a`, `git stash`, `reset`, `clean` or `rebase`.
2. **A file you do not own.** Write the ask under `## Asks` in your own notes file, naming the owner, with the exact
   words or code where you can. Each owner reads the other two notes files whenever it finishes a step, does each ask
   and writes `done` against it in its own notes. Never edit another part's file, even to fix a compile error.
3. **Tests see the whole tree**, the other parts' unfinished edits included. A step that fails only in another part's
   paths is noted for that part and run again later, not fixed.
4. **The machine.** At most 2 workers for any sim: `pnpm game --workers 2`, the trace, the text digest, `pnpm
   game:frames --workers 2`, `pnpm gfx --workers 2`. One browser at a time across the three parts: before `pnpm gfx`,
   `pnpm gfx:input`, a Playwright spec or a served build, run `mkdir -p loops/.cache && mkdir
   loops/.cache/her-mark-4d.browser.lock` from `yard/` (the second `mkdir` fails while another part holds it: wait and
   retry) and `rmdir` it once the browser and its server are closed. `pnpm game:frames` takes
   `loops/.cache/her-mark-4d.frames.lock` the same way. Start or stop no server on ports 4832 to 4870 (use 4871 and
   up). Never stop a process you did not start, and never by pattern. A timeout under load is run again alone before it
   is called a failure.
5. **Scratch** goes under `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-hm-scratch/acts-d/<part>/`, never
   `/tmp`. Story checks run with `--runs` into your scratch, so `runs/` is untouched.
6. **The records.** The trace (`packages/sim/test/trace/digest.txt`, `node packages/sim/bin/trace.ts --write --workers
   2`, all 101 items) and the text digest's sample (`node packages/sim/bin/text-digest.ts --sample --out
   packages/sim/test/text/digest.txt --workers 2`) are engine's alone. The frames (`pnpm game:frames --workers 2`) are
   screen's alone. Every change to `game.content` and every change to the narration moves the trace's digests; a part
   whose change moves them asks engine to record. The story layer (`content-noir/src/story/**`, `city/**`,
   `telling.ts`) is outside `game.content` and moves neither.
7. **The rules' text** is engine's alone: `docs/yard/noir/bible/**`, `packages/content-noir/src/wiki/**`,
   `packages/wiki/**`. The wiki check holds the content's rule text to the bible's word for word.
8. **The words table** is story's alone: `docs/yard/noir/words/**` and `tools/words/**`. After any part's change that
   moves a census key (a content string, or a `file:line` of the client's, core's or protocol's source), story runs
   from `yard/`: `node tools/words/census.ts`, `node tools/words/census.ts sections`, `node tools/words/rekey.ts`
   (`--with <answers.json>` for what it lists), `node tools/words/join.ts`, `node tools/words/bible.ts`; then the
   checks `census.ts --check`, `census.ts sections --check`, `join.ts --check`, `apply.ts --check`, `bible.ts --check`
   and `rekey.ts --dry-run` planning nothing.
9. **Words.** Every string a player reads comes from `docs/yard/noir/words/words.json` by key (its `plan:` and `new:`
   entries are the lines for what is not built), never from `STORY.md` or a BUILD document. A line the table lacks is
   written under `docs/yard/noir/words/VOICE.md`, read aloud, entered in its section file with its reason, and listed
   in the part's report for the maintainer; a part other than story asks story for it with the words and the reason.
   The standard is `docs/yard/harness/WORDS.md`; every per-line word limit in the BUILD documents is retired (WORDS
   rule 6). Who says each line is data (`packages/content-noir/test/story.test.ts` "the speakers"). An owner's detail
   keeps its dated comment in code, never in player text. Words on a picture are set in code in a measured box, never
   painted. A picture the art folder lacks is a stand-in drawn in code and listed with its key for the art run;
   generate no image. Every real defect gets a regression test. No new card, relic or enemy the documents do not name.
   One tuning: never bring back a second tuning's chooser, and never move a number to make a story unit pass; a number
   the story needs moved is listed for the tuning wave with its reason. The maintainer's rulings stand: Marked Bill and
   Marked Deck keep their names, the relic's id `float` stays, foes are numbered only beside a twin.
10. **Hands off:** `yard/harness` and every file on `harness/check-files.txt` (among them `packages/lint/src/story/**`,
    `packages/lock/src/**`, `packages/sim/src/runlog-compare.ts`, `packages/client/gfx/known.ts`,
    `packages/client/src/shared/hooks/words.ts`, `loops/client.ts`, `loops/facts.ts`, `loops/resize.ts`,
    `tools/art/check/rules.ts`, `measure.py`, `references/**`), the anchor (`packages/content-anchor`, `games/anchor`),
    `games/beast`, `games/delve`, `games/stub`, `packages/shell`, `runs/`, `notes/` but your own notes file,
    `playtests/`, and the census's records (story v3 `census.md` section 4). A check that reads the game wrongly after
    your change is listed for the maintainer with the line that shows it, never edited. Every core type change is
    additive (an optional field or a new union member), so the anchor, whose content hash is pinned, compiles and
    hashes the same.
11. **Notes:** `notes/her-mark-4d.<part>.notes.md`; continue from it if it exists. Each part ends its notes with: what
    it built and what a player meets, unit by unit; its checks and results; the lines it wrote under VOICE.md; the
    pictures and stand-ins for the art run with their keys; the numbers for the tuning wave; the guarded checks that
    read the game wrongly, each with its line; and, for the integrator's first screen, what a player of its area still
    meets that the story documents say he should not, and what he does not meet that they say he should.

---

## 1. The units

### C1: what is left of Act 1's words and Dot's staging (story; screen looks at the frames)

**Files now.**

- `packages/content-noir/src/flags.ts:7-39`: no `sal_page`; *ragman_paying*'s meaning at `:35` is "The Ragman has put a
  price on you. One of his men joins every case."
- `packages/content-noir/src/act1/cases.ts:162-193`: Big Sal's Back Office, `onClose: [eliteTake]` at `:192`.
- `packages/content-noir/src/act1/spine.ts`: `ragmanArrives` at `:250`; the Vault at `:274` (Dot on
  `person.dot_vault` at `:281` the whole fight; the gate step *The vault door* at `:296`); the Roofs at `:327` (Dot on
  `person.dot_loft` at `:332` the whole fight; *Across the pigeon lofts* at `:345`); the Ledger Cage at `:371` (Dot on
  `person.dot_cage` at `:376`; *The wire cage*'s reverse shot at `:386` sets `people: []`, and no later beat brings her
  back).
- `packages/content-noir/src/act3/spine.ts:32-37`: `BALL_EXHIBITS`, seven flags; `:74` `startFrom` at 1 each, cap 3;
  its comment says the eighth waits for C1.
- `packages/core/src/stage.ts:12-29`: a beat's `people` holds for every later beat that sets none (`asOf`).
- Tests: `packages/content-noir/test/act1-enemies-spine.test.ts`, `act1-b3-cases.test.ts:161` (the Vault's opening
  line), `act3.test.ts` (the Ball's exhibits), `story.test.ts` ("the speakers" at `:472`).
- Words: `docs/yard/noir/words/sections/act1.words.json`; the table's Act 1 `plan:` rows.

**Already built** (the words build W1 to W13, waves a to c), so not built again: every Act 1 close in the table's words
(`content-noir/src/story/act1.ts`), the loft's close by the Ragman for all three forms (`:22-28`), the boss's opening
line in all three forms (`spine.ts:250`; in the Vault from where he waits), *Read out their debts* with no line, the
step *The book on his wrist* in the Cage and the Roofs, Dot in her cage, vault and loft from turn 1 on figures of her
own, no `told` on the loft, Big Sal's close, A1-8B, Night Court's lines, and the cut openings (W3). Of the table's 12
Act 1 `plan:` rows, the Jungle's two closes and the Arrival are built and the other nine are cuts the game already
keeps; story settles each in the table (`rekey.ts`, or `--with` an answer) so no row says "not built" of a line the
game shows.

**What it does.**

1. ***sal_page.*** `SAL_PAGE = flagId("sal_page")` in `flags.ts` with a `name` and a sentence `meaning` (item 2's
   shape). The table has neither (BUILD-WORDS section 3 says only that its Casebook line is Act 1's): story writes both
   under VOICE.md, enters them in `act1.words.json` with the reason, and lists them. The name is what the Ball's tile
   shows under the pointer beside the other exhibits' names; the meaning is said to you, as the other Act 1 meanings
   are ("You took a cufflink off Mr. Ashworth's desk."). Big Sal's `onClose` becomes `[eliteTake, setFlag(SAL_PAGE)]`.
   `BALL_EXHIBITS` gains `SAL_PAGE` (eight flags; 1 each, cap 3, as wave c built the plan's first pass). Lint 6 then
   has a setter and a reader. Its comment at `act3/spine.ts:32-36` loses "waits for Act 1's C1".
2. ***ragman_paying.*** Its meaning becomes the table's `plan:STORY.md §5.1 [Day 9]` line, "The Ragman's men have Dot.
   One of them joins every case." (C1's row; from day 9 the road kid says the Ragman's men grabbed her). The table then
   holds one entry for the meaning: `content.flags[ragman_paying].meaning` carries the plan's line, and the plan row
   retires as built.
3. **Dot steps out.** STORY v3 5.1 item 2, `act1.read.md` screen 977, `act1.pictures.md:57`: when *The vault door*,
   *Across the pigeon lofts* or *The wire cage* fills, Dot steps out and stands behind Augie for the rest of the fight.
   The beat after the gate step sets `people: [{ who: DOT, at: <behind Augie> }]` with no `figure`, so she stands on
   her own `person.dot`: the Vault's beat 2 (`the_tickets`), the Roofs' beat 2 (the reverse shot on the mirrored roofs),
   the Cage's beat 3 (`dots_page` with the Ragman). Behind Augie is left of every spot he works in those beats (he works
   from 0.08 to 0.36); start at 0.04 and take screen's number after it looks at the frames.

**Check.**

- `act1-enemies-spine.test.ts` (or `act1-b3-cases.test.ts`): each of the three forms opens on the witness line (its
  `opening` is `ragmanArrives`); in each form, `peopleAt` before the gate step fills stands Dot on her staged figure (or
  no one on the Cage's reverse shot) and from the next beat on stands her on `person.dot` behind every spot Augie works.
- `act3.test.ts`: the Ball's group holds eight flags, `sal_page` among them, at 1 each, cap 3; a run that closed Big
  Sal and holds two other exhibits starts *Serve the papers* one higher, and one that holds three does not.
- `lints.test.ts` (lint 6) and the census's words check pass; `story.test.ts` "the speakers" unchanged.
- Engine records: the trace moves in Act 3 for runs that closed Big Sal with fewer than three other exhibits (the
  Ball's start), and by the content hash everywhere; the text digest by the meanings and names.

**What no longer fits, and the ruling** (section 3, rulings 1 to 4).

### C1p: Act 1's optional pays (story checks it)

Built since the one tuning, every Act 1 optional step pays: *Learn the chalk marks* (`act1/spine.ts:215`, a card and
*tuesday_taught*), *Pocket the cufflink* (`act1/cases.ts:238`, 10 gold and *cufflink*), *Copy it into the notebook*
(`act1/cases.ts:352`, heal 3 and *mark_copied*), *Search the glovebox* (`act1/street.ts:178`, 10 gold), *Share the
coffee* (`act1/street.ts:336`, heal 4). `story.optional-step-pays` passes at the base. Story v2's table said 15 gold
and a heal of 5: the one tuning's numbers stand (ruling 5). **Check:** `packages/content-noir/test/lints.test.ts`
optionalPays and `story.optional-step-pays`; story says so in its report.

### C12: one person on one look; the refrains (screen; story reports the refrains)

**Files now.**

- `packages/client/src/assets/cast.ts`: `FIGURES` `:46` (holds `ashworth` and `chairman`), `DRAWN_AS_ENEMY` `:58`
  (`old_sandhog` drawn as the Sandhog), `ALT_FIGURES` `:72`, `CAST_FIGURES` `:89`, `CAST` `:96`.
- `packages/client/src/shared/assets/resolve.ts:165-173` `castFigure`: a cast name with one figure in the manifest is
  drawn on that figure whatever kind shows it (since screen look 5, 2026-12-05).
- `packages/client/src/shared/assets/catalog.ts` (`ART_OF` `:82`), `heads.ts:75-79` (`PERSON_HEADS.ashworth`, read off
  `person.ashworth`), `packages/client/src/shared/ui/Face.tsx:72-96` (`PersonFace` cuts a face from `person/<id>`),
  `packages/client/test/assets/catalog.test.ts:66-73` (every content person is in `FIGURES`, `VOICES`,
  `DRAWN_AS_ENEMY` or `PAINTED_IN`).
- `games/four-dollars/art/` (`people.ts`, `rows.ts` RETIRED, `finals.ts:160-164` `casts()`, `debtors.ts`).
- Content: `act2/street.ts:169` (the old miner at the picket line on `person.old_miner`), `act2/spine.ts:141` (Gorski
  in the rally's chair on `person.chairman_seated`), `act3/spine.ts:63` (Ashworth at the lectern on
  `person.ashworth_lectern`). No content change is needed.
- The guarded reader: `harness/checks/story/run.ts:73-78` (`clientFaces`, every face of kind `debtor`), `:94-120`
  (`shownPictures`), `packages/lint/src/story/content.ts:115` (`faceOf` matches a face by kind and name),
  `packages/lint/src/story/pictures.ts:48-113`.

**What the check finds at the base, and what each needs.**

| Fault | Status | This wave |
|---|---|---|
| `char.mugger.idle` carries Fritz Haller; `char.pickpocket.idle` Stanley Kowalczyk; `char.mack.idle` Leon Hatch | Built on screen: each is drawn on his own `char.debtor_*` (`resolve.ts:172`) | Listed (ruling 7): the reader matches faces by kind |
| `char.butler.idle` carries Graves; `char.ashworth.idle` Ashworth's Reflection | One man each (wave c's rulings 11, 12) | Listed: what the check needs (section 5) |
| `char.pale_crawler.idle` carries `pale_crawler_act2` | Wave b's ruling 3 (kinds keep their ids) | Listed |
| `char.benny_lusk.idle` carries the kind and the person Benny Lusk | One man as a person and a fighter | Listed |
| Alderman Ashworth keeps 2 bystander looks | `person/ashworth` is drawn nowhere; the client keeps it to cut his face | Item 1: cut, the row retires |
| Matt Gorski keeps 2 bystander looks | `person/chairman` is drawn nowhere; his face is his bust | Built here: the row retires |
| The old miner keeps 2 bystander looks | His own row is the old sandhog's painting, drawn nowhere | Built here: his own row is `person.old_miner` |
| Dot keeps 6 bystander looks | Her own figure and five staged poses (W13, by design) | Listed: the reader should read a pose as the person's look |

**What it does.** A content person who stands only on another figure keeps no `person/<id>` row of their own that the
game never draws: Ashworth (item 1: his face is cut from the lectern figure), Gorski (his face is his bust,
`bust.chairman`), and the old miner, who has no bust, so his own row's picture becomes the painting he stands on
(`person.old_miner`; the old sandhog's figure leaves his row). Only where the game draws the row nowhere: screen greps
every place a `person/<id>` row can be drawn (the stage, the office's glass, the hub, the busts) before it removes one.
The art tables retire each row so dropped, with its reason, as A8 did (`rows.ts` RETIRED). The cast names stand as the
table decided them (ruling 6). Sorkin's runner (`char.runner`, its own kind), the laundry driver (wave c), the bakery
driver (Act 1's driver) and Rosa at 3B (C6) are built.

**The refrains.** Story v3 section 7 gave C12 Augie's "I kept the pea." and the motorman's two lines: the words build
cut all three (they are in no string of the game). The one refrain left is the road kid's lead-in "Old Tuesday sent
me." on each card he brings, which BUILD-WORDS W5 names; it stands (ruling 8), as `story.test.ts:238-243` pins it.

**Check.**

- New `packages/client/test/assets/one-face.test.ts` (story v2's C12 check, as the table left it): every cast name in
  content resolves to one figure as `castFigure` resolves it; no content person is drawn on a figure of another person;
  a person keeps one own figure and the `ALT_FIGURES` poses of it, and no `person/<id>` row the game never draws; every
  bystander id is painted (`art-runs/yard-noir/final/B`) or a listed stand-in. It fails at the base (Ashworth's,
  Gorski's and the old miner's rows) and passes after.
- `catalog.test.ts` with its list rule widened to a person who stands only on an alternate figure.
- `story.one-face-one-person` (screen runs it, with and without the art on disk) prints none of the three two-looks
  faults and no new `story.no-own-picture`; the rest stand as the table above says.
- The art tables' tests and `pnpm yard art check --game four-dollars`.

### C13: the bible (engine)

**Files now.** Every file still tells the story before v2 in places (a search at the base: "four dollars", "the Long
Stair", "the Spur", "Hale's Shadow", "subpoena", "Dry Work", "Crown Line", "Landlord", "dot_willing", "Treasury",
"carbon"):

- `docs/yard/noir/bible/02-story.md` (467 lines): §1 the pitch (four dollars, a subpoena on the mayor) and the
  epigraph; §2 Augie's want; §5 the acts (Act 2 "Dry Work", Act 3's old boss and ending, *dot_willing*); §6 the
  foreshadowing; §7 the people (Ida's handkerchief, "It's four dollars."); §10 the enemies ("the League and the
  Landlord"); §11 the names; §12 Room 9 ("Again, from the four dollars.").
- `acts/run-whole.md`, `acts/act2-staged.md`, `acts/act3-staged.md`, `hub/office-and-city.md` (§2 and §12.2 "Four
  dollars on the blotter").
- `01-mechanics.md`: R1 to R7's rules are in (101, 107, 133, 183 to 193, traits at 188): check, nothing to add.
- `04-cards-and-relics.md:268` (The Float, "Ida's money.") and `:336` (V32's users list "Four Dollars").
- `packages/wiki/src/manual.ts`: no stale story word; 11,992 of its 12,000 words.
- `games/four-dollars/art/story.ts` reads `02-story.md` §2 (Look, Poses, the tie by act), §3 (opens with Harrow) and
  §10 (each enemy it names) for the art prompts; its tests fail when a section it reads is gone.

**What it does.** Story v2 C13 with story v3's row: S4 is not built, so C13 carries S4's rows in its own files (ruling
9). `02-story.md` tells the story as built: the hook (Ida's paper, the witness who is Augie), Ashworth met early by his
gray gloves, the acts as the game plays them (Act 1 On Account to the Ragman's loft; Act 2 Black Water to Sluice Gate
Nine, with Hale as its boss; Act 3 The Long Night: the Ball served on Ashworth, the Reading Room, Graves, the kit and
the Ashworth House), the seams and the ending (the court, the doorstep), the people (Dot's one look, Ida, Ashworth,
Hale, Gorski, Nell, Dunne as a person, Graves, Joe Mercer), the enemies (the Miner, Dunne's delegate, the Deep Shift,
the Diver, Ashworth as a boss, his Reflection), the names (The Float, Size Him Up), Room 9's scenes as built. Quoted
lines are the table's. The four staged and hub documents: every passage that tells the old story is rewritten to the
built game, or marked superseded with a pointer to `STORY.md`'s section and the content file that holds it now.
`04-cards-and-relics.md`'s two rows name The Float. The manual changes only if a rule's text changes, inside its cap.

**Check.** The art tables' tests (`games/four-dollars/art`, every look a prompt quotes is found); `pnpm wiki:check`;
the manual under 12,000 words; the search above over `docs/yard/noir/bible` lists only quoted history (a change log, a
record) and picture briefs.

### K7: the ending and Room 9 (screen)

**Files now.** `packages/client/src/run/Over.tsx:58-99` (`EndingPanels`, its own player: lines in a blockquote with
the name in capitals, no face beside any line, VOICE.md rule 1 broken on the run's last screens), `:181` (shows it);
`packages/client/src/run/Seam.tsx:83-100` (`CutscenePlayer`: faces beside lines through `speakerBust`, set words, the
Ledger's type only for `2-closing` at `:90`); `packages/client/src/shared/app/seam.ts:12` (`CutsceneId`);
`packages/client/src/shared/app/store.ts:307, 557, 1056` (`endingShown`, `nextEnding`); `Room9.tsx` (built by W10);
frames: `packages/sim/src/frames.ts`, `loops/frames.ts`, `loops/README.md:90`; `gfx/input/cutscene.spec.ts`; the e2e
specs that read `data-ending-panel`.

**What it does.** The won run's ending plays through `CutscenePlayer` as the cutscene `ending`: each panel full width,
its lines under it beside their speakers' faces (Augie's court line by his bust, Ida's and Dot's by theirs), the
Ledger's type on `panel.ledger` (`LedgerType page="ending"`), the set words, a press goes on, the hold as long as the
words take, and Esc ends the ending and goes to the summary. No string is added or changed. `EndingPanels` goes. Room 9
is built per W10 (one thing on the table a scene, the corner set in code, Strand's face beside his line): check it.

**Check.** A client test (`client/test/run/seam.test.ts` or a new one): the ending renders through the player, each
line beside its speaker's face; it fails on today's `Over.tsx`. `gfx/input/cutscene.spec.ts`: every ending panel's
lines fit at 1024 in two lines or fewer, Esc ends it. Frames `screen:cutscene` with `cutscene:ending` and `panel:<n>`,
one a panel, both last images. `room9.test.ts` and the Room 9 frames unchanged.

### K8: the rest of the screen words (screen checks it)

Built: Ida's paper on the blotter in Acts 1 and 2, "Ida's paper" under the pointer, opening to its witness line
(`Office.tsx:448`, `:643-649`), and the bare blotter with the kit in Act 3 (`:490`, `:653-673`); The Float on the
reward screen and in the wiki (stage 1). **Check:** `gfx/input/her-mark.spec.ts:89-110` in each act and
`client/test/run/her-mark.test.ts:241-262`; screen says so.

### The task's items

1. **Ashworth's one look (screen).** `PersonFace` cuts his face from `person.ashworth_lectern` (a measured head on that
   painting), `person/ashworth` leaves `FIGURES` and the catalog, and the art tables retire it. What the check then
   reads: no two-looks fault for him; he still owns `char.ashworth.idle` (the reader gives the kind `ashworth` his
   person), so no `story.no-own-picture`; `char.ashworth.idle` still carries Ashworth's Reflection (wave c's ruling 12).
   Screen reports the check's print after the change. For Graves on the butler's painting and the Reflection on
   Ashworth's, section 5 lists what the check would need to know.
2. **Flags named, meanings said (story; engine's test).** Every flag whose table meaning is a noun phrase gets a `name`
   (that phrase) and a `meaning` that is a sentence, in the table, in every act: Act 1 `letter_found`,
   `sorkin_tickets` (and C1's `sal_page`); Act 2 `survey_read`, `payroll_figure`, `plates_read`, `lapel_lamp`,
   `hill_signed`, `coyle_pages`; Act 3 has none; story reads every other meaning aloud as a clause after "if" and
   rewords any that does not read (`strike_broken`'s "One more man joins every case." among them). The census learns
   `content.flags[<id>].name` (`tools/words/content.ts:390`). What reads each field after the change: `conditionText`
   (`core/src/text/render.ts:144-146`) turns the meaning into the clause after "if" or "unless", so the wiki's swap
   sentence (`wiki/src/behaviour.ts:219-221`), its start and slot sentences (`wiki/src/cases.ts:68-90`) and the client's
   step and lead tips read "If you have Mr. Ashworth's letter when the fight starts"; the name shows where a flag is a
   thing held: `StepView.startedBy` (the Ball's tile), `wiki/src/cases.ts:75`, and `setFlag`'s text, which says "gives
   ‹name›" for a named flag (`core/src/ops/setFlag.ts:15-19`) where it said "sets *id*". Engine adds a wiki test that
   builds every flag-built sentence of the wiki (each flag set and unset in a condition, each start, each slot, each
   example's flag list, each flag page) and fails when one reads a noun phrase where a clause belongs; it fails on the
   base's content ("If Mr. Ashworth's letter when the fight starts", "It starts with 1 if a brass lamp pin"). Screen
   looks at the client's surfaces that print a flag (the band's step tip, a lead card that reads one, the Casebook, the
   receipt).
3. **The Rewrite tip (engine).** "When it fills, the next wave comes in and Rewrite step 2 to 4 of book." is
   `core/src/observe.ts:1063-1067` joining the clauses, with the case track's op text "rewrite step ‹n› to ‹goal›"
   (`packages/mechanics/src/case/ops/rewriteStep.ts:14-18`), capitalised as a keyword. The same text is an intent's
   (the Butler's "Turns Down the Lamps: Advance 1 and Rewrite step 1 to 4 of lens") and a rival's printed result. The
   anchor's worked examples pin it (`packages/content-anchor/examples/case.ts:161`, `examples/index.ts:326`), so the
   chassis's words stay and Her Mark states its own: a `Words` option the rewrite text reads (section 2), set in
   `packages/content-noir/src/words.ts`, which sits beside content and moves no content hash. The words name the step
   by its name and say what it becomes or asks now, as a person would say it ("Out the side door becomes Back away from
   the mirror" with its symbols), written under VOICE.md and listed for the maintainer with the anchor's exact lines.
   Her Mark's own worked examples that quote the old words (`packages/wiki/src/examples/case.ts:165`,
   `examples/index.ts:328`) follow.
4. **The wiki and the bible (engine; story).** A worked example past day 5 of an act with a calendar says the flag's
   meaning twice (`packages/wiki/src/examples.ts:301`, `:369`, the "Flags set" lists): engine finds the double and
   fixes it with a test. The bible's seams say Hard heals 80% where rule 186 and the content heal 90%
   (`games/four-dollars/bible/story.ts`, both seams; `story.seams` prints "heal 100%/80%"): story makes the bible true
   of the game. `games/four-dollars/bible/screens.json` does not exist and `parity.screen-list` (a T2 gate) fails on
   it: the check's own words say what it holds (`harness/reference/parity.ts:67-76`: `{ "marks": [{ table, screen,
   mark: "ours" | "changed" | "absent", why? }] }`, one mark a line of each parity table), so story writes it from the
   built screens: the reference table `yard/harness/reference/parity.json` has 15 lines (Title and character select;
   Neow (run start); Map; Top bar (every screen); Combat; Card reward; Combat rewards; Rest site; Merchant; Event (?
   room); Treasure; Boss relic choice; Deck view; Death and victory; Run history and compendium), and this game has no
   table of its own (`docs/yard/noir/research/parity.json` does not exist). `games/delve/bible/screens.json` is the
   model.
5. **Wave b's and c's leftovers.**
   - Dunne's hat at the open wheel (screen): Sluice Gate Nine shows "Dunne's green hat turning by the open valve wheel,
     and no Dunne" (`act2.read.md` screen 435); no picture paints it. A stand-in drawn in code over the plate at the
     valve wheel (`act2/spine.ts`: the wheel at x 0.05), no words, its key listed for the art run. No content change.
   - The Diver's *Stand Between* (engine): it gives 12 Block to `leftOfSelf` (`act2/enemies.ts:62`), and Sluice Gate
     Nine stands Hale, Diver, Diver (`act2/spine.ts:216`), so the second Diver shields the first. STORY v3 (`:906`) and
     the move's name say 12 Block to Hale: the move gives Mayor Hale the Block wherever the Diver stands (ruling 10),
     12 as built, with a test.
   - Feld and Joe Mercer (story reports): the documents give Joe no line (STORY v3 section 4's table: "(none)") and Feld
     no want (he is in no cast table; he brings leads and Act 3's day 9). Nothing is added; `story.cast-wants` keeps
     both, listed.
   - The person `hale` and `mayor_hale`'s id and `ART_OF` alias: listed, not done (ruling 12).
6. **`packages/client/gfx/known.ts`** (guarded, opened to the integrator for this wave only): the integrator's, after
   the wave's last record (section 5).
7. **Listed for the tuning wave**, each part adding any number it measures: the Ashworth House long and no threat (20
   to 79 turns, 0 to 8 HP lost) and won by beating everyone without its ending's steps; Graves able to stall a deck that
   cannot break him (113 turns); the trace's 101 items past the trace gate's 600 s test; Hale killing 42% of the
   expert's Hard runs that reach him; Act 1's pays (10 gold and heal 3 where story v2 said 15 and 5).
8. **The maintainer's**: the story reader `packages/lint/src/story/content.ts` (each house case read as a boss scene of
   one group, no step's line read, no late case known); the pinned readings in
   `harness/checks/story/test/story.test.ts`, listed with their new readings if they move, never edited.

---

## 2. The contract

The types and names one part writes and another reads. Each is additive.

### story writes; engine and screen read

```ts
// packages/content-noir/src/flags.ts
export const SAL_PAGE = flagId("sal_page");
// in `flags`: { id: SAL_PAGE, name: <the table's name>, meaning: <the table's sentence> }

// packages/core/src/content.ts:605, unchanged: every flag below gives `name`; its `meaning` is a sentence said to you
export type FlagDef = { readonly id: FlagId; readonly meaning: string; readonly name?: string };
// named after this wave: letter_found, sorkin_tickets, sal_page (Act 1, flags.ts);
// survey_read, payroll_figure, plates_read, lapel_lamp, hill_signed, coyle_pages (Act 2, act2/flags.ts)

// packages/content-noir/src/act3/spine.ts
export const BALL_EXHIBITS: NonEmpty<FlagId> = [LETTER_FOUND, SORKIN_TICKETS, SAL_PAGE, SURVEY_READ, PLATES_READ, PAYROLL_FIGURE, HILL_SIGNED, COYLE_PAGES];
// startFrom: [{ flags: BALL_EXHIBITS, amount: 1, cap: 3 }] and startProgress: [{ flag: LAPEL_LAMP, amount: 1 }], unchanged

// packages/content-noir/src/act1/cases.ts, Big Sal's Back Office
onClose: [eliteTake, setFlag(SAL_PAGE)]

// packages/content-noir/src/act1/spine.ts: the beat after each gate step
{ steps: [...], people: [{ who: DOT, at: <behind Augie, screen's number> }] } // her own person.dot: no `figure`
```

Engine's wiki test reads `game.content.flags` and the wiki's built sentences, never a word list, so it holds whatever
words story writes. Screen reads `StepView.startedBy` and `RunView.flagNames` as built.

### engine writes; nobody else reads it but through core's text

```ts
// packages/core/src/text/words.ts, Words (additive)
/**
 * How a Rewrite reads in a tip, an intent and a rival's result (rules 44, 45, 142). Absent: the chassis's "rewrite step
 * 2 to 4 of book", which the anchor's worked examples pin. "name": by the step's own name, as a person says it.
 */
readonly rewriteBy?: "number" | "name";

// packages/mechanics/src/case/ops/rewriteStep.ts: text(op, tc) reads wordsOf(tc.game).rewriteBy

// packages/core/src/ops.ts:184 (additive: a named target)
export type GainBlockOp = { readonly op: "gainBlock"; readonly amount: number; readonly target: SelOf<"self" | "leftOfSelf" | "named"> };
// packages/core/src/ops/gainBlock.ts: text names the target ("Mayor Hale gains 12 Block"); selectEnemies already reads `named`

// packages/content-noir/src/act2/enemies.ts:62
const standBetween = action("stand_between", "Stand Between", [{ op: "gainBlock", amount: 12, target: { sel: "named", enemy: MAYOR_HALE } }]);
```

The names are engine's to choose; these are the shapes. If engine finds a cleaner place for Her Mark's Rewrite words
than `Words`, it writes the shape here in its notes first, since the client shows whatever core prints.

### screen writes; nobody else reads it

```ts
// packages/client/src/shared/app/seam.ts:12
export type CutsceneId = `${number}-${"closing" | "opening"}` | "ending";

// packages/client/src/shared/assets/heads.ts: a person whose face is cut from a figure other than person/<id>
export const PERSON_FACE_FIGURE: Readonly<Record<string, string>> = { ashworth: "ashworth_lectern" };
// PERSON_HEADS.ashworth measured on person.ashworth_lectern's canvas

// packages/sim/src/frames.ts and loops/README.md: `screen:cutscene` with `cutscene:ending` and `panel:<n>`
```

---

## 3. Rulings

1. **C1 is mostly built.** Of C1's rows, only *sal_page*, *ragman_paying*'s day-9 meaning and Dot's step-out are left;
   the rest is the words build's (W1 to W13) and is not rebuilt. C1's files list `content/act1/boss.ts`: the boss's
   line lives on the case (`spine.ts:250`), and `boss.ts` holds the Ragman's pattern alone; it does not change.
2. **C1's words.** Story v2's and v3's C1 tables are superseded by the table (BUILD-WORDS section 3's C1 row). The table
   lacks *sal_page*'s name and meaning; story writes them (section 0 item 9). Its two entries for *ragman_paying* become
   one, carrying the plan's day-9 line.
3. **C1's check.** Its per-line limits (`ctest/story.test.ts` limits) are retired (WORDS rule 6). Its claim that the
   trace moves only in the loft's lines, step names and people no longer holds: *sal_page* starts the Ball higher for a
   run that closed Big Sal with fewer than three other exhibits (wave c's ruling 9 left the eighth for C1). Engine says
   which items moved and why.
4. **Dot's step-out** stands her on her own figure, `person.dot`, behind Augie: a pose the read-through describes, not a
   new look. Her five staged figures stay (W13) and the check's six-looks reading stays (listed).
5. **C1p is built.** Act 1's optional steps pay as the one tuning set them; story v2's 15 gold and heal of 5 are not
   built (owner 5.19: one tuning; no number moves for a story unit). Listed for the tuning wave.
6. **C12's renames are the table's.** The words table named every cast name (W1) and stands over story v2's C12 table:
   it kept "the footman", "the yard boss", "the Packard's driver", "the wagon driver", "the beat cop" and "the wagon
   cop", and renamed "the Ashworths' driver", "the gang boss", "the night boss" and "the special policeman". No content
   rename is left. C12's test drops v2's clause on job words, which the kept names would fail by the table's choice;
   the reader's "labels on two paintings, for a reader" list stands for a reader.
7. **Haller, Stanley and Leon Hatch are on their own paintings already.** The client draws a cast name with one figure
   on that figure whatever kind shows it (`resolve.ts:172`, screen look 5). The check reads otherwise because the reader
   matches a face by kind (`run.ts:73-78` gives every client face kind `debtor`; `content.ts:115`). No game file
   changes for it; listed (section 5).
8. **The road kid's lead-in stands.** "Old Tuesday sent me." on each card he brings is BUILD-WORDS W5's design and the
   bible's pinned default; story v3's refrains for C12 (the pea, the motorman) are already gone.
9. **C13 carries S4's bible rows.** S4 (stage 3) is not built, and its rows for `02-story.md` §1, §2, §5, §7, §12 and
   the relic (`04-cards-and-relics.md`) are in C13's files, so C13 writes them. The rest of S4 (`docs/yard/noir/ui/
   SPEC.md`, the harness's documents, `loops/README.md`'s and the client's README's mentions, the front door's notes,
   ledger rows L16, L18, LN3, LN5) is not this wave's: engine lists what its search finds there.
10. **The Diver protects Hale.** STORY v3 and the move's name say *Stand Between* gives Hale 12 Block; the content gives
    it to the enemy on its left, which for the second Diver is the first. The move takes a named target, Mayor Hale
    (an additive `GainBlockOp` target), so its text and its deed say the same; 12 stays. Play moves in Act 2's boss
    fight: engine records it.
11. **Rewrite's words are Her Mark's.** The chassis's op text stays as the anchor's examples pin it; Her Mark states its
    own through a `Words` option in `content-noir/src/words.ts`, which moves no content hash. The rules' texts keep
    "Rewrite" as the mechanic's name (rules 44, 45, 61, 142).
12. **The optional cleanups are not done.** Removing the person `hale` changes `game.content`, so every record's digest
    moves with the hash; removing `mayor_hale`'s `ART_OF` alias needs `char.mayor_hale.*` paintings the art folder
    lacks. Both stay and are listed, as wave b's ruling 3 left them.
13. **"The speakers"** live in `packages/content-noir/test/story.test.ts:472`, not in `packages/players/test`
    (which holds the text game's story test).
14. **The Act 3 office has no prop** (story v3's K8 row) and K4 built it in wave c: K8 is a check.
15. **The words tools re-key the trunk's moved log lines first.** Story's first run settles the 39 moved keys and the
    three changed texts of `protocol/src/narrate.ts` (shared by every game, not applied: `rekey.ts --with` an answer for
    each changed text, as wave c's fix did for two), before any other change.

---

## 4. The parts

Three parts, side by side, no file in two. Order inside a part follows the documents.

### story: C1 and C1p; item 2's content and words; the bible's data and screens.json; the words table; the story checks

**Paths.** `packages/content-noir/src/**` except `src/wiki/**`, `src/words.ts`, `src/act2/enemies.ts` and
`src/act2/spine.ts`; `packages/content-noir/test/**`; `games/four-dollars/bible/**`; `tools/words/**`;
`docs/yard/noir/words/**`; `notes/her-mark-4d.story.notes.md`.

**Task.** You build what is left of Act 1's story, name the flags, and keep the words table, the bible and the game
equal for all three parts. Read section 0, section 1's C1, C1p and items 2, 4 and 5, section 2 and section 3 first.
Start with the words tools (ruling 15): run `census.ts`, `census.ts sections` and `rekey.ts`, settle the trunk's 39
moved keys and its three changed texts in `packages/protocol/src/narrate.ts` with an answers file (`rekey.ts --with`),
then `join.ts` and `bible.ts`, so the five checks pass and `rekey.ts --dry-run` plans nothing before your first content
change. Then C1. Write *sal_page*'s name and meaning under VOICE.md, read them aloud, enter them in `act1.words.json`
with the reason, and list them; add `SAL_PAGE` to `flags.ts`, `setFlag(SAL_PAGE)` to Big Sal's `onClose`, and the flag
to `BALL_EXHIBITS` (eight, 1 each, cap 3); give *ragman_paying* the plan's day-9 line and make its two table entries
one; settle the other Act 1 `plan:` rows the game already shows or cuts (section 1, C1). Stand Dot on her own figure
behind Augie from the beat after each gate step in the Vault, the Roofs and the Cage, starting at 0.04, and take
screen's number once it has looked at the frames. Write C1's tests (section 1, C1's check). Then check C1p and say so.
Then item 2 in every act: each flag whose meaning is a noun phrase gets that phrase as its `name` and a sentence as its
`meaning`, each written under VOICE.md, entered in the act's section file with its reason and listed; read every other
meaning aloud as a clause after "if" and reword any that does not read; teach the census to read
`content.flags[<id>].name` (`tools/words/content.ts:390`). Then item 4's bible data: the seams in
`games/four-dollars/bible/story.ts` heal 90% on Hard as rule 186 and the content do, and
`games/four-dollars/bible/screens.json`, one mark for each of the reference table's 15 lines, written from the screens
as built (`games/delve/bible/screens.json` is the model; the why says how Her Mark's screen differs, in a sentence).
Keep `tools/words/bible.ts` placing every scene on what the game shows. After each change of yours, and whenever another
part asks, run the words tools (section 0 item 8); at your last change the five checks pass, `rekey.ts --dry-run` plans
nothing, and a second run of every tool changes no file. Ask engine to record once your content is in (C1 and item 2
together are one record). Then run the story checks on the built game (`pnpm yard check --check story.<id> --game
four-dollars --runs <your scratch>`, each of the fifteen, and `parity.screen-list`) and the guarded story tests
(`node_modules/.bin/vitest run --config harness/checks/story/test/vitest.config.ts`), and report: each finding against
the base reading in this note, what cleared it or why it stands; `story.cast-wants`'s Joe and Feld (nothing added,
item 5); the road kid's refrain (ruling 8); every pinned reading of `story.test.ts` that moves, with its new reading,
not edited; `parity.screen-list`'s verdict. For the integrator's first screen, list from the table every `plan:` and
`new:` entry still unbuilt and every line the game shows that the story documents cut, act by act. Every real defect
gets a regression test.

### engine: C13; items 3, 4 and the Diver; item 2's wiki test; the rules' text; the records

**Paths.** `packages/core/**`, `packages/mechanics/**`, `packages/protocol/**`, `packages/players/**`,
`packages/content-probe/**`, `packages/sim/**` except `packages/sim/src/frames.ts`, its tests and the guarded
`packages/sim/src/runlog-compare.ts`; `packages/wiki/**`; `packages/content-noir/src/wiki/**`,
`packages/content-noir/src/words.ts`, `packages/content-noir/src/act2/enemies.ts`,
`packages/content-noir/src/act2/spine.ts`; `docs/yard/noir/bible/**`; `notes/her-mark-4d.engine.notes.md`.

**Task.** You keep the rules, the wiki, the text game and the records true, fix the three engine-side leftovers, and make
the bible's prose true of the game. Read section 0, section 1's C13 and items 2 to 5, section 2 and section 3 first.
Item 3: give `Words` the option section 2 writes, have the rewrite op's text read it, set it in
`packages/content-noir/src/words.ts`, and word what a Rewrite does as a person would say it (the step's name, and what
it becomes or asks now) on every tip, intent and rival result that names one; write the wording under VOICE.md, list it
for the maintainer with the anchor's pinned lines (`packages/content-anchor/examples/case.ts:161`,
`examples/index.ts:326`) and the chassis's tests you leave as they are, and move Her Mark's own examples that quote the
old words; a test in Her Mark's side holds "When it fills, the next wave comes in and ..." to the new words on the
Ball's *Serve the papers*. Item 5's Diver: the additive `GainBlockOp` target, its text naming the one who gains, and
*Stand Between* giving Mayor Hale the 12 Block (ruling 10); fix the comment at `act2/spine.ts:215`; a test that both
Divers' move lands on Hale and that it fails on the base. Item 4: find the worked example that says a calendar flag's
meaning twice, fix it, and test it. Item 2's test: one wiki test that builds every flag-built sentence (each flag set
and unset in a condition, each start and slot, each example's flag list, each flag page) and fails when a noun phrase
stands where a clause belongs; it fails on the base's content and passes once story's names are in; change wiki code
only if a sentence still reads wrong with story's words, and say which. Then C13 (ruling 9): rewrite
`02-story.md`'s sections to the story as built, the staged and hub documents' stale passages, and
`04-cards-and-relics.md`'s two rows, quoting the table's lines; keep every section `games/four-dollars/art/story.ts`
reads, and run the art tables' tests; list what the search finds outside your files for S4's stage. Keep the rules'
texts equal (`01-mechanics.md` and `content-noir/src/wiki/rules.ts` word for word) for any rule text a change of yours
touches, and the manual under 12,000 words. You keep the records: record whenever a part asks after a change to
`game.content` or the narration, and at the end, once story's and your content are in, record all 101 trace items and
the text digest's sample; compare each item's play (result, act, day, action count) with the base record at 850dca4d5
and say why each one moved, by unit, as `her-mark-4c.md` does. Run `pnpm game --workers 2` and `pnpm game:soak
--workers 2`; a timeout under load is run again alone. Ask story for the words tools' run after any change that moves
a census key in `core/src/observe.ts`, `protocol/src/narrate.ts` or another source the census reads. Every real defect
gets a regression test. Your notes end with section 0 item 11's list, the numbers for the tuning wave you measured
(Hale's Hard death rate after the Diver's change, the house's length), and, for the integrator's first screen, what the
bible and the wiki still say that the game does not do.

### screen: K7, K8, C12's tables, item 1, Dunne's hat, C1's frames; the frames record and the browser loops

**Paths.** `packages/client/**` except `packages/client/gfx/known.ts` and `packages/client/src/shared/hooks/words.ts`
(guarded); `packages/sim/src/frames.ts` and its tests; `loops/frames.ts`, `loops/README.md`,
`loops/picture-diff.test.ts`; `games/four-dollars/art/**` (rows only, no image); `tools/art/**` except the guarded check
files (only if the art check asks); `notes/her-mark-4d.screen.notes.md`.

**Task.** You make the run's last screens and every face read as the story says. Read section 0, section 1's K7, K8,
C12 and items 1 and 5, section 2 and section 3 first. K7: play the won run's ending through `CutscenePlayer` as the
cutscene `ending` (section 1, K7), with each line beside its speaker's face, retire `EndingPanels`, and add the client
test that fails on today's ending; check Room 9 against W10 and say so. K8: run its two checks and say so. Item 1: cut
Ashworth's face from `person.ashworth_lectern` (measure the head on that painting), take `person/ashworth` out of
`FIGURES` and the catalog, widen `catalog.test.ts`'s list rule for a person who stands only on an alternate figure, and
retire the row in the art tables with its reason. C12: do the same for Gorski's `person/chairman` (his face is his
bust) and give the old miner his own row on `person.old_miner`, each only after you have shown the game draws the row
nowhere else; write `packages/client/test/assets/one-face.test.ts` (section 1, C12's check), failing on the base and
passing after; run `story.one-face-one-person` with and without the art on disk and report what it prints, fault by
fault, against section 1's table. Item 5: draw Dunne's hat at Sluice Gate Nine's open wheel in code over the plate, no
words, and list its key for the art run. C1: once story's Dot step-out is in, look at each boss form's frames after the
gate step at 1024 and 1440, and give story the mark where she stands clear behind Augie (with the number); look at the
Ball's tile naming *sal_page*'s exhibit, and at every client surface that prints a flag once story's names are in (the
band's step tip, a lead card that reads a flag, the Casebook, the receipt). Then inventory W13 for this wave: for every
picture BUILD-WORDS section 4 lists under Act 1 and "Act 3, the ending and Room 9", whether `art-runs/yard-noir/final/B`
holds it, the client draws a stand-in, or nothing shows it; list each missing one with its key for the art run (a
script you keep in your scratch is the lever). Add the frame tags and targets for the ending's panels, the boss forms
after Dot steps out, Ashworth's face at the Ball and Sluice Gate Nine's hat (`packages/sim/src/frames.ts`,
`loops/frames.ts`, `loops/README.md`), and once story's and engine's content is in run `pnpm game:frames --workers 2`
under the frames lock. Checks: the client's unit tests, `catalog.test.ts`, `cutscene.spec.ts` and `her-mark.spec.ts`;
the art tables' tests and `pnpm yard art check --game four-dollars`; `pnpm gfx --workers 2` and `pnpm gfx:input
--workers 2` under the browser lock on ports 4871 and up, every failure sorted into this wave's (fixed) and the base's
classes (listed; `gfx/known.ts` is the integrator's). Ask story for the words tools' run after any change that moves a
`file:line` the census reads, and for any string the table lacks. Every real defect gets a regression test. Your notes
end with section 0 item 11's list, the pictures changed and why, and, for the integrator's first screen, every picture
a run shows that the story documents say should look otherwise.

### Asks known now

| From | To | Ask |
|---|---|---|
| story | engine | Record once C1's and item 2's content is in (one record for both), and again at the end. |
| story | screen | Look at the boss forms after the gate step and give Dot's mark; look at the surfaces that print a flag. |
| screen | story | A mark that reads wrong in its frame, with the number; any string the table lacks, with the words and why. |
| screen, engine | story | The words tools' run after any change that moves a census key. |
| engine | story | Item 2's wiki test lands first and fails; it passes once story's names and meanings are in. |
| engine | screen | After the Diver's change, Sluice Gate Nine's intent chip and Block on Hale in a frame. |

---

## 5. For the integrator

- **Item 6.** After the wave's last record, re-key `packages/client/gfx/known.ts` (opened to the integrator for this
  wave only): each entry is kept under its new frame id only when the picture at that id still shows the finding the
  entry names (look at it); an entry of a retired case (the Spur, the Long Stair) is removed and listed with where its
  class lives now (the Landlord's chips class lives on in the house's glass); no entry is added to make a red picture
  pass.
- **The records.** Engine's trace (all 101 items) and text digest, and screen's frames, made once every part's content
  is in; if a part changes content after them, they are made again.
- **The report's first screen**, for the whole game from the title to the ending on each route: what a player still
  meets that the story documents say he should not, and what he does not meet that they say he should, joined from
  each part's list (section 0 item 11).
- **What the guarded checks would need to know** (`story.one-face-one-person`; none is edited):
  - Graves on `char.butler.idle` is Act 1's butler, one man (wave c's ruling 11): the reader would need a kind that
    names a person it is (Graves is the butler) or an alias table it reads (`catalog.ts ART_OF` `graves: "butler"`),
    so the painting carries one man under two kind ids.
  - Ashworth's Reflection on `char.ashworth.idle` is his own silvered double (ruling 12): the same, through `ART_OF`
    `ashworths_reflection: "ashworth"`, read as one figure in two states.
  - Benny Lusk on `char.benny_lusk.idle` as a person (`cast.ts DRAWN_AS_ENEMY` `benny: "benny_lusk"`) and as the kind:
    one man as a bystander and a fighter.
  - Haller, Stanley and Leon Hatch: a cast name with one figure is drawn on it whatever kind shows it
    (`client/src/shared/assets/resolve.ts:172`); `harness/checks/story/run.ts:73-78` gives every client face kind
    `debtor` and `packages/lint/src/story/content.ts:115` matches a face by kind.
  - Dot's five staged figures and Gorski's seat are poses of one look: the reader would read `cast.ts ALT_FIGURES` as
    poses of the person's own figure (`look: person.<id>`, as `content.ts:201` already does for a Debtor's face).
  - `pale_crawler_act2` and `mayor_hale` are aliases (`ART_OF`), wave b's ruling 3.
- **Pinned readings** in `harness/checks/story/test/story.test.ts` that may move: `:167` (Dot's six looks, if a figure
  changes), `:171-172` (the Pickpocket's and the Mack's names, ruling 7), `:238-243` (the road kid's refrain), the
  bible's seams if the 90% reading reaches a pin; story lists each with its new reading.
- **Items 7 and 8** joined from the parts' notes.
