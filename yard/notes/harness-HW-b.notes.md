# Harness HW, builder B: notes (2026-12-13)

Progress notes; the report is `harness-HW-b.md`. Continue from the last line.

## For builder A: the progress file (HW-2a writes, HW-2b reads). Version 1, proposed 2026-12-13

Path: every lab tool takes `--progress <file>`; without it the file is `<the tool's --out>.progress.json` (beside its
out file), and a tool with no `--out` writes none unless given one. A job's plan names the file of each measure it runs.
The file is rewritten whole (a temporary file in the same folder, then rename) when a chunk starts, when one ends, and
every 30 s while the tool lives (the heartbeat: `updated` stops moving only when the process is gone or its main
thread is stuck, and `pid` tells the two apart).

```ts
type Progress = {
  version: 1;
  tool: string;            // "discover:growth", "discover:census", "sim:runs", ...
  game: string;
  pid: number;
  started: string;         // ISO
  updated: string;         // ISO, the heartbeat
  state: "running" | "done" | "stopped" | "failed";
  total: number;           // chunks in the measure
  done: number;            // chunks finished (played or read from the cache)
  cached: number;          // of done, read from the cache
  running: { key: string; arm: string; seeds: [number, number]; started: string; seconds: number }[]; // oldest first
  fence: { basis: number; q1: number; q3: number; iqr: number; stuck: number; stop: number } | null; // seconds
  fenceWhy: string | null; // why there is no fence yet ("3 of 10 chunks played"), null when there is one
  stuck: { key: string; arm: string; seeds: [number, number]; seconds: number; replay: string }[];
  stopped: { fault: "lab.chunk-stuck"; key: string; arm: string; seeds: [number, number]; seconds: number; replay: string } | null;
  error: string | null;    // state "failed": the thrown message
};
```

`replay` is a command run from `yard/` that plays that chunk alone (`pnpm discover:chunks one ...`). The fence rule is
below once settled; A reads `stuck`, `stopped`, `running[0]` and `done/total` and decides nothing from the times.
A, please write in your notes whether this shape serves `yard status`, `STATUS.md` and `yard wait`; I keep it until
you say otherwise.

## Log

### 2026-12-13 10:20 item 1, the counts reading: theory before the runs

Scratch: `yard-hw-scratch/b/yc` holds a copy of beast from the lane `yard-trunk-lanes/harness` at `892d49502` (T5 r6's
checkpoint merged with the trunk), with `packages` and `harness` linked to this worktree. The lane's own core diff (a
kept card's last copy, `fence.ts`) is not in the copy's core, so the shop may thin a kept card the lane keeps: a small
difference in decks. Probe `probes/counts.ts` runs `content.counts-explained` there under one lock slot.

