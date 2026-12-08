# The mechanic contract (X4)

`yard/packages/core/src/mechanic.ts`. It replaces the first game's two engine slots (`CaseTrack`, `DrinkRules`) and
answers ask `T3-contract`. A game's `Rules` is now `{ ops, goals, mechanics: { defining, risk? } }`: the operations,
the case's goals (beats, steps, the optional step, the rival meter, shared by every game on this chassis), and its two
modules. The engine reaches a module only through the members below, by role, never by name.

## A module

```ts
type Mechanic<S extends Json = Json, R extends Json = Json> = {
  id; role: "defining" | "risk"; secondWay: boolean;
  writes: readonly string[];                 // module ids and chassis parts it writes; the check reads it
  tuning; rules: readonly MechRule[];        // defaults by name; one entry a rule, with its text
  check: (game) => readonly MechFault[];     // the module's own faults in the game's content
  init?: (es, run: R | null) => S;           // its state in a fight: enc.mech[id], plain JSON
  run?: { init: (game) => R; close: (es, s: S | null, r: R) => R };   // its state in the run: run.mech[id]
  hooks: { turnStart?: (es, s) => void; turnEnd?: (es, s, end: { payload; heard }) => void };
  canPlay?: (es, s, card, face) => string | null;  // why the card cannot be played now, or null
  endTurn?: EndTurnPayloads;                 // the defining module's end-turn payload
  beforeBlock?: (es, s, hit: IncomingHit) => number;
  draw?: (es, s, chassis: number) => number;
  intentHidden?: (es, s, enemy) => boolean;
  observe?: (es, s) => Json; narrate?: (view: Json, words) => readonly string[];
};
```

- **State.** `S` lives in the save at `enc.mech[id]` for the fight and `R` at `run.mech[id]` for the run, both plain
  JSON, absent for a module that has none. Hooks receive their own `s` and mutate it in the step's clone.
- **Public events.** `emitMech(es, ev, n)` logs `{ e: "mech", by, ev, n }` and, for the defining module, hands the
  event to the risk module's `turnEnd` as `heard`. The log may be off (the sim); `heard` is not the log.
- **Actions.** A module has one action: the end-turn payload, a string in the action
  (`{ t: "endTurn", payload }`, key `endTurn:<payload>`). It names no game's fields, so a recorded key stays valid.
  Mid-turn module actions (A.2's `legal`/`apply`) wait for a game that needs one.
- **Reads and writes.** A module reads everything public in `es` and calls core's exported verbs (`addBlock`,
  `dealHit`, `addEnemy`, `exhaustCard`, ...). A **risk module writes none of the defining module's state** (L62). By
  structure: its hooks receive only their own state, its `writes` must not name the defining module (the contract's
  check), and the engine compares the defining module's JSON before and after every risk hook and throws on a change
  (`mechanic.ts` `riskWrote`). The risk module's bill lands through chassis paths (an arrival, a mark on a card), which
  meet the defining module's walls as any foe does.
- **Dropped from A.2.** `legal`, `apply`, `won`, `progress`, `features`, `frameTags` and the hooks `cardPlayed`,
  `cardDrawn`, `enemyDefeated`: neither real mechanic uses them. Each comes back with its first reader and its test.

## The order of play

| When | The engine runs, in order |
|---|---|
| Fight start | the case's goals; each module's `init` (defining, then risk), reading its run state |
| Turn start | Block goes; Bleeding; **risk `turnStart`, then defining `turnStart`** (8); the draw, sized by `draw` (3) |
| A play | the chassis checks; each module's `canPlay` (a refusal names the module's reason) |
| Turn end | **defining `turnEnd(payload)`, then risk `turnEnd(heard)`** (8); the hand discarded; statuses drop |
| A hit on the player | the hit's number; **each module's `beforeBlock`, defining first** (1); Block; HP |
| Showing intents | an enemy's intent is hidden when `hideIntents` stands or any module's `intentHidden` says so (6) |
| The room cleared | the next wave, or the fight passed; the last wave again only when the defining module has a `secondWay` |
| Fight end | each module's `run.close` (4), before the case closes and its rewards are paid |

## The eight things of ask T3-contract

