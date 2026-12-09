# X4: the mechanic contract, built

The record of BUILD.md's unit X4, 2026-12-08, branch `yard-x4`. The contract itself is
`docs/yard/harness/X4-contract.md`; this page says what exists, how a game's T4 uses it, what each check proved, and
what is open.

## What exists

| Part | Where |
|---|---|
| The contract: the `Mechanic` type, the order of play, the runners the engine calls, the L62 guard | `yard/packages/core/src/mechanic.ts` |
| `Rules = { ops, goals, mechanics }`; the `CaseTrack` and `DrinkRules` slots are gone | `yard/packages/core/src/rules.ts` |
| The end-turn payload `{ t: "endTurn", payload }`; `legalAction` and `step` take any payload the module's `problem` passes | `actions.ts`, `engine/step.ts` |
| Turn start and end through the modules, the draw sized by them; the spend limit and the spend payload as chassis helpers | `engine/turn.ts` |
| The step before Block, with flags on a hit and `taken` on the `hit` event | `engine/damage.ts`, `ops/attack.ts`, `ops.ts` |
| An intent hidden for one enemy, read at each site that read `hideIntents` | `engine/intents.ts` `intentHidden`, `engine/forecast.ts`, `plan.ts`, `engine/public-sample.ts`, `observe.ts` |
| Module state in the fight and the run, made at the fight's start and the run's start, closed as a fight is won, copied whole by the clone | `engine/encounter.ts`, `run/new-run.ts`, `engine/clone.ts` |
| A tier on each card and offer (schema 13), `Tuning.topTier`, Study raising a tier, `migrateSave` for schema 12 | `state.ts`, `content.ts`, `run/off-duty.ts`, `run/save.ts` |
| The observation: `endTurnNames`, `mech`, `mechLines`, each enemy's `intentHidden`, each card's `tier` | `observe.ts` |
| The first game's modules: `case` (defining: the spend) and `drink` (risk), and `caseGoals` | `yard/packages/mechanics/src/{case/module.ts,drink/index.ts,index.ts}` |
| The turn search grows a module's payloads under the beam | `yard/packages/sim/src/turn-search.ts` `leafValue` |
| The text game names payloads from the observation, takes a typed payload key, prints a module's lines and a hidden enemy | `yard/packages/protocol/src/{names,text,narrate}.ts` |
| The fixture game and its tests | `yard/packages/sim/test/contract/{fixture,contract.test}.ts` |
| The gate's check and its plant | `yard/harness/checks/mechanic/contract.check.ts`, `yard/harness/plants/mechanic/risk-writes-defining.plant.ts`, `yard/harness/test/mechanic-contract.test.ts` |
| A game's plan: `yard/games/<id>/bible/plan.ts`, written by T4 (ask T3-plan-path) | `harness/cmd/check.ts` `planPath`, `harness/checks/types.ts` `Plan`, `harness/stages/T4.md`, `harness/scaffold/scaffold.ts`, `harness/graph.ts` |

The client compiles against the new action and events with mechanical edits only (an end turn's spend read as
`parseSpendPayload(action.payload)`, a `mech` row in seven cue tables) and reads a schema-12 save through
`migrateSave`; no client behaviour was added.

## A game's T4, step by step