Theory, before (this branch's base): the four counts the fix round names read as T5 r6 read them, give or take a few
fights for the fence difference: Fright and panic pass (raised by cards in ~150 and ~135 fights, by the turn in none);
the big noise stands in ~24 fights and shows what it does in ~14 (fails, under the line of 24); open dares stand in ~53
and show in ~13 (fails), their moves only "costs the hero at turn-end" or "as the next turn starts".

Theory, after (a): open dares show "pays" at the turn's end in most fights where a dare is won; I expect moved to rise to
~35-45 of 53 (a won dare is the common case where the player bets on a door it will shut). It then fails
`content.count-says-otherwise` until the game claims `pays` at `turn-end` (its sentence says "money if my door shut on
that many"): the game's line, not the harness's, for its next stage.
Theory, after (b), the reader played after its makers: the big noise is raised before Air Horn in the 19 hands that held
Hello with Air Horn, so it shows in ~25-30 fights (passes the line of 24 if it still stands in ~24+; stood may rise too,
since a maker played first with a reader in hand makes the noise stand).

### 10:35 item 1 (a) and (b): read on the copy, and where I was wrong

- Before: Fright 141 stood / 133 shown, panic 123/106 (pass). Big noise 23/14: in this copy it stood one under the 24
  runs, so it was listed seldom met (the lane read 24/14 and failed; the copy's fence differs). Open dares 49/12, fail.
  Theory held within a few fights.
- After (a) alone, the money move: open dares 49/28, `pays@turn-end` in 16 fights; they now fail only
  `content.count-says-otherwise` (the sentence's claims lack `pays`). I guessed 35-45 shown: wrong, 16 fights pay and
  12 forfeit. With the claim `{ move: "pays", when: "turn-end" }` added in the scratch copy, the dares pass. The
  fight's own pay as it is won read as `pays` under Fright and bars (123 fights): mended, money is read only where
  both steps end the fight alike ("ends" says the rest).
- (b) first form, makers before their reader by the share probe's roles: no card was found to make the noise. The
  noise reads 0 unless a reader is in hand, and the probe plays a card alone: the gated makers of T4-gated-makers. The
  first "after" run moved the noise from 14 to 22 by chance (the Hype reorder changed the runs), not by the rule. Share
  now probes each card again with the count's reader held: 18 cards make the noise, and 4 more make Hype.
- After (a)+(b)+gated makers: noise 31 stood / 15 shown, still fails. I guessed 25-30: wrong. Diag
  (`probes/diag-noise.ts`, the "with" runs): of 71 turns where the noise stood, a reader was played after it in 36; in
  the other 35 the reader was in hand and playable at the turn's end and the player ended the turn. T2 and a search 4x
  as wide from that state play no reader in 35 of 35; from the turn's start they play a reader at a standing noise in
  4 and 6 of 35. So the player is not the cause: the noise stands with a reader in hand whose play the cage cannot bear.
  That is the game's finding for its next round (the noise shown while a reader is in hand, LN90's question).

### 10:31 item 1 (c), T5-search-order: the cause by a probe

Theory before the probe: the beaten turns are mostly a set-up line whose first plays rank just past the beam at depth
1 or 2 (H2), a few the node cap. Probe `probes/search-order.ts` (beast copy, T2 at its defaults against 5x, 6 runs,
every second turn start, 63 turns): 7 beaten (11.1%); in all 7 the wide line left the reference's beam at depth 2 (6)
or 3 (1), ranked 11th to 38th of 36 to 54 nodes, and the beam that dropped it held 10 nodes of 1 to 4 outcomes (mean
4.7 nodes an outcome; one turn's beam was one outcome ten times over). I was right that the line falls at a shallow
depth and wrong on why: the beam's width is spent on the same cards in other orders and on the other copy of an equal
card (nodeKey keeps the discard order and each uid, so these are not merged). The node cap never bound.
Mend tried: T2Params.distinct, the beam keeps one node of each outcomeKey. Theory: the beaten share falls to 3-5%.
Read (`probes/search-order2.log`, 30 runs, every turn start, 650 turns): plain T2 beaten by its 5x on 33 (5.1%); with
`distinct` beaten by its own 5x on 3 (0.5%) and by the plain 5x on 2. Wrong again, in the good direction: I guessed
3-5%. Every beaten plain turn was dropped at depth 1 to 3 (26 at depth 2), ranked 11th to 39th. The switch is
`T2Params.distinct` (`--distinct 1`), off when absent: the trace's skills do not set it, so the first game's trace
cannot move. The measuring rung sets it once the checker adds `"--distinct", "1"` to `RUN_SEARCH`
(harness/jobs/ladder.ts, not mine). T5-leaf-after-end answered in the contract (core `Mechanic.value`'s doc).

### 10:45 item 2: the progress file, the fence and the stuck chunk

Built: sim `progress.ts` (the file, `fenceOf`, `ChunkStuck`, the kept chunk), both pools write it (discover `Pool`'s
fourth argument; sim `runJobs`' fifth), the discover tools growth, census, boss, strength, routes and tiers take
`--progress` (default beside `--out`) and end with exit 3 on a stuck chunk (`measureOn`); `pnpm discover:chunks
status|missing|one` (the session's three scripts as one tool: one tool, not a flag on each, since a kept chunk is the
tool's own job input and the three readings are the same for every tool); sim `step-watch.ts` (`--watch N` prints a
run's and a rollout's every Nth step and any decision over 3 s); the rollout cut's test hook `LookaheadParams.fightTurns`.
The fence: Tukey's far-out fence Q3 + 3 IQR, floored at 3 Q3 so tight chunks (IQR near 0) do not call a slightly slow
one stuck; the stop at Q3 + 10 IQR floored at 10 Q3. Under 3 finished chunks no fence; 3 to 9, twice as wide and no
stop (too few to stop a measure on); cached chunks count at their recorded time, so a resumed measure has its fence at
once. Set aside: a fence by arm (arms differ in length; with arm-major order the first chunks of a long arm would read
stuck against a short arm's fence; the floors and the stop's width cover the factor I have seen, 3x).
Theory for the plant (`discover/test/stuck-chunk.test.ts`, 12 plain chunks of about 1.5 s, one with the rollout cut
raised to 1e9): the fence near Q3 1.6 s, IQR 0.2 s, so stuck at about 5 s and stopped at about 16 s after the planted
chunk starts; the measure fails with ChunkStuck naming arm "planted" and seed 1000101.
Read: the planted chunk named stuck 5.0 s after it started and stopped at 15.8 s (fence Q3 1.56 s, IQR 0.24 s, stuck
4.68 s, stop 15.6 s); the theory held. Through the tool (`probes/stuck-run.ts`): exit 3, the fault line with the
replay; `chunks status` and `missing` name it; `chunks one <kept> --watch 3000` prints the rollout at turn 5,802 of the
boss fight against a Wall at 999,912,316: the second game's class, found in 20 s. The checks that read a lab measure
(`lab-result.ts readLab`) fail with `lab.chunk-stuck`, the chunk and its replay, whether an older result is beside it
or none (`harness/test/lab-stuck.test.ts`). sim:cause writes its progress too. Not done: the in-gate fight readings
(`checks/fights/run.ts`, `fight-ends-read.ts`) pass no progress file; for A: also read `runs/<game>/lab/*.progress.json`.

### 10:54 item 3: the contract probe where a beaten thing stays

Fixture `harness/plants/mechanic/stays-base.ts` (a pen with `atZero: "stays"`, a cleared say on the risk module, a
progress that rises with every press). Reproduced before any change (`harness/test/contract-stays.test.ts`, red on the
old check and plant): `mechanic.cleared` "held open 4 times" at the probe's first state, so no walk ran
(T4-cleared-stays); and the held-falls plant passed: its progress was the larger of the module's own and the count
(T4-held-falls-masked). Mended: the probe fells a room through core `defeatEnemies` where the game keeps foes at 0; the
plant's progress is the held count alone. On the beast copy the plant still passed: every let-go in 24 of 24 won the
fight (everything was in the cage), so no fall was read inside one (T4-probe-held's class). A new walk plays cards only
until something is held, ends turns on the empty payload, and after two in a row lets go where the fight goes on, on
three runs from the starter and three from the risk deck; on the copy it catches the plant ("fell from 0.5 to 0 ...
after endTurn:hold") and passes beast itself; the dare with a cleared say passes (it failed on the old check).

### 10:55 asks T5-loss-read-as-lock and T5-lock-healthy

Core `CountDef.empties: "turn-end"` says the module empties a count at every turn's end by rule; the reading of fights
that cannot end does not record such a count as the player's work. `healthyAt` reads the hero against his most health.
Test `packages/sim/test/lost-not-locked.test.ts` (a heap the module empties: work-undone without the field, none with
it, red with the filter off; 13 of 70 is not healthy). Beast's next stage: its cage's push and bars state
`empties: "turn-end"`.

### 10:56 ask T5-growth-table

`balance.growth-pays` makes the census first at a gate, and reads again a growth result whose table found no census of
its content while one is beside it now (`harness/test/growth-table.test.ts`).

### 10:59 ask T4-count-same-step

Core `StepOptions.betweenTurns` (run after the turn's end and before the foes' turn; `endTurnThroughEnemyTurn`'s new
last parameter), unused by every step that does not pass it, so no record moves. The counts reading reads each count
there on every end-of-turn step and, for one raised from none, takes the step again with the raise set back (its log
quiet: a count's `set` may emit). Test: the grudge in `harness/test/counts-reading.test.ts` (red on the old reading).
On the beast copy, Cornered: stood 4, moved 1 (`stops@turn-end`) before; stood 6, moved 5, `costs@foes` 5 fights after,
its claim shown; seldom met (6 of 24), so listed. Theory was "Cornered shows costs in the foes' turn": held.

### 11:05 ask A1-forecast-bounds and T1-threat-loot

`EndTurnPayloads.before` names a fire at -1; a fire's tier has no top (`harness/test/mechanic-contract.test.ts`, its
tier-99 case now passes and a tier of -1 fails). FoeTurn.gold and the boss reading's money taken
(`harness/test/boss-loot.test.ts`). `packages/sim/test/harness-books.test.ts` R27 times out at 13 s alone, on the base
code as on mine (load 9 to 24): not a fault of this branch.

### 11:10 asks A1-fence-one-choice, G2-fence-one-way, G2-fence-buy, G2-after-raise (T7-rest-seen's core half)

A buy or a removal at the Fence that leaves nothing to pay for leaves it as leaving does, and a module's act on the
board that leaves one way goes on: on a map always (as `startDay` already does on arriving), on the lead board where
`oneWay` is "on". The first game is on the lead board with `oneWay` unstated, so its records cannot move. Test
`packages/core/test/run/one-way-steps.test.ts`, red on the old fence and days. The step's log says what was bought,
taken out or raised; drawing it on the page the step comes to is C's (T7-rest-seen's page, the map's move first).
games/stub-map plan.test times out at 7 s alone at load 13, on the old fence and days too.

### 11:13 asks A3-tick-credit and T7-pen-source (core halves)

`Tuning.tickCredit: "stacks"` (absent: the first game's play) keeps each unit's damage-over-time stacks by the source
that put them on (`enc.lots`) and shares each tick across them, largest remainders first, each share's hp event naming
its source; lots fall with their stacks. EffectSource gains `{ src: "module", id }` and Mechanic `cause` (the words a
loss it causes is told by); the narration line that names it is C's (`narrate.ts`, where a tick's `by` now names a
card on a game that credits ticks). Test `packages/core/test/engine/tick-credit.test.ts`.

### 11:16 asks A3-block-strip, A3-move-foe, A3-guard-stays, T3-lose-for-run; the intro's data (core halves)

Core verbs `loseBlock`, `moveEnemy`, `loseForRun` (Exhausted now, out of the deck as the fight ends with
`cardRemoved`, as a card for the fight alone goes); Mechanic `keepsBlock` read before rule 13 drops the hero's Block;
`Content.intro` (IntroData). Test `packages/core/test/engine/module-verbs.test.ts`. The tick credit's shares now use
whole numbers (core's determinism lint failed my float shares in e116d0262; the core suite, 536, passes).

### 11:18 to 11:30: A3-seeds, A1-forecast-words, A1-story-command, A1-loops-blind, T5-relic-value, T5-card-now (core)

`FirstChoice.draw`; the forecast line in the game's words; `LogLine.scenes` and `story` reprinting the last scene;
the loop probe lays a turn that begins with nothing to play through the module's grown payloads and counts its fires
(the X4 cairn reads 1 to 3, was 0); `Mechanic.relicWorth` weighed by the run policy as a passive's health a fight;
`Mechanic.amountNow` for C. Trunk merged at `adda9e0cf` (intake and ledger rows only). The trace gate started at
11:19 on `adda9e0cf` (core and sim frozen for it but for optional members no game states and the loop probe, which
the trace does not play). The live games' suites on this branch: delve's forecast pin (`probes-r3`, "After it: HP")
and beast's `it.fails` on T4-held-falls-masked now pass the probe; last-train and only-skating pass. Load 46 to 77.

### 11:32 to 11:46: the stop bound, routes at a run's tier, map marks; the trace

The stub's growth (20 chunks, Q3 0.11 s) drew a stop at 1.1 s: the stop is now no less than three times the slowest
finished chunk. `discover:routes --tier N|reached` and `bold.routes` counting a route found only there
(`routes-tier.json`). `CaseDef.marks` on `MapStopView`. The trace gate at `adda9e0cf`: 101 items, 0 differ, identical
(1,657 s). Then `pnpm game --game four-dollars --workers 2` at the final head.

### 12:45 the finish

`pnpm game --game four-dollars --workers 2`: 37 of 38 steps ok (fast tests fail only beast's `it.fails` and delve's
forecast pin, both this unit's mends). The first run of it found two real faults of mine, mended in `83af9ea86`: the
makers-first player looked its choice up in the listed actions (sim's lint), and the raise going on broke X4b on the
lead board (now a map's alone). Fixtures stub, stub-map, stub-frame: the same two only. Dry run 43 of 43. Trace at
`adda9e0cf` 101 items, 0 differ.
