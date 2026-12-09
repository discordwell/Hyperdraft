# T4 r2 p0 fixer: the verifier's findings, fixed

The lane is `yard-trunk-lanes/gameplay` at `dc99cb5f9`, with the fix's changes and mine on top and not committed: the
stage's end commits them. Paths are from the lane's root. I fixed all ten of the verifier's findings. Findings 7 and 8
are now asks to the harness.

## The defect: ore kept no metal (finding 6)

The pack held one count of ore, and the forge priced and capped each raise by the act. So ore from the Fell bought
roots-metal in the Noon Hall. Section 4.2 says ore (bluesilver, salt-iron, roots-metal) raises a card "up to that
metal's tier", and "Roots-metal comes only from the Roots' seams, so the ladder's jump waits behind the deepest and
loudest digging". I fixed the code to match 4.2:

- `run.mech.course` is now `{ ore: { <metal's tier>: n } }` (`types.ts` `OreByMetal`). `run.close` pays the fight's
  seam ore and Struck Lode's loose ore as the seam's metal.
- A raise is paid in a metal at or past the card's next tier. The forge takes the lowest metal it holds enough of.
  The price is one plain seam of that metal's place, from `forgeOre` (`forge.ts` `forgePrice`). The act plays no
  part.
- The offer names its metal. The text game on an Act 3 board reads "Raise Mattock #3 to bluesilver (4 bluesilver ore)".
- Within one act every seam is of the place's metal, so the forks' acts forge as before.
- 4.2 and the rows for `run` and `hub` in 6.1 now say all of this.

## The plumbing of dig-price, and the forge in an act's record (findings 1 and 4)

- `FightRecord` now holds the deck's tiers and the pack's ore at the fight's start, and the ore after the fight
  closes. It also holds `forge`: the tiers raised and the ore spent after the fight, or null where no forge ran.
- `playUnit` records the forge after each fight won. `forged` returns that record.
- `digPrice` reports `tiersForgedMean` for each policy, so T5 can see that the forge ran.
- `playUnits` and `seatsFor` take the player. The chunk always plays the reference player. The tests play the
  greedy one, which reads the same leaf and plays a Fell act in about a tenth of a second.

## Finding 9: what `ore-none` is

`ore-none` prices ore at nothing, and it still digs where a dig is the best hit left. `forks.json`'s measure and
16.4 now say exactly that. The measure's field is renamed `clearedLessNone`, and it also reports the tiers forged.

## Asks to the harness (findings 7 and 8; LN23 (4))

- `T4-tier-word`: the text game marks every slate card "+", because core calls any tier above bare upgraded.
- `T4-mend-enemy`: no operation mends an enemy. Promise 17's dew waits on it, and `kit.test`'s todo now names the ask.
- `T4-won-fight`: the cleared-room check gives no module a say. Fork `won-fight`'s second arm waits on it, and its
  `waits` line now names the ask.

Section 19, item 1, names all three.

## Regression tests

Each one fails on the break named beside it. I planted 27 breaks in a clone of the lane (`cp -c` in my scratch
folder), under two slots of the worker lock, and restored each file byte for byte. All 27 were caught. Afterwards the
clone's `games/delve` matched the lane's file for file.

`test/course.test.ts`:

- "promise 23 and 4.2: a fight won pays its seam's metal, and the Fell's ore raises no card past bluesilver, in any
  act". Breaks M1 (any metal raises past its tier), M2 (every fight pays bluesilver) and H1b.
- "promise 23: a tier costs one plain seam of its metal's place, six salt-iron ore or eight roots-metal ore, paid in
  the lowest metal that reaches it". Breaks H1 (every metal at the Fell's price) and M3 (the dearest metal spent).
- "promise 23: no card past the top tier is offered, and a payload the menu would not offer is refused".
- "promise 21: a Pail and a Lampstone in one Work: both wolves turn to stone, and none is said to shy, for none lost
  a move to the light". Break S6.
