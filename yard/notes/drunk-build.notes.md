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
- [x] 2 Screen truth: observation, hand text while Reeling, forecast odds, public sample redraws, truth + hidden-state tests
- [x] 3 Content: Black Coffee, Breath Mints, Iron Liver, Hair, Rosa's Tab, Truck; tests per card; lints 3, 12, 13; sim:loops
- [x] 4 Text and wiki: rules data, examples, bill example, ends-on-drink example, wiki build/check/manual
- [x] 5 Bots: T2 leaf term, fitted on dev seeds, checked on confirm pool
- [x] 6 Mechanic tests: order, odds, kept/later never Blurred, Reeling first Attack, misses, enemy Drunk, Gin Mill, property
- [x] Finish: typecheck, test, lint, wiki:check, sim:coverage, sim 2000 200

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
- 2026-12-03: step 2 committed (49de39fc): protocol/test/truth/bill.test.ts (next bill = bill read, then = dry
  turn, Blurred marked/unplayable/unspendable over random encounters, Miss. text, Smoked Glasses warning,
  narration); sample.test.ts twins differing only in hidden rolls sample the same. Narration says Blur, Reeling, miss.
- 2026-12-03: step 3's content landed with step 1; lint 12's historical loop test and sim's loop test now restore
  the old Black Coffee/Hair of the Dog texts to prove the lint's power. Loop finder rerun pending.
- 2026-12-03: step 4 committed (2f0abb12): rules.json, examples bill-paid and bill-never-paid (seed 1), drunk-cap on
  seed 4 (Jab Blurred), wine cellar teaches 165 not 84; rule 84 `retired` in no-example; baseline 160.
  Manual was 12314 words after the bible grew 619; cut to 11996 by joining glossary entries that share a rule,
  dropping *(Order)* marks under Order of play, "Each turn" (repeats the brief), and two meta sentences.
- 2026-12-03: step 6 committed (8bdd7ede): content-noir/test/bill.test.ts (order, odds at Drunk 2/3/4 over 600
  seeds, kept/later clear, first Attack only, missed Flurry/Cheap Shot/Needle Beer, case closed on the drinking
  turn, enemy Pour, Gin Mill 2 then 1, property: turn can end, Blur/Reeling never outlast the turn). DESIGN 5.6.
- Loop finder after the change: 65 loops, 0 flagged; one new single-sample key (bourbon + double_shift+ +
  night_owl x2 + peephole), cycle night_owl+ x2 energy +0 cards +0: the known break-even Night Owl loop with filler.
- `pnpm sim 2000 200`: problems 0.
- Step 5: T2 leaf `drunkOver` now scores bill(D) + 0.5 * bill(D - 1) for the Drunk D the next turn starts with
  (was max(0, D - 1 - free), the old penalty after the drop). nodeKey gains blurred marks, reeling, drinksPlayed.
  vocab-tier0 got a 20 s timeout: ~2 s alone, timed out at 5 s with the machine at load 90 on 16 cores.
  A/B dev[0..300), A drunkOver=0, B -3: wins 294 vs 295 (+0.3 [-0.3, 1.0]); final HP +0.34 [-0.04, 0.72];
  HP as the boss starts +0.40 [-0.02, 0.82]. T2 wins 98%, so run-level win rate is near its ceiling.
  A/B dev[0..300), A -3, B -6: wins 295 vs 294; final HP -0.11 [-0.58, 0.37]; HP as the boss starts +0.34 [0.01, 0.67].
  Confirm[0..300), A 0, B -6: wins 296 vs 298 (+0.7 [-0.6, 2.0]); final HP +0.76 [-0.14, 1.66]; HP as the boss
  starts +0.76 [0.20, 1.31]. drunkOver set to -6.
- `pnpm sim:coverage --workers 4`: problems 0, 494/500 T2 runs won. relicsNeverFired: hair_of_the_dog (it fires only
  on a drink while Reeling; the census's bots seldom hold it while billed). enemyActionsNeverShown: the Act 3
  Chorister's two actions. Fire gate added: sim/test/bill.test.ts makes T2's first play for real in a Reeling
  turn: with Hair it drinks first and Hair fires; with the Truck it swings first and the Truck fires.
  (T2 rates Haymaker-first and Jab-first the same there: either way the Pickpocket dies, checked by hand.)
- 2026-12-03 final: typecheck clean; pnpm test 121 files / 2547 tests; lint 20; wiki:check all ok (160 of 174
  rules covered, 0 neither); wiki:build 340 files; wiki:manual 11996 words; sim:coverage problems 0; sim 2000 200
  problems 0. Not built as designed: see the run's report (economy.drunkCap and drunkStays mirrors for the
  client; no new event kinds; manual trims).
