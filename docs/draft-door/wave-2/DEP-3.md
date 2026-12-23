# DEP-3: Depths turn and server

Wave 2. Needs DEP-1 (merged at the wave base). Runs beside DEP-2 (∥), which owns `depths.py`, `depths_combat.py` and the rules sheet this wave. Later units that need it: DEP-5 (W3: the human fights, on the same two files), DEP-7, DEP-10. Plan: `docs/draft-door/PLAN.md` §4.7, row DEP-3. Brief written 2026-12-13.

## Goal

The owner asked for the breaks a player meets to be fixed, the badly written code torn out, and what happens in a game made clear. Depths' turn manager and server mode have five faults. This unit fixes them:

- **"Surface (End)" eats your next turns.** Pressing it answers End to the next two prompts, wherever they come from. Within three turns the player loses one whole turn and the first main phase of another, with no message (`depths.play.md` break 2). After this unit End ends this turn only, and your next turn opens at Maneuver.
- **A refused move says it was accepted.** The turn manager drops the engine's reason (`depths_turn.py:645`). The server writes the log line before the engine has looked at the move (`depths_mode.py:245`) and answers "Action accepted" (`:273`). The play note counted seven "Player acted." lines in one turn. After this unit a refused move returns the engine's reason, which the Depths view already prints (`DepthsGameView.tsx:139-141`), and only an accepted move writes a log line. With DEP-2's wording in the same wave, a 2T card with 1T is refused with "Needs 2T, you have 1T".
- **The bot never uses its second main phase.** The turn manager asks a bot seat for `choose_regroup_action`, which `DepthsAIAdapter` lacks, so REGROUP ends at once for every server bot (DEP-1). The tournament wrapper has always answered that call with the maneuver policy (`depths_tournament_adapter.py:153-160`), so tournament games ran REGROUP and server games did not. After this unit a server bot plays its REGROUP.
- **Errors hide as refusals.** `_call_ai` retries a `TypeError` with two arguments and then turns any error into "no answer" (`depths_turn.py:980-999`). `execute_action` turns a `TypeError` raised inside a handler into a refusal (`:800-803`). A bug in a card or the bot reads as a bot that does nothing. After this unit such an error reaches the caller.
- **Dead code.** Oxygen ticks every turn and does nothing: no card sets oxygen, and `ObjectState.oxygen` defaults to 0. The bot keeps members nothing needs: `mulligan_decision` (Depths has no mulligan), private copies of the engine's cost parser and interception rule, and tuning-history comments. After this unit they are gone.

From reading the code, one more fault is in this unit's file: an End Turn after which the bot wins hangs about 30 s. `run_game_loop` never releases the waiter on game over (`depths_mode.py:85-92`), so `handle_action` waits out its 30-second timeout (`:259-264`), and `session.handle_action`'s own 30-second cap may fire first (`session.py:732-737`). SRV-2 fixes this class of hang in the five modes it owns. Depths is not one of them, so this unit fixes it here.

## Read first

