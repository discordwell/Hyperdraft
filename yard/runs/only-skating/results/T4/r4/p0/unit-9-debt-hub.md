# T4 r4 p0 unit-9-debt-hub: the offer, the weighing and the gods' view

Unit `debt-hub` of the architect's plan (`run/results/T4/r4/p0/architect.md`). Lane `yard-trunk-lanes/only-skating/gameplay`
at `16dda6b27`. Paths below are from the lane's root; a bare path is under `yard/games/only-skating/`. Nothing is
committed.

## What I built

| Path | What it does |
|---|---|
| `mechanics/debt/blessings.ts` | Both arms' twelve blessings: name, god, words at the tuning's numbers, and the module that acts on each. The codex arm's numbers come from its attempt (`CODEX_NUMBERS`) where the tuning names none. No blessing is named Grip or says Hold, and the energy one is Frenzy (LN637). |
| `mechanics/debt/hub.ts` | The gods' offer (2.7). It stands at Act 1's stash (the first fight's stop once won, beside the first selection), at every Rest and at the pump room (Act 4's Rest). It shows two of the arm's twelve she does not hold, drawn by the act's map. She may take two an act and eight a run, counted on what she holds (LN612, dated). The menu lists the blessings (best first by the weighing), then Walk on, then, in the session arm at a Rest, a hand-back for each blessing still asleep (promise 47). Walk on ends every act at that place. In the codex arm a blessing is taken awake and costs 6 health and 6 most health (core `lowerMostHealth`). `leave` marks the offers as ones a player may leave. `answerPassed` answers every offer place passed since the last fight, each once. |
| `mechanics/debt/weigh.ts` | The weighing (LN345). Fights ahead: this act's from its map, later acts from their map rules (core `spacingOf`). Session: each fight, the chance a line holds his god's feat (`featChance`, from the deck's symbols by kind), his doubling hits while unpaid, and the cut down to the floor. The blessing's worth is its share of the fights it is likely awake in. Codex: worth over every fight, cost = price + toll at the chance of a miss. Answer in health a fight. It states the rule that makes `fightCost`, and `fightCostTable` is that rule in code. |
| `mechanics/debt/value.ts` | `debtValue`: each debt owed at its life's cost less its blessing's likely worth, plus the session cut this fight takes, plus each working blessing's worth over the fights ahead, at `runWorth`. The road and deck terms are read once a fight. `debtCardWorth`: a card that calls a Bailiff (Sign Here) costs his hits for the fight. `debtRelicWorth`: 0, since every part is the line's. |
| `mechanics/debt/observe.ts` | `DebtView` with eight places, two an act, dark once their act ends. Also the narration, the events' words (the owner's line at `letGo`, the story's `gods/seen`), the counts `debts` and `blessings` (11.5), the rules by arm at the tuning's numbers, and the hit words for `due-spin` ("half again as hard") and `due-grind` ("rots half your Block first"). The gods' story lines are read through `said` under one prefix. |
| `test/blessings.test.ts` | The data and the words; then the view, narration, tells, counts, rules and hit words. |
| `test/hub.test.ts` | Promises 24, 33, 47, 49; the breaks; the run policy, `leave.worth`, the offer rule's arms, the take-all player, the answers kept for the measures; the pack's maps; promise 24's run (sweep) and its fast sample; the real `mechanic.contract` on a planted pack. |
| `test/weigh.test.ts` | The road ahead, LN345's rule, the feat chance (act, seen rule, arm), and what each deck and act weighs. |
| `test/debt-value.test.ts` | The value reads and writes nothing, prices debts owed and paid, takes `runWorth`; card and part worth. |

`npx tsc -p games/only-skating` shows no error in these nine files. The four test files pass: 55 tests, plus 1 sweep
and 1 todo.

## Promises and breaks

- **Promise 24** (LN262, LN317, LN612, LN594, LN597): `offerStandsOnlyThere`, `twoAnActEightARun`,
  `walkOnAndMovingOn`, `aDebtThatCostsLater`, and the pump room's test. The cost: nothing is taken at the offer in the
  session arm, and his Bailiff stands in her next fight.
- **Promise 33** (my half): the stash's offer is listed on the first selection's reward screen (`opening`) and on the
  board, never on another reward screen. The pack sample reaches it in a real run.
- **Promise 47**: hand-back at a Rest and at the pump room, with its debt and a receipt. Not at the stash, not for a
  blessing awake, not in the codex arm.
- **Promise 49** (built half): the price at taking, at least 1 health left. The Rest's service is
  `it.todo(... waits on ask T3-rest-service)`.
- Breaks:
  - An offer on a plain stop is caught by promise 24 (`failsAsExample`).
  - A third blessing in an act is caught by promise 24.
  - An offer's `apply` that writes the line's state is caught by the engine's L62 comparison. The real
    `mechanic.contract` run on the pack, planted this way, fails with `mechanic.risk-wrote`, L62.

## The gate in the lane

`pnpm yard check --stage T4 --game only-skating` at `16dda6b27+dirty`, with every unit's files as they stood at
07:05: all ten checks pass (board-ways, card-words, map-made, promise-examples 53, contract, scales, scales-said,
look-alike, entries-list, names-list).

## Carried and dropped from round 1

- Carried: the offer as a `hub` act, Walk on, the map-hash draw so public samples see the truth, and `standsOn`
  (T5 finding 15). Also the stash at the first fight's stop, the weighing's map reading, the receipts, the pack-map
  test, and the public-sample test.
- Dropped: the five gifts, their words and sizes, `debtCost`, the unasked arm (LN318: not built, LN321, LN322), the
  breath and Winded terms, Air's doubled share, the 720-only let-off chance, and the bail-told Bailiffs.
  `test/weigh.test.ts` and `test/debt-value.test.ts` were rewritten whole, because their rules are gone.

## Decisions where the owner might have been asked

| What | The alternative | Evidence | To overrule |
|---|---|---|---|
| Places count blessings held, by act taken, so a handed-back place can be filled again while its act lasts | count blessings taken | 2.7: "eight places, two an act; a place left empty goes dark when its act ends" | count `offers[].taken` in `placesLeft` |
| Walk on ends every act at the place, hand-backs included, and is listed before them | list hand-backs first | the harness's take-every-offer player takes the first listed and would hand back what it took | reorder `menuOf` |
| `leave.worth` reads the last menu's worth for the payload (`WORTH`) | static worth, or no `leave` | core gives `worth` no run (ask T4-leave-worth-run); without `leave` the census reads no offer rule (LN323) | drop `WORTH` once the ask is answered |
| Each blessing saves a share of a fight's cost, from its own numbers (`UNIT_SHARE` in `weigh.ts`) | a flat worth per blessing | a tuned number moves the worth; fights cost more later | edit `UNIT_SHARE`, or move it into `DebtTuning.weigh` |
| `debts` claims spurs and costs in the foes' turn, and ends at turn-end; raised by nothing | 11.5's "spurs at the turn's start" | Bailiffs come in at `init` (debt-fight); taking a debt away sends his Bailiff off, so his move is the foes' | `debtCounts` claims |
| A blessing's words: "Raise your most health by 15" (Regrowth), "They start closing in 2 turns late" (Loophole) | rules.json's "15 more health" | "most health" is the rule term (synthesis 2.11, core) | `blessings.ts` |

## For the integrator

1. Debt-fight's `debtRunClose` should return `answerPassed(es.game, es.run, next)` on both paths. Then an offer refused
   by moving on is counted as Walk on is (LN322 refusals by act). Until then only Walk on and acts are recorded.
2. `types.ts`: add `stop: string` to `DebtRun.offers[]` (the hub writes it as data, `hub.ts` `Answer`), and add
   `DEBT_EV.refused`. The hub emits `"refused"` with the act's `gods/refused/act-N` line; it lives at `observe.ts`
   `REFUSED` for now.
3. The `debts` count's `set` raises the count by `openDebt`. If debt-fight's item 4 removes `openDebt`, the count needs
   another way to open a debt.
4. `weigh.fightCost` stays at the architect's draft numbers. T5 reads it from `fightCostTable` once the acts are
   levelled (LN640).

## Open

1. Promise 24's run (sweep, 20 dev seeds) fails for the run policy: it takes 0 of 290 blessings shown at 145 offers.
   Its decks hold almost no symbols at any offer (starter-sized, 0 to 1 symbols of a kind a line), so the weighing
   refuses, as it should: a deck with no symbols can pay no feat. The run policy's draft is not this unit's. The
   lookahead on three of those seeds took 2 of 44 (both at one stash, by its rollouts), which is fewer than shown and
   more than none.
2. Ask T4-leave-worth-run (harness): `worth` needs the run.
3. Ask T3-rest-service: the codex arm's Rest service at taking.
4. Ask T7-story-ids: the gods' string paths are in `bible/story.ts`, unit acts' path. The hub and observe read them
   through `observe.ts` `said` under the prefix `GODS_PATHS`, so a rename there is one line.

## Left

- Promise 24's sweep fails for the run policy until it drafts tricks. The test reads both players before it fails.
- The codex arm's Rest service (todo) and its Bailiff's line (debt-fight; ask T3-judge-line).
- `UNIT_SHARE` and `fightCost` are draft numbers for T5.
