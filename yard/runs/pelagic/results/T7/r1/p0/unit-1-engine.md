# T7 r1 p0: unit-1-engine

The engine unit of the architect's plan (`run/results/T7/r1/p0/architect.md`), built on the contract in
`yard/games/pelagic/client/shape.tsx`.

## Files

- `yard/games/pelagic/client/engine.tsx`: `engine: Engine<Shape>` with `pack: PackBridge<Shape>`, and `redraft`.
- `yard/games/pelagic/client/turn.tsx`: `turnOf`, `turnKeysOf`, `turnKeys`, `outcomeOf`, `gangOf`, `BUTTON_KEY`, and the
  draft helpers (`orderOf`, `withOrder`, `sameOrder`, `drafting`, `onTurn`, `played`, `quiet`).
- `yard/games/pelagic/client/slice.tsx`: `slice: Slice<Shape>` and `cancel`. `Local` is `{aim, scene, removal}`.
- `yard/games/pelagic/client/test/engine.test.tsx`: 11 tests.
- `yard/games/pelagic/client/test/turn.test.tsx`: 12 tests.

## What the engine does

- **State.** `PgState` is the pack's state plus the draft of the turn's end, the open ring and the spend step.
  - Every change to the draft is a client key: `ring:<id>`, `ring:off`, `order:<id>:<kind>[>ref]`, `ink:on|off`,
    `bite:on|off`, `spend:open`, `spend:<card>` and `spend:back`.
  - A client step's log is one empty block labelled with its key. The view does not change, undo takes the step back,
    and the narration says the change once (`<follower> eats.`). Opening a ring or the spend step is not narrated.
- **The rule for each key.** The module's `problem` decides what may be set. A key is listed in `legal`, and accepted
  by `step`, only when the module accepts the draft that key produces (`turnKeys`). So `legal` and `step` always agree.
- **END TURN.**
  - It is one key: the pack's `endTurn:<payload of the draft>`, or `spend:open` when the hand is over its limit.
  - Inside the spend step it is named "Done", and the only other keys are the hand's cards and `spend:back`.
  - `step` refuses every other `endTurn:` key.
- **`legal`.**
  - On a turn:
    - the pack's plays (none in the spend step)
    - END TURN
    - each follower's ring when that follower has an order to change to
    - the open ring's `ring:off` and each order it accepts
    - for each shut ring, its Eat and guard orders, which a drag sends
    - the ink and Bite toggles
  - Off a turn: the pack's keys and the settings between fights (basic sources and the button), each with its `now`.
- **`observe`** adds `turn` (`TurnView`, including the outcome) and `gang` (`GangView`).
- **The outcome before END TURN** (LN2061d) comes from one run of core's `forecastTurn` plus `planOf`, the same pieces
  `endTurnPlan` uses: the fall's events, the hits before and past the guards, and whether the result is knowable.
  - The hunter's loss is core's own hp events on the hunter during Maren's half of the turn, so Vent, Squirt and ink
    lines count as well as strikes.
  - The tests check the outcome against `endTurnPlan` and against the `endTurn` block of the real step.
- **`redraft`** after a pack step in the same turn:
  - It keeps each order of a follower that still stands and that the module still accepts on its own.
  - When there is no longer enough food for every eater, the follower that joined last gives up its order first.
  - Followers left without an order take the proposal's order.
  - Bite, then ink, stay set if the module still accepts them.
  - A new turn starts from the proposal.
- **`pack.route`** turns a sim player's `endTurn:<payload>` into the client keys that build that draft, then END TURN.
  Orders the module refuses for now are set to wait first and retried after the others.
  - The test checks that the routed turn leaves the pack's state equal (`toEqual`) to the state the pack's own step
    gives.
- **`pack.enter`** holds a pack state with the draft proposed, no ring open, and the spend step closed.
- **Schema** is `SCHEMA * 100 + 3`.

## For the integrator: changes to `shape.tsx`

1. **`PgAction`'s client branch is `never`.**
   - `{ readonly t: "client" } & ClientKey` intersects two types that both define `t`, so no client action can be
     built.
   - The fix: `PgAction = { readonly t: "pack"; readonly action: Action } | { readonly t: "client"; readonly key: ClientKey }`.
   - Until then, `engine.tsx` casts in one place only, `clientAction` and `clientOf`. Remove both casts when the fix
     lands.
