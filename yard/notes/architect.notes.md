# Architect notes

## 2026-12-02 session 1

- Read bible 01 (rules 1-150, s6 samples, s7 cellar, s8 vocabulary), 03 (s1, s2, s4), tech-core and wiki-and-executable-rules "What this means for YARD".
- npm latest: typescript 7.0.2, vitest 5.1.2, fast-check 4.11.0. Node 25.8.1, pnpm 10.28.2.
- Decision: one `mechanics` package with `case/` and `drink/` folders. Drink is ~7 rules and ~100 lines and is coupled to the case track's spend limit; a package of its own would be config with no isolation gain.
- Decision: core cannot import mechanics, so `step(game, state, action)` takes `Game = { content, rules }`; mechanics exports the case and drink slots of `Rules`, content-noir assembles `noirGame`.
- Decision: forced rolls live in `run.forced` (data), so the cellar's stated draw order is part of the state and a replay is self-contained.
- Decision: card zones `window` + `unseen` instead of draw pile + seen index (rule 85 by construction).
- Decision: steps referenced by `StepKey`, not index; Rewrites keep the key.
- Deviation to record in DESIGN.md: hook `cardDrawn` added for Master Plan (s8 lists 7 hooks; setPaired needs a drawn-card trigger).
- Workspace up: TS 7.0.2 (tsgo, no compiler API), vitest 5.1.2, fast-check 4.11.0, @types/node 25.9.12. `.ts` import specifiers, node runs packages directly (type stripping works across pnpm workspace links).
- core/src typechecks with lib es2023 and types [] so Node/DOM globals fail typecheck; determinism.test.ts covers the rest (random, clocks, `/`, float literals, Math rounding, bare sort, globalThis, package imports) and self-tests on known-bad lines.
- Example checks: the bible's "drunk=1 block=4" after turn 2 is only true between the enemy turn and the next turn's start, but `endTurn` runs through to the next turn. Added `afterEnemyTurn` checks read from the view fold up to the last `turnStart` block, so no extra no-choice action is needed.
- Wrote the 8 starters, 25 reward cards and 10 relics of s6 as data to prove the schema covers them; typecheck passes. Wine cellar case + Sewer Rat authored. Remaining content is U6.
- Test status at commit: determinism lint 20/20 pass; everything else fails with "not implemented" or missing U6 content, as intended.
- DESIGN.md written (shapes, why, module map, rule map, 11 open-choice decisions, 7 units). Integrator owns the type files, lookup.ts, index files, determinism, text and tier0 tests.
- Removed `gameOf` and `playableDef` helpers (no callers).
