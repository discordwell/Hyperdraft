# D2 notes: story checks as code, and story.ts for Four Dollars

2026-12-07. Builder's working notes, appended as I go.

## Read

- BUILD.md section 0 and D2's row; DESIGN 1.5, 3.1 to 3.8, 6.2, 6.3, 7.3, section 9; for-the-harness.md; STORY.md.
- Wave notes 1a, 2a, 3a to 3c. No `notes/owner-late-notes.md` at the start.
- The 15 ledger rows pending on D2 (L14, L15, L111, B5.14-seams, -outline, -boss-reason, -pieces, -villain, -tease,
  -ritual, -skin, -optional-words, -optional-pays, -optional-list, -hook). rows.json is not on my paths: the
  integrator binds them from my result.
- `harness/checks/art/likeness.check.ts` says the rule-9 gate is D2's, as `story.one-face-one-person`.

## Decisions so far

- packages/lint/src/story holds the 15 checks as pure functions over a `Story` (types.ts). `kind` is "any-story" for
  rules 1, 2, 9, 10 words, 12 facts and "method" for defaults 2-8, 10-12 (DESIGN 6.2). A bible drops a default in
  `method` with a reason; the type has no slot for the five gates, so a gate cannot be dropped.
- Two sources: the bible (games/four-dollars/bible/story.ts, all parts) and a reading of the built content
  (content.ts `viewOfGame`, generic over core's Game; game-specific inputs come from the harness: the client catalog's
  pictures, the manifest's faces, the telling, client and wiki strings). `carries` says what each holds, so a check
  reports "not read" rather than a false fault.
- lint imports core by relative path (no workspace dep), so it typechecks before the integrator's install.
- "does nothing" is judged only in story text: the rules glossary and intents say it truthfully (Hesitate, rule 155),
  ~10 strings. "no effect", "never needs it", "reads it yet" are judged everywhere.
- Rule 9 on the content: the art likeness pairs `bust/dot ~ person/dot` etc. score ~0.6 (same face), so the measure
  does not see "one woman, three looks"; the structure does (person `dot` drawn on person.dot and person.dot_league).
  The likeness list is added for a reader via tools/art/check's likenessList with the story's person map.
- Check ids: the ledger's planned ids, except default 11 is `story.hook-object` (planned `story.hook-fits-tone`, which
  names a reader's judgment this check does not make), and new ids for rule 12 facts (`story.dates-agree`), defaults 2
  (`story.turn-on-spine`), 3 (`story.boss-reason-felt`), 12 (`story.refrains`).

## Built

- packages/lint: package.json, tsconfig.json, src/index.ts (exports `story` only), src/story/{types,rule,runs,pieces,
  spine,pictures,words,dates,cast,collectible,tease,seams,optional,hook,content,index}.ts, src/story/story.test.ts.
- games/four-dollars/bible/story.ts: STORY.md as data: 32 people, 57 facts, 61 scenes (act 1: 11 spine and 11 pool,
  act 2: 10 and 11, act 3: 8 and 10), 67 cast paintings, 2 seams, 3 objects, the ritual, the chronology, every default
  taken.
- harness/checks/story: run.ts (two sources, one verdict; `storyCheck` sets gate or advisory from the rule's kind),
  scan.ts (literals and JSX text of source files, comments left out), 15 `*.check.ts`, test/{story.test.ts,vitest.config.ts}.
- harness/plants/story: base.ts and 15 plants.

## What the checks found

- On the bible: 15 of 15 read; every gate and 13 defaults pass. cast-wants lists Joe Mercer (STORY.md section 4 gives
  a recurring man no line; advisory, a list).
- On the first draft of the bible, rule 1 found STORY.md's Act 2 pool cases naming "Coyle" before Act 2's spine
  introduces him (day 5); story-v2/BUILD.md A2_1, A2_3B, A2_4 and Last Call's opening do it. The bible's openings now
  introduce him; a dated comment in story.ts tells F1.
- On the trunk's content: rule 9 fails with 9 faults (Dot on two figures; Haller, Leon, Stanley, the runner, the shift
  boss, the old sandhog, the night foreman on another kind's painting; Hale's Shadow on Hale's; the old and trapped
  sandhogs with no painting) and lists 7 labels on two paintings and 32 likeness pairs for a reader. Rule 10 fails on
  band.ts:235 "The case never needs it." Seams lists no cutscenes, no safe place and a forced fight after each boss;
  optional pays lists 7 steps that only set a flag; refrains lists 3.
- Without the art run on disk, the runner's and the Debtor's fallbacks to another's picture are not seen (the evidence
  says so); with it they are.

## My plants on my own code

- `everyRun` read a group as seen when any member states the fact: the toy test caught it.
- The boss form that follows Sorkin's tickets chosen on any run: the bible test caught it (rule 1, Sorkin named before
  introduced).
