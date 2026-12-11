# HR-A: the core for a game not won by killing, a floor's count of a kind, a route's later cost (2026-12-10)

For the owner. You said: "take all of the iterations that I've done on both this and her mark and use that because
ultimately what I want to do is be able to one-shot these roguelikes." What a new game now gets that it did not:

- **A fight won without a kill.** A game can say its foes are not beaten when their bar runs out: they stay where they
  are, still showing what they will do, until the game's own rule takes them. A third way off the board stands beside
  killed and fled: caged. Several caged at one press count once, the last cage wins the fight, and the log, the text
  game and the screen say it in the game's own word ("The Toppler is caged."), with the cages still drawn after a save.
- **A card that speaks to the game's own rule**, with a number that can grow with something the game counts, and with
  the foe it was aimed at. Its words on the card come from its data, as every card's do.
- **No card played twice in a turn** where every card is free: a card played stays out of a shuffle until the turn
  ends.
- **The press shown before it is pressed**: the plan of an end of turn says who each of its events is about.
- **How many of a kind a floor holds.** A map can say "three hard rooms a floor, each reachable more than one way", and
  every seed's map holds them; rules no map can meet fail before anyone plays.
- **A route's cost that lands later is planned for.** A hard room walked past that comes back at the gate is now
  counted by the strong player's route planner, so the check that a map's choices matter reads such a map rightly.
- **The growth measure reads a game not won by damage**, and a game whose hand grows with its deck, and it no longer
  moves with the seed more than it says, nor pads a route with a card that adds nothing.
- **The second game's words**: a closed stop said in its own words, a move a held piece stops named with what stops
  it, a foe's first move marked before it moves (once its rules say so).

Not yet for you: a Rest room that offers a rest or a raise, one or the other (the third game writes two rooms under
one word meanwhile). Below.

Branch `yard-hr-a`, cut from the trunk at 1ef5f9e4e. Notes: `harness-HR-a.notes.md`.

## The asks, each answered or not

Answered, with the commit and what a game writes (the commands below close them):

| Ask | Commit | What it is now |
|---|---|---|
| beast T3-caged | f78c0eca1 | `defeatEnemy`/`defeatEnemies(es, uids, "caged")`; `defeated` carries `caged: true` (drawn as a fall); `defeatHow`; `Words.caged`; `EncounterView.caged`; `View.encounter.caged` |
| beast T3-zero-say | f78c0eca1 | `Mechanic.atZero: "stays"` on the defining module; seven places read it (below) |
| beast T3-card-mech | f78c0eca1 | `{ op: "mech", id, ev, n: Amount, target? }` in the card slot; `Mechanic.cardOp { apply, text }`; read by `scales` and the fire census |
| beast T3-card-aim | f78c0eca1 | `cardOp.apply(..., { card, target })`: the card's target while it stands, null for none; `target: { sel: "chosen" }` makes a card aimed |
| beast T3-played-out | f78c0eca1 | `Tuning.playedStaysOut: true` |
| beast T3-plan-about | f78c0eca1 | `endTurnPlan(...).mech` keeps `about` |
| beast T3-routes-shape | d6967fb5f | stress refills the room of a game with `atZero: "stays"`; what the module must state is in X4-contract.md |
| beast T3-routes-size | d6967fb5f | `drawGrowsWithDeck`; each deck read against a base of its own size |
| beast T3-map-rules | 97f4159dd | (1) HP's fix holds (a weight-0 kind stands only on its `through` row: core map.test.ts); (3) `MapRules.counts`; (4) HP's `caseRows`, `follows`, `dealt: "entered"`. (2) not built |
| delve T5-chassis-words-r6 | 7c8d0c516 | "is gone: its fight is already won"; "Blow does nothing now: you have the shield that takes the King's first blow" |
| delve T5-moves-first-turn | 7c8d0c516 | `Content.firstMoveShown: true`; delve's lane sets it with its own test (below) |
| delve T3-lock-sandbox | fd72a3717 | the lock folder's `fast-cores`; a sandbox reads it or refuses naming YARD_LOCK_SLOTS |
| delve T3-filler-partners | d6967fb5f | each hand on fights of its own and pooled (HP's pooled hands and `pool-fed` verdict stand: filler is the pool's own cards on purpose) |

Not answered:

