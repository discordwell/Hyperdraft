# SRV-1 report: the client state split by game

Branch `hd-w1/SRV-1`, base `7fdc571e67599f7c97b07503807635ac48429d84`.

## What a caller sees now

Nothing different on the wire: every snapshot recorded at the base is unchanged. A unit that changes one game's state now edits that game's server mode, not `session.py`: each `ModeAdapter` has `client_fields(session, game_state, viewer_id) -> dict`, and `GameSession.get_client_state` lays the active mode's fields over the shared ones. New per-game fields go in `GameStateResponse.mode_state` (`GameState.mode_state` in `frontend/src/types/game.ts`); nothing fills it yet.

- `client_fields` returns `GameStateResponse` fields by name. A mode may replace `hand` or `graveyard` (Pokemon and Yu-Gi-Oh do). The key `player_fields` maps a player id to `PlayerData` fields (Yu-Gi-Oh's `lp` and `normal_summon_used`).
- Moved: the Pokemon, Yu-Gi-Oh, Minecraft, Finance and Depths blocks, and `_serialize_cats_state`, `_serialize_clankers_state`, `_serialize_scp_state` whole (into `client_fields` of `cats.py`, `clankers.py`, `scp.py`). The Minecraft `minecraft_day_phase`, `minecraft_combat` and `minecraft_mulligan_pending` fields moved with the rest of Minecraft: outside Minecraft they always held the model defaults (only Minecraft code writes them), and every mode's snapshots show the same values.
- `chain_links` is no longer passed (it was always `[]`, the model default; SRV-2 deletes the field).
- `zone_entry(game_state, entry)` in `modes/base.py` replaces the two copies of `_resolve_obj`.

## Commits

1. `a78ef7268` test(server): record the client state of one seeded game per mode (recorded at the base; passes there)
2. `eb314f0d8` refactor(server): each mode builds its own part of the client state
3. this report

## Files changed (added, removed)

| File | + | - |
|---|---|---|
| `src/server/session.py` | 39 | 835 |
| `src/server/modes/base.py` | 24 | 0 |
| `src/server/modes/cats.py` | 214 | 0 |
| `src/server/modes/clankers.py` | 235 | 0 |
| `src/server/modes/scp.py` | 112 | 1 |
| `src/server/modes/ygo.py` | 83 | 1 |
| `src/server/modes/finance.py` | 46 | 1 |
| `src/server/modes/pkm.py` | 40 | 1 |
| `src/server/modes/mc.py` | 34 | 1 |
| `src/server/modes/depths_mode.py` | 17 | 1 |
| `src/server/models.py` | 3 | 0 |
| `frontend/src/types/game.ts` | 3 | 0 |
| `tests/server/snapshot_recorder.py` | 1115 | 0 |
| `tests/server/test_client_state_snapshots.py` | 52 | 0 |
| `tests/fixtures/client_state/<mode>.json.gz` (10 files, 688 KB) | binary | |
| `docs/draft-door/wave-1/reports/SRV-1.md` | this file | |

## The recorder

`tests/server/snapshot_recorder.py` plays one game per mode through a real `GameSession` built by `create_match` (the builder `tests/test_scp_server.py` and `tests/test_cats_server_smoke.py` use): a scripted human against the medium bot, to the end or 80 decision points. A decision point is a moment the server waits on the human; both seats' `get_client_state` are recorded there and at the end. The human takes the first offered legal action it has not tried this turn (MTG: its own `legal_actions`; Hearthstone, Pokemon, Yu-Gi-Oh: the engine's `legal_<game>_actions` packet; the others: each hand card in order, then end the turn; the empty block or detect answer when asked off-turn). No mode needed the bot-against-bot fallback.

