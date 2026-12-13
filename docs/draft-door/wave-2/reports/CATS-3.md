# CATS-3 report: Cats Watch-bot, Ultra, skipped draws and the unplayed engine copy

Wave 2. Branch `hd-w2/CATS-3`, base `8ced7db7964ceaa91b3ebd8fab49cd0511576ecd`. The suite ran at `d203a0f43b0e39ba661fed8010ad48539b66f34e`; the commit after it adds only this report. `<scratch>` below is the unit's scratch folder `scratchpad/hd/w2/CATS-3/`, outside the repository.

## What a player or a caller sees now

- **Watch bot vs bot on Cats plays Cats.** It runs nine rounds, names a winner or a draw from the final scores, and the spectate page reads "turn 9" and "total turns: 9".
- **A Cats match at Ultra starts**, and the bot seat plays the Hard logic. A Cats bot game whose seat has the Claude Code brain starts no external agent and plays Hard. `prompts/ultra_ai/cats.md` is deleted.
- **No card draw is skipped.** Every DRAW the engine returns draws.
- **No knock-over.** The button, the `CATS_KNOCK_OVER` server branch and the engine calls behind it are gone. A `CATS_KNOCK_OVER` request is refused ("Unknown Cats action: CATS_KNOCK_OVER") and changes nothing. Pile cards in the client payload no longer carry `is_activatable`.
- **Less code.** `src/engine/cats_turn.py` (1,361 lines), `src/engine/cats_combat.py` (1,129 lines) and two unregistered deck lists are deleted. The unit removes 3,647 lines and adds 475 (code and tests, without this report).

## Commits, in order

```
ae365c456cf188178ce4022b1945e0917864b2c5 test(cats): full-game tests check nine claimed tricks on the played path
7c0314b41d687c718ce5853bacf093acd72ac80b fix(cats): Watch bot vs bot plays nine Cats rounds
88d522da51b94926a69683d4c050d2d15d4491ec fix(cats): a Cats match at Ultra starts and plays the Hard logic
7976c6fe3841dd64f2121b79216f18e19e07e074 fix(cats): no card draw is skipped
d8831b5709e32b3c0424bd6e0f292104fd133e8e refactor(cats): delete the unplayed engine copy and its turn-manager wiring
cd06a8b0591ede0bea3caf15791747c609746c89 refactor(cats): delete the knock-over path that no card uses
1a0c82bc27d2f4ed02b848979fe343b6f3c0f7b9 refactor(cats): delete the two deck lists CATS_DECKS never serves
d203a0f43b0e39ba661fed8010ad48539b66f34e docs(cats): client comments name CatsModeAdapter.client_fields
```

The report commit follows these.

## Files changed (lines added, removed)

| File | + | − |
|---|---:|---:|
| `frontend/src/components/game/CatsBoard.tsx` | 1 | 1 |
| `frontend/src/games/cats.tsx` | 0 | 46 |
| `frontend/src/hooks/useCatsGame.ts` | 2 | 14 |
| `prompts/ultra_ai/cats.md` (deleted) | 0 | 199 |
| `src/cards/cats/CATS/decks.py` | 0 | 162 |
| `src/engine/cats.py` | 9 | 105 |
| `src/engine/cats_combat.py` (deleted) | 0 | 1129 |
| `src/engine/cats_turn.py` (deleted) | 0 | 1361 |
| `src/server/modes/cats.py` | 60 | 201 |
| `src/server/routes/bot_game.py` | 31 | 15 |
| `tests/test_cats_bot_game.py` (new) | 144 | 0 |
| `tests/test_cats_decks.py` | 2 | 2 |
| `tests/test_cats_draws.py` (new) | 122 | 0 |
| `tests/test_cats_first_set.py` | 10 | 10 |
| `tests/test_cats_knock_over_server.py` (deleted) | 0 | 283 |
| `tests/test_cats_p1_punchlist.py` | 0 | 75 |
| `tests/test_cats_server_smoke.py` | 55 | 0 |
| `tests/test_cats_smoke.py` | 14 | 37 |
| `tests/test_cats_softlock.py` | 25 | 7 |
| `docs/draft-door/wave-2/reports/CATS-3.md` (this report) | new | 0 |

## Step 0, the base record