- **beast T3-map-rules (2), a stop of rest or study, one or the other.** It needs a stop that waits on the player's
  choice before the next travel: a new board state on the map, its two actions, the planner's score for it, and a
  screen for it in the shell. The third game's stand-in holds (two kinds under one word, `rest` and `page`), and its
  third round may settle the Rest room another way. Left for the next unit; the ask stays open.
- **delve T3-greedy-turn** (the sim's greedy player on a one-action turn): in my packages but not in my list; not done.
- **beast T3-hand-fan**: the shell's (another builder's).
- **delve LN70-holder**: HQ's.

## Built with no ask

- A floor's count of a kind (harness-HP.md, "Not built"): `MapRules.counts: { <kind>: { least?, most?, ways? } }`.
- The route planner counts what a route walks past (harness-HP.md, "Not built").
- The routes measure's share of hands on each hand's own fights, and a partner taken only on a gain that holds on
  fresh fights (harness-HP-check.md, "Still not held").

## Item by item

### 1, 2, 3, and T3-played-out, T3-plan-about: a fight not won by killing

The data first (notes, "The data shapes"): the first game's client is compiled against core's events with tables
that name every event kind and two functions typed `"killed" | "fled"`; a new event kind or a widened `how` fails its
typecheck, and the client is not ours. So a cage rides the `defeated` event as `{ how: "killed", caged: true }`, as
HP's row scene rode the `day` event, and `defeatHow` reads the three ways back.

