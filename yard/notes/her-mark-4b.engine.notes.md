# Her Mark 4b: engine's notes

Part: engine (R2's rule, R6, the rules' text, the wiki, the text game, the deferrer, the records). Split:
`notes/her-mark-4b.split.md`. Scratch: `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-hm-scratch/acts-b/engine/`.

## Progress

- 2026-12-10: started. No notes before.
- 672eb51b9: section 2's engine types, no behaviour change. Pushed.
- b70c323b6: R2's rule (`startDay` plays `lateCase` on day 11; `lastFreeDay` read by the midpoint, Hard's first elite,
  `lastOpenDay`, souring, `flagReaders`, the tip, `offDutyUsable`); `core/test/run/late-case.test.ts` (11 tests).
- de0bee9c4: R6 (the meter op lowers a full meter, `done` stays; `harm` and `drain` parts; traits on `EnemyView` and in
  the text game; `Person.until` and `stepFilled.leaves`; a step's line, `stepFilled.line`, `StageState.line` widened to
  `{ step }`, no schema change); `core/test/engine/water.test.ts` (6 tests, fails on the old meter op).
- a12ce8978: the rules' text (bible and `wiki/rules.ts` word for word), the glossary, run-whole.md 3.5, rule 188's
  no-example entry, the manual at 11,939 words.
- The trace at 6f999ef08 (R2's rule, R6 and the rules' text, on the base content), in a scratch worktree
  (`yard-hm-scratch/acts-b/engine/wt-r6`): 101 items, 0 differ, identical to c9db978c6's record (557.7 s on 2 workers).
  So the meter op's ruling 9 (*Beat Him to It* on a full meter) moved no item, and R2 with no act holding a late case
  moved nothing. No base content damages a named kind, so no `harm` part appears there.
- 1e243baad: the text game lists who leaves the picture ("Out of the picture: The strikers.", since a name may be a
  crowd); `protocol/test/water-text.test.ts`; the wiki draws a Scene's harm and drain chips with the screen's glyphs.
- f54cb696f: the trait's glossary line without "mark" (act2's ask: `vocab-text.test.ts` bans it in the wiki).
- act2 and screen commit nothing this wave (their task texts; the integrator commits), so from here every file of mine
  that reads their content stays in the working tree beside it: the list is under "For the integrator".
- Records on the working tree's content (no gameplay source changed after the record started): the trace, 101 items
  (695.9 s on 2 workers); the text digest's sample (3 items, 3.3 s).
- `pnpm game --workers 2` (07:24, at load 14 with the two probes running): 4 of 38 steps red. Mine: the fast tests
  (my scratch probe file, removed while the run collected it, and `behaviour-digest.test.ts`'s pinned 32, fixed below).
  Others': the story checks (guarded, the two readings section 5 foresaw), `games/four-dollars/art` and the art check
  (screen's and the art run's). `behaviour-digest.test.ts`: "reads nothing a move could touch" pins the decisions of
  the share's first item, the sampled encounter 7300001, at 32; Act 2's renamed and new flags and cases move the draw,
  and 7300001 is now the Shell Game, 6 decisions. Brought to 6 with the reason in its comment (a record of the sample,
  not a number of the game).

## Asks

- **screen** (from the types commit): `PartView` gains `harm` and `drain` (split section 2), so
  `packages/client/src/shared/theme/symbols.ts:636` `partSymbol` no longer compiles (its switch has no `harm` or
  `drain` case; `pnpm typecheck` fails in `packages/client`, `packages/wiki` and `tsconfig.test.json`, which import it).
  Add the two cases (`harm`: the Scene's damage to an enemy kind, `p.enemy`, `p.name`, `p.amount`; `drain`: boxes off
  the meter, `p.n`), with the glyphs screen chooses.
- **act2** (from the types commit): `OPS_ALLOWED_IN` gains `scene` (`[...intent, "meter"]`), so
  `packages/content-noir/test/content.test.ts:395` (`it.each(Object.keys(OPS_ALLOWED_IN))`) now runs a `scene` case
  that finds no effect and fails its `located.length > 0`. In `patternEffects`' call for a case's Scene
  (`content.test.ts:61`), give the Scene's actions the slot `"scene"` (the split's ask "engine → act2", due with C5, is
  needed now for the test to pass).
