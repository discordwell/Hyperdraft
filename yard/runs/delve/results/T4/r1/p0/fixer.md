# T4 r1 p0 fixer: the verifier's findings, fixed

The lane is `yard-trunk-lanes/gameplay`, branch `yard/delve/T4`, at `ac68d8bc` with my changes on top, uncommitted.
Paths are from the lane's root. The stage's end commits.

## Defects fixed, each with a regression test that fails without its fix

| Finding | Cause and fix | Regression test |
|---|---|---|
| Verifier 4: `stoned` is said when nothing turns to stone | `WorkPort.stone` returned nothing, so the Work emitted `stoned` for every night thing a Pail reached. X4b's `hesitate` is still a stand-in that turns nothing, so the narration and the forks' event counts showed stones that never happened. `stone` now returns whether the foe lost its move. The Work says `stoned` only then, and the real port returns `hesitate`'s answer. | `game.test.ts` "a Pail of Daylight on the Fell's wolves hits them and says no foe turned to stone while none can lose its move"; `work.test.ts` "a Pail says a foe turned to stone only when the fight turned it: ..." |
| Verifier 2: Ravenous 2 | The course's tuning said it was at the simulation's draft numbers, but `sim.ts` `foesTurn` adds 3. `COURSE_TUNING.ravenous` is now 3. | `game.test.ts` "the Salt's dark: each hit of an unlit night thing deals 3 more, as the simulation's Ravenous" |
| Verifier 1: fork `course-length`'s `four-four-five` changes two things | The pack baked the foes' resize into their content, but `sim.ts` `foeScale` resizes a place's foes only on a course longer than draft-1 sized them for (3, 4, 5). So the arm played a shorter course against foes sized for the longer one. Now `content/foes.ts` sizes each foe with `sizedFor(key, lengths)`. `ENEMIES` is sized for the decided lengths, and its JSON matches the old file byte for byte. `sizeSets(lengths)` gives the content paths that size the foes for other lengths. The arm now sets those 35 paths beside its lengths, so it plays what `foeScale` played, and as a variant it stays exact. | `forks.test.ts` "every arm's foes are sized for its courses as sim.ts foeScale sizes them: an arm that changes the lengths sets the sizes beside them" |
| Found while pinning the verifier's I4 | The pack healed 17 between fights. `sim.ts` `playAct` and the forks runner heal `Math.round(70 / 4)`, which is 18. Now `healAfterCase.regular` is `Math.round(MAX_HP / 4)`. | `pack.test.ts` "no energy, roots-metal the top tier, a quarter of Wren's health healed between fights, and the kit's four pieces given" |

I removed two more things without a test, because each removal has nothing left to test:

- **Verifier 3:** `CourseState.lightSet` was written and never read. It is removed from the type, from `init`, from the Work and from the fakes. `tsc` shows nothing reads it.
- **Verifier 5:** `forks.json` said the reference player "never digs" until X4b's value lands. Unit forks' reading was the seam touched in 12.5% of 80 fights at one dev seed. The `waits` lines of `fell-turn`, `spike-bill`, `won-fight`, `seam-pay` and `course-length` now say "rarely digs" and give that reading. So do the synthesis's lines on `value` (6.1's table, 16.1, section 19).

## The verifier's 28 uncaught breaks, now caught

Each test below fails on the verifier's break, run on the real file and put back byte for byte. The scratch runner
was `scratchpad/breaks/run.py`, and all 31 breaks it ran were caught. The `course-length` arm without its sizes was
run by hand, and it was caught too.

