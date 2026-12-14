# HY check: the independent check of harness unit HY, and its merge (2026-12-14)

The owner (BRIEF 5.27): "ultimately what I want to do is be able to one-shot these roguelikes." This seat built none of
HY-a, HY-b or HY-c. It merged them on `yard-hy-a`, made the changes each left for the checker, fixed the defects it
found (each with a test, red before and green after), and tried to refute each claim on its own plants: the fixture
games, the dry run's scratch repositories, the real census tool, the second machine, and this branch's copies of the
four live run folders (the trunk's at `ef4da3c4e`), never the live runs. The unit's report: `yard/notes/harness-HY.md`.
The log, each theory before its run: `yard/notes/harness-HY-check.notes.md`. The session's commands:
`yard/notes/harness-HY.commands.sh`. Scratch: the `hy-a/check/` folder in the scratch folder beside the checkouts.

## The merge

- `origin/yard-hy-b` (`cbba2a084`): four conflicts. `cmd/advance.ts` and `lanes-run/gate-measures.test.ts`: B held only
  A's `54154e8c1` (cherry-picked), so A's later side was kept whole; `discover/src/timing.ts` and its test: both sides
  held B's `6f6b82ad8`, B's later commits kept. B's ledger binds came in (LN214, LN215, LN218, LN240, LN262, LN263,
  LN323, LN324: pending to their checks); A and C changed no row. Merged at `ac7ff2ce0`.
- `origin/yard-hy-c` (`70e234634`): no conflict, at `a260395be`.
- `origin/yard-trunk` (`ef4da3c4e`, BRIEF 5.46 and rows LN377 to LN382 for unit HZ): already in through B; fetched
  again at the end, unmoved. `pnpm yard ledger check` ok after each merge.

## What each builder left for the checker