- **act2** (from a12ce8978): the rules' text and the glossary moved (rules 60, 61, 107, 108, 120, 132, 158, 175, 184,
  186, the new 188; glossary `rival`, `midpoint`, new `late-case`, `trait`, `amphibious`, `diving-dress`). They are
  census rows (`wiki.rules[*]`, `wiki.terms[*]`, kinds `rules` and `glossary`): run `census.ts` again before its checks.
- **screen** (from de0bee9c4): for K5, `stepFilled.line` (a step's line, said as the step fills; the observation's
  `stage.line` holds it until the next action) and `stepFilled.leaves` (the person ids leaving now; the observation's
  `stage.people` leaves them out from then on). `EnemyView.traits` from turn 1. The Scene's intent parts: `harm`
  `{ enemy, name, amount }` (one a kind the Scene damages, 0 with none of them on the board) and `drain` `{ n }` (what
  comes off the meter now). Tell me the glyph names `partSymbol` gives `harm` and `drain`: the wiki's own
  `partGlyph` (`packages/wiki/src/game.ts:107`) must draw the same, and today it falls back to the part's name.
- **screen**: the wiki's people page (`packages/wiki/test/pages.test.ts` "gives everyone a picture") fails until the new
  people (`nell`, `dunne`, `strikers`, `company_guard`, `coffee_wagon`) have rows in `client/src/assets/cast.ts`
  (`PEOPLE`, `FIGURES`, `ALT_FIGURES` or `PAINTED_IN`), which the wiki reads.

