# A4 r1 p0, the act-three author: Act 3, the Yard

Act 3 is written in its own files, and everything is at draft numbers. It has thirteen kinds of thing and seventeen rooms. Its last boss is SCP-3125. The front gate holds every Hard room walked past, three things at a time, and the Porter opens the door. Two cage words were built for it: `open` and `forget`. The act is not yet in the pack. The integrator joins it (see "The join" below).

## Files (gameplay lane)

- New: `yard/games/beast/content/act3/things.ts`, `content/act3/index.ts`, `content/act3/steps.ts`, `test/act3.test.ts` (18 tests).
- Shared, changed for the gate. The integrator should read these diffs:
  - `mechanics/types.ts`: `CaseData.queue`, `CageState.waiting`, `BUILT_ENEMY_EVS` gains `open` and `forget`.
  - `mechanics/cage/data.ts`: reads `queue`; `OPEN_MOST = 3`; `queueOf`; the check holds `open` to 1..3 and only where a queue waits, and holds `forget` under the starter's turn (28) and under the thing's nerve.
  - `mechanics/cage/index.ts`: the queue at `init`, `open`, `forget`, a `cleared` hook that brings three more in as the board clears, and `written` counts the queue.
  - `mechanics/cage/words.ts`: the intents of both words, `CageView.waiting`, the line "Waiting at the gate, in line: ...", and the hiding mark's tip saying what SCP-3125 forgets.
  - `test/cage-check.test.ts`: the two words' bounds.
- Bible: `bible/story.ts` a3-radio, day 5 to 2, with a dated comment (ask G2-act3-unknown). This is the only Act 3 line moved.

## The act

Sizes follow synthesis 12.5 (`players/sizes.ts`): nerve and push 1.7 times the Act 1 thing each is drawn from, hits 1.3 times. A plain room holds four to six things and never more than three on the board at once. Each move hits, and each thing's first move is its lightest.

| Room (case `beast_<key>`) | Kind | Things (then waves, in order) |
|---|---|---|
| a3_dogs, a3_dock | cold open | 3 Kennel Dogs; 3 Shutter Crawlers |
| a3_fence | fight | 2 Fence Walkers and a Crawler, then a Walker |
| a3_radio | Unknown, from row 2 | Gatehouse Guard and a hidden Crawler |
| a3_floodlights | fight | 3 Floodlight Moths, then a Moth |
| a3_kennels | fight | 3 Kennel Dogs, then 2 |
| a3_storm_drains | fight | 3 Storm Drain Arms, then an Arm and a Crawler |
| a3_gatehouse | fight | 3 Gatehouse Guards (Cut the Bars), then a Guard |
| a3_extra_dog | fight, follows the kennels | The Extra Dog and 2 Dogs, then a Dog |
| a3_watchtower | Unknown | a Moth and a Walker |
| a3_pole | fight | The Thing up the Flagpole and 2 Moths, then a Moth |
| a3_motor_pool, a3_still, a3_fog | Hard | The Site Van; The Tall Thing (hides); The Fog (with hidden Crawlers) |
| a3_first_out | middle | The Thing from the Bottom and 2 Moths |
| a3_queue | the post before the gate | Guard, Dog, Walker, then Arm and Moth, then a Crawler |
| a3_gate | boss | SCP-3125, a Walker and a Dog, plus the line |

