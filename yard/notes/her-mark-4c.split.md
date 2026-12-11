# Her Mark, stage 4, wave c: the split

Run: 2026-12-10, branch `yard-her-acts`, at the trunk's 57c14f64a. This note splits Act 3 (story v3 `BUILD.md` section
5; story v2 `BUILD.md` section 6, step 4: R5 and R4, then C8 and C9, then C10, then K4; `BUILD-WORDS.md` section 3's rows
for the same units, and W11 and W13 for Act 3's pictures) and the eight items wave b left, into three parts for builders
who work side by side in this one worktree. It writes no game code. Paths are relative to `yard/` unless they start with
`docs/` or `art-runs/`.

## The branch

`git fetch`; `origin/yard-trunk` was 57c14f64a, two commits ahead of `yard-her-acts` (433344128) and none behind, so the
merge was a fast-forward with nothing to resolve. The two commits are wave b's merge into the trunk and the trunk's
`harness/checks/story/test/story.test.ts` readings after it. `pnpm-lock.yaml` did not move: no install. Pushed;
`origin/yard-her-acts` is 57c14f64a.

**The words tools at the base.** `join.ts --check` (2,225 entries) and `bible.ts --check` pass. `census.ts --check`,
`census.ts sections --check`, `apply.ts --check` ("17 gone") and `rekey.ts --dry-run` fail on the same 17 keys: client
keys of `packages/core/src/observe.ts` (8, moved 3 lines) and `packages/protocol/src/narrate.ts` (9, moved 1 line),
whose strings moved after the last census was written. No string changed. act3's first words run (`census.ts`, then `rekey.ts`) re-keys
them; nothing else is wrong at the base. Measured by writing the census into `docs/` and copying the three files back
byte for byte (`yard-hm-scratch/acts-c/census-probe/`).

## The wave

| Unit | What | Part |
|---|---|---|
| R5 | A step's start from a group of flags up to a cap, and from a kit piece (rule 141) | engine (the rule); act3 (the Ball, with C8) |
| R4 | The kit: its pieces, the deal, the carried chalk, the top-up, a beat that acts as it opens, a piece that swaps an action (rules 183, 189 to 193) | engine (the rule); act3 (the content, with C8 to C10) |
| C8 | The Ball served on Ashworth; Discovery on the Reading Room with the book | act3 |
| C9 | Act 3's elites and finds: Graves in Ashworth's Mirrors, every find, the truck's own driver | act3 |
| C10 | The Ashworth House: ten cases built from the kit; Ashworth the boss; Hale and his Shadow, the Long Stair and the Spur retired | act3 |
| K4 | The kit on screen: the run bar, the blotter, a lead's find, the receipt, the mirror's steps and pieces | screen |
| W11 (Act 3) | The words set on Act 3's pictures | screen |
| W13 (Act 3) | Act 3's pictures wired and its painted figures staged | screen (the client); act3 (the people in content) |
| Item 4 | No forced day's screen offers one choice, all three acts | screen |
| Item 5 | Down Number Nine's hint on both of its closes | screen |
| Item 6 | The meter op's bible line; the wiki's stale no-example entries | engine |
| Records | The trace (all 101 items) and the text digest | engine |

The task's eight items: (1) one kind named Mayor Hale, C10 (section 3, ruling 12); (2) the Ball's opening, C8 (rulings
4 to 7); (3) the story checks' Act 3 findings, C8 and C10 (rulings 8 and 18; what stands between the seam and the first
fight, act3's report); (4) the forced day, screen (ruling 24); (5) Down Number Nine's close, screen (ruling 25); (6) the
stale rule texts, engine (ruling 26); (7) the hints counted again, act3 (ruling 27); (8) listed only, each part's report
(ruling 28).

---

## 0. How three parts share one worktree

1. **Own paths only.** A part edits and commits only the paths section 4 gives it. Stage with `git add <path>...`, check
   `git diff --cached --name-only` before each commit, then push. Never `git add -A`, `git commit -a`, `git stash`,
   `reset`, `clean` or `rebase`. If `.git/index.lock` is held, another builder is committing: wait and retry.
2. **A file you do not own.** Write the ask under `## Asks` in your own notes file, naming the owner, with the exact
   words or code where you can. Each owner reads the other two notes files before each of its commits, does the ask in
   its next commit and writes `done <sha>` against it in its own notes. Never edit another part's file, even to fix a
   compile error.
3. **Tests see the whole tree**, other parts' unfinished edits included. A step that fails only in another part's paths
   is noted for that part and run again later, not fixed.
4. **The machine.** At most 2 workers for any sim: `pnpm game --workers 2`, the trace, the text digest and `pnpm
   game:frames --workers 2`. One browser at a time across all three parts: before `pnpm gfx`, `pnpm gfx:input`, a
   Playwright spec or a served build, run `mkdir -p loops/.cache && mkdir loops/.cache/her-mark-4c.browser.lock` from
   `yard/` (the second `mkdir` fails while another part holds it: wait and retry) and `rmdir` it once the browser and its
   server are closed. `pnpm game:frames` takes `loops/.cache/her-mark-4c.frames.lock` the same way. Start or stop no
   server on ports 4832 to 4870 (use 4871 and up). Never stop a process you did not start, and never by pattern. A
   timeout under load is run again alone before it is called a failure.
5. **Scratch** goes under `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-hm-scratch/acts-c/<part>/`, never
   `/tmp`.
