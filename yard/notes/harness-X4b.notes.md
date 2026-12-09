# X4b notes (the contract's gaps the X4 check found)

Progress log, appended as work goes. Continue from the last entry.

- 2026-12-08 start. Branch yard-x4b at f163c010 (= origin/yard-trunk). No prior notes. Read worker.md, poteto-mode,
  harness-X4.md, harness-X4-check.md, X4-contract.md, mechanic.ts. List: the check's findings 1 to 13.
- Base full text digest (first game, 101 items, 2 workers) recording at a sparse scratch worktree of f163c010
  (scratchpad x4b-base; out x4b-text-base.txt), to compare at the head.
- Plan, one commit a part: (1) Mechanic.value + mechValue, read in sim eval.ts evaluate beside drunkCost (won leaf too,
  underTheWin's target too); fixture cairn/echo values; tests. (2) hub: Action {t:"mech",id,payload}, board menu +
  apply under a run-level L62 guard, BoardView.hub, text game, run policy takes the first listed. (3) Mechanic.cardText
  + core cardTextAt, read by observe faces, hand, study, wiki. (4) screen parts: energy (economy.energy>0), Drunk (a
  module writes "drunk"), spend limit (tuning.spendLimit>0); no pool: no energy cost, no rule 15 refusal; a case with
  no step. (5) small: enemy op "mech", hesitate verb, addEnemy hp, content .mech, starting tier, Mechanic.tell. (6)
  nits: opening keeps its cards, one spend key, migrateSave step that does not raise throws. (7) gate + docs.
- Part 1 done: Mechanic.value + core mechValue, read once in sim eval.ts evaluate (won leaf, open leaf, underTheWin's target). Fixture: cairn (stones carried, height in gold) and echo (owed arrival, 0 once won). Tests: won leaf stacks guards under the kill; open leaf holds back the telling stone; both fail with the value taken out of the leaf (planted, checked). NOTE: never restore a file with git checkout mid-change (lost an edit once; restored).
- Part 2 done: Action {t:'mech',id,payload} (key mech:<id>:<payload>); Mechanic.hub {menu(game,run,r), apply(sim,r,payload)=>R}; core hubOffers/applyHub under guardedAt (L62 at run level, enc null); boardActions appends hub acts after the day's (walkBeat rule untouched); BoardView.hub (absent when none); protocol names '<name> (<price>)' and board lines; core raiseTier (Study uses it); sim run policy scores the first listed hub act 2000. Fixture: cairn's mason (6 stones raise a card a tier). Tests: listed/named/text, applied without ending the day, recorded+replayed via runLogFromActions/replayRunLog on a t2 run, run policy takes it, risk hub write -> L62.
- Part 3 done: Mechanic.cardText(game, def, tier) + core mechCardText and render.ts cardTextAt; read by observe faceViewOf (deck, reward, Fence, Study), upgradePeek (module words: this tier -> next, none at topTier; chassis peek unchanged), combatCardView, hand.ts handCardText, wiki cardFacts (exported) and its text-collision check (module words are the effect). Fixture cairn words its cards. Tests: hand/peek/text game, deck/Study/reward at tier, chassis fallback, wiki card page.
- Part 4 done: core chassis.ts (hasEnergyPool = economy.energy>0; unusedParts: energy w/o pool, Drunk unless a module writes 'drunk', spend limit at 0); playCost 0 w/o pool (no rule-15 refusal, no payment); observe: faceCost null w/o pool, hand cost null, EncounterView.unused (absent for the first game); text game prints Energy/Drunk/Spend limit only when used, no track header for a stepless case; clearedBy names the fight in the game's words ('case' for noir: same text); CaseDef.beats may be empty: never cracked (checkVictory), way passed (wayOf), hero at NO_STEP_SPOT (stage.ts); scaffold client hides the energy counter. Fixture is now no-pool, no-spend, stepless (the never-filling step is gone).