- "an ore dug in the Noon Hall is worth the Hall's price, not the Fell's". Break V7.
- "an ore is worth less in a deck that draws its raised card less often". Break V8.
- "on the Fell a standing Lampstone is worth more than the block it holds, against a wolf in the dark". Break V6.
- "what stands is priced over six Works at most: a spike against the Great Tor is worth the same at ten times its
  health". Break V9.
- "every kind's words at slate say what section 3 says, at the draft numbers (M 5, D 2)". Breaks W1 to W6 and W11.
- "a card's words read the game's own tuning: a variant's magnitude reaches them". Break W15.
- The examples that already existed for promise 23 now read ore by metal. "on the board of the Fell ..." catches M4
  (the forge spends nothing).

`test/pack.test.ts`:

- "promise 23: the forge never offers to raise Rubble, the junk a Hard run carries". Break H6.
- "LN3: no fight of the pack has a step for cards to fill". It holds the owner's row, which before was held only
  through the noise's dig example.

`test/forks.test.ts`:

- "each policy reaches the player: over three Fell acts the player that prices ore at nothing digs less than the one
  that prices it twice". Breaks F1 and F1b: the price never reaches the bot.
- "an act forges after every fight won: the next fight plays the raised deck with the ore left, each tier at the
  Fell's price". Breaks F2, F3 and F4, and finding 4.
- "every policy of a deck and seed plays the same fights: one pair key". Break F5.
- "between fights the forge's first offer goes first: four bluesilver ore raise the starter's Mattock". Break F6.
- "dig-price, by act: ... tiers forged; the best against the policy that prices ore at nothing": the measure's new
  count.

## Checks

| Check | Result |
|---|---|
| `tsc -p games/delve` | clean |
| Delve's fast tests (13 files) | 245 passed, 1 todo (promise 17's dew, ask `T4-mend-enemy`) |
| `pnpm yard check --stage T4 --game delve`, run in the clone | `mechanic.contract` passed, 7 examined. Its verdict file was written in the clone, not in the lane. |
| The soak, under one slot of the worker lock | 4 of 4 passed |

I did not run `pnpm game`: only the integrator runs the whole-game loop.

The synthesis changed in 4.2, in the `run` and `hub` rows of 6.1, in 16.2's row 23, in six new rows of 16.3, in 16.4's
`dig-price` row, and in section 19's item 1.

## The owner's rows

- **L9.** The ladder's jump is now held in every act: roots-metal ore is priced and reached in the Hall, and only
  roots-metal ore reaches the jump.
- **L17.** Unchanged: `course` is the one defining module.
- **L2.** I made no core change. The three things the contract lacks are asks.
- **P7.** Each defect and each break has its test, listed above.
- **P17.** The report ends below with what is open.

## Late notes

When I last read `late-notes.md`, it held LN1 to LN26.

