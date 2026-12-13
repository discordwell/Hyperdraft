# A1 r1 p0: unit-1-examples-core

Unit examples-core of stage A1 (rules and engine) of `delve`, round 1. Lane: gameplay, at `yard-trunk-lanes/gameplay`.
Paths below are from the lane's `yard/` folder. Nothing is committed.

**In one line.** Core can now build and run a module's example (`ModuleExample`) with every field the architect's
contract added, and it reads and checks `bible/rules.json`. The three example units and the rules unit build on this.

## What was done

`packages/core/src/examples/run.ts`:

- `buildExampleState` reads the new setup fields:
  - a deck entry's `tier` becomes the card's starting tier;
  - `act` puts the run in that act, and each module's `run.init` runs again in it;
  - `mech` replaces a module's run state (it is copied, so a run never writes into the example);
  - `rolls` become forced `index` rolls, with `{enc}` read as the fight's key.
  - A setup is refused when it names an act the game lacks, gives run state to a module that keeps none, or states the
    same roll twice.
- `runExample` runs each `MechCheck`:
  - `observed`: `observeMech` on the fight, at a dotted path;
  - `carried`: `run.mech[id]` at a path, during or after a fight;
  - `events`: the last action's module events, written `ev:n@block/Label`;
  - `forecast`: core `payloadForecast`, each fire written `Label@at:tier`, `xN` from a card's second fire on, and
    `["refused"]` for a payload the module refuses;
  - `refused`: `endTurn.problem`;
  - `tier`: a deck card's tier.
  - JSON values are compared with their keys sorted. A path that reaches nothing reads null. Outside a fight, the
    checks that read a fight fail with "no encounter".
- The `hub` action is played as `{ t: "mech", id, payload }`, with each `{label}` read as that card's uid.

`packages/core/src/examples/types.ts`:

- `MECH_CHECKS` and `isMechCheck` tell a module check from a `Check` by its name. No name is shared.
- `payloadOfLabels`, split out of `examplePayload`, reads `{label}` for both `endTurn` and `hub`.

`packages/core/src/examples/rules-file.ts`:

- `parseRulesFile` lists every way the JSON is not a rules file, an unknown field included.
- `rulesFileFaults` lists the stub's faults, plus three more (see Decisions).

Tests (all new, in `packages/core/test/examples/`), on X4's fixture game (the cairn and the echo):

- `module-example.test.ts`, 14 tests: each setup field, each check (one that holds and one that fails, with what it
  found), the hub act after a won fight and a hub act the module does not list.
- `rules-file.test.ts`, 6 tests: parsing, and each kind of fault in its own sentence.

## Verification

- `tsc` is clean for `packages/core`, `tsconfig.test.json`, wiki, protocol, content-noir, content-anchor, sim, client,
  players, discover, harness, loops and `games/delve`.
- `vitest` was run on core, content-noir, content-anchor, wiki and protocol's example runner and protocol tests: 104
  files, 2,705 tests passed. One test failed: core's determinism lint, on my `run.ts` (an unordered `.sort()` and a
  regex it read as division). It is fixed and green on a rerun. The first game's examples stay green: the cellar
  replay, the wiki and content-anchor.
- The examples tests and the determinism test were rerun after the neighbouring units' concurrent core edits. They
  are green.
- On delve's skeleton, `rulesFileFaults` found 47 faults when probed (scratch `skeleton-faults.ts`):
  - 46 are examples the pack does not export yet (the example units' work);
  - one is `course.forge`, which the module does not state yet (the course unit's).
  - The rules unit's `test/rules.test.ts` already calls both functions.

## Decisions (each reversible)

- **A stated act re-runs each module's `run.init` in that act.** The alternative is to keep the run state made in act 1
  and change only `run.act`. Evidence: delve's noise and the fixture's echo key their run state by act
  (`r.act === es.run.act`), so act-1 state would be read as another act's. To overrule: drop the `initRunMech` call in
  `placeRun`.
- **`rulesFileFaults` adds three faults to the stub's list.** They are:
  - an example id the pack exports twice, since `--example <id>` would be ambiguous;
  - a `twice` or `shuffle` on a rule of another kind;
  - a promise's `test` whose title does not name `promise N`, which `engine.promise-examples` needs.

  The alternative is the stub's list only. To overrule: delete those three blocks.
- **`parseRulesFile` refuses unknown fields**, so a misspelt `exmaples` is a fault and is not dropped. To overrule:
  remove the two field checks.
- **Module checks compare JSON with sorted keys**, so a module's key order never fails a check. To overrule: compare
  with `JSON.stringify`.

## Open

Nothing of this unit's.

## Not done (other units')

- delve's examples (units examples-row, examples-spikes, examples-noise).
- `rules.json`'s sync and the three measures: sibling edges, the second use against the first, the fizzle census
  (unit rules).
- Every late note and ask placed on A1 is another unit's by the architect's plan.
