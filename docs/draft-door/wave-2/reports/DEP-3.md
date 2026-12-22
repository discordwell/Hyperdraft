# DEP-3 report: Depths turn and server

Branch `hd-w2/DEP-3`, base `8ced7db79`. Brief: `docs/draft-door/wave-2/DEP-3.md`.

## What a player sees now

- "Surface (End)" ends this turn only. The next turn opens at Maneuver every time.
- A refused move comes back with the engine's reason, which the Depths view already prints. Only an accepted move writes a log line. End answers `(True, "Turn ended")`.
- A human seat with 9 or more cards at Surface is not prompted. Its newest cards are discarded, as for a bot whose answer is short. Before, the prompt swallowed the player's next click.
- An error raised inside a card handler or a bot method reaches the caller. Before, it read as a refusal or as a bot that does nothing.
- An End Turn after which the bot wins returns at once, not after 30 s.
- A server bot plays its second main phase (Regroup).
- No `DEPTHS_OXYGEN_TICK` event each turn. The bot has no `mulligan_decision`, no private cost parser and no private intercept rule.

## Commits, in order

| Commit | Step |
|---|---|
| `abf233c06` fix(depths): End ends this turn only; no discard prompt for a human seat | 1 |
| `ac6256476` fix(depths): a refused move returns the engine's reason and logs nothing | 2 |
| `e2969d515` fix(depths): errors inside handlers surface; game over releases End | 3 |
| `c063f19b8` refactor(depths): delete the oxygen tick | 4 |
| `1b615e913` fix(depths): a server bot plays its Regroup | 5 |
| `db88ca91d` refactor(depths): the bot uses the engine's cost and intercept rules | 6 |
| `27661aa36` refactor(depths): decide once per phase whether the seat is a bot | tidy (recordings unchanged) |
| `31088fae0` test(depths): the refusal test reports answer, zone and log lines together | test message only |
| this report | |

## Files changed (base..`31088fae0`)

| File | Added | Removed |
|---|---|---|
| `src/ai/depths_adapter.py` | 68 | 200 |
| `src/engine/depths_turn.py` | 40 | 108 |
| `src/server/modes/depths_mode.py` | 20 | 33 |
| `tests/test_depths_turn_server.py` (new) | 304 | 0 |

## Proofs

All test commands run from the worktree root with `PYTHONPATH=.`. A "base" run means: with everything committed, `git diff 8ced7db79..HEAD -- src/engine/depths_turn.py src/server/modes/depths_mode.py src/ai/depths_adapter.py | git apply -R`, run the head's tests, then `git checkout --` the three files. `git status --porcelain` was empty after each restore.

The server tests use the harness of `tests/test_depths_bot_imports.py`: a `human_vs_bot` Depths match through `create_match`, `spectator_delay_ms = 0`, the game loop as a task, and `asyncio.wait_for` around each test.

### Proof 1: End in Maneuver ends only this turn

`python3 -m pytest -p no:cacheprovider -q tests/test_depths_turn_server.py::test_end_in_maneuver_ends_only_this_turn`

- Head: passed. The three prompts are `(1, PRECOMBAT_MAIN)`, `(3, PRECOMBAT_MAIN)`, `(5, PRECOMBAT_MAIN)`.
- Base: `AssertionError: the human was prompted at [(1, 'PRECOMBAT_MAIN'), (3, 'POSTCOMBAT_MAIN'), (7, 'PRECOMBAT_MAIN')]`. The second prompt is turn 3's Regroup, and turn 5 is skipped, as in the play note.

### Proof 2: a refusal returns the engine's reason and writes no log line

`python3 -m pytest -p no:cacheprovider -q tests/test_depths_turn_server.py::test_a_refused_move_returns_the_engine_reason_and_logs_nothing`

The human holds Coastal Raider (`{2T}`) at a pending Maneuver prompt. A spy wraps `depths.deploy_vessel` and records what it returned. The test compares with that, never with a fixed string, so DEP-2's "Needs 2T, you have 1T" needs no test change.