6. **The records** are engine's alone: the trace (`packages/sim/test/trace/digest.txt`, `node packages/sim/bin/trace.ts
   --write --workers 2`, all 101 items) and the text digest's sample (`packages/sim/test/text/digest.txt`, `node
   packages/sim/bin/text-digest.ts --sample --out packages/sim/test/text/digest.txt --workers 2`). Every change to
   `game.content` and every change to the narration moves them. A part whose commit changes `game.content` asks engine
   to record; its unit is done at the head where the record lands and `pnpm game` is green apart from the guarded
   story-check readings section 5 lists. The story layer (`content-noir/src/story/**`, `city/**`, `telling.ts`) is
   outside `game.content` and moves neither.
7. **The rules' text** is engine's alone: `docs/yard/noir/bible/01-mechanics.md`, `04-cards-and-relics.md`,
   `acts/run-whole.md`, `packages/content-noir/src/wiki/**`, `packages/wiki/**`. The wiki's check holds the content's
   rule text to the bible's word for word and every number on a page to the game's data.
8. **The words table** is act3's alone: `docs/yard/noir/words/**` (the section files and every file the tools write) and
   `tools/words/**`. Every string a player reads is the table's, by key. A string another part needs and the table lacks
   is asked of act3 with the words and their reason. After any part's commit that moves a census key (a content object,
   or a `file:line` of the client's, core's or protocol's source, `set-words.ts` and `observe.ts` above all), act3 runs
   `node tools/words/census.ts`, `census.ts sections`, `rekey.ts` (with `--with <answers.json>` for what it lists),
   `join.ts` and `bible.ts`, then the checks: `census.ts --check`, `census.ts sections --check`, `join.ts --check`,
   `apply.ts --check`, `bible.ts --check` and `rekey.ts --dry-run` planning nothing.
9. **Words.** Each line comes from the table's entry by key (its `plan:` and `new:` entries are the lines for what is
   not built yet), never from `STORY.md` or a BUILD document. A line the table lacks is written under
   `docs/yard/noir/words/VOICE.md`, read aloud, entered in its section file with its reason, and listed in the part's
   report for the maintainer. Per-line word limits in the BUILD documents are retired (WORDS rule 6). An owner's detail
   keeps its dated comment in code, never in player text. Words on a picture are set in code in a measured box, never
   painted. A picture the art folder lacks is a stand-in drawn in code and listed with its key for the art run; generate
   no image. Every real defect gets a regression test. No new card, relic or enemy the documents do not name. One
   tuning: never bring back a second tuning's chooser. No number moves to make a story unit pass; the numbers the
   documents set for a piece they build or rebuild are built as written (their first pass), and any other number the
   story needs moved is listed for the tuning wave with its reason.
10. **Hands off:** `yard/harness` and every file on `harness/check-files.txt` (among them `packages/lint/src/story/**`,
    `packages/lock/src/**`, `packages/sim/src/runlog-compare.ts`, `packages/client/gfx/known.ts`,
    `packages/client/src/shared/hooks/words.ts`, `loops/client.ts`, `loops/facts.ts`, `loops/resize.ts`,
    `tools/art/check/rules.ts`, `measure.py`, `references/**`), the anchor (`packages/content-anchor`, `games/anchor`),
    `games/beast`, `games/delve`, `games/stub`, `packages/shell`, `runs/`, `notes/` but your own notes file,
    `playtests/`, and the census's records (story v3 `census.md` section 4). A story check that reads the game wrongly
    after your change is listed for the maintainer with the line that shows it, never edited. Every core type change is
    additive (an optional field or a new union member) so the anchor, whose content hash is pinned, still compiles and
    hashes the same.
11. **Notes:** `notes/her-mark-4c.<part>.notes.md`. Continue from it if it exists. Each part ends its notes with what it
    lists for the maintainer, the art run and the tuning wave.

---

## 1. The units

### R5: the exhibits' capped start (engine; act3 builds the Ball with C8)

**Files now.**

- `packages/core/src/content.ts:191-198` (`StepDef.startProgress`: `{ flag, amount }[]`, no cap, no group, no piece).
- `packages/mechanics/src/case/progress.ts:8-24` (`initCase`: adds `amount` for each set flag, then caps at the step's
  size).
- `packages/core/src/run/leads.ts:204-219` (`caseReads`, the flags a case reads for rule 105, reads `startProgress`).
- `packages/core/src/observe.ts:221-240` (`StepView`: no word of where a step's start came from).
- `packages/wiki/src/cases.ts:287` and `:376` (a step's start on its case page and on the flag's page).
- Rule 141: `docs/yard/noir/bible/01-mechanics.md:248`, `packages/content-noir/src/wiki/rules.ts:217`;
  `packages/wiki/data/no-example.json` "141" says "No step starts with progress from a flag yet.", false since Act 1.
- The Ball: `packages/content-noir/src/act3/spine.ts:56-59` (*Serve the papers* 4 of boot or lips, `lapel_lamp` +2).

**What it does.** Section 2's `StepDef.startFrom` (additive; `startProgress` keeps its shape, so no reader of it and no
anchor file changes). A group entry adds `amount` for each of its flags that is set, at most `cap` from the group; a
piece entry adds `amount` when the kit holds a piece of that kind as the encounter starts (R4's chalk, C10). The step's
whole start stays capped at its size. `caseReads` counts a group's flags; `StepView.startedBy` names what gave the step
its start (each set flag's `FlagDef.name`, else its meaning; each held piece's name), so the screen names the exhibits
under the pointer on *Serve the papers* (BUILD-WORDS C8: no case card lists them). Rule 141 (engine words it; ruling 1):
"A step can start the encounter with symbols on it, up to its size: for each named flag that is set; for the flags of a
named group, no more than the number the step names; and, in the last act, for a named piece the kit holds (rule 193)."

**Check.** `packages/core/test/engine/start-progress.test.ts` (new, the inline world): a step with a group of eight
flags at 1 each capped at 3 and one more flag at 1 starts at 0, 2 and 3 with 0, 2 and 5 of the group set, and 1 more
with the other flag; a piece entry starts with its amount only when the kit holds that kind; the start never passes the
step's size; `StepView.startedBy` names each source once. act3's content check: the Ball's *Serve the papers* on the
real content (C8). The wiki builds; `no-example.json` "141" is made true (item 6).

### R4: the kit, its deal, and the boss built from it (engine; act3 builds the content with C8 to C10)

**Files now.**

- `packages/core/src/content.ts`: no `PieceKind`; `PatternSwap.when` (`:123-127`) knows a step and a flag;
  `CaseStepDef` (`:309-330`), `BeatDef` (`:342-350`, no `onOpen`), `CaseDef` (`:412-452`, no `find`), `BossDef`
  (`:491-494`, no `topUp`), `ActDef` (`:496-535`, no `carried`). `packages/core/src/ops.ts:95-114` (`Condition`: no
  piece).
- `packages/core/src/state.ts:101-157` (`RunState`: no kit).
- `packages/core/src/run/days.ts:41-45` (`bossCase` reads the variants), `:54-88` (`startDay`: the boss on day 12, no
  top-up), `:98-128` (`endDay`: the next act starts with no carried piece).
- `packages/core/src/run/rewards.ts:211-273` (`closeCase`: no find; the last act's boss pays nothing, rule 102).
- `packages/core/src/run/flags.ts` (`runCondition` reads flag conditions).
- `packages/core/src/engine/encounter.ts:59-72` (`flagSwaps`: a swap for the whole encounter by flag only).
- `packages/core/src/engine/staging.ts:46-64` (`openNextBeat`: the beat's line, no `onOpen`).
- `packages/core/src/observe.ts:463-485` (`LeadView`), `:553-579` (`RunView`), `:221-240` (`StepView`).
- `packages/core/src/events.ts:44-156` (no kit event). `packages/protocol/src/narrate.ts`, `text.ts` (the text game).
- The scripted policies: `packages/sim/src` (`deferrer.ts` from wave b, `bots.ts`, `run-policy.ts`); no every-elite
  policy.
- The rules: `01-mechanics.md:72` (183), `:192` (105), `:197` (107), `:246` (139); the content's `wiki/rules.ts:54`,
  `:166`, `:170`, `:215`. Rules 187 (the hot tip) and 188 (traits) are taken (ruling 1).

**What it does.** Section 2's contract. The rules (engine words them; story v2's 187 to 191, renumbered):

- 183 gains: "A beat may do something as it opens, before its line."
- 189. **The kit:** in the last act you keep a kit of ritual pieces: the book, and at most three pieces of the other
  kinds (bell, candle, chant and chalk), each named for where it came from. A piece leaves the kit only as rule 191
  replaces it.
- 190. Pieces come in this way: Act 1's two chalk steps put the chalk in the kit as the last act starts; the midpoint
  gives the book; and a case that shows a find gives its piece as it closes if the kit lacks that kind and holds fewer
  than three pieces besides the book, and otherwise pays 15 gold.
- 191. An elite case's piece always goes in as it closes: it replaces the piece of its kind, or, if the kit holds three
  pieces besides the book, the oldest of them that did not come from an elite.
- 192. **(order)** As the last act's boss case starts, before its form is chosen (rule 107), a kit with fewer than two
  pieces besides the book gets as many as it lacks, each the missing kind whose symbol your deck holds most (ties in
  rule 1's order).
- 193. The last boss's form is the one for the kit's kinds: each piece is one step of its first beat, and a piece can
  swap an action for the whole encounter, as a flag does (rule 139).
- 105, 107 and 139 gain the piece where they say a flag (a boss form chosen by the kit; a swap by a piece held).

The engine: `RunState.kit` from the last act's day 1 (`carried` entries go in as that act starts, in `endDay` before
`startDay`); the deal as one pure function called as a case closes, before its gold, so a refused find's 15 gold joins
the case's (rule 102: the last act's boss pays nothing and has no find); the top-up in `startDay`'s boss branch before
`bossCase`; `{ cond: "piece" }` read by `runCondition`; `{ swap: "piece" }` in force from the encounter's start beside
`flagSwaps`; `BeatDef.onOpen` run in `openNextBeat` before the line is chosen, so a summoned speaker is in the room to
say it; the observation and the text game tell the kit, each lead's find and each piece event.

**Check.**

- `packages/core/test/run/kit.test.ts` (new, the inline world), one case a sentence of rules 189 to 192: a pool find
  given; refused for a held kind and for a full kit, with 15 gold; an elite replacing its kind; an elite replacing the
  oldest non-elite piece in a full kit; the book outside the cap; the carried chalk from either Act 1 flag; the top-up
  by the deck's symbols and by rule 1's order on a tie; a lead's find shown only when its case would give it today.
- `packages/core/test/engine/beat-open.test.ts` (new): a beat's `onOpen` runs before its line, once, whichever step
  filled last; a speaker it summons says the line.
- A swap by a piece (rule 193) in force from turn 1 and shown at once (in `kit.test.ts` or the encounter's tests).
- A property in `packages/sim/test` over dev[0..1000), Regular and Hard, the expert, mid, the deferrer and an
  every-elite policy (new; follows each elite lead the day it can): every kit at the boss holds the book and 2 or 3
  other pieces; it prints the kits' counts by kind and by size for the tuning wave (v2 section 5, question 9). It needs
  C10's content (an ask). If its run passes the soak's budget on 2 workers, run dev[0..300) and say so.
- `pnpm game` after the record.

### C8: the Ball and Discovery (act3)

**Files now.**

- `packages/content-noir/src/act3/spine.ts:42-70` (the Ball: Ashworth's eulogy as its opening, said `{ by: "enemy",
  enemy: ASHWORTH }` though no Ashworth is in its waves; the person Hale at the lectern and the subject of
  *Serve the papers*, key `serve_the_subpoena`, 4 of boot or lips, `lapel_lamp` +2; beat 2's line "Thank you, Mr.
  Sloane. I'll read every word." said as beat 2 opens, with Hale moved to the mirror; `rewritten("What is that", ...)`).
- `spine.ts:75-111` (the Reading Room: names and opening line are the table's, built; *Read one more page* only sets
  `joe_named`; `onClose` sets `rent_roll_read`; no find; Dot on her own figure).
- `packages/content-noir/src/act2/people.ts` (no Ashworth person, no portrait thing). `act3/flags.ts:17`
  (`league_knows`'s meaning is the table's, built).
- `packages/content-noir/test/story.test.ts:478-479` (the Ball listed as C8's in the speakers test);
  `test/lints.test.ts:440` (`page_nine` listed as paying nothing until C8).
- `tools/words/bible.ts:90, 92` (`a3.ball`, `a3.discovery` placed by case).

**What it does.** v2's C8 in the table's words:

- **The Ball.** Hale leaves the picture. Ashworth stands at the lectern as a person (`ashworth`, "Alderman Ashworth",
  `new:the-ball:person-name`, on `person.ashworth_lectern`; his name under him the first time, as every proper name).
  Hale's portrait in crepe stands as a thing (`hale_crepe`, on `person.hale_crepe`; ruling 5). The opening line is the
  table's (built), now `{ by: "person", person: ASHWORTH }`. *Serve the papers* (key `serve_the_papers`, ruling 6): 6 of
  boot or lips, its subject Ashworth; `startFrom` the exhibits group (`letter_found`, `sorkin_tickets`, `survey_read`,
  `plates_read`, `payroll_figure`, `hill_signed`, `coyle_pages`; ruling 9) at 1 each up to 3; `startProgress`
  `lapel_lamp` +1. Ashworth's "Thank you, Mr. Sloane. I'll read every word." moves to the step's `line`, said as it
  fills while he stands at the lectern (rule 175; ruling 7); beat 2 opens on `panel.ball` with nobody at the lectern.
  The Rewrite's name is the plan key's (`plan:STORY.md §5.3 [names] #2`, "Back away from the mirror"). Enemies, waves,
  Scene and closes as built.
- **Discovery** is the Reading Room (name, title, lead card, steps and opening line the table's, built). *Read one more
  page* pays a second card choice (`reward card normal`) beside `joe_named`. `rent_roll_read` retires with its `onClose`
  and reads (C10's boss read it). Its find is the book, "The Trust's books" (`new:reward:find:the-reading-room`), on
  `piece/page_one` (BUILD-WORDS C8: the book's find is page one's picture). Dot sits at the long table on
  `person.dot_ledgers` (`figure`).
- **Words:** `league_knows` and the closes are the table's, built. The plan's case-card opening, list and closes are cut
  (ruling 4).

**Check.** A content test (in `acts-2-3.test.ts` or a new `act3.test.ts`): the Ball's *Serve the papers* starts at 0,
2 and 3 with 0, 2 and 5 exhibits, and 1 more with `lapel_lamp`; nobody named Hale stands in the Ball; Ashworth is the
step's subject and says both his lines as a person. `lints.test.ts` optionalPays with `page_nine`'s exception gone.
`story.test.ts` "the speakers" with the Ball's `later` exception gone. `pnpm game` after the record.

### C9: Act 3's elites and finds (act3)

**Files now.**

- `packages/content-noir/src/act3/enemies.ts:93-104` (the elite `ashworth`, "Alderman Ashworth", 100 HP: the table
  names his moves as Graves's), `:21` (`ASHWORTH`). Act 1's butler is `butler` (`act1/enemies.ts:23, 136`), the same
  man (`bust/graves` was painted from `char.butler`).
- `packages/content-noir/src/act3/cases.ts:120-150` (Ashworth's Mirrors: Ashworth in his wave, opening `{ by: "enemy",
  enemy: ASHWORTH }`, step `defeat_alderman_ashworth` named "Defeat Graves", `onClose` `mirror_broken`), `:181`
  (`hymn_broken`), `:209` (`october_struck`), `:114` (`column_pulled`); no case has a find.
- `packages/content-noir/src/act3/street.ts:80-95` (the truck's driver is Act 1's `DRIVER` on `person.driver`),
  `:179-198` (the Last Car: nobody in the picture).
- `packages/content-noir/src/story/act3.ts:69-74` (the Mirrors' close, Graves's, built).

**What it does.** v2's C9 in the table's names:

- **Graves** (`graves`, `new:ashworths-mirrors:enemy-name`, drawn on `char.butler`; ruling 11), elite, 100 HP: opens
  with *Look You Over* (2 Shaken; `a_long_look`), with `letter_found` *Hesitate*, with `letter_burned` *Stand Firm* (2
  Grit); then *Carving Knife* 14 (`new:ashworths-mirrors:intent:carving-knife`), *Bar the Door* (18 Block, 2 Grit;
  `turn_away`), *Carving Knife* 14, *Ring for Help* (a Guest from Below, up to 1; `new:ashworths-mirrors:intent:bell-pull`).
  He replaces Ashworth in the Mirrors' second wave and says its opening; the step key becomes `defeat_graves`.
- **Finds** (the table's names; pictures from `art-runs/yard-noir/final/B-frozen-words3/piece.*`): Mirrors bell "A
  service bell"; the Choir chant "The choir's hymn"; Every Death candle "A black candle"; the Man in the Rain chalk
  "Yellow chalk"; the Lamplighters' Round candle "A lamplighter's taper" (`piece/taper`); Stop Press chant "A hymn
  verse"; Rats in the Coal Cellar (Act 3) candle "A tallow candle" (`piece/tallow`); Coffee in the Jungle (Act 3) chalk
  "Tuesday's chalk" (`piece/tuesday_chalk`); the Last Car bell "A trolley bell" (`piece/trolley_bell`). The others on
  their kind's `piece/<kind>`.
- **Flags:** `mirror_broken`, `hymn_broken`, `october_struck`, `column_pulled` retire. The old boss reads all four, so
  they retire in C10's commit (ruling 16). *Break the hymn* stays.
- **People:** the truck's driver is his own man (`laundry_driver`, on `person.laundry_driver`; ruling 13). The rest of
  C9's rows (closes, casts, the Recorder's line, the night wire) are the table's, built (`apply.ts --check`).

**Check.** A content test: each find's kind and name; six pool and street cases and three elites carry finds; the Ball
and the truck carry none. The encounter lints on the Mirrors with Graves (`encounter-lints.ts`). `story.test.ts` "the
speakers" (Graves says the Mirrors' opening, in the room from his waiting wave). `pnpm game` after the record.

### C10: the Ashworth House (act3)

**Files now.**

- `packages/content-noir/src/act3/spine.ts:113-229` (the Long Stair, named "The Ashworth House" by the table, and the
  Spur: Hale the boss, Hale's Shadow, the black lamp, *Talk Dot down*, Dot on the dais in the League's coat
  (`person.dot_league`), the Landlord scene; `act3BossDef` chooses the Spur by `survey_read`), `:241-249` (the ending,
  built: no `dot_willing`), `:251-252`.
- `packages/content-noir/src/act3/enemies.ts:20, 24, 78-83, 119-152` (`hales_shadow` named "Ashworth's Reflection" by the
  table; `hale` "Mayor Hale", 250 HP). `act3/flags.ts:8-14` (`rent_roll_read`, `dot_willing` and the four of C9).
- `packages/content-noir/src/story/act3.ts:15-21, 139-141` (the boss's close on both forms, `close/ashworth_house`).
- `packages/content-noir/src/city/harrow.ts:148-149` (the boss's pins by the old ids).
- `packages/content-noir/test/acts-2-3.test.ts:36-41` (the counts: Hale and his Shadow, two boss forms), `:226-240`
  (Hale's lamp swaps), `:255` (`dot_willing` in the ending's run); `content.test.ts:489-494` (`dot_willing`'s
  exceptions); `lints.test.ts:441-442`; `story.test.ts:27, 376` (`THE_SPUR`); `encounter-lints.ts` (flag swaps only).
- `tools/words/bible.ts:104, 131` (`a3.house` placed on `the_long_stair`; Ashworth's beat line PLANNED).

**What it does.** v2's C10 in the table's words:

- `packages/content-noir/src/act3/house.ts` (new), `houseFor(kinds)`: the case for a kit, id
  `the_ashworth_house_<kinds>` with the non-book kinds held in rule 1's order (bell, candle, chant, chalk), named "The
  Ashworth House" (the table), on `bg/case/under_crown_hill`. Ten cases (the book and two or three of the four), each a
  `BossDef.variants` entry whose `when` names every non-book kind as held or not (`{ cond: "piece" }`); the fallback is
  one of the ten (the top-up leaves no kit outside them).
- **Beat 1:** one step per piece, all open together, eight symbols in all: *Read the names* (book), *Ring the bell*
  (boot), *Light the candle* (lens), *Say the words* (lips), *Chalk a door* (key; the table's name for *Draw the door*);
  with three pieces 3, 3 and 2, the book's the 2; with four, 2 each. Each step names its `piece`, its `at` along the dais
  before the glass. No line on *Read the names* (cut by the table). First wave two Ushers; two Guests from Below as the
  last wave, whenever the room is cleared (rule 182). The Scene is "The Mirror" (the table): *Something Reaches Out* 7 to
  Augie, alternating *A Guest Steps Out* (a Guest, up to 1).
- **Beat 2** opens on `panel.mirror_open` and the reverse shot of the chamber (ruling 21); its `onOpen` flees the
  Ushers, summons Ashworth, and swaps the glass's two actions for one that does nothing (a name the table lacks: ruling
  22); then Ashworth's line, the table's "Come in, Mr. Sloane. That one is yours." (`{ by: "enemy", enemy: ASHWORTH }`).
  Together: *Defeat Alderman Ashworth* and *Open the windows* (5 of book or lips). Rival "His reflection steps out", 3
  boxes, advanced by Ashworth; full, it summons Ashworth's Reflection (up to 1).
- **Beat 3:** *Back through the glass*, 4 of key or boot, `startFrom` `{ piece: "chalk", amount: 2 }`. No line (cut).
- **Ashworth** (`ashworth`, "Alderman Ashworth", the table; `role: "boss"`, 260 HP, on `char.ashworth`; ruling 11): the
  cycle *His Reflection Stirs* (Advance 1, 1 Grit), *Glass Edge* 14 and 1 Grit, *Hide in the Dark* (18 Block), *His
  Reflection Stirs*, *Make You Look* (8, 2 Shaken, 2 Exposed, 1 Grit; `show_you_yourself`), *Call a Guest* (up to 2);
  swaps by piece for the whole encounter: the chant turns both of the first into *The Hymn Holds It Back* (6), the candle
  the third into *The Candle Finds Him* (6), the bell the sixth into *The House Is Quiet* (6). Names from the table's
  `plan:STORY.md §8.1` and `new:the-ashworth-house:intent:advance` keys.
- **Ashworth's Reflection** (`ashworths_reflection`, the table's name; ruling 12): Hale's Shadow's built numbers (70 HP,
  *Lunge* 16 and 1 Grit, alternating *Stand Over You*, 3 Exposed), drawn on `char.ashworth` silvered by the client.
- **The top-up names** (`BossDef.topUp`): "The gate bell", "A hall candle", "The servants' hymn", "Tuesday's mark on the
  gate". **The carried chalk** (Act 3's `ActDef.carried`): with `tuesday_taught` "Tuesday's mark"
  (`new:run-bar:kit:tuesday-taught`), else with `mark_copied` "A mark in the notebook".
- **Retired:** the Long Stair, the Spur, Hale's Act 3 definition (`hale`), Hale's Shadow (`hales_shadow`), *Smash the
  black lamp*, *Talk Dot down*, `dot_willing`, `rent_roll_read`, `mirror_broken`, `hymn_broken`, `october_struck`,
  `column_pulled`, the Alderman Ashworth elite definition (the id goes to the boss), Dot on the dais
  (`person.dot_league`). Their table entries are cut or re-keyed (`rekey.ts --with`).
- **Story layer:** each house case closes on `close/ashworth_house` with no words, as built; the boss's map pins by the
  new ids.

**Check.** `packages/content-noir/test/house.test.ts` (new): each case's beat 1 has one step per piece and asks 8
symbols; with the chant the meter never advances; without it the Reflection arrives on Ashworth's 7th action; with the
chalk *Back through the glass* starts at 2; every kit rules 190 to 192 can leave (the book and 2 or 3 of the four)
matches exactly one variant (an enumeration; engine's sim adds the kits it measured). The encounter lints
(`encounter-lints.ts` taught piece swaps) over all ten cases with every swap the kit makes: lint 16 and lint 17 hold on
each. The counts test (`acts-2-3.test.ts:36`) follows the plan. `lints.test.ts` optionalPays with no exception left.
`content.test.ts` with `dot_willing`'s exceptions gone. `pnpm game` after the record.

### K4: the kit on screen (screen)

**Files now.** `packages/client/src/shared/ui/RunBar.tsx` (relics at `:153`, no kit); `run/hub/Office.tsx:428, 460`
(Act 3's blotter bare; no pieces); `run/LeadCard.tsx:179-190` (the pay row), `run/hub/CityMap.tsx:68`,
`run/hub/District.tsx:86` (a pin's pay); `run/Reward.tsx:40-70` and `shared/session/receipt.ts:43-70` (the receipt from
the encounter-end events); `encounter/CaseBand.tsx`, `encounter/band.ts` (a step's tile); `stage/director.ts`,
`stage/look.ts:37` and `stage/look-layer.ts:98` (the Landlord in the chamber's mirror); `shared/session/profile.ts:19`
(`taught`).

**What it does.** v2's K4, as BUILD-WORDS W4 and W7 leave it (no case card, so no margin list at Discovery and no boss
card; "On the way down:" is cut):

- The run bar has four slots in Act 3 from its day 1, each a piece's small picture, its name under the pointer; the
  first piece a profile sees land brings the note `new:run-bar:kit:note` once.
- The Act 3 office's bare blotter carries the kit's pieces.
- A lead whose case would give a piece today shows it beside the pay, on its card and its pin (`LeadView.find`); the pin
  loses it the day the kit would no longer take it.
- The receipt shows a closing case's find (the `piece` event, and what it replaced) or its 15 gold (`pieceRefused`).
- The boss's top-up fills the run bar's slots as the boss opens (the `piece` events from `topUp`).
- At the mirror each of beat 1's steps wears its piece (`StepView.piece`) and stands at its mark along the dais; as it
  fills, its piece is set there (the book open, the bell beside it, the candle lit, the hymn sheet unfolded, the chalked
  door before the glass), so the run's rite stands assembled before `panel.mirror_open`.
- Beat 2's answered actions show their new names in place (the engine's swaps), with no caption.
- The Reflection drawn on Ashworth's poses, silvered.

**Frames.** The Act 3 office with 0, 1, 3 and 4 pieces; the run bar with 2 and 4; a lead pin and card with a find; the
receipt with a find and with 15 gold; beat 1 at 3 and at 4 pieces, with none, one and all of their pieces set; beat 2
with each answered action's intent; the Reflection.

**Check.** `gfx/input/chips.spec.ts`: every piece's tooltip; a pin's piece gone the day the kit fills. The client's unit
tests for the run bar's slots and the receipt's find. `pnpm gfx`, `pnpm gfx:input`.

### W11 for Act 3: the words set on its pictures (screen)

**Files now.** `packages/client/src/run/set-words.ts` (`SET_WORDS`: Act 3's found things are set, `:360-375`: the
Stop Press proof, the Reading Room's row, Every Death's two signatures; the ending's Ledger in `run/Over.tsx`);
`client/test/run/set-words.test.ts`, `client/gfx/input/set-words.spec.ts`.

**What it does.** Sets, each from its table key, in a box measured on its painting:

- `panel/a3.clerk`: «PLAINTIFF» and «Dorothy Pruitt» (`new:act3-open-panel-3:form`, `:name`), if the painting has a
  blank (the words build measured none: measure it with `art-runs/yard-noir/catalog/B/words2tools/blank.py`); if not,
  listed for the art run with the keys.
- The Ball's banner «THE CIVIC IMPROVEMENT LEAGUE» (`new:the-ball:banner`) on the Ball's plate, if its painting has a
  blank banner; the art run did not reach it ("the plate has two stage cuts"), so expect to list it for the art run.
- Checked again where the built Act 3 now shows them: `close/stop_press.fire_unanswered`, `close/reading_room`,
  `close/every_death`, `panel/a3.carbon`, the ending's `panel.ledger`.

**Check.** `set-words.spec.ts` on each newly set picture at 1024 and 1440 wide: every word's box inside its blank, none
overflowing, at 13.5 px or more at 1024; `set-words.test.ts`; each frame looked at, at play size.

### W13 for Act 3: its pictures wired, its painted figures staged (screen; act3 puts the people in content)

**Files now.** `packages/client/src/shared/assets/catalog.ts:80` (`ART_OF`: `mayor_hale`, `pale_crawler_act2`),
`catalog.gen.ts` (`pnpm client:art`), `assets/cast.ts` (`FIGURES`, `ALT_FIGURES`, `PEOPLE` hold `hale`, `dot_league`),
`assets/settings.ts:100-107` (Act 3's cases by the old ids, `the_long_stair`, `the_spur`), the per-kind tables
(`shared/theme/weight.ts:25-28`, `shared/assets/heads.ts:57-60`, `assets/figures.ts:702-706`, `assets/busts.ts`,
`stage/director.ts:215`), `stage/rig.ts:50` (`STILL` already holds `black_candle`, `hale_crepe`), `stage/scene.ts`,
`games/four-dollars/art/**` (the art tables, only if a check asks).

**What is painted** (`final/B-frozen-words3`): `person.ashworth_lectern`, `person.hale_crepe`, `person.dot_ledgers`,
`person.forty_first`, `person.marked_man`, `person.black_candle`, `person.laundry_driver`, `piece.book`, `.bell`,
`.candle`, `.chant`, `.chalk`, `.page_one`, `.taper`, `.tallow`, `.tuesday_chalk`, `.trolley_bell`,
`char.ashworth.{idle,attack,attack2,hit,defeat}`, `char.butler.{idle,attack,hit}` (no defeat), `panel.mirror_open`,
`scene.landlord`, `bg.case.under_crown_hill`, `close.ashworth_house`, `close.ball`, `panel.ball`, `panel.ball.papers`.
Not reached: the Ball's banner and dark ballroom, Ashworth's study of mirrors with Graves, Ashworth pointing at the empty
window.

**What it does.** The catalog holds every key Act 3's content names; `ART_OF` maps `graves` to `butler` and
`ashworths_reflection` to `ashworth` (with the client's silvering); the new kinds and people stand in every client table
they need, and the retired ones leave the tables no check needs them in; the ten house cases share the chamber's
settings; a pose a kind lacks falls back as the stage does; things stand still. Each staged figure is looked at in its
frame: Ashworth at the lectern and Hale's portrait in crepe at the Ball, Dot at the Reading Room's table, the truck's
own driver, the marked man on the Last Car, the black candle at Every Death, the Forty-First (ruling 14). A mark that
reads wrong is asked of act3 with the number. The e2e driver (`e2e/drive.ts`) crosses the Ball and the house.

**Check.** The client's catalog test; `pnpm yard art check --game four-dollars` (coverage on Act 3's new keys);
`client/test/stage/paintings.test.ts`, `motion.test.ts`; the frames of each staged case; `pnpm gfx`, `pnpm gfx:input`.

### Item 4: no forced day offers one choice (screen)

**Files now.** `run/hub/Office.tsx:256-296` (`CaseFile`: every lead's card with FOLLOW, all but the forced one disabled
with "Another lead must be followed today."), `run/LeadCard.tsx:39-60, 354` (`MustFollowLine`, "You must follow the
ringed lead today."), `run/hub/CityMap.tsx:206, 375`, `run/hub/District.tsx:197`; core's `boardActions`
(`core/src/run/days.ts:193-214`) gives a forced day the forced lead's routes and nothing else (no day off, no walk).

**What it does.** Ruling 24. **Check.** A client test that renders the case file and the map on a forced day (rule 120
and rule 132, any act) and finds no FOLLOW that cannot be pressed and no screen whose one control is that lead's: it
fails on today's screen. Frames: Act 2's day 10 forced (route 4 of wave b's look: Hard's ringed elite on day 9, the
midpoint on day 10), Act 1's and Act 3's forced midpoint day. `e2e/drive.ts` follows a forced day the new way.

### Item 5: Down Number Nine's hint on both closes (screen)

**Files now.** `packages/content-noir/src/story/act2.ts:28` (the close's picture: `close/down_number_nine`, with
`walt_home` `close/down_number_nine.walt_home`); `client/src/run/set-words.ts:331-340` (the crates' stencil, set on the
first picture only: "The walt_home picture has no crates"); `run/hub/Close.tsx` (the found thing in front of the dimmed
place).

**What it does.** Ruling 25. **Check.** A client test: the `walt_home` close draws «Consigned to C. Ashworth» and «Civic
Improvement League · Crown Hill» (fails today); `set-words.spec.ts` on the stand-in at 1024 and 1440; both closes
looked at.

### Item 6 and the records (engine)

`docs/yard/noir/bible/04-cards-and-relics.md:307` (V14) says the meter op does nothing on a full meter; wave b's ruling 9
made it take boxes off a full one, its result never again. `packages/wiki/data/no-example.json`: 125 and 136 ("Acts 2
and 3, which do not exist yet"), 140 ("No enemy reacts when a step fills yet"), 141 ("No step starts with progress from
a flag yet"), 142 (Rewrites), 143 (Drunk), 144 (temporary cards), 145 and 158 ("Only Act 1 exists"). Each is made true
of the game after this wave: a worked example where the wiki's examples can show it, else a `why` that says what is
true. The records: section 0 item 6.

---

## 2. The contract

Types and signatures a unit changes that another part reads. Write them as here; a part that needs a change to one asks
its owner. Engine lands these types in its first commit, before any logic, compiling and changing no behaviour, so act3
and screen build against them. Every change is additive (section 0 item 10).

### Engine (R5, R4)

```ts
// packages/core/src/content.ts

/** Rules 189-193: the five kinds of ritual piece; the book sits outside the kit's cap of three. */
export type PieceKind = "book" | "bell" | "candle" | "chant" | "chalk";

