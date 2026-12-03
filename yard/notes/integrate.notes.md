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
- More contract fixes: Defeat goals can name a fixed cast (`{ cast }`, "Defeat Haller"); `EnemySlot.ifFlag` (the midpoint's fire_unanswered Goon starts on the board); `AttackOp.amount` is an Amount (the Ragman's Foreclose authored); `TextCtx.voice` is a real field; offers are `CardFaceView` with no uid; mechanics uses core's `stepSize`.
- Declined: an `opModule` helper (moves the one cast, gains no type); moving the calendar's rule-fixed numbers into Economy (rules, not tuning); a cast on SummonOp (no rule asks for it).
- Wine cellar example now checks every draw, energy cost, hit, status, intent text and incoming number of section 7.2 (new check kinds `status`, `intent`, `incoming`). Passes; mutation of one intent check fails it.
- Bots (sim/src/bot.ts): random policy (uniform over action kinds) and greedy policy; Tier 0 checks on every step. `pnpm sim`: 2000 encounters + 200 random runs + 200 greedy runs, 0 crashes, 0 capped. Every mechanic counter > 0 in the encounter pool. Junk was dead content (no enemy added it): authored the story's Ragpicker on the provisional street case.
- Still dead in content (Acts 2-3 not authored): ops addCard, addDrunk, heal, reward, swapAction; hooks anyStepFilled, meterFull; count filledSteps; conds turnIs, hasMeter; the Chorister. Unit tests cover each.
- Bench (`pnpm bench`, M4 Max): step 8.0-8.4 µs per action, choose+step 11.2-11.8 µs, events off, 33105 actions.
- Text game: `--example wine-cellar`, narration lines, spends parse in any order. Played the cellar by hand: matches section 7 line for line (transcript in the session scratchpad). 40 greedy runs through names+parse: 7 won, 0 name or parse failures.
- Found: a case with no enemies and a quiet Scene never ends if the player never spends (`yes 1 | pnpm play` loops on Fulton Street once both enemies die). Legal by the rules; listed as a bible problem.