- Head: passed. With 1T 0S: `handle_action` returns what the engine returned (`(False, 'Cannot pay deploy cost')` at this base), the card stays in hand, and the log gets no line. With 2T: `(True, 'Vessel deployed')`, the card is on the battlefield, and the log gets exactly `['Human deployed Coastal Raider.']`.
- Base:
  ```
  AssertionError: assert ((True, 'Action accepted'), <ZoneType.HAND: 2>, ['Human deployed Coastal Raider.'])
                      == ((False, 'Cannot pay deploy cost'), <ZoneType.HAND: 2>, [])
  ```

### Proof 3: a server bot seat takes a Regroup action

`python3 -m pytest -p no:cacheprovider -q tests/test_depths_turn_server.py::test_a_server_bot_plays_its_regroup`

After `session.start_game()`, the bot seat (wired by `DepthsModeAdapter.setup_game`) holds only a Coastal Raider and has 2T. Then the test awaits `tm.phase_regroup(session.game, bot)`.

- Head: passed. The Raider is on the battlefield.
- Base: `AssertionError: REGROUP events: ['PHASE_START', 'PHASE_END']`. The Raider is still in hand.

### Proof 4: a TypeError inside a handler reaches the caller

`python3 -m pytest -p no:cacheprovider -q tests/test_depths_turn_server.py::test_a_type_error_inside_a_card_handler_reaches_the_caller tests/test_depths_turn_server.py::test_a_type_error_inside_a_bot_reaches_the_turn`

- Head: both pass. `execute_action` raises `TypeError: boom` from a patched `deploy_vessel`. `phase_engagement` raises it from a bot whose `choose_attackers` raises.
- Base: `Failed: DID NOT RAISE <class 'TypeError'>` for both. `execute_action` returned `(False, 'deploy_vessel: boom', [])`. `phase_engagement` returned only its `PHASE_START` and `PHASE_END` events and raised nothing.

### Proof 5: the End Turn after which the bot wins returns at once

`python3 -m pytest -p no:cacheprovider -q -rA tests/test_depths_turn_server.py::test_the_end_turn_after_which_the_bot_wins_returns_at_once`

The human ends once, then at its next prompt the test gives its Flagship 1 hull and the bot a ready Coastal Raider at PERISCOPE. Then the human ends again.

The first End is there because the base hangs only when no prompt of the human's comes between the End and the bot's win. At the base, an End in Maneuver was released at once by the auto-answered Regroup prompt. So the base hangs on the second End, which comes in turn 3's Regroup.

- Head: `End Turn returned (True, 'Turn ended') in 0.05 s; finished=True, bot won=True`. Passed.
- Base: `End Turn returned (False, 'action timed out (>30s)') in 30.00 s; finished=True, bot won=True`. So `session.handle_action`'s own 30 s cap fires first. The same result showed at the step-2 head, before step 3's fix.

### Proof 6: the grep proofs

```
$ git grep -n -E "_oxygen_tick|_depths_ending_turn|_depths_end_turn_count|DEPTHS_DISCARD|_parse_charge_cost|_can_afford|_can_intercept\b" -- src scripts tests .claude .codex prompts frontend/src
src/ai/finance_adapter.py:197:def _can_afford(state: GameState, player_id: str, card_id: str) -> bool:
... (10 lines, all src/ai/finance_adapter.py: Finance's own _can_afford, which stays)
$ git grep -n "def mulligan_decision" src/ai/depths_adapter.py      -> no output, exit 1
$ git grep -n -i oxygen src/engine/depths_turn.py                   -> no output, exit 1
$ git grep -n "_flagship_sunk\|_scuttle_loss" src                    -> no output, exit 1 (open item 4)
```

Deletion callers, searched before deleting (`.claude .codex scripts prompts src frontend/src tests`, plus `Makefile deploy.sh Dockerfile`; `.codex` read with `git show`):

