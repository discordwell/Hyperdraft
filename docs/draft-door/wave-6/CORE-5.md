# CORE-5: The planner keeps the order that takes its chance action last, and a turn's re-plans stay inside their cap

Wave 6, an early unit: cut from `hd-bots` at the wave's base, `910384974`, and built in the first batch beside CORE-4 (PLAN §4.5). Needs CORE-3 (wave 3: the planner), merged. Shares no file with CORE-4: CORE-4 holds `src/ai/core/fork.py`, `bench.py`, a new calibration module, `tests/ai/core/test_fork.py` and `test_bench.py`; this unit holds `src/ai/core/planner.py` and `tests/ai/core/test_planner*.py` (PLAN §4.3, row `src/ai/core/*`). Later units that build on it: SCP-8, FIN-9, DEP-10, MTG-11, HS-9 and PKM-8 are late units of this wave, cut from `hd-w6-all` after this unit and CORE-4 merged there, and each plans with the planner this unit leaves; SCP-8 reads SCP's bar on it and decides whether `src/ai/scp/plans.TrapGuard` still earns its place. Plan: `docs/draft-door/PLAN.md` §4.6 row CORE-5; §1.4 (the search, step 2's merge and step 5's re-plan cap); §4.14 item 32; §5, the last row (strategy fusion). Brief written 2026-12-15. Every line number below was read at `910384974` (the plan's commit `5da127173` changes only `docs/draft-door/PLAN.md`).

## Goal

The owner asked for a good non-LLM bot per game, built on how each game is played well. Every new bot runs one search, `src/ai/core/planner.py` (PLAN §1.4). SCP-7, the first unit to put two bots on it, found two faults in it (its report, "Breaks met that belong to another unit"):

1. **Strategy fusion through the merge.** The beam merges two children whose positions are equal (`state_digest`) and keeps the one it reached first. Of two orders of the same actions, the one whose parent ranked higher is reached first. A chance action that turned out well in the search world makes its own child rank high, so the order that takes the chance action first is kept and the order that takes it last is never replayed. The bot then plays up to that chance action (§1.4 step 5) when it could have played its sure actions first. SCP's bot works around one form of it with a scripted guard (`TrapGuard`).
2. **The re-plan cap never binds under Regular's search nodes.** A re-plan's floor is `min(REGULAR.search_nodes, budget.search_nodes)`. For a budget under 96 search nodes the floor is the budget itself, so each re-plan gets the whole budget, and a turn with k chance actions spends k whole plans. SCP's budgets (8 to 24 search nodes) all sit there.

What a caller sees when it is done:

- Of the lines that reach one position in the search world, the planner keeps the one that takes its chance action latest. A bot that holds a sure play and a draw plays the sure play first and draws after, where today it may draw first.
- If step 3 holds on the evidence: two lines that take their chance actions in a different order are never merged, so both are replayed in the other worlds and the one that holds up there wins.
- The plans of one turn spend at most twice a plan's copies for any budget under Regular's. Budgets at or above Regular's keep §1.4's rule unchanged (a re-plan never gets less than the Regular plan).
- No served game plays differently: no served bot plans with this planner until SCP-8 and CATS-10 swap. SCP's new bots, which only the ladder seats, may choose differently; the unit reports how.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN:
  - §1.4 whole: steps 0 to 5, the budgets table, the time targets;
  - §1.3 (`redeal`, and the chance flag's meaning: "a draw, a search, a coin flip, a random target, a reveal");
  - §2.1 (the proof rule); §4.2 ("Machine", "Proof words", "A test that fails at the base", "Tests a deliberate change flips", "Recordings", "New test files", "Late units");
  - §4.3 row `src/ai/core/*`; §4.5 (wave 6 and its late units); §4.6 rows CORE-3, CORE-4, CORE-5;
  - §4.14 item 32; §5, the rows "What redeal and replays cost per game" and "Whether one search world picks lines that hold up in the others".
- `docs/draft-door/research/search.md` §1.1 (determinization and strategy fusion).
- Reports:
  - `wave-3/reports/CORE-3.md`: "The shapes as built" (what `Plan` counts; `merged` at line 289) and line 495 (replays match actions by `Action.id`, so a line that plays a card drawn in world 1 stops there in the other worlds).
  - `wave-5/reports/SCP-7.md`: "The Insurgency's bot" (the `plans.py` bullet: how `TrapGuard` was found), "`BUDGETS` (step 8)" (the re-plan floor's effect on SCP's turns) and "Breaks met that belong to another unit" (the two planner items).
  - `wave-5/reports/INTEGRATION.md`, "Coordinator and plan" (the same two items, as the integration filed them).
- The code at `910384974`:
  - `src/ai/core/planner.py`, whole (389 lines): the module docstring `:1-66` (the merge "keeping the first reached" at `:16-20`; the cap at `:54-57`); `_Line` `:106-112`; `_rank` `:115-116`; `_until_chance` `:119-123`; `_Search.options` `:157-162`; `_Search.child` `:164-171`; `_Search.beam` `:198-219` (the set of digests `:200`, the merge `:210-213`); `_Search.replay` `:221-234`; `plan_turn` `:249-291` (the scores and keys `:265-291`, the fallback when no line exists `:287-289`); `_copies` `:319-321`; `PlannerBot` `:324-389` (its docstring `:325-334`, `decide` `:350-374`, `_next_budget` `:376-383`, the floor `:382`).
  - `src/ai/core/budget.py` (23 lines): `REGULAR` and `HARD`.
  - `tests/ai/core/duel.py` (the fixture game; read only): the rules `:13-20`, `COST` `:45`, Scout is the one chance action (`:227`), `build` `:132`.
  - `tests/ai/core/test_planner.py` (331 lines; `Spies` `:102-122`, `test_a_plan_spends_exactly_its_budget` `:125-137`) and `tests/ai/core/test_planner_bot.py` (157 lines; `play_this_turn` `:32-36`, `test_re_plans_share_twice_the_plans_copies` `:81-102`, `test_regular_beats_random_legal_on_the_duel` `:145-150`).
  - SCP, read only: `src/ai/scp/port.py:61-71` (`is_chance`: a draw and a run, `infiltrate`, are both chance actions); `src/ai/scp/plans.py:1-19` (`TrapGuard`'s reason) and `:90` (the class); `src/ai/scp/bot.py:20-40` (the budgets' docstring, which names `_next_budget` at `:31-34`), `BUDGETS` `:61-64`, `Bot._build` `:238-244`, `Bot.decide` `:246-251` (where `TrapGuard` wraps the port); `tests/ai/scp/test_bot_puzzles.py:26-33` (`first_action`: how a position's bot is seeded).
- The brief writer's probe, `<scratch>/hd/w6/_plan/core/probe_merge.py`, with its outputs `probe_merge.base.txt` and `probe_merge.base2.txt` beside it (run at `5da127173`, this Mac at load about 50).

## Files you own

- `src/ai/core/planner.py`.
- `tests/ai/core/test_planner.py`, `tests/ai/core/test_planner_bot.py`, and new files `tests/ai/core/test_planner_<name>.py` (suggested: `test_planner_merge.py`). `tests/conftest.py` marks everything under `ai/core/` as shared, so no rule is needed.
- Your report: `docs/draft-door/wave-6/reports/CORE-5.md`.

## Scope against the plan's row

- **Step 3 is added, and gated on evidence.** The row's rule keeps, of the lines that merge, the one whose chance action comes latest. SCP's measured case is a draw and a run (`TrapGuard`'s position): in SCP both are chance actions (`src/ai/scp/port.py:63-64`), so "draw, then run" and "run, then draw" both take a chance action first, and the row's rule cannot tell them apart. Step 3 adds one condition: lines that take their chance actions in a different order are not merged. It is kept only if the evidence in step 3 holds; otherwise the report gives the numbers and the row's rule stands alone.
- **What a spent re-plan does.** The row says a re-plan under Regular's search nodes gets what the cap leaves. When the cap leaves nothing, the re-plan still has to answer. Step 2 says how, and that it makes no copy and deals no world.
- **The docstrings.** `planner.py`'s module and `PlannerBot` docstrings state both rules being changed (`:16-20`, `:54-57`, `:325-334`) and are rewritten with them.
- **Not yours, report only:** `src/ai/scp/bot.py:31-34` and `src/ai/scp/plans.py:7-12` describe the old merge and floor and become partly false. They are SCP-8's (it holds `src/ai/scp/*` this wave and is cut after you); give their new wording in your report.

## Do not touch

- `src/ai/core/*` but `planner.py`: `fork.py`, `bench.py` and the new calibration module are CORE-4's this wave; `budget.py`, `port.py`, `determinize.py`, `evaluate.py`, `seeds.py` and `__init__.py` stay as they are. A change you need there goes in your report.
- `tests/ai/core/*` but `test_planner*.py`: `duel.py`, `conftest.py` and the other test files stay as they are (`test_fork.py` and `test_bench.py` are CORE-4's). A toy game for step 3 lives in your own test file.
- `src/ai/scp/**`, `tests/ai/scp/**` (SCP-8), every other `src/ai/<game>/` and `tests/ai/<game>/`, `src/engine/**`, `src/server/**`, `scripts/ladder.py`, the recordings and corpora (`tests/fixtures/**`), `CLAUDE.md`.

## Change

Paths: `<scratch>` is the run's scratch folder, whose full path the run's prompt gives; your own folder in it is `<scratch>/hd/w6/CORE-5/`. Do the steps in this order and commit each green step on its own.

### Step 0. Reproduce at the base

1. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/ai/core tests/ai/scp tests/ai/clankers tests/ai/mtg/test_combat_model.py` and keep the output (the files that import the planner: `src/ai/scp/bot.py` and `registry.py`, `src/ai/clankers/combat.py`, which hands solvers to `planner.choose`, and `src/ai/mtg/combat.py`, which reads `WIN`).
2. Reproduce both faults. The brief writer's probe (`probe_merge.py`, run from a checkout at the base with `PYTHONPATH=.`) printed:

   | Probe | At the base |
   |---|---|
   | Duel, `build(hands=[["Scout", "Grunt"], ["Ember"]], libraries=[["Grunt", "Grunt", "Ember"], ["Bolt", "Spark"]], life=(10, 20), energy=(3, 0), turn=3)`, `plan_turn(..., REGULAR, bot_rng(s), threat=threat)` for s = 0 and 1 | line `Scout, Grunt, End`; `execute` `[Scout]`; `merged` 2; played through `play_this_turn`: `Scout, Grunt, End`. Scout then Grunt and Grunt then Scout reach one position (Scout's discard and Grunt's board do not depend on the order), and the first reached is kept |
   | The same with the library's top card Bolt (s = 0) or Ember (s = 0) | `execute` `[Scout]` as well; for s = 1, 2, 3 in the Ember case the plan already keeps `Grunt, Scout` |
   | Duel, hand `["Scout", "Spark"]`, energy 1 | `merged` 0: Scout and Spark both go to the graveyard, in a different order, so the two orders are different positions. A Duel test of the merge needs two actions whose order leaves no trace (Scout with Grunt) |
   | `Budget(search_nodes=48, beam=4, worlds=2, replay_lines=2, wall_ceiling_s=1.0)` (N = 50, cap 100) on `test_re_plans_share_twice_the_plans_copies`' three-Scout position, `bot_rng(1)` | five plans in turn 5, each given 48 search nodes, spending 50, 50, 26, 20 and 8 copies: 154 against a cap of 100 |

3. Reproduce SCP's case with a scratch probe (commit nothing of it). Build `scp-trap-bare-cell-one-card` and its twin `-real` with `tests/ai/scp/puzzle_setup.build`, seed the bot as `first_action` does (`tests/ai/scp/test_bot_puzzles.py:26-33`: key = the twin group's name), and ask the Hard Insurgency bot without `TrapGuard`: `bot.planner = bot._build(game)`, then `bot.planner.decide(game, decision, PORT)` (`src/ai/scp/bot.py:238-251`). SCP-7 measured that it runs the bare cell (the plan's score about -1.25e8: it burns out in one world of eight). Record the action, `Plan.line`, `Plan.merged` and the plan's score; you repeat this after steps 1 and 3.

### Step 1. Of the lines that merge, keep the one whose chance action comes latest (`_Search.beam`)

1. Today `seen` is a set of digests (`planner.py:200`), and a child whose digest is known is dropped (`:211-213`). Make it a map from digest to the line kept for it.
2. When a child reaches a known digest:
   - If the line kept for it was made at the same depth and has not been expanded (it is in this depth's `nxt` or `ended`), compare the two lines by the places of their chance actions: the line whose first chance action comes later wins; on a tie, the second chance action, and so on; a line with no chance action left counts as later than one with one. On a full tie the line reached first stays (today's rule). The winner takes the loser's place in `nxt` or `ended` with its own actions, `key`, node and score.
   - Otherwise (the kept line is shorter or was already expanded, so its children already carry its actions) the child is dropped, as today.
   - Either way the child cost its copy, and `merged` counts one for each child dropped or replaced.
3. Nothing else in the plan changes: the copies it spends (CORE-3's `test_a_plan_spends_exactly_its_budget` still holds exactly), the replay rule, the tie-break by `legal` order (`:290`), `_until_chance`, `choose`.
4. **Tests** (in `test_planner_merge.py` or beside the existing ones):
   - **Regression test** (§4.14 item 32, the merge): step 0's Scout-and-Grunt position for bot seeds 0 and 1: the plan's line starts `Grunt, Scout`, `execute` is `[Grunt, Scout]`, and played through `play_this_turn` the bot plays Grunt before Scout. It fails at the base (the line starts `Scout, Grunt`).
   - At the beam: the line kept for the position after both actions is the Grunt-first one, and `merged` is as many as at the base.
   - A turn with no chance action merges as today: `test_a_plan_spends_exactly_its_budget`'s `merged > 0` and its counts hold unchanged.
   - **The same view, the same choice** (`test_two_true_states_with_one_view_get_one_choice`, `test_planner.py:220-246`) and **the same seed, the same plan** under two hash seeds and any id order (`:179-203`) pass unchanged: the comparison reads places in the line, never ids.

### Step 2. A turn's re-plans stay inside their cap under Regular's search nodes (`PlannerBot._next_budget`)

1. For a budget whose `search_nodes` is at least `REGULAR.search_nodes`, nothing changes: a re-plan gets what is left of `2 × N(budget)` once its replays are set aside, never fewer than `REGULAR.search_nodes` and never more than the budget's own (§1.4 step 5; `test_re_plans_share_twice_the_plans_copies` keeps its `[256, 256, 96]`).
2. For a budget under it, the whole turn's copies (search and replays, a refused lethal line's replays included) stay within `2 × N(budget)`. A re-plan gets what is left: its search nodes first lose what its replays will need, and its `replay_lines` (or `worlds`) shrink when what is left cannot pay them. Count the copies the way `Plan` and `PlannerBot._spent` count them (`:368-369`); deals are not copies (CORE-3's rule) and `choose` calls do not count against the cap.
3. When what is left cannot pay one search copy, the re-plan makes no copy and deals no world. Which action it plays is yours to choose: the next action of the turn's last plan's `line` if it is enabled now, or the first enabled action in prior order (`legal` order with no prior), which is what `plan_turn` already returns when its beam makes no child (`:287-289`), reached here without the deal at `:260`. Report which you chose and why.
4. **Tests:**
   - **Regression test** (§4.14 item 32, the floor): step 0's 48-node budget on the three-Scout position: the copies of turn 5's plans, counted by `Spies` (`test_planner.py:102-122`) and by `record`, are at most 100. It fails at the base (154).
   - The same with a budget of 24 search nodes, as SCP's Hard Foundation (`Budget(search_nodes=24, beam=3, worlds=3, replay_lines=3, ...)`, `src/ai/scp/bot.py:62`), written in your test, not imported from SCP.
   - `test_re_plans_share_twice_the_plans_copies` passes unchanged (Hard).
   - A turn whose cap is spent still ends: the bot answers every decision with an enabled action, and `test_regular_beats_random_legal_on_the_duel` passes.

### Step 3. Lines that take their chance actions in a different order are not merged (kept only on the evidence)

1. **Why.** Two lines that reach one position in the search world are interchangeable in every world only if what they do does not depend on what the seat cannot see. Sure actions are such; chance actions are not, and two lines that take their chance actions in a different order can reach one position in world 1 and different positions elsewhere (draw then run survives a trap; run then draw burns out). Step 1's rule cannot tell such lines apart when both start with a chance action.
2. **The change.** Merge two children only when their digests are equal and their chance actions (the `Action.id`s of the actions with `chance`, in line order) are equal. Lines that merge are then compared by step 1's rule. Lines kept apart both stay in the beam and compete by score; the top lines are replayed (§1.4 step 3), and the replays separate them.
3. **The test** (`test_planner_merge.py`): a toy game written in the test file, on facts only (no `state.zones`, so `state_digest` hashes its facts, `fork.py:264-268`; ids none), with a `GamePort` that satisfies `fork_for_seat`: one seat to plan; a hand count, points, and one hidden cell that holds a trap or a real card, which `redeal` deals from `rng` (half and half); actions `Draw` (chance: hand + 1), `Run` (chance: a real card scores 1 and empties the cell; a trap takes 2 cards, and a hand below 0 loses) and `End`; the evaluation is points plus a tenth of the hand. With a hand of 1, pick a bot seed whose world 1 deals a real card and assert it (as CORE-3's `LUCKY_SEED` does). In world 1 `Run, Draw` and `Draw, Run` reach one position; in a trap world the first loses and the second survives. The test asserts that the plan's line is `Draw, Run, ...` and `execute` is `[Draw]`. It fails at the base and after step 1 alone (both orders start with a chance action, so the first reached, `Run, Draw`, is kept).
4. **The evidence that keeps it.** Keep step 3 only if all of these hold, and give each in the report:
   - `tests/ai/core` passes.
   - SCP's committed positions pass as served (`tests/ai/scp/test_bot_puzzles.py`: every position at Hard over bot seeds 0 to 4 and at Regular, with `TrapGuard` in place).
   - Step 0.3's probe, without `TrapGuard`: the action, line, `merged` and score after step 1 and after step 3. Whether the plan still runs the bare cell decides nothing here; SCP-8 reads it to decide `TrapGuard`.
   - The cost on SCP (step 4): `merged` falls, and the beam is not crowded by orders of one set of actions: report, at Hard, how many of the lines replayed per plan reach one search-world position.
   If any fails, revert step 3's commit, keep its numbers in the report, and do not commit the toy test.

### Step 4. What it changes on SCP (measured, not gated)

SCP's two new bots are the only ones that plan with `plan_turn` today. On the tuning seeds, never the bar's run seed 1 (SCP-7's rule): play the deals of `bench.run(bench.load("scp"), "hard", "random", 4, run_seed=101)` at the base and at your head, at `nice -n 19` on this Mac, through a scratch wrapper that keeps each bot's `record` (`src/ai/scp/bot.py`, `Bot.record`). Report per faction and tier: plans per turn, copies per turn (p50, p95, max), `merged` per plan, and the CPU time of a Hard turn (p50, p95), read with `time.thread_time` and labelled as this Mac's reading at its load (CORE-4's meter, which reads the reference machine, builds beside you). Also report whether any game's outcome changed. SCP-8 reads SCP's bar and sets its budgets on this planner.

### Step 5. The mutation check

Write `<scratch>/hd/w6/CORE-5/mutate.py`, as CORE-3 did: break one thing at a time, run `tests/ai/core/test_planner*.py`, restore with `git checkout -- src/ai/core/planner.py`. Mutations: the merge keeps the first reached again; the merge keeps the earliest chance action; the floor is `min(REGULAR.search_nodes, budget.search_nodes)` again; a re-plan with nothing left deals a world; if step 3 is kept, lines merge across chance orders again. Each must fail at least one of your tests.

## Open items the planner gave this unit

Reproduce each first (step 0).

| Item | Found by | Step |
|---|---|---|
| §4.14 item 32: the merge keeps the order reached first, so a line whose chance action comes last is merged away (strategy fusion; `TrapGuard` works around it) | SCP-7 | 1, 3 |
| §4.14 item 32: under 96 search nodes the re-plan floor is the budget itself and the per-turn cap never binds | SCP-7 | 2 |
| §5, the last row: whether one search world picks lines that hold up in the others | CORE-3, SCP-7 | 3, 4 (the numbers) |

## Proofs

Run each from your worktree root with `PYTHONPATH=.`; give the command and the last lines of its output.

1. **Each regression test fails at the base and passes at your head.** PLAN §4.2's form: `git diff 910384974..HEAD -- src/ai/core/planner.py | git apply -R`, run the test, `git checkout -- src/ai/core/planner.py`. Paste both runs for the merge test (step 1), the 48-node cap test (step 2) and, if kept, the toy test (step 3; also run it with only step 1's commit applied, to show step 1 alone does not pass it).
2. **The core's tests.** `python3 -m pytest -q -p no:cacheprovider tests/ai/core` passes; give its time. Every CORE-3 planner test passes unchanged in body; if one's expectation must change, name it, the reason and the old and new assertion.
3. **The planner's users.** `python3 -m pytest -q -p no:cacheprovider tests/ai/scp tests/ai/clankers tests/ai/mtg tests/ai/cats` against step 0.1's output. A test of a file you do not own whose outcome changes is not edited: name its id, the commit and the cause, and the expectation it should now hold (§4.2, "Tests a deliberate change flips").
4. **The mutation check.** Step 5's table: each mutation and the tests it failed.
5. **The core's rules.** `tests/ai/core/test_planner.py::test_the_planner_copies_only_through_fork_for_seat_and_fork_world` and `test_planner_bot.py::test_planner_imports_no_server_code` pass; `tests/ai/core/test_seeds.py::test_core_never_calls_the_global_random` passes (the planner draws only from the `rng` it is given and reads no clock).
6. **No served game changes.** `python3 -m pytest -q -p no:cacheprovider tests/server/test_client_state_snapshots.py tests/test_depths_event_log_unchanged.py tests/play` shows the same outcomes as at the base.
7. **No new lint.** `ruff check --select F --output-format concise src/ai/core/planner.py tests/ai/core` shows nothing the base did not.
8. **suite_diff** (PLAN §2.1) against the wave's base files (below). The only allowed differences are your new test ids, all passed, and ids your change flips in files you do not own, each named as in proof 3. A differing id that changes between two runs of one commit is flaky: rerun it twice at the base and twice at your head.

## What must not change, and the recording rule

- `plan_turn`'s, `choose`'s and `PlannerBot`'s signatures; `Plan`'s fields and their meaning (`merged` still counts the children a merge dropped or replaced); the copies a single plan spends; the same seed giving the same plan in any process; the planner's import rules (it copies only through `fork_for_seat` and `fork_world`, reads no clock, calls no global `random`).
- §1.4's re-plan rule for budgets at or above Regular's search nodes.
- `choose` and the solvers' path (Clankers' and SCP's solvers).
- The server, the engine, every game's files.
- Recordings: no served bot plans with this planner (the server seats the legacy SCP, Cats and Clankers bots until SCP-8, CATS-10 and CLK-7), so no recording and no corpus changes. Run the recordings test, the Depths event log and the corpora at your head (proof 6); a difference is a defect to find before you go on. Never record with `--write` and never commit a recording (PLAN §4.2).

## Rules every wave-6 unit follows

- **Base.** `910384974` on `hd-bots` (wave 5 merged with its landing). Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs data prompts .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <files>` only to restore files after a base run or a mutation run. Never work in the coordinator's checkout (`hd-bots`): two servers run from it.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Edit the real source.
- **Machine.** This Mac is shared and loaded (load about 50 when this brief was written). While building, run only the tests this brief names and the ones you write; a change under `src/ai/core/` makes `scripts/ci_quick.sh` escalate to the whole suite, so use pytest on the files above, and run the full suite once, at the end, for suite_diff. Step 4's runs and profiles run here at `nice -n 19`, one at a time; nothing of this unit needs the suite box but the suite run. Start no other ladder, tournament or long-lived process. Never stop a process by pattern. A time this unit reports is labelled with the machine and load it was read at; no time bound is asserted by it.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs. `PYTHONPATH=<another checkout>` does not run the base, because `pytest.ini`'s `pythonpath = .` imports your worktree's code.
- **suite_diff on one machine.** The wave's base files are `<scratch>/hd/base6/base.xml` and `base_direct.txt`, made at `910384974` on the Linux suite box (pytest's last line `249 failed, 19894 passed, 223 skipped, 156 xfailed`). Make your head's after your last commit: `SUITE_TOOLS=<scratch>/hd/base6 <scratch>/hd/remote_suite.sh <your worktree> <scratch>/hd/w6/CORE-5 after`, then `python3 scripts/safety/suite_diff.py` on the two. Compare a Linux run only with a Linux run. A full `ci_quick.sh` run is not a proof while the base fails (§4.2). Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine (`tests/test_doc_paths.py` fails on one under `docs/draft-door`; write `<scratch>/...`). Scratch files, profiles and runs go in your scratch folder, never `/tmp` and never the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- The files changed, with the lines added and removed.
- Each proof: the command and the last lines of its output; the base run beside the head run for every regression test.
- Step 0's probe table, filled in again at your head, and step 0.3's SCP probe at the base, after step 1 and after step 3.
- As built: the merge rule (how two lines are compared, what is replaced, what `merged` counts); the re-plan rule for a budget under Regular's (how search nodes, replays and worlds shrink; what a spent re-plan plays, and why); step 3 kept or reverted, with its evidence.
- Step 4's table, base beside head, per faction and tier.
- Every test id added, changed in body or replaced, with the reason; every id your change flips in another unit's file, with the expectation it should now hold.
- What later units read from this one: the merge rule and the re-plan rule in one paragraph each, for SCP-8, FIN-9, DEP-10, MTG-11, HS-9 and PKM-8.
- What this brief asked that you did not do, and why.
- Breaks for other units, one line each. Include, for SCP-8: the new wording of `src/ai/scp/bot.py:31-34` and `src/ai/scp/plans.py:7-12`, and whether step 0.3's probe still runs the bare cell without `TrapGuard`.
