# SCP-6 report: the SCP port, the Foundation bot on the planner, and a digest that tells the seats apart

Branch `hd-w4/SCP-6`, base `360f486bf9d7b959676b83b138be66c6ae843623` (wave 4). Brief: `docs/draft-door/wave-4/SCP-6.md`. Code head `526208f75d1f67bd883cedebdafe4bd57bb6f079`. The commit after it adds only this report.

## What a caller sees now

- `state_digest` reads each card's owner and controller, as seat indexes. A lone Grunt of seat 0 and of seat 1 now digest differently, and so does a fork in which one object changed controller. The planner merges by this digest, so every later port inherits the fix.
- `scp.game_rng(state)` is `turn_state._get_rng(state)`. It never returns the global `random` module. A game with no `rng_seed` takes one global draw at its first random step and reads the global stream no more after that.
- `tests/test_scp_actions.py`'s `scp_digest(g)` is `state_digest(g, PORT.facts(g))`. A fork that differs only in the active seat digests differently.
- The puzzle loader offers a layer's `new_cell` play again. It sends `target=("new",)`.
- `src/ai/scp/port.py` holds `PORT`, SCP's `GamePort` over `scp_actions`. Its `apply` is `scp_actions.apply`, the server's rules path.
- `src/ai/scp/bot.py` holds `Bot(seat, difficulty, rng)`, the Foundation bot. It is CORE-3's `PlannerBot` with SCP's evaluation, threat, prior and an exact run solver for its rez and its neutralize target. At Hard it passes all 9 Foundation positions of `tests/ai/scp/puzzles.yaml`, over bot seeds 0 to 4, and so does Regular at seed 0. No player meets it yet: SCP-8 seats it.
- The ladder has SCP's rungs `random`, `regular` and `hard`. A game whose bots are all legacy plays exactly as before.
- `ARCHITECTURE.md` lines 79, 101 and 103 say what is true.

## Commits (in order)