- `mulligan_decision` on a Depths bot: `depths_tournament_adapter.py:199-201`, `depths_demo.py:179-181` and `tests/test_depths_smoke.py:160-162`. Each guards with `hasattr` and keeps its own default. `depths_wet_test.py:154,195` define their own. `.claude/commands/new-game.md:127` names the method for new engines in general, not Depths.
- The other names had callers only inside `depths_adapter.py`, `depths_turn.py` and `depths_mode.py`.

### Proof 7: the Depths tests

`python3 -m pytest -p no:cacheprovider -q tests/test_depths*.py tests/test_subs.py`

```
FAILED tests/test_depths_event_log_unchanged.py::test_seeded_medium_game_event_log_matches_base_fixture
1 failed, 53 passed in 3.22s
```

The one failure is the event-log recording, which changes on purpose (step 4, below).

### Proof 8: suite_diff

Run at `31088fae0` (written to `after.head`) with the coordinator's `run_suite.py <worktree> <scratch> after`, then `suite_diff.py base.xml after.xml --deleted --direct base_direct.txt after_direct.txt`:

```
pytest: 255 failed, 12711 passed, 205 skipped, 149 xfailed, 53 warnings in 213.42s
CHANGED  tests.server.test_client_state_snapshots::test_client_state_matches_recording[depths]: passed -> failure
CHANGED  tests.test_depths_event_log_unchanged::test_seeded_medium_game_event_log_matches_base_fixture: passed -> failure
NEW      tests.test_depths_turn_server::test_a_refused_move_returns_the_engine_reason_and_logs_nothing: passed
NEW      tests.test_depths_turn_server::test_a_server_bot_plays_its_regroup: passed
NEW      tests.test_depths_turn_server::test_a_type_error_inside_a_bot_reaches_the_turn: passed
NEW      tests.test_depths_turn_server::test_a_type_error_inside_a_card_handler_reaches_the_caller: passed
NEW      tests.test_depths_turn_server::test_end_in_maneuver_ends_only_this_turn: passed
NEW      tests.test_depths_turn_server::test_the_end_turn_after_which_the_bot_wins_returns_at_once: passed
13314 base ids, 13320 after, 8 differences
```

- The two CHANGED ids are the recordings, which change on purpose (steps 1 and 2 change the client-state recording, step 4 the event log; see below). Each was run twice at `hd-bots` (base `8ced7db79`), and both runs gave `2 passed`. Each was run twice at the head, and both runs gave `2 failed`. Neither is flaky.
- The six NEW ids are this unit's regression tests. Both runs at the head gave `6 passed`. The base has no such file.
- The 255 failures are all at the base too; suite_diff shows no other difference.
- Direct-run files: all 17 exit with the base's code. suite_diff flags none.
- No test is deleted.

### Proof 9

`python3 -c "import src.server.main"`: exit 0.

## Recordings, by step

Both recordings at the base equal the committed fixtures: client state 118 snapshots, identical; event log 515 events and 23 turns, identical. Each step's recording is compared with the previous step's. Neither fixture is re-recorded or committed: the brief says never `--write`, and the wave's integration re-records.

Client state: `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[depths]`.

| Step | Snapshots | Differing | First difference | Cause |
|---|---|---|---|---|
| 1 | 118 → 164 | 106 of 118 | `[12].state.phase: 'POSTCOMBAT_MAIN' != 'PRECOMBAT_MAIN'` | End no longer answers the next two prompts. The scripted human is now prompted in Maneuver on each of its turns (1, 3, 5, 7…), not 1 M, 3 R, 7 M, 9 R, 13 M… |
| 2 | 164 → 164 | 162 | `[2].state.game_log: length 1 != 0` | A refused move writes no log line. With `game_log` removed, 0 snapshots differ. The recorder now prints 64 refusals: 42 "Cannot pay deploy cost" and 22 "Card is not a Vessel". |
| 3, 4, 5, 6, tidy | 164 | 0 | none | |

Event log: `tests/test_depths_event_log_unchanged.py::test_seeded_medium_game_event_log_matches_base_fixture`.