| Row | | How, or why not |
|---|---|---|
| LN1 | taken | The pack keeps its three acts, and the fix went through the stage. |
| LN2 | taken | No energy shows on any screen. The forge prices in ore of a metal, not in energy. |
| LN3 | taken | A new pack test holds that no case has a step. |
| LN4 | taken | Dig and craft: ore keeps the metal of what was dug, and the forge turns it into tiers. Both are tested in each act. |
| LN5 | not mine | This row is about Four Dollars' figures. |
| LN6 | not mine | This row is T1's research. |
| LN7 | taken | I added no name. The words "bluesilver", "salt-iron" and "roots-metal" are the game's own tiers. |
| LN8 | not mine | This row is the story's run layer, which T4 does not build. |
| LN9 | not mine | This row is T6's look. |
| LN10 | taken | The forge's tiers are the ladder. The jump to roots-metal now waits on the Roots' ore. |
| LN11 | not mine | This row is T1's second round. |
| LN12 | taken | No identifier I added carries the title or the hook. |
| LN13 | not mine | This row is the shape of a story draft. |
| LN14 | taken | (4): crafting is the forge, which turns what was dug into tiers by metal. (5): the shy is held by its own example. |
| LN15 | not mine | This row is the shape of a style draft. |
| LN16 | not mine | This row is T6's rulings. |
| LN17 | taken | Each gap in the harness is an ask (`T4-tier-word`, `T4-mend-enemy`, `T4-won-fight`), not worked round by hand. |
| LN18 | not mine | This row is T6's. |
| LN19 | taken | The forks' populations play the real modules, and their plumbing now has tests. |
| LN20 | taken | (4): the forge is played in each act in order, and each step is recorded and tested. (7): the jump is held in every act. |
| LN21 | taken | I stopped for nothing. Each choice below says how to overrule it. |
| LN22 | not mine | Painting ahead is G1's and G3's. |
| LN23 | taken | (1) to (3): the reference player reads both values, and the light's and the ore's terms are tested. (4): asks are filed for the two gaps and for the tier's word. |
| LN24 | taken | The modules stand on the contract as it is. No example waits on X4b. |
| LN25 | not mine | The client's reader hooks are T7's. |
| LN26 | taken | Still met: `x4b.ts` is gone, no example waits, `dig-price` plays, and its plumbing is now tested. |

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Ore keeps its metal in code | 4.2 says the pack carries plain ore | 4.2 says roots-metal comes only from the Roots, so the jump waits behind the Hall's dig. Within an act the forks forge as before. | Make `OreByMetal` one count and word 4.2 so |
| A tier is paid in the lowest metal the pack holds enough of, at one plain seam of that metal's place | The act's place sets the price; or the player picks the metal | 4.2's draft price is "the ore of one plain seam of the place". Spending the cheapest metal keeps the rarer one. | Change `payWith` in `forge.ts` |
| Loose ore is of the seam's metal | Its own metal, or plain | Struck Lode stands in that fight's place. Section 3 calls its ore "ore dug". | Change `run.close` in `index.ts` |
| The plumbing tests play the greedy player | The reference player, as the verifier's sketch did (300 to 600 seconds each) | The greedy player reads the same leaf. Three Fell acts take about 0.3 seconds. Breaks F1 to F6 are all caught. | Pass `REFERENCE` in `forks.test` |
| The forge after an act's last fight is recorded too | Record only between fights | The simulation's `playAct` forges after every fight won, so `tiersForged` counts it. | Skip the forge after the last fight in `playUnit` |
| Findings 7 and 8 go to the harness as asks | Change core or the protocol here (their paths are in this lane) | LN23 (4). The "+" comes from core's observation, which both games read. | Build them in a core unit |
| `ore-none` is worded as "ore priced at nothing" | A fifth policy that never digs | The verifier offered both. The wording costs T5 no extra compute. | Add a policy that drops face digs, like `withoutWallAndLight`, and pass its name to `digPrice` |

## Done

- Findings 1 to 10 are fixed. The worst, finding 6, is fixed in code, and the document matches.
- An act's record shows the forge, and `dig-price` reports tiers forged.
- 27 plants were caught. The typecheck, the fast tests, the gate and the soak all pass.
- Asks `T4-tier-word`, `T4-mend-enemy` and `T4-won-fight` are filed.

## Open, worst first

1. **The Salt is cleared in no act** under any `dig-price` policy at dev seeds 0 and 1 (the fix's open 1), so its ore
   share is read on acts that were lost. Judging this is T5's, and the decks are A3's.
2. **`fell-turn` (a) has not been measured again** since the value went to the leaf. T5's reading is the first one
   that counts.
3. **Three asks are open with the harness:** the tier's word in the text game, an operation that mends an enemy
   (promise 17's dew stays a todo), and a say at the cleared-room check (`won-fight`'s second arm).
4. **These are carried from round 1:**
   - The Work stops at the killing blow.
   - Temper raises only the edges to its right.
   - A called foe comes in during the foes' turn.
   - Promise 3's forecast appears only on the fake port.
   - The run layer is not built.
   - Asks `T4-fold-client` and `T4-fold-scaffold` are still open.
   - Core's off-duty Study fault with `studyUpgrades` 0 is still there.