| # | The ask | Extension point | What it generalises |
|---|---|---|---|
| 1 | A step in the damage on the player before Block, where a module may take the hit, with flags | `beforeBlock(es, s, { amount, attack, flags, source }) => passed on`. Flags are words on an enemy's `attack` operation (`flags: ["batter"]`); the engine passes them through and names none. The `hit` event gains `taken` (absent at 0). | `dealHit`'s Block step (rule 72). The forecast's `pastBlock` subtracts `taken`, so Incoming and the dying tag follow it; Tier 0's fold reads HP from `hp` events and needs nothing. |
| 2 | The end-turn payload offered to the turn search, built under a beam, valued by the leaf | `endTurn: { none, menu, problem, name, search: { seeds, grow? } }`. The search scores every seed at the leaf; with `grow`, it keeps the best `beam` payloads of each length and grows them until none grows. | The first game's spend at the leaf (`turn-search.ts` `leafValue`), which is now its module's `seeds` with no `grow`. `legalAction` takes any payload `problem` passes, as it takes any scry answer. |
| 3 | The turn's draw set by a module | `draw(es, s, chassis) => count`, defining then risk | Rule 13's draw (`tuning.draw` plus `drawPerTurn` statics), passed in as `chassis`. |
| 4 | A module's state in the run, and a reward as the fight closes | `run.init` and `run.close`; `run.mech[id]`. A reward that is the chassis's (gold, a card, a relic) is pushed to `enc.bonusRewards` in `run.close`. Per-act state keys itself by `run.act`: there is no act hook. | `bonusRewards` (the `reward` operation), paid by `closeCase`. |
| 5 | An arrival the cleared-room rule neither waits for nor brings in | **No engine path.** A module calls `addEnemy(es, enemy, { origin: arrivalOrigin(es, enemy), ... })` in its `turnStart`. The cleared-room rule reads only the case's waves, so it never waits for a module's told arrival and never brings one in; rule 54 makes it just in. | Summons and waves. A test shows both halves. |
| 6 | An intent hidden for one enemy | `intentHidden(es, s, enemy)`; core's `intentHidden(es, uid)` is the one read, at each site that read `hideIntents` | The `hideIntents` static, now the case where every enemy is hidden. |
| 7 | A tier on a card instance in place of upgraded | `CardInstance.tier` (0 base). The first game's upgraded is tier 1; its top is 1 (`Tuning.topTier`, default 1). A face at tier 1 or more is the card's `upgraded` face; numbers past it are the module's, read from the tier. Saves of schema 12 are migrated (`migrateSave`). | `upgraded: boolean` on instances, offers and `cardGained`. The observation keeps `upgraded` (tier above 0) beside `tier`, so the client reads it as before. |
| 8 | A fixed order between two modules' hooks at a turn's end and start | The table above: at the end the defining module works and the risk module reads it; at the start the risk module bills and then the defining module starts. Fixed in `runTurnStart` and `runTurnEnd`, not configurable. | The first game's two slots, called at those same two points. |

Where the ask's words are delve's: walls are what a module's `beforeBlock` does with its own state; batter and reach
are two flags a game writes on its foes' attacks; "rows from left to right under the beam" is `grow` appending one
card; "two more than the course's blocks" is `draw` returning `blocks + 2`; "ore to the pack" is the course's run
state written in `run.close`; "the act's count" is the noise's run state keyed by act; "the Fell's dark" is
`intentHidden` true for every foe but the front one, false under a lampstone.

## The first game behind it

`case` (defining, `secondWay: true`): its payload is the spend, `"<uids>"` or `"<uids>:opt"`, so every key reads as
before; `turnEnd` is rule 21 steps 2 to 6; `seeds` is the search's old spend options. `drink` (risk): `turnStart`
drops Drunk; `canPlay` refuses a drink at the cap. Both keep their state in the chassis fields the chassis's features
read (the case's goals in `enc.progress`, Drunk on the player), so they have no `init`. The case's goals are the
chassis's: `Rules.goals`, from `@yard/mechanics` `caseGoals`, which every game uses.

## The gate's check

`mechanic.contract` (`harness/checks/mechanic/contract.check.ts`, stage T3): the game's plan
(`yard/games/<id>/plan.ts`, written by T4) names a defining and a risk module; each loads from the game's rules and has
that role; each has the members its hooks need (a defining module has `endTurn`; a risk module has no `endTurn`); the
risk module's `writes` names neither the defining module nor its state; the plan names three or more growth systems
(L9). A game with no plan is blind with its reason, not failed.