/**
 * Rule 190: a piece as content names it: its kind, its name (where it came from, the table's words) and its picture, an
 * art key (`piece/<id>`); absent, its kind's `piece/<kind>`.
 */
export type FindDef = { readonly kind: PieceKind; readonly name: string; readonly picture?: string };

/** Rules 141 and 193: start progress beside `startProgress`. */
export type StartFrom =
  /** Rule 141: `amount` for each of `flags` that is set, no more than `cap` from the group (the Ball's exhibits: 1 each, up to 3). */
  | { readonly flags: NonEmpty<FlagId>; readonly amount: number; readonly cap: number }
  /** Rule 193: `amount` when the kit holds a piece of `piece` as the encounter starts (the chalk: Back through the glass starts with 2). */
  | { readonly piece: PieceKind; readonly amount: number };

export type StepDef = {
  readonly name: string;
  readonly goals: StepGoals;
  readonly onFill: Effect;
  readonly startProgress: readonly { readonly flag: FlagId; readonly amount: number }[];
  /** Rules 141, 193: more start progress, after startProgress's; the step's whole start stays capped at its size. Absent: none. */
  readonly startFrom?: readonly StartFrom[];
};

export type PatternSwap = {
  readonly when:
    | { readonly swap: "stepFilled"; readonly step: StepKey }
    | { readonly swap: "flag"; readonly flag: FlagId }
    /** Rules 139, 193: for the whole encounter when the kit holds a piece of `kind` as it starts. */
    | { readonly swap: "piece"; readonly kind: PieceKind };
  readonly from: ActionId;
  readonly to: ActionId;
};