- PLAN §3.1 (the Depths row), §3.3 item 3 (why a move is refused), §4.2 (Recordings; A test that fails at the base), §4.3, §4.7 (rows DEP-3, DEP-5, DEP-7, DEP-10), §4.8 (the four Depths rows).
- `docs/draft-door/games/depths.md` §3 ("Decisions it gets wrong" 9: no discard choice), §5 (oxygen; the bot's dead and duplicated members), §6 breaks 1 and 4. The line numbers there predate wave 1; use the ones below.
- `docs/draft-door/games/depths.play.md` breaks 2 ("Surface (End)" eats your next turns) and 5 (every refused play says nothing).
- `docs/draft-door/wave-1/reports/DEP-1.md` ("Not done" and "Breaks"), and the Depths section of `wave-1/reports/INTEGRATION.md`.
- The code, at the wave base:
  - `src/engine/depths_turn.py` (1,031 lines):
    - module docstring `:1-56` (oxygen at `:21`; the AI contract at `:31-56`);
    - `__init__` `:119-130`;
    - `run_turn` `:278-353`;
    - `phase_engagement` `:445-501`;
    - `phase_regroup` `:506-514`;
    - `phase_surface` `:519-546` (oxygen at `:536-537`);
    - `_run_action_loop` `:597-652` (method choice `:612-615`, human prompt `:625-626`, end check `:641-643`, reason dropped `:645`);
    - `execute_action` `:739-803`;
    - `_discard_to_hand_limit` `:850-898` (the human branch `:866-871`);
    - `_oxygen_tick` `:900-965`;
    - `_call_ai` `:980-999`.
  - `src/server/modes/depths_mode.py` (332 lines): `setup_game` `:28-65`; `run_game_loop` `:67-97`; `get_human_action` `:99-146` (the End auto-answer `:112-123`); `handle_action` `:148-275` (the End flag `:233-241`, the early log `:245`, the wait `:247-273`); `_add_log` `:277-316`.
  - `src/ai/depths_adapter.py` (1,639 lines):
    - constants `:113-164`;
    - `_parse_charge_cost` `:229-271`, `_can_afford` `:274-275`, `_parse_charge_cost_str` `:278-313`, `_cost_total` `:342-344`;
    - `mulligan_decision` `:540-558`;
    - `choose_maneuver_action` `:580-588`;
    - `_can_intercept` `:1576-1598`, `_would_die_to_lethal_interceptor` `:1601-1621`.
  - `scripts/new_set/_adapters/depths_tournament_adapter.py:153-160`: the wrapper's `choose_regroup_action`, which calls the maneuver policy.
  - `tests/test_depths_bot_imports.py:153-207`: a human-vs-bot session through the match route, the harness to copy for server tests.

## Files you own

- `src/engine/depths_turn.py`
- `src/server/modes/depths_mode.py`
- `src/ai/depths_adapter.py`: only `choose_regroup_action` and the dead members named below
- new `tests/test_depths_turn_server.py`

## Do not touch

- `src/engine/depths.py` and `src/engine/depths_combat.py`: DEP-2's. Call them; do not edit them. DEP-2 changes the refusal wording to "Needs 2T, you have 1T". Your tests compare with whatever the handler returns, never with a fixed string.
- `src/server/session.py`, `src/server/models.py`, `src/server/modes/base.py`, `frontend/src/types/game.ts`: SRV-2's.
- `src/engine/types.py`: no unit edits it. `EventType.DEPTHS_OXYGEN_TICK` and `ObjectState.oxygen` stay there unused.
- `src/engine/__init__.py`, the Depths cards, the Depths frontend, `scripts/play/depths_*.py`, `scripts/new_set/_adapters/depths_tournament_adapter.py`, `tests/test_subs.py`, `tests/test_depths_smoke.py`.
- Do not change the medium or easy policies beyond what is named here, the action dict shapes, `execute_action`'s signature and `(ok, message, events)` return (`scripts/play/depths_wet_test.py:798-822` wraps it), `client_fields`, or the text and shape of a `GameLogEntry`. Only when an entry is written changes.

## Open items the planner gave this unit (reproduce each first)

1. **A server bot seat never acts in REGROUP** (DEP-1). With a server-wired `DepthsAIAdapter` seat holding an affordable Vessel and charges, `await tm.phase_regroup(game, bot)` returns no events at the base.
2. **`_call_ai` and `execute_action` swallow TypeErrors** (DEP-1). At the base, a handler patched to raise `TypeError` comes back from `execute_action` as `(False, "deploy_vessel: …", [])`. A bot whose `choose_attackers` raises `TypeError` declares no attack and raises nothing.
3. **The adapter's dead members DEP-1 left** (INTEGRATION.md). `git grep` each name in `.claude .codex scripts prompts src frontend/src tests` before deleting it (see "Deleting a path" below).
4. **Scope** (DEP-1): the inline loss duplicates (`_flagship_sunk`, `_scuttle_loss`) are already gone. Confirm that `git grep -n "_flagship_sunk\|_scuttle_loss" src` is empty, and do nothing more about them.
5. **"Surface (End)" eats turns** (`depths.play.md` break 2). Reproduce it with the test of Proof 1 before the fix.
6. **The End Turn that ends the game hangs** (from reading the code; not yet run). Reproduce it with the test of Proof 5 before the fix. If it does not hang, say so and drop step 3's last bullet.

## Change

Commit each step on its own. Write each step's regression test first and show it failing at the base.

1. **End ends this turn only.**
   - `DepthsTurnManager` handles `DEPTHS_END_TURN` itself.
   - Add `self._turn_end_requested = False`, reset at the top of `run_turn`.
   - In `_run_action_loop`, `DEPTHS_END_TURN` sets it and ends the loop.
   - `_run_action_loop` returns at once, asking no one, while it is set. That covers this turn's REGROUP.
   - `end_action` (`DEPTHS_END_MANEUVER` / `DEPTHS_END_REGROUP`) and `END_PHASE` still end only the phase.
   - In the mode, delete the End auto-answer from `get_human_action` (`:112-123`) and the `_depths_ending_turn` / `_depths_end_turn_count` flags in `handle_action` (`:235-241`). Fix the `get_human_action` docstring.
   - The Ultra prompt already says End advances the rest of the turn (`prompts/ultra_ai/depths.md:81`), so End now means the same for every seat.
   - Delete the human branch of `_discard_to_hand_limit` (`:866-871`):
     - It waits for a `DEPTHS_DISCARD` that no request can carry: the type is not in `models.py:95-107`, and `handle_action` refuses it.
     - Today it swallows the player's next click, whatever it was.
     - A human seat now gets no prompt at Surface. Its newest cards are discarded, as the engine already does when an answer is short.
     - A human discard choice is a missing feature for a later unit. Report it.

2. **The engine's reason reaches the client, and the log follows acceptance.**
   - The turn manager keeps the result of each move it takes from `human_action_handler` in `self.human_action_result: tuple[bool, str] | None`.
     - For a played move, it stores `execute_action`'s `(ok, message)`.
     - For End, it stores `(True, "Turn ended")`.
     - For a phase end, it stores `(True, "Phase ended")`.
   - It stores the result before asking for the next move.
   - `handle_action`:
     - clears that field before resolving the pending future;
     - then waits as now, for the next prompt (5 s, 30 s for End) or for game over;
     - then returns the stored result.
   - If no result was stored, it returns `(False, "The game did not take the move")` and never "Action accepted".
   - Call `_add_log` only when the result is `ok`, after the wait. Its text is unchanged. A refused move writes no line.
   - The three combat requests sent in the main phase (`DEPTHS_DECLARE_ATTACKERS`, `DEPTHS_DETECT` from the active seat, `DEPTHS_DECLARE_INTERCEPTORS`) now come back refused with the turn manager's "Unknown Depths action". DEP-5 makes them work. Do not reword them here.

3. **Errors surface.**
   - `_call_ai` keeps "no handler or no method → `None`", which is the documented contract, and calls `method(*args)` with no `try`.
   - `execute_action` calls the handler with no `try`.
   - Every Depths handler in the repo takes the arguments the turn manager passes:
     - the adapter, `:580-622`;
     - the tournament wrapper, `:144-201`;
     - `scripts/play/depths_demo.py:89-181` and `depths_wet_test.py:118-196`;
     - the stubs in `tests/test_depths_smoke.py:116-162` and `:401-419`.
   - So a `TypeError` can only come from inside a handler.
   - Release the waiter on game over: in `run_game_loop`'s game-over branch (`:85-92`), set and clear `session._action_processed_event` before pushing the final state, as `get_human_action` does at `:108-110`. If SRV-2 also releases waiters centrally, both can run: setting an `asyncio.Event` twice is harmless.

4. **Oxygen deleted.**
   - Delete `_oxygen_tick` (`:900-965`) and its call in `phase_surface` (`:536-537`).
   - Fix the module docstring line (`:21`) and the `phase_surface` docstring (`:520`).
   - The seeded games lose one `DEPTHS_OXYGEN_TICK` event per turn. The event-log recording shows that difference.
   - `git grep -n -i oxygen src/engine/depths_turn.py` is empty afterwards.
   - The member in `types.py` and `oxygen?: number` at `frontend/src/types/game.ts:185` stay; report them.

5. **The bot plays its REGROUP.**
   - Add `choose_regroup_action(state, player_id)` to `DepthsAIAdapter`. It returns what `choose_maneuver_action` returns, as the tournament wrapper does (`depths_tournament_adapter.py:153-160`). The per-turn cap of 30 actions (`MAX_ACTIONS_PER_PHASE`, keyed by player and turn) covers both phases.
   - Fix the AI contract in the turn manager's docstring (`:31-33`): the adapter now implements every method but `choose_discards`.
   - Bot-vs-bot and human-vs-bot games now play differently on purpose.

6. **The adapter's dead and duplicated members.**
   - Delete `mulligan_decision` (`:540-558`). Every caller guards with `hasattr` and keeps its own default: `depths_tournament_adapter.py:199-201`, `depths_demo.py:179-181`, `tests/test_depths_smoke.py:160-162`. The two wet-test classes define their own.
   - Replace `_parse_charge_cost`, `_parse_charge_cost_str` and `_can_afford` at their call sites (`:645`, `:809`, `:947`, `:1023`, `:1087-1088`, `:1120`, `:1148`, `:1508-1509`, `:1564-1565`) with the engine's `depths.parse_charge_cost` and `DepthsChargeSystem(state).can_pay(player_id, cost_str)`.
     - `_cost_total` becomes `max(1, parse_charge_cost(cost).total_fixed)`.
     - The private copies bill an either-pool cost to Torpedo and price an X cost as one of each. The engine's do neither. Name the cards whose choices change, if any are in the seeded games.
   - Replace `_can_intercept` (`:1576-1598`):
     - In the two interceptor choices (`:732`, `:1429`), call the engine's `depths_combat.can_intercept(v, spec, state)`. It also refuses an undetected attacker, so the bot stops spending a blocker on an attack the engine would drop.
     - In `_would_die_to_lethal_interceptor` (`:1601-1621`), the attacker is not yet detected, so the engine predicate does not fit. Keep a range test named for what it does (`_in_intercept_range`). Read the ranges from `depths_combat.DEFAULT_INTERCEPT_RANGE` / `REACH_INTERCEPT_RANGE`, and read reach through `queries.has_ability(v, "reach", state)`.
   - **The "iter-N constants."** All ten constants at `:113-164` are read by the policies, and `tests/test_subs.py` imports three of them, so they stay. Cut their tuning-history comments (`:126-158`: "Lowered from 5 → 3 in iter-4…", "Iter-7 widened…", "iter-8…") to one line each that says what the number does.

## Proof

Each item is a command and what its output must show. Server tests copy the harness of `tests/test_depths_bot_imports.py:153-207`: a `human_vs_bot` Depths match through `create_match`, `spectator_delay_ms = 0`, the loop task, and `asyncio.wait_for` around every test so a hang fails instead of stalling. Run them with `python3 -m pytest -p no:cacheprovider -q`.

1. **End in Maneuver ends only this turn** (`tests/test_depths_turn_server.py`).
   - The human answers three prompts with `DEPTHS_END_TURN`, recording `(tm.turn_number, tm.turn_state.phase.name)` at each prompt.
   - At your head: three `PRECOMBAT_MAIN` prompts on turns t, t+2 and t+4.
   - At the base: the second prompt is `POSTCOMBAT_MAIN` on t+2 (the play note's "turn 3 opens in POSTCOMBAT_MAIN"), and the third comes later than t+4. Record what it is.
2. **A refusal returns the engine's reason and writes no log line.**
   - With a pending human Maneuver prompt, the human holds Coastal Raider (`{2T}`) and has 1T 0S.
   - `session.handle_action(DEPTHS_DEPLOY_VESSEL …)` returns `ok=False` with the message `depths.deploy_vessel` returned. Capture that message with a spy that wraps the handler and records its result.
   - The card is still in hand, and `session._game_log` has no new entry.
   - Then, with 2T, the same request returns `ok=True` and adds exactly one entry.
   - At the base: `(True, "Action accepted")` and a "deployed" line for the refused move.
3. **A server bot seat takes a REGROUP action when one is legal.**
   - After `session.start_game()`, the bot seat (`response.opponent_id`, wired by `DepthsModeAdapter.setup_game`) holds a Vessel the medium policy deploys, with charges to pay for it.
   - `await tm.phase_regroup(session.game, bot)` moves that Vessel to the battlefield.
   - At the base: no event between the REGROUP start and end.
4. **A TypeError raised inside a handler reaches the caller.**
   - `monkeypatch.setattr(depths, "deploy_vessel", <raises TypeError("boom")>)`, then `tm.execute_action(...)` raises `TypeError`.
   - A bot handler whose `choose_attackers` raises `TypeError` makes `phase_engagement` raise it.
   - At the base: a `(False, …)` triple, and silence.
5. **The End Turn after which the bot wins returns at once.**
   - The human's Flagship has one hull left, and the bot has a ready Vessel that the medium attacker sends at it.
   - The human's `DEPTHS_END_TURN` returns `ok=True` within 2 s, and the session is finished.
   - At the base: about 30 s, or "action timed out". Show which.
6. Grep proof: `git grep -n -E "_oxygen_tick|_depths_ending_turn|_depths_end_turn_count|DEPTHS_DISCARD|_parse_charge_cost|_can_afford|_can_intercept\b" -- src scripts tests .claude .codex prompts frontend/src`.
   - It finds no hit in Depths code. Finance's own `_can_afford` in `src/ai/finance_adapter.py` stays.
   - `git grep -n "def mulligan_decision" src/ai/depths_adapter.py` is empty.
   - `git grep -n -i oxygen src/engine/depths_turn.py` is empty.
7. `python3 -m pytest -p no:cacheprovider -q tests/test_depths*.py tests/test_subs.py`. Every failure is a recording named below.
8. suite_diff (PLAN §2.1, rules below). Every changed id is named with its reason.
9. `python3 -c "import src.server.main"`: exit 0.

## What must not change, and the recordings

- **Recordings** (PLAN §4.2). Steps 1, 2, 4, 5 and possibly 6 change two recordings:
  - `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[depths]`. Its scripted human deploys each hand card in order, refused ones included, then sends End, so steps 1 and 2 change it.
  - `tests/test_depths_event_log_unchanged.py::test_seeded_medium_game_event_log_matches_base_fixture`, a bot-vs-bot game. Steps 4 and 5 change it.
- Record both at the base first. Your machine's base recording must equal the committed fixture.
- After each step, record again to scratch:
  - `python3 -m tests.server.snapshot_recorder depths --out <scratch>/depths.<step>.json`;
  - `PYTHONPATH=. python3 tests/test_depths_event_log_unchanged.py --out <scratch>/events.<step>.json.gz`.
- Compare each recording with the previous step's, not the base's, so that each difference has one cause. For each step, report:
  - the first difference (`first_difference` in the recorder);
  - how many snapshots or events differ;
  - the cause in one line.
- Never pass `--write` and never commit a fixture. The wave's integration re-records each mode once.
- At your head the two recording tests fail on purpose. List their ids as changed on purpose.
- DEP-2 changes the same two recordings this wave (the Wolfpack attack order). SRV-2 changes the client-state one (Vessel power). Those are theirs. Do not merge anything of theirs.
- SRV-2 adds a structured log for every mode from engine events. If its default also writes Depths lines, the integration names the doubled lines. DEP-9 settles Depths' log. Keep `_add_log`'s text as it is.

## Not this unit's (report, do not fix)

- The human cannot attack, detect or intercept. ENGAGEMENT still asks only bot seats, and nothing sets `state.depths_combat_context` (DEP-5).
- A human discard choice at Surface. No unit names it. Name it in your report.
- `oxygen?: number` in `frontend/src/types/game.ts:185` (SRV-2's file this wave), and `EventType.DEPTHS_OXYGEN_TICK` / `ObjectState.oxygen` in `types.py`.
- The turn manager runs combat on its own `DepthsCombatManager` (`:130`) while `game.combat_manager` is MTG's. DEP-2's step 6 explains why that stays this wave.
- `_game_over`'s `except Exception: pass` (`:1024-1029`) and `set_ai_handler`'s (`:158-163`): not in this row.

## Rules every wave-2 unit follows

- **Base.** The wave-2 base commit the coordinator names. Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, run the sparse checkout in `CLAUDE.md` first and add any directory your files need.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once (parallel agents reset the main checkout). Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Delete or edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for the proof. No tournament, no ladder, no long-lived process.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs. For the base run, reverse only your source change in your own worktree: `git diff <base>..HEAD -- <source files> | git apply -R`. Run the test, then `git checkout -- <those files>`. `PYTHONPATH=<hd-bots>` alone still imports your worktree's `src` (PLAN §4.2).
- **Deleting a path or a name.** First grep for it in `.claude/`, `.codex/` (read tracked files with `git show HEAD:<path>` if the sparse checkout hides them), `scripts/`, `prompts/`, `Makefile`, `deploy.sh`, `Dockerfile`, `src/`, `frontend/src/` and `tests/`. A hit outside the files you own stops that deletion, unless the caller is guarded as described in step 6; report it.
- **suite_diff** (PLAN §2.1). The coordinator hands you `base.xml` and `base_direct.txt`, made once at the wave base.
  - At your head, run the two commands at the top of `scripts/safety/suite_diff.py` into `after.xml` and `after_direct.txt`.
  - Then run `python3 scripts/safety/suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt`.
  - Rerun each differing id twice at the base and twice at your head. An id whose outcome changes between runs of one commit is flaky: list it, and it does not count.
  - Keep the XML files out of the repo.

## Return

- The commit hashes in order, one line each.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output, at your head and, for each regression test, at the base.
- Every test id whose outcome changed, with the reason. Every recording difference, by step and cause.
- For step 6: each bot choice that changed in the seeded games, and the card or position behind it.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each.
