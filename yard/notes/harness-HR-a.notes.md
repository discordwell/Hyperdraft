# HR-A notes (the core: caged, zero-say, a card's mech op, routes shape, map counts, route cost, chassis words, lock)

Progress log. Newest at the bottom.

## 2026-12-10, start

- Base: yard-hr-a at 1ef5f9e4e (the trunk with HP merged).
- Read: harness-HP.md, harness-HP-check.md "Still not held"; the asks open to the harness.
- Mine (beast): T3-caged, T3-zero-say, T3-card-mech, T3-card-aim, T3-routes-shape, T3-routes-size, T3-map-rules,
  T3-plan-about, T3-played-out. (delve): T5-chassis-words-r6, T5-moves-first-turn, T3-lock-sandbox,
  T3-filler-partners (item 9's partner padding / share of hands).
- Not mine: beast T3-hand-fan (shell), T3-pen-screen, T3-pen-cage (graphics); delve LN70-holder (HQ).
- delve T3-greedy-turn (sim/task.ts) is in my packages but not in my list; take it last if time allows.

## The data shapes (decided before code), items 1 to 3 and T3-played-out, T3-plan-about

Constraint found first: `packages/client` (the first game's screen, not ours) is compiled against core's `GameEvent`
with exhaustive tables (`eventTimings`, `soundCues`, `ROW_OF`) and two functions typed `how: "killed" | "fled"`
(`theme/weight.ts defeatMs`, `stage/director.ts defeat`). A new event kind or a widened `how` fails its typecheck. So
the third way rides the `defeated` event as a field, as HP's row scene rode the `day` event.

(1) Caged.
- Core: `DefeatHow = "killed" | "fled" | "caged"`; `defeatEnemy(es, uid, how: DefeatHow)`; `defeatEnemies(es, uids,
  how)`: removes each still on the board, then one `settle(es, removed)`, so `enemyDefeated` fires once for each and a
  wave a clear brings comes in after the whole batch (never taken by it). Returns the uids removed.
- Event: `{ e: "defeated", enemy, how: "killed" | "fled" }` or `{ e: "defeated", enemy, how: "killed", caged: true }`:
  `how` is what the chassis draws (down where it stood, or gone off the edge); a cage is drawn down where it stood (the
  shell's `fall`, T6-cage-stays's look). `defeatHow(ev)` reads the three ways back; every reader in my packages uses it.
- State: `enc.defeated[i].caged?: EnemyUid` (present only for a cage). Observation: `EncounterView.caged?` (uid, enemy,
  name, cast) when any is caged, so a screen drawn from a save still draws the cages. Fold: `View.encounter.caged?`.
- Words: `Words.caged?` (after a foe's name: "is caged"); absent, the chassis's "is caught".
(2) At zero. `Mechanic.atZero?: "stays"` on the defining module (absent: "defeated", as before). `settle` reads it.
(3) A card's word to a module. `MechOp = { op: "mech", id, ev, n: Amount, target?: { sel: "chosen" } }`; the card slot
  allows it. `Mechanic.cardOp?: { apply(es, s, ev, n: number, at: { card, target: EnemyUid | null }), text(ev, n:
  Amount, said: (noun) => string) }`. `target` names the card as aimed (rule 71): it needs a target and does nothing
  once its target is gone (rule 70); every card mech op hears the card's target while it stands (null otherwise).
  An enemy's mech op keeps `enemyOp` and takes a whole number (delve's `enemyOp.text(ev, n: number)` is not touched).
- T3-played-out: `Tuning.playedStaysOut?: boolean`. A card played this turn (`turnState.out`, kept only under it) is
  left in the discard pile by a shuffle until the turn ends. No new zone (the client's `Zone` tables).
- T3-plan-about: `endTurnPlan`'s mech events keep `about`.
Set aside: a new event kind `caged`, a new `Zone` "played" (both break the first game's client), a scaled `n` on an
enemy's mech op (delve's `enemyOp.text` takes a number).
