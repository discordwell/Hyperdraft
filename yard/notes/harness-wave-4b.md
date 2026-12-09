# Wave 4b: Q4a checked and integrated

2026-12-08. The integrator's record for the players' unit Q4a of `docs/yard/harness/BUILD.md` (wave 2's row, "the
leaf and the rollouts"; this wave's brief: the leaf, the stall, Rest and the owner's two claims), built in the worktree
yard-w5 on branch `yard-w5`. HA, the unit built beside it, was committed by the maintainer as efde838c before this
integration began, and its follow-up HA2 was checked and merged into the trunk on `yard-ha`
(`notes/harness-HA2.md`); the late note for this wave says to integrate Q4a only, so HA was not committed or planted
again here. Working notes: `notes/harness-wave-4b.notes.md`. The builder's notes: `notes/harness-Q4a.notes.md`.

| Commit | What |
|---|---|
| 607e394f | Q4a as built, with the line it asked for in `content-anchor/bin/baseline.ts` |
| 7bd15705 | The check's fix: the leaf's test for a game's own status ids; the lab report's wrong-way line |
| 9f9c6d2b | Merge of `origin/yard-trunk` (8e0fca85): HA2, the motion join, delve's T6 lane, the stage-end fixes |
| 2bbf8388 | The stage tests hold the live repository's worktrees by path and branch, not HEAD |
| f9c5bfbf | The search's state keys read every status of the game's table |
| 87999e0d | `pnpm game`'s sample of the behaviour digest takes the shortest run of each kind |
| 79f9bc4a | Open, as `it.fails`: the shipped leaf stalls Sluice Gate Nine holding 9 Grit, with its position as a fixture |
| the last | This record and the notes |

## Paths

Every changed path had a unit, and every one was Q4a's. Four of them are in BUILD.md's Q4b row, not Q4a's:
`packages/sim/src/{policy,run-policy}.ts` and the two tables `packages/sim/policy/{prior,run-policy}.json`. This
wave's brief for Q4a named Rest and the stall, and Rest is priced in the run policy, so they are Q4a's here. Q4a also
recorded again `packages/sim/test/trace/digest.txt`, `digest.extra-loose.txt` and `test/text/digest.txt`, because
the bots now play otherwise.

The integrator wrote `packages/content-anchor/bin/baseline.ts` (the line Q4a asked for), two test blocks in
`packages/sim/test/leaf-turns.test.ts`, `packages/discover/src/report.ts` with a test in `wrong-way.test.ts`,
`packages/sim/src/model.ts`, `packages/sim/test/behaviour-digest.test.ts`, a test block in `room-again.test.ts` with
the fixture `packages/sim/test/fixtures/stall-sluice-gate-turn30.json`, `harness/test/stage/stage.test.ts`, and the two
notes files. No script line, loop step, workspace or lockfile change was needed. `pnpm install --offline
--frozen-lockfile` reports the install up to date after the merge.

## What exists

- **The leaf prices statuses over their turns** (`packages/sim/src/eval.ts`). Each status is read from the game's own
  table by its behaviour and how it ticks, never by its id. The weight `statusTurns` prices the player's statuses over
  the fight's turns. A stack that adds to hits is worth one damage on every hit the deck lands a turn, up to the enemy
  HP left to take. An enemy's statuses are priced over its life: its Grit by its pattern's hits, Exposed and Shaken by
  the damage they change, Bleeding by what it ticks. The old flat values are still there as weights, now 0.
- **A returning wave is priced as fresh** (`waveAgain`, `roomAgain`). Rule 182 brings an elite's or boss's last wave
  back each time the room is cleared. A weak remnant on the board is no longer read as cheaper than the room after a
  fill. This ends the stalls the trace recorded: Ashworth's Mirrors at 175 turns, the Spur at up to 344. Another
  stall, of the player's status term, remains (Open).
- **`LEAF_AT_THE_TAG`** plays the leaf of the anchor's tag exactly: the flat values and every weight added since at 0.
  The anchor's shipped expert reads it under its pinned weights.
- **Rest is priced by the fights to come** (`packages/sim/src/policy.ts` `actRisk`). The feature `restLow` is now the
  chance of a death a Rest takes off the act's fights still to come. Its weight is the table's own price of a death
  (305.69 in `run-policy.json`, set by hand and marked `edited`; the prior 130).
- **The wrong-way list** (`packages/discover/src/pilot.ts` `wrongWay`). It lists each card whose best use is clear of
  its others while the pilot takes another use more often. Every lab report now prints it under each mode table
  (`report.ts` `wrongWayLine`).
- **Tests**: `leaf-turns.test.ts` (the Grit card held and spent for Grit on a long fight, and holding it wins more,
  24 shuffles), `rest.test.ts`, `room-again.test.ts` and `room-again.soak.test.ts` (the stalls' own positions as
  fixtures), `wrong-way.test.ts`.

## The check, as BUILD.md words it

Two of BUILD.md's four lines pass. The boss line fails on every reading, the builder's and the integrator's. The
wrong-way line failed on the builder's shell and passes on the integrator's fresh one. The lab readings were run
again on new seeds: builds from the expert's Act 1 runs on dev[600..624), against the builder's dev[400..424), and
new shuffles (`scratchpad w4b/lab.ts`, a copy of the builder's `lab.ts` with only its seeds changed). Each ran on 2
workers.

| BUILD.md line | Result |
|---|---|
| The Grit card is spent for Grit when that is plainly right | **Pass.** `leaf-turns.test.ts`, run again at the head: on turn 1 of a long fight with an energy to spare, the expert holds Spit on Your Hands and spends it for the Grit; the tag's leaf plays it for 5 |
| A status is valued by stacks, hits to come and turns left, on a fight where the new leaf and the old choose differently and the new choice wins more | **Pass.** The same file: over 24 shuffles, holding the card wins more fights and more HP, with the paired interval above zero (the builder measured +8.9 [6.5, 11.4] HP and 26 against 9 fights won at 40) |
| On the anchor's bosses the lab's fight value rises against the old leaf, interval above zero | **Fail.** The integrator's reading: 19 builds, the 3 Act 1 bosses at 70 HP, 8 shuffles, 456 paired fights: new 55.29, old 58.23, **-2.9 [-3.6, -2.3]**. The builder's: -1.4 [-2.1, -0.7] (384 paired) and -1.8 [-2.7, -0.9] (192). Every leaf wins every one of these fights, so the line reads HP left at full HP |
| The "used the wrong way" list is empty on the anchor's Act 1 | **Pass on the integrator's shell, fail on the builder's.** On the integrator's shell (the median of the 19 builds; 21 cards, 48 fights an arm) the list is empty for the shipped leaf. The tag's leaf lists Duck and Walk It Off on that shell. Spit on Your Hands is spent 80% of draws by the shipped leaf and played 6%, its spent text +8.5 [5.5, 11.5]; the tag's leaf spent it 52% and played it 36%, its spent text +2.8 [0.5, 5.0]. The builder's shell listed Index Cards for the shipped leaf and none for the tag's: Index Cards' play read +3.0 [1.1, 4.9], and it was spent 46% of draws against 26% played |

The boss line fails because the leaf prices an enemy's statuses over its whole life. At full HP that costs HP in boss
fights every leaf wins anyway. The same pricing saves runs in elites: on the anchor's whole Act 1 the shipped leaf won
81.5% against the tag's 71.0%. The builder tried a leaf that kept the enemies' statuses at the tag's flat values.
It read +1.1 [0.5, 1.7] on these bosses but lost 11.0 [5.0, 17.0] points of the anchor's Act 1 and 13.7 points of
Four Dollars' every-elite line. So the builder shipped the leaf that wins runs and reported the line as it reads. By
BUILD.md section 0, Q4a is not done until its check passes. It is integrated because it wins more on every line
measured. The boss line, and a stall of its own that the census found, are left open (below).

The brief's other items each have a test that passes at the head: `rest.test.ts` (Rest at a sixth of HP late in the
act, never at full HP), `room-again.test.ts`, and `room-again.soak.test.ts`. The soak test plays the stalls' own
positions as fixtures: 4 pass, 108 s on 1 worker.

## Plants

Each plant was put in a scratch copy of `yard/` (its `node_modules` a link to the worktree's), never in the
worktree, and run there.

| Plant | Result |
|---|---|
| The player's hit bonus priced over this turn alone, not the turns left (`playerStatusWorth`) | Red: `leaf-turns.test.ts`, 3 tests (the Grit card held, holding it wins more, a Grit stack far above the tag's 2) |
| The leaf values a status only under its classic id, on the player and the enemies | **Green before the fix:** every fast test of sim, discover, content-probe, content-anchor and players. Q4a says the leaf reads statuses "by behaviour, never by id", but Four Dollars and the anchor keep the classic ids, so nothing tested it. Now red: `leaf-turns.test.ts`, 2 new tests (7bd15705) |

**The fix.** Two tests in `leaf-turns.test.ts`, in "the leaf reads statuses from the game's table, by what they do".
The first gives the game a fifth status, Rush (a hit bonus that fades each turn, as the probe's). Three stacks of Rush
must be worth more than nothing and less than three of the lasting Grit. The second renames the hit bonus to `might`.
Two stacks must be worth what two stacks of Grit are, on the player and on an enemy. With the plant both fail; without
it both pass. Wave 4a listed "the bots value the four classic ids only" as open. Q4a's leaf closes it, and this test
now holds it.

Three other files failed in the scratch copy under both plants: `bench.test.ts`, `game-arg.test.ts` and
`players.test.ts`. They are the copy's own failures. The first two waited past their timeouts for the machine's worker
lock. The third reads the playtests folder, which the copy left out. All three pass in the worktree, inside `pnpm
game`.

## A fix found on the way: the search's state keys (f9c5bfbf)

Wave 4a named two places that read the four classic status ids: the leaf and the search's state keys
(`packages/sim/src/model.ts` `nodeKey`, `outcomeKey`). Q4a fixed the leaf only. The keys built each unit's status part
from `grit`, `exposed`, `shaken` and `bleeding`. So two states that differed only in a game's own status had the same
key: a fifth status such as the probe's Rush, or the four under other ids. The turn search then pruned the second as a
state it had already seen. The keys now read the table's ids in its order. The test is in `leaf-turns.test.ts`: two
states that differ only in Rush, on the player or on an enemy, get two node keys and two outcome keys. It is red on the
old `model.ts`.

The keys are only compared for equality: the search's seen sets, a plan's kind, and `bots.ts`'s plan key. On Four
Dollars and the anchor the new keys are the same strings as before: a script compared them over 1,232 encounter states
of 8 greedy runs on Hard, and none differ. So the trace stands without a new run. On the probe each key gains Rush's
part. Rush is 0 in every probe game except `probeFive`, so the classes are the same there too.

## The players' numbers, before and after

These are the builder's readings (`notes/harness-Q4a.notes.md`). The bot before is a snapshot of the packages at
81c2febd, and after is the shipped bot. Both play Hard on the confirm seeds, paired by seed, on 2 workers. The
integrator did not run these batteries again: on 2 workers they are hours, and the machine was full of other runs'
labs throughout.

Act 1 alone (content-noir's `noirAct1`), confirm[0..300). Each cell is won share; "paired" is after less before.

| Line | Loose before | Loose after | Paired | Extra loose before | Extra loose after | Paired |
|---|---|---|---|---|---|---|
| The expert | 85.0% | 88.3% | +3.3 [-0.3, +7.0] | 98.0% | 99.3% | +1.3 [-0.3, +2.9] |
| Safe (no elite) | 85.3% | 87.0% | +1.7 [-1.9, +5.2] | 97.0% | 98.3% | +1.3 [-0.9, +3.6] |
| Every elite | 26.3% | 49.0% | +22.7 [+17.2, +28.1] | 22.3% | 35.0% | +12.7 [+8.1, +17.3] |
| Timed | 39.0% | 62.7% | +23.7 [+18.3, +29.0] | 42.3% | 57.0% | +14.7 [+9.9, +19.5] |
| Ready | 71.3% | 82.7% | +11.3 [+6.7, +16.0] | 81.7% | 91.3% | +9.7 [+5.6, +13.7] |
| The owner's deck | 87.7% | 92.0% | +4.3 [+0.6, +8.1] | 91.3% | 94.7% | +3.3 [+0.1, +6.5] |

Rests a run went from 0.00 on every line to 0.11 (the expert), 0.62 (every elite) and 0.98 (timed) on loose. On
loose, deaths in fights entered under half HP fell from 94 to 67 (every elite) and from 83 to 32 (timed). HP into the
boss rose from 27.1 to 32.9 (every elite) and from 30.6 to 37.7 (timed). The late note of 2026-12-07 20:45 said no
sim line ever rested and that elite routes read 6 to 23 points too low; this answers it.

Whole runs (three acts), the expert, confirm[0..40):

| Tuning | Won before | Won after | Paired | Capped | Fights past turn 60 | Longest fight |
|---|---|---|---|---|---|---|
| Loose | 47.5% | 52.5% | +5.0 [-7.1, +17.1] | 0 and 0 | 6 and 0 | 344 turns and 16 |
| Extra loose | not read | 72.5% | | after: 0 | after: 0 | after: 16 |

The extra-loose "before" was stopped after 7 hours on 2 workers: its last two runs were stuck in the stall this unit
removes, and the script writes only at its end. The two trace records agree with this. On loose, `run expert hard
1063045` took 2,605 actions before (Ashworth's Mirrors at 175 turns) and takes 1,219 now. On extra loose, `run greedy
regular 1063024` hit the cap of 20,000 actions in Act 3 before and now loses on day 11 at 591 actions.

On the anchor's whole Act 1 (Hard, confirm[0..200), the same run policy), the shipped leaf won 81.5% against the
tag's 71.0%, +10.5 [+3.9, +17.1], with 24 elite deaths against 52.

The owner's two claims from his run log were read as lab questions. Neither holds at either of two seeds of
shuffles, or in whole Act 1 runs, so no feature was added for them.

- Train of Thought over Index Cards in the Hard starter deck: -0.8 [-3.0, +1.5] and -1.5 [-4.3, +1.3] HP a fight.
- The Fix Is In's upgrade over Gumshoe's in his day-8 deck: -5.1 [-9.3, -1.0] and -1.0 [-3.9, +1.9].

## The second game's asks

The live asks file, `runs/delve/asks.jsonl`, is in the trunk's checkout, which this wave may not touch. It is not
committed, so it was not read. The states below are those HA2's record leaves after its commands
(`notes/harness-HA2.md`, "The second game's asks"). None of the seventeen is Q4a's.

| Ask | To | State | By |
|---|---|---|---|
| T1-story-table | harness | answered | HA: the story checks read a game's telling and its words' folders from its manifest |
| T1-ln5-scope | harness | answered | HA: LN5 scoped to four-dollars |
| T1-ln4-holder | harness | answered | HA: LN4 is a brief line carried at T2, T3 and T6 |
| T1-parity | harness | left | No check yet marks a screen list against a game's parity table (`parityTables` has no caller) |
| T1-refs | harness | answered | HA recorded the fallback; HA2 reads the game's own file once a style is picked |
| T1-clock | harness | answered | da35a63b; `guard.ts`'s header corrected (HA) |
| T1-art-poses | graphics | answered | in the harness, as T6-poses (HA2) |
| T2-chronology | harness | answered | HA: a bible with no chronology reads |
| T2-stop-page | harness | answered | HA: the stop page opens on title, hook and villain |
| T6-refs | harness | answered | HA2: the gate reads the file the manifest names, by path, in the lane |
| T6-poses | harness | answered | HA2: coverage asks every pose the game's pose plan paints |
| T6-partial | harness | answered | HA2: a batch read in part fails and names each picture |
| T6-strongest | harness | answered | HA2: the judgment seats of T2, T6 and T3 on the strongest model |
| T6-plant | harness | answered | HA2: a plant reads the folder the art run's `plants.json` names |
| T6-outline | harness | left | what it needs is in `harness-HA2.notes.md` section 7 |
| T6-screens | harness | left | as above; it also decides which stage first holds composed screens |
| T6-finals | harness | left | as above; `pnpm art:finals` still reads the first game's catalog |

No ask was declined. Two waits that earlier records named for the second game are now answered by this wave:

| Wait | Where it was named | Now |
|---|---|---|
| The bots value the four classic status ids only; a fifth status is played and not valued | wave 4a, "For the second game" and Open | answered: the leaf reads the game's table by behaviour (Q4a), held by the test of 7bd15705 |
| The search's state keys read the four classic ids (`model.ts`) | wave 4a, Open | answered: f9c5bfbf, below |
| No sim line ever Rests, so elite routes read too low | the late note of 2026-12-07 20:45 | answered: Rest is priced by the act's fights to come; every-elite Act 1 +22.7 points on loose |

## The loops at the merged head

The first round of `pnpm game`, the trace gate, the census and the harness steps ran at 9f9c6d2b, the merge. Later
commits: 2bbf8388 (a harness test `pnpm game` does not run; the stage tests were run again after it), f9c5bfbf (the
keys, which leave Four Dollars' play as it was), 87999e0d (a test's sample) and 79f9bc4a (a test and its fixture).
`pnpm game` ran again on all four games at 87999e0d; 79f9bc4a's file passes alone (4 pass, 1 expected fail, 3.5 s).
The bench is `pnpm yard bench`, read just before and just after each run. It gives how much slower a fixed piece of
work runs than on a free fast core, and the loop's budget scales by it, capped at 2.

| Loop | Result |
|---|---|
| `pnpm game --workers 4`, four-dollars, first round | green: 199 files, 3,534 pass, 22 skipped; **728 s** wall, fast tests 706 s; bench 1.65 before, 2.23 after; load 42 |
| `pnpm game --workers 4`, anchor, first round | green, the same counts; **1,227 s**, fast tests 581 s; bench 2.39, 1.96; load 40 to 74 |
| `pnpm game --workers 4`, probe, first round | green, the same counts; **1,298 s**, fast tests 287 s; bench 2.11, 1.43 |
| `pnpm game --workers 4`, delve, first round | green, the same counts; **652 s**, fast tests 299 s; bench 1.56, 1.56; load 18 |
| The same, second round, the lock nearly free | four-dollars **120.8 s** (bench 1.17 before, 1.76 after); delve **176 s**, fast tests 90.6 s after a wait (bench 1.73, 1.20) |
| The same at 87999e0d, the sample fixed | all four green, 199 files, 3,535 pass. four-dollars **111.6 s** (bench 1.65, scale 1.60; after 1.78, scale 1.39); anchor **223 s** with a lock wait, fast tests 131.6 s (bench 1.53, 1.95); probe **140 s**, fast tests 122.3 s after a wait (bench 1.79, 2.24); delve **595 s**, fast tests 121.9 s after an 8-minute wait (bench 2.22, 2.12) |
| The budget | **Met only when scaled.** The budget is 90 s, scaled by the bench up to 180 s. In the first round, 8 of 8 lock slots were held by other sessions' labs, trace and frame sims, and the fast tests ask for 3 slots at once. A lease starts once it holds its share of the least, which a full lock cuts to 1, and vitest's workers are cut to the grant. The step's time starts at the grant, so the 287 to 706 s are runs on fewer workers than asked, not waiting (four-dollars' tests held 1 slot). With the lock nearly free, four-dollars took 111.6 s at a scale of 1.39 to 1.60, inside the scaled 125 to 144 s. No run was at ordinary load (bench near 1.0), where L2 measured 64 to 69 s. Q4a's own share is measured below |
| Q4a's cost in the fast tests | The trunk without Q4a (8e0fca85, a copy) and this branch, alternated, `vitest --project 'game*'` on 3 workers, load 18 to 29: base **81, 73, 79, 83 s**; head 96, 98 s, then **107, 107 s** after the sample fix and the key test (the load rose between). Summed test time: base 162 to 181 s, head 230 to 239 s. Nearly all of the growth is play, not code. The behaviour digest's sample grew from 20 to 52 s: its first greedy run now reaches Act 3, and the expert plays encounter 7300001 through costlier positions. On the same 32 positions the warm expert costs the same at base and head (1,564 ms against 1,573 to 1,596 ms; 142,802 search steps against 144,903). The sample fix (87999e0d) takes it back to 43 s. Estimated at ordinary load: about 65 s at base and about 85 s at head, inside 90 s with little room |
| The trace gate on loose (`node packages/sim/bin/trace.ts --workers 2`) | **identical**: 101 items, 0 differ, against Q4a's record (2,527 s; the lock granted 1 slot most of the time) |
| `pnpm sim:coverage --workers 2` (3,000 encounters and 300 runs each for random and greedy, 500 T2 runs, Tier 0 deep) | **Not finished; stopped.** It started at 9f9c6d2b and was stopped after 6 h 46 min (674 CPU-minutes), its last task still on one thread, so that it would not hold the machine's slots after this session. The random and greedy parts ended in its first 18 minutes. The T2 part is the slow one: one census task (2 dev seeds) took 26.3 s at the trunk without Q4a and 56.7 s at this head, because the better expert plays longer runs. It also holds at least one fight of hundreds of turns (the stall in Open), which Tier 0's deep checks make slower still |
| The census at the soak's size (`node packages/sim/bin/coverage.ts 300 30 20 --workers 2`) | **0 stalemates, 0 problems**; 20 T2 runs, 14 won, **0 capped**; 2,132 s |
| Harness dry run (`harness/test/dryrun`) | 28 pass, 315 s |
| Stage tests (`harness/test/stage`) | 28 pass, 70 s, after the fix below |
| lanes-run tests (`harness/test/lanes-run`) | 8 pass, 65 s, the regate test among them |
| Machine tests (`harness/test/machine`) | 39 pass, 49 s |
| `room-again.soak.test.ts` (Q4a's soak) | 4 pass, 108 s |
| `pnpm yard ledger check` | exit 0; pending 115, none on Q4a (D1 36, Z2 22, Z1 12, Y1 9, X5 8, Q6 5, S2 5, N4b 4, Q4b 4, R1 2, T3 2, X4 2, E3 1, T0 1, U0 1, V1 1) |

**The behaviour digest's sample (87999e0d).** `pnpm game` holds the digest's tests on a sample of the share: the
first item of each kind. Q4a's bots took the first greedy run from 160 actions (lost in Act 1) to 668 (Act 3). The
sample now takes the shortest run of each kind by the trace's record, so a later change to the bots that lengthens a
run moves the sample and not the loop. Encounters stay the first of their kind, since a test pins encounter 7300001's
32 decisions. The sample's own plants (the move of Drunk, the rule change) still pass on it, and the share's sweep in
the soak is unchanged.

**The stage tests' fix (2bbf8388).** The first run had 28 tests pass and the file fail its `afterAll`. That check
holds the live repository to its state before the tests, and it compared `git worktree list --porcelain`, which
holds each worktree's HEAD. Another session committed in its own worktree (yard-shell) during the 56 s run. The check
now compares each worktree's path and branch and leaves out its HEAD. A worktree a test left behind still fails it.

## Open

- **The shipped leaf stalls a case it can close (79f9bc4a, open).** The fire census found it. T2 on Regular dev seed
  1000059 spent 757 turns (4,175 actions) in Sluice Gate Nine, Act 2's boss. Dunne was down, a Sandhog with 3 HP and
  10 Block was left, and one more spend on "Who paid" would close the case. The run then went on. At the trunk
  without Q4a the same run won in 59 s. The cause: the player holds 9 Grit, and the leaf prices the player's statuses
  over the case's turns left (`playerStatusWorth` with `caseTurnsLeft`). So each symbol placed on the last step
  shortens the horizon and costs about what the step's progress pays, and the expert plays its cards and spends none.
  The evidence is from the position at turn 30. The tag's leaf, and the shipped leaf with only the player's status
  term removed, close the case in two turns. The shipped leaf with only the enemies' term removed still stalls.
  The likely fix reads the horizon and the HP cap once at the search's root, so that no plan within a turn changes
  them. It changes play wherever the term binds, so it needs the trace recorded again and the players measured again:
  a unit's work, not an integrator's. `room-again.test.ts` holds the position as an `it.fails`, which turns red when
  the fix lands. The stall is one of 17 dev seeds run one at a time (seeds 1000003 to 1000115, a cap of 5,000 actions,
  tier 0 off); the others ended between 6 and 153 s. Q4a's trace (40 runs on Hard, confirm seeds) had no fight past
  turn 60, so this is a Regular, dev-seed case the trace does not reach.
- **Q4a's boss line fails** (above). The leaf prices an enemy's statuses over its life, which costs HP in boss
  fights at full HP and wins elites. The builder names the pilot refit (`refitPilot`) as the tool, aimed at the leaf's
  step weights against enemy HP in boss cases. It was not run here: it is hours of the lab. Until a refit passes the
  line, a session must not read the lab's boss values on the anchor as the leaf's worth.
- **The wrong-way line depends on the shell.** One shell lists Index Cards and another lists nothing. A gate at zero
  (DESIGN 4.1) needs a fixed shell or several shells to be a gate. The refit above is the tool for this line too.
- **Rest's weight is set by hand.** `restLow` is 305.69 in the shipped table, the table's own price of a death, and
  the table's `about.edited` says so. A refit (`pnpm sim:fit`) holds it at its prior, 130, against a fitted
  `eliteDeath` of about 305. The next refit should price it from `eliteDeath`. The newcomer's table keeps `restLow`
  3.2, fitted to the old feature, so its Rest at low HP is priced lower than before. Refitting the newcomer is its own
  step (`sim:calibrate --fit` moves every board weight).
- **Not built this wave.** DESIGN 4.1 also asks for rollouts to the end of the fight at elites and bosses, and for a
  card to be worth more when it will come round again. Both are in BUILD's Q4a row ("the leaf and the rollouts"). This
  wave's brief named the leaf, the stall, Rest and the owner's two claims, and neither was built. The run policy's
  existing rollouts (`lookahead.ts`, card rewards and the Fence) are unchanged.
- **Recorded files.** Q4a recorded again both trace digests and the text digest. A branch that changes the engine or
  the bots and records them again will conflict here. Record them again after the merge; do not merge their lines.
- **Q4a's cost in `pnpm game`.** The better bots play longer runs and costlier positions, so the fast tests take about
  20 s more under the same load (above). The sample fix took back 9 s. At ordinary load the loop should sit near 85 s
  of its 90. A later unit that lengthens play again will push it over.
- **`pnpm game` and the worker lock.** The fast tests take 3 slots at once (`withSlots`, the least equal to the want).
  They wait behind every older claim of 1 slot. Other runs' labs held all 8 slots for the whole hour, so every run
  here waited for minutes. HA2's record found the same. Whether a loop's tests should be served ahead of sims is the
  lock's design (E1), a maintainer's call.
- **The trunk moved after the merge.** `origin/yard-trunk` is at 36f8b6b8: 23 commits since the merge, X5's client
  shell and the forks and slice stages' texts. None of them touches a file this branch changed since 8e0fca85, so the
  maintainer's merge is clean by file. It was not merged again here: it changes the loops, the lockfile and core's
  manifest, and would want every loop again on a full machine.
- **Not run.** The extra-loose trace gate (about 37 minutes on 2 workers; the builder recorded it, and nothing since
  touches the engine or the bots). The before and after batteries again. The whole `pnpm game:soak` (its gameplay
  steps, the slow tests, the sweeps and the census, beyond the trace gate and `sim:coverage` run here). All three were
  left out because the machine's worker lock was full of other runs' labs.

## For the second game

Run each command from the trunk's `yard/` folder after this branch is merged.

**The regate.** A stage whose gate failed on a fault in the harness is read again once the fix is on the trunk. The
regate merges the trunk into the lane first, then reads the failed round's gate. The fix round it opened is given
back, and the ceiling is untouched.

```
pnpm yard advance --game delve --regate <stage> --why "<what was fixed in the harness>"
```

It is refused when the stage has moved past that round, when the round's gate opened a round of another role, when
the stage holds no lane, when the lane changed since the round's checkpoint, or when the trunk does not merge clean.
Each refusal says which. Otherwise run the plain `pnpm yard advance --game delve`.

**The references.** `yard/games/delve/game.json` on the trunk names the style stage's own file by path
(`art.references: docs/yard/delve/style/references.json`). The art check and the gate read that file in the checkout
they run in. Nothing needs recording again for delve. The fallback in the harness's folder,
`tools/art/check/references/delve.json` (T1's 43 references, with no picked style), is read only by a game whose
manifest names no references. To refresh that fallback from a research stage's and a style stage's measures:

```
node tools/art/check/record.ts --game delve --from ../docs/yard/delve/research/references/references.json --from ../docs/yard/delve/style/references.json
pnpm yard art check <batch folder> --game delve      # prints which references file it read
```

**The stop page.** It opens on the game's title and grade, then the hook and the villain. At the theme stop it then
shows the story's one page (the "On one page" section of `docs/yard/delve/story/synthesis.md`) and the picked style's
composed screens, `art-runs/yard-delve/style/<kept style>/screens/`.

```
pnpm yard stop <n> --game delve            # writes runs/delve/stops/<n>/index.html
pnpm yard stop <n> --game delve --marks    # the marks page first
```

The page holds no composed screens until the graphics lane copies the picked ones into
`art-runs/yard-delve/style/print/screens/` (HA2's look ahead, T8).

**The players.** delve's pack may name its statuses as it likes. The leaf reads each one by its behaviour and how it
ticks, a fifth one included, so delve does not need to keep the classic ids. Its weights are still the first game's
until stage A2 fits a pilot for the game (DESIGN 4.1). The trace gate is the first game's: a game whose manifest names
no `trace` has no gate, and `node packages/sim/bin/trace.ts --game delve` says so and plays nothing.