2. **The draft during a pending choice.**
   - The `PgState` comment says the draft is null while a choice is pending.
   - The engine keeps the draft through a pending choice (a look at the deck). While the choice is open, `turnOf` is
     null and `legal` offers only the pack's keys, so the player's orders survive the look card.
   - Change the comment to say so.

## For the other units

- **fight (gesture table).**
  - An order key in the open ring is a click on its choice.
  - For a shut ring, an order key is a drag from `follower:<id>` onto the fall (Eat) or onto a shown strike's chip
    (guard).
  - The shell's reader replays only keys that `legal` lists, so drag keys are listed.
- **fight (what to draw).**
  - `FallView.blocks` and each follower's `order` in `FallView` show the module's proposal, not the player's draft.
  - Draw the player's choices from `turn.draft`, and the blocks, eats and deaths from `turn.outcome`.
- **Imports from `engine.tsx`.**
  - These files still import `Shape` or `Model` from `engine.tsx`: `fight.tsx`, `facts.tsx`, `beats.tsx`,
    `index.tsx`, `dress.tsx`, `test/hand.test.tsx`, `test/frame-claims.test.tsx` and `test/tips.test.tsx`.
  - `engine.tsx` exports only `engine` and `redraft`, so these files must import the types from `shape.tsx`, as
    the contract says.
  - The run unit has already moved `test/rest-seen.test.tsx`.

## Checks run

- `vitest run test/engine.test.tsx test/turn.test.tsx` under `yard/games/pelagic/client/vitest.config.ts`: 23 of 23 pass,
  in about 14 s.
- `tsc` on `yard/games/pelagic/client/tsconfig.json` and on `client/test/tsconfig.json`: my five files have no errors.
  - The remaining errors are in other units' files that are still changing, all of them the imports listed above.
- A probe ran greedy and random bots through `route`, three seeds each. Every routed key was legal and was taken
  (1197 keys for greedy).
- I did not run `pnpm gfx`, `pnpm gfx:input` or the gate; they belong to the integrator.

## What the tests cover

- **Bots through the bridge.** Every key the bots are given is legal and is taken, including ring, order,
  `spend:open`, and ink or Bite keys. The routed pack turn equals the pack's own step.
- **Every legal key steps,** on every fifth state of the runs played (over 500 states).
- **END TURN.** There is exactly one end key on a turn, and it equals `KEY.endTurn(draft)`; its action is the pack's
  `endTurn`.
- **Refusals.** A wrong `endTurn:` is refused, and so is a client key off a turn.
- **The draft.**
  - `redraft` keeps a set order through a play.
  - A new turn starts from the proposal.
  - `redraft(null)` is the proposal, and the draft is null off a turn.
- **A change to the draft** replays nothing, keeps the presented view, is undoable and is narrated without ids. The
  shell's `Session` undo takes back a ring and an order.
- **A run's record** with orders, ink, Bite, the spend step and undos replays through the shell's `replayShellRun` to
  the same final state and observation.
- **The outcome** equals `endTurnPlan`, and equals what END TURN's step does, including the hunter's hp loss.
- **Each follower choice** is either taken, or refused in the module's own words.
  - A follower that joined this turn is offered only guard or wait.
  - A shut ring offers only Eat and guards.
- **Ink and Bite toggles.** The first ink of a fight is given: it shows as on, with no toggle.
- **The spend step.**
  - It opens with the newest cards marked.
  - A pick and an unpick work, and no more cards are marked than the extra.
  - `spend:back` leaves nothing spent.
  - Done spends exactly the marked cards.
- **Settings and button.** They are offered by key on the board with their `now`, a setting taken raises its count,
  and none are offered in a fight.

## Done and open

**Done:** the engine, turn and slice of the contract, with 23 tests passing on my paths.

**Open:**

- The `PgAction` change in `shape.tsx` and the comment on the pending draft; both are for the integrator.
- The fight unit's gestures for the drag keys.
- The other files' imports of `Shape` and `Model` from `engine.tsx`.
- The four T4 asks, which the integrator answers after the build is green. For T4-settings-client, the engine part
  is done: `legal` lists the settings.