As the contract stands after X4c (`docs/yard/harness/X4-contract.md`; X4b's record is `yard/notes/harness-X4b.notes.md`,
X4c's `yard/notes/harness-X4c.md`).
What a game's mechanic stage writes, and nothing else: `yard/games/<id>/bible/plan.ts`, the two modules under
`yard/games/<id>/mechanics/`, the pack's rules and content under `yard/games/<id>/content/`, and its tests under
`yard/games/<id>/test/`.

1. Write the plan first: `yard/games/<id>/bible/plan.ts`, `export const plan: Plan` (`yard/harness/checks/types.ts`),
   from the mechanic document's plan section: `source`, `counts`, `mechanics: { defining: "<id>", risk: "<id>" }`
   and `growth` (three or more names). The game's `tsconfig.json` includes `bible/**/*.ts` and `mechanics/**/*.ts`
   (a game scaffolded before the X4 check lacks them: add them), so `pnpm game` typechecks the plan against `Plan`.
2. Write the two modules under `yard/games/<id>/mechanics/` (the gameplay lane owns it), each a `Mechanic` from
   `packages/core/src/mechanic.ts`, importing core by path as the pack does. Each exports its module; the defining
   one must have `endTurn` (`none`, `menu`, `problem`, `name`, `cards`, `search.seeds`, and `search.grow` when a
   payload is built up), the risk one must not. Give each `writes` (its own id and the chassis parts it writes; the
   risk module's names nothing of the defining one's; "drunk" only for a module that writes Drunk), `check`, `rules`
   and `tuning`.
3. Keep fight state in `init` and run state in `run`, plain JSON. Hooks mutate the `s` they are given. Emit what the
   risk module hears with `emitMech(es, "<id>", "<event>", n)` in the defining module's `turnEnd`, and word each event
   for the narration in `tell`. An `init` may order the draw pile (an opening), never change its cards.
4. Give each module a `value` where its state is worth something past the leaf (ore dug, a told arrival), in HP, sized
   from the game's own rules as the contract says, never fitted to a win rate. Test it as the fixture does: a player
   with it does what a player without it never does.
5. Word every card a module fires in `cardText(game, card, tier)`: its face's operations are not what it does. Every
   screen, the text game and the wiki read it; the gate fails a card with no words at any tier. Where the game names its
   tiers (delve's slate to roots-metal), give the module `tierWord(tier)`: every card then reads "Pick (bluesilver)", on
   every screen and in the wiki, and the gate fails an empty word at any tier to the top. Without it a card is marked
   "+" once for each tier above `Tuning.starterTier`.
6. Put the act between fights (a forge, a workshop) in `hub`: `menu` best first, only what the player can pay for,
   empty once nothing is left; `apply` writes the run with core's verbs (`raiseTier`, `gainGold`) and returns the run
   state. It never ends the day.
7. Put the module's data on content as `mech: { <id>: ... }` on cards, cases and enemies (a card's kind, a case's seam,
   an enemy's nature), and hold it in the module's `check`. Starting tiers: `Tuning.starterTier`, and `tier` on a
   setup's deck or an `addCard`.
8. Put them in the pack: `rules: { ...scaffoldRules, mechanics: { defining, risk } }` in
   `yard/games/<id>/content/index.ts`, beside `goals: caseGoals` and the operations. Nothing else registers a
   module: `pnpm play --game <id>`, the sim's players (`makeBot(game, { bot: "greedy" | "t2" })`), `observe` and the
   forecast read `game.rules.mechanics`. A game with no pool sets `economy.energy` to 0; one with no spend sets
   `tuning.spendLimit` to 0; neither then shows on any screen.
9. Write each foe's hit words as `flags` on its `attack` operations, which a module's `beforeBlock` reads; a move that
   speaks to a module with no hit is the operation `{ op: "mech", id, ev, n }`, done and worded by its `enemyOp`. A foe
   that heals itself or another foe of its fight uses `{ op: "mend", amount, target: { sel: "self" } }` or `{ sel:
   "named", enemy }`. The chassis's verbs a module calls: `hesitate`, `addEnemy` with `hp`, `dealHit`, `addBlock`,
   `gainGold`.
10. A case the game wins by clearing the room has no step: `beats: []`. A module that must answer as such a room would
   end (bring in what it told) states `cleared: { most, say(es, s, heard) }`, `most` from 1 to `CLEARED_MOST` (`heard`: the
   winning Work's events so far, which its `turnEnd` hears again after); the gate fells the room to check it ends. The game's words say how a cleared room reads (`words.pass`, `words.passed`: "win", "won" unless
   the game says otherwise), and no line of its text game names a first-game rule number (`words.ruleNumbers` stays
   false).
11. Copy the tests from `packages/sim/test/contract/contract.test.ts` into `yard/games/<id>/test/`: one a promise of
   the plan, the L62 pair (the defining module's JSON before and after a bill; a planted write stopping the step), the
   value pair (with and without), the text game playing whole fights, and both players finishing fights. The
   fixture's `fight`, `edit`, `act` and `mechEvents` helpers are the shape to copy.
12. Run `pnpm game --game <id>` and `pnpm yard check --stage T4 --game <id>`: `mechanic.contract` must pass.

## What each check proved

- **The first game unchanged.** The full text digest (every item of the trace gate's, the behaviour line of each in
  it) was recorded at the base, `8e0fca85`, and read again after part 1 (the contract, the payload, the first game
  behind it, merged with the trunk's X5): the same text. The final run's result is in the notes file.
- **`pnpm game`** green on the first game after each part.
- **The eight things.** `packages/sim/test/contract/contract.test.ts`, 30 tests. Asks 1, 2 and 3 each have a test
  that plants the extension point's absence and fails. 1: a toppling hit, a hit over the cairn, a dark hit past
  Block; the forecast's afterBlock equals the HP lost; the text game says what was taken. 2: the leaf grows a stack
  the menu never lists, `step` takes it, and without `grow` it cannot. 3: a cairn 5 tall draws 6, and an `init`
  orders the first hand. 4: stones carried and gold paid at the close; the next fight starts from the stones. 5: an
  arrival at the turn's start sits out the enemy turn; a room cleared with one told is won and it never comes. 6: the
  last of two enemies hides its intent, Incoming counts the other. 7: Study raises 0, 1, 2 and stops at the top;
  the cairn weighs a strike at 3, 6, 9. 8: the events of one turn come cairn, echo, echo, cairn.
- **L62.** The cairn's JSON is the same before and after the echo bills; an echo that knocks the cairn down stops the
  step with the L62 error; `mechanic.contract` fails a risk module that declares the write (its plant) and one that
  only does it (the probe).
- **A regression, found building the fixture.** The engine's clone copied module state by reference, so the screen's
  forecast knocked the real cairn down and a step changed the state it was given. Module state is copied whole; the
  test that a step and an observation leave their state as it was fails without it.
- **Saves.** `packages/sim/test/save-migrate.test.ts`: schema-12 saves at a card reward, the Fence and an upgraded
  board read back equal to the states they were written from.
- **The gate's check.** `harness/test/mechanic-contract.test.ts`, 7 tests: blind for four-dollars and delve (no plan),
  pass on the fixture, fail on its plant, on a runtime write, on two growth systems, on a module the game lacks, on a
  defining module with no payload.

## What is open

1. **The trace gate changes**, because state moved (schema 13, `tier` in place of `upgraded`). Its items replayed with
   the old shapes give the recorded lines (the notes file has the result); it is re-recorded only with that proof.
   Run logs recorded before X4 replay by key, but their state hashes are of the old shape.
2. **The browser.** The client compiles and reads old saves; no screen draws a module's view, its payload or a hidden
   enemy's intent. That is the rehearsal's T7 (the shell's gestures and a mechanic panel).
3. **What X4 left in the chassis named for the first game:** the case's goals with symbol goals and held symbols, the
   spend limit, Drunk's marks, Paired, energy, and the text game's spend sugar. Since X4b a game that uses none of
   energy, Drunk and the spend limit shows none, and a case may have no step.
4. **Not built, with their first reader to come:** a count of a card's tier for core's operations, A.2's `won`,
   `features`, `frameTags` and three hooks, and `run.close` on a loss. Module acts between fights, a module's value at
   the leaf, its cards' words and the rest of the X4 check's findings were built by X4b (`harness-X4b.notes.md`).
5. **Asks.** `T3-contract` and `T3-plan-path` are answered here; `yard/runs/delve/asks.jsonl` is the delve run's, so
   the coordinating session closes them.
