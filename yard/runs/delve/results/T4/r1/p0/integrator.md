# T4 r1 p0 integrator: the course and the noise, joined

The lane is `yard-trunk-lanes/gameplay`, branch `yard/delve/T4`, from `f9e5e76e` to `ac68d8bc`. Paths are from the
lane's root.

## Joined

The six units' work is one change, committed a checkpoint a unit, each naming its paths:

| Commit | What |
|---|---|
| `6d410b0c` | fix(yard-core): the event fold reads the game's status table (the defect below) |
| `64f064b0` | the architect's contract: `tsconfig.json`, `bible/plan.ts`, `bible/screens.json`, `mechanics/types.ts`, `x4b.ts`, `course/kinds.ts`, both `tuning.ts` |
| `98a1abeb` | unit work: `course/tiers.ts`, `row.ts`, `work.ts`; `test/work.test.ts`, `row.test.ts`, `helpers/fake-port.ts` |
| `8fa23d8a` | unit course: `course/index.ts`, `port.ts`, `data.ts`, `words.ts`, `forge.ts`, `value.ts`; `test/course.test.ts`, `course-check.test.ts`, `helpers/course-fixture.ts` |
| `8ed91ff4` | unit noise: `noise/index.ts`; `test/noise.test.ts`, `helpers/noise-fixture.ts` |
| `a1e1997e` | unit pack: `content/*.ts`; `test/pack.test.ts`, `game.test.ts`, `pair.test.ts`, `kit.test.ts`, `promises.test.ts`, `game.soak.test.ts` |
| `81420079` | unit forks: `players/*.ts`, `bible/forks.json`, `test/forks.test.ts` |
| `ac68d8bc` | unit docs: `docs/yard/delve/mechanic/synthesis.md`, `synthesis/sim.ts` |

No unit's work broke the loop. The only failures at the join were unit pack's four regression tests for core's fold.

## What I changed at the join

- **Core's event fold (defect, fixed).** `foldEvents` and `foldEventsUntilLast` (`yard/packages/core/src/view.ts`)
  gave the player at a fight's start, and each foe that comes in, the classic four statuses. The engine gives them the
  game's table. So delve (`rise`, `ravenous`) failed Tier 0's deep check at every fight's start after the first and
  at every arrival. The fold now takes a `StatusTable` (the classic four when none is given). `sim/src/bot.ts`
  `tier0Step` and core's two example runners pass `statusTableOf(game)`. Regression tests: a new test in
  `yard/packages/protocol/test/view.test.ts`, and delve's two fold tests in `game.test.ts`, which now pass the table.
  All five fail with the fix taken out, and pass with it. The first game's statuses are the classic four, so its play
  and traces do not move.
- **Promise 18's hit part** had no named example (unit docs' open 2). `course.test.ts` now has one. A wall hit past
  its health lies flat and keeps its block. The rest of the hit meets Guard, and the next hit passes the flat wall.
- **`mechanics/types.ts`**: `Told.due` is the first turn an arrival may come in, as unit noise built it.
- **`bible/forks.json`**:
  - Fork `course-length` loses arm `three-four-five`. On the Salt and the Hall it is `four-four-five`, and the Fell's
    length is `fell-turn`'s. It gains a `waits` line, because its budget-turn share reads digs. 26 arms now.
  - Fork `spike-bill`'s words now match the runner: a quarter of full health healed between fights (`sim.ts`
    `playAct`), and six decks.
- **The synthesis**:
  - 16.2's proofs for promises 4 and 19 now say what can be laid (unit work's words). Promise 18's row names
    `course.test` for the hit.
  - 16.4 has 26 arms, and `course-length`'s row matches the file.

## Checks

- `tsc -p games/delve`, `packages/core` and `packages/sim`: clean.
- Delve's fast tests: 13 files, 188 passed, 10 todo (each todo named by its `WAITS` entry or its reason).
- `pnpm yard check --stage T4 --game delve` at `ac68d8bc`: `mechanic.contract` **pass** (gate), 7 examined. I deleted
  the verdict file it wrote in the lane.
- `pnpm game --game delve --workers 2`: **ok**. Every step passed. Fast tests: 209 files, 3770 passed, 22 skipped, 10
  todo, in 271.6 s on one worker. The run took 1836 s of wall time, nearly all of it waiting for a slot: sims held all 8
  slots. On the default workers it waited for 7 slots that never came free, so I ran it on 2. Its time says nothing
  against the 120 s budget.
- Delve's soak file (`game.soak.test.ts`, whole runs by t2 and greedy on both difficulties, Tier 0 deep), under one
  slot of the worker lock: 4 of 4 passed, in 1.4 s. Unit pack's two t2 soak failures from the fold are gone.
- Every promise from 1 to 23 is named by a test or a todo (`promises.test.ts`). Every break in 16.3 has a test titled
  `break: ... caught by ...`, and each one fails at its named check.

## Asks filed