- (Withdrawn: act2's task text has it commit nothing; the integrator commits. So every file of mine that holds the
  content act2 left in the working tree stays uncommitted beside it, for the integrator, and is listed in my report:
  `wiki/src/examples/run.ts`, `wiki/src/cases.ts`, `wiki/test/cases.test.ts`, `wiki/test/intents.test.ts` (it reads
  screen's `partSymbol`), `sim/src/deferrer.ts`, `sim/src/index.ts`, `sim/test/late-case.*`, and the records.)

## Done for other parts

- act2, the trait's glossary line without "mark": done f54cb696f.
- act2, `wiki/src/examples/run.ts:325` and `wiki/src/cases.ts:224`: written, to commit with act2's content commit.
- act2, R2's property: written and passing on the working tree, in the tree for the integrator.
- act2, record after its content: the trace (101 items) and the text digest's sample recorded on the working tree's
  content of 05:46; no gameplay source changed after (checked at 09:50). The trace gate's check passes against it.
- screen, the glyphs: the wiki draws `harm` and `drain` as `partSymbol` does (`wiki/test/intents.test.ts` holds it).


---

# Report (engine)

Goal: build the rules Act 2 needs (R2's late case, R6's water), and keep the rules' text, the wiki, the text game and
the records true for act2's and screen's work, in one worktree beside them. Base c9db978c6.

## The units: commits and what a player meets

| Unit | Commits | What a player meets |
|---|---|---|
| The contract (split section 2) | 672eb51b9 | Nothing: the types act2 and screen built against, no behaviour change. |
| R2, the late case | b70c323b6 (rule), a12ce8978 (text); working tree: the deferrer, the property, the wiki's way in | Act 2's day 11 is a case with no board (the Last Rally, act2's content), and the act's deadlines come a day earlier: the midpoint must be followed by day 10, Hard's first elite by day 9; every lead, follow-up and soured lead is open to day 10 at most; the hot tip brings no elite after day 9; the days off left are counted to day 10. Acts 1 and 3 are as before. |
| R6, the water | de0bee9c4 (engine), a12ce8978 (text), 1e243baad (text game, wiki chips) | A Scene's damage to a named kind shows on its intent as a `harm` part (the kind and the number), its drain as a `drain` part; the meter goes down after it filled, and its result never comes again; an enemy's traits sit beside its statuses from turn 1 (the text game prints "Amphibious (The water doesn't hurt him)"); the strikers leave the picture as *Get the men out* fills ("Out of the picture: The strikers."); a step's line is said as the step fills and stays until your next action, unless its enemy speaker is gone. |
| The rules' text | a12ce8978, f54cb696f | Rules 107, 108, 120, 132, 158, 186 (R2: the late case, no day-1 office, "then day 1's cold open"); 60, 61, 175, 184 and the new 188 (R6: traits). The bible's `01-mechanics.md` and `content-noir/src/wiki/rules.ts` say each word for word. The glossary: Late case, Trait, Amphibious, Diving Dress; Rival and Midpoint lead brought to the new rules. run-whole.md 3.5 (the late case) and 3.4's office line. Rule 188's no-example entry. |
| The manual | a12ce8978 | 11,938 words (12,158 with the new rules before the cut). Cut, in its own words only: a glossary line past 24 words now points to its defining rule, which the manual quotes in full: Drunk, Elite, Hard, Hot tip, Midpoint lead, Miss, Off duty and Spend; Rival now points to rule 60 by the old rule (named in bold, past 20 words). The site's glossary keeps every line. |
| The wiki | 1e243baad; working tree: `examples/run.ts`, `cases.ts` | A Scene's harm and drain drawn as chips with the screen's glyphs (water, advance); the boss example lands on Section Four; the Last Rally's page says "Act 2's late case, on day 11 (rule 107)." |
| The text game | de0bee9c4, 1e243baad | Traits beside statuses; a step's line said as it fills; who leaves the picture. |
| R2's deferrer and property | working tree | `sim/src/deferrer.ts` (`DeferrerBot`, `deferredChoice`); `sim/test/late-case.{suite,test,soak.test}.ts`. |
| The records | working tree | The trace (101 items) and the text digest's sample, recorded on the working tree's content. |

## For the integrator

Act2 and screen commit nothing this wave, so these files of mine stay in the working tree beside the content they read,
to commit with it: `packages/wiki/src/examples/run.ts`, `packages/wiki/src/cases.ts`, `packages/wiki/test/cases.test.ts`,
`packages/wiki/test/intents.test.ts` (reads screen's `partSymbol`), `packages/sim/src/deferrer.ts`,
`packages/sim/src/index.ts` (exports it), `packages/sim/test/late-case.suite.ts`, `late-case.test.ts`,
`late-case.soak.test.ts`, `packages/sim/test/behaviour-digest.test.ts` (the sample's pinned count, 32 to 6),
`packages/sim/test/behaviour-digest.soak.test.ts` (its timeout, 1,200 s to 2,400 s),
`packages/sim/test/trace/digest.txt`, `packages/sim/test/text/digest.txt`, and this notes file.
(`packages/sim/src/frames.ts` and `test/frames.test.ts` are screen's.) No line of `yard/package.json` or a loop's step
list is needed: the property's files are found by the test tiers' globs.

## Checks, as the documents word them

| Check | Result |
|---|---|
| R2: `core/test/run/late-case.test.ts` on the inline world (a late case plays on day 11, the midpoint due day 10, Hard's first elite day 9, an act with none keeps day 11 and the old deadlines, the tip, the days off and a lead's last day stop at day 10) | passed, 11 tests |
| R2: the property over dev[0..300), Regular and Hard, the expert and the deferrer: no day with two must-follow leads, the midpoint played before Act 2's day 11 | passed. Every fight won as it starts (so all 1,200 runs reach Act 2's day 11), the expert's run choices and the deferrer's: 0 days with two leads due, every run had played the midpoint, every day 11 was the Last Rally (15 s). The expert's own fights (T2) on dev[0..4), both difficulties, both policies: passed (8 min); the soak keeps dev[0..2). It fails when `lastFreeDay` ignores the late case (3 of 4). Not run: the expert's own fights over all of dev[0..300) (about 30 s a run, 10 hours on one thread). |
| R2: act2's `acts-2-3.test.ts` (day 11 plays the Last Rally; Acts 1 and 3 none) | act2's; passes in the fast tests |
| R6: `core/test/engine/water.test.ts` (a Scene's meter on a full meter, its result once; an advance after adds nothing; named damage hurts them and no other; traits from turn 1; a person leaves on her step and `stepFilled` names her; a step's line said, cleared, not said with its speaker gone) | passed, 6 tests; fails with the old meter op |
| R6: the wiki builds and the manual stays under 12,000 words | passed: `pnpm wiki:check` ok (364 pages, every rule in force with the player's text, 168 of 188 rules with an example, 19 with none and why), manual 11,938 words |
| R6: the trace, and whether *Beat Him to It* moved an item | the trace at 6f999ef08 (R2, R6 and the rules' text, on the base content): 101 items identical to c9db978c6's record. Ruling 9 moved nothing. |
| The text game: `protocol/test/water-text.test.ts` | passed, 2 tests |
| The wiki: `wiki/test/intents.test.ts`, `cases.test.ts` (the late case's page) | passed |
| `pnpm game --workers 2` (07:5x) | 35 of 38 steps ok, the fast tests green (4,155 and more). Red, none mine: the story checks (guarded, below), `games/four-dollars/art` tests (`art.test.ts:1543`: `pale_crawler_act2` has no art job; screen's and the art tables'), the art check's `screens.test.ts` (LFS pointer images in this worktree: "cannot identify image file ... screen_cleared_office.jpg", the environment). |
| `pnpm game:soak --workers 2` (07:43 to 09:10, at load 9 to 26) | 6 of 8 steps ok: the machine, lanes-run and dry-run tests, the fire census (300 30 20, no crash or endless run), the slow tests (19 files, 73 tests, R2's soak property among them) and the sweeps (22). Red: the trace gate's step, both files on their 600 s timeout, again alone too (as at 4a: budgets set for 3 to 8 threads); and the stage tests, whose check that the repository's worktree list is unchanged after it read another session's worktree coming or going mid-run. Run again alone: the stage tests pass (52); the trace gate's own check, `node packages/sim/bin/trace.ts --workers 2`, passes (101 items identical to the record, 638.5 s); the behaviour digest's soak timed out alone again at its 1,200 s, then passed alone with 2,400 s (2,064 s at load 4 to 15; its two passes are the trace gate's 101 items twice, so `behaviour-digest.soak.test.ts` now has 2,400 s with that reason in its comment). |
| The records | the trace written, 101 items (695.9 s on 2 workers); the text digest's sample written, 3 items |

## What moved in the trace

Against the base record (c9db978c6), 13 of 101 items keep their play and 88 moved. Every digest moved with the content
hash. By unit:

- **R2's rule, R6 and the rules' text: none.** Recorded alone on the base content (6f999ef08), all 101 items are
  identical: no act held a late case, no base content damages a named kind, and no item met *Beat Him to It* on a full
  meter.
- **Kept, 13:** the 10 runs that end in Act 1 (`mid` regular 1063017, hard 1063045; `newcomer` regular 1063010, 1063031,
  hard 1063045, 1063052; `careless` regular 1063010, hard 1063045, 1063052; `greedy` regular 1063017), and 3 sampled
  encounters whose draw still lands on the same case and deck (`careless 7300006`, `greedy 7300006`, `7300008`). Act 1
  plays as before.
- **C3 first, then C4, R2's content, C6 and C5: the 30 runs that reach Act 2.** Each one's Act 2 day 1 is Section Four
  (C3) where it was Last Call, so each moves from there; then each meets Down Number Nine as its midpoint and the Last
  Rally on day 11 (C4 with R2), Act 2's pool and street as C6 left them, and Hale's flood (C5). Outcomes that changed:
  - Now lost in Act 2 where they went further: `newcomer regular 1063024` (act 3 day 4, now act 2 day 10),
    `careless regular 1063017` and `1063031` (act 3 day 10 and day 7, now act 2 day 12: Hale), `greedy regular 1063003`
    (act 3 day 9, now act 2 day 12), `greedy hard 1063045` (act 3 day 12, now act 2 day 12), `careless regular 1063003`
    (act 2 day 12, now day 10), `greedy regular 1063010` (act 2 day 11, a free day then, now day 10).
  - Now won where they lost: `expert regular 1063003`, `mid regular 1063003`, `1063010`, `1063024`, `1063038`, `greedy
    hard 1063052`. Now lost where it won: `expert regular 1063024` (act 3 day 12).
  - The rest end where they ended, by other plays: `expert regular 1063010`, `1063017`, `1063031`, `1063038`, `hard
    1063045` and `1063052`; `mid regular 1063031`, `hard 1063052`; `newcomer regular 1063003`, `1063017`, `1063038`;
    `careless regular 1063024`, `1063038`; `greedy regular 1063024`, `1063031`, `1063038`.
- **C7, C2, C3, C4 and C5's tables: 57 of 60 sampled encounters.** The fire census's draw (sim `randomEncounterSetup`)
  reads the case and flag tables, which this wave renamed (`special_police`, `strike_broken`, the Last Rally's id),
  grew (`walt_home`, `hill_signed`, `coyle_pages`, Down Number Nine) and cut (`cave_in_unanswered`). So 7300001 draws the
  Shell Game where it drew the School on Cable Street, 7300003 the Last Rally for the old union hall, 7300005 the School
  for Twelve Dollars and a Watch, 7300007 Dips on the Trolley for Coffee in the Jungle, 7300009 Smoke over Tar Street
  for the Ninth Street Shakedown, 7300010 Rye Under the Bread for the Wake at the Anchor, 7300011 Down Number Nine for
  the old union hall; the others draw the same case with other flags.
- **The bench (1):** `bench expert-build 1063003` plays the build its expert run leaves, which moved with that run (lost
  9 HP over 10 fights, now 22).

The text digest's sample moved with its plays: `greedy regular 1063010` now loses on Act 2's day 10 (was day 11, 243
actions for 262), `greedy hard 1063052` now wins (was lost act 2 day 10), and `encounter greedy 7300005` draws the School
(was Twelve Dollars and a Watch). Its words moved with the content (act2's and screen's strings) and with R6's
narration (a step's line, who leaves).

## Numbers for the tuning wave (story v2 section 5, questions 4, 5 and 7)

Measured with the expert (T2) on dev[0..30) Regular and dev[0..15) Hard, the working tree's content against the base
content (6f999ef08), same seeds; and the board alone with every fight won on dev[0..300). Small samples: read the Hard
numbers as a direction. HP lost is raw (the case's heal of 5, 3 on Hard, added back).

| | Regular, now | Regular, base | Hard, now | Hard, base |
|---|---|---|---|---|
| Runs won | 22 of 30 | 24 of 30 | 6 of 15 | 8 of 15 |
| Lost in Act 2 (where) | 6 (day 6, 11, 12 ×4) | 2 (day 12 ×2) | 6 (day 11, day 12 ×5) | 2 (day 10, day 12) |
| Down Number Nine (the new midpoint) / the old union hall: HP lost | 19.1 | 6.9 | 14.5 | 6.0 |
| The Last Rally on day 11: deaths, HP lost, turns, HP going in | 1 of 29, 4.4, 3.4, 48.3 | (day 11 was free: 0 deaths) | 1 of 13, 7.2, 3.8, 32.5 | (free) |
| Act 2's boss: HP going in | 50.5 | 57.6 | 30.6 | 41.2 |
| Act 2's boss: killed | 4 of 28 (14%) | 2 of 30 (7%) | 5 of 12 (42%) | 1 of 12 (8%) |
| Act 2's boss: HP lost, turns | 19.8, 6.9 | 17.3, 6.6 | 29.4, 6.8 | 9.7, 7.0 |
| The water's damage to enemies a fight; enemies it fells a fight; the meter's highest | 9.1; 0.2; 1.1 of 3 | (none) | 12.7; 0.2; 1.2 of 3 | (none) |
| Days Act 2's board forced a lead (rule 120 / 132) | 1 (day 10) / 0 | 9 (day 11) / 0 | 2 (day 10) / 12 (day 9) | 4 (day 11) / 10 (day 10) |
| The day the midpoint is followed (mean) | 4.6 (day 4 in 23 of 30) | 7.6 | 5.5 | 7.1 |

- **Question 4 (the late case).** The deck reaches Act 2's boss weaker: 7 HP less on Regular, 11 on Hard. The rally
  itself costs little (4 to 7 HP, one death in each difficulty); most of the loss is Down Number Nine, which costs about
  three times the old midpoint (question 6 is act2's). Rally then boss is a cliff on Hard: 6 of the 13 Hard runs that
  reached Act 2's day 11 died on days 11 and 12, against 1 of 12 at the base.
- **Question 5 (the deadlines a day earlier).** They force little: the expert takes Down Number Nine on its day in most
  runs, so the midpoint was forced on day 10 in 1 run of 30 (Regular) and 2 of 13 (Hard), against 9 and 4 on day 11 at
  the base. With every fight won over dev[0..300): Regular 19 of 300 (base 118 on day 11), Hard 40 (base 105); Hard's
  first elite forced on day 9 in 206 of 300 (base 201 on day 10). The day earlier did not raise how often Hard's elite
  is forced; it is forced in two runs of three either way.
- **Question 7 (the flood).** Fights do not get shorter: 6.9 turns on Regular against 6.6, 6.8 on Hard against 7.0. The
  water hurts the enemies it names 9 to 13 HP a fight and fells one enemy in five fights; the meter rarely passes one
  box, so *Close the gate* comes early in the expert's play. Hale kills 14% of the expert's Regular runs that reach
  him (the base's Dunne 7%; v2's reference of 28 of 55 was the older build's) and 42% on Hard (8%), mostly because the
  deck arrives lower and his fight costs 29 HP on Hard against Dunne's 10.
- ***Beat Him to It* (ruling 9):** moved no trace item; the op's change alone is identical on every item.
- **A number I would change: none.** No number moved for a story unit. The numbers the tuning wave should read first:
  Down Number Nine's (the Deep Shift's *Dig* 10 and *The Hum*'s Shaken; question 6) and Hale's on Hard (210 HP x 1.1,
  Grit on two of three actions, *Hold Him Under* 8 x 2; question 7), since together they put the Hard boss at 42%.

## The guarded checks that read the game differently

None from an engine file alone. From the content this wave built on the engine's new shapes:

- `harness/checks/story/test/story.test.ts:165` ("Dot Pruitt keeps 5 looks as a bystander") and `:192` (default 8:
  "last_call_at_the_gilded_bell ... is a forced fight between act 1's boss and the next safe place"): red in `pnpm game`,
  as the split's section 5 foresaw (C4 stages Dot on `person/dot_clerk`; C3 makes Section Four, with no fight, Act 2's
  cold open). act2's report holds the readings.
- `packages/lint/src/story/content.ts:126-130` gives each case its slot from `coldOpens`, the boss, the midpoint, the
  elites and the street, with no late case (R2's `ActDef.lateCase`), and `:180` reads a case's opening and beat lines,
  not a step's (R6's `CaseStepDef.line`): the Last Rally has no slot there, and Dunne's shout and Hale's line are unseen.

## Departures from the documents, each with its reason

- **Rules 108 and 158 changed too**, beyond the split's 107, 120 and 132: 108 said every day 2 to 11 is a board day,
  and 158 that a lead which would sour on the boss's day vanishes; with a late case both were untrue in Act 2. Each
  gains the late case's day. The engine does the same: `coldAction` sours only on or before `lastFreeDay`, and
  `flagReaders` counts the late case as a reader on its own day.
- **A step's line is read the moment the step fills, before its on-fill effect**, where the contract's comment says
  after: the `stepFilled` event that carries it is emitted before the on-fill. It differs only if a step's on-fill
  removes the line's own enemy speaker; no step in the content does (Dunne's is a person's line, Hale's book step has
  no on-fill).
- **No save schema change.** `StageState.line` widened to `{ step }`; every old save holds one of the old values, which
  the new build reads as it did.
- **The leavers' line** in the text game is a list ("Out of the picture: The strikers."), not a sentence, since a
  person's name may be a crowd.
- **R2's property with the expert** runs whole fights only on dev[0..4) (measured) and dev[0..2) (the soak); over all of
  dev[0..300) it plays the expert's run choices with every fight won. The expert's own fights over 600 runs are about
  10 hours on one thread.
- **The deferrer is in `packages/sim`**, not `packages/players` (the split's section 1: the scripted policies live there).
- **The manual's cut** is in its glossary (above), not in a section's opening.

## For the maintainer

- `docs/yard/noir/bible/04-cards-and-relics.md:307` (V14, the `meter` op) still says "Does nothing with no meter or a
  full one"; ruling 9 makes it take boxes off a full meter, its result never firing again. Not an engine path.
- `packages/wiki/data/no-example.json` (the base's): rules 125, 136, 145 and 158 say Acts 2 and 3 do not exist yet, and
  140 to 144 that no content uses them yet. Each wants a worked example on Act 2 or a true reason; not this wave's.
- The cobbler brings leads in all three acts and the bible gives him no want (act2's item 6): listed, not invented.
- The wiki's enemy page path `enemies/sandhog.html` (ruling 3) is the one place a player could read an old kind id.

## For the art run

Nothing of engine's: no picture drawn or needed by this part.