At the base: `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_cats_*.py tests/server/test_client_state_snapshots.py tests/test_tool_paths.py` gave `67 passed in 36.64s`. The Cats client state was recorded to `<scratch>/cats.base.json`. `ruff check --select F` counts matched the brief: `decks.py` 2, `src/engine/cats.py` 3, `src/server/modes/cats.py` 8, `bot_game.py` 1, `test_cats_smoke.py` 10, `test_cats_first_set.py` 3, `test_cats_p1_punchlist.py` 3, `test_cats_softlock.py` 0, `test_cats_decks.py` 0, and also `test_cats_server_smoke.py` 1.

## Proofs

### 1. Regression tests fail at the base and pass at the head

With everything committed: `git diff 8ced7db79..HEAD -- src/engine/cats.py src/server/modes/cats.py src/server/routes/bot_game.py | git apply -R`, then `PYTHONPATH=. python3 -m pytest -p no:cacheprovider -q tests/test_cats_bot_game.py tests/test_cats_draws.py` three times, then `git checkout --` on the three files (`git status` empty afterwards). Base run 1:

```
E           AssertionError: seed 0: round 1
E           ValueError: Unknown difficulty: ultra
E       AssertionError: assert [{'agent_mode... 'cats', ...}] == []
E       AssertionError: 9 of 594 calls that returned a DRAW drew fewer: ['seed 30 round 2 claim_pile: p2 asked 1, drew 0', 'seed 76 round 7 claim_pile: p1 asked 1, drew 0', 'seed 94 round 2 resolve_trick: p1 asked 1, drew 0', 'seed 100 round 9 claim_pile: p1 asked 2, drew 1', 'seed 134 round 4 claim_pile: p2 asked 1, drew 0', 'seed 151 round 6 claim_pile: p2 asked 2, drew 1']
E       AssertionError: 2 of 200 seeds replayed differently: [73, 103]
FAILED tests/test_cats_bot_game.py::test_watch_bot_plays_nine_rounds_and_names_the_result
FAILED tests/test_cats_bot_game.py::test_human_vs_bot_match_at_ultra_plays_the_hard_logic_to_round_9[ultra]
FAILED tests/test_cats_bot_game.py::test_claude_code_brain_on_cats_plays_hard_in_process
FAILED tests/test_cats_draws.py::test_every_draw_the_engine_returns_has_drawn
FAILED tests/test_cats_draws.py::test_200_human_vs_bot_games_replay_identically_in_one_process
5 failed, 1 passed in 12.69s
```

Base runs 2 and 3 failed the same five tests. The engine draw test found 8 and then 5 of 594 short calls, and the replay test found seeds `[10, 24, 36, 73, 149]` and then `[2, 18, 27, 149]`. The one test that passes at the base is the `[hard]` case, which is the control. The head, the same command three times: `6 passed in 3.94s`, `6 passed in 4.30s`, `6 passed in 5.85s`.

What each one showed at the base:

- **Watch bot** (`test_watch_bot_plays_nine_rounds_and_names_the_result`, 12 seeds, easy, medium and hard paired): seed 0 was still at round 1. Before the fix, the same game by hand gave `total_turns: 101 status: finished turn: 101` and `frames: 1516 actions: Counter({'PASS': 1414, 'END_TURN': 101, None: 1})`.
- **Ultra, human against bot** (`...[ultra]`, CATS-1's scripted human, seeds 0-3): `ValueError: Unknown difficulty: ultra` from `CatsAIAdapter` in `setup_game`.
- **Claude Code brain on Cats** (`test_claude_code_brain_on_cats_plays_hard_in_process`): the patched `_spawn_ultra_subprocess` recorded one spawn. The game also stopped at round 1: `Bot game error: Unknown difficulty: ultra` was printed and swallowed by `run_bot_game`.
- **Engine draw test** (`test_every_draw_the_engine_returns_has_drawn`, 200 engine-only games): each run had calls that drew fewer cards than asked. Three base runs of the same game design outside pytest (`<scratch>/draw_census.py`, before the fix) all saw **594 calls that returned a DRAW**. They found 6, 9 and 6 short calls, on seeds `[94, 134, 154, 158, 193]`, `[65, 94, 134, 154, 158, 187, 193]` and `[94, 134, 154, 158, 193]`. At the head, all three runs found 0 short calls on the same 594.
- **The plan's replay test** (`test_200_human_vs_bot_games_replay_identically_in_one_process`): it failed in all four base runs I made, with 7 (before the fix: `[36, 78, 88, 149, 184, 187, 193]`), 2, 5 and 4 of 200 seeds replaying differently. At the head it passes.

### 2. The Cats tests

`PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_cats_*.py`:

```
...................................................                      [100%]
51 passed in 5.97s
```

These include CATS-1's `test_200_human_vs_bot_games_reach_round_9`.

### 3. One Watch-bot game, by hand

`PYTHONPATH=. python3 <scratch>/watch_one.py` (seed 5, `start_bot_game(StartBotGameRequest(mode="cats", delay_ms=0))` then `run_bot_game`):

```
cats round: 10 game_over: True
winner: 9d8ca3fb names: {'944e92e0': 'Bot 1', '9d8ca3fb': 'Bot 2'}
final scores: {'944e92e0': 11, '9d8ca3fb': 21}
total_turns: 9 status: finished turn: 9
frames: 10 actions: [None, 'CATS_ROUND_END', 'CATS_ROUND_END', 'CATS_ROUND_END', 'CATS_ROUND_END', 'CATS_ROUND_END', 'CATS_ROUND_END', 'CATS_ROUND_END', 'CATS_ROUND_END', 'CATS_ROUND_END']
round_numbers: [1, 2, 3, 4, 5, 6, 7, 8, 9]
magic turn_number: 0
```

At the base, the same script gave:

```
cats round: 1 game_over: False
winner: None names: {'b92c7a5c': 'Bot 1', '2a34c1d4': 'Bot 2'}
final scores: {}
total_turns: 101 status: finished turn: 101
frames: 1516 actions: Counter({'PASS': 1414, 'END_TURN': 101, None: 1})
round_numbers: []
magic turn_number: 101
```

### 4. No caller is left for anything deleted

At the head, over `.claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests` (and `docs` for the prompt path):

```
### step 3: git grep -n "ultra_ai/cats" HEAD -- <paths> docs   (docs/draft-door excluded)
HEAD:docs/sets/clan_balance_plan.md:858:   mirroring `prompts/ultra_ai/cats.md`. Include: action protocol, state
### step 3: git grep -n "cats_llm_tournament_results" -- prompts
### step 5: git grep -n "cats_turn\|cats_combat\|CatsTurnManager\|CatsTrickManager" HEAD -- <paths>
HEAD:src/ai/cats_adapter.py:8:Design contract (matched by Agent 3's CatsTurnManager):
HEAD:src/ai/cats_adapter.py:85:    # ─── Public API (called by CatsTurnManager) ──────────────────
HEAD:src/engine/clankers_combat.py:241:        """Best-effort pipeline emit. Mirrors depths_combat / cats_combat:
HEAD:src/engine/clankers_turn.py:38:``cats_turn.py``. Peer-module imports (``src.engine.clankers``,
HEAD:src/engine/clankers_turn.py:137:    ``DepthsTurnManager``, ``CatsTurnManager``).
HEAD:src/engine/clankers_turn.py:1390:    # Override to no-op for safety, matching cats_turn / hearthstone_turn.
### step 6: git grep -n "make_pile_activated\|activate_pile_card\|CATS_KNOCK_OVER\|is_activatable\|onKnockOver\|_untap_all_piles" HEAD -- <paths>
HEAD:frontend/src/types/game.ts:71:  | 'CATS_KNOCK_OVER'
HEAD:src/engine/types.py:657:    CATS_KNOCK_OVER = auto()            # A pile card was knocked over (tapped) as an activation cost.
HEAD:src/server/models.py:111:    CATS_KNOCK_OVER = "CATS_KNOCK_OVER"
HEAD:src/server/session.py:90:    "CATS_PLAY_CARD", "CATS_CHOOSE_PILE", "CATS_KNOCK_OVER",
HEAD:tests/test_cats_server_smoke.py:293:                action_type="CATS_KNOCK_OVER",
### step 7: git grep -n "SNACK_RUSH_V3\|FLUFFINBOTTOM_ATTENTION" HEAD -- <paths>
### git grep -n "_cats_processed_effect_ids\|id(ev)" -- src/engine/cats.py
### git grep -n "tapped" -- src/engine/cats.py
### git grep -n "_serialize_cats_state" -- src tests
src/server/session.py:2240:    def _serialize_cats_state(self, game_state, viewer_id: Optional[str]) -> dict:
```

Every hit is one the brief allows: comments in CATS-10's and CLK-2's files, the four knock-over names in SRV-2's files and `types.py`, and `docs/sets/clan_balance_plan.md:858`. One more hit is new: `tests/test_cats_server_smoke.py:293` is the step-6 test, which sends `CATS_KNOCK_OVER` to show that it is refused. Before each deletion, the same greps at `HEAD` found only these hits plus the files being deleted (`<scratch>/grep_step{3,5,6,7}_*.txt`). No module loads `cats_turn` or `cats_combat` by name, and `src/engine/__init__.py` imports neither.

### 5. Lint

`ruff check --select F --output-format concise <file>` at the base (`git show 8ced7db79:<file>` piped in with `--stdin-filename`) and at the head:

```
file base head
src/cards/cats/CATS/decks.py 2 0
src/engine/cats.py 3 3
src/server/modes/cats.py 8 8
src/server/routes/bot_game.py 1 1
tests/test_cats_bot_game.py new 0
tests/test_cats_decks.py 0 0
tests/test_cats_draws.py new 0
tests/test_cats_first_set.py 3 1
tests/test_cats_p1_punchlist.py 3 2
tests/test_cats_server_smoke.py 1 1
tests/test_cats_smoke.py 10 8
tests/test_cats_softlock.py 0 0
$ ruff check --select F401 src/cards/cats/CATS/decks.py
All checks passed!
```

No file has more errors than at the base. `ruff check --select F401 src/cards/cats/CATS/decks.py` reports no finding; its only output is ruff's "All checks passed!".

### 6. The server imports

`PYTHONPATH=. python3 -c "import src.server.main"` → `exit 0`.

### 7. The client

These ran from `frontend/`, with `node_modules` linked to hd-bots'. Vite's cache went to `<scratch>/vite-cache` through two wrapper configs (`<scratch>/vite.cats3.config.ts` and `<scratch>/vitest.cats3.config.ts`), each of which spreads the client's own config and sets `cacheDir`. `hd-bots/frontend/node_modules/.vite` kept its modification times (20:23 and 16:51, Dec 12).

```
npx tsc --noEmit exit 0
 Test Files  1 passed (1)        (npx vitest run --config <scratch>/vitest.cats3.config.ts src/components/game/CatsBoard.test.tsx)
      Tests  3 passed (3)
vitest exit 0
build (tsc && vite build) exit 0  (npx tsc && npx vite build --config <scratch>/vite.cats3.config.ts --outDir <scratch>/dist --emptyOutDir)
✓ built in 1.68s
```

This is `npm run build`'s own two commands. The only difference is that the output went to the scratch folder, so the worktree got no `dist/`.

### 8. The recording

See "The Cats recording" below.

### 9. `tests/test_tool_paths.py`

`PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_tool_paths.py` → `3 passed in 1.08s`.

### 10. suite_diff

`run_suite.py <worktree> <scratch> after` at `d203a0f43` gave pytest `254 failed, 12704 passed, 205 skipped, 149 xfailed` (base: `253 failed, 12707 passed`) and 17 direct-run files. `suite_diff.py base.xml after.xml --deleted tests/test_cats_knock_over_server.py --direct base_direct.txt after_direct.txt`:

```
CHANGED  tests.server.test_client_state_snapshots::test_client_state_matches_recording[cats]: passed -> failure
MISSING  tests.test_cats_p1_punchlist::test_cannot_activate_tapped_card (was passed)
MISSING  tests.test_cats_p1_punchlist::test_pile_activated_ability_fires_on_knock_over (was passed)
MISSING  tests.test_cats_smoke::test_cats_trick_manager_constructs (was passed)
NEW      tests.test_cats_bot_game::test_claude_code_brain_on_cats_plays_hard_in_process: passed
NEW      tests.test_cats_bot_game::test_human_vs_bot_match_at_ultra_plays_the_hard_logic_to_round_9[hard]: passed
NEW      tests.test_cats_bot_game::test_human_vs_bot_match_at_ultra_plays_the_hard_logic_to_round_9[ultra]: passed
NEW      tests.test_cats_bot_game::test_watch_bot_plays_nine_rounds_and_names_the_result: passed
NEW      tests.test_cats_draws::test_200_human_vs_bot_games_replay_identically_in_one_process: passed
NEW      tests.test_cats_draws::test_every_draw_the_engine_returns_has_drawn: passed
NEW      tests.test_cats_server_smoke::test_knock_over_request_is_refused_and_changes_nothing: passed
13314 base ids, 13312 after, 11 differences
```

Every difference is one the brief names: the three ids that are gone, the seven new ids (all passed), and the recording test, which changed on purpose. No direct-run exit code changed. The changed id was rerun twice at `hd-bots` (HEAD `8ced7db79`), with `1 passed` both times. It was rerun twice at the head, with `1 failed` both times: `differs at .state.cats.player.piles.territory[0].is_activatable: missing in actual`. It is not flaky.

## Tests deleted

- `tests/test_cats_knock_over_server.py`, the whole file. Its 6 tests were `test_knock_over_dispatch_rejects_missing_card_id`, `test_knock_over_dispatch_rejects_card_not_in_pile`, `test_knock_over_dispatch_rejects_card_without_handler`, `test_knock_over_dispatch_activates_card_with_handler`, `test_knock_over_dispatch_rejects_tapped_card` and `test_serialized_state_marks_is_activatable_on_viewers_pile_card`. They tested the deleted knock-over path, and the file held the last two callers of `session._serialize_cats_state`.
- `tests.test_cats_smoke::test_cats_trick_manager_constructs`: it only built the deleted `CatsTrickManager`.
- `tests.test_cats_p1_punchlist::test_pile_activated_ability_fires_on_knock_over` and `::test_cannot_activate_tapped_card`: they tested the deleted `make_pile_activated`, `activate_pile_card` and the round-start untap.

## Tests whose outcome changed

- `tests.server.test_client_state_snapshots::test_client_state_matches_recording[cats]`: passed → failed, on purpose. Pile cards no longer carry `is_activatable` (step 6). The recording is not committed (brief, "Recordings"; PLAN §4.2). The wave's integration re-records it with `python3 -m tests.server.snapshot_recorder cats --write`.

`test_cats_smoke_full_game` and `test_cats_first_set_full_game` pass at the base and at the head. They now require `check_game_over` after exactly nine tricks with 18 cards claimed.

## The Cats recording

`python3 -m tests.server.snapshot_recorder cats --out <scratch>/cats.{base,after}.json` recorded the base (step 0) and the head. A comparison script (`<scratch>/recording_diff.py`) walked every path of all 32 snapshots:

```
32 vs 32 snapshots; 158 differing paths
 124  .state.cats.player.piles.territory[].is_activatable
  26  .state.cats.player.piles.snack[].is_activatable
   8  .state.cats.player.piles.nap[].is_activatable
```

In every difference, one card in the viewer's own pile loses `is_activatable`. In 157 of them the old value was `false`. In one it was `true`: snapshot 26, `constructed:pile_edges`, the recorder-made matching handler (`_cats_pile_edges`). No hand, pile, score or other field changed, because the recorded game met no skipped draw.

To check the causes, I put back one file at the base, recorded again, and then restored the file with `git checkout --`:

```
== only src/server/modes/cats.py put back to the base, vs the base recording:
32 vs 32 snapshots; 0 differing paths
== only src/engine/cats.py put back to the base (id(ev) key, knock-over engine, untap), vs the head recording:
32 vs 32 snapshots; 0 differing paths
== head recorded twice:
32 vs 32 snapshots; 0 differing paths
```

All 158 differences come from `modes/cats.py` (the `is_activatable` lines; Watch-bot, Ultra and the deleted wiring do not run in the recorder's medium human-against-bot game). The engine changes (the draw key, knock-over and untap) change nothing in this recording.

## Proof 3's numbers

Round 10 (round 9 played), winner Bot 2 (21 to 11), `total_turns` 9, status `turn` 9, 10 frames (one start frame and nine `CATS_ROUND_END`, rounds 1 to 9), Magic `turn_number` 0.

## Choices made where the brief left room

- `bot_game.py`: the helper `_turns_played` gives the Cats round count (at most 9) to the status `turn` and to `run_bot_game`'s stored `total_turns`. It also feeds the two `total_turns` reads in `get_replay`, so the replay endpoint of a running Cats game does not read 0 while the status reads the round. Every other mode still reads the turn manager.
- `setup_game` resolves each AI seat's level as `profile["difficulty"]`, then `session.ai_difficulty`, then `"medium"`, through one mapping (`_bot_logic`). This is the rule `session._player_difficulty` already uses. The old code let a seat with no profile take the first profile's level. No server path makes such a seat: `create_match` and `start_bot_game` give every AI seat a profile.
- `_process_cats_effect_events` keeps no duplicate guard, because nothing puts one event object into a list twice. The `LOOK_AT_HAND` branch stays as a no-op, as the brief asks.
- The bot game's `CATS_ROUND_END` frame carries `kind`, `action_type` and `data.round_number` and no `player_id`. The old frame named the Magic turn manager's active player, which meant nothing for Cats.
- The Watch-bot loop records the frame after `_drive_until_human` has also played the next round's Pounce. A frame's board therefore shows the next round with one card on the table.
- `src/engine/cats.py` drops its `Interceptor` import, which only the deleted `make_pile_activated` used. The `_run_setup_on_pile_entry` docstring no longer lists "pile-tap activations".
- CATS-1's `_play_game` (`tests/test_cats_softlock.py`) takes a `difficulty` argument, and its result carries `bot_logic` (each AI seat's adapter level) and `digest` (per seat: pile names in order, hand names in order, library size, final scores). The new tests read both.

## Not done

- The recording is not re-recorded with `--write` or committed. The run's prompt said to re-record, but the brief ("Do not touch … `tests/fixtures/client_state/*.json.gz`", "Do not commit a recording") and PLAN §4.2 assign that to the wave's integration. The brief decides scope.
- In WatchLive, a Cats bot-game seat with the Claude Code brain is still labelled "Claude · ultra" (`_format_player_label` reads the profile, whose difficulty stays `ultra`), although the seat plays the Hard logic in-process. The brief routes that seat through the Ultra→Hard mapping and does not ask to change its profile. I left it.
- `frontend/src/components/game/CatsBoard.tsx:37` still says "play / claim / knock-over are inert clicks". The brief lets this unit change only that file's serializer comment. CATS-8 rewrites the board.

## Breaks for others

- SRV-2: `ActionType.CATS_KNOCK_OVER` (`src/server/models.py:111`), the `"CATS_KNOCK_OVER"` entry of `_CATS_ACTION_TYPES` (`src/server/session.py:90`) and `'CATS_KNOCK_OVER'` in `frontend/src/types/game.ts:71` remain. The server now refuses that action ("Unknown Cats action").
- No unit: `EventType.CATS_KNOCK_OVER` (`src/engine/types.py:657`) and `CATS_PILE_ACTIVATE` remain, with no Cats emitter of `CATS_KNOCK_OVER` left.
- MTG-5 (session.py is SRV-2's this wave): `session._serialize_cats_state` (`src/server/session.py:2240`) now has no caller in `src` or `tests`.
- SRV-2: `match.py` still spawns the external agent for a human-against-bot Cats match at Ultra (`:796-806`), and for both seats of a `/match/create` bot-vs-bot Cats game at Ultra (`:807-821`). It still labels the seat "Claude Ultra" (`:319-320`). With `prompts/ultra_ai/cats.md` gone, the launcher exits 1 ("Ultra AI brief not found"). The match itself plays on with the Hard logic.
- CATS-10: the comments at `src/ai/cats_adapter.py:8` and `:85` name the deleted `CatsTurnManager`.
- CLK-2: comments in `src/engine/clankers_turn.py:38`, `:137`, `:1390` and `src/engine/clankers_combat.py:241` name the deleted Cats copies. `docs/sets/clan_balance_plan.md:858` cites the deleted `prompts/ultra_ai/cats.md`.
- Integration: `test_client_state_matches_recording[cats]` fails until the merged head is re-recorded with `python3 -m tests.server.snapshot_recorder cats --write`. The only expected difference is the 158 `is_activatable` paths. The recorder's `_cats_pile_edges` (`tests/server/snapshot_recorder.py:836`) still builds a "matching knock-over handler", which no longer changes the payload.