| Asked by | What | Done |
|---|---|---|
| B | `GATE_MEASURES` lines for the two offer checks; `away.ts` passes `YARD_MACHINE`; `walkStep` reads `about.shares` | already done by A (`8a42fe21f`, `6fbcadb0b`) |
| B | `core/text/render.ts` words a relic by `moduleRelicText` | `fb4288be7` (defect 1 below) |
| B | the shell's study page draws `StudyView.back` | `f81195db8`: the client template and the text game (defect 2) |
| B | `narrate.ts lossLine` names a module's loss by its `cause` | not done: the observation carries no module's cause word for the narration to read; T7-pen-source stays open |
| C | `T7.md`: write the handoff, the report names it beside `stage-sample.json` | done by A (`a778dfca8`), in the run folder rather than `--out <report>`, so a fix round's change list is against the last round's |
| C | `A1.md`, `A3.*.md`, `A4.md`: write the handoff again where content keys change | `460958206`: those texts stand at 496 to 499 of their 500 words, so the brief adds the line to every writing seat of A1 to A4 (`brief/generate.ts HANDOFF_AGAIN`; `brief/test/art-handoff-again.test.ts`, red before) |
| C | `players` `show --all` heads the relics by the game's word | `481d57560` (`packages/players/test/relics-heading.test.ts`, red before) |
| C | core's forecast for each payload (T4-incoming-hold) | not done: a new observation member; the ask stays half open |
| A | HX-NH1 (the stage contract read at T7's gate) | built by nobody; still not held |

## Defects this seat found and fixed

1. **A relic its module words showed no words on any screen.** `engine.text-from-data`'s fix for stale words is "delete
   the `says`", after which `relicText` rendered the relic's passives, which a module-read keepsake has none of: every
   screen and the wiki showed an empty line, so A3-relic-words was answered in the check and not on the screen. Now
   `relicText` reads the pack's words, else the module's, else the passives (`fb4288be7`; `hyb-relic-words.test.ts`).
2. **The fix list's way back read as its end.** Core keeps a way back to a Rest's choices until a card is fixed
   (T5-fix-back), but the text game still said "ends ... now with 'finish training'" and named the action so, which is
   the loss the ask reported. Now `Words.studyBack` ("go back and choose again") names it there and the text says it
   keeps the other choice; the template's Study page draws BACK (`f81195db8`; `protocol/test/study-back.test.ts`).
3. **A run's record committed an address that ends a sentence and a file link to an account's folder.** On my plants,
   "the box answered at 198.51.100.23." and "file:///Users/someone/shots/a.png" were committed as they stood. Now both
   are refused by file and line (`8df56c326`; `harness/test/stage/hyck-records.test.ts`, red 2 of 8 before); the four
   live copies' leftovers did not change.
4. **The handoff line and the relics heading** (above): lines left for the checker, each with a test red before.

## The eight claims

1. **No long measure in line** (`lanes-run/hyck-measures.test.ts`, dry run). My plant: a gate measure that hangs on
   every start, its budget 2 s. Theory: started six times, then held. Right: six starts, each past its budget, then
   `MEASURES_FAILED_HOLD` with "its job ran past its wall budget 6 times", the job's log and its last lines, the regate
   line; no cell read, no round, no `measures-gave-up`; mended and regated, the seventh start finished and the gate read
   pass. Wrong in my plant: I held that the message names no folder of the machine; the dry run keeps its runs folder
   outside its repository, so its log keeps its prefix there (a live run's is inside). The fixes of 2026-12-14, each
   taken out on the box (a commit beside HEAD, never the branch): see "Suites".
2. **The estimate and the machines** (`machine/hyck-estimate.test.ts`). The real census on the stub game, 2 runs on 1
   worker, wrote `census.timing.json` as it ended; the next job of the tool is priced from it ("from the census of
   <date> (here, 1 worker ...)"), the budget `max(0.5 h, 2 x estimate)`; with no machines file, one place, here.
   A machine at its jobs-at-once sending the next job here: A's test with live processes, which I read and ran (green);
   I planted no second one. The unit's whole diff (6,705 added lines outside the run records) names no host, address
   or account: only placeholders (`someone`, the documentation ranges 203.0.113.x, 198.51.100.x, 2001:db8::).
3. **Run records.** My plants (`hyck-records.test.ts`): the box's own folder in a report, a sentence-final address,
   this machine's name in capitals, an ssh alias in backticks, a file link, a `/srv` path in a JSON verdict: each now
   refused by file and line (two were not: defect 3). `pnpm yard records --relative` on this branch's copies of the four
   run folders: 249 files, 906 lines for 906; every changed path token a prefix made a record form (628 to the
   repository's root, 86 `scratch:`, 73 `lane:.`, 54 `lane:`, 31 a session's scratchpad) and 10 job plans to their
   own relative form; the account named 922 times before, 0 after; left: three `/tmp` paths in notes; the second run
   changed no file. `pnpm yard status` reads the same before and after for all four; every stage result (105) read by
   `parseResult` and its 627 report paths read back: the same 13 seat paths in the old `run/...` form unread before and
   after, every other found. A run made before the change reads: the same run folders read whole before the rewrite.
   Not run by me: a whole `advance` on the rewritten copies (A ran it in a scratch repository with lanes of its own).
4. **The art handoff** (`tools/art/hyck-handoff.test.ts`). On `kiln`, one round that adds Poker, drops Glaze Pot and
   gives Tongs a new id: the change list says exactly that, the old final listed as named by no key, a third run
   nothing. Last Train's handoff from this branch (its art run's names, no pixels): 156 keys, 113 named by the content.
   My count from the content alone: 32 cards, 15 relics, 16 foes in 3 painted poses, the 4 bosses' contact pose, 14
   case plates: 113, the same set. The other 43 are named by the art tables alone, and labelled so.
5. **The measures of gap 4** (`packages/discover/test/hyck-census.test.ts`, on the box). With the route stated: the
   pair partners, a dead card inside the route still a dud, a plain card pays; with none: the scaler unread, the partner
   and the dead card duds. The weigher is the game's (`games/only-skating/mechanics/debt/weigh.ts`), left to its T5
   fix round. What moves at each game's next census (the committed censuses judged by this reader): last-train 14 duds
   to 9, five scalers unread (Runaway Boiler, Firebox Blast, Ash Hopper, Steer Into It, Spark Shower); only-skating 3
   to 2, Mixtape unread (B said all three stay), and Ask Them and Borrowed Air stay duds until the game states its
   routes in `players/census.ts`; beast's one (Double Dare) stays; delve has no census committed.
6. **The asks**: below.
7. **Every new check on its plant**: below.
8. **The live games**: below, and the commands file.

## The asks

**Answered: 28** (the commands file closes them; run twice on this branch's copies of the four run folders, rc 0,
the second run byte-identical; open 138 to 110). Looked at the fault itself (13): T5-census-partners of last-train and
only-skating (the live censuses judged, my plant), A3-relic-words (defect 1), T5-fix-back (defect 2),
T5-standing-word (its second half), T5-away-runs-live (the test names no live game), LN214, LN215, LN218, LN262, LN263
(the check read against both plans: neither names its rows, so A1's gate fails each until it does), T5-cause-run-policy
(the judge read with no drafting arm and with one), T4-wiki-rules-at (the rule book reads `rulesOf`). Only their tests
run (15), in the suites below: T5-strength-credit, LN323, LN324, T5-typed-whistle-name, A1-route-carry, LN240,
T5-nothing-now-lay, T5-car-took-words, T5-lead-id, T5-cinder-name, T2-away-span, T5-land-match, T6-pose-lift,
T6-map-shut, T4-cage-words (set aside by the plan as mended on the trunk, closed here).

**Not answered, open to the harness: 68.**
- From the plan, not built (50): delve A3-bench-keepsakes, A3-fit-partner, A3-offer-lean, A3-run-keepsakes,
  A3-scaler-as-run-plays, G2-names-art, G2-run-history, G2-seed, LN136 to LN141, LN146, LN147, LN237, LN238, LN295,
  LN297, LN298 (holders), T5-census-smith; beast T1-questions-answered, T3-refill-line, T4-incoming-hold (half),
  T4-map-act-leads, T4-nan-order, T5-boss-map-pay, T5-card-now, T5-kept-page, T5-offer-gloss, T5-target-slot,
  T7-pen-source, T7-step-clump; last-train LN223, LN224 (holders), T1-train-growth-reading, T2-herd-count,
  T2-scene-stop, T2-trouble-mark, T6-moving-ground, T6-train-stage; only-skating T2-ending-by-fact, T2-party-mark,
  T2-tip, T3-cans, T3-hub-at-stop, T3-line-goal, T4-follow-marks, T4-pick-shown.
- Filed since the plan, given to no builder (10): beast T5-wait-boss-read, T5-trophy-strength, T5-typed-end-name,
  T5-shop-text-ends, T5-twin-numbers, T5-chassis-words (its fourth part, "Relics:", is mended by `481d57560`; the rest
  open), T5-hard-route, T5-held-door-search; last-train LN382-holder (unit HZ's); only-skating T5-boss-elites.

**Set aside, not the harness's to build: 8.** Beast's LN152, LN153, LN170, LN171, LN173, LN176, LN179 holders name a
mechanic the game no longer has, for the session to retire with `pnpm yard note --bind`; last-train T1-rendered-route
is the owner's at stop 1.

## Every new check on its plant, and what it would stop

| Check or fault | Class, stages | Plant | Reads |
|---|---|---|---|
| `content.players-weigh-an-offer-census` | advisory: T5 | `content.player-takes-every-offer` | lists |
| `balance.taking-everything-loses` | band: T5 A3 A6 | `balance.taking-everything-wins` | fail |
| `engine.relic-words-stale` (in `engine.text-from-data`) | gate: A1 A3 | `engine.relic-words-stale` | fail |
| `engine.rule-unpromised` (in `engine.promise-examples`) | gate: T4 A1 A3 | `engine.rule-unpromised` | fail |
| `content.census-route-unread` (in `content.dud-census`) | band: T5 A3 A6 F3 | B's check-level test | fail |
| `story.pieces-read-as-intended`, someone away | gate: T2, A1, A4 | `story.away-speaks` | fail |
| the commit of a run's records | the runner | `plants/records/machine-names.txt` (A); mine | refused |
| `MEASURES_FAILED_HOLD`, `verdict.harness-unread` in advance | the runner | A's and mine | hold, no round |

What would stop a stage a live game has passed: none. `engine.rule-unpromised` meets last-train and only-skating at
A1 (both passed T4 before it existed): their plans name none of LN214, LN215, LN218, LN262, LN263, so A1's gate fails
each until a promise names it; A1's lane holds `bible/**`, so its own round mends it, as its fault's fix says. The dud
census's unread fault meets last-train at its T5 gate, whose dud band already fails (14 duds); the mend is its T5
lane's (`players/census.ts`). The offer band meets only-skating at its T5 gate. Nothing else reads a live game today.

## The live games, read only

Their next stages' briefs, printed from the trunk's harness and from this head on the trunk's run folders: delve A3
(+59 lines, -35), beast T5 (+68, -56), last-train T5 (+160, -136), T7 (+70, -60) and A1 (+33, -25), only-skating T5
(+76, -64), T7 (+60, -50) and A1 (+28, -10). What changes: the report line (name a file from the lane's root or the
run folder, never this machine's), T5's measure lines (route decks, shares, the run policy, leavable offers), the new
checks and rows, T7's handoff paragraph, A1 and A4's line to write the handoff again. One sentence each, for the next
stage: in `harness-HY.md`.

## Suites

On the second machine, two workers at most, one call at a time, the box shared with the other program's suites.

- At `481d57560` (the merge and the four lines left for the checker): `pnpm typecheck` 45 projects clean; `pnpm yard
  ledger check` ok (427 rows, 114 checks, 208 plants); `harness/test` 92 of 93 files, red only in `research.test.ts`
  (the box has no Python picture library); `harness/brief/test` 8 files (1 skipped); `harness/checks/story/test` 2;
  `harness/intake/test` 18 of 19, red only in `stop/test/story.test.ts` (pictures); `harness/test/stage` 7;
  `harness/test/machine` 9; `harness/test/lanes-run` 14; `harness/test/dryrun` 5.
- My plants at the head, and each fix taken out on a commit beside HEAD (never on the branch): `b48c6a116` out, the
  halted-job test red (one start, not two); `5f2a584fa` out, the full lock's own load test red; `ab4cdf0ea` out, both
  past-budget tests red (two starts, not three); HY-1a out (two failed starts going on to the checks), A's held-gate
  test and mine red (cells read in line). With each in, all green: gate-measures 9, job and estimate 15, records 14,
  the census's route tests 5.
- At `64ad3fead` (the final code; later commits are notes): typecheck 45 clean; ledger ok; `hyck-measures` 1;
  `harness/test` 92 of 93 (research.test.ts alone); brief 8; story 2; intake 18 of 19 (story.test.ts alone); stage 8;
  machine 10; lanes-run 15; dryrun 5. `pnpm game --game four-dollars --workers 2` (2,110 s): 33 of 38 steps, every
  tsc step, the ledger, the wiki check (375 pages), the screen checks (264) and the briefs green. Red, each the box's
  alone: the art check and intake steps (pictures as pointers there); the harness step (research.test.ts, the Python
  picture library, and one more file under the loop's load: run again, research.test.ts alone); the fast tests, 6,439
  of 6,441 (`lock.test.ts` "fails a new job with a clear error", the box's root writes any folder, and
  `runlog-read.test.ts`'s 60 s test at 115 s under load, both red for B and the HX check there too); the story and
  art tool steps timed out under load and passed when the loop ran them again alone. The first game's text digest
  (`packages/sim/test/text-digest.test.ts`) passed in the fast tests.
- On this machine, one file and one worker under the worker lock: `tools/art/handoff.test.ts` 10 and my
  `hyck-handoff.test.ts` 1 (the art tests need the picture library the box lacks); my protocol, players, brief and
  relic tests, each red before its mend.
- Not run by me: the first game's trace gate (B read it at `a5d55559f`: 101 items, 0 differ; since then the sim is
  unchanged, and core changed only in a relic's words where a module words it, which the first game's modules never
  do, and in an optional word); the picture-reading tests on the box; a whole advance on the rewritten records.

## Still not held, for a new game

1. The census reads a route card in its route's deck only where the game states the route (`players/census.ts`) or a
   module states a scaler; a partner card of a route no one states is still read a dud (only-skating's Ask Them and
   Borrowed Air today). T5's text tells the seats to state each route first.
2. The stage contract of the 3D stage is read only by `pnpm gfx:input`, not at T7's gate (HX-NH1, built by nobody).
3. A job's plan names its lane by a path from the plan's own folder that climbs out of the repository: no account and
   no host, but the lanes' folder by name (A's note).
4. Two jobs started in the same moment may both choose a machine whose cap is one: a job counts at its place only
   once it starts there.
5. The commit check knows this machine's names and each machines file's ssh alias, not the second machine's own host
   name; a log line copied from there that prints it would be committed.
6. A gate held for its measures halts the run with the machine halt's general words, which list causes that do not
   apply, before the measure's own reason (the session's words, not a player's).
7. A job's own fence over its chunks (HX-NH3's part A), and a measure with few chunks still stopped only at 3 h.
8. 68 asks to the harness stay open (above), the narration of a module's own loss (T7-pen-source) and a forecast for
   each payload (T4-incoming-hold) among them.