| Breaks | Test (file: title) |
|---|---|
| W7 | `work.test`: promise 7 now digs a bluesilver Mattock (2 x 3) into the Fell's seam of 4 |
| W8 | `work.test`: "2.10: a Muffle to its left quiets a seam dig" |
| W12, W13 | `work.test`: "2.4 and section 3: Topple throws down the drystone walls to its left, not a wall to its right nor Raise the Fold" |
| W25 | `work.test`: "2.4: a Temper right of an edge never raises it, in a later Work either", and a planted break "break: a card that changes the card to its left, Temper raising every edge on the course, ..." (16.3's third way left) |
| W47, W48 | `work.test`: "section 3: Chisel hits the farthest foe, a Pick the front one"; "section 3 and 2.7: Brace's Guard is M + 1 at the tier it fires" |
| C3 | `course.test`: "promise 6: a reach hit passes a standing wall: ..." |
| C10 | `course.test`: "6.1's draw: what the chassis adds over its own draw ... is kept on top of the course's" |
| C16 | `course.test`: "section 3 and promise 22: Struck Lode's loose ore is ore dug, and the seam's progress does not read it" |
| C23 | `course.test`: "2.11: outside the Fell no night thing shies: ..." (the fixture gains a Salt fight of two eels) |
| C33 | `course.test`: "a fight's seam is its place's plain one, unless its case sets a longer one" |
| D1, D2 | `course.test`: "fork spike-bill's spike-two-blocks: a spike takes two touching free blocks in the row"; "fork fell-light's control: a card the tuning names dead is in no row" (the dead-mechanism class: each switch is read through the module's rows) |
| P2, P3 | `course.test`: "2.6: a used-up Set a Prop leaves the fight for the exhausted pile, ..."; "section 3: a toppled wall goes to the discard pile and comes round again" |
| N4 | `noise.test`: "2.10: a fight opened a level up by the act's count tells its next arrival at its opening level and its marks", and a planted break "break: an arrival's level that forgets the level the fight opened at, ..." |
| F1, F2, FI2, FI3, FI4, I1, I2, K3, F4, F5, I4 | `pack.test` "the probe pack ports the simulation": the twenty fights with their places, foes and tiers; the kind each place sends; the night things of 2.11; each foe's health at the simulation's size; each card's width on both faces; energy 0, roots-metal on top, the heal, and the kit's four pieces. The simulation's tables are written out in the test. |

The synthesis's 16.3 lists the two new planted breaks.

## Checks

- `tsc -p games/delve`: clean.
- Delve's fast tests: 13 files, 214 passed, 10 todo (it was 188 passed). Each todo is named by its `WAITS` entry.
- `pnpm yard check --stage T4 --game delve` in the lane: `mechanic.contract` **pass** (gate), 7 examined. I deleted the
  verdict file it wrote in the lane.
- Delve's soak (`game.soak.test.ts`) under one slot of the worker lock: 4 of 4 passed, in 1.6 s, after about 40 minutes
  waiting for a slot.
- I did not run `pnpm game`: only an integrator runs the whole-game loop.

## Paths changed

- `yard/games/delve/mechanics/types.ts`, `mechanics/course/work.ts`, `port.ts`, `index.ts`, `tuning.ts`
- `yard/games/delve/content/foes.ts`, `content/index.ts`, `bible/forks.json`
- `yard/games/delve/test/work.test.ts`, `course.test.ts`, `noise.test.ts`, `pack.test.ts`, `game.test.ts`,
  `forks.test.ts`, `helpers/fake-port.ts`, `helpers/course-fixture.ts`
- `docs/yard/delve/mechanic/synthesis.md`

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The foes' size follows the course's lengths by `sim.ts` `foeScale`'s rule, and an arm that changes the lengths states the sizes as content paths | The measure says the resize is held (the arm changes only the length); or the course module scales foes at a fight's start | The decision `course-length` stands for (a shorter Salt and Hall) would play the foes sized for it, as the simulation's arm did. An arm's sets stay a complete variant. Content stays content. | Drop the 35 `enemies.*` paths from the arm and the size test, and say in the measure that the resize is held |
| Ravenous is 3 | Keep 2 and say the pack is lighter than the simulation | The pack claims the simulation's draft numbers; A3 to A6 set the game's | Set `tuning.mech.course.ravenous` |
| The heal between fights is `Math.round(MAX_HP / 4)` (18) | 17 | `sim.ts` `playAct` and `players/forks.ts` both round | Set `economy.healAfterCase.regular` |
| `WorkPort.stone` returns a boolean | Keep it `void` and stop emitting `stoned` until X4b | `shied` already follows `hesitate`'s answer; with this, `stoned` follows it the same way once X4b lands, with no further change | Revert to `void` and drop the event |
| LN26 goes to the next round, and I did not merge the trunk into the lane | `git merge --no-commit` of the trunk now, then wire X4b in this seat | The brief: no commits, and a merge left in progress would hand the stage's end a merge it did not plan. LN26 came after every fix here was done and tested. | Merge the trunk into the lane, then run a fixer or a unit on LN26 |
| The pack's draft numbers are pinned by the simulation's tables, written out in `pack.test.ts` | Import `sim.ts` into the test | `sim.ts` does not export its foes, and importing it would bring the docs file into delve's typecheck | Import `FIGHTS` from `sim.ts` once it exports `FOES` |

## Late notes

As `late-notes.md` stood at my last read, it held LN1 to LN26. LN26 came at 06:35Z, as I was finishing.

| Row | | How, or why not |
|---|---|---|
| LN1 | taken | The pack's three places and twenty fights are now pinned to the simulation's (`pack.test`). |
| LN2 | taken | The course's turn as built; no energy is pinned in `pack.test`. |
| LN3 | taken | Unchanged: `course.check` refuses `blocks`; nothing I added asks for a kind of card. |
| LN4 | taken | The dig, the walls, Topple and the dark by place now have examples for the rules the verifier found unheld. |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's research. |
| LN7 | taken | I added no player-visible name. The fixture's new fight is keyed `eels`. |
| LN8 | not mine | The story's run layer: not built in T4. |
| LN9 | not mine | T6's look. |
| LN10 | taken | Width as cost is pinned on both faces for every kind, and `spikeWidth` is held through the module's rows. |
| LN11 | not mine | T1's second round. |
| LN12 | taken | No identifier I added carries the title or the hook (`story.test.ts` passes). |
| LN13 | not mine | A story draft's shape. |
| LN14 | taken | (5) each place's dark: the Salt's Ravenous at the simulation's number, and no shy outside the Fell, each with a test. |
| LN15 | not mine | A style draft's shape. |
| LN16 | not mine | T6's rulings. |
| LN17 | taken | Nothing is worked round by hand: `stoned` now waits on X4b's `hesitate` the way `shied` does. |
| LN18 | not mine | T6. |
| LN19 | taken | The forks measure the real module; the `course-length` arm now plays the foes the simulation played. |
| LN20 | taken | (3) a spike's bill: the act count's level (N4) and `spikeWidth` through the rows (D1) are now held by tests. |
| LN21 | taken | I stopped for nothing; each choice above says how to overrule it. |
| LN22 | not mine | Painting ahead is G1's and G3's. |
| LN23 | taken | (1) to (3): fork `course-length`'s confound is fixed, `fell-light`'s dead control and `spike-bill`'s two-block arm are held through the module, and the waits lines give the reading. (4) and (5): the synthesis's words are corrected where my fixes touched them. |
| LN24 | taken | Built on the contract as it stands; `stoned` waits on X4b's `hesitate`; each fork that reads digs says how little the player digs until the value lands. |
| LN25 | not mine | The client's reader hooks are T7's. |
| LN26 | not mine | X4b is on the trunk at `2408503d`, but that commit is not in the lane (HEAD `ac68d8bc`). Wiring X4b first needs the trunk merged into the lane, and that merge is a commit this seat may not make (only the integrator or the stage's end commits). It goes to the next round: merge the trunk, follow the five steps at the top of `mechanics/x4b.ts`, and turn each `WAITS` todo into its example. `stoned` already reads `hesitate`'s answer, so it needs no change when `hesitate` is wired. No `dig-price` chunk files exist yet (`run/jobs/` has no T5 folder), so there is nothing to delete. |

## Done

- I fixed every finding of the verifier at its cause: four defects, each with a regression test that fails without its
  fix, one dead field, and one wording.
- I wrote a test for each of the verifier's 28 uncaught breaks and showed it fails on that break.
- I added two planted breaks to 16.3.
- I ran the typecheck, delve's fast tests, the gate and the soak.

## Open, worst first

1. **X4b is on the trunk (`2408503d`, LN26) but not in the lane, so T4 is not done.** Until the next round merges it:
   - The reference player rarely digs, so every dig-reading measure is a non-digger's.
   - The forge's `apply` throws.
   - Shying and stone do nothing, and the course says neither.
   - An arrival comes in at its content's health.
   - Cards show no words.
   - The fight screen shows energy.
   - Runs start bare.

   Wire it by the five steps at the top of `mechanics/x4b.ts`.
2. **Fork `dig-price` writes waiting chunk files** (the integrator's open 2). None exist yet. Wire it on the landed
   `value` and `hub` before T5 runs, so that it never writes them.
3. **The engine's leaf values a tier at about 2 HP.** `fell-turn` (a) read 7.8% at one seed, against LN23's line of
   44.8%, which was read under the simulation's leaf. This is T5's to judge.
4. **The Work stops at the killing blow, and Temper raises only edges to its right.** `sim.ts` did otherwise. Both are
   deliberate and written in `work.ts`'s header, but fork readings of `won-fight` and the edge deck differ from
   section 13 for that reason alone.
5. **A called foe comes in during the foes' turn,** where `sim.ts` brings it in at the next turn's start. The chassis's
   foes' turn acts only the foes that stood when it began, so the called foe first acts on the same turn as in the
   simulation.
6. **Promise 3's forecast is shown only on the fake port's `fired` calls.** The real port ignores them, and the block
   forecast on screen is T7's.
7. **The run layer is not built.** The probe pack rides the chassis's board.
8. **The two fold asks are still open:** `T4-fold-client` and `T4-fold-scaffold`.
9. **Pre-existing, in core:** a Study with `studyUpgrades` 0 never ends the day (`packages/core/src/run/off-duty.ts`).
