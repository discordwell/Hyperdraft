# core2-a4 notes

Task: step A4 of audit.md 5.1, the staging data and the observation the new screen needs (rules 175 and 184; encounter-v2 2.6, 4 and 5; ui-v2 7; audit 2). Started 2026-12-04 on `yard-core2` at a6a476a4.

## Progress
- [x] read rulings, encounter-v2 2-6, audit 0/2/5.1/5.6/6, ui-v2 2-7, A2 and A3 notes, client asks
- [ ] commit 1: the types (content staging, observation, events), content in its mechanical conversion
- [ ] commit 2: the events and the state they need (Augie's step, the line), the fold
- [ ] commit 3: fill: intent parts, rule 155 merged, incoming by source, ifCleared, fightThrough, the stage, spendLanding; old fields deleted and readers migrated; `how` on every hitting action
- [ ] tests: intent truth over random fights, no legal action names a person or waiting figure, hidden twins
- [ ] bible (175, 184, 155, 95, 54), wiki regenerated, manual under 12,000
- [ ] text game prints the new facts
- [ ] notes/core2-observation.md, client asks

## Decisions (before building)

- Content: `Mark`, `Place {plate, mirror, ways}`, `Way {id, at}`, `PersonDef`/`Person`, `Speaker`/`Line`, `AugiePose` (nine, with ruling 4's `force`), `HowDone` (nine kinds). `CaseDef.place/opening/people`, `BeatDef.place?/people?/line?`, `CaseStepDef.at/pose`, `WaveDef.waits/via`, `ActionDef.how?`, `Content.people`.
- `Line.who` is a tagged `Speaker` (augie, a person or an enemy), not encounter-v2's bare union: the brands are both strings at run time, so the screen could not tell a person from an enemy.
- `raining` stays out of the observation: it is art data (the finals' manifest by plate key, as the client reads it today). Departure from encounter-v2 5.
- The art manifest's `people` and `occluders` are measured from images that do not exist yet (audit 5.5): left to the art stream and C3.
- Rule 155 is decision 1's: an action that would do nothing now shows its intent with `nothing` set and its numbers 0; `EnemyView.idle` and `scene.idle` go. A pick that does nothing is then shown, so public-sample no longer redraws it.
- `IntentView.parts`: what the action does, in order, numbers as they land (rule 47); `IntentView.attack` goes (it was the first hit part).
- `scene` keeps `intent` and `tell` (encounter-v2's `intents` list would merge them): the tell gains `wave` and `at`. Lint 14 allows one wave a turn, so one tell.
- Decision 5: `fightThrough` is `{ standing } | null`, set only once the last wave is in (no dim state).
- The spend preview is a core call, `spendLanding(game, state, spend, optionalFirst)`, since the staged spend is the client's, not the state's.
- Mechanical conversion of the 27 cases (until B1-B4): place = the case's own plate, not mirrored, no ways; no opening line; no people; every wave waits out of sight and comes in at the right edge; each step's spot is 0.17 (today's fixed spot) and its pose the first symbol of its symbol way (boot, lens, lips, key, book), or boot for a Defeat-only step.
