# HX check: the independent check of harness unit HX, and its merge (2026-12-14)

The owner (BRIEF 5.27): "ultimately what I want to do is be able to one-shot these roguelikes." This seat built none of
HX-a, HX-b or HX-c. It merged them on `yard-hx-a`, made the changes each left for the checker, fixed the defects it
found (each with a test, red before and green after), and tried to refute each claim on its own plants: the fixture
games, the dry run's scratch repositories, a real crashing test, the second machine, and scratch copies of the live
games' run folders, read only. The unit's report: `yard/notes/harness-HX.md`. The log, each theory before its run:
`yard/notes/harness-HX-check.notes.md`. The session's commands: `yard/notes/harness-HX.commands.sh`. Scratch (outside
the checkout): `yard-hx-scratch/a/check/` (`proof/` the second machine's proofs, `vm/` the commands run twice on copies
of the four run folders, `briefs/` the next stages' briefs old and new, `bin/` the helpers).

## The merge

- `origin/yard-hx-b` (`b313eab3f`) merged with no conflict. A and B share four files, B's `81c2ace89` that A had
  cherry-picked (`87f324062`). B's ledger binds came in (LN233 to LN235, LN296, LN332 to LN335, LN340: pending to their
  checks); A changed no row.
- `origin/yard-hx-c` (`7906caaa6`) merged with no conflict; C changed no row.
- `origin/yard-trunk`: `6d0cd9001` was in through B; `aff694c7a` (BRIEF 5.45, LN374) merged at `50ff766a5`. The ledger
  check ok after each merge.

## What each builder left for the checker, and what was done

| Asked by | What | Done |
|---|---|---|
| B | `jobs/gate.ts`: `pool-seen` a measure; `balance.pool-seen`, `content.pool-seen-census`, `balance.no-cruise` in `GATE_MEASURES`; `T5.job.ts` runs the pool census | `804b9a8c0`, with `gate-measures-cover.test.ts`, which reads every check's own in-line measure calls and holds the gate's list to them: red at the merge (four missing), green after |
| B | the remote runner uses `mergeCache` and B's cache folders | already so: every `*-cache/cache.jsonl` is merged by key |
| C | two items in `T7.md` | folded into A's paragraph (the slot, never waiting, the 2D fallback, the beats, the sample); 497 words, the page guards green |
| C | `players/bin/session.ts` prints the pack's intro | done, `session-intro.test.ts` red before, green after |
| C | a registry check over the stage contract's record | not built (below) |
| B | the shell's goal line names `fellToWin` | not built: the shell draws no goal line from the view; only delve's own client does. A game's T7 client's |
| A | DESIGN 2.5 (the bench counts every load but the stage's lanes) and 2.8 (the machine's refusal holds, halts nothing) | done |

## Defects this seat found and fixed

1. **A game's test that crashes its worker every time held its stage for ever as the machine's.** A's rule read any
   worker killed twice with no failing test as the machine's. Real vitest 5.1.2 on a planted aborting test, through
   the loop's own path (runStep, rerunUnderLoad, finish): EXIT 75 "for the machine alone". Now a worker killed again
   while a file it named runs alone is that file's failure, named by a FAIL line so the stage end's own reading says
   whose; a shared worker's files each run alone to find whose; a worker that died before any file, or by SIGKILL,
   stays the machine's. After: EXIT 1, only the crashing file named (`de75289b1`, the next; `loops/steps-crash.test.ts`).
2. **The loop's own tests printed a crashed worker and a failing test into the fast tests' output.** Over plain ssh
   (vitest under an agent hides a passing test's printing), the first game's loop on the box read a SIGILL and
   `packages/core/test/a.test.ts` (no such file) from `steps.test.ts`'s output, ran the whole fast step again (924 s)
   and named a test that never ran. The step tests keep `console.log` to themselves; `loops/steps-quiet.test.ts` red on
   the box before, green after.
3. **The gate's job did not make the pool census or the census the cruise band reads** (B's lines): `804b9a8c0`.
4. **A hang in a measure continued from a warm cache was never stopped** (fewer than ten chunks played: no stop), so
   the job held its gate to its own wall budget. Now stopped past `UNFENCED_STOP_S` (3 h) (`7b61652c5`,
   `hxck-fence.test.ts`).
