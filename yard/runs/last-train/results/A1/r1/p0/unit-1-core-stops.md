# A1 r1 p0: unit-1-core-stops

Stage A1 (rules and engine) of `last-train`, round 1, unit core-stops of the architect's plan
(`run/results/A1/r1/p0/architect.md`). Lane: the gameplay lane of `last-train`. All of it is uncommitted. Paths are
from the lane's root.

**In one line.** Core now plays a module's act at a stop of the map and in a row scene. The architect's four stubs are
filled. A kind stands only on the maps of its acts. The example forms `stop`, `scene`, `offered` and `inDeck` run.
The sim prices a module's stop. LN360's two verbs are built. Core, sim, protocol and discover typecheck and are green.

## What was done

**A module's act at a stop** (content `StopDoes` mech):

- `yard/packages/core/src/mechanic.ts`:
  - `stopActHere`: the stop the player stands on, when its kind is a module's act, its day has ended and no act is
    taken yet.
  - `stopOffers` and `stopSays`: the module's `hub.menu` and `hub.says` at a stop.
  - On a map's board, `hubOffers` lists the stop's offers first, then the module's board offers.
- `yard/packages/core/src/run/map.ts`:
  - `enterMechStop`. A single forced offer is taken on entry, in a `day` block labelled `mech` (the board's own
    block), and the stop is marked acted. Either way, the stop's day then ends, as a rest's does.
  - `markActed`.
  - `saysOf` reads `HubActs.says`.
  - `MapStopView.offers`: what a stop ahead offers now, for the route planner.
- `yard/packages/core/src/run/days.ts`: when the board's `mech` action takes one of the stop's offers, the stop is
  marked acted. `startDay` plays each row scene's `does` through `playSceneAct`, in a nested `day` block labelled
  `scene:<id>`.
- `StopKindDef.acts`:
  - `spacingOf(rules, act)`, `countsOf` and `kindInAct` in `map.ts`.
  - `makeMap` places a kind only on its acts' maps, and counts it only there.
  - `mapFaults` reports a stop of a kind that does not belong to its act.
  - For a kind with no `acts`, every map is the same as before.
- `standOnStop`, for the examples: the run stands on the first stop of a kind on its row's day and enters it through
  `travel`.

**LN360's verbs:**

- `yard/packages/core/src/engine/zones.ts` `loseForRun` has a form for when the fight has closed (`EncSim.closed`, set
  by `finishEncounter` for each module's `run.close`). In that form the card leaves `run.deck` at once and the removal
  is logged as `cardRemoved`.
- `yard/packages/core/src/engine/lookup.ts` `dropFromRun(sim, uid)`: removes a card between fights. The Fence's removal
  (`run/fence.ts`) and the act's end (`run/days.ts`) now call it.

**The example forms**, in `yard/packages/core/src/examples/run.ts`:

- `stop` and `scene` are moves between fights, played on a copy through `standOnStop` and `playSceneAct`.
- `stop` needs the example's fight won.
- `scene` needs the run between fights and in the scene's act.
- `offered` reads the page's `hub` names.
- `inDeck` checks whether a card is still in the run's deck.
- A `can` check refuses `stop` and `scene`, with a reason.

**Players.** `yard/packages/sim/src/policy.ts` `doesFeatures` scores a stop of a module's act from `MapStopView.offers`:

- Each offer is priced by `hub.leave.worth` and weighed as a relic's worth is (`misc`, by plays a fight).
- A single forced offer counts whatever it is worth. Otherwise the stop counts its best offer, never below nothing.
- When the module prices no offer, the stop scores nothing.
- The run policy already takes a forced offer, and takes a leaveable one only when its worth is above 0. Otherwise it
  travels on. A test now shows this at a stop.

## Tests

| File | Shows |
|---|---|
| `yard/packages/core/test/run/stops.ts` | The fixture: the stub map with a Pick-up, an Offer and a row scene, each acted by the scaffold's module. |
| `yard/packages/core/test/run/map-stop-acts.test.ts` (12) | A forced single offer taken on entry and logged. Leaveable offers beside the ways on. An acted stop lists nothing. Leaving takes nothing. The stop's offers come before the board's own. The map says what the stop holds. A scene's act happens once. A kind is kept to its acts (maps, counts, a fault, spacing). |
| `yard/packages/core/test/run/lost-for-run.test.ts` (3) | Regression: a card lost in `run.close` leaves the deck, logged once. It fails without the closed form. `dropFromRun` on a card in the deck and on one not in it. |
| `yard/packages/core/test/examples/stop-forms.test.ts` (8) | Each example form, with its failure text. |
| `yard/packages/sim/test/stop-acts.test.ts` (4) | The planner's score at a module's stop. The run policy at The Offer, with offers priced and unpriced and with forced offers. |

Runs, all at this head:

- Core: 64 files, 622 tests green.
- Sim and protocol: 132 files green. Two tests timed out at load 58 and passed when run alone.
- Discover: 48 files green.
- The first game's examples and the wiki (content-noir, wiki, mechanics, players): 97 files green.
- stub-map, stub-plan and only-skating: 47 files green.
- last-train's `runstate.test.ts` and `pack.test.ts`: green.
- `tsc` is clean on core, sim, discover, protocol, mechanics, wiki, players, client, harness, loops, the test config,
  and the games beast, delve, only-skating, stub-map and mothlight.
- `pnpm yard check --check mechanic.contract --game last-train`: pass, 6 examined.

## Decisions (each reversible)

- **Entering a module's stop ends its day.**
  - Its offers stand on the next day's board, beside the next row (`stopActHere` holds while `run.day` is the stop's
    row + 2).
  - The alternative was to keep the stop's own day. Travelling on from it would then start the next row a day early,
    so the row scenes, a later "either" stop's choice (`choosingAt`) and the street keys would all be off by one.
  - To overrule: hold on the stop's own day, and make `travel` from a module's stop end that day first.
