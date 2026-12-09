# T4 r1 p0 architect: the course and the noise in text

The lane is `yard-trunk-lanes/gameplay` at `f9e5e76e` (branch `yard/delve/T4`). Every path below is from that
folder's root. Nothing is committed: the integrator commits.

The specification is `docs/yard/delve/mechanic/synthesis.md` (round 2) as LN23 and LN24 read it. Its executable
reference is `docs/yard/delve/mechanic/synthesis/sim.ts`: where the document's words leave a case open, a unit follows
`sim.ts` and says so. The contract is `docs/yard/harness/X4-contract.md` plus what harness unit X4b adds (below).

## What I wrote: the contract

| Path | What it is |
|---|---|
| `yard/games/delve/tsconfig.json` | Now includes `bible/`, `mechanics/` and `players/` (recipe step 1), so `pnpm game` typechecks the plan, the modules and the forks runner. |
| `yard/games/delve/bible/plan.ts` | The plan as data: `mechanics: { defining: "course", risk: "noise" }`, five growth systems, the four archetypes, the hub's four places, the 23 promises (`PROMISES`, promise N is index N-1), and counts (acts 3, places 3, people 10 and bosses 3 read from `bible/story.ts`, archetypes 4, spikes 4, a seam a fight, promises 23). No count of the pool: that is A3's, and the harness's content plan is the target `content.counts`. |
| `yard/games/delve/bible/screens.json` | It was missing. 32 marks from section 9 of the story synthesis: Spire's 15 against `yard/harness/reference/parity.json`, the founder's 17 against `docs/yard/delve/research/parity.json`, each with its mark and its reason. Read through `harness/reference/parity.ts`: no line unmarked, no mark stray. |
| `yard/games/delve/bible/forks.json` | Nine forks, 27 arms, and the job that measures them. It parses through `harness/jobs/T5.job.ts` `forksJob` and `harness/cmd/job.ts` `parseSpec`, and prints its bill. |
| `yard/games/delve/mechanics/types.ts` | Every shape the units share: places and tiers; a card's course data and the op vocabulary; a case's and an enemy's data; hit flags; the course's state and run state; the row and its view; the Work's port, rules and signature; the public events of both modules; the noise's state and run state; both tunings. |
| `yard/games/delve/mechanics/x4b.ts` | The seam with X4b: its member types mirrored, the verbs it adds as stand-ins, `WithMech<T>`, `DelveTuning`, and `WAITS` (the words every waiting example is named by). |
| `yard/games/delve/mechanics/course/kinds.ts` | The twenty card kinds of section 3 in the op vocabulary at draft numbers, `STARTER`, and `cardDefOf(key)`, the card definition each makes (`delve_<key>`, both faces cost its width, `mech.course` its data). |
| `yard/games/delve/mechanics/course/tuning.ts`, `mechanics/noise/tuning.ts` | Each module's numbers and switches at draft numbers, and its reader (`courseTuning(game)`, `noiseTuning(game)`). |
| Stubs with fixed signatures | `mechanics/course/{tiers,row,work,index}.ts` and `mechanics/noise/index.ts`. Each body throws "not built (T4 unit ...)". The owning unit replaces the body and keeps the exports. |

`tsc -p games/delve` is green, and delve's 8 existing tests pass. The gate fails as it must: the pack is still the
scaffold's, so its rules give the first game's `case`.

## The shapes, in short