Where a foe at 0 was taken as gone, each now reads `atZero` (item 2's list): core `settle`; the legal targets
(`playActionsOf` through `aimable`); `cannotPlay`'s refusal; the observation's "if cleared" probe, which set every
foe's health to 0 and settled (now `defeatEnemies`); the simple bot's weakest target (sim bot.ts); the turn search's
`killCanWin` (sim turn-search.ts); the fight log's lethal reading (sim fight-log.ts); the routes measure's stress
(discover shape.ts). Read and right as they are: the search's leaf (a foe at 0 still standing costs `enemyAlive`; the
module's `value` prices its removal), the lab's damage count (an `hp` event; a foe at 0 loses no more), the text game.

Proved on the herd fixture, `packages/sim/test/contract/herd.ts`, by `herd.test.ts` (12 tests, all red before):
a foe struck to 0 stays, at 0, shows its intent, no card can aim at it, and a game that states nothing removes it as
before; the fold closes on every foe at 0 as one batch, told in the game's word, the last cage winning at every tier,
each caged foe reaching a defeat trigger once; a batch never takes the wave its clearing brings in; the observation
and the text game keep the caged; a card's rope grows with the cards played before it, its words rendered from data
("Throw 1 rope, plus 1 for each card you played this turn."); an aimed card needs a target and the module hears whom,
a card aimed at no one hears nobody; one card fires both modules' parts, and the risk module's write to the defining
module is stopped (L62); a card played this turn stays out of a mid-turn shuffle; the plan's events name each foe.

### 4, 9, and T3-routes-size: the routes measure

- **A game not won by damage.** Under the measure's stress a game whose defining module states `atZero: "stays"`
  keeps each foe's own health and its rooms fill again with each case's own foes as they are cleared, 30 times; any
  other game's foes take ten times their health as before. On the herd fixture under stress, foes are caged and more
  walk in inside the windows the measure reads; under the old stress none reached 0 by turn 9
  (`packages/discover/test/routes-shape.test.ts`, red before). What the game's module must state is in
  `docs/yard/harness/X4-contract.md`, "What the routes measure needs of such a game".
- **A hand that grows with the deck.** The measure reads a fight's first hand with the starter and with six cards more;
  where it grows, each deck is read against the base plus plain cards up to its own size. On a model where every card
  deals 1 and nothing grows, a deck read 1.31 before and 1.0 now.
- **The share of hands by the seed** (63% and 24% at two seeds on HP's check): every hand was read on the same quick
  fights, whose luck the interval did not count. Each hand now has fights of its own. On a model whose luck is the
  fights' alone, the old measure read 24 of 24 hands at a seed (an interval from 90%) where the truth is a half; now the
  share holds a half inside its interval at every seed.
- **A padded partner** (about half of seeds on HP's check): the best of several noisy gains was picked and judged on
  the same fights. A partner is now taken only once its gain holds on fights it was not picked on, and never twice. On
  a model with one true partner and one that only seems to feed on the measure's own fights, the old search named
  `p1, z, z`; now `p1`.

Proved by `packages/discover/test/routes-seed.test.ts` (5) and `routes-shape.test.ts` (2), red on the old measure.

### 5: a count of a kind on a floor

`MapRules.counts: Record<kind, { least?, most?, ways? }>` (`ways`: routes from the start into each such stop). The
generator draws kinds by weight as before, then meets each count where the spacing lets the kind stand: a stop reached
by too few ways becomes another kind, one too many becomes another kind, and one too few is placed on a plain fight
first, never on another counted kind's stop. Only a game that sets counts draws the extra rolls, so no other map
moves. `mapFaults` names a map that misses a count; `content.map-made` fails rules no map can meet (each map's own
fault) and names, before any map is made, a count of a kind the map does not name or a least above its most. The
fixture plan now holds three hard fights a floor, each reached by two or more ways, on all of 300 seeds
(`games/stub-map/test/counts.test.ts`, red before).

### 6: a route's later cost

The planner (`packages/sim/src/policy.ts` `routeFeatures`) now carries what a route walks past: for each stop a step
leaves behind, the enemies its case's `passed` flag adds to the act's boss (a slot of the boss, or of its waves, held
by the flag), each priced by its moves' hits over the census's fight length, on the mean over the kind's cases; scored
where it is walked past as an elite's risk is (its cost, and the death it adds on the boss's loss quantiles). A map
whose stops set no flag a boss reads is planned as before.

On the fixture plan, 100 Hard seeds, the reference player (t2) under the plan's own census rates, as the band's
command passes the game's run policy, planned against random, paired by seed:

| The plan | Before | After |
|---|---|---|
| Fights as they are | 8% / 32% won, -24.0 [-33.3, -14.7] | 79% / 32%, +47.0 [36.8, 57.2] |
| Fights that hurt (the dummy's Swing at 9) | 0% / 2%, -2.0 [-4.8, 0.8] | 13% / 2%, +11.0 [4.2, 17.8] |

`content.route-gain` reads both as a map whose choices matter now; before, both failed. Under the first game's table
(the default `--policy`) the plan as it is reads 36% / 32% (+4.0 [-6.4, 14.4]): that table's elite risk is the first
game's, not this one's. At a Swing of 12 every run loses at the gate (0% / 0%), and "the health the last fight starts
with" reads the planner worse (31.9 against 43.5): it pays health in hard fights to keep the gate small, which that
reading does not see. Not changed: the sim's run record is in the trace's digest, so a reading of the last fight's
progress there would move the first game's trace. Held by `packages/sim/test/route-planner.test.ts` (red on the old
planner) and `games/stub-map/test/route-gain.soak.test.ts` (the swing-9 row, on the band's own measure).

### 7: the second game's words

- A lead gone because its fight was already won: "its ${fight} is already ${passed}" in the game's words. Her Mark's
  line is the same ("its case is already closed"); the second game's reads "its fight is already won".
- A move a held piece stops (an `if` on a flag the run holds whose branch taken does nothing): `IntentView.heldBy`, the
  flag's meaning as a clause, and the text game names the move and what stops it ("Blow does nothing now: you have the
  shield that takes the King's first blow"), never the move quoted whole. No Her Mark intent is gated that way.
- A foe's first move before it moves: `Content.firstMoveShown` (a game says its rules open a repeating foe on its
  first move), and the moves line marks it though the intent is unread; once the foe has moved, unread is unmarked.
  A statement and not a default: the second game's own test (`games/delve/test/course.test.ts` line 377) pins the old
  line on its unlit opening, and its lane sets both together.

Proved by `packages/protocol/test/chassis-words.test.ts` and `moves-order.test.ts` (red before).

### 8: the lock in a sandbox

`countFastCores(read, dir, every)`: a process that reads the machine's performance cores writes them into the lock's
folder (`fast-cores`); one whose `sysctl` is refused reads that, and with none refuses with a line naming
YARD_LOCK_SLOTS, never every core. A Mac with no performance levels ("unknown oid") counts every core as before.
`packages/lock/test/cores.test.ts` (4, red before). The machine's folder holds `fast-cores` 12 now.

## What the third game's T4 and A1 write

T4, in the pen and dare modules and the content (the worked example: `yard/packages/sim/test/contract/herd.ts`):

1. On `pen`: `atZero: "stays"`. A thing at its nerve then stays, at 0, for the press.
2. In the press (`hooks.turnEnd`): `emitMech(es, "pen", "shut", n, say, { foe })` for each thing caught, then one
   `defeatEnemies(es, cell, "caged")` for the whole cell (one settle; the last cell wins the fight with `secondWay:
   false`). The ran, burst and locked events carry `about: { foe }` too, so `endTurnPlan` shows them before the press.
3. In the content's words: `caged: "is caged"` (or the game's own phrase after a thing's name).
4. Cards: `{ op: "mech", id: "pen", ev: "bars", n: 3 }`; a count from core: `n: { base: 0, per: 1, of: { count:
   "playedThisTurn" } }`; every aimed card `{ op: "mech", id: "pen", ev: "aimed", n: 0, target: { sel: "chosen" } }`;
   a dare `{ op: "mech", id: "dare", ev: "bet", n: 2 }` beside a pen part on the same card.
5. On `pen` and `dare`: `cardOp: { apply(es, s, ev, n, { card, target }), text(ev, n, said) }` (`said((k) => k === 1 ?
   "bar" : "bars")` words the amount); `scales` for every card whose operations core cannot read; `value` pricing a
   caught cell (without it the lab's pilot and the searching player never shut the door with more walking in).
6. Fright, a scare and the pot's lure lower health through the chassis (`damage` operations, `loseHp`), never `hp`
   written directly, so the routes measure counts them.
7. In the content's tuning: `playedStaysOut: true`.

A1, in the map's rules (the worked example: `yard/games/stub-map/content/plan.ts`): `counts: { hard: { least: 3, most:
3, ways: 2 } }` beside its `passed` flags (each hard case's) and the gate's slots held by them (`EnemySlot.ifFlag`).
Then `pnpm sim:route-gain --game beast --hard --policy <the game's run policy>` at A6 reads its routes with the
planner that counts them.

## For the checker: lines in files this unit does not own

- `harness/checks/mechanic/scales.check.ts` line 31: a card whose face holds a `mech` operation is module data too:
  `.filter((c) => moduleData(c))` with `import { moduleData } from "../../../packages/discover/src/scalers.ts"`, in
  place of `c.type !== "junk" && c.mech !== undefined`.
- The second game's lane (not this unit): `firstMoveShown: true` in `games/delve/content/index.ts`'s content, with
  `games/delve/test/course.test.ts` line 377's unlit case changed to the first move marked on the opening turn.
- The shell or the template (T7's): `observation.screen.caged` lists the caged to draw from a save; `beats.tsx` already
  maps a cage to a fall.

## The commands, on the trunk after the merge

From the trunk checkout's `yard/` folder. Each is safe to run twice.

1. `git fetch origin`, then `git merge --no-ff origin/yard-hr-a`.
2. The answers:
   - `pnpm yard ask --game beast --answer T3-caged --by harness --how "defeatEnemy and defeatEnemies(es, uids, 'caged'): a batch removed before one settle, its wave after it, the last cage winning at every tier; the defeated event carries caged: true (drawn as a fall), defeatHow reads it; Words.caged, EncounterView.caged, View.encounter.caged (core engine/encounter.ts, events.ts; worked example packages/sim/test/contract/herd.ts; HR-A f78c0eca1)"`
   - `pnpm yard ask --game beast --answer T3-zero-say --by harness --how "Mechanic.atZero: 'stays' on the defining module: a foe at 0 stays, shows its intent, is aimed at by nothing, until defeatEnemies; settle, the legal targets, cannotPlay, the if-cleared probe, the simple bot, the turn search and the fight log read it (docs/yard/harness/X4-contract.md; HR-A f78c0eca1)"`
   - `pnpm yard ask --game beast --answer T3-card-mech --by harness --how "{ op: 'mech', id, ev, n: Amount, target? } in the card slot, done by Mechanic.cardOp.apply(es, s, ev, n, { card, target }) and worded by cardOp.text(ev, n, said); a risk module's under L62; read by scales (moduleData) and the fire census (X4-contract.md; HR-A f78c0eca1)"`
   - `pnpm yard ask --game beast --answer T3-card-aim --by harness --how "cardOp.apply hears the card's target while it stands (null for a card aimed at no one); target: { sel: 'chosen' } on the operation makes a card aimed and does nothing once its target is gone (HR-A f78c0eca1)"`
   - `pnpm yard ask --game beast --answer T3-played-out --by harness --how "Tuning.playedStaysOut: true: a card played this turn stays in the discard pile through a mid-turn shuffle until the turn ends (core engine/zones.ts; HR-A f78c0eca1)"`
   - `pnpm yard ask --game beast --answer T3-plan-about --by harness --how "endTurnPlan's mech events keep about, as the log's do (core plan.ts; HR-A f78c0eca1)"`
   - `pnpm yard ask --game beast --answer T3-routes-shape --by harness --how "under stress a game with atZero: 'stays' keeps each foe's health and refills each room 30 times as it clears (discover shape.ts); the module states atZero, lowers health through damage or loseHp, and states value and scales (X4-contract.md, What the routes measure needs; HR-A d6967fb5f)"`
   - `pnpm yard ask --game beast --answer T3-routes-size --by harness --how "drawGrowsWithDeck reads a fight's first hand at the starter and six cards more; where it grows each deck is read against a base of its own size (discover routes.ts; HR-A d6967fb5f)"`
   - `pnpm yard ask --game delve --answer T5-chassis-words-r6 --by harness --how "a lead gone for a fight won says the game's words (its fight is already won); a move a held piece stops is named with what stops it, IntentView.heldBy (protocol narrate.ts, text.ts; core plan.ts; HR-A 7c8d0c516)"`
   - `pnpm yard ask --game delve --answer T5-moves-first-turn --by harness --how "Content.firstMoveShown: true marks a repeating foe's first move before it moves, unread or not; delve's lane sets it with course.test.ts's unlit case (core observe.ts movesOf; HR-A 7c8d0c516)"`
   - `pnpm yard ask --game delve --answer T3-lock-sandbox --by harness --how "the lock writes the fast cores it reads into its folder (fast-cores); a sandbox that cannot run sysctl reads them, or refuses naming YARD_LOCK_SLOTS (packages/lock/src/index.ts countFastCores; HR-A fd72a3717)"`
   - `pnpm yard ask --game delve --answer T3-filler-partners --by harness --how "filler stays the pool's own cards on purpose (a scaler they start is pool-fed: it asks nothing of a deck); the verdict no longer turns on one draw: hands pooled (HP) and each hand on fights of its own (discover routes.ts; HR-A d6967fb5f)"`
3. `pnpm game --workers 2` (the first game), then `pnpm yard advance --game beast` and `pnpm yard advance --game delve`.

## Runs at the end

From `yard/`, at the head with the trunk merged (9d1be62f7: its 33 commits since the base, Her Mark's Act 2 wave b among
them; one conflict, `observe.ts`'s enemy view, kept both sides: the trunk's traits and this unit's first move), one at a
time at 2 workers, `TMPDIR` in the unit's scratch. Every gate below ran before the merge too, with the same results. The
machine's load stood between 18 and 44 (other sessions). Logs: `yard-hr-scratch/a/logs/`.

| Command | Result |
|---|---|
| `pnpm typecheck` | every project clean but `games/delve/client` and its test (the trunk's own `table.tsx`, 8 errors there, none elsewhere) |
| `vitest --config harness/test/vitest.config.ts` | 380 passed |
| `vitest --config harness/brief/test/vitest.config.ts` | 84 passed |
| `vitest --config harness/checks/story/test/vitest.config.ts` | 50 passed, 1 skipped |
| `vitest --config harness/test/dryrun/vitest.config.ts` | 31 passed (465 s) |
| `pnpm yard ledger check` | ok (no row added or changed: no new check) |
| `pnpm game --workers 2 --game four-dollars` | ok in 380 s (fast tests 4,341 passed, 22 skipped) |
| `pnpm game --workers 2 --game stub`, `--game stub-map` | ok in 307 s and 279 s |
| `node packages/sim/bin/text-digest.ts --sample --workers 2 --against packages/sim/test/text/digest.txt` | the same text |
| `node packages/sim/bin/trace.ts --workers 2 --game four-dollars` | 101 items, 0 differ, identical (1,241 s) |
| The fast suites of the packages touched (core, protocol, sim, discover, players, lock, stub-map), run once beside another run | 1,302 passed; 5 timed out under load (two protocol truth files, sim bench and game-arg), each passed run alone (30 of 30) |
| `games/stub-map/test/route-gain.soak.test.ts` | passed (the swing-9 row) |
| `packages/discover/test/routes.soak.test.ts` (lab-soak) | 2 passed: the planted Demon Form still reads self-starting |