Determinism: a fresh interpreter with `PYTHONHASHSEED=0`, `random.seed(20261212)`, `state.rng_seed` set before the first shuffle (by wrapping `session_manager.create_session` inside the recorder), and `uuid.uuid4` drawn from a seeded RNG, so play that orders by id is the same each run. Each mode recorded twice gave byte-identical files. Ids (players, objects, interceptors, stack items, pending choice, match id, collected at every point) are renumbered by the PLAN 2.1 rule (`renumber`, with a unit test of the rule); the walk covers the whole game, so an object keeps its number across snapshots. Blanked: `game_log[].timestamp` (the only wall-clock field in a client state; `ReplayFrame.timestamp` and `session.py`'s `time.time()` frame stamp are not in it). An empty `mode_state` is dropped. A state that cannot be serialized is recorded as its exception. Fixtures are gzipped compact JSON (`mtime=0`); re-record a mode with `python3 -m tests.server.snapshot_recorder <mode> --write`, read one with `--out <file>`.

### Snapshots per mode and viewer

| Mode | Decision points (each viewer) | End state | Constructed (each viewer) | Snapshots | Game |
|---|---|---|---|---|---|
| mtg | 80 | no | 0 | 160 | turn 8, cap reached |
| hearthstone | 24 | yes | 0 | 50 | over, turn 12 |
| pokemon | 46 | yes | 1 | 96 | over, turn 28 |
| yugioh | 19 | yes | 1 | 42 | over, turn 11 |
| minecraft | 66 | yes | 0 | 134 | over, turn 12 |
| finance | 73 | yes | 1 | 150 | over, turn 22; 10 snapshots record the stack raise |
| depths | 57 | yes | 1 | 118 | over, turn 20 |
| cats | 8 | no | 3 | 22 | stuck in round 6 (break 3 below) |
| clankers | 80 | yes | 2 | 166 | over, turn 7 |
| scp | 9 | yes | 6 | 32 | over, turn 4 (Insurgency liberation) |

### Moved-line coverage at the base

Command (scratch script, base session.py line numbers): `run_coverage.sh <worktree> <out> [1]` runs `coverage run -p --include=src/server/session.py -m tests.server.snapshot_recorder <mode>` for all ten modes with `PYTHONHASHSEED=0`, then `moved_coverage.py` intersects the result with the moved line ranges (`:648-689`, `:694-785`, `:787-805`, `:807-847`, `:849-878`, `:2483-3038`).

| Block | Games only | With constructed states |
|---|---|---|
| Pokemon | 25/30 | 30/30 |
| Yu-Gi-Oh | 59/65 | 65/65 |
| Minecraft | 15/15 | 15/15 |
| Finance | 22/25 | 25/25 |
| Cats, Clankers, SCP, Depths blocks | 20/21 | 21/21 |
| `_serialize_scp_state` | 50/58 | 58/58 |
| `_serialize_cats_state` | 90/110 | 110/110 |
| `_serialize_clankers_state` | 107/127 | 125/127 |
| All moved lines | 388/451 (86.0%) | 449/451 (99.6%) |

The two lines never run, `session.py:2854` and `:2887` at the base (the `obj is None` returns of `_chassis_dto` and `_solo_part_dto`), cannot run: their only caller, `_floor_dto`, skips an id with no object before calling them.

### Branches that needed a constructed state

- Pokemon: an empty active spot, a missing bench zone, a bench entry held as an object rather than an id, a Stadium in play.
- Yu-Gi-Oh: a field spell, banished cards (one id unknown), a monster slot holding an object.
- Finance: a response window open over a stack item. Only a stack item whose card is gone serializes; one whose card exists raises (break 1), and the seeded game records that raise.
- Depths: a combat context (the engine never sets one, break 4).
- SCP: wins by containment, burnout, total breach and collapse (the game ended by liberation); an unknown id in hand; a one-seat board.
- Cats: pile cards with a matching and a raising knock-over handler, an unknown pile id, a Trinket, a definition with no characteristics, the resolve phase, final scores, and the two guarded imports failing (`Event`, `CATS_CATEGORY_RULES` hidden for one snapshot).
- Clankers: unknown ids on the floor, in a chassis's parts, in a hand, as a structure and as a core; a missing core; a Core card in hand; a chassis and a solo part whose power cannot be computed; a floor object with no characteristics; a `CardType` without `CLANKERS_ADD_ON`.
- Not needed: the Cats claim phase (the seeded game reaches it at point 1); the Yu-Gi-Oh chain fields (the base block has no chain code: `chain_links` was always `[]`).

## Proofs

Every command runs from the worktree root with `PYTHONPATH=.` unless it says otherwise.

1. The snapshots are unchanged after the move. At `eb314f0d8`:
   `python3 -m pytest -p no:cacheprovider -q tests/server/test_client_state_snapshots.py`
   ```
   ...........                                                              [100%]
   11 passed in 34.45s
   ```
   The same file at `a78ef7268` (session code still the base's): `11 passed in 33.75s`.
2. The comparison catches a change: with `phase = "claim"` changed to `"claimed"` in `CatsModeAdapter.client_fields` (then put back),
   `python3 -m pytest -q "tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[cats]"`
   ```
   AssertionError: cats: snapshot 1 (decision, human viewer) differs at .state.cats.phase: 'claim' != 'claimed'
   1 failed in 1.28s
   ```
3. Recording is deterministic: every mode recorded twice with `python3 -m tests.server.snapshot_recorder <mode> --out <file>` and compared with `cmp`: `same` for all ten.
4. Base coverage of the moved lines: 388/451 from the games, 449/451 with the constructed states (table above; the two lines left cannot run).
5. `grep -n 'game_mode ==' src/server/session.py` (`get_client_state` is lines 463-683):
   ```
   1936:        if self.game.state.game_mode == "minecraft":
   2070:        if self.game.state.game_mode == "finance" and getattr(obj, "card_def", None):
   2148:            and self.game.state.game_mode == "finance"
   2291:            if game_mode == "mtg" and mode in ("human_vs_bot", "human_vs_human"):
   ```
   None is inside `get_client_state` (they are in `_get_mulligan_decision`, `_serialize_permanent`, `_serialize_card` and `SessionManager.create_session`).
6. `python3 -c "import src.server.main"` prints the card-set load lines and exits 0. `cd frontend && npx tsc --noEmit`: exit 0, no output (the base's `node_modules` linked in).
7. Server tests that build sessions or read the serializers:
   `python3 -m pytest -p no:cacheprovider -q tests/server tests/test_cats_knock_over_server.py tests/test_scp_server.py tests/test_cats_server_smoke.py tests/test_server_priority_window.py tests/test_minecraft_tcg.py tests/test_match_replay.py tests/test_server_pending_choice_flow.py tests/test_foil.py tests/test_server_target_coercion.py tests/test_regressions_engine_flow.py tests/test_mode_adapter_dead_llm.py tests/test_ultra_telemetry.py`
   ```
   185 passed in 34.00s
   ```
8. suite_diff at `eb314f0d8` (the code head; the report commit adds only this file): `run_suite.py <worktree> <scratch> after`, then `suite_diff.py base.xml after.xml --deleted --direct base_direct.txt after_direct.txt`
   ```
   NEW      tests.server.test_client_state_snapshots::test_client_state_matches_recording[cats]: passed
   ... (the ten modes and test_renumber_follows_the_id_rule, all passed)
   DIRECT   tests/test_stress_standard_random.py: exit 1 -> 124
   12418 base ids, 12429 after, 12 differences
   ```
   pytest: base `253 failed, 12141 passed, 24 skipped`; head `253 failed, 12152 passed, 24 skipped`. The only test-id differences are the 11 new ids.
   The direct-run difference is flaky: `tests/test_stress_standard_random.py` (engine-only, an unseeded random seed per run, nothing under `src/server`) rerun twice at each commit with `rerun_direct.py` (the `run_suite.py` call, 600 s cap):
   ```
   base-1 tests/test_stress_standard_random.py exit 1 (252s)
   base-2 tests/test_stress_standard_random.py exit 124 (600s)
   head-1 tests/test_stress_standard_random.py exit 1 (571s)
   head-2 tests/test_stress_standard_random.py exit 1 (76s)
   ```
   The base itself gives 1 and 124, so the file is listed as flaky and does not count.

## Tests deleted, outcomes changed

None deleted. No test id changed outcome. New ids (all passed): `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[<mode>]` for the ten modes and `::test_renumber_follows_the_id_rule`. Flaky: the direct-run file `tests/test_stress_standard_random.py` (exit 1 or 124 at the base itself).

## Not done

- 2 of 451 moved lines are never executed; they cannot be (see coverage).
- `session._serialize_cats_state` and `session._serialize_scp_state` remain as one-line calls into the modes, because `tests/test_cats_knock_over_server.py:252,275` and `tests/test_scp_server.py:307` call them and this unit does not own those files. Repoint those three calls to `get_server_mode_adapter(<mode>).client_fields(session, state, viewer)["<mode>"]` and delete the two methods.
- `npm run build` was not run; the brief's client proof is `npx tsc --noEmit` (the change is one optional field in a type).

## Breaks found (not fixed here)

1. Finance (FIN track or SRV-2): `get_client_state` raises `AttributeError: 'Characteristics' object has no attribute 'name'` whenever a card is on the Finance stack (`src/server/modes/finance.py:332` at this head, `session.py:827` at the base). The state endpoint and every broadcast fail during a response window, and `handle_action` raises after it has already resolved the turn manager's future (its replay frame serializes the state). The seeded game hits it 5 times.
2. Finance (FIN track or SRV-2), from reading the code: `FIN_PLAY_RESPONSE` and `FIN_PASS_RESPONSE` are not in `session._FIN_ACTION_TYPES` (`session.py:76-79`), so they fall into the MTG priority path and are refused (`session.py:826-828`); `FinanceModeAdapter.handle_action` accepts them (`finance.py:153`) but is never reached for them.
3. Cats (CATS-1): in a human-against-bot game the human reaches round 6's Pounce with an empty hand and the game is not over; no action is accepted and the game cannot go on.
4. Depths (DEP track): nothing in `src` sets `state.depths_combat_context`, so `depths_combat` is always `{}` in live play (`grep -rn depths_combat_context src frontend/src` finds only the reader).
5. Finance art (FIN track or SRV-2): `_serialize_permanent` computes the Finance art URL (`session.py:2071`) and then overwrites it with `card_def.image_url` (`session.py:2088`), so Finance battlefield cards never carry `image_url`: across the Finance recording, 0 of 1694 battlefield cards have one, 478 of 478 hand cards do.
6. Stale comments in client files this unit does not own name the old serializers in `session.py`: `CatsBoard.tsx:17`, `SCPBoard.tsx:6`, `useCatsGame.ts:24`, `useClankersGame.ts:10,527`, `useClankersGame.test.ts:14`, `useSCPGame.ts:5,26`.

## For later units

- Add a per-game field to `mode_state` from the mode's `client_fields`; do not add `GameStateResponse` fields.
- A deliberate change to what a game sends, or to how it plays (engine, bot, cards, decks), changes that mode's recording: re-record it with `python3 -m tests.server.snapshot_recorder <mode> --write` and say why in the commit.
- The renumbering rule is `renumber(value, known_ids)` in `tests/server/snapshot_recorder.py` (T2 merges it into `tests/helpers/ids.py`).