export type CaseStepDef = StepDef & {
  /* key, at, pose, faces, subject, names, line: as now */
  /** Rule 193: the kit's piece this step is worked with. No rule reads it; the observation gives the kit's piece of this kind on the step. */
  readonly piece?: PieceKind;
};

export type BeatDef = {
  /* steps, place, people, line, panel: as now */
  /** Rule 183: done as the beat opens, before its line is chosen and said; the caseEffect slot (summon, flee, swapAction). Absent: nothing. */
  readonly onOpen?: Effect;
};

export type CaseDef = {
  /* as now */
  /** Rule 190: the piece this case gives as it closes, cracked or passed, when the kit takes it; else 15 gold. Absent: none. */
  readonly find?: FindDef;
};

export type BossDef = {
  readonly variants: readonly { readonly when: readonly Condition[]; readonly case: CaseId }[];
  readonly fallback: CaseId;
  /** Rule 192: the names of the pieces a thin kit is topped up with as the boss case starts, one for each kind but the book (pictures: `piece/<kind>`). Absent: no top-up. */
  readonly topUp?: Readonly<Record<Exclude<PieceKind, "book">, string>>;
};

export type ActDef = {
  /* as now */
  /** Rule 190: pieces the act's kit starts with, from earlier acts' flags (Act 3's chalk from Act 1); each entry whose conditions all hold puts its piece in as the act starts, the first of a kind only. Absent: none. */
  readonly carried?: readonly { readonly when: readonly Condition[]; readonly find: FindDef }[];
};

