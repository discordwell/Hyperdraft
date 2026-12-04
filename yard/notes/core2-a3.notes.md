# core2-a3 notes

Task: step A3 of audit.md 5.1, beats (rule 183; rules 27, 30, 31, 33, 35 and 37 reworded). Started 2026-12-04 on `yard-core2` at 36f86916.

## Progress
- [x] read rulings, encounter-v2 2-6, audit 0/2/5.1/5.6/6, BRIEF 1.4 and 5.4, A2 notes
- [ ] read the case track (mechanics/src/case), content.ts, observe, the sim's readers
- [ ] data: `steps` -> `beats`
- [ ] engine: placement over the open beat, leftovers to the next beat, Defeat before or after the beat opened, rule 37 narrowed
- [ ] content: the 27 cases, mechanically
- [ ] tests: placement properties, forecast/preview truth, observation's open steps
- [ ] bible text, wiki regenerated
- [ ] measure Big Sal, Twelve Dollars, the boss: no-progress turns and spend turns, before and after

## Decisions (before building)

- Content: `CaseDef.beats: NonEmpty<BeatDef>`, `BeatDef = { steps: NonEmpty<CaseStepDef> }` (A4 adds place, people, line). `steps` goes.
- State: `CaseProgress.beats: { steps: StepState[] }[]`, nested as the content is, SCHEMA 4 -> 5. Core helpers in query.ts: `caseSteps(def)` and `progressSteps(progress)` flatten, `openSteps(progress)` is the unfilled steps of the open beat (the first beat with an unfilled step). `currentStep` goes.
- The fold's View and `encounterStarted` carry `beats: { steps: TrackStep[] }[]`.
- Observation: `EncounterView.beats: { state: "done" | "open" | "locked", steps: StepView[] }[]` replaces `steps`; `StepView.current` goes (model section 5). A4 adds at, pose, goal and on-fill as data.
- Placement (rule 27): a search over the open beat's steps (every take of 0 up to what each still needs), the leftovers moving to the next beat only when every step of the beat fills (rule 33), memoized per beat and bag. Order: most steps finished, then most progress on the unfilled steps of the beat left open, then the leftmost step (more on the earliest step where two plans differ), then fewest wilds. Applied left to right; a step that fills runs its on-fill effect and the rest is planned again (rule 138).
- Measures added first (commit 1, on the old engine): the fight log's `spendTurns` (turns that ended with a card spent) and `idleCaseTurns` (nothing placed on a step and no step filled), beside the existing no-progress, Defeat-step and no-symbol-step shares.

## Measured before beats (expert = T2, 400 dev seeds, `--case` the elites and the boss; measured, 169 s wall)

| | fights | no progress | case idle | spent | Defeat step | no-symbol step | turns (median) | HP mean |
|---|---|---|---|---|---|---|---|---|
| elite | 654 | 28% | 47% | 55% | 62% | 62% | 6 | 9.3 |
| boss | 400 | 30% | 32% | 73% | 44% | 44% | 7 | 4.6 |
| Twelve Dollars | 399 | 31% | 47% | 56% | 63% | 63% | 6 | 11.7 |
| Big Sal | 255 | 23% | 46% | 54% | 61% | 61% | 6 | 5.5 |
| Sorkin's Vault | 104 | 29% | 30% | 75% | 41% | 41% | 7.5 | 4.9 |
| the Ledger Cage | 296 | 31% | 32% | 72% | 44% | 44% | 7 | 4.5 |

The Roofs was not reached in 400 runs.

The mid skill (T2, fallible 10), same seeds (measured, about 3 min wall):

| | fights | deaths | no progress | case idle | spent | Defeat step | turns (median) | HP mean |
|---|---|---|---|---|---|---|---|---|
| elite | 566 | 28 | 36% | 58% | 44% | 68% | 8 | 27.8 |
| boss | 372 | 2 | 44% | 45% | 60% | 53% | 10 | 10.1 |
| Twelve Dollars | 330 | 28 | 41% | 60% | 43% | 70% | 8 | 33.7 |
| Big Sal | 236 | 0 | 28% | 55% | 45% | 65% | 8 | 19.6 |

Full tables, expert then mid: `notes/core2-a3.before.txt`.