- **Data on content, parsed at the boundary.** A card's course data is `mech.course` on its definition, a case's place
  and seam are `mech.course` on the case, the kind the noise sends is `mech.noise` on the case, and a night thing is
  `mech.course` on the enemy (X4b's `MechData`). The module parses it as JSON, and its `check` reports what does not
  parse. The authoring types allow only what the rules allow: `Where` is `"next" | "right"`, and a spike has no `top`.
  So a planted break written as JSON (`at: "prev"`, `top: 3`, a case's `blocks`) is a check fault, and one written in
  TypeScript does not compile.
- **Width is the face's cost**, the same on both faces (section 11). A spike's width on the course is the tuning's
  `spikeWidth`.
- **The material is the instance tier**: 0 bare, 1 slate, 2 bluesilver, 3 salt-iron, 4 roots-metal. `Tuning.topTier`
  is 4. The starter is slate through X4b's `Tuning.starterTier` 1.
- **The Work is one pure function** (`WorkFn`): `(c: CourseState, row: LaidCard[], port: WorkPort, r: WorkRules)`. It
  reads and writes the fight only through the port. The course module gives the real port over core's verbs, and the
  work unit's tests give a fake one. This lets the Work and the module be built side by side.
- **The row** is the end-turn payload: `uid@block` pairs from block 0, left to right. "" lays nothing. Example:
  `"12@0,15@1"`. Its rules are pure functions of a `RowView`.
- **Events.** The course emits `COURSE_EVENTS`, and the noise hears only `dug` and `rang`. Struck Lode's ring is its
  loose ore falling: `rang` 1. It is `quiet` under a Muffle to its left, and `quiet` while `lodeHeard` is false.
- **Switches live in the content's tuning**, under `content.tuning.mech.course` and `content.tuning.mech.noise`. The
  pack states every key. Core's override and variant machinery then reaches each one by path: `--tuning
  mech.course.firstHand=1`, or `"tuning.mech.course.firstHand": 1` in a variant file. So a fork kept open becomes a
  variant by copying its arm's `sets`. Core's `Tuning` has no `mech` field yet, so `DelveTuning` adds it by
  intersection in the seam file. Core is not touched.

## X4b: built now, landing later (LN24)

Harness unit X4b is nearly done on branch `yard-x4b` (`d6979e9f`). It adds the following: `Mechanic.value`, `hub`
(`menu`, `apply`, `HubOffer`), `cardText(game, def, tier)`, `tell(ev, words)`, `enemyOp` with the op
`{ op: "mech", id, ev, n }`, core's `hesitate(es, uid)` and `raiseTier(sim, uid)`, `Arrival.hp`, `mech?` on cards,
cases and enemies, `Tuning.starterTier`, a case with no step, and a fight screen with no energy when
`economy.energy` is 0.

It is not on the trunk, so it is not in this lane. Delve is written to its exact names now:

- Each module exports `course`/`noise` (the `Mechanic`) and a separate `x4b: X4bMembers` object, which holds its
  `value`, `cardText`, `hub`, `enemyOp` and `tell`.
- `x4b.ts` mirrors the types. Its `hesitate` does nothing and returns false. Its `raiseTier` throws. Its `arrive` calls
  `addEnemy` without `hp`.
- An example that needs X4b is an `it.todo` named by its `WAITS` entry, for example
  `it.todo(\`promise 23: four ore raise a slate Pick to bluesilver (${WAITS.hub})\`)`. Nothing is worked round by hand:
  no unit sets `intent.hesitate` or casts `maxHp`.
- The header of `x4b.ts` lists the five steps that wire it once X4b is merged into the lane. One file shrinks to
  re-exports, and two spreads are added.

## The units

Six units. No two share a path. Each unit may write only its own paths.

The contract files are nobody's to edit: `types.ts`, `x4b.ts`, `kinds.ts`, the two `tuning.ts` files, `plan.ts`,
`screens.json` and `tsconfig.json`. A unit that finds the contract wrong says exactly what change it needs in its
`left` or `claims`, and works to the contract as written. The integrator makes contract changes.

Rules for every unit:

- Name each promise's example `promise N: ...` in a test title, and each deliberate break `break: ... caught by ...`.
- Write an example as a function of the thing it tests, such as `promise18(w: WorkFn)`. Then the break's test runs the
  same example on a planted copy and expects it to fail. This is how "every deliberate break caught" is shown.
- Tests that `pnpm game` runs stay fast. Its budget is `loop.game` in `targets.ts`. Anything that plays more than a
  handful of fights goes in a `*.soak.test.ts` file.
- Dev seeds only.
- Check every new player-visible name against research.md's "Belongs to one game" list (LN7). No key may carry a word
  of the title (`test/story.test.ts`, LN12).
- `pnpm yard check` run in the lane writes `yard/runs/delve/verdicts/T4.json` into the lane's checkout. That is the run
  folder's path, not the lane's. Do not keep it.

### Unit 1: work, the pure Work, the ladder and the row

Paths:

- `yard/games/delve/mechanics/course/tiers.ts`
- `yard/games/delve/mechanics/course/row.ts`
- `yard/games/delve/mechanics/course/work.ts`
- `yard/games/delve/test/work.test.ts`
- `yard/games/delve/test/row.test.ts`
- `yard/games/delve/test/helpers/fake-port.ts`

Build the stubs' bodies. Keep their signatures.

- `tiers.ts`: M and D by tier from the tuning (2.7), plus `magnitudePast` and `digPast` a tier past roots-metal with no
  top. `reachesSeam` holds 2.9: a card digs when its tier is no more than `digReach` below the seam's metal.
- `row.ts`: the grammar, `rowProblem`, `grown` and `rowName` as their comments say. `grown` returns distinct rows: two
  copies of one card at one tier on one block grow one row. Lay a card's width only on touching free blocks inside the
  course.
- `work.ts`: `work`, `lit`, `freeBlocks`, `faceOf`. The rules are 2.3 to 2.10 and section 3. Follow `sim.ts` where the
  words leave a case open, and say where you did:
  - Fire left to right. A card fires at its instance tier plus every `tier` it got from the left this Work, plus a
    Temper's `edgeTier` for an edge, plus `litTier` for each hit on a lit foe.
  - `next` is the block after the card's last block. Nothing there means nothing happens, and `fired` is not called.
  - `twice` means the whole card happens twice in its block. Before a spike, it grows twice.
  - A `stands` or `spike` card is built when the Work reaches it. Call `port.built`, push a `Built`, and it fires as
    built. A wall fired twice in the Work it is built stands, then mends.
  - A flat wall stands again with its mend at its next fire.
  - A card whose last block is the face digs `digs` x D, up to the ore left, in place of its ops, when it reaches the
    seam. That emits `dug`, or `quiet` under a Muffle to its left. While Struck Lode stands, each seam ore also hits per
    `oreHits`.
  - A thing built on the last block covers the face (`faceOf` is null).
  - `topple` throws down every wall to its left (`port.toppled`) and frees their blocks.
  - `widen` raises `len` up to the cap, and the face moves.
  - A used-up card calls `port.usedUp` after it fires.
  - A spike adds `grows` a fire and rings `rang` 1. Struck Lode's ring is its loose ore (`c.loose`): `rang`, or `quiet`
    under a Muffle or with `lodeHeard` false.
  - `lampFree` on the Fell: a Lampstone built this Work ends the Work beside the course (`at` -1, `width` 0). It still
    lights.
  - `wallFlat` "open": follow `sim.ts`'s `wallOpen` for a card laid over a flat wall.
  - Stop when `port.over()`. Call `port.fired` once a fire, in block order.

Promises, on the fake port: 1, 3, 4, 5, 7 (a slate Pick on the Fell's face digs, a bare one hits, a prop moves the
face), 12 (each spike for 40 Works reads 40; Swing Through before it adds 2; a ring every Work), 18 (the Work's part,
and Topple frees the block), 19 (no card digs while something stands on the last block; after a Topple the next Pick
there digs), 22. The row tests hold promise 2's width part (a Mattock refused without two touching free blocks) and 19's
laying part.

Breaks to make and show caught:

- a card whose `next` reaches left: caught by promise 1's order example
- a flat wall that leaves the course: caught by promise 18
- a dig through a wall on the face: caught by promise 19
- Temper stopping at three: caught by promise 12

### Unit 2: course, the module over the fight

Paths:

- `yard/games/delve/mechanics/course/index.ts`
- `yard/games/delve/mechanics/course/port.ts`
- `yard/games/delve/mechanics/course/data.ts`
- `yard/games/delve/mechanics/course/words.ts`
- `yard/games/delve/mechanics/course/forge.ts`
- `yard/games/delve/mechanics/course/value.ts`
- `yard/games/delve/test/course.test.ts`
- `yard/games/delve/test/course-check.test.ts`
- `yard/games/delve/test/helpers/course-fixture.ts`

`index.ts` exports `course: Mechanic` (6.1, with the contract's names) and `x4b: X4bMembers`.

- `data.ts`:
  - Parse `mech.course` on cards, cases and enemies. Unknown fields are refused, and `blocks` is refused by name (LN3).
  - Refuse a word that points left, and a spike with a `top`, a `when`, no ring, `grows` under 1, or `usedUp`. Refuse
    spike data on a kind that is not a spike, and wall data on a kind that does not stand.
  - Refuse a width (the face's cost) that differs between the two faces, or that is under 1 or over the cap.
  - Build `WorkRules` and the `RowView`. A spike's width in the view is `spikeWidth`, and a card in `dead` is left out
    of the hand.
  - `check(game)` lists the faults.
- `port.ts`: `WorkPort` over core: `dealHit`, `addBlock`, `removeFromHand` + `toExhausted`, `toDiscard`, `emitMech`,
  and `x4b.ts`'s `hesitate`. The front foe is the first standing enemy.
- `index.ts`:
  - `init`: the place from case data; `len` from `lengths`; the seam from the case or from `seamMetal` and `seamOre`;
    `litAlways` when the run holds the case's `litWhen` flag; the first hand (move up to `firstHand` stands/spike cards
    to the top of `es.enc.piles.unseen`, in shuffle order, changing no card).
  - `run`: init `{ ore: 0 }`; close adds `dug + loose`. Under `seamPays` "whole", `dug` counts only for a seam dug out.
  - `turnStart`: rime thaws. On the Fell, a just-in night thing coming in to a standing light shies once. In the Salt,
    unlit night things are Ravenous with `ravenous` stacks of the pack's `ravenous` status, and lit ones are not.
  - `turnEnd`: the payload into `LaidCard`s, then `work`. After it, on the Fell with `fellShy`: when a light is first
    set down, each night thing behind the front that has not shied shies.
  - `endTurn`: `none` is ""; `menu` and `search.seeds` are "" plus `grown(view, [])`; `grow` is `grown(view, row)`;
    `problem` is the grammar plus `rowProblem`; `name` is `rowName`; `cards` are the row's uids.
  - `canPlay` refuses every card.
  - `beforeBlock`: rime flags (`rime`, `rime:N`). Walls first, the nearest the foes first. `batter` x `batter`;
    `reach` passes. At no health a wall lies flat (`flat`), or under `wallFlat` "leaves" it goes to the discard pile.
    Under `wallsFirst` false, Guard takes first: walls take only what passes the player's Block. On the Fell with
    `fellDark` "strike", an unlit foe behind the front returns `block: false`.
  - `draw`: "over" is `len + drawOver`, "fixed" is `drawFixed`. Each keeps the chassis's extra over `tuning.draw`.
  - `intentHidden`: the Fell, unlit, behind the front (not under `fellDark` "none"); the Noon Hall, unlit.
  - `progress`: `dug / seam.start`, at most 1.
  - `observe`, `narrate`, `rules` (6.1's ids, each with its text), `tuning: COURSE_TUNING`, and `writes` naming the
    chassis parts it writes.
- `words.ts`: `cardText` (a card's words at a tier, built from its ops: DESIGN 6.4), `tell`, and the narration lines.
- `forge.ts`: the hub of promise 23. `menu` offers `raise:<uid>` while `ore >= forgeOre` and the card's tier is under
  the place's metal, best first (`sim.ts` `FORGE_ORDER`), and nothing when nothing can be taken. `apply` calls
  `raiseTier` and spends the ore.
- `value.ts`: `value(es, s)` in HP as X4b's contract page sizes it: ore at what the forge turns it into, and what
  stands at what it yields past the leaf. It is checked by behaviour, never by a win rate.
- The `enemyOp` for `rime`.

The fixture game is built in `test/helpers/course-fixture.ts` from `kinds.ts`, the scaffold's economy and a few foes of
its own: a night wolf, a Noonman, a batter foe, a reach foe and a rime foe. It does not import the pack. Its risk
module is none, or a stub.

Promises:

- 2: `canPlay` refuses all. The observation having no energy is `it.todo` (`WAITS.unusedParts`).
- 6, with the forecast matching each.
- 13
- 14, with the twins test: an unread intent is the same hidden pick before and after it is lit.
- 16
- 20
- 21: the shy part is `it.todo` (`WAITS.hesitate`).
- 23: `it.todo` (`WAITS.hub`).
- 1 and 7 through the engine: the order of a turn end's events; ore in `run.mech.course` after the fight, never taken
  back.

Breaks:

- `progress` counting built things: caught by an example where a foe knocks a wall flat
- each of course.check's faults as a JSON plant (left word, top, used-up spike, no ring, `blocks`, too wide)
- `observe` showing an unlit foe's intent: caught by the twins test
- a hit out of the dark that passes a wall, and a Noonman that shies: caught by promise 21
- a first hand of three: caught by promise 20

Your turn-end tests need unit 1's files. Run them once its stubs no longer throw. If they still throw when you finish,
leave the tests in, list them in `left`, and the integrator runs them.

### Unit 3: noise, the risk module

Paths:

- `yard/games/delve/mechanics/noise/index.ts`
- `yard/games/delve/test/noise.test.ts`
- `yard/games/delve/test/helpers/noise-fixture.ts`

`index.ts` exports `noise: Mechanic` (2.10, 6.2, 6.3) and `x4b`.

- `init`: `level0` from the act's count (the same act only); `sends` from the case's `mech.noise`; a tell owed at
  `level0` when it is 1 or more.
- `run`: `{ act, count }`. It starts again at a new act. Close adds the fight's `heard`.
- `turnEnd`: hears the course's `dug` (x `ore` units) and `rang` (x `ring` units). A mark passes every `mark` x `unit`.
  One Work owes one tell at the level `level0 + marks`. On a turn end that won the fight, emit `neverCame` with what was
  told and owed.
- `turnStart` runs before the course's:
  - A told arrival due now comes in through `arrive(es, kind, hp)`, with Rise `hitPerLevel x (level - 1)`. It is just
    in and sits out the foes' turn (L117).
  - An owed tell shows: `told` gets an arrival due at the turn plus a delay between `delay[0]` and `delay[1]`. Draw the
    delay with core's keyed roll (`rng.ts` `rollIndex` under a noise key), as `sim.ts` draws `1 + rng.int(2)`.
- `observe`: rings toward the next mark (no number), the level, what is told, and the next mark's price.
- `check`:
  - The case data parses, and the kind exists.
  - The kind it sends carries no rime, as a flag or as a `mech` op.
  - The pack has the `rise` status.
  - `delay[0]` is at least 1.
- `x4b.value`: minus each told arrival's cost, 0 once the fight is won. `x4b.tell`: "Something stirs past the light."
- `writes`: `["noise", "arrivals", "statuses"]`. Nothing of the course's.

The fixture is the scaffold's content and a stub defining module with the id `course` whose payload names what it
emits (`"dug:3,rang:1"`), as the X4 fixture's cairn does. The arrival kind is in the fixture.

Promises:

- 8
- 9: one tell, one arrival at level 2, and the rim's forecast through core's `endTurnPlan`. The weight in health is an
  `it.todo` (`WAITS.arrivalHp`).
- 10: the told arrival never comes when the room is cleared.
- 11 at module level: the stub course's JSON before and after a bill; a planted write stops the step with L62.
- 15: two fights in a row: the second opens a level higher after twelve ore, and the same after twelve rings.

Breaks:

- the noise freezing a block when it bills: caught by L62, and by `contractFaults` plus the probe on the fixture
- a ring not carried to the act's count: caught by promise 15
- an arrival brought in by the Work that made the noise: caught by promise 8
- an arrival that acts the turn it comes in: caught by the L117 example
- a kind with rime: caught by `noise.check`

### Unit 4: pack, the probe pack and the whole game

Paths:

- `yard/games/delve/content/index.ts`
- `yard/games/delve/content/foes.ts`
- `yard/games/delve/content/fights.ts`
- `yard/games/delve/content/acts.ts`
- `yard/games/delve/content/statuses.ts`
- `yard/games/delve/content/kit.ts`
- `yard/games/delve/test/pack.test.ts`
- `yard/games/delve/test/game.test.ts`
- `yard/games/delve/test/pair.test.ts`
- `yard/games/delve/test/kit.test.ts`
- `yard/games/delve/test/promises.test.ts`
- `yard/games/delve/test/game.soak.test.ts`

Replace the scaffold's pack:

- **Content.** The name is `delve-probe`, every key starts with `delve_`, and there is no `scaffold` export.
  - Cards: `cardDefOf` for the twenty kinds and one junk card. `starterDeck` is `STARTER`.
  - Foes: the sim's seventeen (`sim.ts` `FOES`), with the place resizes `sim.ts` applies. Their hit words are flags
    (`batter`, `reach`, `rime:N`). Guard is `gainBlock`. Rise is the pack's `rise` status. `call` is `summon`. Random
    moves are `pick` patterns. Each has `mech.course.night`.
  - Fights: the twenty fights (`sim.ts` `FIGHTS`), each with `mech.course: { place }` and
    `mech.noise: { sends }` (the Fell a wolf, the Salt an eel, the Hall the household). Each has one step that never
    fills (`WAITS.stepless`), and the cleared room passes it (rule 181). One fight carries a written wave, for promise
    10.
  - Acts: three, on the chassis's board as the run layer's stand-in.
  - Economy: `energy: 0`, `maxHp` 70, no Study (the forge is the only raise).
  - Tuning: the chassis's fields at their off values, `topTier: 4`, `starterTier: 1`, and
    `mech: { course: COURSE_TUNING, noise: NOISE_TUNING }`, typed `DelveTuning`.
  - Statuses: `rise` and `ravenous` (hitBonus).
  - The kit (section 12): dew, song, colour and warmth as flags. Stowe's moves read them (`if`), and the course's
    `litWhen` reads colour.
  - Rules: `{ ...rules, mechanics: { defining: course, risk: noise } }`.
- **Tests:**
  - `pack.test`: whole runs in the text game on both difficulties, as the scaffold's test did.
  - `game.test`: greedy and t2 finish fights of each place; Tier 0 invariants over a few fights, as the X4 check's
    `x4-tier0.test.ts` does; `mechanic.contract`'s faults and probe are clean on the pack.
  - `pair.test`: promise 11 on the real pair, and a planted write caught.
  - Promise 10's written wave still comes.
  - `kit.test`: promise 17's four examples. A piece the chassis cannot say is an `it.todo` with its reason, and core
    is not changed.
  - `promises.test`: every promise 1 to 23 is named by a test or an `it.todo` in `test/`.

Your whole-game tests need units 2 and 3. Write against the stubs. Run them once they no longer throw, or leave them in
`left` for the integrator.

### Unit 5: forks, T5's measuring job

Paths:

- `yard/games/delve/players/forks.ts`
- `yard/games/delve/players/measures.ts`
- `yard/games/delve/players/decks.ts`
- `yard/games/delve/players/record.ts`
- `yard/games/delve/bible/forks.json` (its `job` only)
- `yard/games/delve/test/forks.test.ts`

`forks.ts` is the chunk command that `forks.json` names:

```
node games/delve/players/forks.ts --fork <id> --arm <name> --pool dev --from {from} --to {to} --workers {workers} --out {out}
```

It works in these steps:

1. Read `bible/forks.json`.
2. Apply the arm's `sets` (content paths; core `applyOverrides` content overrides).
3. Build the fork's population: the decks from `sim.ts`'s specs in `decks.ts`, the places' fights by `mech.course.place`
   and tier, and acts in order with health and the act's count carried.
4. Play each with the reference player, `makeBot(game, { bot: "t2" })`, recording each turn (`record.ts`).
5. Compute the fork's measures (`measures.ts`, pure functions over the records).
6. Write JSON with `{ fork, arm, seeds, n, measures }`.

Port `sim.ts`'s definitions of each count:

- the budget turn, a flat wall not counted as standing
- order against an order taken at random, by 5 of Wren's health at the leaf
- free blocks at a turn's start
- whether a light was laid
- health lost to arrivals, and acts cleared
- whether the blocks bind or the hand runs short

Fork fell-light's player is the reference player with every row that lays a wall and a light together taken out of its
search: a wrapped defining module whose search seeds and grow filter them. The rules do not change. Fork dig-price's
policies wrap the course's value, and that fork waits.

Tests: the measures on made-up records; arms that apply, and a path that does not exist refused. Once the pack is
whole, run one chunk at one seed for each fork, time it, and set `job.chunkThreadSeconds` from it. Change nothing in
`forks` itself. A measure or arm that cannot be built as written goes in `left`.

### Unit 6: docs, the mechanic document against the contract (LN23 (4), (5))

Paths:

- `docs/yard/delve/mechanic/synthesis.md`
- `docs/yard/delve/mechanic/synthesis/sim.ts` (two comments only)

- **Sections 6.1, 6.2 and 6.4.** Read them against `docs/yard/harness/X4-contract.md` and X4b's section (on
  `yard-x4b`), and use the contract's names:
  - `beforeBlock` and its `flags`
  - `endTurn.search.seeds`/`grow` and `problem`
  - `tier`
  - `intentHidden`
  - `init` after the first shuffle in place of `opening`
  - `run.init`/`run.close`
  - `addEnemy` in a `turnStart` in place of `tellArrival`
  - X4b's `value`, `hub`, `cardText`, `tell` and `enemyOp`
  - the switches under `tuning.mech`
- Say that `won`, `features` and `frameTags` are not in the contract, and which later stage reads each. No T4 promise
  needs them.
- **Sections 16.1 and 16.2:** as built, with the waiting marks of this report.
- **Section 16.3:** each break and the test that catches it.
- **Section 16.4:** the forks as `bible/forks.json` has them.
- **Section 17:** points to `bible/plan.ts`.
- **Finding 5's words:**
  - 2.10: an arrival on the Fell comes in unread.
  - 2.7: the dig's price is its noise and the hits it gave up (13.4).
  - 13.3: Struck Lode's "+0.0" is against its own rule, and fork `spike-bill`'s silent arm is the control.
  - Section 8: the first hand counts a spike.
  - The two round-1 comments in `sim.ts`.
- **Section 19:** the contract is built.
- **Asks.** If the document still leans on something the contract and X4b lack, add one line to
  `yard/runs/delve/asks.jsonl` (trunk checkout) to the harness, naming the promise it blocks. I found none.

## For the integrator

- Join in this order: work, course, noise, pack, forks. Docs can be joined at any point.
- Units 2, 4 and 5 hold tests that pass only once their siblings land. Run them all at the join.
- Then run `pnpm game --game delve` and `pnpm yard check --stage T4 --game delve`. `mechanic.contract` must pass. Do not
  commit `yard/runs/**`.
- If the trunk with X4b is merged into the lane before you finish, wire it by the five steps at the top of `x4b.ts`.
  Each `it.todo` that names a landed `WAITS` entry then becomes its test.
- A unit's request to change a contract file is yours to make.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| A module's switches live in `content.tuning.mech.<id>`, typed by an intersection in `x4b.ts`; core is untouched | A `mech` field on core's `Tuning` now; or switches in `Mechanic.tuning` only, with arms applied by delve's own runner | Overrides and variant files reach content paths only (`core/src/variant.ts`, `tunings.ts` `setContentPath`); X4b is editing `core/src/content.ts` now; T5 keeps an open fork as a named variant | Add `Tuning.mech` to core after X4b lands and drop the intersection |
| X4b's members are written now, as separate `x4b` exports, and their examples are `it.todo`s named by `WAITS` | Wait for X4b before building; or reach around it as the X4 check's cut did | LN24 | Merge X4b and wire it (`x4b.ts` header) |
| The material is the instance tier, 0 bare to 4 roots-metal; the starter is slate through `starterTier` | The X4 cut's tier + 1 (no bare card) | 2.7 has a bare tier, and X4b adds `starterTier` | Until X4b lands, a run started by `newRun` is bare (M 3); examples set their tiers |
| Width is the face's cost, the same on both faces | Width in `mech.course` | Section 11 | Add `width` to `CourseCardData` |
| Words that point left cannot be written in TypeScript, and are refused in JSON by the check | A `Where` that allows left, caught only by the check | Make illegal states unrepresentable; 16.3's breaks are still made (JSON plants and planted Work functions) | Widen `Where` |
| fork `spike-bill`'s cost of another kind is a spike keeping two blocks (`spikeWidth` 2) | Health a Work; one card fewer drawn | LN10: a card's cost is its width; it is the course's own scarce thing, it lasts, and the upside is untouched | Change that arm's `sets` in `forks.json`; the course unit adds the switch |
| fork `fell-light`'s bolder arms: on the Fell a Lampstone costs a block for one turn only (`lampFree`); a hit on a lit foe fires a tier higher (`litTier` 1) | A lit foe Exposed; a light that strikes night things | LN23 (2) names these two to try | Change `fell-light`'s arms |
| fork `won-fight` has one arm, and the noise has no `wonCancels` switch | A switch that does nothing | The chassis ends a cleared room (rule 180) before any module can bring an arrival in | Build a core path where the cleared room asks the risk module, then add the arm |
| fork `fell-turn` changes one thing at a time from the decided rule: 6 arms | All 18 combinations of LN23 (1)'s three switches | The bill: 6 arms x 5 decks x 7 fights x 20 seeds already | Add combination arms to `forks.json` |
| The probe pack holds the twenty kinds and all twenty fights of the simulation | DESIGN 2.2's 25 cards; 16.1's three fights | LN23's forks read the Fell's seven fights, and F5 and F10 read the Salt and the Hall | Cut `content/fights.ts` |
| The probe pack is not marked as a stand-in, so the art catalog counts it | A probe mark in `harness/scaffold/mark.ts` (the harness's) | Its names are the story's and the simulation's (story section 10); A3 extends or replaces it | Ask the harness for a probe mark |
| A promise's example is a vitest test named by its number, not core `Example` data | Core examples in `examples/` | Core's `Example` checks read the first game's parts; A1 writes `rules.json` and the examples | A1 |
| Delve's archetype tag is `mech.course.arch` | Core's `Archetype` | Core's `Archetype` names only the first game's | Widen core's `Archetype` (the gameplay lane, after X4b) |
| The light and the dark per place are the course's: Ravenous is a status it sets, and shying is `hesitate` | A static by place in the chassis | 2.11, 6.1 | none needed |

## Late notes

As `late-notes.md` stood at my last read, it held 24 rows. LN24 came after the brief was made.

| Row | | How, or why not |
|---|---|---|
| LN1 | taken | Three places, three acts in the plan and the pack. |
| LN2 | taken | The course's turn; fork `fell-turn` measures the Fell against a budget turn. |
| LN3 | taken | No block asks for a kind: the parser refuses `blocks` by name. |
| LN4 | taken | The four verbs: the dig on the face, the forge, built things, the dark by place. |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's research. |
| LN7 | taken | Every unit checks a new name against the list; the probe's names come from the story and the simulation. |
| LN8 | not mine | The story's run layer: not built in T4, and listed as open. |
| LN9 | not mine | T6's look. |
| LN10 | taken | Its cost-is-width logic picks `spike-bill`'s other-kind arm. |
| LN11 | not mine | T1's second round. |
| LN12 | taken | The modules are `course` and `noise`; keys carry no title word (`story.test.ts`). |
| LN13 | not mine | A story draft's shape. |
| LN14 | taken | (3) built things, (4) what is made from what was dug (the forge), (5) the dark of each place: all in the modules. |
| LN15 | not mine | A style draft's shape. |
| LN16 | not mine | T6's rulings. |
| LN17 | taken | Nothing worked round by hand: X4b's gaps wait by name. |
| LN18 | not mine | T6. |
| LN19 | taken | The course, with its run layer (noise billed later), measured on the real module by T5. |
| LN20 | taken | Its lines are fork `fell-turn`'s and `spike-bill`'s directions. |
| LN21 | taken | Nothing waits on the owner; each choice above says how to overrule it. |
| LN22 | not mine | Painting ahead is G1's and G3's. |
| LN23 | taken | (1) to (3) are forks `fell-turn`, `fell-light` and `spike-bill`, built as switches, with measures and directions written. (4) and (5) are unit 6. |
| LN24 | taken | The modules are on the contract as it stands, with X4b's shapes in `x4b.ts`; waiting examples are named by `WAITS`; each dig fork says it reads nothing until the value lands. |

## Done

- Read the brief, worker.md, the late notes, the mechanic document whole, the X4 contract, the X4 builder's record and
  its check, the X4 check's delve cut, X4b's branch, the gate's check, the plan, job and fork types, the T3 r2 referee
  report, the story's screen list, and the lane's paths.
- Wrote the plan, the screen marks, the forks file, the shared types, the X4b seam, the twenty kinds, both tunings, and
  the stubs.
- Checked them: the game folder typechecks, delve's tests pass, the screen marks leave nothing unmarked, and the forks
  file parses through T5's job. The gate fails only because the pack is still the scaffold's.
- Split the build into six units with no shared path.

## Open, worst first

1. X4b is not on the trunk. Until it lands:
   - The reference player never digs (no `value`), so the dig forks and every dig-reading measure read nothing.
   - The forge is not wired (promise 23).
   - Shying and a pail's stone do nothing (no `hesitate`).
   - An arrival's weight in health is missing.
   - Cards show no words (no `cardText`).
   - The fight screen shows the first game's energy, Drunk, spend limit and steps (promise 2's "no energy").
   - Runs start bare (no `starterTier`).
2. The run layer (dig cells, the house, bread) is not built. The probe pack rides the chassis's board.
3. Core's `Tuning` has no `mech` field, so delve types its switches by intersection.
4. Fork `won-fight` has no alternative arm without a core path.
5. Core's `Archetype` is the first game's.
6. The course is not drawn on a screen (asks `T3-course-screen` and `T3-course-screen-r2`, to graphics).
7. Promise 17's kit may need a chassis operation the pack cannot say, such as an enemy's mend. If so, the pack marks
   it waiting.
8. `forks.json`'s `chunkThreadSeconds` (1800) is an estimate until unit 5 times a chunk.