// packages/core/src/ops.ts
export type Condition =
  /* ...as now... */
  /** Rules 105, 107, 139, 193: the kit holds (held: true) or does not hold a piece of this kind. */
  | { readonly cond: "piece"; readonly kind: PieceKind; readonly held: boolean };

// packages/core/src/state.ts
/** Rules 189-192: a piece in the kit: what content named it, where it came from, and whether an elite gave it (rule 191). */
export type KitPiece = FindDef & { readonly from: CaseId | "carried" | "topUp"; readonly elite: boolean };

export type RunState = {
  /* as now */
  /** Rule 189: the kit of the act that keeps one (the last), in the order its pieces went in. Absent before that act and in a save from before the kit: read as empty. */
  kit?: KitPiece[];
};

// packages/core/src/events.ts: the union gains
  /** Rules 190-192: a piece went into the kit (as a case closed, as the act started, or as its boss case started); `replaced`, the piece it put out (rule 191), or null. */
  | { readonly e: "piece"; readonly piece: KitPiece; readonly replaced: KitPiece | null }
  /** Rule 190: a case's find the kit did not take; its 15 gold follows as a `gold` event in the same block. */
  | { readonly e: "pieceRefused"; readonly find: FindDef; readonly case: CaseId }

// packages/core/src/observe.ts
/** A kit piece as the screens draw it: its picture resolved (the find's, else `piece/<kind>`). */
export type KitPieceView = Omit<KitPiece, "picture"> & { readonly picture: string };
// RunView gains:   readonly kit?: readonly KitPieceView[];
//   present, possibly empty, in the act that keeps a kit (rule 189), from its day 1; absent before.
// LeadView gains:  readonly find?: KitPieceView;
//   the piece its case would give if it closed today and the kit would take it (rule 190; STORY 8.2), `from` the case,
//   `elite` its tier's; absent otherwise. A split lead's: its first route's.
// StepView gains:  readonly piece?: KitPieceView;
//   the kit's piece of the step's `piece` kind (rule 193); absent when the step names none.
// StepView gains:  readonly startedBy?: readonly string[];
//   what gave the step its start this encounter, in order: each set flag's FlagDef.name, else its meaning, and each held
//   piece's name (rules 105, 141; BUILD-WORDS C8: the exhibits under the pointer on Serve the papers); absent when none.