5. **An older run's files came back from the second machine.** The box keeps one lab folder a game; at a tool's exit
   every file there came back, and each beat every progress file: A's stub census came into my run's folder, and a
   stopped census's progress file left there would come back over a finished one here, so the gate would read "the
   census measure stopped" of a census made whole. Now only what this run wrote since its first start comes back (a
   `since` mark kept through a restart there) (`81fdc83dc`, `hxck-away.test.ts`).
6. **No progress came back from the second machine while a measure ran**, with A's runner as with the first mend: a
   running chunk's kept job is removed as the chunk ends, the copy met a gone file, rsync exited non-zero and every
   beat was thrown away (a watcher every 3 s saw nothing until the end, +73 s). Now the listing is read again and the
   copy made again, three times, then the beat keeps what came. On the box after: running 60 at +34 s, 135 at +58 s
   (`26fd6c6fb`; the stand-in test hung before on a gone file, ends after).
7. **LN332 and LN340 ("the same cards/relics again and again") were bound to a band that could not fail them.** An
   offer rule that picks two uncommons a run and shows them in every offer keeps a given one's chance at 4%, under any
   count-on line. Now `balance.pool-same-again` fails a group whose played chance is under 0.6 of the closed form
   (`pool.same-again-share`†), with plant `balance.pool-same-again` (`9278a416c`, `e8c6f845e`; `hxck-pool.test.ts`,
   `hxck-pool-band.test.ts`). No live game reads it.

Mine, caught at the head's typecheck: a readonly list in my crash test (`84f64cd60`).

## The nine claims

1. **The stage's end and the machine** (`hxck-machine.test.ts`, the dry run on the box): a covered fork chunk of
   another game on 8 of 8 slots beside a stage end asking 8: it waited for the chunk's end and merged at round 1, no
   round, no halt. A game's own failing test opened round 2; a harness test held as `TEST_HOLD` with the test named.
   The real crash: refuted, fixed (defect 1).
2. **The second machine.** The stub's pool census (B's tool) here and on the box: 24 runs, json and md byte-identical,
   the cache 12 keys, 0 differ; 1,500 runs, md identical, json the same but `threadHours`, 150 keys 0 differ. The
   connection refused for 45 s from the 99th chunk of 150: the tool ended there during the cut, the job ended 0, the
   result the same as here. No machines file: here. A machine with a host and no priority: refused, run here, said.
   The unit's added lines name no host, address or account (a placeholder `/Users/someone` in a test). Two defects (5,
   6).
3. **The fence** (`hxck-fence.test.ts`): a measure answered whole from its cache names nothing stuck; a hang on a cold
   run is named past 60 s and stopped past 600 s; on a warm run it was never stopped (defect 4).