- **`stopActHere` lives in `mechanic.ts`, not `run/map.ts`.**
  - `hubOffers` calls it. `mechanic.ts` imports nothing of the run layer, so this adds no import cycle under it.
  - The index exports it as before.
  - To overrule: move it back and accept the cycle.
- **HubAt's stop member carries `opening: false`.**
  - Without it, `yard/games/only-skating/mechanics/debt/hub.ts` `standsOn` stops compiling: it reads `at.opening` on
    every screen but the board.
  - The alternative was to keep the architect's exact shape and file an ask for another game's file.
  - It costs one test helper in this lane (below).
  - To overrule: drop the field and change only-skating's line to `(at.screen === "reward" && at.opening)`.
- **The form for a fight that has closed is keyed by `EncSim.closed`, not by `enc.outcome`.**
  - The outcome is set during play, before rule 97's sweep. At that moment the fight's own form, which leaves the
    card to the sweep, is the right one.
  - Only `run.close` runs after the sweep.
  - To overrule: test `enc.outcome !== null` in `loseForRun`.
- **`dropFromRun` is in `engine/lookup.ts`, beside `createCard`.** When it was in `zones.ts`, importing it from
  `days.ts` changed the module load order and broke the mocked `pool-draws-129` test.
- **The planner reads a stop's offers from `MapStopView.offers`.** Its players see only the observation. A hidden
  kind shows nothing, as on the page.
- **A stop's offers are listed before the board's own**, so the run policy's "first listed" for a module without
  `leave` is the stop's. To overrule: swap the order in `hubOffers`.

## Open

- `yard/games/last-train/test/runstate.test.ts` line 152 (unit chart's file): `atStop` builds `{ screen: "stop", act,
  stop }`. It needs `opening: false`, or `tsc -p games/last-train` fails three times. The other `tsc` error there,
  `test/rules-file.test.ts` line 88, belongs to unit rules.
- Ask `A1-stop-act` to the harness is filed in `run/asks.jsonl`:
  - name the new members on `docs/yard/harness/X4-contract.md`;
  - hold `hub.says` and a stop kind's hub in `mechanic.contract`;
  - close T2-herd-count and T2-scene-stop (the latter in part).
  It blocks nothing.
- For unit chart: The Offer is leaveable, so the train's hub needs `leave` with a `worth`. Without it, the run policy
  takes the first offer listed every time. With it, the Berth's offers are leaveable too, since `leave` covers the
  module's whole hub.

## Left

- Nothing of core-stops. The chart, words, client, the three example units and rules are their own units'.
- No card, relic, foe or place was added, renamed or dropped, so the art handoff was not written again.
