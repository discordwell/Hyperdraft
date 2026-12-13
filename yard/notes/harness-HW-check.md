# HW check: the independent check of harness unit HW, and its merge (2026-12-13)

The owner (BRIEF 5.27): "ultimately what I want to do is be able to one-shot these roguelikes." This seat built none of
HW-a, HW-b or HW-c. It merged them on `yard-hw-a`, made the changes each left for the checker, fixed the defects it
found (each with a test, red before and green after), and tried to refute each claim on its own plants: fixture
games, the dry run's scratch repositories, and scratch copies of the live games, read only. The unit's report is
`yard/notes/harness-HW.md`. The log, with each theory written before its run: `yard/notes/hw-check.notes.md`. Scratch:
`yard-hw-scratch/a/check/` (the plant tests `hwck-*.test.ts`, copied into the harness to run and removed after; `bm/`,
the third game's T5 lane merged with this branch; `vm/`, this head with copies of the four run folders, where the
session's commands were run twice; `cmds/merge.sh`, those commands).

## The merge

- `origin/yard-hw-b` (`2939b810a`) merged with no conflict: A and B touch no file in common. B had merged the trunk at
  `da221056d` (last-train's T4, `hooks.afterDraw`).
- `origin/yard-hw-c` (`19cfcc2d2`) merged at `4788d9e93` with one conflict, protocol `text.ts`'s import line (B's merge
  of the trunk added `andList`, C added `payWithoutZero` and `statusSaid`): the union. The ledger merged hunk by hunk;
  only C changed rows (LN222, LN266, LN270, LN274, LN294 to their checks); `pnpm yard ledger check` ok after.
- `origin/yard-trunk` merged at `62829c17b` (`9f60a15f4`: the live runs' records, BRIEF 5.41 and 5.42, intake of
  LN317 to LN325). Typecheck 42 projects clean and the ledger ok after each merge.

## What each builder left for the checker, and what was done

| Asked by | What | Done |
|---|---|---|
| A | `apply.test.ts`: take A's derived lists over C's pin of LN294 | taken; C never edited the file. The intake suite passes at the head with the trunk's new rows (141) |
| A, C | T2's texts say `names.py` | A's `476824a76` already had it |
| A | C's T6-screen-readings in `cmd/art.ts` | not needed: C prints the readings in the art check itself (`4fdde9608`) |
| B | `jobs/ladder.ts RUN_SEARCH` gains `--distinct 1` (without it T5-search-order's switch is built and unused) | `43adf076a`, with `jobs.test.ts`: the measuring rung's spec has the switch, and plays the scaffold as the t2 rung with it. Red on the old ladder, green after |
| B | `docs/yard/harness/X4-contract.md` names HW's members | `43adf076a`, a section "What HW added" |
| B | `jobs/gate.ts GATE_MEASURES` makes `routes-tier.json` at A3 and A6 | done another way: routes.ts writes no summary a job's chunk needs, and A3's lane already makes the plain routes reading, so bold.routes now names the reading at a run's tier in A3's and A6's briefs (`101f1c162`, `routes-tier.test.ts`, red before) |
| B | beast's `game.test.ts` `it.fails` and delve's `probes-r3.test.ts` "After it: HP" change with this unit | not done here (live games' folders); the session's first commands below. Both pass with the edit, on a scratch copy |
| B | `package.json` `discover:chunks` | merged as written |
| C | restamp the four live games' stale blocks | done here (`d81508c28`, C's tool, pictures read from the session's checkout and the three graphics lanes): delve 5, beast 2, last-train 5, only-skating 5, every other field the same. Left to the session, `methods.test.ts` would have been red on the trunk and, by HW-5, held every game's stage end |

## Defects this seat found and fixed

Each with its test, red before and green after (red read by putting the merged file back).

1. **A finding the referee left in its own `open` went nowhere** (`9fb7f0416`; found by my own plant, item 3). The
   several shape read the referee's `found` and returned `open: []` or the second reader's: a referee that put an
   unmended finding in `open` lost it, and the stage closed with it nowhere. What the referee leaves open is now the
   round's open as it gave it, beside the gate findings the fixer and the second reader take. Test:
   `harness/brief/test/shapes.test.ts`.
2. **An honest chunk ten times its fellows was cut** (`248775a21`; item 4). The hard bound's floor was ten times the
   finished chunks' upper quartile: my slow plant (ten times its fellows' median) ran 7.40 s past a bound of 7.12 s in
   force and lived only because the next heartbeat came after it ended. The floor is twenty times now; the hang is
   still stopped (bound 23.8 s on the rerun, the slow chunk named stuck and not cut). Test:
   `packages/discover/test/stuck-chunk.test.ts`.
3. **A name no source answered for passed as searched** (`bae62e7bb`; item 8). `names.py` took "each source searched
   or its failure named", so a row whose five searches all failed (the network down while it ran, as this building's
   gateway does) passed lint and the gate's check: the name checked against nothing. Lint and check now name such a
   row; one source failing among answers is still named and passes. Test: `tools/research/test_names.py`.
4. **The harness's own typecheck red at a merged head opened a game's fix round** (`2dde8d011`; item 6). The end told
   a failing test by its file, but a compile step names no test, so `failingTests` returned null and the end opened a
   fix round: gap 5's class through `tsc packages/core`. A compile step is now told by the files its errors name.
   Test: `harness/test/lanes-run/foreign-test.test.ts`.
5. **The reading at a run's tier was made by nothing** (`101f1c162`; asks T3-routes-tier, A3-scaler-as-run-plays).
   Above, under B's lines.
6. **A measure's progress file and its kept replay jobs would go into the public repository** (`ba897fc6d`; found
   reading item 4's files). A gate measure writes beside its result in `runs/<game>/lab/`, and the run's record is
   `git add -A` on the run folder, which ignored only the fight caches: a stopped measure's kept job names the game
   module by this machine's absolute path. Both are ignored now. Test: `harness/test/strength-run.test.ts`.

## The eleven items

### 1. The counts reading (`hwck-counts.test.ts`)

Theory: my tithe (cards raise it; as each turn starts it pays the run that much money and empties) passes and fails
once never paid; my toll (it takes money as each turn ends) reads as taking money and fails when its claim says pays;
my spark (Kindle: 3 Block and +4 spark this turn; Flare: 4 and the spark to one foe; Flare alone outscores Kindle)
passes, and fails once Flare reads no spark. Read, all six as said: tithe shown in 90 of 90 fights, "pays the run money
as the next turn starts"; broken, 0 shown, `count-shows-nothing`; toll 48 of 48, "takes the run's money"; claimed as
paying, `count-says-otherwise`; spark 37 of 86; broken, 0 of 82.

**The third game as it stands** (its T5 lane `892d49502` merged with this branch in scratch `bm/`; the merge conflicts
in `packages/sim/src/soft-lock.ts`, below). `content.counts-explained` still fails, on two faults, both the game's:
the big noise stood in 31 fights and showed what it does in 15 (B's analysis: in 29 of 35 such turns a search four
times as wide played no reader either; it stands beside a reader the cage cannot afford), and the open dares, now read
paying money at the turn's end in 16 fights (28 of 49 shown), fail only on "its sentence does not say so": its claims
lack `{ move: "pays", when: "turn-end" }`. Fright, panic, push, bars, Hype and Cornered pass (Cornered seldom met, 5 of
6). The three untrusted bands: theory, the distinct measuring player beaten on 1 to 2% of turns. Read on 40 runs (the
gate reads 200): 7 of 635 turns beaten by more than 1 health, 1.1% against the line of 2%: **trusted**, so the dud
census, the growth measure and the boss reading would be read, not held untrusted. Wrong in one point: seed 1000115
fight 6 turn 1 still ends the turn with nothing played where the wider search plays four cards (+981 health), which is
T5-end-turn-full-hand's fault, once in 635 turns.

### 2. A band waiting on the harness (`hwck-holds.test.ts`, the dry run)

Theory and read, each as said: a band whose one item waits on two asks to the harness holds at its gate with no round
(`gating`, ASKS_HOLD, round 1, no band round counted); one ask answered, it still holds; both answered and the reading
mended on the trunk, the next advance reads the gate again and T1 passes at round 1, no `round|T1|r2`. A second band
whose item is the lane's own opens a band round whose why names that item alone and says the other waits on the
harness. Asks answered but the reading not mended: the re-read band fails and a band round opens, no endless hold.
Not held: the runner trusts the fixer's items; a band fault no item names cannot be told from one an item covers.

### 3. The several shape (`hwck-referee.test.ts`: several.js on the stub runtime, its result the round's work in a dry run)

My referee found two faults of the gate, one of tuning for T4, one reading for the owner, one tuning finding naming
"t4" and one with blank words. Read: the shape ran the referee, the fixer and the confirm seat; the round's open was the
confirm seat's one item, and the runner opened a look round for it; at T2's end the tuning finding was a late note
placed at T4 by maintainer; the reading and the "t4" finding ("no stage of the graph") were on stop 1's page, the drop
journaled with why. Wrong in two: the blank-worded finding is dropped silently (no words, no finding: let stand), and
a finding the referee left in its own `open` vanished: defect 1, fixed.

### 4. A stuck measure (the scaffold whose run start spins forever on one seed, under `discover:census`)

Theory: named stuck within the fence, stopped past the bound, exit 3 with a replay, the check fails naming the seed and
the command, `yard status` shows it while it is stuck; a chunk ten times its fellows ends uncut. Read: named stuck at
2.5 s (fence 2.1 s), stopped at 7.5 s (bound 7.1 s), exit 3, the replay kept and reproducing the hang; the lab read
fails `lab.chunk-stuck`: "chunk census 31 (arm strongest:card:scaffold_look, seeds 1000101 to 1000108) ran 8 s, past the
bound of 7 s its 31 finished fellows set ... play the chunk alone ...: node packages/discover/bin/chunks.ts one ...".
With 1.5 s a run, `yard status` while it was stuck: "STUCK: chunk census 31 (... seeds 1000101 to 1000108) running 13 s;
it plays alone with: ...". Wrong: the slow chunk was not cut only by the heartbeat's timing (defect 2).
Not held: a measure of fewer than ten chunks names a hang and never stops it, fewer than three never names it;
`sim:ends` (the fight-ends measure), `sim-runs` (the ladder) and the forks write no progress file of their own and a job
draws no fence over its chunks, so a hang there shows only as a chunk running for so long; a measure waiting on the
machine's worker lock reads "0 of 36 chunks done", not that it waits.

### 5. The contract probe on a game whose beaten things stay (`hwck-stays.test.ts`)

My net keeps a foe at 0 on the board and takes it off as the next turn starts (B's pen does it at the turn's end); the
risk module has a cleared say. Read: the probe passes it; a progress fall planted on the run seed of walks 1, 6, 9 and
10 is caught each time ("fell from 0.5 to 0 inside a fight"). Seed 10 is the last walk with no risk card, so every walk
before it ran on this game without returning early.

### 6. A failing harness test at a stage's end (`hwck-holds.test.ts`)

A failing test of another game (`games/stub-map`) and of the harness under the fast tests step each hold T1 with no
round (TEST_HOLD, `loop.fix` 0). Defect 4 is this item's class through a compile step.

### 7. The anchors

A comment inside screen.py's `measure` moves nothing; one statement moves the method, and `methods.test.ts` (no picture)
names all 21 recorded blocks with the restamp command. On a scratch copy of beast's references with one measured number
moved (`files[0].hues` 5.74 to 5.75), restamp refused that block (exit 1, naming the field) and restamped the other.

### 8. The research tools (`hwck-research.test.ts`, my own faults on copies of the fixture folder)

Each caught: a bare domain in a nested `.txt` and an address in a titles list's own field (`research.address`); a bare
`[inferred]` in a claim (`research.bare-tag`); "lanterns", a plural of a dictionary word (`research.belongs-lint`,
passing with its `common` reason); an owner "Nintendo" (`research.belongs-lint`); one pixel count moved in
`references.json` (`research.references-edited`, the seal); a saved table page (`titles.py fill --of --take table`:
three titles, the navbox, the year row and the Sources table left out). Proposed names (`research.names-searched`):
"orbit  keeper" counts as searched, "Orbit Keepers" fails; a row whose five searches failed passed (defect 3).
A bare tag below a references table is not read (no claim block there).

### 9. The asks

Every builder's tests of the asks they answered pass at the head (in `pnpm game`: harness 590, fast tests 5,934 with
only the two live-game pins red; the shell 391, the client template 17, the research tools' Python tests through
`research.test.ts`). The fault itself, looked at once, for 16 of the worst twenty (each scored 4 in the plan):
T5-count-money, T5-noise-order, T5-search-order, T5-end-turn-full-hand (item 1, still there once), T4-cleared-stays,
T4-probe-held, T4-held-falls-masked (item 5), T6-stale-anchors (item 7 and the restamps), T1-refs-tool, T1-refs-seal,
T1-sources-address, T1-data-address, T1-tags-bare, T1-lint-common-word, T1-lint-owner, T1-titles-table (item 8),
T1-loop-w1-ln238 (item 6, and `apply.test.ts` green with the trunk's new rows). Only their tests run, the code read:
T5-leaf-after-end (a contract sentence), T5-loss-read-as-lock and T5-lock-healthy (and the lane's own version of the
same rule), T1-parity-empty, and the 3s and 2s.

An answer whose fault is still there is not answered: T5-end-turn-full-hand (seen once in 635 turns), A1-text-intro
(the text game prints no intro; B built the data only), T1-questions-answered (the T1 half; the ask wants a T3 check).

**Answered, 90**: A 18, B 33, C 28 (as each builder said, less the three above), two C answered without naming
(LN266-holder, LN270-holder: C's `82a2af552` bound the rows), and nine holder asks filed since the plan (last-train
LN304, LN305, LN308, LN309, LN311, LN312; delve LN306; only-skating LN317, LN319), the same class as HW-intake's 17,
bound here by A's rule (`intake/rules.ts readersOf`, the generator A used). Each command is in the unit's report; all
124 commands ran twice on copies of the four run folders and the ledger: 0 failures, the second run changes nothing,
the ledger check ok (rows pending on the harness 72 to 46 at the final head).
**Set aside, 9**: the third game's seven old-mechanic rows (LN152, LN153, LN170, LN171, LN173, LN176, LN179), delve's
LN240 (its own content) and last-train's T1-rendered-route (the owner's). T4-probe-held, set aside in HV, is answered.
**Not answered, 81** of 180 open: delve 30, beast 15, last-train 19, only-skating 17 (listed in the unit's report), of
which only-skating's LN321, LN323, LN324 and LN325 were filed while this check ran.

### 10. Every new check on its plant, and what it would stop

| Check | Class, stages | Plant | Reads |
|---|---|---|---|
| screen.money-always-shown (LN294) | gate: T7 G2 G4 J1 F1 F6 | screen.money-hidden | fail (`money-always-shown.test.ts`) |
| screen.installed-card-seen (LN222) | gate: T7 G2 G4 J1 F1 F6 | screen.installed-card-unseen | fail |
| research.names-searched | gate: T2 | research.unsearched-name; mine | fail; fail ("Orbit Keepers") |
| research.tags (new faults) | gate: T1 | nine plants (research.unjudged-name among them); my seven faults | fail on each |
| parity.screen-list (an empty affordance) | gate | parity.empty-affordances | fail |
| page.credits-shown (share-alike) | gate: T7 G4 W1 J1 F5 F6 | page.share-alike-unsaid | fail |
| lab.chunk-stuck (a fault of the lab reads) | every lab band | B's planted hang; mine | fail; fail |
| harness.test-failing, ASKS_HOLD, MEASURES_HOLD, STUCK_HOLD | the runner | A's dry runs; mine | hold, no round |

What would stop a stage a live game passed: none. Each new gate runs at stages the games reach later (the second game's
G4 meets money-always-shown, the fourth's T7 both screen checks, the third's T7 the share-alike credit), each mended in
that stage's own lane. research.tags and research.names-searched run at T1 and T2, which all four have passed.

### 11. The live games, read only

Old and new briefs of each next stage were printed (`yard brief`, from the trunk's harness and this one, the trunk's
run folders): delve A3 and the third game's T5 gain "the gate makes the census first and then the growth measure";
delve G4 gains `screen.money-always-shown` and `screen.installed-card-seen` with what each needs, LN294 "held by the
check"; beast T7 and last-train T7 the two screen checks and the share-alike credit; every several stage's next round
(only-skating T3, delve A3) gains the fixer and confirm seats' briefs; every brief's `open` line says an item may name
a band beside asks to the harness; A3 and A6 name the reading at a run's tier.

The lanes' heads against this head (`git merge-tree`): the third game's T5 lane conflicts in `soft-lock.ts` (below);
the second game's A3 lane conflicts in six files of its client, the same six against the trunk without this unit (not
this unit's); every other lane merges clean.

By hand at the merge, in this order (each in the unit's report): the two live-game test lines; the third game's lane
merge (`soft-lock.ts` conflicts: its T5 r5 wrote `stillHealthy`, the same rule as B's `healthyAt`); then the binds, the
asks and the notes; then the third game's regate of T5. Every lab reading of every game goes stale at the merge (the
engine, the players and the measuring player's `--distinct 1` move), so each game's next gate makes its measures again
as a job.

## Suites at the final head

At most two workers, on a machine shared with the live runs (load 17 to 72, the machine's worker lock often 8 of 8
held by them). Code head `ba897fc6d` (the trunk merged after it at `a0f26088d` brought records, rows and BRIEF only).

- **`pnpm game --game four-dollars --workers 2`** at `62829c17b`: 37 of 38 steps; the fast tests 5,934 passed, 2 expected
  fail, and 2 failed: the second game's forecast pin ("After it: HP") and the third game's `it.fails` on the held-falls
  plant, each the old fault pinned by its own game, each passing with the session's edit on a scratch copy. Its text
  digest is among the fast tests, equal. The art check 83 (and 15 skipped) after the restamps; the story tests timed out
  under load once and passed run alone.
- After the last code commits: `harness/test` 591 of 591; `harness/brief/test` 95; `harness/checks/story/test` 53 and 1
  skipped; `harness/intake/test` 141; `harness/checks/screen/test` 264; `harness/test/stage` 81; the shell 391; the
  client template 17; the research tools' Python tests (refs, names, tools) OK; `pnpm typecheck` 42 projects clean;
  `pnpm yard ledger check` ok.
- `harness/test/lanes-run`: 40 of 44 in the suite run, the 4 others each a 300 s timeout while the live runs and the
  dry run held the worker lock (machine-halt 3, gate-measures 1); both files run again alone once the machine was
  quieter: 7 of 7. (At `d81508c28` the whole suite passed 44 of 44.)
- `harness/test/dryrun` (one worker, 2,492 s at a load of 19 to 95): 41 of 43; the two others each a 300 s timeout
  ("a judgment of fail names the gate's words ...", "advance killed inside a gate ..."); run again alone: 2 of 2.
- **The first game's trace gate** (`node packages/sim/bin/trace.ts --workers 2`, at `f3b0a570b`, code as at
  `ba897fc6d`): **101 items, 0 differ, identical** (1,823 s). No file under `games/four-dollars`, `packages/content-noir`
  or `packages/client` differs from the trunk.

## Not held

1. **T5-end-turn-full-hand's fault**: the measuring player still ends a turn with nothing played where a wider search
   plays four cards (once in 635 turns on the third game). The reading is trusted now; the case stands.
2. **A hang in a short measure or in a sim tool**: fewer than ten chunks never stop, fewer than three are never named;
   `sim:ends`, `sim-runs` and the forks write no progress file and a job fences none of its chunks.
3. **A fixer's items against the band's faults**: the hold trusts that the items name every fault of the band.
4. **The text game's intro** (A1-text-intro, T5-text-intro): the pack's data exists, the text game prints none.
5. **T1-questions-answered's T3 half**, the run policy's worth of a fight's carry, the no-cruise band, the advisory
   censuses, and the rest of the 81 asks not answered.
6. **A recorded run of another build** played on its own build (HV-NH5), and no check yet emits `verdict.harness-unread`.
7. Before this unit, one line: a stage job's plan (`results/<s>/r<n>/p<k>.job.json`) is tracked with this machine's
   absolute paths (A's report).
