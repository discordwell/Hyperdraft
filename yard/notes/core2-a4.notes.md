# core2-a4 notes

Task: step A4 of audit.md 5.1, the staging data and the observation the new screen needs (rules 175 and 184; encounter-v2 2.6, 4 and 5; ui-v2 7; audit 2). Started 2026-12-04 on `yard-core2` at a6a476a4.

## Progress
- [x] read rulings, encounter-v2 2-6, audit 0/2/5.1/5.6/6, ui-v2 2-7, A2 and A3 notes, client asks
- [x] commit 1: the types (content staging, observation), content in its mechanical conversion, the additive fill
- [x] commit 2: the events and the state they need (Augie's step, the line), the fold
- [x] commit 3: rule 155 merged, intent parts landing, every hitting action's `how`, spendLanding; old fields deleted and readers migrated
- [x] tests: intent truth over random fights, no legal action names a person or waiting figure, hidden twins, landing truth, stage
- [x] bible (175, 184, 155, 95, 54, section 8, change log 11.12), wiki regenerated, manual 11,996 words
- [x] text game prints the new facts
- [x] notes/core2-observation.md, client asks
- [x] lint 20's staging clauses

## Decisions (before building)

- Content: `Mark`, `Place {plate, mirror, ways}`, `Way {id, at}`, `PersonDef`/`Person`, `Speaker`/`Line`, `AugiePose` (nine, with ruling 4's `force`), `HowDone` (nine kinds). `CaseDef.place/opening/people`, `BeatDef.place?/people?/line?`, `CaseStepDef.at/pose`, `WaveDef.waits?/via?` (optional, like `upTo`: absent waits out of sight and comes in at the edge), `ActionDef.how?`, `Content.people`.
- `Line.who` is a tagged `Speaker` (augie, a person or an enemy), not encounter-v2's bare union: the brands are both strings at run time, so the screen could not tell a person from an enemy.
- `raining` stays out of the observation: it is art data (the finals' manifest by plate key, as the client reads it today). Departure from encounter-v2 5.
- The art manifest's `people` and `occluders` are measured from images that do not exist yet (audit 5.5): left to the art stream and C3.
- Rule 155 is decision 1's: an action that would do nothing now shows its intent with `nothing` set ("falls", "closes", "noEffect") and its numbers 0; `EnemyView.idle` and `scene.idle` go. A pick that does nothing is then shown, so public-sample no longer redraws it; only hidden (V34f), Hesitate-covered and never-acting (Quiet) picks are redrawn.
- `IntentView.parts`: what the action does, in order, numbers as they land (rule 47). `IntentView.attack` and the by-then strings go (the first hit part and each hit's `byThen`).
- `scene` keeps `intent` and `tell` (encounter-v2's `intents` list would merge them): the tell gains `wave` and `at`. Lint 14 allows one wave a turn, so one tell. Departure from encounter-v2 5's shape, not its content.
- Decision 5: `fightThrough` is `{ standing } | null`, set only once the last wave is in (no dim state, so no `open` flag).
- The spend preview is a core call, `spendLanding(game, state, spend, optionalFirst)`, since the staged spend is the client's, not the state's.
- Where a wave is seen (one function, `core/src/stage.ts waveMark`): where its figures wait, else its way in, else null (the right edge). The tell stands there and `waveIn.from` walks them from there.
- Augie's spot (state `enc.stage.augie`, SCHEMA 6): the first step of the open beat as the encounter starts; the step he puts symbols on (`stepWorked`, only when he moves); the first step of a beat as it opens (`beatOpened`), after the step's on-fill effect (rule 33 order). The optional step has no spot: he works it where he stands.
- The line (state `enc.stage.line`): the opening ("opening") or the index of the beat that opened, cleared at the start of the player's next action (`engine/step.ts`). Rule 175's sentence says both.

## The mechanical conversion of the 27 cases (until the content batches stage them)

`dsl.ts`: every case is played on its own plate (`ownPlate(id)`: `bg/case/<id>`, not mirrored, no ways), with no opening line and no bystanders; every later wave waits out of sight and comes in at the right edge (`wave()` with no staging); every step's spot is 0.17 (Augie's old fixed spot, `MECHANICAL_SPOT`) and its pose the first symbol of its symbol way (`mechanicalPose`), or the jab for a Defeat-only step. No beat changes the picture. The people table (`content-noir/src/people.ts`) holds the ten people encounter v2 section 6 names (Bridget, the landlady, Lottie, June, Tuesday, Sorkin, Doc, and the voices of the desk sergeant, the housekeeper and the brakeman), so the batches can stage them; no case uses one yet.

Every enemy and Scene action that hits has a `how` (content lint): bite (Sewer Rat), fist (Jostle, Punch, Grab, Shakedown, Two Swings, Shove), club (Swing, Club, Rap the Knuckles, the Chorister's Hymnal), knife (Razor), bottle (Bottle), hook (Hook, Hooked Pole, Foreclose), flame (Tar Street's fire), water (the truck's cold water).

## What was built

- Core: `content.ts` staging types; `ids.ts` `PersonId`, `WayId`; `parts.ts` (`PartView`, `GoalView`, `ArrivalView`, `ByThen`, `partsOf`, `zeroed`, `goalsOf`, `waveArrivals`); `stage.ts` (`placeAt`, `peopleAt`, `beatLine`, `stepStaging`, `beatStart`, `waveMark`); `engine/staging.ts` (`workStep`, `openNextBeat`, `clearLine`); `landing.ts` (`spendLanding`); `state.ts` `StageState` (SCHEMA 5 -> 6); `events.ts` `beatOpened`, `stepWorked`, `waveIn.from`, `encounterStarted.augie/opening`; `view.ts` folds Augie's step; `observe.ts` `stage`, `ifCleared`, `fightThrough`, `incoming.bySource/unknown`, `tell.wave/at`, `StepView.goals/at/pose/onFillParts`, `IntentView.nothing/parts`; `engine/forecast.ts` `nothing` per actor, hits by source, `drew`; `intentNumbers` and its walk deleted (replaced by `intentAction` and the parts).
- Mechanics: `spend.ts` works the step it places on; `steps.ts` opens the next beat after a fill.
- Protocol: the text screen prints the line, the bystanders, the waiting figures, what clearing the room brings and the fist, and an intent doing nothing with why; the narration says the opening line, a beat opening ("Next: X + Y."), a wave coming in and a case passed by fighting.
- Client: migrated off `idle`, `attack` and the by-then strings (`encounter/intent.ts`); ghost pips from `spendLanding`; the new events silent.
- Bible: rules 175 and 184 new; 155 (decision 1), 54 and 95 rewritten; section 8's data; change log 11.12. Manual 11,996 words (was 11,994). Wiki: rules.json regenerated; 175 and 184 marked as having no example until a case is staged (`wiki/data/no-example.json`); two examples moved to the new rule 155.

## Tests (each on what a call returns or a player sees)

- `protocol/test/truth/properties.test.ts`: over random fights, every part of every shown intent lands as its number says (hits in order, Block, statuses on you and on itself, arrivals by type, flees, Junk, Drunk, Advance), your Exposed by then, Incoming by source, and an intent doing nothing did nothing with every number 0. Mutation-checked: Block +1, a summon's count before its cap, and a status's stacks +1 each fail it (an Advance's cap does not: no Act 1 content advances more than the room left).
- `protocol/test/truth/stage.test.ts`: on a staged case, the opening line shows with its speaker's name and goes at the first action; Augie starts at the first step and goes to the step he works (`stepWorked`); a beat opening moves him, mirrors the plate, sends the landlady off and says its line until the next action (`beatOpened`); a waiting figure is lit only while its tell shows and walks in from where it waited (`waveIn.from`); a Jab's only target is the enemy on the board, not the landlady or the waiting figure; and over random play from every Act 1 case's first turn every legal target is an enemy on the board (audit 5.6 test 3). Mutation-checked (dropping the line's clearing or the step's work fails it).
- `protocol/test/truth/landing.test.ts`: over random encounters, every legal spend's landing is what ending the turn with it does (steps, fills, Hunch, the Floor, lost), and an illegal spend has none.
- `content-noir/test/lints.test.ts`: every hitting action has a `how` and no other; an intent's damage is aimed at you; lint 20's staging clauses (people known, lines of 12 words or fewer, spots on the picture, a wave's way in on its picture) and that it catches each break.
- `sim/test/hidden-twins.test.ts`: twins now include the pick under a Hesitate; a pick that does nothing is shown, so it makes no twin.
- Changed to the new rule 155: tier 2 pilot 1's wording 3, forecast and forecast-readings, the enemies and spine tests, the sample test (the cellar's drain at six rats is shown, and a sample keeps the pick), the wiki's rule 155 test, and the examples' intent check (" (does nothing now)").

## Wider checks (measured)

- `pnpm sim 300 60`: 0 problems. `pnpm sim:fights --skill expert --runs 12 --seeds dev --workers 4`: runs (9 s).
- `YARD_PROBE_SEEDS=40` rule 129 probe: passes (23 s).
- `YARD_TWIN_SEEDS=10 YARD_TWIN_ENCOUNTERS=200` hidden twins: 0 diffs (10 runs: 1,569 seed and 1,028 unseen-order twins; 200 encounters: 3,310 seed, 2,096 unseen-order and 6 hidden-pick twins, the hidden picks now those under a Hesitate or Smoked Glasses).

## What the simulated players now play badly (inferred, for the bots run)

- Nothing A4 adds changes a rule's outcome, so the bots play as before. They read no staging, and see `ifCleared` and the fist only through their own search (the engine plays the pull). Their samples now keep a do-nothing pick (rule 155 shows it), which is information the player has.
- The model players read the text screen, which gained short lines (the line, bystanders, waiting figures, "Clear the room and ...", the fist) and a reason on an intent doing nothing.

## Left for later

- Lint 20's last clause, Augie's spots left of the largest enemy row by his width (audit item 20), reads the screen's layout: the redraw (C3) or A5.
- The art manifest's `people` and `occluders` (art, audit 5.5); the status timing table for tooltips (ui-v2 7.7); drinking's third design's fields (ui-v2 7.6) with drinking's rebuild.
- An executable example for rules 175 and 184 once the content batches stage a case.

## Commits (each green on typecheck, test, lint, wiki:check and client:build before the next)

- dd7e6580 feat: A4 types: staging in the content and the observation the new screen draws, the 27 cases in a mechanical conversion.
- a0fb1328 feat: A4 events: a beat opening, a step being worked, where a wave walks in from, the opening line; SCHEMA 6; the fold follows Augie; narration.
- e58d6e1a feat: A4 fill: rule 155 as decision 1, intent parts landing, every hitting action's how, spendLanding, rules 175 and 184; old fields gone.
- 28b48b05 docs: core2-observation.md, the client asks, the bible's change log 11.12 and section 8, lint 20's staging clauses, these notes.