- **The gate.** Each Hard room walked past, in any act, waits at the gate. The line is in the order walked past, and each room sends its first thing. The cage reads `map.passed` and needs no list of ids. The line is shown from the first turn.
- **The Porter.** He is the gate's Scene and is never caged. The bible's close has him "still holding the gate" (synthesis 12.4's last line has him walk in; the bible wins). He alternates two moves:
  - After You: the next in line comes through, if fewer than three stand.
  - Holds the Gate: nothing comes.

  When the board clears, the next three come in.
- **SCP-3125.** It hides, and it hides again after each move. On a turn no card was aimed at it, it forgets 8 of its Fright. It counts by 2, and every move hits. It is beaten in a real fight (LN196, LN197). The ending is a3-end in eleven pictures, holding every line of Day One.
- **Row scenes:**
  - a3-home on row 0;
  - a3-mid before First One Out;
  - a3-late before the queue;
  - a3-late.after on row 10: the keeper's page, the turn;
  - a3-room on row 11, before the gate.

  There is no closing scene, because Act 3 is the last act.
- **Pay.** Hard rooms are marked with their thing's name. Their flags read "The Site Van, loose ahead", and so on. Act 3's boss offers no trophy (the run ends), so "a boss offers only rares" applies to Acts 1 and 2.

## New things and people, for the art plan

Every kind and its look is in the header of `content/act3/things.ts`. The cast with its rooms is `ACT_THREE_CAST` (`content/act3/index.ts`).

- Things, all `beast_a3_<key>`:
  - Kennel Dog
  - Shutter Crawler
  - Fence Walker
  - Floodlight Moth
  - Storm Drain Arm
  - Gatehouse Guard
  - The Extra Dog
  - The Thing up the Flagpole
  - The Thing from the Bottom
  - The Site Van
  - The Tall Thing
  - The Fog
  - SCP-3125
- People: Ruth (behind him in every room), the Porter (at the gate), and Nan and Gus (in the scenes).
- Art: ask A4-act3-cast covers the move of `kennel_dog` and `fence_walker` to `beast_a3_*`, `runner` standing in for `beast_a3_runner`, and rows for the other ten.
- Art handoff: not run on the pack, because Act 3 is not joined there yet. The integrator runs `pnpm art:handoff --game beast` on the join. Expect 13 new kinds times the pose plan's poses.

## Optional steps (A1-optional-steps)

`content/act3/steps.ts` lists Act 3's seven steps in act one's shape (`judge` is first, last, clean, one-cell or or-prize), with the bible's names and pays:

| Room | Step | Judge | Pays |
|---|---|---|---|
| Fence | Close the gap | clean | card |
| Radio | Tell the town it's a storage company having a busy night | the hidden Crawler first | tip |
| Floodlights | Leave one light on for them | or-prize | heal |
| Kennels | Read the kennel chart | clean | tip |
| Storm Drains | Feel down the drain | the Crawler last | gold |
| Gatehouse | Drink their tea while it's hot | or-prize | heal |
| Watchtower | Turn the searchlight on | one-cell | tip |

No room with waves asks for one door, because the first wave is shut in before the next comes. `test/act3.test.ts` holds the steps to the bible and holds each to something its room can meet. The judge and pay in the cage are the integrator's, as for Act 1.

## The join (for the integrator)

1. `content/index.ts`:
   - Append `ACT_THREE.enemies`, `.cases`, `.leads` and `.flags`.
   - People: keep one of each id. Ruth, the Porter, Nan and Gus are also in other acts.
   - `acts`: `ACT_THREE.act` third. It has an opening and an ending and no closing.
2. `map`:
   - Append `ACT_THREE.kinds` to the `open`, `odd`, `hard`, `middle` and `post` pools. The pools filter by act.
   - Merge `passed` with Act 1's and Act 2's. The gate lines up every act's walked-past rooms from it.
   - Concatenate `scenes`, and merge `caseRows` and `follows`.
   - `test/act3.test.ts` builds this join in memory (`plan`, `joined`).
3. The client's captions can read `ACT_THREE_ROOMS` (case, scene, kind) in place of the fixture's Act 3 rooms (`client/fixtures.ts`).
4. `bible/plan.ts` counts: Act 3 adds 13 kinds and 17 encounters.

## Measures (scratch, dev seeds)

- `test/act3.test.ts`:
  - 120 dev seeds give Act 3's plan no `mapFaults`.
  - At the gate, all six walked past (the probe's three Hard rooms of Act 1 and Act 3's three) come in, the board never holds more than three, and the fight is won.
  - Whole Act 3 runs end, never capped, for greedy and random on Regular and Hard (6 seeds each).
- Beast tests: 46 files, 1279 passed. Typecheck clean.
- Fights. The client's winning deck (an Act 1 deck), t2, Regular, 5 seeds, from 70 health:
  - Plain rooms: all won, for 9 to 45 health (mostly 23 to 37).
  - Hard rooms: all won, for 36, 26 and 41.
  - The same deck loses 0 to 22 in Act 1's rooms.
- The gate:
  - Lost from 70 health at 0, 2 and 4 walked past.
  - Won 5 of 5 from 200 health for about 130, so it is not a soft lock (LN154).
  - Its weight, measured by changing one thing at a time: the count of 2 adds about 56, the two yard things about 55, and hiding and forgetting about 8.
  - Forgetting fires in self-play: t2 had 10 of 42 turns with SCP-3125 loose, greedy 7 of 40.
- Growth from Act 1 (`enemies.reference-ratio`, advisory; no check reads it):
  - A plain room's nerve grows 3.5 times (the reference grows 3.1).
  - Its first turn's hits grow 1.8 times, and one thing's peak hit 1.7 times (the reference grows 2.8).
  - A Hard room's nerve grows 2.3 times (the reference 2.9).
  - These are left to A6.

## Checks on a scratch join (Act 3 as the only act)

- Passed:
  - `content.board-ways` (gate): 295 examined.
  - `fights.harder-pays` (gate): 6 examined.
  - `content.map-made` (gate): 500 maps.
  - `story.dates-agree` (gate).
  - `story.optional-step-pays`: 31 examined.
- Failed, but only because of the join itself:
  - `story.seams` (advisory) reads "seam 1-3", because Act 3 stands alone. The bible's seams 1-2 and 2-3 pass.
  - `content.act-seams` examined 0 for the same reason.
- `content.boss-threatens`: the lab's boss reading finished neither in 600 s nor in a second, niced run of about 7 minutes on the shared machine. It was still on its p4 trust step when I stopped it. Every move of SCP-3125 and of the three Hard things hits, so none of their turns does nothing. This check and the whole loop are the integrator's to run on the real join.

## Asks

- Answered:
  - G2-act3-unknown: the radio is on row 2.
  - G2-gate-row: at most three on the board, with the line shown.
  - G2-gate-crowd: the cap is built, and the gate's weight is A6's.
- Filed to graphics:
  - A4-gate-porter: the screen draws neither the Porter nor the line.
  - A4-act3-cast: art ids and rows.
- The stage's four:
  - Act one closed T5-gus-early and T5-walked-hard. Act 3's half of T5-walked-hard is the gate above.
  - Act one declined T5-block-job and A1-optional-steps to the integrator. Act 3's steps are written.

## Decisions

- The Porter is a Scene, not an enemy. The bible's close, which has him still at the gate, wins over synthesis 12.4.
- The line is derived from `map.passed`. It needs no list of other acts' ids.
- At most three on the board (`OPEN_MOST`). The cleared hook brings three at a time, up to three times, which covers nine Hard rooms.
- No new `CageEvent` or `ThingMark` id: the client maps both exhaustively. Forgetting shows as the heal and as the hiding mark's tip.
- SCP-3125 is sized as synthesis 12.5 says (count 2), not to the Act 1 deck. LN432 has A4 size the bosses, and A6 tunes them against a three-act deck.
- The fog's companions are Crawlers, not Walkers. The fight probe won 1 of 5 with Walkers and 5 of 5 with Crawlers.
