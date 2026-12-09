# The mechanic contract (X4)

`yard/packages/core/src/mechanic.ts`. It replaces the first game's two engine slots (`CaseTrack`, `DrinkRules`) and
answers ask `T3-contract`. A game's `Rules` is `{ ops, goals, mechanics: { defining, risk? } }`: the operations, the
case's goals (beats, steps, the optional step, the rival meter: the chassis's own structure, `caseGoals` from
`@yard/mechanics` for every game), and its two modules. The engine reaches a module only through the members below
and the runners in `mechanic.ts`, by role, never by name.

## A module

```ts
type Mechanic<S extends Json = Json, R extends Json = Json> = {
  id; role: "defining" | "risk"; secondWay: boolean;
  writes: readonly string[];                 // module ids and chassis parts it writes; the check reads it
  tuning; rules: readonly MechRule[];        // its numbers by name; one entry a rule, with its text
  check: (game) => readonly MechFault[];     // its own faults in the game's content
  init?: (es, run: R | null) => S;           // fight state, enc.mech[id]; runs after the first shuffle
  run?: { init: (game, run) => R; close: (es, s: S | null, r: R) => R };   // run state, run.mech[id]
  hooks: { turnStart?: (es, s) => void; turnEnd?: (es, s, end: { payload; heard }) => void };
  canPlay?: (es, s, card, face) => string | null;   // why the card cannot be played now
  endTurn?: { none; menu; problem; name; cards; search: { seeds; grow? } };   // the defining module's payload
  beforeBlock?: (es, s, hit: { amount, attack, flags, source }) => { pass: number; block: boolean };
  draw?: (es, s, chassis: number) => number;
  intentHidden?: (es, s, enemy) => boolean;
  progress?: (es, s) => number;              // 0 to 1 in this fight; never falls (the gate's probe holds it)
  observe?: (es, s) => Json; narrate?: (view, words) => readonly string[];
};
```

- **State** is plain JSON in the save, `enc.mech[id]` and `run.mech[id]`, absent for a module that keeps none, so the
  first game's saves and observations gain nothing. Hooks mutate their own `s` in the step's copy; the engine's clone
  copies it whole.
- **Public events.** `emitMech(es, by, ev, n)` logs `{ e: "mech", by, ev, n }`. The defining module's events of a turn
  end reach the risk module's `turnEnd` as `heard`, also with the log off (the sim).
- **The one action** is the end-turn payload, a string: `{ t: "endTurn", payload }`, key `endTurn:<payload>`. The
  first game's payload is its spend, `"4,9"` or `"4,9:opt"` (`spendPayload` in core), so every key, the behaviour
  digest and every recorded run log read as before. `legalActions` lists the module's `menu`; `legalAction`, `step`,
  the bots and the text game take any payload `problem` passes. The observation names each listed one
  (`endTurnNames`), so a screen built from the observation alone can name it.
- **What it reads and writes.** A module reads anything public in `es` and calls core's exported verbs (`dealHit`,
  `addBlock`, `addEnemy`, `gainGold`, `emitMech`). **A risk module writes none of the defining module's state (L62).**
  Its hooks are given only their own state; its `writes` may not name the defining module (`mechanic.contract`);
  and every risk member the engine calls (`init`, the hooks, `canPlay`, `beforeBlock`, `draw`, `intentHidden`,
  `observe`, `run.close`) runs under a comparison of the defining module's JSON before and after, which throws
  `L62: the risk module ... wrote the defining module ...'s state`. Its bill lands through chassis paths (an
  arrival), which meet the defining module's step before Block as any hit does.
- **What a payload would do.** `endTurnPlan(game, state, payload)` carries the modules' events of that turn end
  (`mech`, absent when they say nothing), so a screen shows a row's price before Work.
- **Left out of A.2:** `legal`, `apply` (mid-turn and between-fight module actions), `won`, `features`,
  `frameTags`, and the hooks `cardPlayed`, `cardDrawn`, `enemyDefeated`. Each comes back with its first reader and
  its test. Delve's are named in `yard/notes/harness-X4-check.md`: its forge (promise 23) needs the between-fight
  action, and its searching player needs a module's value at the leaf before it will dig.

## The order of play

| When | The engine runs, in order |
|---|---|
| Fight start | the case's goals; the first shuffle; each module's `init` (defining, then risk), reading its run state |
| Turn start | Block goes; Bleeding; **risk `turnStart`, then defining `turnStart`**; the draw, sized by each `draw` |
| A play | the chassis's checks; each module's `canPlay` |
| Turn end | **defining `turnEnd(payload)`, then risk `turnEnd(heard)`**, the risk module's also on a turn end that won the fight; the hand discarded; statuses drop |
| A hit on you | its number; **each `beforeBlock`, defining first**; Block, unless one said `block: false`; HP |
| Intents shown | hidden where `hideIntents` stands or any module's `intentHidden` says so, enemy by enemy |
| Room cleared | the next wave, or the fight won; the last wave again only when the defining module has a `secondWay` |
| Fight won | each module's `run.close`, then the case closes and pays |

