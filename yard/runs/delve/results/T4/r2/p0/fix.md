# T4 r2 p0 fix: the gate's card words, and X4b wired

The lane is `yard-trunk-lanes/gameplay` at `dc99cb5f9` (the trunk with X4b, `2408503d`, merged in). My changes are on
top and not committed: the stage's end commits them. Paths are from the lane's root.

## The gate's fault, fixed at its cause

`mechanic.contract` failed with 20 `mechanic.card-words` faults: no card had words at any tier. The course had its
card words (`words.ts` `cardText`), but they sat on a separate `x4b` export that was never spread into the module.
So `cardTextAt` read each card's face, and a course card's face has no operation. LN26 asked for the same fix in
every member, so I wired all of them:

- `mechanics/x4b.ts` is deleted. Nothing in delve names a stand-in or a `WAITS` entry now.
- `course` states `value`, `cardText`, `hub` (the forge), `enemyOp` (rime) and `tell` as members.
- `noise` states `value` and `tell`.
- `hesitate`, `raiseTier` and `addEnemy(..., { hp })` are core's own. An arrival now comes in at its weight.
- The content types carry `mech` directly, through core's `MechData`. `DelveTuning` moved to `types.ts` as
  `Tuning & { mech }`, because core's `Tuning` has no module field. `starterTier` is core's.
- Every case of the pack and of both fixtures has no step (`beats: []`).
- The pack's spend limit is 0, so `unusedParts` names energy, Drunk and the spend limit, and no screen shows them.
- One fault was already in the base: `tsc -p games/delve` failed at `dc99cb5f` on `noise-fixture.ts`, which read
  `c.beats[0]` after X4b turned `beats` into an array. It is gone now that the cases have no step.

## Fork dig-price, built

The fork no longer waits. `players/forks.ts` gives it a population:

- Each act is played in order, with the forge's offers taken between fights. The loop takes the first offer until none
  is left, through core's `applyHub` (`forged`).
