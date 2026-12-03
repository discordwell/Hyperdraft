# Drunk build: the bill in code (2026-12-03)

Run notes for building the bill (bible part 1 rules 13, 23, 78, 82-84, 129,
143, 165-174; part 4 §8.2, §10 V2, V23, V34c, V34d, V35-V37, §16) on branch
`yard-drunk`. Design notes: `drunk-design.notes.md`.

## Constraints

- No edits to `packages/client`; `pnpm typecheck` covers it, so every field
  the client reads must keep its type (client reads `economy.drunkCap` and
  `EncounterView.drunkStays`).
- `packages/sim`: small and additive.
- `--workers 4` at most.

## Baseline (start of run)

- `pnpm typecheck`: clean.
- `pnpm test`: 5 failures, all from the bible being ahead of the code:
  content-plan (Black Coffee text, 8.2 drinking relics), wiki rules.json,
  wiki build (2).

## Checklist

- [x] 1 Engine: penalty gone; bill read; Blur per card of rule 13's draw; Reeling; keyed rolls; cannotPlay; miss; tuning
- [ ] 2 Screen truth: observation, hand text while Reeling, forecast odds, public sample redraws, truth + hidden-state tests
- [ ] 3 Content: Black Coffee, Breath Mints, Iron Liver, Hair, Rosa's Tab, Truck; tests per card; lints 3, 12, 13; sim:loops
- [ ] 4 Text and wiki: rules data, examples, bill example, ends-on-drink example, wiki build/check/manual
- [ ] 5 Bots: T2 leaf term, fitted on dev seeds, checked on confirm pool
- [ ] 6 Mechanic tests: order, odds, kept/later never Blurred, Reeling first Attack, misses, enemy Drunk, Gin Mill, property
- [ ] Finish: typecheck, test, lint, wiki:check, sim:coverage, sim 2000 200

## Progress

- 2026-12-03: read worker.md, README, DESIGN, bible rules and part 4; baseline above.
- 2026-12-03: step 1 built with the content it forces (the deleted statics were three relics' whole text):
  core `engine/bill.ts` (bill, chances, keyed rolls `rngKeys.blur(enc, turn, place)` and `rngKeys.reeling(enc, turn)`,
  playCost, blurredSpendable, endBillMarks); `HandCard.blurred?: true`; `TurnState.reeling`, `drinksPlayed`;
  `EffectCtx.misses?: true` set by startCardPlay; damage skips and reads "miss"; `cardMissed` hook; `endReeling` op;
  `reeling` condition; V2 drink filter; statics `blurPlayable`, `blurredSpendWild`; tuning drunkCap, blurPerPoint,
  reelPerPoint, blurSpendable. Observation: `bill` (free, cap, reeling, next) and `HandCardView.blurred`, real cost.
  Forecast: `drunk.next` and `drunk.then` (a dry turn on the copy).
- Decisions: no new event kinds (the client maps every GameEventKind in 5 tables, so a new kind breaks its typecheck);
  Blur and Reeling stay out of `View` (like turnState) and show in the observation. `economy.drunkCap` and
  `EncounterView.drunkStays` (always null) stay as retired mirrors because packages/client reads them.
- Tests rewritten for the bill: old penalty tests became regression tests that Drunk no longer touches the spend
  limit; pilot 1's lock test now proves the lock is gone. vocab-tier0 timed out at 5 s under full-suite load
  (1.9 s alone): measuring against the base next.
