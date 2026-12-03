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

## Fix run: the independent check's findings (2026-12-03)

Report: `drunk-verify.md` (23 findings). Scripts: `verify-drunk/` (uncommitted, the checker's).

- [x] F1/F8 narration of Blurred under Rosa's Tab, Iron Liver, blurSpendable
- [x] F10 narration: Hair ended Reeling
- [x] F2/F9 forecast "then" under an enemy that pours each turn (rule 172)
- [x] F6 rule 129 (Blur keyed by place); F7 rule 171 (playing never rolls)
- [x] F12 rule 143 / part 4 §12 Bootlegger's Bottle unreachable
- [x] F11/F21 BRIEF 5.1 spend wording; F18 SPEC.md; F19 drafts; F22 DESIGN.md:874; F23 cellar comment
- [ ] F4 T2 leaf ignores Rosa's Tab and the Truck
- [ ] F13-F17 fire gate: Black Coffee, Hair, Gin Mill, Truck, Iron Liver, Sacramental Wine, Mean Drunk
- [ ] F3 Reeling small by Fork 3's bar (maintainer's call)
- [ ] F5 bot cost
- [ ] F20 client: out of scope (no edits to packages/client)
- [ ] Finish: typecheck, test, lint, wiki:check, sim:coverage

### Progress

- Reproduced F1 with `verify-drunk/narr2.ts`: Rosa's Tab + Iron Liver, "Snoop comes up Blurred: no play or spend
  this turn." while the legal list spends it and the hand plays it at cost + 1. Hair's cure prints no line.
- 7d50dabb: `BillView.blurred` ({playExtra, spend}) and `next.thenMayRise`; narration's Blurred line built from it;
  "You are no longer Reeling." after the trigger whose relic text speaks of Reeling; "then ... if no enemy adds
  Drunk" when an enemy on the board can pour. Rules 129 (place in rule 13's draw), 171 (clause dropped), 172.
  Manual 11998 words (rule 171's clause cut paid for 129 and 172). Tests in protocol/test/truth/bill.test.ts: 7 new,
  all 7 fail on the old code.
- b34fca52: BRIEF 5.1 decision, SPEC (6.5, preview row, teach line, K4, K5), drafts' superseded note, part 4 §12,
  cellar comment. DESIGN.md:874 and 5.6 went in 7d50dabb.
- F4 probe (100 dev runs each, relic held from run start, driver `verify-drunk/driver.ts --add-relic`): a leaf at -3 a
  point in place of -6 drank to 3+ on 129 (Truck) / 121 (Rosa's) turns against 75 / 74, HP as the boss starts
  +0.42 [-0.19, 1.03] / +0.32 [-0.19, 0.83]. So these relics relieve ~3 a point. Built `billRelief` in sim/src/eval.ts
  (new weights blurWild 3, blurSpend 2, blurPlay 1.5, missDraw 1.5; a cardMissed trigger's damage valued as enemyHp
  x enemies). With it: Truck 139 turns at 3+ (fires 15 -> 30, final HP +0.15 [0.01, 0.29]), Rosa's 128 (spends
  26 -> 49), Iron Liver 105 (Blurred plays 18 -> 26); base without relics 87. Test: sim/test/bill.test.ts.
- Fire gate, classified:
  - Black Coffee: effect fires (forced 305 plays), engine calls it, T2 never picks it; preferring it moves nothing
    (300 pairs: HP as the boss starts -0.14 [-0.48, 0.20], wins +0.3 [-0.3, 1.0]). Design: T2 bills 2.7% of turns,
    so an eraser has little to erase.
  - Sacramental Wine: preferred, 42 of 200 runs own it and play it 136 times; HP as the boss starts +0.16
    [-0.05, 0.37], final HP -0.33 [-1.49, 0.84]. T2 plays it when held; picking it does not pay. Design (Drink 2
    for 1 energy and Fill 1).
  - Mean Drunk: preferred, 32 own, 44 plays in 23 runs, HP as the boss starts -0.24 [-0.57, 0.09]. AI dead at level
    3 for every Habit: T2's leaf has no term for a Habit in play, so a Habit is played only when its trigger pays
    the same turn. Official T2 300: Habit played/drawn 0-24% (Mean Drunk is the highest). Not drinking-specific.
