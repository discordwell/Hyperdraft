# Integrator notes

## 2026-12-02 session 1

- Read worker.md, poteto SKILL.md, bible 01 (all), 03 (all), DESIGN.md, every unit note.
- Baseline (measured): `pnpm typecheck` clean; `pnpm test` 563/564, the one failure is tier0 "events add up" (encounterStarted carries no steps/meter).
- Committed the seven units' merged work as-is as a baseline before changing anything (reset-wipe safety).
- Contract fixes landed (tests 565/565 at this point):
  - `encounterStarted` carries `steps: TrackStep[]` and `meter`; the fold builds the case track from it. Tier 0 "events add up" now passes (1000 runs).
  - startEncounter calls settle after encounterStart hooks (rules 35, 141).
  - One convention for card moves: `cardGained` adds to the deck only; addCard/addJunk go through zones.toHandOrDiscard/toDiscard/toDrawTop; playCard goes through zones.removeFromHand.
  - `EncounterState.soured` replaces U5's heat-turn inference; `rngKeys.bonus(enc, n)` replaces the offset-100 counters.
  - `TurnState.placed` makes the Floor read "nothing went onto a step this turn" literally (a Fill earlier in the turn counts). Regression test in case-track.test.ts.