| Step | Events | Differing | First difference | Cause |
|---|---|---|---|---|
| 1, 2, 3 | 515 | 0 | none | Bot-vs-bot play does not use End, the human discard or the server. No seeded game raised a swallowed TypeError. |
| 4 | 515 → 493 | 477 by shift | `.events[15].type: 'DEPTHS_OXYGEN_TICK' != 'PHASE_END'` | The step-4 log equals step 3's with its 22 `DEPTHS_OXYGEN_TICK` events removed. 10 of them named submerged Vessels, and none changed oxygen. Turns (23) and winner are the same. |
| 5, 6, tidy | 493 | 0 | none | |

The brief expected step 5 to change both recordings. It changes neither. A probe of the seeded medium game counted 22 calls to `choose_regroup_action`, each answered `Done`: the medium policy has done all it wants in Maneuver, and combat left nothing new to play. In the client-state game, the bot's Regroup likewise played nothing. Proof 3 shows that a bot with a legal Regroup move now plays it.

## Step 6: bot choices that changed

The probe plays the seeded medium game at the head. At every bot decision it also asks the base adapter (`git show 8ced7db79:src/ai/depths_adapter.py`) on the same state.

- Maneuver (64 calls) and attackers (23 calls): no difference.
- Interceptors: 8 of 23 calls differ. Each difference only drops a blocker that the old bot put on an undetected attacker, which the engine's `declare_interceptors` already ignored. No new blocker was added, so play did not change:
  - Turn 5: Sea Wolf Scout on Bottom-Crawler Probe.
  - Turns 7, 9, 11 and 19: Sea Wolf Scout on Stalker Sub.
  - Turns 15 and 17: Sea Wolf Scout on Bottom-Crawler Probe, and Pack Runner on Stalker Sub.
  - Turn 23: Pack Runner and Sea Wolf Scout, each on a Stalker Sub.
- Costs: every card in the 12 starter decks has one of 19 fixed `{nT, nS}` costs. The 5 ability costs on deck cards (Battery Reroute ×2, Mine-Layer Manta, Salvage Diver, World-Shell Sleeper) parse the same both ways. So no deck choice changes.
- Three cards in no starter deck are priced differently: Contingency Plan and Final Surge (`{X(T/S)}`; the private copy charged 1T+1S, the engine charges a fixed part of 0, so `_cost_total` goes from 2 to 1) and Surface Order (`{0}`; the private copy charged 1T, the engine charges nothing).
- In the client-state game the bot never intercepts, because the human cannot attack (DEP-5).

## Not done, and why

- No fixture re-recorded. The brief says never `--write`, and the wave's integration re-records. The two recording tests fail on purpose at this head.
- At this base, a 2T card with 1T is refused with "Cannot pay deploy cost", not "Needs 2T, you have 1T". That wording is DEP-2's (`depths.py`). The test reads whatever `deploy_vessel` returns.

## Breaks met that belong to another unit

- No unit: a human seat has no discard choice at Surface. It now loses its newest cards without a prompt. Before, the prompt could not carry a choice and swallowed the next click. This feature is missing.
- DEP-2: `frontend/src/data/rulesSheets/depths.md:7` still says "oxygen ticks down on submerged Vessels".
- SRV-2: `oxygen?: number` in `frontend/src/types/game.ts:185`. No owner this wave: `EventType.DEPTHS_OXYGEN_TICK` and `ObjectState.oxygen` in `src/engine/types.py`, now unused.
- DEP-5: `DEPTHS_DECLARE_ATTACKERS`, `DEPTHS_DETECT` from the active seat and `DEPTHS_DECLARE_INTERCEPTORS` sent in a main phase now come back to the client as `(False, "Unknown Depths action")`, not "Action accepted".
- DEP-7: the client's Play sends `DEPTHS_PLAY_CARD`, which the server maps to deploy-a-Vessel for every card. Actions, Doctrines, Crew and Weapons now show "Card is not a Vessel" (22 such refusals in the seeded recording).
- DEP-10: the medium policy's Regroup answered Done on all 22 calls of the seeded game, so the second main phase adds nothing to the medium bot. `MAX_ACTIONS_PER_PHASE` caps a whole turn, though its name says phase.