4. **What a run shows of its pool** (`hxck-pool.test.ts`): the sticky rule was not caught (defect 7); a small pool that
   never repeats is failed by the count-on line, as LN334's words ask, never for its repeats; the played chance and the
   closed form side by side in every reading. The live games at this head, 150 Hard runs each on the box, C/U/R (the
   closed form): delve 89/88/96 (89/89/97), opening 100%, Bench 67%; beast 62/35/16, relics 26%, opening 100%;
   last-train 93/69/97, relics 45%; mothlight 96/91/98, relics 71%, boss 100%; only-skating 96/81/100, relics 78%,
   opening 100%. Beside `notes/pool-seen/status.md`: within 2 points everywhere. Where they part, the hand measure
   counted the named slots in the draw (delve 90/89/98; beast's relics 41%); the census reads them apart, as the rule
   says: the census is right.
5. **No cruise** (`hxck-cruise.test.ts`): Snowball and Late Bloomer named, Bulwark (as many wins, its later fights
   climbing as the starter's) not. Block world: B's reading (Temper 0.28 of the starter's climb, 95 of 100 won), not
   measured again here.
6. **The 3D route** (`hxck-stage.test.ts`): a foe shoved when another was hit is `screen.stage-unbeaten-move`, a figure
   that settles after rest `screen.stage-moves-at-rest`; the frame fixture's stage sample written twice, the same
   bytes. The browser spec on the frame fixture was not run by this seat (C ran it: 4 of 4).
7. **The asks**: below.
8. **Every new check on its plant**: below.
9. **The live games**: below, and the commands file.

## The asks

Looked at the fault itself, on its fixture (16): only-skating T3-jobs-starve-a-stage-end (claim 1), T3-worker-crash-
is-machine (defect 1); beast T5-fence-from-cache (defect 4); delve A3-pool-seen-census and LN332, LN333, LN334, LN335,
LN340, LN233, LN234, LN235 (claim 4, defect 7); A3-no-cruise and LN296 (claim 5); A1-text-intro and beast T5-text-intro
(the seat's own session lacked it: fixed). Only their tests run (22), in the suites below: last-train and only-skating
T4-forks-lift (T5's chunk order); beast T5-end-turn-full-hand, T5-run-blind, T5-wait-boss-tier,
T5-shop-remove-ends, T7-rest-seen, T5-used-up-pile; delve HX-registry-afterall-hides-timeout; last-train
T4-counts-reading, T4-l62-probe-heat, T4-fell-to-win, T3-drawn-this-turn, T6-train-figure; only-skating
T4-counts-payers, T3-hub-refuse, T3-fixture; the binds' holder asks (last-train LN212, only-skating LN268, LN272,
LN321, LN325), whose commands were run twice on copies of the run folders.

**Answered: 38** (the commands file closes them; run twice on copies of the four run folders, the second changed
nothing). **Left open, answered in part**: last-train T1-rendered-route (its first half, whether a painted finish meets
LN221, is the owner's at stop 1) and T6-train-stage (a blow up from the ground and the train's fit are not built).
**Not answered: 80** stay open to the harness:

- delve (25): T5-census-smith, LN136 to LN141, LN146, LN147, A1-route-carry, G2-seed, G2-run-history, A3-offer-lean,
  A3-run-keepsakes, A3-relic-words, A3-fit-partner, A3-bench-keepsakes, G2-names-art, LN237, LN238, LN240, LN295,
  LN297, LN298, A3-scaler-as-run-plays.
- beast (20): T4-map-act-leads, T4-cage-words, T5-card-now, T5-offer-gloss, LN152, LN153, T7-pen-source,
  T7-step-clump, LN170, LN171, LN173, LN176, LN179, T1-questions-answered, T3-refill-line, T4-nan-order,
  T4-incoming-hold, T5-target-slot, T5-kept-page, T5-boss-map-pay.
- last-train (21): LN214, LN215, LN218, LN223, LN224, T1-rendered-route, T1-train-growth-reading, T2-scene-stop,
  T2-herd-count, T2-trouble-mark, T2-away-span, T6-moving-ground, T6-train-stage, T5-lead-id, T5-standing-word,
  T5-nothing-now-lay, T5-typed-whistle-name, T5-car-took-words, T5-cinder-name, T5-cause-run-policy,
  T5-census-partners.
- only-skating (14): LN262, LN263, T2-party-mark, T2-tip, T2-ending-by-fact, T6-pose-lift, T6-map-shut,
  T3-hub-at-stop, T3-line-goal, LN323, LN324, T3-cans, T4-pick-shown, T4-follow-marks.

**Set aside, not the harness's**: T4-wiki-rules-at is filed to a game's words lane (it waits on core's `rulesOf`,
which only-skating's T4 lane holds); the prices of beast's cage and dare cards (`cardWorth`, T5-run-blind's other half)
are its gameplay lane's at T5; delve's intro in its pack is its own A3 lane's.

## Every new check on its plant, and what it would stop

| Check | Class, stages | Plant | Reads |
|---|---|---|---|
| balance.pool-seen | band: A3 A6 | balance.pool-counted-on (B); balance.pool-same-again (mine) | fail; fail |
| content.pool-seen-census | advisory: T5 F3 | balance.pool-counted-on | lists |
| balance.no-cruise | band: T5 A3 A6 | balance.pick-carries-run (B); my census by hand | fail; names the two cruise cards only |
| the stage contract (`stage-contract.spec.ts`) | the input loop | `?theatre=wobble` (C); my two tracks | fail; fail |
| machine.worker-signal, machine.lock-grant, MACHINE_HOLD | the runner | A's dry runs; mine | hold, no round |

What would stop a stage a live game has passed: none. The pool band runs at A3 and A6: delve is at A3 now and fails it
on its trunk pool, which its A3 pool lane mends; the others reach A3 later. The cruise band runs at T5: beast and
last-train are at T5 now (their gate reads it; a cruise card is mended by T5's tuning), only-skating meets it next;
delve meets it again at A3 (Temper). The same-again fault reads none of the five games. The stage contract runs in
`pnpm gfx:input`, which a stage's end runs only in the head job (J1, F4, F6): no live game has reached them. Every
game's next gate makes its census again (stale: it now keeps each fight's cost), as a job.

## The live games, read only

Their next stages' briefs, printed from the trunk's harness and from this head on the trunk's run folders: delve A3
gains the two bands and their rows (+137 lines); beast T5 (+68) and last-train T5 (+136) the cruise band, the pool
census and the rows; only-skating's T4 (+10) only the open item's `fault`, and its T4 is done: the session regated it
at 05:54 and its T5 job started at 05:58. The commands file's first step says so; the rest is the machines file, then
the asks and binds. The binds write `harness/ledger/rows.json` and `intake/carry.json` in the checkout they run in:
the session commits them from the trunk, as HW's were.

## Suites

On the second machine at most three workers, the box shared with this seat's measures. At `5e5d83782` (the merge and
the left-over lines): typecheck 45 clean; ledger ok; `harness/brief/test` 89; `harness/checks/story/test` 53;
`harness/test/stage` 81 of 81; `harness/test/machine` 53; `harness/test/lanes-run` 51; `harness/test/dryrun` 43 of 43;
`harness/test` red only in `research.test.ts` (no picture library there; 19 of 19 alone on the Mac) and `jobs.test.ts`
(mended); intake red only in the stop page's `story.test.ts` (pictures; 8 of 8 alone on the Mac).
`pnpm game --game four-dollars --workers 3`: 34 of 38 steps; the four red steps red for the box alone (pictures as
pointers, no Python picture library or numpy, the box's root writes any folder, timeouts under load: `bind.test.ts`'s
hook, `runs.test.ts`, `runlog-read.test.ts`) and for defect 2's printed lines.

At `50ff766a5` (every fix but the last two, and the trunk): `harness/test` red only in `research.test.ts`;
`harness/brief/test` 89; `harness/checks/story/test` 53; intake red only in `story.test.ts`; `harness/test/stage` 80
of 81, the loaded-machine budget test, which passes alone (52 of 52 in its file at the head) while this seat's pool
census held three of the box's threads; `harness/test/machine` 55; `harness/test/lanes-run` 54 (with
`hxck-machine.test.ts`); `harness/test/dryrun` 43 of 43; the screen checks 264; the shell 410 (72 files, with
`hxck-stage.test.ts`); the client template 20; `cruise.soak.test.ts` green. `pnpm game --game four-dollars --workers 3`:
33 of 38 steps; the red ones the box's alone (pictures, Python's picture library and numpy, root, hook timeouts under
load: `page-checks.test.ts` and `runs.test.ts` pass alone, 36 of 36), no printed crash any more, and my own readonly
slip in `tsc loops` (mended at `84f64cd60`).

At the final code head `a09016301`: `pnpm typecheck` 45 projects clean; `pnpm yard ledger check` ok;
`harness/test/machine` 55 of 55; the pool, gate, job and cruise tests and the loop's step tests (13 files, 67 tests)
green. Not run on the box: a test that reads a picture's pixels (the art checks, the art tool's finals, the stop page's
composed screens); the two picture-bound harness files pass alone on the Mac (`research.test.ts` 19, `story.test.ts`
8). The first game's trace gate was not run again: B read it at `e3e25bd0c`, 101 items, 0 differ; after it the sim changed only in `progress.ts`,
a measure's progress file, which no play reads.