// packages/core/src/run (engine's choice of file; act3's tests may call it)
/** Rule 190's deal, pure: what closing `def` would do to `kit` (the piece in, and what it replaces; refused for 15 gold; or nothing). */
export function dealFind(kit: readonly KitPiece[], def: CaseDef): { readonly piece: KitPiece; readonly replaced: KitPiece | null } | { readonly refused: FindDef; readonly gold: number } | null;
```

The rule's numbers (the cap of three besides the book, the top-up to two, the refused find's 15 gold) are the
documents'; engine says where each lives. Engine raises the save schema only if a save from the trunk cannot read a run
with `kit`, and says which.

### act3 (content ids and shapes the other parts read)

- Act 3: `coldOpens: [THE_CIVIC_IMPROVEMENT_BALL]`; `midpoint: A3_MIDPOINT` (the Reading Room, ids kept); `boss`: ten
  variants of `the_ashworth_house_<kinds>` (`bell_candle`, `bell_chant`, `bell_chalk`, `candle_chant`, `candle_chalk`,
  `chant_chalk`, `bell_candle_chant`, `bell_candle_chalk`, `bell_chant_chalk`, `candle_chant_chalk`), each `when` four
  `{ cond: "piece" }` conditions, `topUp` the four names; `carried` the chalk.
- New ids: enemies `graves`, `ashworths_reflection`; people `ashworth` (figure `ashworth_lectern` at the Ball),
  `hale_crepe` (a thing), `laundry_driver`, `marked_man`, `black_candle` (a thing); `figure: "dot_ledgers"` on Dot at the
  Reading Room; steps `serve_the_papers`, `defeat_graves`, and the house's `read_the_names`, `ring_the_bell`,
  `light_the_candle`, `say_the_words`, `chalk_a_door`, `defeat_alderman_ashworth`, `open_the_windows`,
  `back_through_the_glass`; the house's actions (act3 names the ids; the screen reads names, not ids).
- Changed: enemy `ashworth` is the boss (`role: "boss"`, 260 HP); its elite definition is gone.
- Retired ids: cases `the_long_stair`, `the_spur`; enemies `hale`, `hales_shadow`; flags `rent_roll_read`, `dot_willing`,
  `mirror_broken`, `hymn_broken`, `october_struck`, `column_pulled`; steps `serve_the_subpoena`,
  `defeat_alderman_ashworth` (in the Mirrors), `smash_the_black_lamp`, `talk_dot_down`; Dot's figure `dot_league`.
- The story layer: each house case's `CaseStory` closes on `close/ashworth_house`, speaker Augie, no words (as built).

### Screen

Screen changes no type another part reads. It reads `RunView.kit`, `LeadView.find`, `StepView.piece` and `.startedBy`,
the `piece` and `pieceRefused` events, and `content.acts[2].boss`.

---

## 3. What the documents say that the code does not fit, and the rulings

1. **Rule numbers.** v2 numbers the kit's rules 187 to 191; 187 is the hot tip (wave a) and 188 the traits (wave b).
   Ruling: 189 to 193 in v2's order, each cross-reference renumbered (v2's "rule 189" is 191, "rule 190" is 192; C9's
   "Act 1's chalk (rule 188)" is 190). Rule 141 and 183 are amended in place. v2 section 0 allows this ("renumbers and
   says so").
2. **R5's shape.** v2: "`startProgress` gains `cap?`". A cap on the whole list would cap `lapel_lamp` too, and the plan
   adds it beyond the cap. Ruling: the additive `startFrom` (section 2), a group with its own cap and a piece entry
   (C10's chalk), so `startProgress` and its eleven readers (the anchor's among them) are untouched.
3. **Where the observation lives.** v2 R4 puts the kit's observation in `packages/protocol`; it is core's
   (`core/src/observe.ts`), and protocol is the text game. Ruling: core's observation, protocol's narration.
4. **No case card** (BUILD-WORDS W3, C8, C10): the Ball's and the house's case-card openings, the Ball's list ("My
   affidavit" first, the exhibits), Discovery's margin list, the boss card's list and "On the way down:" are cut, as
   built. The exhibits are named under the pointer on *Serve the papers* (`StepView.startedBy`); the top-up shows as the
   run bar fills. Each case no lead card brings shows its name over its first frame (built).
5. **Hale at the Ball** (task item 2; the look's "He is alive again"). The built Ball stands the person Hale at the
   lectern under his name and makes him the subject of *Serve the papers*. Ruling: Hale leaves the picture; his portrait
   in crepe stands as a thing staged as a bystander, a person `hale_crepe` on its own painting (as wave b's urn), whose
   pointer name the table lacks (act3 writes it under VOICE.md, a role such as "Mayor Hale's portrait", shown under the
   pointer only). The person `hale` stays defined for no case.
6. **The step's key** `serve_the_subpoena` names a subpoena the table and the plan no longer have; the Mirrors'
   `defeat_alderman_ashworth` names a man not in the fight. Ruling: `serve_the_papers` and `defeat_graves`, so each key
   names its step; `rekey.ts` moves their entries.
7. **Ashworth's two lines at the Ball.** The plan has him speak as *Serve the papers* fills, then step into the mirror;
   the built line is beat 2's, said as the dark room opens with the speaker moved to the mirror. Ruling: the line moves
   to the step's `line` (rule 175, built in wave b), said while he stands at the lectern; beat 2 opens on `panel.ball`
   with nobody at the lectern. Both lines are `{ by: "person", person: ASHWORTH }`; the entry is re-keyed from
   `beats[1].line.says` to the step's line. The speakers test loses the Ball's `later` exception.
8. **What Act 3 opens on** (task item 3). v2 C8 and K2 put the office before the Ball, a safe place; BUILD-WORDS W3 took
   the office off every act's day 1 (WORDS rule 8), and W3's note answers `story.seams`: the heal and the opening's
   panels stand between the boss and the cold open. Ruling: build what the plan says, the Ball as Act 3's day 1 with
   its fight, straight after the opening's last panel. On every route from Act 2's boss: its close; its rewards (the
   boss relic, the rare); Act 2's closing (3 panels, the dawn with or without Walt); the heal (all missing HP, 90% on
   Hard); ACT THREE; Act 3's opening (4 panels); then the Ball, its name over its first frame, a fight from turn 1.
   `story.seams`'s "the Ball is a forced fight between act 2's boss and the next safe place" stands, answered by W3's
   note; act3 reports what the check prints on the built game. No check or its test is edited.
9. **`sal_page`** is one of the Ball's eight exhibits and does not exist: C1 (Act 1's plan, a later wave) builds it. A
   flag nobody sets fails lint 6. Ruling: the group holds the seven built exhibits; C1 adds `sal_page` when it builds
   it; listed.
10. **The Ball's numbers.** *Serve the papers* 6 (built 4), `lapel_lamp` +1 (built +2): the rebuilt case's first pass,
    built as written and listed with v2 section 5's question 11.
11. **Ids for Act 3's people and kinds.** Graves is Act 1's butler (`bust/graves` was painted from `char.butler`), now
    named in Act 3: a new enemy `graves` on `char.butler` through `ART_OF`, as wave b's `mayor_hale`; Act 1's `butler`
    is not touched. The `ashworth` enemy id becomes the boss (the table keys "Alderman Ashworth" as "his plate at the
    last boss"); Graves takes the elite's Graves moves (`a_long_look`, `hesitate`, `nothing_to_hide`, `turn_away`) and
    the boss keeps `glass_edge` and `show_you_yourself`, with the plan's numbers; act3 re-keys the four moved entries.
    The boss's name is the table's "Alderman Ashworth", not v2's "Corwin Ashworth".
12. **Hale's Shadow and Mayor Hale** (task item 1). The Reflection is a new kind on the Shadow's numbers; its id
    `hales_shadow` names Hale and the wiki prints it in a page path (`enemies/hales-shadow.html`). Ruling: a new id
    `ashworths_reflection`, drawn on `char.ashworth` silvered (the plan's look, not a stand-in); `hales_shadow` and
    `hale` retire, their entries cut or re-keyed. After C10 one kind is named Mayor Hale (`mayor_hale`, Act 2); its id
    and `ART_OF` alias stay (wave b's ruling 3, kinds keep their ids), listed as an optional cleanup.
13. **The truck's driver** (C9's row; v2 C12): his own man, not Act 1's driver. Ruling: a new person `laundry_driver`
    on `person.laundry_driver`, a role name the table lacks (act3 writes it), the steps' subject.
14. **Painted, not staged** (W13; `words-build.md:98`, `words-art-report.md:206-216`). Ruling: act3 adds the people
    (`ashworth` on the lectern figure and `hale_crepe` at the Ball, `figure: "dot_ledgers"` at the Reading Room,
    `marked_man` on the Last Car as the subject of *Spot the marked man*, `black_candle` at Every Death, `laundry_driver`
    in the truck), each name the table lacks written under VOICE.md; screen stages and looks. The Forty-First is an
    enemy (a Faceless Guest under that cast, waiting in his wave): screen draws his waiting figure on
    `person.forty_first` if the client can by cast name (a client table, as `CAST_FIGURES`), else lists him as painted
    and not staged. No content enemy changes for it.
15. **The ten house cases share their strings.** The census reads each case's strings at its own key, so "The Ashworth
    House", "The Mirror", the steps and the rival stand at up to ten keys each. Ruling: act3 settles them with `rekey.ts
    --with` and enters any key the table lacks with the same new words and the reason "one of the ten house cases
    (C10)"; the census walker (`tools/words/content.ts`) learns the kit's strings (`find.name`, `topUp`,
    `carried[].find.name`) so the `new:reward:find:*`, `new:run-bar:kit:tuesday-taught` and `plan:STORY.md §8.2` entries
    re-key to built keys.
16. **C9's flags are read by the old boss.** `mirror_broken`, `hymn_broken`, `october_struck` and `column_pulled` swap
    Hale's and the Landlord's actions. Ruling: they retire in C10's commit; C9's commit keeps them set.
17. **The book's picture.** BUILD-WORDS C8 makes the book's find page one's picture with no words; `piece.book` is also
    painted. Ruling: the Reading Room's find is on `piece/page_one`; the run bar shows the kit piece's own picture.
18. **Optional steps that pay nothing** (task item 3). *Read one more page* pays a second card choice (C8; STORY 10.3);
    *Talk Dot down* retires with both forms (C10). `lints.test.ts`'s exception list ends empty.
19. **C10's line checks.** v3 C10's `house.test.ts` row ("every variant's *Read the names* carries the line") and
    "Rent's paid, Landlord." are cut by the table ("This time I read every one" is cut). Ruling: no line on *Read the
    names* or *Back through the glass*; `house.test.ts` holds v2's checks.
20. **The plan's numbers C10 builds**: Ashworth 260 HP and his cycle, *Glass Edge* 14 and 1 Grit (the elite's was 14
    alone), *Make You Look* 8, 2 Shaken, 2 Exposed, 1 Grit (the elite's had no damage or Grit), the answered 6s, the
    Reflection's 70, beat 1's eight symbols, *Open the windows* 5, *Back through the glass* 4 (2 with the chalk), the
    rival's 3 boxes, *Something Reaches Out* 7; Graves 100 HP and his moves. First pass, built as written and listed with
    v2 section 5's questions 8, 9 and 10.
21. **Beat 2's place.** v2 gives beat 2 "the place `scene.landlord`"; `scene/landlord` is an overlay the client lays in
    the chamber's mirror (`catalog.ts:72`, `stage/look.ts:37`), not a plate a `Place` can name. Ruling: beat 2 is the
    reverse shot of the chamber (`mirror: true`), and the client's look draws the house of windows from
    `scene/landlord` behind the glass; screen says what it drew.
22. **The glass's action in beat 2** ("A Window Lights", nothing) is not in the table. Ruling: act3 writes its name under
    VOICE.md and lists it, or, if the screen can show the Scene with no intent after the swap, swaps to an action whose
    effect is empty and asks screen; one of the two, reported.
23. **The R4 sim's sample.** v2 asks dev[0..1000) with four policies on both difficulties; this machine allows 2
    workers. Ruling: the property runs in the soak's slow tests; if it passes the soak's budget, engine runs
    dev[0..300) and says so. No game number is involved.
24. **The forced day** (task item 4; wave b's look, "For the maintainer"). On a day rule 120 or 132 forces, core offers
    the forced lead's routes alone (`days.ts:203-214`), and the case file and the map draw every lead with all but one
    FOLLOW disabled, a screen with one choice (WORDS rule 8). Ruling: no screen draws a FOLLOW that cannot be pressed,
    in any act. The office opens as on any board day, so the day's arrivals, the calendar, the map and the case file
    stay readable where they are told today, and the other leads show their days, pay and speech with no FOLLOW. The day
    goes on to the forced case without a chooser: screen picks the control (for example the forced lead's card carries
    the one way on into its case, under the case's name, and nothing beside it pretends to be a choice), builds it, and
    says what it built. `MustFollowLine` and the disabled reason are table strings: a string that goes is cut in the
    table by act3 on screen's ask. The test fails on today's screen.
25. **Down Number Nine's hint** (task item 5; the look's finding 6). With `walt_home` the close shows Walt and Nell, and
    the crates «Consigned to C. Ashworth» never show. Ruling: the hint shows on both closes. The `walt_home` close also
    shows the crates' stencil in front: a stand-in drawn in code (a crate end, its stencil set in code from the same
    table key, `new:close:down_number_nine:painted`), keyed on the picture `close/down_number_nine.walt_home`, client
    only; listed for the art run as a repaint of `close/down_number_nine.walt_home` with the crates at the cage. No
    story-layer change, so no part waits on another.
26. **Item 6.** Engine makes `04-cards-and-relics.md:307` say what the op does after wave b's ruling 9 (it takes boxes
    off a full meter too, and the result never happens again), and each stale `no-example.json` entry true of the built
    game: an example where one can be shown, else a true `why`. Rule 141's entry is stale since Act 1.
27. **The hints** (task item 7). Act 1 holds 10, Act 2 10, Act 3 11 (wave b's count), in
    `games/four-dollars/bible/story.ts` and `told.ts` and `tools/words/bible.ts` HINTED. Ruling: act3 adds none that is
    not the plan's, counts again after the wave and lists them by act. A `drawn` description that quotes a cut line (the
    Ball's close) may be brought to what the picture shows; that is not player text.
28. **Listed only** (task item 8): Dunne's hat at the open wheel (a W13 picture never built), the Diver's Block on the
    enemy at its left, the cobbler with no want (act3's report); `packages/client/gfx/known.ts`'s entries that moved with
    the record's frame ids (screen's report); `packages/lint/src/story/content.ts`, which knows no late case and reads no
    step's line (act3's report; after ruling 7 it misses Ashworth's served line too).
29. **Who says each line** is data, held by `packages/content-noir/test/story.test.ts:472-552` ("the speakers"). The new
    speakers: Ashworth as a person at the Ball (opening and served line), Graves (`{ by: "enemy", enemy: GRAVES }`) at
    the Mirrors, Ashworth as an enemy at the house's beat 2, Dot at the Reading Room (built). act3 adds Act 3's spine to
    the speakers test as wave b did Act 2's.
30. **The documents' paths** are `yard-hub`'s and `yard-join`'s; the files are where section 1 says. The R4 deferrer is
    `packages/sim/src/deferrer.ts` (wave b), not `packages/players`.

### The maintainer's rulings this wave carries

Marked Bill and Marked Deck keep their names (the written exception in `vocab-text.test.ts`, built); the relic id
`float` stays (built); foes are numbered only beside a twin (`packages/content-noir/src/words.ts`, `foeNumbers:
"twins"`: the house's two Ushers and two Guests are numbered, Ashworth and Graves are not). One tuning. Nothing to
build; keep them.

---

## 4. The parts

Three parts, side by side, no file in two. Order inside a part follows the documents.

### engine: R5's rule, then R4; the rules' text, the wiki, the text game, the sims, item 6, and the records

**Paths.** `packages/core/**`, `packages/mechanics/**`, `packages/protocol/**`, `packages/players/**`,
`packages/content-probe/**`, `packages/sim/**` except `packages/sim/src/frames.ts`, its tests and the guarded
`packages/sim/src/runlog-compare.ts`, `packages/wiki/**`, `packages/content-noir/src/wiki/**`,
`packages/content-noir/src/words.ts`, `docs/yard/noir/bible/01-mechanics.md`, `docs/yard/noir/bible/04-cards-and-relics.md`,
`docs/yard/noir/bible/acts/run-whole.md`, `notes/her-mark-4c.engine.notes.md`.

**Task.** You build the rules Act 3 needs (R5's capped start and R4's kit) and keep the rules' text, the wiki, the text
game and the records true for the other two parts. Your first commit is section 2's engine types exactly, compiling and
changing no behaviour (`PieceKind`, `FindDef`, `StartFrom` and `StepDef.startFrom`, `PatternSwap`'s piece swap,
`CaseStepDef.piece`, `BeatDef.onOpen`, `CaseDef.find`, `BossDef.topUp`, `ActDef.carried`, the piece `Condition`,
`KitPiece` and `RunState.kit`, the `piece` and `pieceRefused` events, `KitPieceView` with `RunView.kit`,
`LeadView.find`, `StepView.piece` and `StepView.startedBy`, and `dealFind`'s signature); push it at once, since act3 and
screen build against it, and every change is additive so the anchor compiles and hashes as before. Then R5 as section 1
says: `initCase` adds `startFrom` (a group's flags up to its cap, a piece's amount when the kit holds it), `caseReads`
counts a group's flags, `StepView.startedBy` names each source, and the wiki's case and flag pages say it, with
`core/test/engine/start-progress.test.ts` on the inline world. Then R4: the kit in the last act (the `carried` pieces as
it starts, in `endDay` before `startDay`), rule 190's deal as one pure function called as a case closes before its gold
(the last act's boss has none), the elite's replacement (rule 191), the top-up before `bossCase` reads the variants
(rule 192, by the deck's symbols, ties in rule 1's order), the piece condition in `runCondition` and in rule 105's
display, the piece swap in force from the encounter's start beside `flagSwaps`, a beat's `onOpen` in `openNextBeat`
before its line is chosen, the observation (`RunView.kit`, `LeadView.find`, `StepView.piece`) and the `piece` and
`pieceRefused` events, the text game's words for each, with `core/test/run/kit.test.ts` and
`core/test/engine/beat-open.test.ts`; raise the save schema only if a trunk save cannot read a run with `kit`, and say
which. Write the rules as section 1 gives them (ruling 1): 141 and 183 amended, 189 to 193 new, and the piece clauses of
105, 107 and 139, in `01-mechanics.md` and the content's `wiki/rules.ts` word for word, the glossary's kit and piece,
and the wiki's example or no-example entry for each new rule; name Act 1's steps as the game shows them. The manual
stands at 11,938 of 12,000 words and the new rules add about 230: make room in its own words outside the rules' texts
and list what you cut; if every rule in force cannot fit, stop and list it for the maintainer. Do item 6 (ruling 26):
`04-cards-and-relics.md:307` and every stale `no-example.json` entry (125, 136, 140 to 145, 158) made true of the game
after this wave. When act3 asks after C10: move `core/test/engine/waves-182.test.ts:43` off `the_spur` onto a house
case and `packages/wiki/test/pages.test.ts:70, 117` off `hales_shadow` and `hale`, and check
`packages/wiki/src/behaviour.ts` and `cases.ts` for the retired ids and how a boss form is reached (by the kit); then
add the every-elite policy and R4's property in `packages/sim/test` (ruling 23), which prints the kits' counts by kind
and by size. You keep the records: record whenever a part asks after a change to `game.content` or the narration, and
at the wave's end record all 101 trace items (`node packages/sim/bin/trace.ts --write --workers 2`) and the text
digest's sample; compare each item's play (result, act, day, action count) with the base record at 57c14f64a and say
why each one moved, by unit, as `her-mark-4b.md` does. Run `pnpm game --workers 2` and `pnpm game:soak --workers 2`; a
timeout under load is run again alone first. Every real defect you find gets a regression test. Your report, in your
notes, gives each unit's commits and what a player meets, the checks and their results, what moved in the trace and
why, the numbers for the tuning wave (v2 section 5 questions 8 to 11 as far as this wave can answer them: the kits'
shares, the top-up's share, the house's death rates by kit size), and the guarded checks that read the game wrongly,
each with its line.

### act3: C8 with R5's content, C9, C10 with R4's content; the words table, the bible, the story checks' report

**Paths.** `packages/content-noir/src/**` except `src/wiki/**` and `src/words.ts`, `packages/content-noir/test/**`,
`games/four-dollars/bible/**`, `tools/words/**`, `docs/yard/noir/words/**`, `notes/her-mark-4c.act3.notes.md`.

**Task.** You build Act 3's content in the plan's order and keep the words table, the bible and the game equal. Every
string a player reads comes from `docs/yard/noir/words/words.json` by key (its `plan:` and `new:` entries for what is not
built), never from `STORY.md` or a BUILD document; who says each line is data. Start with the words tools: run
`census.ts` and `rekey.ts` to re-key the 17 line-moved keys of `core/src/observe.ts` and `protocol/src/narrate.ts`, so
the five checks pass before your first content commit. Then C8, once engine's types are in: the Ball with Hale out of
the picture, Ashworth at the lectern as the person `ashworth` and Hale's portrait in crepe as the thing `hale_crepe`
(rulings 5 and 14), the opening said by the person Ashworth, *Serve the papers* keyed `serve_the_papers` at 6 of boot or
lips with its subject Ashworth, the seven built exhibits as a `startFrom` group at 1 each up to 3 and `lapel_lamp` +1
(rulings 9 and 10), Ashworth's served line as that step's `line` and beat 2 opening on `panel.ball` with nobody at the
lectern (ruling 7), the Rewrite named from its plan key; then the Reading Room as Discovery with *Read one more page*
paying a second card choice beside `joe_named`, `rent_roll_read` retired with its reads, the book as its find on
`piece/page_one`, and Dot at the table on `dot_ledgers`. Then C9: Graves as the enemy `graves` on `char.butler` with the
plan's moves under the table's names (ruling 11), the Mirrors' opening his and its step `defeat_graves`, every find of
section 1's list with the table's names and pictures, the truck's driver as `laundry_driver`, and the marked man and the
black candle staged (ruling 14); keep the four C9 flags set until C10 (ruling 16). Then C10, once engine's R4 is in:
`act3/house.ts` with `houseFor(kinds)` and the ten cases, Ashworth as the boss on the `ashworth` id with his cycle and
piece swaps, Ashworth's Reflection as `ashworths_reflection`, beat 2's `onOpen` and line, the top-up names and the
carried chalk, the boss's map pins by the new ids, and every retirement section 1 lists, Hale's Act 3 kind and the Spur
among them (task item 1). Section 1 gives each unit's content to the field; section 3's rulings stand. Every name a new
piece shows that the table lacks (the portrait, the drivers, the marked man, the candle, the glass's idle action) is
written under VOICE.md, read aloud, entered in `act3.words.json` with its reason, and listed for the maintainer. After
each commit that moves a census key, run the words tools as section 0 item 8 says (`rekey.ts --with` for what it lists),
teach the census walker the kit's strings (ruling 15), and keep `tools/words/bible.ts` placing Act 3's scenes on what the
game shows (`a3.house` on a house case, the Ball's served line read as a step's, PLANNED losing what is built); the five
checks pass and `rekey.ts --dry-run` plans nothing at your last commit. Each unit's check is section 1's, in
`packages/content-noir/test` (new: `house.test.ts`), with the speakers test taking Act 3's spine; ask engine to record
after each unit that changes `game.content`, ask engine for the test follow-ups after C10, and ask screen for the
catalog and the client's tables when you add or retire an id. Run the story checks on the built game (`pnpm yard check
--check story.<id> --game four-dollars --runs <your scratch>`, so `runs/` is untouched) and report: what stands between
the seam and the first fight on every route, with what `story.seams` prints (ruling 8); the optional steps that pay;
the hints counted again in each act and listed (ruling 27; add none that is not the plan's); the cobbler with no want
and the other items of ruling 28 that are yours; every guarded check that now reads the game wrongly, with its line
(section 5). Every real defect gets a regression test. Your report also lists the first-pass numbers you built for the
tuning wave (rulings 10 and 20) and the missing `sal_page` (ruling 9).

### screen: K4, W11 and W13 for Act 3, the forced day, Down Number Nine's close; the frames and the browser loops

**Paths.** `packages/client/**` except `packages/client/gfx/known.ts` and `packages/client/src/shared/hooks/words.ts`
(guarded), `packages/sim/src/frames.ts` and its tests, `loops/frames.ts`, `loops/README.md`, `loops/picture-diff.test.ts`,
`games/four-dollars/art/**` (a row only if a check asks; no image), `tools/art/**` except the guarded check files (only
if the art check asks), `notes/her-mark-4c.screen.notes.md`.

**Task.** You make Act 3 read by eye on screen and settle wave b's two screen findings. Start with what needs no other
part. Item 5 (ruling 25): the `walt_home` close of Down Number Nine shows the crates' stencil in front, a stand-in drawn
in code with the stencil set from its table key, with a client test that fails on today's close and the stand-in listed
for the art run. Item 4 (ruling 24): no screen in any act draws a FOLLOW that cannot be pressed on a forced day; the
office, the map and the case file keep every lead readable; the day goes on to the forced case without a chooser; a
client test that fails on today's case file; `e2e/drive.ts` follows a forced day the new way; ask act3 to cut any table
string the change retires. W11 for Act 3: set «PLAINTIFF» and «Dorothy Pruitt» on `panel/a3.clerk` and «THE CIVIC
IMPROVEMENT LEAGUE» on the Ball's plate where their paintings have blanks (measure them), else list each key for the art
run, and check Act 3's set pictures again where the built Act 3 shows them. Then K4 against engine's types (section 1
gives every surface: the run bar's four slots and the once-a-profile note, the blotter's pieces, a lead's find on its
card and pin, the receipt's find or 15 gold from the `piece` and `pieceRefused` events, the top-up filling the slots,
the mirror's steps wearing their pieces and setting them at their marks as they fill, the answered actions' names, the
exhibits under the pointer on *Serve the papers* from `StepView.startedBy`). Then W13 and the follow-ups as act3's
commits land: regenerate the catalog with `pnpm client:art`, map `graves` to `butler` and `ashworths_reflection` to
`ashworth` in `ART_OF` with the Reflection silvered, give the new kinds, people and things their rows in the client's
tables and take out the retired ones (`hale` the kind, `hales_shadow`, `dot_league`, the Spur and the Long Stair) where
no check needs them, give the ten house cases the chamber's settings, draw beat 2's house of windows from
`scene/landlord` behind the glass (ruling 21), keep things still, fall back for a pose a kind lacks
(`char.butler.defeat`), stage the Forty-First's waiting figure by cast name or list it (ruling 14), and look at each
staged figure in its frame (Ashworth at the lectern and the portrait at the Ball, Dot at the Reading Room's table, the
truck's driver, the marked man, the black candle), asking act3 for any mark that reads wrong, with the number. Add the
frame tags and targets (`packages/sim/src/frames.ts`, `loops/frames.ts`, `loops/README.md`) for K4's frames, the Ball,
the Reading Room, the house's beats, a forced day's office in each act and both of Down Number Nine's closes, and run
`pnpm game:frames --workers 2` under the frames lock. Checks: `set-words.spec.ts` and `set-words.test.ts` on every newly
set picture at 1024 and 1440; the catalog test and `pnpm yard art check --game four-dollars`; `chips.spec.ts` for the
pieces; `pnpm gfx --workers 2` and `pnpm gfx:input --workers 2` under the browser lock on ports 4871 and up, with every
failure sorted into this wave's (fixed) and the base's classes (listed; `gfx/known.ts` is guarded and its entries that
moved with the record's frame ids are listed for the maintainer). Ask act3 for the words tools' run after any commit that
moves `set-words.ts`' lines or adds a set string, and for any string the table lacks (the kit's slot names and notes come
from the table). Every real defect gets a regression test. Your report says what you built for the forced day, lists the
pictures changed and why, the stand-ins and missing pictures with their keys for the art run (the clerk's blank and the
Ball's banner if not set, the crates on the `walt_home` close, Ashworth pointing at the empty window, Graves's study of
mirrors, `char.butler.defeat`, Dunne's hat at the open wheel), the frames looked at, and the guarded files that read the
screen wrongly, each with its line.

### Asks known now

| From | To | Ask |
|---|---|---|
| engine | act3, screen | Section 2's types land first; read them from engine's first commit. |
| act3 | engine | Record after each unit that changes `game.content` (C8, C9, C10), or once for several that land together. |
| act3 | engine | After C10: `core/test/engine/waves-182.test.ts:43` (`the_spur`), `wiki/test/pages.test.ts:70, 117` (`hales_shadow`, `hale`), `wiki/src/behaviour.ts` and `cases.ts` (the retired ids; a boss form reached by the kit); then R4's property in `packages/sim/test`. |
| act3 | screen | After each content commit that adds or retires an id: `pnpm client:art`, the house cases' settings, the new kinds and people in the client's tables, `ART_OF`. |
| screen | act3 | A staged figure's mark that reads wrong in its frame, with the number. A string the table lacks or one the forced day retires, with the words and why. |
| screen | act3 | After each commit that moves `set-words.ts`' lines or adds a set string: the words tools' run (section 0 item 8). |
| engine | act3 | After any commit that moves a census key in `core/src/observe.ts`, `protocol/src/narrate.ts` or another source file the census reads: the words tools' run. |
| engine | screen | `RunView.kit`, `LeadView.find`, `StepView.piece` and `.startedBy`, the `piece` and `pieceRefused` events. |

---

## 5. What the guarded story checks will read differently (for the maintainer)

Each part lists, with the line, every guarded check its change makes read the game wrongly or reads anew; none is
edited. Known now, from `harness/checks/story/test/story.test.ts` and `packages/lint/src/story/content.ts`:

- `story.test.ts:166` pins "Dot Pruitt keeps 6 looks as a bystander: person.dot, person.dot_vault, person.dot_loft,
  person.dot_cage, person.dot_clerk, person.dot_league". C10 retires `person.dot_league` and C8 stages her on
  `person.dot_ledgers`: still six, one different (act3 gives the reading the check prints).
- `story.test.ts:199` pins the Ball as a forced fight between Act 2's boss and the next safe place. It stands (ruling 8).
- `story.test.ts:207` pins "Talk Dot down (The Ashworth House) pays nothing". After C8 and C10 no optional step pays
  nothing, and `story.optional-step-pays` should find nothing.
- `story.test.ts:71-72` pin the bible's turn-teased and seams readings; they should stand (no hint added; the bible's
  seams unchanged). A change is listed.
- `story.one-face-one-person` will read new looks: Ashworth on `person.ashworth_lectern` (a person) and `char.ashworth`
  (the boss); Graves on `char.butler`, which also carries Act 1's "The Butler" (ruling 11, one man); the portrait on its
  own painting; `char.hale` carrying one kind (`mayor_hale`) once `hale` retires.
- `packages/lint/src/story/content.ts:127` reads each house case as a boss scene (the ten variants); `:180` reads beat
  lines, not a step's, so Ashworth's served line at the Ball (ruling 7) joins Dunne's and Hale's step lines unseen there;
  it still knows no late case (ruling 28).
- `harness/checks/story/run.ts` reads a case no lead card brings by its fight's opening line, else its name: the house
  reads by its name, the Ball by Ashworth's eulogy.
