# core2-a3 notes

Task: step A3 of audit.md 5.1, beats (rule 183; rules 27, 30, 31, 33, 35 and 37 reworded). Started 2026-12-04 on `yard-core2` at 36f86916.

## Progress
- [x] read rulings, encounter-v2 2-6, audit 0/2/5.1/5.6/6, BRIEF 1.4 and 5.4, A2 notes
- [x] read the case track (mechanics/src/case), content.ts, observe, the sim's readers
- [x] measures first (commit 6a9f8b68), and the before-measure
- [x] data: `steps` -> `beats`
- [x] engine: placement over the open beat, leftovers to the next beat, Defeat before or after the beat opened, rule 37 narrowed
- [x] content: the 27 cases, mechanically
- [x] tests: placement properties, forecast/preview truth, observation's open steps, Tier 0's open-beat check
- [x] bible text, wiki regenerated, worked example for rule 183
- [x] measure Big Sal, Twelve Dollars, the boss after beats (expert; mid below)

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

## What was built (measured green before commit: typecheck, test 156 files / 2764 tests, lint, wiki:check, client:build; `pnpm sim 2000 400` fails only on the known open seed 1,000,775)

- Core: `CaseDef.beats` (`BeatDef = { steps }`), `CaseProgress.beats` (`BeatState = { steps }`), SCHEMA 4 -> 5; query.ts `caseSteps`, `progressSteps`, `openBeatIndex`, `openSteps`. Readers migrated: clone, intents (a swap's step filled), interpreter (`filledSteps` count), waves (`wayOf`), difficulty (rule 136/148's largest step, the beat rebuilt around it), leads (rule 113's hint along the case, rule 105's flag reads), examples' case check (steps in the case's order). View, fold and `encounterStarted` carry `beats`. Observation: `EncounterView.beats: { state, steps }[]`; `StepView.current` gone.
- Mechanics: place.ts searches the open beat (every take from what a step still needs down to none, per step, memoized per beat and rest of the pool), the rest moving to the next beat only when the whole beat fills; order: steps finished, progress on the steps left open, the leftmost step, fewer wilds. spend.ts applies the plan left to right, settling and re-planning after each fill. settle fills the open beat's complete steps left to right, beat after beat. `currentStep` gone.
- Content: `together()` and `inOrder()` in dsl.ts. The mechanical conversion: each old step its own beat in today's order, except where encounter v2 section 6 already puts two steps together and it is safe: Big Sal (Defeat Big Sal + The ledger), Twelve Dollars (Defeat the Peacoat + Who paid him), Cable Street (Defeat the Professor + Talk Stanley out), Sorkin's Vault (Read the debts + Defeat the Ragman), the Roofs (Defeat the Ragman + Read the debts), the Ledger Cage (Defeat the Ragman + Dot's page), the Jungle (Dot's bedroll + Out before dark). Every other case: in order. The Anchor's "Defeat Haller" stays its own beat until B2 removes it.
- Bible: rule 183 new (in 2.4 after rule 30; plain, not bold, to keep the glossary's words); 27, 30, 31, 33, 35, 37 reworded; lint 2 reads the last beat; section 1 (with the owner's dated quote), section 5's data, section 6.5's Big Sal, change log 11.11. Manual 11,994 words (it was 11,998; the manual's "row of steps" sentences changed too).
- Tests (each on what a call returns or a player sees): place.test.ts beat examples and a brute-force oracle over beats with Defeat steps (2,000 runs; mutation-checked: making ties go right, or dropping the progress term, fails it), order never matters; content.test rule 35 one-enemy lint, lint 2 and lint 4 over beats; act1-enemies-spine shows beats joined by "+" and the boss's Defeat beside a symbol step; protocol truth beats.test.ts (the observation's beat states, the text screen's "[now]" and "Together, in any order:", "No open step takes symbols", rule 35 before the beat opened); client preview-beats.test.ts (the preview's placed and filled steps and END TURN's forecast equal the real step on every spend of up to two cards over seven together-beat positions); the wiki's `beats` example (rules 31, 33, 183); Tier 0 `outOfBeat` (sim/src/bot.ts): every placed and filled step is in the open beat.
- Tests changed: the boss example (Dot's page takes the spend beside the Ragman), the fight log's fill-order test reads beats, the leaf test's "ja" arm keeps the Jungle in order (see below), the seed 18 hand run re-recorded (`record-hand-run.ts 18 1`), its warning text "No open step takes symbols".

## What the simulated players now play badly (inferred, for the bots run)

- The leaf's case value now counts progress on every open step (eval.ts caseValue) and `neededSymbols` is the open beat's symbols and the next beat's; nothing else learned beats. T2 holds symbols off a step whose fill brings enemies when its partner in the beat can take them: in the leaf test's "ja" arm (Dot's bedroll brings a bull and a Goon) it spread a lens and a key across the bedroll and Out before dark rather than fill the bedroll (measured once; the test now keeps that arm in order).
- caseTurnsLeft sums every unfilled step's turns, which still holds for a beat (one pool of symbols a turn), but a Defeat step beside a symbol step is counted as turns of damage on top of the symbol turns, though they run at once.

## Measured after beats (expert = T2, the same 400 dev seeds and `--case`; measured, 684 s wall at load 20 to 60)

| | fights | turns/fight | no progress | case idle | spent | Defeat step open | no-symbol step | turns (median) | HP mean |
|---|---|---|---|---|---|---|---|---|---|
| elite before | 654 | 6.44 | 28.0% | 46.9% | 55.2% | 62% | 61.9% | 6 | 9.27 |
| elite after | 655 | 5.90 | 22.2% | 36.8% | 50.7% | 73% | 51.2% | 6 | 8.66 |
| boss before | 400 | 7.40 | 30.2% | 31.8% | 73.0% | 44% | 43.5% | 7 | 4.63 |
| boss after | 400 | 6.88 | 23.6% | 24.4% | 78.8% | 52% | 34.8% | 7 | 4.76 |
| Twelve Dollars after | 399 | | 24% | 36% | 51% | 76% | 52% | 5 | 10.9 (11.7 before) |
| Big Sal after | 256 | | 20% | 37% | 51% | 68% | 50% | 6 | 5.2 (5.5 before) |
| Sorkin's Vault after | 103 | | 29% | 29% | 76% | 57% | 40% | 7 | 4.8 (4.9 before) |
| the Ledger Cage after | 297 | | 22% | 22% | 80% | 50% | 33% | 7 | 4.8 (4.5 before) |

Shares are of turns played ("Defeat step open" counts turns that start with a Defeat step in the open beat, so it rises when the Defeat step opens earlier, beside its partner; "no-symbol step" counts turns whose open beat takes no symbols, where spends are lost). Full tables: `notes/core2-a3.after.txt`.

What it says (inferred from the step-fill turns in the same tables):
- **Turns with nothing on the case fall** for elites from 47% to 37% and for the boss from 32% to 24%, and turns with no progress at all from 28% to 22% and 30% to 24%. Elite fights are half a turn shorter (6.44 to 5.90 turns) and the boss's too (7.40 to 6.88), with HP about the same.
- **The share of turns that spend does not rise for elites (55% to 51%); it rises for the boss (73% to 79%).** T2 fills the symbol step beside the Defeat early: the ledger on turn 3.1 with Sal down on 6.1, *Who paid him* on 2.7 with the Peacoat down on 5.7, *Dot's page* on 3.9 with the Ragman down on 6.0 (before: the ledger 6.7, *Who paid him* 6.3, *Dot's page* 6.7, each after the kill). After that the open beat is the Defeat step alone, and a spend is lost again until the elite falls (no-symbol turns still 51% for elites). The beat keeps the play-or-spend choice alive only as long as its symbol step lasts, and at today's 3 symbols that is about a turn. The model's own numbers would change this: encounter v2 6.4 sizes the ledger at 4 and brings Sal in only when the talk fills (B1); whether a symbol step beside a Defeat should be sized to the fight, or the bot taught to hold it, is the content batches' and the bots run's question.
- **T2's search costs the same** (measured: 5,242 step calls a search with the seven paired cases as built, 5,300 with them put back in order by `--content` overrides, same 40 dev seeds), so the after run's wall time was the machine's load, not the search.

The mid skill (T2, fallible 10), the same seeds (measured, 285 s wall):

| | fights | deaths | turns/fight | no progress | case idle | spent | no-symbol step | HP mean |
|---|---|---|---|---|---|---|---|---|
| elite before | 566 | 28 | 8.60 | 35.5% | 57.9% | 44.0% | 68.0% | 27.8 |
| elite after | 585 | 22 | 7.75 | 29.2% | 48.5% | 43.3% | 58.0% | 26.6 |
| boss before | 372 | 2 | 10.02 | 43.7% | 45.4% | 60.0% | 52.9% | 10.1 |
| boss after | 378 | 2 | 9.17 | 36.2% | 37.7% | 66.5% | 44.2% | 8.6 |

The same shape as the expert's: fewer idle and no-progress turns and shorter fights, the boss spends more, the elites spend no more, because the symbol step beside the Defeat fills by turn 3 or 4 (the ledger 3.4 and Sal 7.7; *Who paid him* 3.2 and the Peacoat 7.5).

## Wider checks (measured)

- Rule 129: `YARD_PROBE_SEEDS=40` and `YARD_PROBE_SEEDS=100 YARD_PROBE_FROM=40` pass (140 dev seeds); `YARD_TWIN_SEEDS=10 YARD_TWIN_ENCOUNTERS=200` hidden twins pass.
- `pnpm sim 2000 400`: only the known open seed 1,000,775 (the Roofs, no end after 3,000 actions), with Tier 0's new open-beat check on every step.

## Commits (each green on typecheck, test, lint, wiki:check and client:build before the next)

- 6a9f8b68 feat: the fight log counts turns that spend a card and turns that put nothing on the case; the before-measure.
- cfa0724e feat: A3, beats (rule 183; rules 27, 30, 31, 33, 35, 37, lint 2), the 27 cases converted, tests, bible, wiki.
- 69ecc221 docs: the after-measure, the elite/boss Defeat-beside-symbols content test, dated owner quotes.