1. `1d286a8df` (step 1) fix(ai-core): state_digest reads each card's owner and controller as seat indexes
2. `0df48ffce` (step 2) fix(scp): game_rng draws from the game's own RNG, never the global random
3. `946c4601b` (step 3) fix(scp-puzzles): the loader sends a layer's new_cell play as target=('new',)
4. `769653c28` (step 4) feat(scp-ai): SCP's GamePort over scp_actions, and scp_digest on its facts
5. `fb48e1447` (steps 5 and 6) feat(scp-ai): the Foundation bot on CORE-3's planner, and its 9 puzzle positions
6. `4a46f90c7` (step 7) feat(scp-ai): the ladder's random, regular and hard rungs and a driver for mixed games
7. `9c1379247` (step 8) docs(architecture): three stale sentences now say what is true
8. `ee6ea170b` (step 5, a refactor) refactor(scp-ai): the threat's run walk in three small steps
9. `05b2974ca` (step 5, the threat's tests) test(scp-ai): the threat's own tests; drop an unused helper
10. `07acc92e1` (step 5, a fix) fix(scp-ai): a reply that wins for the Insurgency keeps the evaluation in its score
11. `526208f75` (step 7, CAPS from step 9) chore(scp-ai): CAPS.decisions from the measured step-9 runs
12. This report.

## Files changed (lines added, removed; base to code head)

| File | + | − |
|---|---|---|
| `ARCHITECTURE.md` | 3 | 3 |
| `src/ai/core/fork.py` | 11 | 4 |
| `src/ai/scp/bot.py` | 121 | 0 |
| `src/ai/scp/features.py` | 488 | 0 |
| `src/ai/scp/port.py` | 154 | 0 |
| `src/ai/scp/registry.py` | 187 | 25 |
| `src/ai/scp/weights.json` | 47 | 0 |
| `src/engine/scp.py` | 9 | 13 |
| `tests/ai/core/test_digest_seats.py` | 46 | 0 |
| `tests/ai/scp/puzzle_setup.py` | 3 | 1 |
| `tests/ai/scp/test_bot.py` | 99 | 0 |
| `tests/ai/scp/test_bot_puzzles.py` | 47 | 0 |
| `tests/ai/scp/test_fork.py` | 139 | 0 |
| `tests/ai/scp/test_loader.py` | 30 | 0 |
| `tests/ai/scp/test_port.py` | 224 | 0 |
| `tests/ai/scp/test_redeal.py` | 98 | 0 |
| `tests/ai/scp/test_registry.py` | 101 | 0 |
| `tests/ai/scp/test_threat.py` | 88 | 0 |
| `tests/test_scp_actions.py` | 33 | 5 |
| `tests/test_scp_server_turns.py` | 9 | 2 |

## Proofs

Each was run from the worktree root with `PYTHONPATH=.`, on this Mac unless it says the Linux box.

### 1. Each regression test fails at the base and passes at the head

The base runs reverse only that step's source change in this worktree, run the tests, then `git checkout -- <files>`; `git status` was clean after each.

**Step 1** (`git show 1d286a8df -- src/ai/core/fork.py | git apply -R`), `tests/ai/core/test_digest_seats.py`:

```
base: FAILED ...::test_a_lone_card_of_seat_0_and_of_seat_1_digest_differently
      FAILED ...::test_a_change_of_control_changes_the_digest[mtg]
      FAILED ...::test_a_change_of_control_changes_the_digest[hearthstone]
      E  AssertionError: assert '1ecfac78...' != '1ecfac78...'
      3 failed, 2 passed in 3.68s     (the 2 passes are the id-blind guard, mtg and hearthstone)
head: 5 passed in 3.77s
```

**Step 2** (`git show 0df48ffce -- src/engine/scp.py | git apply -R`), `tests/test_scp_server_turns.py` and the two RNG tests:

```
base: E  AssertionError: {frozenset({'695f0e26', 'f70d6969'}), frozenset({'f70d6969', 'fdcb32f0'}),
         frozenset({'843736f5', 'f70d6969'}), frozenset({'843736f5', 'fdcb32f0'})}   (4 pairs over 6 reseeds)
      FAILED tests/test_scp_actions.py::test_without_rng_seed_the_games_random_steps_ignore_the_global_stream
      FAILED tests/test_scp_actions.py::test_without_rng_seed_one_global_seed_still_replays   (its new last line)
      2 failed, 10 passed in 6.69s    (all 10 of test_scp_server_turns.py pass at the base with the test edit)
head: 12 passed in 6.72s
```

**Step 3** (`git show 946c4601b -- tests/ai/scp/puzzle_setup.py | git apply -R`), `tests/ai/scp/test_loader.py`:

```
base: FAILED ...[scp-contain-at-threshold]  ...[scp-hold-interrogation-low-exposure]  ...[scp-hold-sweep-low-breach]
      FAILED ...[scp-lock-staged-anomaly]   ...[scp-wall-hq-vs-hand-lock]
      5 failed in 2.39s
head: 5 passed in 2.35s
```

`legal_now` grew by one action in five positions: Containment Field to `new_cell` in `scp-lock-staged-anomaly`, `scp-contain-at-threshold` and `scp-wall-hq-vs-hand-lock`, and Sniper Nest to `new_cell` in `scp-hold-sweep-low-breach` and `scp-hold-interrogation-low-exposure`. `tests/ai/scp/test_puzzles.py` passes at the base and at the head with no outcome changed (check 7, avoided actions are real, still holds: the fix only adds legal actions). No position of `puzzles.yaml` was changed.

**Step 4**, `test_scp_digest_tells_which_seat_is_active`, with only `scp_digest`'s body (and the two imports it used) put back:

```
base: E  AssertionError: assert '6ff361ac...' != '6ff361ac...'
      FAILED tests/test_scp_actions.py::test_scp_digest_tells_which_seat_is_active
      1 failed, 2 passed, 25 deselected      (the property and replay tests pass with either digest)
head: 3 passed, 25 deselected
```

The property test's time, the same run each way on this loaded Mac: 11.3 s with the old `scp_digest`, 11.2 s with `state_digest(g, PORT.facts(g))` (8.9 s in an earlier, less loaded run). Both play 446 decision points, apply 1014 enabled actions and make 10157 refusals and 892 digests.

### 2. Legacy games are unchanged

- `ladder_legacy.py` (`bench.run(bench.load("scp"), "legacy", "legacy-medium", 20)`, JSON without `timing` and `caps`): `cmp ladder.base.json ladder.head.json` prints nothing (share 0.65 [0.55, 0.75], 26 won and 14 lost, both). It was also identical after step 2.
- `legacy_digests.py` (the 24 pairings, seeds 1 and 2, medium legacy bots through `run_turn`, no `rng_seed`, a renumbered hash per turn; 48 lines each): after step 1 it equals the base (`cmp` silent, with `game_rng` reversed at the step-1 commit). After step 2, 32 of the 48 lines differ from the base, as expected: those games have no `rng_seed`, so from their first random discard they play another game. At the head it equals `legacy.step2.txt` (`cmp` silent). No commit after step 2 changed a file the legacy path reads (`src/engine`, `src/ai/scp_adapter.py`).
- The balance guard (`summarize(run_tournament(games=12))`, 288 games):

  | | Foundation | Stalls | Causes |
  |---|---|---|---|
  | base | 50.7% | 0 | containment 122, liberation 121, total_breach 10, foundation_collapse 11, burnout 24 |
  | after step 2 | 49.0% | 0 | containment 120, liberation 124, total_breach 12, foundation_collapse 11, burnout 21 |

### 3. The tests

`python3 -m pytest -q -p no:cacheprovider tests/ai/core tests/ai/scp tests/test_scp*.py tests/test_mode_adapter_dead_llm.py tests/server tests/test_phase4_routes.py tests/test_non_mtg_mode_health.py` plus every `tests/ai/*/test_puzzles.py`, at `05b2974ca` (the code then differed from the head only in `score`'s decided case, `CAPS.decisions` and one test; `tests/ai/scp` was rerun whole at the head, below):

```
1963 passed, 9 xfailed in 392.78s (0:06:32)
```

At the code head, `tests/ai/scp tests/ai/core tests/test_scp_actions.py tests/test_scp_server_turns.py`:

```
332 passed in 129.92s (0:02:09)
```

and `tests/ai/scp/test_registry.py tests/ai/core/test_bench.py` after the `CAPS` commit: 27 passed.

### 4. The Foundation positions

`python3 -m pytest -q -p no:cacheprovider tests/ai/scp/test_bot_puzzles.py -rA` at the head:

```
PASSED ...::test_there_are_nine_foundation_positions
PASSED ...::test_hard_plays_the_foundation_position[scp-lock-staged-anomaly]
PASSED ...[scp-contain-at-threshold]   PASSED ...[scp-reuse-walled-cell]   PASSED ...[scp-hold-recovery-no-anomaly]
PASSED ...[scp-recovery-keter-in-discard]   PASSED ...[scp-interrogation-burnout]   PASSED ...[scp-hold-sweep-low-breach]
PASSED ...[scp-wall-hq-vs-hand-lock]   PASSED ...[scp-hold-interrogation-low-exposure]
10 passed in 15.36s     (load average 34 to 60)
```

### 5. Fork and redeal

`tests/ai/scp/test_fork.py` and `test_redeal.py`: 8 passed. Fork round trip (median of 7) at turns 4, 8 and 12: 4.23, 4.04 and 4.04 ms (the limit is 15 ms at turn 8; one earlier run under heavier load read 14.0, 5.0 and 4.6 ms). The Foundation's redeal: 0.066 ms (median of 9). In `test_scp_actions.py`'s own fork test: 5.9, 5.4 and 4.8 ms.

### 6. The server imports

`python3 -c "import src.server.main"` exits 0.

### 7. No new lint

`ruff check --select F --output-format concise` (ruff 0.15.6) gives 0 findings on each of the seven edited files at the base and on every edited and new Python file at the head (18 files).

### 8. The recording

`python3 -m tests.server.snapshot_recorder scp --out <scratch>/scp.head.json` equals step 0's `scp.base.json`: `cmp` prints nothing. The whole recording test file, run on this Mac: 14 passed at the base checkout (`hd-bots`, `360f486bf`) and 14 passed at the head. `tests/test_build_yard.py` reads nothing this unit touched, so it was not run.

### 9. suite_diff

The whole suite at the code head `526208f75`, made on the Linux box by `SUITE_TOOLS=<scratch>/hd/base4 <scratch>/hd/remote_suite.sh <worktree> <scratch>/hd/w4/SCP-6 after`, against the coordinator's base files (`hd/base4`, made the same way at the base):

```
base:  253 failed, 15612 passed, 216 skipped, 162 xfailed, 50 warnings in 470.46s
after: 253 failed, 15681 passed, 216 skipped, 162 xfailed, 50 warnings in 654.57s
$ python3 suite_diff.py base.xml after.xml --deleted --direct base_direct.txt after_direct.txt
NEW      tests.ai.core.test_digest_seats::test_a_change_of_control_changes_the_digest[hearthstone]: passed
...      (69 lines, every one NEW and passed: the ids listed under "Test ids added")
16243 base ids, 16312 after, 69 differences
```

Every difference is a new test id of this unit, passed. No test was deleted (`--deleted` names none). No existing id changed outcome, so there was nothing to rerun for flakiness. The 17 direct-run files exit as at the base (`diff base_direct.txt after_direct.txt` prints nothing). On the box the four recording ids for cats, clankers, minecraft and pokemon fail at the base and at the head alike (the wave's open Linux item); proof 8 ran the recording file on this Mac, 14 passed at both.

## Step 0's probe table, at the base and at the head

| Probe | Base `360f486bf` | Head |
|---|---|---|
| Duel, a lone Grunt on seat 0's board against the same on seat 1's: `state_digest` | equal | different |
| the same two, each card's owner appended as its raw id before the renumbering (scratch digest) | equal | equal (the reason the seat index is used) |
| the same two, owner appended as its seat index (scratch digest) | different | different |
| `new_game(rng_seed=3)`, `start`, a fork with `active_player` the Insurgency: `scp_digest` | equal | different |
| the same: `state_digest(g, A.state_facts(g))` | different | different |
| `new_game()`: `scp.game_rng(g.state) is random` | True | False |
| `new_game()`, `game_rng` once, 3 forks reseeding the global `random` (1, 2, 3) before `deal_damage(fork, <Insurgency>, 2)` | 2 different pairs | 1 pair (Data Heist, Leak to the Press) |
| each puzzle position: the loader's `legal_now` against `legal_actions`' enabled actions | 5 Foundation positions lack one play: Containment Field to `new_cell` in `scp-lock-staged-anomaly` (9 against 10), `scp-contain-at-threshold` (10/11) and `scp-wall-hq-vs-hand-lock` (11/12); Sniper Nest to `new_cell` in `scp-hold-sweep-low-breach` (10/11) and `scp-hold-interrogation-low-exposure` (8/9); the other 13 agree | all 18 agree |
| the loader with `new_cell` sent as `target=("new",)` | all 18 agree | all 18 agree (it is the loader now) |
| `game_rng` on `_get_rng`: `tests/test_scp*.py tests/ai/scp tests/ai/core/test_bench.py` | (brief writer: 3 failed) | 326 passed after step 2, with the two server-turn tests' seed and the RNG test edited |
| the balance guard's 288 games | 50.7%, 0 stalls | 49.0%, 0 stalls, all five axes live |
| step 1's patch: `tests/ai/core` and every `tests/ai/*/test_puzzles.py` | — | 1495 passed, 9 xfailed |

## As built

### The port (`src/ai/scp/port.py`)

```python
KIND = {"main": "main", "rez": "rez", "break": "break", "neutralize": "target", "discard": "choice"}
CHANCE_CARDS: frozenset[str]
def placement(place: Optional[tuple]) -> Optional[str]      # ("cell", 2) -> "cell/2"
def place_of(text: Optional[str]) -> Optional[tuple]        # "new" -> ("new",), "cell/2" -> ("cell", 2), "central/hq" -> ("central", "hq")
def is_chance(game, a: SCPAction) -> bool
class SCPPort:
    def decision(self, game) -> Optional[Decision]
    def legal(self, game, d: Decision) -> list[Action]
    def apply(self, game, a: Action) -> Result                # scp_actions.apply; Result(ok, reason, event type names)
    def view(self, game, seat: str) -> View
    def outcome(self, game) -> Optional[Outcome]             # SCP_WIN's winner and reason, state.turn_number
    def known_lists(self, game) -> dict[str, list[str]]     # every card a seat owns but its identity, sorted by name
    def redeal(self, fork, seat: str, rng) -> None
    def facts(self, game) -> dict                           # scp_actions.state_facts(game)
PORT = SCPPort()
```

- **The `Action` mapping.** `id`, `label`, `kind` and `disabled_reason` are the `SCPAction`'s. `source` is its `card`. `placement` is its place joined by "/": `"new"`, `"cell/<id>"` or `"central/<hq|research|archives>"`, or None. `apply` builds the `SCPAction` back with the decision's seat and `place_of(placement)`, so its id is the listed one.
- **`CHANCE_CARDS`**: SCP-1190 Sealed Vault, SCP-3001 Reality Bender and SCP-3199 Keter Horror (their contain draws or deals damage); Class-A Amnestics, Containment Recovery, Enhanced Interrogation, Mandatory Audit and Site Director (their play or activation draws or deals damage); Anonymous Tip, Data Heist, Extraction, Sabotage and Safehouse. An action is `chance` when it is a draw or a run, an anomaly's contain of one of these, or another card's play or activation of one of these. **The census** (`test_chance_cards_are_the_cards_whose_effect_draws_mills_damages_or_recovers`) takes every card of the 10 decks, on a fork of a position where both hands are full and the Foundation's discard holds no anomaly (so Recovery takes its draw), gives the card to its seat with AP and credits to spare, plays it (a placed card to a new cell), contains it if it is an anomaly and activates it if it has an ability. A spy wraps `scp.game_rng`, and the events are scanned for `ZONE_CHANGE` with `scp_from == "library"`. The cards that drew or called the RNG are exactly `CHANCE_CARDS`.
- **Where this differs from the brief:** the brief counts plays and activations only. An anomaly does nothing when played; its contain can draw (Vault, Bender) or deal damage (Keter Horror), so the census and `is_chance` count the contain for anomalies.
- **The `view`'s keys:** `seat`, `active` (each a faction), `turn`, `decision` (`[faction, kind]` or None), `run` (`target`, `at`, `pending` kind, or None), and `players`, keyed `foundation` and `insurgency`, each with `credits`, `ap`, `containment_points`, `liberation_points`, `total_breach`, `exposed`, `identity`, `hand` (names for the seat, else a count), `library` (count), `discard` (names), `cells` (`id`, `anomaly` and `layers` from `public_board`, ids removed, face-down ones `[FACE-DOWN]`), `centrals` (the same), `assets` (`[FACE-DOWN]` for the other seat) and `rig`.
- **`redeal`:** the Foundation's seat calls `redeal_pools(fork, seat, rng, [[f"library_{seat}"], [f"hand_{ins}", f"library_{ins}"]])`. The Insurgency's seat raises `NotImplementedError("SCP-7 deals what the Insurgency cannot see: the Foundation's hand, library and face-down installs")`.

### The evaluation (`src/ai/scp/features.py`, `weights.json`)

Every feature is read from the Foundation's side into a `Snap`, and the score is their weighted sum. `Evaluation.load()` builds it through `LinearEval.load(weights.json, FEATURES)`; a test checks the two agree. The weights are hand-set; `weights.json`'s `"fit"` says so and gives each reason.

| Feature | What it counts | Weight | Why |
|---|---|---|---|
| `containment` | Containment points | 10 | the win counter; the unit the rest are set against |
| `liberation` | the Insurgency's Liberation points | −9 | a point of Liberation, a little below Containment since it needs 7 |
| `lock_now` | the most Value the Foundation can still lock this turn with its AP and Funding (advances plus a contain each) | 9.5 | just under Containment, so the contain itself still gains |
| `staged` | the most Value of the rest lockable next turn (4 AP, Funding plus asset income), plus half the Value of each other anomaly within 3 advances | 5 | half a point: it must survive one Insurgency turn, and the threat takes what the rig can free |
| `breach` | (Total Breach / 24)³ | −60 | 0.1 at Breach 3, 6 at 12, 25 at 18: a Sweep pays near 24, not at 3 |
| `collapse` | ((8 − (reachable − 6)) / 8)², clipped to [0, 1] | −30 | 0 with 8 Value to spare, 30 at the edge |
| `burnout` | (5 − (Insurgency hand + 1 − next Interrogation's damage)) / 5, scaled by Interrogations in hand (at most 1) | 12 | the Task Force line: it grows as exposure nears the hand |
| `exposure` | exposure, while an Interrogation is in hand or deck | 0.8 | Mobile Task Force beats Gain only with an Interrogation in hand |
| `funding` | Funding, up to 12 | 0.5 | Gain's 2 Funding equals Draw's card |
| `income` | Funding the assets add each turn (read by running each asset's hook on a bare record) | 1.5 | Containment Budget pays back in two turns |
| `rez_shortfall` | rez costs of the face-down layers on cells holding real anomalies, less Funding, floored at 0 | −1 | a point per Funding short |
| `hand` | hand size, up to the hand limit | 1 | a card |
| `open_hq` | the hand again while HQ's stack would not stop one run of this rig after three Gains | −0.75 | what later HQ runs may take (scp.md §2.2 item 7) |
| `match_point` | 1 when Containment, `lock_now` and next turn's locks reach 6 | 25 | the last point is worth a risk a mid-game stage is not |
| `recovery_ready` | a Recovery in hand times the best Value in the discard | 2 | hold Recovery until a Euclid or Keter is there |
| `interrogation` | Interrogations in hand | 1.5 | holding one beats firing it below lethal |
| `sweep` | Sweeps in hand | 2 | holding one beats a Sweep at low Breach |
| `task_force` | 1 with a Mobile Task Force installed and an Interrogation left | 2 | the Overseer burnout line |

One plan, `default`; no `burnout` plan was needed (the burnout position passes on `default`).

### The threat

`Evaluation.threat(game, seat)` is the evaluation's loss from the Insurgency's best next turn: the base score minus the lowest score over its replies, at least 0. The Insurgency's AP is its remaining AP on its own turn and 4 otherwise. A reply is `g` Gains (each `scp.GAIN_AMOUNT` Cells, or a rig tool's gain per action when larger, read by running the tool's ability on a bare record: Black Budget gives 3) followed by `AP − g` runs, as a multiset over the targets (each Foundation cell with a real anomaly that `lock_now` does not lock this turn, at most once; HQ, Research and Archives, repeatable), every order of the walled targets tried. A run meets the stack in install order: a face-down layer is rezzed when Funding then covers `scp._rez_cost` (Funding falls with each rez), else it passes; a rezzed layer is broken at the cheapest cost of `scp._can_break`'s arithmetic, else it fires: a barrier ends the run, a sentry trashes a breaker (the Foundation's pick: a barrier breaker first, the strongest of its type) or deals 1 damage with no breaker, Kill-on-Sight Order deals 2, a sensor exposes, Amnestic Mist discards. Damage adds Overseer's bonus while exposed, and damage beyond the hand burns the Insurgency out. Access frees an anomaly (Value plus the identity's `free_bonus_lib` to Liberation, its `breach_on_free` or Value to Total Breach, its Value off reachable Containment), trashes a random HQ card as its expected share of each hand count, mills Research's expected anomaly Value, and draws at Archives. Then `check_scp_win`'s order: burnout first, then Liberation 7, Breach 24, collapse (reachable below 6 with 2 or more cards in the Insurgency's hand). A reply after which a seat has won scores ±1e6 plus the evaluation.

Limits: the Insurgency's events in hand are not read (for SCP-7 to judge); a trap cell is never run, since that would be the runner's worse reply; HQ and Research count their expected effect, not one dealt card; the threat's Foundation rezzes everything it can pay for (the brief's model). Measured cost: about 1 ms per call on a mid-game position (55 replies).

### The prior

Contain 9, advance 8, an anomaly into a walled empty cell 7, a layer onto a cell holding an anomaly 6, activate 5, any other play 4, Gain 3, Draw 2, End turn 1. It orders children; the evaluation chooses.

### The run solver

`run_solver(world, decision, port)` answers `rez` and `target` (neutralize). For each enabled option it applies the option on a `fork_world` copy of the dealt world and plays the rest of the run out: at the Foundation's later rez and neutralize stops the best option for the Foundation, at the runner's break stops the worst; a copy where the run is over is scored by evaluation minus threat (±1e9 if the game is over). Ties go to the earlier option. `NEUTRALIZE_CHOOSER` stays the Foundation.

### `Bot`

```python
class Bot:
    def __init__(self, seat: str, difficulty: str, rng: random.Random)   # "regular" -> REGULAR, "hard" -> HARD
    def decide(self, game, decision: Decision, port) -> Action            # PlannerBot.decide; an Insurgency seat raises NotImplementedError (SCP-7)
    record                                                                # the PlannerBot's (turn, budget, Plan) list
```

It is `PlannerBot(seat, evaluate, budget, rng, threat=threat, prior=prior, solvers={"rez": run_solver, "target": run_solver})`. The end-of-turn discard is `planner.choose` with no solver. No `plans.py`: no position needed a scripted line.

### The registry (`src/ai/scp/registry.py`)

- **Rungs:** `legacy`, `legacy-medium`, `legacy-easy` as before; `random` (`RandomLegal` on either seat); `regular` and `hard` (`Bot` with a Foundation deck, `SCPAIAdapter("hard")` with an Insurgency deck until SCP-7).
- **`build_match`** returns `Match(game, bots)`, bots by seat id; a port factory is called with its seat. The deal is today's. A game whose bots are all legacy also gets `DispatchSCPAIAdapter` and both seats marked AI, and `play` runs today's `_play` unchanged.
- **The driver's answer table** (`_Driver`):

  | Seat's bot | Decision | Answer |
  |---|---|---|
  | port bot | any | `bot.decide(game, PORT.decision(game), PORT)`, then `PORT.apply` |
  | legacy | `main` | `bot.act(game, seat, rez_policy=...)`, at most 24 times, until it returns `(False, [])`; then `end_turn`. A legacy Insurgency's `rez_policy` asks a port Foundation's `decide` at the rez stop, or a legacy Foundation's `rez_policy(game, runner)` |
  | legacy | `rez` | `bot.rez_policy(game, runner)(foundation record, layer)` |
  | legacy | `neutralize` | `bot.neutralize(game, runner)` |
  | legacy | `discard` | `scp.game_rng(state).choice(scp.hand_ids(state, seat))` |

  Each port decision and each legacy `act` is metered and counted. A bot with neither `decide` nor `act` in a mixed game raises `TypeError`, naming it.
- **`CAPS`:** `turns` 66 (CORE-2's). `decisions` 572: ceil(1.5 × 381), 381 being the most bot calls in one game over the step-9 runs and 20 random-legal pairs (random against random: 162). The docstring says how it was set.

## The Foundation positions

| Position | Hard, bot seed 0 | Pass | Hard, seeds 0-4 | Regular, seed 0 | Legacy hard's first action |
|---|---|---|---|---|---|
| scp-lock-staged-anomaly | advance SCP-0863 Anomalous Specimen (2.0 s) | pass | 5/5 | advance SCP-0863 Anomalous Specimen: pass | SCP_ADVANCE: SCP-0863 Anomalous Specimen battlefield->cell 1 |
| scp-contain-at-threshold | contain SCP-0863 Anomalous Specimen (0.6 s) | pass | 5/5 | contain SCP-0863 Anomalous Specimen: pass | SCP_CONTAIN: |
| scp-reuse-walled-cell | play SCP-2451 Sentient Lockbox cell:1 (0.5 s) | pass | 5/5 | play SCP-2451 Sentient Lockbox cell:1: pass | SCP_INSTALL: SCP-2451 Sentient Lockbox hand->cell 2 (new) (fails: a new naked cell) |
| scp-hold-recovery-no-anomaly | gain (1.8 s) | pass | 5/5 | gain: pass | SCP_INSTALL: Containment Recovery hand->graveyard; SCP-2451 Sentient Lockbox library->hand (fails: plays Recovery) |
| scp-recovery-keter-in-discard | play Containment Recovery (1.3 s) | pass | 5/5 | play Containment Recovery: pass | SCP_INSTALL: Containment Recovery hand->graveyard; SCP-3199 Keter Horror graveyard->cell 1 |
| scp-interrogation-burnout | play Enhanced Interrogation (0.1 s) | pass | 5/5 | play Enhanced Interrogation: pass | SCP_INSTALL, SCP_DAMAGE, SCP_WIN: Enhanced Interrogation hand->graveyard |
| scp-hold-sweep-low-breach | play SCP-1190 Sealed Vault cell:1 (2.0 s) | pass | 5/5 | play SCP-1190 Sealed Vault cell:1: pass | SCP_INSTALL: SCP-1190 Sealed Vault hand->cell 2 (new) |
| scp-wall-hq-vs-hand-lock | play Containment Field central:hq (0.8 s) | pass | 5/5 | play Containment Field central:hq: pass | SCP_ADVANCE: SCP-2451 Sentient Lockbox battlefield->cell 1 (fails: advances instead of walling HQ) |
| scp-hold-interrogation-low-exposure | gain (2.5 s) | pass | 5/5 | gain: pass | SCP_INSTALL: SCP-1190 Sealed Vault hand->cell 1 (new) |

Regular passes all 9 as well. Legacy hard fails 3, as PUZ-scp found: it puts the Lockbox in a new naked cell while walled cell 1 stands empty, plays Recovery with no anomaly in the discard, and advances instead of walling HQ.

## Step 9: measured runs

Each run is 24 pairs on the ladder's seeds (run seed 1), played on the Linux box with `remote_ladder.sh` (a copy of `hd/remote_suite.sh`, its run line changed to `ladder_measure.py`, which wraps `bench.run` and times the bot's own decisions). The first four pairs of the Hard run took 484 CPU-seconds on this Mac (8 games, load average 52 to 76), so the whole run would pass 10 CPU-minutes; every run went to the box, one at a time. The runs are of `07acc92e1`, which differs from the code head only in `CAPS.decisions` (5000 then, 572 now); no game made more than 381 bot calls, so no game met either value.

**1. Hard against random-legal** (`07acc92e1`). The new Hard Foundation against a random-legal Insurgency (game 0 of each pair): 20 won, 1 drawn at the turn cap, 3 lost of 24, a win share of 0.854. Its causes: draw turn cap 1, loss foundation_collapse 3, win burnout 13, win containment 7. The pair's other game is legacy hard's Insurgency against a random-legal Foundation; the paired share of the label `hard` is 0.885 [0.802, 0.958]. PLAN §1.10 item 3 asks 95% of both seats in SCP-7.
The same run at `ee6ea170b`, before the decided-score fix: 20 won, 1 drawn, 3 lost (draw turn cap 1, loss foundation_collapse 3, win burnout 13, win containment 7).

**2. Against legacy.** In game 0 of each pair the new bot pilots the Foundation deck; in game 1 legacy hard does; legacy hard plays the Insurgency in both. So the paired share is the new Foundation against the legacy Foundation, both facing legacy hard.

| Run | Commit | Paired share [95%] | New Foundation's games | Legacy Foundation's games |
|---|---|---|---|---|
| regular vs legacy | `07acc92e1` | 0.885 [0.802, 0.958] | draw turn cap 5, loss foundation_collapse 1, win burnout 11, win containment 7 | loss foundation_collapse 2, loss liberation 19, loss total_breach 1, win burnout 1, win containment 1 |
| hard vs legacy | `07acc92e1` | 0.865 [0.781, 0.938] | draw turn cap 9, win burnout 10, win containment 5 | loss foundation_collapse 2, loss liberation 19, loss total_breach 1, win burnout 1, win containment 1 |

Per deck, the new bot's paired share (pairs, above, below, sign-test p; no deck is flagged by Holm at 0.05):

| Deck | Regular | Hard |
|---|---|---|
| SCP_site19_containment | 0.875 (4, 4, 0, p 1) | 0.875 (4, 4, 0, p 1) |
| SCP_black_queen_cell | 0.750 (6, 4, 1, p 0.97) | 0.792 (6, 5, 1, p 0.98) |
| SCP_containment_breach | 0.875 (6, 5, 0, p 1) | 0.875 (6, 5, 0, p 1) |
| SCP_black_lodge_cell | 0.917 (6, 6, 0, p 1) | 0.833 (6, 6, 0, p 1) |
| SCP_discordwell_gambit | 1.000 (6, 6, 0, p 1) | 0.958 (6, 6, 0, p 1) |
| SCP_blackfile_bait | 0.938 (4, 4, 0, p 1) | 0.938 (4, 4, 0, p 1) |
| SCP_recontainment | 1.000 (4, 4, 0, p 1) | 0.938 (4, 4, 0, p 1) |
| SCP_sentry_aggro | 0.875 (4, 3, 0, p 1) | 0.875 (4, 4, 0, p 1) |
| SCP_dr_light | 0.750 (4, 3, 1, p 0.94) | 0.688 (4, 3, 1, p 0.94) |
| SCP_blacksite_interrogation | 0.875 (4, 3, 0, p 1) | 0.875 (4, 3, 0, p 1) |

**3. Timing**, from the bot's own decisions (the wrapper times `Bot.decide`; a turn is the sum of the bot's decisions while it is the active seat):

| Run | Tier | ms per decision, p50 / p95 (n) | ms per Foundation turn, p50 / p95 (n) | Decisions by kind | Load average start, end | CPU s |
|---|---|---|---|---|---|---|
| hard vs random final | hard | 438 / 4152 (1560) | 7215 / 13346 (260) | {'main': 1272, 'rez': 53, 'choice': 227, 'target': 8} | 1.02, 1.00 | 1942 |
| regular vs legacy | regular | 259 / 1529 (1746) | 2923 / 5972 (306) | {'main': 1488, 'choice': 258} | 0.08, 1.01 | 980 |
| hard vs legacy | hard | 0 / 4300 (2246) | 7297 / 11983 (400) | {'main': 1970, 'choice': 276} | 0.99, 1.00 | 2878 |

Most bot calls in one game: hard vs random final 381, regular vs legacy 355, hard vs legacy 357, hard vs random 381.

No game of any run raised an error. Where `kinds` holds no `rez`, legacy hard's Insurgency never ran a target behind a face-down layer the Foundation could pay to rez; the play note saw the same (`scp.play.md`, line 105: it never ran a cell that had a layer on it). `test_registry.py` drives such a stop and checks that the Foundation bot answers it.

A p50 of 0 ms per decision means more than half the decisions were the next action of a line already planned, which the bot plays without searching. The fork and redeal costs for PLAN §5's budget row are in proof 5: a fork round trip of 4.0 to 4.2 ms at turns 4, 8 and 12, and 0.066 ms for the Foundation's redeal.

## Test ids added or changed in body

**Added, all passing at the head:**

- `tests/ai/core/test_digest_seats.py`: `test_a_lone_card_of_seat_0_and_of_seat_1_digest_differently`, `test_a_change_of_control_changes_the_digest[mtg]`, `[hearthstone]` (regression tests), `test_the_digest_with_owners_and_controllers_is_still_blind_to_ids[mtg]`, `[hearthstone]` (guards).
- `tests/test_scp_actions.py`: `test_without_rng_seed_the_games_random_steps_ignore_the_global_stream`, `test_scp_digest_tells_which_seat_is_active` (regression tests).
- `tests/ai/scp/test_loader.py`: `test_legal_now_holds_the_layers_play_to_a_new_cell[<5 positions>]` (regression tests).
- `tests/ai/scp/test_port.py`: `test_every_action_maps_to_its_api_action_and_every_enabled_one_applies`, `test_a_disabled_or_unlisted_action_is_refused_with_the_engines_reason_and_changes_nothing`, `test_outcome_names_the_scp_win_winner_and_cause`, `test_chance_cards_are_the_cards_whose_effect_draws_mills_damages_or_recovers`, `test_chance_marks_draws_runs_and_the_chance_cards_plays`, `test_a_seats_view_names_no_card_it_cannot_see_and_holds_no_id`, `test_the_loaders_legal_now_is_the_ports_enabled_actions[<18 positions>]`.
- `tests/ai/scp/test_fork.py`: `test_closures_point_only_into_the_fork`, `test_stepping_a_fork_two_turns_leaves_the_original`, `test_the_round_trip_is_recorded_and_under_the_limit_at_turn_8`, `test_a_fork_of_a_live_session_at_the_persons_main_decision_holds_no_session`.
- `tests/ai/scp/test_redeal.py`: `test_no_world_keeps_the_true_library_order_or_rng`, `test_two_true_states_with_one_view_deal_one_world`, `test_the_insurgencys_seat_is_scp_7s`, `test_the_redeal_cost_is_recorded`.
- `tests/ai/scp/test_threat.py`: `test_a_naked_staged_anomaly_is_freed_by_the_best_reply`, `test_a_barrier_the_rig_cannot_break_keeps_its_anomaly_in_every_reply`, `test_an_open_hq_loses_a_hand_card_to_each_run_the_rig_can_make`, `test_the_evaluation_is_the_linear_sum_of_its_features`, `test_a_lost_position_still_ranks_by_its_evaluation`.
- `tests/ai/scp/test_bot.py`: `test_it_rezzes_a_barrier_the_runner_cannot_break_and_the_anomaly_stays`, `test_it_trashes_the_only_barrier_breaker_where_the_legacy_bot_takes_the_oldest`, `test_two_builds_of_one_position_get_the_same_action_from_one_seed`, `test_a_seeded_hard_game_against_random_legal_plays_through_the_port` (8 half-turns, to keep it to about 30 s), `test_the_insurgencys_seat_raises`.
- `tests/ai/scp/test_bot_puzzles.py`: `test_there_are_nine_foundation_positions`, `test_hard_plays_the_foundation_position[<9 positions>]`.
- `tests/ai/scp/test_registry.py`: `test_each_new_rung_plays_a_pair_against_legacy[random]`, `[regular]`, `[hard]` (10 half-turns), `test_a_hard_foundation_answers_every_rez_stop_of_the_legacy_insurgencys_runs`, `test_a_random_pair_replays_under_two_hash_seeds`.

**Changed in body, same id and outcome:**

- `tests/test_scp_actions.py::test_without_rng_seed_one_global_seed_still_replays`: its last line now checks that `game_rng` is a `random.Random`, is `state._rng`, and is returned again (the old line asserted the global fallback this unit removes).
- `tests/test_scp_server_turns.py::test_the_bots_turn_is_logged_a_line_per_action_and_per_run_step`: the hidden-name check strips the public names first (a hidden Saboteur sat inside "Insurgency installed Veteran Saboteur"). `new_session` sets `state.rng_seed = seed` before setup, which every test of that file uses.
- `tests/test_scp_actions.py::scp_digest` is `state_digest(g, PORT.facts(g))`; every test that calls it keeps its outcome.

## What this brief asked that I did not do

Every step of the brief is built and every gated proof passes. Three things fall short of what the plan hopes for, none gated here:

- **The bot is cautious.** Its threat is the Insurgency's best reply, Gains included, so it stages an anomaly only behind a stack the rig cannot break with its Cells plus three Gains, and it does not build such a stack on an empty cell ahead of time. Against random-legal its Hard Foundation won 20 of 24, 13 of them by the runner burning itself out and 7 by Containment; against legacy hard, 1 (Hard against random), 5 (Regular against legacy) and 9 (Hard against legacy) of 24 Foundation games ended at the 66-turn cap (step 9). It still beats the legacy Foundation by a wide margin against legacy hard (paired 0.885 at Regular, 0.865 at Hard), likely because legacy hard's Insurgency runs no walled target (a guess: it met no rez stop in either legacy run). A traced Regular game against a random Discordwell's Gambit went 50 half-turns without the Foundation installing one anomaly: Master Infiltrator plus Gains broke every wall it could build, and the Gambit's mills had emptied its library. I tried two more features, `safe_cells` (empty cells whose stack holds, weight 1) and `rezzed_walls` (rezzed barriers, weight 1): the 9 positions still passed at 5 bot seeds, but over the same 6 Regular pairs against random the Foundation went 2 won, 3 drawn, 1 lost against 4 won, 2 drawn with the committed weights, so I reverted them. Fitting the weights (PLAN §1.5) is a later unit's; the next owner of `src/ai/scp/*` is SCP-7.
- **PLAN §1.4's time target.** A whole Hard Foundation turn took 13.7 s at p95 on the Linux box (step 9), against a 3 s target. A Hard plan spends its 298 copies; a fork costs 4 to 7 ms and `state_digest` 1.6 to 5 ms on SCP. `budget.py` is unchanged, as the brief says.
- **Two tests are cut short to stay fast:** the seeded Hard game against random-legal plays 8 half-turns, and each rung's pair against legacy in `test_registry.py` plays 10. Both check that the paths run without error, not a result.

## Breaks met that belong to another unit

- **SCP-8:** a sentry that fires inside the legacy Insurgency's own run still trashes the oldest breaker (`scp.infiltrate`, `scp.py:1014`), until SCP-8 deletes the legacy bot. The Foundation bot answers neutralize wherever a run stops through the port.
- **SCP-7:** the threat ignores the events in the Insurgency's hand (Wetwork, Leak to the Press, Sabotage and the rest); a Sarkic breach rush and a Black Lodge mill are therefore under-counted.
- **SCP-7:** the Foundation bot's caution, above, with the two features tried and the numbers.
- **Coordinator (PLAN §4.3, `src/ai/core`):** no planner or bench change was needed. For the §5 budget row: on SCP a Hard plan costs 2 to 6 s here and a Hard turn 13.7 s at p95 on the box; `fork` is 4 to 7 ms at turns 4 to 12, and `state_digest` with facts 1.6 to 5 ms, much of it `renumber` rebuilding its id regex (`_literal_pattern`) on every call. Caching that pattern per id set, or a cheaper SCP budget, would be the levers; neither is this unit's file.
- **Coordinator:** `tests/ai/scp/test_fork.py` asserts the 15 ms limit at turn 8 as briefed. On this Mac at load 40 to 100 the turn-8 median read 4.0 to 5.4 ms; turn 4 read 14.0 ms once. A heavier load could cross 15 ms.