- `T4-fold-client` (graphics): `packages/client/src/shared/timeline/timeline.ts` folds without the game's table.
- `T4-fold-scaffold` (harness): `harness/scaffold/client/engine.tsx` (the client delve's T7 copies) and
  `packages/shell/test/bench/engine.tsx` fold without it.

Nothing open in `asks.jsonl` was addressed to gameplay.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The fold takes the status table as an argument with the classic four as its default | Events carry the table's ids (`encounterStarted`, `arrived`); or a required argument | Changing an event's shape changes the first game's traces. A required argument would break the client and the scaffold, which are other lanes' paths. Their fix is asked for. | Make the argument required once the two asks close |
| Drop `course-length`'s `three-four-five` | Add a Fell-at-three arm to `fell-turn` | On its population the arm is `four-four-five` (unit forks' open 3). LN23 (1) asks the Fell at four or five, not three. | Add `"tuning.mech.course.lengths": [3, 5, 6]` as a `fell-turn` arm |
| Reword `spike-bill` to match the runner: heal a quarter of full health; six decks | Change the runner to heal a quarter of what was lost | `sim.ts` `playAct` and 13.4 heal a quarter of full health, and the six decks are every deck the measure reads | Change `playUnit` in `players/forks.ts` |
| Leave core's `rngKeys` without a module builder; the noise keeps its cast key | Add `rngKeys.mech(enc, module, n)` (unit noise's ask 2) | One caller, and the key is stable and tested | Add the builder in core and use it in `noise/index.ts` |
| Do not fix core's Study of no upgrades (below) | Fix it here | The base has it, delve avoids it (no day off), and no user of the first game reaches it | Make `off-duty.ts` end the day at `left <= 0` and refuse a Study of 0 |

## Late notes

As `late-notes.md` stood at my last read: LN1 to LN25 (LN25 came while I worked).

| Row | | How, or why not |
|---|---|---|
| LN1 | taken | Three acts and three places in the plan and the probe pack, joined. |
| LN2 | taken | The joined turn is the course: a row fired left to right, width as the only cost, no energy. |
| LN3 | taken | No block asks for a kind; `course.check` refuses `blocks` by name (its break test passes on the joined lane). |
| LN4 | taken | Dig, build, craft (the forge's menu) and each place's dark are in the joined modules. |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's research. |
| LN7 | taken | I added no player-visible name. |
| LN8 | not mine | The story's run layer: not built in T4; the board stands in. |
| LN9 | not mine | T6's look. |
| LN10 | taken | Width is the face's cost; built things keep their blocks; the forks measure the bench's lines. |
| LN11 | not mine | T1's second round. |
| LN12 | taken | No identifier carries the title or the hook (`story.test.ts` passes). |
| LN13 | not mine | A story draft's shape. |
| LN14 | taken | (3) built things, (4) the forge, (5) the dark of each place: all in the joined modules. |
| LN15 | not mine | A style draft's shape. |
| LN16 | not mine | T6's rulings. |
| LN17 | taken | Core's fold was fixed in core, not worked round in delve. X4b's gaps wait by name. |
| LN18 | not mine | T6. |
| LN19 | taken | The course with the noise billed later, measured on the real module by the forks job. |
| LN20 | taken | Its lines are `fell-turn`'s and `spike-bill`'s directions in `forks.json`. |
| LN21 | taken | Nothing waits on the owner; each choice above says how to overrule it. |
| LN22 | not mine | Painting ahead is G1's and G3's. |
| LN23 | taken | (1) to (3) are forks `fell-turn`, `fell-light` and `spike-bill`. (4) and (5) are in the synthesis, with 16.2 and 16.4 corrected at the join. |
| LN24 | taken | Built on the contract as it stands. X4b's members are in `x4b`, waiting examples are todos named by `WAITS`, and each fork that reads digs says so, `course-length` included. |
| LN25 | not mine | The client's reader hooks (`Engine.marks`, `Engine.opening`) are T7's. |

## Done

- Joined the six units in the architect's order, with a checkpoint commit for each, and fixed core's event fold with
  regression tests.
- Closed the units' requests to the integrator: promise 18's hit example, the `Told.due` words, `forks.json`'s
  redundant arm, missing wait and two wordings, and the synthesis's proofs and fork table.
- Ran the gate (pass), the whole-game loop and delve's soak.

## Open, worst first

1. **X4b is not on the trunk or in the lane.** Until it lands: the reference player never digs (no `value`); the
   forge's `apply` throws (`hub`, `raiseTier`); a shy or stoned foe still acts (`hesitate`); an arrival comes in at its
   content's health (`Arrival.hp`); cards show no words (`cardText`, `tell`); the fight screen shows energy; runs start
   bare (`starterTier`). Each waits by its todo. Wire it by the five steps at the top of `mechanics/x4b.ts`.
2. **Fork `dig-price` writes waiting chunk files.** T5's job keeps a chunk file that parses as done. Run `dig-price`
   only after X4b lands, or delete its five chunk files first.
3. **The engine's leaf values a tier at about 2 HP** (unit forks' open 5). `fell-turn`'s (a) read 7.8% at one seed,
   against round 1's line of 44.8% under the simulation's leaf. T5 judges it.
4. **No run clears the Fell** while runs start bare and the player never digs.
5. **Dew waits** (promise 17): no chassis operation mends an enemy.
6. **A call (`summon`) comes in during the foes' turn**, where `sim.ts` brings it in at the next turn's start.
7. **The Work stops at the killing blow**, and Temper raises only edges to its right, where `sim.ts` did otherwise
   (unit work's opens 1 and 2). Fork readings of `won-fight` and the edge deck differ from section 13 for that alone.
8. **The run layer is not built.** The probe pack rides the chassis's board.
9. The two fold asks above.
10. Pre-existing, in core: a Study with `studyUpgrades` 0 decrements `left` below 0 and never ends the day
    (`packages/core/src/run/off-duty.ts`).