## The eight things of ask T3-contract

| # | Built as | It generalises | Delve's reading |
|---|---|---|---|
| 1 | `beforeBlock(es, s, hit) => { pass, block }`; `flags` on an enemy's `attack` operation, carried and never read by the engine; the `hit` event's `taken` | `dealHit`'s Block step (rule 72). The forecast's `pastBlock` subtracts `taken`, so Incoming and the dying tag follow; the text game says "taken before Block"; Tier 0's fold reads HP from `hp` events | walls take the hit; `batter`, `reach` are flags; round 2's dark hit returns `block: false` |
| 2 | `endTurn.search.seeds` and `grow`: the leaf scores every seed, then keeps the best `beam` (T2's, 10) of each round and grows them until none grows | the first game's spend options at the leaf (`turn-search.ts leafValue`), now its module's seeds with no `grow` | a row grown one card at a time, left to right; round 2's `plans(value, width)` and `accepts` are `seeds`/`grow` and `problem` |
| 3 | `draw(es, s, chassis) => n`, defining then risk | rule 13's draw and `drawPerTurn` | two more than the course's blocks. Round 2's opening hand needs no path: `init` runs after the first shuffle and may order the draw pile (tested) |
| 4 | `run.init`, `run.close(es, s, r) => r`; gold paid at once with `gainGold`, a card or relic pushed to `enc.bonusRewards` | `bonusRewards`, paid by `closeCase` | the pack's ore; the act's count keyed by `run.act` (no act hook); a lost fight ends the run, so `close` runs on a win |
| 5 | **No engine path.** `addEnemy(es, enemy, { origin: arrivalOrigin(es, enemy), ... })` in a `turnStart`; the cleared-room rule reads only the case's waves | summons and waves; rule 54 makes it just in | round 2's `tellArrival`: the module keeps the told list, shows the tell through `observe`/`narrate`, scales an arrival by setting its HP and statuses |
| 6 | `intentHidden(es, s, enemy)`; core's `intentHidden(es, uid)` is the one read at each site that read `hideIntents`; the observation's enemy has `intentHidden` | `hideIntents`, now the case where every enemy is hidden | the Fell's back rank, lit by a lampstone |
| 7 | `CardInstance.tier` (0 as made); `CardOffer.tier`; `cardGained.tier`; `Tuning.topTier` (1 when unset); Study raises one tier; schema 13; `migrateSave` reads a schema-12 save | `upgraded: boolean`. A tier of 1 or more plays the `upgraded` face; numbers past it are the module's, read from the tier. The observation keeps `upgraded` beside `tier` | the ladder slate to roots-metal; round 2's `level` is this tier. A count of the tier for core's operations is not built (open) |
| 8 | fixed by role in `runTurnEnd` and `runTurnStart`: at the end defining then risk, which hears the defining module's events; at the start risk then defining | the first game's two slots, called at those points | the Work, then the noise reads `dug` and `rang`; at the next start the noise bills, then the course thaws |

## The first game behind it

`case` (defining, `secondWay: true`): its payload is the spend; `turnEnd` is rule 21 steps 2 to 6; its seeds are the
search's old spend options; `spendSets` and `spendableCards` moved here from core. `drink` (risk): `turnStart` drops
Drunk, `canPlay` refuses a drink at the cap. Both keep their state in chassis fields the chassis's features read (the
case's goals, Drunk), so neither has `init`. The spend limit is a chassis limit (`spendLimit` in core).

## The gate's check

`mechanic.contract` (`yard/harness/checks/mechanic/contract.check.ts`): T4's gate, which T3's gate text names (T3's
session reads the mechanic document against this page; the modules are T4's to write, and a blind gate holds its
stage). The plan (`yard/games/<id>/bible/plan.ts`, written by T4) names a defining and a risk module; each is the
game's, with its role and its members' types, and neither is a first-game module the scaffold's pack lends; the risk
module's `writes` names nothing of the defining module's; the plan names three or more distinct growth systems (L9);
a probe plays three runs' first turns under the L62 guard, ending each turn on a payload the module lists or grows,
chosen at random, and holds the modules' state to plain JSON and the defining module's `progress` to never falling.
A game with no plan is blind, with that reason.
