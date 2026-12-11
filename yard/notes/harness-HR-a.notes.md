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

## Items 1-3, T3-played-out, T3-plan-about: done (f78c0eca1)

- Red first: packages/sim/test/contract/herd.test.ts, 12 tests, all failing on the base (no `defeatEnemies`, a foe at 0
  removed, no card mech op, a shuffle taking the played card, the plan dropping `about`). Green after.
- Item 2's places that read a foe at 0 as gone, each now reading `atZero`: core `settle` (encounter.ts), the legal
  targets (`playActionsOf` via `aimable`), `cannotPlay`'s refusal, the observation's "if cleared" probe (observe.ts,
  which set every hp to 0 and settled: now `defeatEnemies`), the simple bot's weakest target (sim bot.ts), the turn
  search's `killCanWin` (sim turn-search.ts), the fight log's `lethalOnTheLast` (sim fight-log.ts). Read and right as
  they are: the search's leaf (sim eval.ts: a foe at 0 still standing costs `enemyAlive`; the module's `value` prices
  its removal), the lab's damage count (discover lab.ts counts `hp` events; a foe at 0 loses no more), the text game.
- Not mine, for the checker: `harness/checks/mechanic/scales.check.ts` line 31 counts only `c.mech`; a card whose face
  holds a `mech` operation is module data too (`moduleData` in packages/discover/src/scalers.ts).
- The plan test in contract.test.ts pinned the plan without `about`; it now expects the stone's card and place.

## Item 7: done (see the commit after f78c0eca1)

- Red first: protocol chassis-words.test.ts (two), moves-order.test.ts (one); green after.
- Closed lead: "its ${fight} is already ${passed}" (noir: "its case is already closed", unchanged; delve: "its fight is
  already won").
- Held piece: `IntentView.heldBy` (core plan.ts `heldBy`: the first `if` on a set flag whose taken branch does nothing);
  the text game names the move and says what stops it ("Swing does nothing now: you have the shield ..."). No first-game
  intent is flag-gated that way (grep: none in content-noir enemy patterns).
- First move: `Content.firstMoveShown` (a game statement; delve's own test course.test.ts:377 pins the old line on the
  unlit opening, so delve's lane sets the statement and its test together). For the report.

## Item 8: done

- Red first: packages/lock/test/cores.test.ts (4); green after. `countFastCores(read, dir, every)`: the machine's count
  read outside is written to `<lock folder>/fast-cores`; a refused read uses it, or throws naming YARD_LOCK_SLOTS. An
  Intel Mac's "unknown oid" still counts every core. The real folder now holds `fast-cores` = 12 (from my CLI run).

## Item 5: done

- Shape: `MapRules.counts: Record<StopKind, KindCount>`, `KindCount = { least?, most?, ways? }` (ways: routes from the
  start into each stop of the kind). Generator: `meetCounts` after the kinds are drawn (only when counts is set, so no
  other game's map moves): too few ways -> another kind; too many -> another kind; too few -> placed where the spacing
  lets it stand, plain fights first, never on another counted kind's stop. `mapFaults` names each miss; makeMap retries.
- map-made: `unmetRules` names a count of an unknown kind and a least above its most; the census fails a count no map
  holds (each map's own fault). Red first: games/stub-map/test/counts.test.ts (4).
- The fixture plan: `counts: { hard: { least: 3, most: 3, ways: 2 } }`: 300 seeds, every map 3 hard, each 2+ ways.
- T3-map-rules: (1) answered by HP (core map.test.ts "stands there though it is never drawn elsewhere (weight 0)");
  (3) this; (4) HP's caseRows, follows, dealt: "entered". (2) rest-or-study: not built (see the report).

## Item 6: done

- Reproduced on the fixture plan (now 3 hard a floor), 100 Hard seeds, t2, planned vs random (scratch
  yard-hr-scratch/a/routegain/{gain,own}.ts): default table: planned 0% / random 32% (as they are). Under the plan's own
  census rates (as `--policy` would pass): as they are 8% / 32% (-24 [-33.3, -14.7]); swing 9: 0% / 2% (-2 [-4.8, 0.8]).
- Fix (packages/sim/src/policy.ts): `passedCost` (the enemies a kind's cases' passed flags add to the act's boss, each
  priced by its moves' hits over the census's fight length), `passingFeatures` (eliteCost and the death it adds on the
  boss loss quantiles), scored at the step that walks past; nothing added where no flag is read (maps planned as before).
- After, own rates: as they are 79% / 32% (+47 [36.8, 57.2]); swing 9: 13% / 2% (+11 [4.2, 17.8]). Default table, as
  they are: 36% / 32% (+4 [-6.4, 14.4]): the noir table's elite risk is not this game's; the band's command passes the
  game's own policy.
- With swing 12 every run loses at the gate (0/0) and "HP the last fight starts with" reads the planner worse (31.9 vs
  43.5): it pays HP in hard fights to keep the gate small, which that measure does not see. Not changed: RunRow is in
  the trace digest (sim trace.ts hashes it), so a last-fight progress field would move the first game's trace.
- Tests: packages/sim/test/route-planner.test.ts (red on the old planner); games/stub-map/test/route-gain.soak.test.ts.

## Items 4, 9, T3-routes-size: done (routes measure)

- Red first: packages/discover/test/routes-seed.test.ts (model labs: share inside its interval at every seed; partners
  [p1] not [p1, z, z]; a deck by size reads 1.0 with the size base; drawGrowsWithDeck on the herd fixture) and
  routes-shape.test.ts (stress keeps a stays-at-0 game's health and refills; foes caged within the windows). All red on
  the old measure, green after.
- 9a: `handFights(i)`: each hand's own quick fights (seedBase + 100000 (i+1)), shared by its with and without arms.
- 9b: a partner's gain held again on `again` (the full fights at seedBase + 50000) before it is taken; none twice.
- T3-routes-size: `drawGrowsWithDeck(game, difficulty)` (the first hand of a fight with the starter and with six more
  of its first card); `earlyFor(build)`: the base plus plain cards up to the deck's size. Results say `sized`.
- Item 4: shape.ts `shaped`: a game whose defining module states `atZero: "stays"` keeps each foe's health under stress
  and gets REFILLS (30) waves of each case's foes, coming as the room clears. Results say `stressBy`. The herd fixture
  needed a `value` (a caged foe worth its health) before its pilot would close the fold with a refill wave waiting:
  what the beast's module must state too.

## Finish

- Trunk merged: nothing new (origin/yard-trunk still 1ef5f9e4e at the end).
- Runs (logs in yard-hr-scratch/a/logs): typecheck clean but delve client; harness 380; brief 84; story 50 (+1
  skipped); dryrun 31; ledger ok; pnpm game four-dollars, stub, stub-map ok; text digest the same; trace 101 items
  identical; routes soak 2; route-gain soak 1. The fast suites run beside another run timed out 5 tests under load; each
  file passed alone.
- Report: harness-HR-a.md.