- There are four policies. Each is the reference player with ore priced at 0, 0.5, 1 or 2 times the course's own
  value of it (`oreAt` wraps only the defining module's `value`, so the rules do not change).
- `measures.ts` `digPrice` reports, by act and policy: the share of the seams' ore taken, the acts cleared and
  Wren's health at the act's end. It also reports the best policy against `ore-none`.

The `Waiting` type and the "none: it waits" path are gone, so no chunk can write a waiting file. None existed under
`run/jobs/` (only `T6`), so I had nothing to delete. At dev seeds 0 and 1 (96 acts), `as-decided` ran from start to
end:

| Act | Best policy | Its ore share | Acts cleared, less `ore-none` |
|---|---|---|---|
| Fell | `ore-as-priced` | 51% | +0.25 |
| Salt | — | — | 0 of 8 acts cleared under every policy |
| Hall | `ore-none` | — | 2 of 8 acts cleared |

## The forks' waits lines, read again

- I took the reading with `seam-pay` `as-decided` at dev seed 0, over 80 fights. With the modules' value at the
  leaf, the reference player touched the seam in **52.5%** of fights: 23.75% in part and 28.75% whole. Before, it
  was 12.5% at one seed. This reading is now in `forks.json`'s `about`, and in sections 16.1 and 19 of the synthesis.
- `fell-turn`, `fell-light`, `spike-bill`, `seam-pay` and `dig-price` no longer have a waits line.
- `won-fight` keeps one: its other arm needs a core path.
- `course-length`'s line about three-four-five is now a `note`.
- No `player` says "once X4b lands" any more.

## Regression tests (each fails without its fix)

I ran 13 plants in total (`scratchpad/breaks/r2.json`, run by `scratchpad/breaks/run.py`). Each put the fix's absence
into the real file and restored the file byte for byte. All 13 were caught.

- `test/pack.test.ts`: "every card the course lays has its course words at every tier, bare to roots-metal, as every screen reads them". This is the gate's fault.
- `test/course.test.ts`:
  - "promise 21: a night thing that shies loses its next move: the back wolf does not bite that foes' turn"
  - "break: a shy that the chassis never hears (the stand-in hesitate), caught by promise 21's example"
  - "the searching player digs the seam in every Fell fight once the leaf reads the course's value, and never without it"
  - "promise 23: on the board of the Fell, four ore raise a slate Pick to bluesilver and a second four do nothing to it"
  - "promise 2: the fight's screen has no energy, no Drunk and no spend limit, and no card shows a cost in energy"
  - "the hand, the piles and the next tier's peek show each card's words at its tier, and so does the text game"
  - "the text game prints the course's events in its own words"
- `test/noise.test.ts`:
  - "promise 9: the arrival at level 2 comes in with 26 health, not its content's 20"
  - "break: an arrival brought in at its content's health, caught by promise 9's weight"
  - "the searching player digs every Fell fight, and holds back the dig that would wake the dark, which it takes without the noise's value"
  - "the text game's narration prints the noise's own words for its events"
- `test/game.test.ts`: "a Pail of Daylight on the Fell's wolves hits them and turns each to stone: it says so once a foe, and no wolf bites". This replaces round 1's test, which asserted that the stand-in turned nothing.
- `test/forks.test.ts`:
  - "every fork has a population to play: none waits"
  - "dig-price, by act: ..."
  - "a policy prices the ore dug at its share ..."
  - "between fights the forge's first offer is taken until none is left ..."

Each `it.todo` that named a `WAITS` entry is now one of the tests above. Only one todo is left: `kit.test`'s promise
17, which waits on a chassis operation that mends an enemy. That is not part of X4b.

## Checks

- `tsc -p games/delve`: clean.
- Delve's fast tests: 13 files. 229 passed and 1 todo (round 1 reported 214 passed and 10 todo).
- `pnpm yard check --stage T4 --game delve` in the lane: `mechanic.contract` **pass**, 7 examined. I deleted the
  verdict file it wrote in the lane.
- The soak (`game.soak.test.ts`) under one slot of the worker lock: 4 of 4 passed.
- I did not run `pnpm game`: only an integrator runs the loop for the whole game.

## Docs

`docs/yard/delve/mechanic/synthesis.md` changed in these places:

- Section 6's opening.
- The member rows of 6.1 and 6.2.
- The X4b list in 6.4.
- In 16.1, "What waits on X4b" is now "X4b, wired".
- 16.2's rows 2, 9, 21 and 23.
- Two new breaks in 16.3.
- 16.4's "waits on" column.
- Item 1 of section 19.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Delete `x4b.ts` and import core directly | Shrink it to re-exports (its own step 1) | LN26: T4 is not done while the file holds a stand-in, and a file of re-exports only adds a layer | Add a file of re-exports |
| `DelveTuning = Tuning & { mech }` in `types.ts` | Add `mech` to core's `Tuning` | X4b added no module field to `Tuning`, and the modules read their own through `courseTuning` and `noiseTuning` | Add `Tuning.mech` in core and drop the type |
| Spend limit 0 in the pack and in the course fixture | Keep 2 | The contract: a game with no spend sets 0. Only the first game's case module reads it | Set `tuning.spendLimit` |
| dig-price's "policy that never digs" is `ore-none` (ore priced at 0) | A fifth policy that removes face digs from the search | forks.json names four policies. At dev seeds 0 and 1, `ore-none` took 0% of the Fell's seam ore, 4.8% of the Salt's and 6.5% of the Hall's | Add a filter policy like `withoutWallAndLight` and pass its name as `never` to `M.digPrice` |
| The best policy clears the most acts; a tie goes to the most health at the act's end. The ore share counts only the seams of fights reached | Count the seams of the whole act | An act that is lost never offers its later seams | Change `M.digPrice` |
| A policy prices Struck Lode's loose ore at the same share | Price only the seam's ore | Loose ore is ore paid | Drop `oreShare` from the board's `ore` in `value.ts` |
| The twins test marks each foe as one the light has fallen on | Turn `fellShy` off in that test | The observation forecasts the coming foes' turn, so it shows the shy as Hesitate. A light standing in play was set down by a Work that shied the foe | Turn `fellShy` off in `twins` |

## Late notes

When I last read `late-notes.md`, it held LN1 to LN26.

| Row | | How, or why not |
|---|---|---|
| LN1 | taken | The pack keeps its three acts, and this fix went through the stage. |
| LN2 | taken | The course's turn. No energy and no spend limit show on any screen (`unusedParts`). |
| LN3 | taken | The never-filling step held a typed symbol list (`accepts: ["boot"]`). Cases now have no step. |
| LN4 | taken | The player digs with the value at the leaf, and crafting is the forge, stepped on the board. |
| LN5 | not mine | This row is about Four Dollars' figures. |
| LN6 | not mine | This row is T1's research. |
| LN7 | taken | I added no player-visible name. |
| LN8 | not mine | This row is the story's run layer, which T4 does not build. |
| LN9 | not mine | This row is T6's look. |
| LN10 | taken | The forge's tiers are the ladder, raised with core's `raiseTier`. |
| LN11 | not mine | This row is T1's second round. |
| LN12 | taken | No identifier I added carries the title or the hook. `story.test` passes. |
| LN13 | not mine | This row is the shape of a story draft. |
| LN14 | taken | (4) The forge is wired. (5) A shy in the Fell's dark now costs the foe its move. |
| LN15 | not mine | This row is T6. |
| LN16 | not mine | This row is T6. |
| LN17 | taken | Each gap is closed by the harness's own member, not worked round by hand. |
| LN18 | not mine | This row is T6. |
| LN19 | taken | The forks measure the real modules, with a reference player that now digs. |
| LN20 | taken | (4) The forge is played in each act in order (`dig-price`). The dig is a choice the player sometimes takes and sometimes refuses (`noise.test`; `seam-pay` 52.5%). |
| LN21 | taken | I stopped for nothing. Each choice above says how to overrule it. |
| LN22 | not mine | This row is G1's and G3's painting. |
| LN23 | taken | (1) to (3): the forks' player reads both values. (4): the document uses the contract's names, and the parts it leaned on have landed. |
| LN24 | taken | I read each dig fork's waits line again with the new reading. Every waiting example is now a real one. |
| LN25 | not mine | This row is about the client's reader hooks, which are T7's. |
| LN26 | taken | `x4b.ts` is deleted, and each stand-in is wired to core's member. Each `WAITS` example is real. dig-price has a population, so it writes no waiting chunk. None existed to delete. The waits lines are read again. |

## Done

- The gate's fault is fixed at its cause. Every X4b stand-in is wired to core's member, and each example that waited
  is a test.
- dig-price is built. The forks' waits lines are read again with a new reading.
- The synthesis now matches the code.
- All 13 plants were caught. The typecheck, the fast tests, the gate and the soak all pass.

## Open, worst first

1. **The Salt is cleared in no act** under any dig-price policy at dev seeds 0 and 1 (0 of 8 acts each). dig-price's
   share for the Salt is therefore read on acts that were lost. Judging this is for T5, and the decks are A3's.
2. **I did not measure `fell-turn` (a) again.** Round 1 read 7.8% at one seed, against LN23's line of 44.8%. The
   value at the leaf changes the player, so T5's reading is the first one that counts.
3. **The text game marks every card of tier 1 or more with "+"** (`packages/protocol/src/names.ts` and
   `narrate.ts` read `upgraded`). Delve's
   whole slate starter reads as upgraded, and the card line does not name a tier past slate (only its words differ).
   Fixing this needs a module's word for a tier: a change to the contract that this round did not ask for.
4. **Promise 17's dew is still a todo.** No chassis operation mends an enemy.
5. **`won-fight`'s other arm needs a core path.** The chassis ends a cleared room before a module can bring an
   arrival in.
6. These are carried from round 1:
   - The Work stops at the killing blow, and Temper raises only edges to its right.
   - A called foe comes in during the foes' turn.
   - Promise 3's forecast appears only on the fake port.
   - The run layer is not built.
   - Two asks are still open: `T4-fold-client` and `T4-fold-scaffold`.
   - A fault already in the base: a Study with `studyUpgrades` 0 never ends the day (`packages/core/src/run/off-duty.ts`).
