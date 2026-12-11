# Her Mark, stage 4, wave b: the split

Run: 2026-12-10, branch `yard-her-acts`, at the trunk's c9db978c6. This note splits Act 2 (story v3 `BUILD.md` section
5; story v2 `BUILD.md` section 6, step 3; `BUILD-WORDS.md` section 3's rows for the same units, and W11 and W13 for Act
2's pictures) into three parts for builders who work side by side in this one worktree. It writes no game code. Paths
are relative to `yard/` unless they start with `docs/` or `art-runs/`.

## The branch

`git fetch`; `origin/yard-trunk` is c9db978c6, and `yard-her-acts` already is that commit (0 commits apart either
way), so there was nothing to merge and nothing to resolve. `pnpm-lock.yaml` did not move: no install.
`origin/yard-her-acts` is c9db978c6. The words tools pass at the base: `census.ts --check` (2,910 rows), `census.ts
sections --check`, `join.ts --check` (2,221 entries), `apply.ts --check` (50 waiting: W3's 3 act names, the story
build's 47), `bible.ts --check`, and `rekey.ts --dry-run` plans nothing.

## The wave

| Unit | What | Part |
|---|---|---|
| R2 | Act 2's late case: day 11 is the Last Rally; the midpoint due by day 10 and Hard's first elite by day 9 in that act | engine (the rule); act2 (the content, with C4) |
| C7 | Act 2's calendar flags renamed; the kinds' names (built) and ids (ruling 3) | act2 |
| C2 | Act 2's setting words: the flags, the old-setting ban | act2 |
| C3 | Section Four is the cold open; Last Call goes to the pool as A2-10 | act2 |
| C4 | Down Number Nine, the new midpoint; the Last Rally as the late case, with Dunne on his own figure | act2 |
| C6 | Act 2's pool, elites, street and office days | act2 |
| R6 | Traits; a Scene that drains; a step's line; a bystander who leaves (rules 60, 61, 175, 188) | engine |
| C5 | Sluice Gate Nine rebuilt around Hale | act2 |
| K5 | The flood's tell on screen | screen |
| W11 (Act 2) | The words set on Act 2's pictures, Act 2's Ledger line among them | screen |
| W13 (Act 2) | Act 2's pictures wired and its painted figures staged | screen |
| Records | The trace (all 101 items) and the text digest | engine |

The task's six items: (1) the two speakers, C4 and C5; (2) Sluice Gate's step, C5; (3) Dunne named under his figure,
C4 (the client already names a bystander once a profile, `encounter/Standers.tsx:41`); (4) what stands between the seam
and the first fight, C3 (section 3, ruling 6); (5) the hints, act2 (section 3, ruling 20); (6) the cobbler's want,
act2's report.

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
   game:frames` with `--workers 2`. One browser at a time across all three parts: before `pnpm gfx`, `pnpm gfx:input`,
   a Playwright spec or a served build, run `mkdir -p loops/.cache && mkdir loops/.cache/her-mark-4b.browser.lock` from
   `yard/` (the second `mkdir` fails while another part holds it: wait and retry) and `rmdir` it once the browser and
   its server are closed. `pnpm game:frames` takes `loops/.cache/her-mark-4b.frames.lock` the same way. Start or stop
   no server on ports 4832 to 4870 (use 4871 and up). Never stop a process you did not start, and never by pattern. A
   timeout under load is run again alone before it is called a failure.
5. **Scratch** goes under `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-hm-scratch/acts-b/<part>/`, never
   `/tmp`.
6. **The records** are engine's alone: the trace (`packages/sim/test/trace/digest.txt`, `node packages/sim/bin/trace.ts
   --write --workers 2`, all 101 items) and the text digest's sample (`packages/sim/test/text/digest.txt`, `node
   packages/sim/bin/text-digest.ts --sample --out packages/sim/test/text/digest.txt --workers 2`). Every change to
   `game.content` and every change to the narration moves them. A part whose commit changes `game.content` asks engine
   to record; its unit is done at the head where the record lands and `pnpm game` is green apart from the guarded
   story-check readings section 5 lists. The story layer (`content-noir/src/story/**`, `city/**`, `telling.ts`) is
   outside `game.content` and moves neither.
7. **The rules' text** is engine's alone: `docs/yard/noir/bible/01-mechanics.md`, `packages/content-noir/src/wiki/**`,
   `packages/wiki/**`. The wiki's check holds the content's rule text to the bible's word for word and every number on
   a page to the game's data.
8. **The words table** is act2's alone: `docs/yard/noir/words/**` (the section files and every file the tools write)
   and `tools/words/**`. Every string a player reads is the table's, by key. A string another part needs and the table
   lacks is asked of act2 with the words and their reason. After any part's commit that moves a census key (a content
   object, or a `file:line` of the client's source, `set-words.ts` above all), act2 runs `node tools/words/census.ts`,
   `census.ts sections`, `rekey.ts` (with `--with <answers.json>` for what it lists), `join.ts` and `bible.ts`, then the
   checks: `census.ts --check`, `census.ts sections --check`, `join.ts --check`, `apply.ts --check`, `bible.ts --check`
   and `rekey.ts --dry-run` planning nothing.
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
    `packages/client/gfx/known.ts`, `packages/client/src/shared/hooks/words.ts`, `loops/client.ts`, `loops/facts.ts`,
    `loops/resize.ts`, `tools/art/check/rules.ts`, `measure.py`, `references/**`), the anchor (`packages/content-anchor`,
    `games/anchor`), `games/beast`, `games/delve`, `games/stub`, `packages/shell`, `runs/`, `notes/` but your own notes
    file, `playtests/`, and the census's records (story v3 `census.md` section 4). A story check that reads the game
    wrongly after your change is listed for the maintainer with the line that shows it, never edited.
11. **Notes:** `notes/her-mark-4b.<part>.notes.md`. Continue from it if it exists. Each part ends its notes with what it
    lists for the maintainer, the art run and the tuning wave.

---

## 1. The units

### R2: Act 2's late case (engine; act2 lands its content with C4)

**Files now.**

- `packages/core/src/content.ts:487-524`: `ActDef` has no late case.
- `packages/core/src/run/days.ts:50-66` (`startDay`: day 1 the cold open, day `daysPerAct` the boss, nothing fixed on
  day 11); `:120-128` (`mustFollow`: the midpoint at `daysPerAct - 1`, Hard's first elite at `firstEliteBy(game)`);
  `:149-160` (`offDutyUsable` counts days to `daysPerAct - 1`).
- `packages/core/src/run/leads.ts:132-135` (`firstEliteBy(game)`: `min(hard.firstEliteBy, daysPerAct - 2)`), `:159-173`
  (`tipLead`: no tip past `daysPerAct - 1`), `:256-266` (`lastDayOf`: the midpoint's last day `daysPerAct - 1`),
  `:268-270` (`lastOpenDay`); `:36-40` (`joinDays`, 3 to 10) is unchanged (rule 114).
- `packages/content-noir/src/acts.ts:77-91` (Act 2: no late case); `act2/leads.ts:30-34` (`A2_MIDPOINT`, titled "Down
  Number Nine" by the words build, still targets `union_hall_thursday_night`).
- Rules: `content-noir/src/wiki/rules.ts:167` (107), `:181` (120), `:203` (132); `docs/yard/noir/bible/01-mechanics.md`;
  `docs/yard/noir/bible/acts/run-whole.md` §3. `packages/wiki/src/cases.ts:224` says how a case is reached by its slot
  and knows no late case.
- The deferrer: v2 puts it in `packages/players`; today the scripted policies live in `packages/sim/src` (`bots.ts`,
  `run-policy.ts`, `policy.ts`), and `packages/players` holds the model players. It goes in `packages/sim`.

**What it does.** Section 2's `ActDef.lateCase` and `lastFreeDay`. `startDay` plays the act's late case on day
`daysPerAct - 1`. Every "last day a lead can be followed" reads `lastFreeDay`: the midpoint's deadline (rule 120), Hard's
first elite's (`firstEliteBy(game, run)` = `min(hard.firstEliteBy, lastFreeDay - 1)`), a lead's last open day, the
tip's last day and the days off still usable. The rules (engine writes them; ruling 2):

- 107: "Day 1 is the act's cold open, a fixed case (in Act 1, one of three, rule 150); in an act with a late case (Act
  2) day 11 is that case; and day 12 is the act's boss."
- 120: "Each act's midpoint lead is day 4's new lead. It never goes cold, and you must follow it on the act's last free
  day if it is still open then: day 11, or day 10 in an act with a late case."
- 132: "On Hard, each act offers 3 elite leads. The third arrives on a rolled day from 3 to 10 other than day 4 and the
  other elites' days. The first never goes cold and must be followed by day 10, or day 9 in an act with a late case."

The content (act2, with C4, so Act 2 never holds the Union Hall as both its midpoint and its late case): Act 2's
`lateCase` is the Last Rally; `A2_MIDPOINT` leads to Down Number Nine.

**Check.** `packages/core/test/run/late-case.test.ts` (new), on the inline world (`core/test/run/world.ts`): an act with
a late case plays it on day 11; a run that leaves the midpoint open must follow it on day 10; on Hard the first elite is
due by day 9; an act with none keeps day 11 free and the old deadlines; the tip, the days off and a lead's last day stop
at day 10. A property in `packages/sim/test` over dev[0..300), Regular and Hard, with the expert and the deferrer (a
policy that follows each must-follow lead on its last day): no day has two leads that must be followed, and every run
that reaches Act 2's day 11 has played the midpoint. act2's `acts-2-3.test.ts`: Act 2's day 11 plays the Last Rally,
Acts 1 and 3 have no late case. `pnpm game`.

### C7: Act 2's calendar and enemies renamed (act2)

**Files now.** `act2/flags.ts:6-7` (`coyle_asking`, `dunne_paying`); `acts.ts:11, 88` (the calendar); `act2/leads.ts:8,
28` (`ACT2_CALENDAR`); every `later(COYLE_ASKING | DUNNE_PAYING, ...)` and `ifFlag` in `act2/cases.ts`, `spine.ts`,
`street.ts`; `act2/enemies.ts:13-14, 61-63` (the Sandhog named Miner and the Picket Captain named Union Man: the table's
names, built).

**What it does.** The flag ids become `special_police` and `strike_broken` (C2's table) with every reader; their
meanings stay the table's (`content.flags[coyle_asking].meaning` and `[dunne_paying]` move to the new keys by
`rekey.ts`). The kinds keep their ids (ruling 3).

**Check.** `pnpm game`; `acts-2-3.test.ts`; the wiki builds (engine runs it).

### C2: Act 2's setting words (act2)

**Files now.** `act2/flags.ts:14-23` (no `walt_home`, `hill_signed`, `coyle_pages`); the leads' cards, closes and cast
names are the table's already (`apply.ts --check` passes); `content-noir/test/vocab-text.test.ts` has no Act 2 ban.

**What it does.** The flags C2 tables, each meaning the table's: `walt_home` "Walt Pacek is home." (set by C4),
`hill_signed` "C. Ashworth's signature" and `coyle_pages` "Coyle's payroll pages" (set by C6), from `new:flag:*`;
`cave_in_unanswered` retires with C3. C2's lead texts, hooks and whats are superseded: a lead card is its bringer's one
speech (`leadHooks`), the table's. The ban: no Act 2 player-facing string (case, lead, step, enemy, cast, person, flag
and story text, and the client's Act 2 strings) says "Crown Line", "subway", "sandhog" or "Treasury", in any case; ids
and art keys are not strings a player reads. "Tunnel" is not banned: the table keeps "Shore up the tunnel".

**Check.** The ban fails on a planted "sandhog" in an Act 2 string and passes on the content. The one string it would
catch today is A2-9's cold line, which C3 removes, so the ban lands in C3's commit or after it.

### C3: Section Four is the cold open; Last Call goes to the pool (act2)

**Files now.** `act2/spine.ts:13, 19-56` (Last Call as the cold open: Dot at 0.12 and the subject of *The coat check*,
the bouncer's opening, Benny at the front door), `:182-183` (`act2ColdOpens`, `act2SpineCases`); `act2/cases.ts:22,
183-212` (Section Four in the pool: no enemies, Strand's opening, the trapped miner, no beat line); `act2/leads.ts:22,
63-68, 83` (A2-9 with `cave_in_unanswered`'s consequence); `act2/flags.ts:11, 21`; `act2/spine.ts:88-95` (the union
hall's on-fill reads the flag); `story/act2.ts:31-38` (the union hall's swap on it), `:175` (A2-9's arrival), `:17-23`
(Last Call's close, Rosa's, built); `act2/hooks.ts` (no A2-10); `city/harrow.ts:124, 135` (the pins).

**What it does.**

- Section Four moves to `spine.ts` and is Act 2's cold open (`act2ColdOpens = [SECTION_FOUR]`), its rules and numbers
  as built. Beat 2 (*Dig them out*) gains the shift boss's line, `new:fight:section_four:beat-line`, `{ by: "person",
  person: SHIFT_BOSS }`. Strand and the company guard stand at the gate at the left (`person/strand` and
  `person/company_guard` are painted; W13); the guard is a new person whose name the table lacks (section 3, ruling 13).
- Last Call moves to `cases.ts` as the pool lead A2-10, `a2_10_last_call_at_the_gilded_bell`: pool, lifespan 2, cold
  vanish, reads the calendar; its title and Rosa's speech `new:lead:a2_10_last_call:title` and `:says`, bringer
  `bust/rosa`; arrival on the `rosa` channel (the telephone), circles lantern and precinct. Dot leaves: out of
  `people`, and *The coat check* is worked at the coat room's half door (a thing at its mark). Everything else as
  built.
- A2-9 and `cave_in_unanswered` retire with their reads: the union hall's on-fill becomes unconditional (C4 rebuilds
  it), its story swap goes. The two waiting entries `content.leads[a2_9_section_four].*` go with the lead.

**Check.** `cold-open.test.ts`: Act 2's cold open is Section Four, with no enemies and no waves. `acts-2-3.test.ts`:
Last Call is a pool lead and its case keeps its numbers; the counts test (`:21`, "1 chain and 1 consequence lead")
follows the plan. The C2 ban. `pnpm game` after the record. act2 reports item (4) from the built game.

### C4: Down Number Nine, and the Last Rally (act2; with R2's content)

**Files now.** `act2/spine.ts:58-104` (`unionHallThursdayNight` as the midpoint: Gorski's "That's a company man" as the
opening, the chairman alone in `people`, beat 2's on-fill on `cave_in_unanswered`, *The pin under the seats* only sets
`lapel_lamp`); `act2/enemies.ts` (no Deep Shift; the Pale Crawler is Act 3's, `act3/enemies.ts:72-77`, 42 HP, acts [3]);
`act2/people.ts` (no Nell, no Dunne); `act2/leads.ts:30-34`; `act2/hooks.ts:12, 30` (Nell's line and face on
`A2_MIDPOINT`, built); `story/act2.ts:26-40` (the rally's close, Gorski's, built), `:168` (the midpoint arrives by the
handbill), `:202-208` (`days` holds day 7 only); `acts.ts:43-48` (Act 2's closing panel 2 is `panel.a2.dawn` alone);
`city/harrow.ts:132, 185` (the pin and contact by the old ids); `tools/words/bible.ts` PLACES `a2.down-nine` (a card)
and `a2.rally`, PLANNED and SPOKEN.

**What it does.** v2's C4, in the table's words:

- **Enemies.** The Deep Shift (`deep_shift`, `new:enemy:deep_shift:name`): 32 HP, *Dig* 10 alternating *The Hum* (1 Grit
  to every enemy, 1 Shaken on Augie), not talked down. Act 2's Pale Crawler (`pale_crawler_act2`, ruling 4): 34 HP,
  *Bite* 10 and 1 Bleeding alternating 12 Block, acts [2]; Act 3's keeps its own.
- **Down Number Nine** (case `down_number_nine`, `new:case:down_number_nine:name`, plate `bg/case/down_number_nine`):
  first wave two Deep Shift and a Miner; a Pale Crawler on turn 3 from the old workings at the left (a way there); one
  Deep Shift when the room is cleared (the last wave); a Scene with no actions. Beat 1 *Down the cage* 3 of key; beat 2
  together *What the deep shift digs* 3 of lens or book and *Talk the miner out* 3 of lips (on fill the Miner flees);
  beat 3 *Up before the shift change* 4 of boot or key (the `plan:STORY.md §5.2 [Steps (first pass)]` keys). Optional
  *Say Nell's name*, 1 of lips: heal 5, sets `walt_home`. Nell at the cage at the left (`nell`, "Nell Pacek",
  `new:person:nell:name`). Opening line the Miner's, `new:fight:down_number_nine:opening-line`, `{ by: "enemy", enemy:
  SANDHOG }`. Its close has no words: `close/down_number_nine`, with *walt_home* `close/down_number_nine.walt_home`.
- **The midpoint lead** keeps its title and Nell's line and face, targets Down Number Nine, and takes the id
  `a2_midpoint_down_number_nine` (ruling 5). Nell arrives at the door's glass (`office/glass/nell`; ruling 12). The
  handbill becomes Act 2's day-10 office day, `days[10] = { prop: "handbill" }`.
- **The Last Rally** (case id `union_hall_the_last_rally`, plate `bg/case/union_hall_thursday_night` kept) is Act 2's
  `lateCase`, with R2's content. Opening: Dunne's "That's a company man, boys. Throw him out.", `{ by: "person", person:
  DUNNE }` (item 1). People: Gorski in the chair at the right (`chairman`, `figure: "chairman_seated"`), Dot at the
  clerk's table (`dot`, `figure: "dot_clerk"`), Dunne on the floor (`dunne`, "Harlan Dunne", on `person/dunne`; his
  name shows under his figure once a profile: item 3). Enemies and waves as built (Union Man, Miner, the calendar's
  extras, the Torpedoes and a Goon). Beat 1 *Get the floor* 3 of lips, no line (the table cuts Gorski's). Beat 2
  together: *The men's debts* 3 of book or lens, on fill every Miner flees and every Union Man's *Call a Miner Over*
  becomes *Picket Sign*, and the step's `line` is Dunne's shout, `plan:STORY.md §5.2 [Steps, the build's numbers
  re-keyed] #2`; *Hold the floor* 4 of boot or lips. Optional *The pin under the seats*, 1 of key: 10 gold and
  `lapel_lamp` (the plan's pay; the `optionalPays` exception for it goes).
- **Act 2's closing**, panel 2: `panel.a2.dawn_walt` when `walt_home` is set, else `panel.a2.dawn`.
- **Words.** "Harlan Dunne" moves from `content.enemies[dunne].name` to the person's key (C5 retires the enemy). The bible
  tool places Down Number Nine as a case and the rally by its new id, and reads a step's line (PLANNED and SPOKEN lose
  the entries the game now carries).

**Check.** `acts-2-3.test.ts`: the midpoint and the late case as above, and Act 2's counts; the encounter lints
(`encounter-lints.ts`) on both cases; `summons.test.ts`' caps (a person keeps 1); `lints.test.ts` `optionalPays` with
the pin's exception gone; `seams.test.ts` with the dawn's two choices; `story.test.ts` "the speakers" (Augie says no
step line either). R2's content check. `pnpm game` after the record.

### C6: Act 2's pool, elites, street and office days (act2)

**Files now.** `act2/cases.ts:138-153` (the Hill Account sets nothing as it closes), `:220-242` (Coyle's Furnace: only
`eliteTake`); `story/act2.ts:171` (A2-2 arrives by a note), `:202-208` (no day 5); `city/harrow.ts:188` (A2-3B's
contact is the desk sergeant); `act2/street.ts:160-175` (Coffee on the Picket Line: "the special policeman" is cast on a
Picket Captain, the opening's speaker still says `cast: "the scab foreman"`, the old miner is `old_sandhog` on the
Sandhog's idle, nothing on the wagon).

**What it does.** The Hill Account's close sets `hill_signed`; the Furnace's sets `coyle_pages` after `eliteTake`. Day
5's office day lays Doc's toe tag, `days[5] = { prop: "tag" }` (its words are screen's, W11). A2-3B's contact is Rosa
(`bust/rosa`). A2-2 arrives with Nell at the glass, as `act2.pictures.md` line 9 has every Act 2 arrival. The picket
line: "the special policeman" stands on a Torpedo (v2 C6's row), and the opening's speaker names him so; the old miner
stands on `person/old_miner` (`figure`); the strikers' urn on the wagon is a thing staged as a bystander
(`person/coffee_wagon`, a person whose hover name the table lacks: ruling 13), and *Off the scabs' wagon* is worked at
it. The rest of C6's rows are the table's closes and cast names, built (`apply.ts --check`).

**Check.** `story.test.ts`; `lints.test.ts` (`optionalPays`); `pnpm game` after the record.

### R6: the water (engine)

**Files now.** `core/src/content.ts:143-153` (`EnemyDef`: no traits), `:276-281` (`Person`: no `until`), `:302-321`
(`CaseStepDef`: no line); `core/src/ops.ts:171` (`MeterOp`: "nothing with no meter or a full one"), `:295-305`
(`OPS_ALLOWED_IN`: no Scene slot); `packages/mechanics/src/case/ops/meter.ts` (refuses a meter whose result has
happened, `done`), `case/rival.ts:21-30` (an advance fills; `done` once full, so the result already fires once);
`core/src/parts.ts:151-156` (a damage op aimed at anyone but you makes no part), `:52-88` (`PartView`);
`core/src/state.ts:300-304` (`StageState.line`: the opening or a beat); `core/src/engine/staging.ts` (beat lines,
`lineSaid`), `engine/step.ts` (a step filling); `core/src/events.ts:110` (`stepFilled`); `core/src/stage.ts:27`
(`peopleAt`); `core/src/observe.ts:165-190` (`EnemyView`), `:245-258` (`StageView`), `:709-711`; `core/src/text/**` (an
intent's words); `packages/protocol/src/text.ts`, `narrate.ts`; rules 60, 61, 175 (`content-noir/src/wiki/rules.ts:86,
87, 151`).

**What it does.** Section 2's contract, and the rules:

- 60: "A **rival** has a meter of boxes beside the case. The Advance intents of the enemies its case names fill those
  boxes, and a Scene that drains takes boxes off it, never below 0."
- 61: "When a rival's meter first fills, its printed result happens once; it may summon enemies, Rewrite steps and set
  flags. A meter taken down after that never makes it happen again. The encounter still ends only when the case
  closes."
- 175: a step may say a line as it fills, under the same speaker rule as a beat's.
- 188 (story v2's 192, story v3's traits): "**Traits:** an enemy may carry a trait, such as *Amphibious* or *Diving
  Dress*, drawn where statuses sit. A trait has no count, never changes and does nothing by itself; its tooltip says
  what it means, and an effect that spares the trait's bearers names them."
- 184 gains the clause for a bystander who leaves when a named step fills, if engine finds 184 the right place.

The meter op takes boxes off a full meter too (ruling 9): one meaning for one op, and the result stays fired. The
glossary gains the two traits (their `says`, rules text).

**Check.** `core/test/engine/water.test.ts` (new, inline world): a Scene's `meter` takes boxes off a full meter and its
result never fires again; an advance on a meter that has fired adds nothing; a Scene's damage to named kinds hurts them
and no other; an enemy's traits are on its `EnemyView` from turn 1; a person leaves on her `until` step's fill and the
`stepFilled` event names her; a step's line is said on its fill, cleared by the next action, and not said when its
enemy speaker is gone. The wiki builds and the manual stays under 12,000 words. The trace: say whether *Beat Him to It*
(`cards/neutral.ts:139`, the one card with `meter`) moved any item. `pnpm game`.

### C5: Sluice Gate Nine rebuilt around Hale (act2)

**Files now.** `act2/spine.ts:106-179` (`act2Boss`: Harlan Dunne, 210 HP, *Open the Sluice*, *Valve Key*, *Men in the
Water*; `sluiceGateNine`: Dunne's opening line, Dunne and a Sandhog in the first wave, a Scene whose *Rising* and
*Draining* hurt only you, *Get the men out* 3 of lips or book with `fleeAll(SANDHOG)`, *Defeat Harlan Dunne*, nobody in
`people`), `:181` (`act2BossDef`); `act2/enemies.ts:22` (`DUNNE`); `story/act2.ts:157-161` (the close's picture, built).
Act 3's Hale (`act3/enemies.ts:24, 138`, `act3/spine.ts`) is untouched (ruling 1).

**What it does.** v2's C5, in the table's names:

- **Mayor Hale** (`mayor_hale`, "Mayor Hale", 210 HP, `role: "boss"`, acts [2]; ruling 1): *Open the Gate* (Advance 1, 1
  Grit to himself) opens his pattern and comes every third action; between, *Gavel* 16 and *Speech* (1 Grit to every
  enemy); from *Close the gate*'s fill *Open the Gate* becomes *Hold Him Under* (8 x 2). Names from `plan:STORY.md §9
  [Hale]`. Trait `{ id: "amphibious", name: "Amphibious", says: "The water doesn't hurt him." }`.
- **Diver** (`diver`, `new:enemy:diver:name`, 34 HP): *Stand Between* (12 Block to the enemy on its left) alternating
  *Shove* 7; placed right of Hale. Trait `{ id: "diving_dress", name: "Diving Dress", says: "The water can't reach him." }`.
- **The case.** First wave Hale and two Divers; one Deep Shift on turn 3, out of the water; the Torpedoes down the
  catwalk when the room is cleared, as built. Scene *Black Water*: *Rising* hurts you 3 plus 2 a filled box, and each
  Deep Shift and each Torpedo 4 plus 2 a filled box (one `named` damage op a kind); from *Close the gate*'s fill
  *Draining* hurts each Deep Shift and each Torpedo 2 a filled box, then `meter 1`. Rival "The water rises", 3 boxes,
  advanced by Hale; full, *The paymaster's book* asks 6, as built. Beat 1 together: *To the valve wheel* 3 of boot or key
  (+1 with `survey_read`) and *The paymaster's book* 4 of book or lens (+2 with `payroll_figure`), whose `line` is
  Hale's `plan:STORY.md §5.2 [Together]`. Beat 2: *Close the gate* 4 of key (+1 with `plates_read`), no line (cut).
  Beat 3 together: *Get the men out* 3 of lips, and *Defeat Mayor Hale* (`defeat_mayor_hale`; item 2). The strikers
  waist-deep at the right (`strikers`, on `person/strikers`), `until` *Get the men out*. Opening line Hale's "Come on
  in, Mr. Sloane. The water's fine.", `{ by: "enemy", enemy: MAYOR_HALE }` (item 1). No `told`.
- **Retired:** Dunne's boss definition and its three moves (their waiting entries go with them); Dunne stays a person.
- **Words:** Hale's, the Divers' and the step's names from their `plan:` and `new:` keys; the entry for *Defeat Harlan
  Dunne* (`content.cases[sluice_gate_nine].beats[2].steps[defeat_harlan_dunne].name`) takes the plan's "Defeat Mayor
  Hale" at its new key, as its own `why` says.

**Check.** `content-noir/test/flood.test.ts` (new; v2 R6's check, scripted): rising, the tick hurts Augie, a Deep Shift
and a Torpedo, and not Hale, a Diver or the strikers; Hale's three *Open the Gate* fill the meter on turn 7; the meter's
result (the book 4 to 6) happens once; after *Close the gate* the tick hurts no Augie, deals 2 a filled box to the kinds
it hurts, takes a box off, and does nothing at none; the observation's meter follows both ways. The encounter lints
(16: the Divers alternate a hit; 17: Hale grows on two of three actions; 18: only Hale raises the water).
`acts-2-3.test.ts:65-74` (the flood's old test reads Dunne) follows. `content.test.ts`: a Scene's actions against
`OPS_ALLOWED_IN.scene`, an enemy's against `intent`. `pnpm game` after the record.

### K5: the flood's tell (screen)

**Files now.** `client/src/stage/look.ts:66-75, 108` (the water's level from the meter's `filled`: it should fall with a
drain; prove it); the stage's damage numbers and hit poses (`stage/director.ts`, `stage/effects.ts`); the status row
(`encounter/EnemyPlate.tsx`, `encounter/chips.ts`, `IntentChips.tsx`); `shared/theme/symbols.ts` (no trait glyphs); the
people's leaving (the director reads `beatOpened.people`; `stepFilled.leaves` is new).

**What it does.** On each tick a number rises over every head the water hurts and the figure flinches into its hit
pose; over Hale and the Divers nothing, and Hale never flinches. Two trait chips in the status row, drawn in code with
no count: a webbed hand for `amphibious`, a brass helmet for `diving_dress`, each with its `says` as the tooltip; Hale's
shows from turn 1. The water falls a box a turn after *Close the gate*. The strikers leave the picture when *Get the men
out* fills. The Scene's chip draws `harm` and `drain` parts (section 2).

**Frames.** Sluice Gate Nine at 0, 1, 2 and 3 boxes rising; a tick with numbers over a Deep Shift and a Torpedo and none
over Hale or a Diver; Draining at 2 and at 1; the strikers in the water and after *Get the men out*; Hale's status row
on turn 1.

**Check.** `gfx/input/stage.spec.ts` or `stage-v2.spec.ts`: the drawn level matches the meter on every frame, both ways;
`chips.spec.ts`: both traits' tooltips. `pnpm gfx`, `pnpm gfx:input`.

### W11 for Act 2: the words set on its pictures (screen)

**Files now.** `client/src/run/set-words.ts` (`SET_WORDS` at `:132`: Act 2's pithead, handbill and closes are set; Down
Number Nine's crates, the rally's plaques, Pour Night's note and the toe tag are not), `run/SetWords.tsx`,
`run/Over.tsx` (`LedgerType`: Act 2's headline is set, its second line is not), `client/test/run/set-words.test.ts`,
`client/gfx/input/set-words.spec.ts`.

**What it does.** Sets, each from its table key, in a box measured on its painting:

- `close/down_number_nine`: `new:close:down_number_nine:painted`, two lines a crate, on the quads in
  `notes/words-art-report.md:296-310` (blanks recorded in `art-runs/yard-noir/catalog/B/words2tools/blanks.jsonl`).
- `panel.ledger` in Act 2's closing: «ASHWORTH TRUST SAYS MINERS STILL OWE», `new:act2-close-panel-3:below` (the line
  the words build left).
- The Last Rally's plaques, `new:fight:the_last_rally:painted`, on the rally's plate, if its painting has blank plaques;
  if not, listed for the art run with the key.
- Pour Night's note in its lead card's corner, `new:lead:a2_6_pour_night:note`.
- Act 2 day 5's toe tag, opened large, `plan:STORY.md §10.2 [2, day 5, Doc's toe tag]`, set only on that day's tag (the
  `tag` channel lays the same picture for other leads), keyed by act and day.
- Not set: the Torpedo's armband, `new:enemy:hired_gun:armband`, has no blank on any figure (the repaint was not
  reached): listed for the art run.

The pictures already set (`close/last_call`, `close/bennys_envelope`, `close/coyles_furnace`, `close/last_rally`,
`close/sluice_gate`, `close/hill_account`, `close/stewards_report`, `close/glass_plates`, `close/numbers_man`,
`close/bag_man`, `panel/a2.pithead`, `office/prop/handbill`) are checked again where the built Act 2 now shows them.

**Check.** `set-words.spec.ts` on each newly set picture at 1024 and 1440 wide: every word's box inside its blank, none
overflowing, at 13.5 px or more at 1024; `set-words.test.ts`; each frame looked at, at play size.

### W13 for Act 2: its pictures wired, its painted figures staged (screen)

**Files now.** `client/src/shared/assets/catalog.ts` (`ART_OF` empty at `:79`, `PLATE_ALIAS`), `catalog.gen.ts`
(generated from content by `pnpm client:art`), `assets/cast.ts` (`FIGURES`, `SPEAKERS`, `DRAWN_AS_ENEMY`),
`assets/settings.ts:76-89` (Act 2's cases by the old ids, no `down_number_nine`), the per-kind tables
(`shared/theme/weight.ts`, `shared/assets/heads.ts`, `assets/figures.ts`, `stage/director.ts:215-217`),
`stage/scene.ts` (`figureIn`), `run/Calendar.tsx:65-90, 171` (only day 12 is marked), `games/four-dollars/art/**` (the
art tables, only if a check needs a row). `art-runs/yard-noir/final/B-frozen-words3` holds every Act 2 picture this wave
stages: `bg.case.down_number_nine`, `char.deep_shift.*` (no defeat pose), `char.diver.*` (no contact or defeat pose),
`char.hale.*`, `person.nell`, `person.dunne`, `person.strikers`, `person.old_miner`, `person.company_guard`,
`person.strand`, `person.chairman_seated`, `person.dot_clerk`, `person.coffee_wagon`, `bust.nell`, `bust.miner`,
`close.down_number_nine` and `.walt_home`, `panel.a2.dawn_walt`. Missing: `office/glass/nell`, `bust/dunne`.

**What it does.** The catalog holds every key Act 2's content names (`pnpm client:art` after act2's commits); the
enemies with a second id draw on their art (`ART_OF`: `mayor_hale` to `hale`, `pale_crawler_act2` to `pale_crawler`);
the new kinds and people stand in every client table they need; a pose a figure lacks falls back as the stage already
does for a kind without it, or is listed for the art run. The calendar marks Act 2's day 11 with the late case's name
under the pointer (from `content.acts[1].lateCase` and the case's name; no new string). Things stand still (no sway).
Each staged figure is looked at in its frame: Strand and the guard at Section Four's gate, Nell at the cage, Gorski,
Dot and Dunne at the rally, the strikers in the water, the urn on the wagon. A mark that reads wrong is asked of act2
with the number. `office/glass/nell` is a stand-in drawn in code; Dunne's face beside his line uses his figure's head
where the client crops one, else a code stand-in; both listed for the art run.

**Check.** The client's catalog test; `pnpm yard art check --game four-dollars` (coverage on Act 2's new keys);
`client/test/stage/paintings.test.ts`; the frames of each staged case; `pnpm gfx`, `pnpm gfx:input`; the e2e specs that
cross into Act 2 (day 1 is now a case with no enemies).

---

## 2. The contract

Types and signatures a unit changes that another part reads. Write them as here; a part that needs a change to one asks
its owner. Engine lands these types in its first commit, before any logic, so act2 and screen compile against them.

### Engine (R2, R6)

```ts
// packages/core/src/content.ts

/** Rule 188: a trait an enemy carries, drawn where statuses sit; no count, never changes, does nothing by itself. `says` is its tooltip (rules text). */
export type TraitDef = { readonly id: string; readonly name: string; readonly says: string };

export type EnemyDef = {
  readonly id: EnemyId;
  readonly name: string;
  readonly acts: readonly ActNo[];
  readonly role: string;
  readonly hp: number;
  readonly pattern: PatternDef;
  readonly triggers: readonly Trigger[];
  readonly mech?: MechData;
  /** Rule 188: shown from turn 1. Absent: none. */
  readonly traits?: readonly TraitDef[];
};

export type Person = {
  readonly who: PersonId;
  readonly at: Mark;
  readonly figure?: string;
  /** Leaves the picture the moment this step of the case fills (the strikers, when Get the men out fills). */
  readonly until?: StepKey;
};

export type CaseStepDef = StepDef & {
  /* key, at, pose, faces, subject, names: as now */
  /** Rule 175: said the moment the step fills, after its on-fill effect, until your next action; not said when its enemy speaker is gone (as a beat's). */
  readonly line?: Line;
};

export type ActDef = {
  /* act, name, coldOpens, boss, midpoint, elites, pool, street, calendar, closing, opening, card, ending: as now */
  /** Rule 107: the act's late case, fixed on day daysPerAct - 1 (Act 2's Last Rally on day 11). Absent: that day is free. */
  readonly lateCase?: CaseId;
};

// packages/core/src/ops.ts
// OPS_ALLOWED_IN gains `scene`: a Scene's actions, the enemies' `intent` list and "meter" (rule 60's drain).
// Enemies keep `intent`. MeterOp keeps its shape; it now takes boxes off a full meter too (rule 61: the result stays fired).
export const OPS_ALLOWED_IN: {
  readonly card: readonly OpKind[]; readonly passive: readonly OpKind[]; readonly spent: readonly OpKind[];
  readonly intent: readonly OpKind[]; readonly scene: readonly OpKind[];
  readonly caseEffect: readonly OpKind[]; readonly run: readonly OpKind[];
};

// packages/core/src/parts.ts: PartView gains
  /** A Scene's damage to the enemies of one kind it names (rule 60's water), before Block. */
  | { readonly part: "harm"; readonly enemy: EnemyId; readonly name: string; readonly amount: number }
  /** Rule 60: boxes a Scene takes off the rival's meter. */
  | { readonly part: "drain"; readonly n: number }

// packages/core/src/events.ts: stepFilled gains
  | { readonly e: "stepFilled"; readonly step: StepKey; readonly optional: boolean; readonly line?: Line; readonly leaves?: readonly PersonId[] }

// packages/core/src/observe.ts
export type TraitView = { readonly id: string; readonly name: string; readonly says: string };
// EnemyView gains:  readonly traits?: readonly TraitView[];   (absent with none)
// StageView.people leaves out a person whose `until` step has filled; StageView.line may be a step's line.

// packages/core/src/run/leads.ts
/** The act's last day a lead can be followed: daysPerAct - 1, or daysPerAct - 2 in an act with a late case (rules 107, 120, 132). */
export function lastFreeDay(game: Game, run: RunState): number;
/** Rule 132: min(hard.firstEliteBy, lastFreeDay - 1). Was firstEliteBy(game). */
export function firstEliteBy(game: Game, run: RunState): number;
```

`StageState.line` (core state) widens to hold a step's line; engine raises the save schema if an old save cannot read
it, and says so. `startDay` plays `lateCase` on day `daysPerAct - 1` with the same `encounterStarted` as a boss day, so
the client's flow for a day that starts on a case holds.

### act2 (content ids and shapes the other parts read)

- Act 2: `coldOpens: [SECTION_FOUR]`, `midpoint: A2_MIDPOINT` (`a2_midpoint_down_number_nine`), `lateCase:
  UNION_HALL_THE_LAST_RALLY`, the pool with `a2_10_last_call_at_the_gilded_bell` and without `a2_9_section_four`, the
  calendar `special_police` (day 5) and `strike_broken` (day 9).
- New ids: case `down_number_nine`; case `union_hall_the_last_rally` (was `union_hall_thursday_night`; plate
  `bg/case/union_hall_thursday_night` kept); enemies `deep_shift`, `diver`, `mayor_hale`, `pale_crawler_act2`; people
  `nell`, `dunne`, `strikers`, `company_guard`, `coffee_wagon`; flags `walt_home`, `hill_signed`, `coyle_pages`; trait
  ids `amphibious`, `diving_dress`.
- Retired ids: enemy `dunne`, lead `a2_9_section_four`, lead `a2_midpoint_union_hall_thursday_night`, flags
  `cave_in_unanswered`, `coyle_asking`, `dunne_paying`.
- `Person.figure` names an alt figure: `chairman_seated`, `dot_clerk`, `old_miner`.
- The story layer: `act2Story.days` = `{ 5: { prop: "tag" }, 7: { prop: "glove", stays: true }, 10: { prop: "handbill" } }`;
  `LeadStory.shows.glass: "office/glass/nell"` on the midpoint and A2-2.

### Screen

Screen changes no type another part reads. It reads `content.acts[n].lateCase` for the calendar, `EnemyView.traits`,
the `harm` and `drain` parts, and `stepFilled.leaves` and `.line`.

---

## 3. What the documents say that the code does not fit, and the rulings

1. **Hale's id.** C5 makes Hale Act 2's boss and takes him out of Act 3, but Act 3's boss (the Long Stair, the Spur) is
   still Hale (`act3/enemies.ts:24`, enemy `hale`) until the Act 3 wave builds Ashworth (C10). Ruling: Act 2's Hale is a
   new enemy `mayor_hale` (acts [2], drawn on `char.hale` through `ART_OF`); Act 3's `hale` is not touched and leaves
   with C10. This wave touches no Act 3 file. Until then two kinds are named Mayor Hale (two wiki pages; the story
   check may name the figure on two kinds), and a run sees Hale drown at the 2-3 seam and fight him in Act 3: the
   contradiction the task expects until Act 3 is built.
2. **Rules 107 and 186 still say the day-1 office** that W3 removed ("which in Acts 2 and 3 you follow from the office";
   "and its office, where day 1's cold open is the one thing to follow"). The base has it. Ruling: engine writes 107
   with the late case and no office, and 186's last clause as "then day 1's cold open", in R2's rules commit.
3. **The kinds' ids.** C7 renames `sandhog` to `miner` and `picket_captain` to `dunnes_delegate`. The table names the
   kinds Miner and Union Man (built), and "Dunne's delegate" was cut because it used Dunne's name before Dunne was
   shown. Ruling: the enemy ids stay. Their names are the table's; the art keys stay as the plan says; the anchor
   (pinned), the client's per-kind tables, `client/gfx/known.ts` and `harness/brief/test/late-notes.test.ts` use the old
   ids, which no screen shows (the wiki's page path `enemies/sandhog.html` is the one place a player could see one;
   listed for the maintainer). The flag ids are renamed (C7), because the wiki's case pages print flag ids and these
   name a Dunne who no longer pays anyone.
4. **Act 2's Pale Crawler** needs its own id (v2: Act 2's numbers, Act 3's coal cellar keeps its own): `pale_crawler_act2`,
   named Pale Crawler, on Act 3's art. Its moves are not in the table: act2 enters Act 3's names for the same kind's
   same moves ("Bite"; "Sinks into the Coal", which fits a coal heading) at the new keys with that reason, and lists
   them.
5. **The midpoint lead's id** names the union hall it no longer leads to. Ruling: `a2_midpoint_down_number_nine`, so
   every lead's id names its case; `rekey.ts` moves its keys.
6. **What Act 2 opens on.** BUILD-WORDS W3's note assumed Section Four; the built game opens on Last Call at the Gilded
   Bell because C3 is not built. The plan (v2 C3, v3 5.2, the read-through `act2.read.md` screens 1 to 3) opens Act 2 on
   Section Four. Ruling: build Section Four. After it, on every route: Act 1's closing, the heal, ACT TWO, the opening's
   three panels, then day 1's Section Four (no enemies, the Roof at 9 a turn and 5 once shored, Strand's line, its name
   over the first frame), its reward and the shift boss's close, then day 2's office. The first case with anyone to
   fight is the first lead followed from day 2. act2 reports what `story.seams` prints on the built game.
7. **No case card, no office on day 1** (W3): the documents' openings, calls, the caption and the walk's line are cut;
   built as cut. Act 2's caption (C6) and call (C11) stay cut.
8. **R2 needs C4's case.** R2's content retargets the midpoint at Down Number Nine, which C4 builds. Ruling: engine
   lands the late case as a rule on the inline world first; act2 lands Act 2's `lateCase` and the retarget in C4's
   commit.
9. **The meter op on a full meter.** V14's op does nothing to a meter whose result has happened; R6's drain must lower
   the water whether or not it filled. Ruling: the op takes boxes off a full meter too, for any source, and `done`
   stays set so the result never fires again. The one card with the op (*Beat Him to It*) changes only when its meter
   is full; its card text does not change. Engine says whether the trace moved for it.
10. **A line as a step fills.** C4 has Dunne shout when *The men's debts* fills, and C5 has Hale speak when *The
    paymaster's book* fills, both inside a beat of steps open together. The engine says a line only as a case or a beat
    opens. Ruling: `CaseStepDef.line` (section 2), not a split beat, which would change the play the plan keeps.
11. **The Scene's damage to enemies** shows no part today (`parts.ts:156`), so a player could not see the water hurt
    the Deep Shift. Ruling: the `harm` and `drain` parts.
12. **Nell at the glass.** Her arrival (`act2.pictures.md` line 9) has no painting (`office/glass/nell` is not in
    `final/B`). Ruling: build it as the plan says with a stand-in, listed for the art run.
13. **Names the table lacks** for people this wave stages: the strikers, the company guard, the strikers' urn. act2
    writes each under VOICE.md (a role, such as "The strikers"; it shows under the pointer, never under the figure,
    since only proper names do), enters it in `act2.words.json` with its reason and lists it.
14. **v2's C2 lead texts, hooks and whats** are superseded by the lead card (W5): one speech by its bringer, built from
    the table. Nothing to build.
15. **The day-5 Casebook line** says "The company has hired gunmen as special police. One of them joins every case.",
    but the calendar's day-5 extras are mixed kinds (Bootlegger, Goon, Union Man, detective, Miner, Torpedo). The base
    has it (`act2.pictures.md` line 98 asks for Torpedoes). Ruling: not this wave: a kind change moves wave strength
    under lint 8 and the numbers. Listed for the tuning wave and the maintainer: Torpedoes, or a line that says "one
    more man", as day 9's does.
16. **The picket line's speaker** still says `cast: "the scab foreman"` while its fighter is cast "the special
    policeman", on a Union Man's painting (`act2/street.ts:163, 167`). Ruling: C6 stands him on a Torpedo and names the
    speaker so (v2 C6's row).
17. **The trapped miner** was to leave the picture (v3 section 7: "C3 leaves him out"), but art top-up 4 painted him
    into Section Four and the read-through keeps "a miner's arm at the edge of the rubble". Ruling: he stays, as built
    (`known.ts` reads his id).
18. **Get the men out** is 3 of lips or book as built and 3 of lips in v2's C5. Ruling: built as the plan's table, a
    rebuilt piece's first pass; listed for the tuning wave beside the other first-pass numbers.
19. **Who says each line** is held by `packages/content-noir/test/story.test.ts:464` ("the speakers"), not
    `packages/players`, as the task says. The new lines' speakers are data: Dunne's two lines `{ by: "person", person:
    DUNNE }`, Hale's two `{ by: "enemy", enemy: MAYOR_HALE }`, the shift boss's `{ by: "person", person: SHIFT_BOSS }`,
    the Miner's `{ by: "enemy", enemy: SANDHOG }`, Rosa as A2-10's bringer.
20. **The hints** (default 7). Act 2 holds 10, as Act 1 does, in `games/four-dollars/bible/story.ts` and `told.ts`:
    Section Four's wet shoes and the shift boss's "five of them tapping" (`tools/words/bible.ts` HINTED); Down Number
    Nine's humming, the blind white thing and the black glass; day 5's salt water; the rally's "Family resemblance";
    the gate's opening; Ostrow's 1889 plate; the Pit Mouth's diving dress. Ruling: act2 adds none that is not the plan's,
    counts again after the wave and lists them. A `drawn` description that quotes a cut line (day 5's, the midpoint's
    old close) may be brought to what the picture now shows; that is not player text.
21. **The cobbler** brings leads in all three acts and the bible gives him no want (`story.cast-wants` lists it). Listed for the
    maintainer; nobody invents one.
22. **The art tables.** The figures this wave stages were painted and recorded in `games/four-dollars/art/acts.ts`
    by the art runs; screen changes those tables only if a check asks for a row, and generates no image.
23. **Dunne's portrait.** His line at the rally wants a face beside it; `bust.dunne` is not painted. Screen draws his
    figure's head where the client crops one, else a stand-in, and lists `bust/dunne` for the art run.
24. **The poses a new kind lacks** (`char.deep_shift` has no defeat pose, `char.diver` no contact or defeat pose).
    Screen uses the stage's existing fallback for a kind without a pose, or lists them for the art run.
25. **The documents' ids and paths** are `yard-hub`'s and `yard-join`'s; the files are where section 1 says. The case
    module (rival, meter) is `packages/mechanics/src/case/`, not core.
26. **The pin's pay.** *The pin under the seats* pays nothing as built (4a's `optionalPays` lists it as C4's); v2 C4 and
    STORY 10.3 give it 10 gold. Ruling: C4 builds the plan's 10 gold, the rebuilt case's first pass, not a tuning
    change; listed with the other first-pass numbers, and the lint's exception for it goes.

### The maintainer's rulings this wave carries

Marked Bill and Marked Deck keep their names (the written exception is in `vocab-text.test.ts`, built in 4a); the relic
id `float` stays (built); foes are numbered only beside a twin (`content-noir/src/words.ts:64`, `foeNumbers: "twins"`,
built: the two Divers are numbered, Hale is not). One tuning. Nothing to build; keep them.

---

## 4. The parts

Three parts, side by side, no file in two. Order inside a part follows the documents.

### engine: R2's rule, then R6; the rules' text, the wiki, the text game, the deferrer, and the records

**Paths.** `packages/core/**`, `packages/mechanics/**`, `packages/protocol/**`, `packages/players/**`,
`packages/sim/**` except `packages/sim/src/frames.ts` and its tests, `packages/wiki/**`,
`packages/content-noir/src/wiki/**`, `packages/content-noir/src/words.ts`, `docs/yard/noir/bible/01-mechanics.md`,
`docs/yard/noir/bible/acts/run-whole.md`, `notes/her-mark-4b.engine.notes.md`.

**Task.** You build the rules Act 2 needs (R2's late case and R6's water) and keep the rules' text, the wiki, the text
game and the records true for the other two parts. Your first commit is section 2's engine types exactly, compiling
and changing no behaviour (`ActDef.lateCase`, `TraitDef` and `EnemyDef.traits`, `Person.until`, `CaseStepDef.line`,
`OPS_ALLOWED_IN.scene`, the `harm` and `drain` parts, `stepFilled.line` and `.leaves`, `TraitView` and
`EnemyView.traits`, `lastFreeDay` and `firstEliteBy(game, run)`); push it at once, since act2 and screen build against
it. Then R2 as section 1 says: `startDay` plays the late case on day `daysPerAct - 1`, and every last day a lead can be
followed reads `lastFreeDay` (the midpoint, Hard's first elite, a lead's last open day, the tip, the days off), with
`core/test/run/late-case.test.ts` on the inline world. Then R6: the meter op lowers a full meter and the result never
fires again (ruling 9), `meter` allowed in a Scene's actions only through `OPS_ALLOWED_IN.scene`, a Scene's damage to
named kinds shown as `harm` parts and its drain as `drain`, an enemy's traits on its view and in the text game, a
person who leaves when her `until` step fills (the observation leaves her out and `stepFilled.leaves` names her), and a
step's line said as it fills under rule 175's speaker test (ruling 10), with `core/test/engine/water.test.ts`; raise the
save schema only if an old save cannot read the stage's new line, and say which. Write the rules as section 1 gives
them: 107, 120 and 132 for R2, with 107's and 186's day-1 office taken out (ruling 2); 60, 61, 175 and the new rule 188
(traits) for R6, and 184 if the leaving bystander belongs there; the bible's `01-mechanics.md` and the content's
`wiki/rules.ts` word for word, `run-whole.md` §3 for the late case, the glossary's two traits, and the wiki's example or
no-example entry for the new rule. The manual must stay under 12,000 words: make room in its own words outside the
rules' texts and list what you cut; if every rule in force cannot fit, stop and list it for the maintainer. When act2
asks: the wiki example `packages/wiki/src/examples/run.ts:325` (Act 2's cold open is Section Four after C3) and the late
case's way in on its case page (`wiki/src/cases.ts:224`, after C4); then R2's property in `packages/sim/test` (dev[0..300),
Regular and Hard, the expert and a deferrer policy that follows each must-follow lead on its last day: no day with two
must-follow leads, and the midpoint played before Act 2's day 11). You keep the records: record whenever a part asks
after a change to `game.content` or the narration, and at the wave's end record all 101 trace items (`node
packages/sim/bin/trace.ts --write --workers 2`) and the text digest's sample; compare each item's play (result, act, day,
action count) with the base record at c9db978c6 and say why each one moved, by unit, as `her-mark-4a.md` does. Run
`pnpm game --workers 2` and `pnpm game:soak --workers 2`; a timeout under load is run again alone first. Every real
defect you find gets a regression test. Your report, in your notes, gives each unit's commits and what a player meets,
the checks and their results, what moved in the trace and why, the numbers for the tuning wave (v2 section 5 questions
4, 5 and 7 as far as this wave can answer them; whether *Beat Him to It* moved anything), and the guarded checks that
read the game wrongly, each with its line.

### act2: C7 and C2, C3, C4 with R2's content, C6, then C5; the words table, the bible, the story checks' report

**Paths.** `packages/content-noir/src/**` except `src/wiki/**` and `src/words.ts`, `packages/content-noir/test/**`,
`games/four-dollars/bible/**`, `tools/words/**`, `docs/yard/noir/words/**`, `notes/her-mark-4b.act2.notes.md`.

**Task.** You build Act 2's content in the plan's order and keep the words table, the bible and the game equal. Every
string a player reads comes from `docs/yard/noir/words/words.json` by key (its `plan:` and `new:` entries for what is not
built), never from `STORY.md` or a BUILD document; who says each line is data. Start with C7 and C2: rename the
calendar flags to `special_police` and `strike_broken` with every reader, keep the kinds' ids (ruling 3), and add the
three new flags with the table's meanings. Then C3: Section Four to `spine.ts` as Act 2's cold open with the shift boss's
beat line and Strand and the company guard at the gate; Last Call to the pool as A2-10 with the table's title and Rosa's
speech and Dot out of it; A2-9 and `cave_in_unanswered` retired with their reads; the C2 ban on "Crown Line", "subway",
"sandhog" and "Treasury" in Act 2's player strings lands here. Then C4 with R2's content, once engine's types are in:
the Deep Shift, Act 2's Pale Crawler (`pale_crawler_act2`), Down Number Nine with Nell at the cage and the Miner's
opening line, the midpoint lead retargeted and renamed `a2_midpoint_down_number_nine` with Nell at the glass, the
handbill as day 10's office day, the Last Rally as `union_hall_the_last_rally` and Act 2's `lateCase`, with Dunne on his
own figure saying the opening line (item 1) and the shout as *The men's debts* fills (a step line), Gorski seated and Dot
at the clerk's table, the pin paying 10 gold, and Act 2's closing choosing `panel.a2.dawn_walt` with `walt_home`. Then
C6: `hill_signed` and `coyle_pages` set as their cases close, Doc's toe tag as day 5's office day, A2-3B's contact Rosa,
A2-2's arrival Nell at the glass, the picket line's special policeman on a Torpedo, the old miner on `person/old_miner`
and the strikers' urn staged as a thing. Then C5 once engine's R6 is in: Mayor Hale as `mayor_hale` (ruling 1) with
Amphibious, the Diver with Diving Dress, Sluice Gate Nine with the Scene that hurts named kinds and drains, Hale's
opening line (item 1) and his line as the paymaster's book fills, *Defeat Mayor Hale* (item 2), the strikers who leave
when *Get the men out* fills, and Dunne's boss definition retired. Section 1 gives each unit's content to the field;
section 3's rulings stand. Every name a new piece shows that the table lacks (the strikers, the company guard, the urn,
the Act 2 Crawler's moves) is written under VOICE.md, read aloud, entered in `act2.words.json` with its reason, and
listed for the maintainer. After each commit that moves a census key, run the words tools as section 0 item 8 says
(`rekey.ts --with` for what it lists), and keep `tools/words/bible.ts` placing Act 2's scenes on what the game shows
(Down Number Nine as a case, the rally by its new id, the step lines read as built, PLANNED and SPOKEN losing what is
built); the five checks pass and `rekey.ts --dry-run` plans nothing at your last commit. Each unit's check is section 1's,
in `packages/content-noir/test` (new: `flood.test.ts`); ask engine to record after each unit that changes
`game.content`, and ask screen for the catalog and the client's tables when you add or rename an id. Run the story
checks on the built game (`pnpm yard check --check story.<id> --game four-dollars --runs <your scratch>`, so `runs/` is
untouched) and report: what stands between the seam and the first fight on every route (item 4, with what
`story.seams` prints); Act 2's hints counted again and listed (item 5; add none that is not the plan's); the cobbler
with no want (item 6); every guarded check that now reads the game wrongly, with its line (section 5). Every real defect
gets a regression test. Your report also lists the first-pass numbers you built for the tuning wave (the Deep Shift, the
Diver, Hale, the Act 2 Crawler, *Say Nell's name*, the pin, *Get the men out*) and v2 section 5's questions 3 and 6.

### screen: W11 and W13 for Act 2, the client's follow-ups to the content, then K5; the frames and the browser loops

**Paths.** `packages/client/**` except `packages/client/gfx/known.ts` and `packages/client/src/shared/hooks/words.ts`
(guarded), `packages/sim/src/frames.ts` and its tests, `loops/frames.ts`, `loops/README.md`,
`games/four-dollars/art/**` (a row only if a check asks; no image), `tools/art/**` except the guarded check files (only
if the art check asks), `notes/her-mark-4b.screen.notes.md`.

**Task.** You make Act 2 read by eye on screen: its words set on its pictures (W11), its pictures wired and its painted
figures staged (W13), the client following the content act2 builds, and the flood's tell (K5). Start with W11, which
needs no other part: set, from the table by key and in boxes measured on the paintings, Down Number Nine's crate
stencils (the quads in `notes/words-art-report.md:296-310`), Act 2's second Ledger line «ASHWORTH TRUST SAYS MINERS
STILL OWE» in `Over.tsx`'s `LedgerType`, the Last Rally's plaques if its plate has blank plaques (else list the key for the
art run), Pour Night's note in its lead card's corner, and Act 2 day 5's toe tag opened large on that day only; list the
Torpedo's armband for the art run (no blank on any figure), and check the closes already set where the built Act 2 now
shows them. Then W13 and the follow-ups, as act2's commits land: regenerate the catalog with `pnpm client:art`, map the
second ids to their art in `ART_OF` (`mayor_hale` to `hale`, `pale_crawler_act2` to `pale_crawler`), give the new kinds,
people and things their rows in the client's tables (cast, weight, heads, figures, the director's sets), the case
settings by the new ids, the stand-ins the art folder lacks (`office/glass/nell`; Dunne's face beside his line, cropped
from his figure where the client can, else drawn) each listed with its key for the art run, a fallback for a pose a new
kind lacks, the calendar marking Act 2's day 11 with the late case's name from the content, things standing still, and
the e2e driver crossing into an Act 2 whose day 1 has no enemies. Look at each staged figure in its frame (Strand and the
guard at Section Four's gate, Nell at the cage, Gorski, Dot and Dunne at the rally, the strikers in the water, the urn
on the wagon) and ask act2 for any mark that reads wrong, with the number. Then K5 once engine's R6 and act2's C5 are
in: a number over every head the water hurts and a flinch, none over Hale or a Diver and no flinch from Hale; the trait
chips (a webbed hand, a brass helmet) with no count and their `says` as tooltips, Hale's from turn 1; the water falling
a box a turn after *Close the gate*, drawn level matching the meter both ways; the strikers leaving when *Get the men out*
fills; the Scene's `harm` and `drain` parts drawn on its chip. Add the frame tags and targets (`packages/sim/src/frames.ts`,
`loops/frames.ts`, `loops/README.md`) for K5's frames, the staged cases, Act 2 day 5 and day 11's calendar, and run
`pnpm game:frames --workers 2` under the frames lock. Checks: `set-words.spec.ts` and `set-words.test.ts` on every newly
set picture at 1024 and 1440; the catalog test and `pnpm yard art check --game four-dollars`; `chips.spec.ts` and the
stage spec for K5; `pnpm gfx --workers 2` and `pnpm gfx:input --workers 2` under the browser lock on ports 4871 and up,
with every failure sorted into this wave's (fixed) and the base's classes (listed; `gfx/known.ts` is guarded). Ask act2
for the words tools' run after any commit that moves `set-words.ts`' lines or adds a set string, and for any string the
table lacks. Every real defect gets a regression test. Your report lists the pictures changed and why, the stand-ins
and missing pictures with their keys for the art run, the frames looked at, and the guarded files that read the screen
wrongly, each with its line.

### Asks known now

| From | To | Ask |
|---|---|---|
| engine | act2, screen | Section 2's types land first; read them from engine's first commit. |
| act2 | engine | Record after each unit that changes `game.content` (C7 with C2, C3, C4, C6, C5), or once for several that land together. |
| act2 | engine | After C3: `packages/wiki/src/examples/run.ts:325` expects Act 2's cold open to be Last Call; it is Section Four. After C4: `packages/wiki/src/cases.ts:224` says how the late case is reached ("Act 2's fixed case on day 11"). |
| act2 | engine | After C4: run R2's property (it needs the late case and the retargeted midpoint). |
| act2 | screen | After each content commit that adds or renames an id: `pnpm client:art` (the catalog), the case settings (`assets/settings.ts`: `down_number_nine`; `union_hall_thursday_night` renamed), the new kinds and people in the client's tables, the stand-ins (`office/glass/nell`, Dunne's face). |
| screen | act2 | A staged figure's mark that reads wrong in its frame, with the number. A string the table lacks, with the words and why. |
| screen | act2 | After each commit that moves `set-words.ts`' lines or adds a set string: the words tools' run (section 0 item 8). |
| engine | screen | The `harm` and `drain` parts on the Scene's chip and the band; `EnemyView.traits`; `stepFilled.leaves` and `.line`. |
| engine | act2 | `OPS_ALLOWED_IN.scene` exists: `content.test.ts` checks a Scene's actions against it (C5's commit). |

---

## 5. What the guarded story checks will read differently (for the maintainer)

Each part lists, with the line, every guarded check its change makes read the game wrongly or reads anew; none is
edited. Known now, from `harness/checks/story/test/story.test.ts` and `packages/lint/src/story/content.ts`:

- `story.test.ts:190-201` pins default 8 on the content: "last_call_at_the_gilded_bell ... is a forced fight between act
  1's boss and the next safe place". After C3 the cold open is Section Four, which the lint reads as no fight
  (`content.ts:183`, `fight: k.enemies.length > 0 || k.waves.length > 0`), so that reading goes.
- `story.test.ts:205` pins "The pin under the seats ... pays nothing when it fills; it only sets lapel_lamp". After C4 it
  pays 10 gold.
- `story.test.ts:165` pins "Dot Pruitt keeps 5 looks as a bystander: ...". C4 stages her on `person/dot_clerk`, a sixth.
- `story.test.ts:233` pins `story.pieces-read-as-intended` to no findings. The lint knows no late case
  (`content.ts:126` reads `coldOpens`, the boss and the midpoint), so the Last Rally may read as a case nothing brings
  in; and it reads beat lines, not a step's line (`content.ts:180`), so Dunne's shout and Hale's "generous" line are
  unseen there.
- `story.test.ts:70-71` pins the bible's cast-wants (Joe; Feld) and default 7 (Act 2's 10 hints against Act 1's 10).
  They should stand; a change is listed.
- `harness/checks/story/run.ts` reads a case no lead card brings by the line its fight opens on, else its name over
  the first frame. The Last Rally should read as Dunne's line, as a cold open does; if the reader takes it otherwise,
  it is listed.
