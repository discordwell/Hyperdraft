# SCP-4: The SCP server through `apply`: each choice asked of its seat, the bot's turn shown, the engine refusing what it does not offer

Wave 3. Needs SCP-3 (the rules API) and SRV-2 (one server loop, the engine's answer, the structured log), both merged in wave 2. Later units that build on it: PLAY-1 (wave 4, the server-level seeded walk, first on SCP, which walks the offered actions this unit sends), SCP-6 (wave 4, the port and the Foundation bot, which answers its own rez), SCP-5 (wave 5, the client: placement, the person's rez and discard prompts, the banner), SCP-8 (wave 6, the swap, and a human Insurgency's break choices). Plan: `docs/draft-door/PLAN.md` §4.7 row SCP-4, and §4.9 items 8 to 12, 15 and 17. Brief written 2026-12-13. Every line number below was read at `2851400b8` (wave 2 merged on `hd-bots`).

## Goal

The owner asked for the breaks a player meets to be fixed, the badly written code torn out, and what happens in a game made clear. SCP-3 gave SCP one list of legal actions and one `apply`, but nothing a player touches uses them yet. The server still calls the engine's verbs one by one, keeps its own copies of the turn start and end, makes two of the player's choices for them (one at random), and plays the bot's whole turn inside the End Turn request with nothing logged. The engine's verbs also accept moves that `legal_actions` never offers. This unit routes the server through `apply`, asks each choice of the seat that owns it, shows the bot's turn, and makes the verbs refuse what is not offered.

What a player or a caller sees when it is done:

- **End Turn answers at once, and the bot's turn is shown.** Today the bot's whole turn runs inside the End Turn request, so the header only ever reads YOUR TURN and the board just changes (`scp.play.md` lines 68-76; SCP-2's report). After: End Turn returns before the bot's first action, with the bot as the active seat, so the header reads OPPONENT'S TURN. The bot then plays one action at a time, and both seats get the state after each action.
- **The log says what the bot did.** Today `_run_ai_turn` logs nothing (`modes/scp.py:273-278`), and the only lines are the person's own verbs. After: one log line for each action of either seat and for each step of a run: the target, each layer met (passed face-down, rezzed, broken or fired), the anomaly freed or the trap sprung, each card trashed, milled or discarded, damage, exposure and breach. No line names a face-down card or a card in a hand.
- **No card leaves your hand at random.** Today End Turn calls `discard_to_max`, which drops a random card (`modes/scp.py:182`; `scp.play.md` break 6). After: the end-of-turn discard is the `discard` decision of `scp_actions`. A bot seat's own adapter answers it. A person's seat takes the bot's choice for that seat, never a random card, until SCP-5 asks the person.
- **The Foundation decides its own rez.** Today the Insurgency's adapter makes the Foundation's rez choices during its runs (`scp_adapter.py:386`), for a bot Foundation and for a person alike (CORE-2's report). After: the Foundation seat's adapter is asked. A bot Foundation answers with its own adapter. For a person, the bot's choice for that seat answers until SCP-5 asks the person.
- **The engine refuses what it does not offer, before it spends anything.** Probed at `2851400b8`:
  - The Foundation can run its own cell. The run spends an action and frees the Foundation's own anomaly onto the Foundation's Liberation.
  - A run on a cell that does not exist is accepted and spends an action.
  - An anomaly sent to an occupied or missing cell lands in a new cell.
  - A layer sent with no place, to a missing cell or to a central that does not exist lands on the newest cell.
  - A card of a kind `play_card` cannot play spends an action before it is refused.

  After: each is refused with the reason `scp_actions` gives for the same action, and changes nothing.
- **A caller can read what it may do.** The `scp` payload of the client state carries `legal` for the seat that decides. It lists each offered action with its label, its reason when it is disabled, and the request that sends it. PLAY-1's walk and SCP-5's placement read it.
- **Less code.** These go:
  - the server's copies of the turn start and end;
  - its rez-policy injection;
  - the dead human-turn path in the turn manager and the server mode;
  - the retired SCP fields in `models.py` and `game.ts` (request, card and state fields of the retired game).
- **The suite's slowest test is cut.** SCP-3's property test took 132 s in the wave-2 integration's suite run. After, it runs in under 30 s and still meets every action kind.

What does not change:

- How either legacy bot chooses its own moves.
- Every game the ladder, the tournament and `/bot-game` play. They call `run_turn`, which keeps its random end-of-turn discard for a caller that asks no one.
- The result of every move the engine offered before.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN:
  - §1.3: a decision, `legal`, `apply`, and the decision kinds.
  - §1.7, row SCP.
  - §2.1: the proof rule; "identical" means id-free.
  - §3.1: row SCP, and the shared breaks under the table.
  - §3.2, rule 7: a log line.
  - §3.3, items 1-3.
  - §4.2: "Machine", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "Puzzle files move with the change" and "New test files".
  - §4.3: the rows for `session.py`, `models.py` and `game.ts`, `mode_adapter.py`, `routes/match.py`, `routes/bot_game.py`, `src/ai/core/*`, `src/ai/scp/*`, `tests/server/snapshot_recorder.py` and `tests/test_scp_server.py`.
  - §4.6: rows PLAY-1, SRV-3 and T3.
  - §4.7: rows SCP-4 to SCP-8.
  - §4.9: items 8-12 and 15-17.
- `docs/draft-door/games/scp.md`:
  - §3.1, the reactive policies (line 109);
  - §3.2, items 9 and 10 (lines 121-122);
  - §5, the rows at lines 163, 166 and 170;
  - §6 (lines 175-199);
  - §7, units 2, 3, 5, 7 and 8 (lines 214-220).

  Its line numbers into the code are stale. Use this brief's.
- `docs/draft-door/games/scp.play.md`: break 6 (line 58); "What is not clear" (lines 66-76; line 75 lists the log lines a person asked for); the bot's blunders (lines 103-114).
- Wave-2 briefs and reports:
  - `wave-2/SCP-3.md` and `wave-2/reports/SCP-3.md`, whole: the API, the decision kinds, `state_facts`, and the legacy-digest script of SCP-3's step 0.
  - `reports/SCP-2.md`, "Breaks met that belong to other units".
  - `reports/PUZ-scp.md`, "How the loader reads SCP" and "Breaks met".
  - `reports/CORE-2.md`: the registry contract, and "Breaks met", the rez finding among them.
  - `reports/SRV-2.md`: "The answer contract as built", "The log" and "Recording differences".
  - `reports/INTEGRATION.md`: line 66 (the suite time); the sections "SCP-4" to "SCP-7" (lines 371-390); "Log units" (lines 467-469); "Next owner of SCP's rules" (lines 475-478); line 499.
- The code at `2851400b8`:
  - `src/server/modes/scp.py`, whole (440 lines).
  - `src/engine/scp_turn.py`, whole (159 lines).
  - `src/engine/scp_actions.py`, whole (393 lines).
  - `src/engine/scp.py`:
    - `_relocate` `:250-272`, `draw_cards` `:275-291`, `_emit` `:294-295`;
    - `mill` `:389-407`, `recover_anomaly` `:410-438`;
    - `gain_credits` and `draw_action` `:473-485`, `play_card` `:488-525`, `_install_anomaly` `:558-569`, `_install_layer` `:572-587`;
    - `contain` `:659-688`, `deal_damage` `:724-745`, `_resolve_subroutine` `:764-794`;
    - the run `:797-964`: `begin_run` `:817-837`, `answer_run` `:901-934`, `infiltrate` `:937-964`;
    - `_access` `:967-988`, `_access_central` `:991-1020`, `_free_anomaly` `:1030-1052`;
    - `hand_limit`, `discard_card` and `discard_to_max` `:1220-1242`.
  - `src/ai/scp_adapter.py`: `foundation_rez_policy` `:73-108`, `take_turn` `:145-160`, `_insurgency_action` `:369-496` (the rez policy at `:386`, `_run` at `:389-390`, the strike rule at `:437-446`), `DispatchSCPAIAdapter` `:510-517`.
  - `src/ai/scp/registry.py:54-108`: the ladder plays `run_turn` through `DispatchSCPAIAdapter`. Not yours.
  - `src/server/modes/base.py`: `log_entry` `:36-56`, `fits_log_line` `:63-65`, `broadcast_state` `:163-169`, `log_line` `:368`.
  - `src/server/session.py`: `_player_difficulty` `:288-294`, `finish_match` `:447-466`, `_drain_event_log` `:717-726`.
  - `src/server/routes/match.py:1207-1270`: the route answers with `get_client_state` right after `handle_action` returns (`:1264`).
  - `src/server/routes/bot_game.py:380-397` and `:645-678`: `/bot-game` plays SCP through `run_turn` (`:655-657`).
  - `src/server/models.py:191-214`, `:331-353` and `:584-592`; `frontend/src/types/game.ts:189-215`, `:469-477`, `:495-512` and `:575-588`.
  - `tests/server/snapshot_recorder.py:178-207`, `:425-437` and `:531-554`; `tests/test_mode_adapter_dead_llm.py:103-117`; `tests/test_scp_server.py:1-118`; `tests/test_scp_actions.py:138-150` and `:402-512`; `tests/ai/scp/puzzle_setup.py:1-11`, `:250-256` and `:356-375`.
  - `frontend/src/components/draft/ActionLog.tsx:19-62`: how the kit maps `icon` keys. A board may pass its own.

## Files you own

- `src/server/modes/scp.py`
- `src/engine/scp.py`, `src/engine/scp_turn.py`, `src/engine/scp_actions.py`
- `src/ai/scp_adapter.py`: the seams of step 2 (see "Scope against the plan's row").
- `src/server/models.py` and `frontend/src/types/game.ts`: the SCP fields of step 7 only.
- `tests/test_scp_actions.py`, `tests/test_scp_server.py`, and new files named `tests/test_scp_*.py`, so that `tests/conftest.py` gives them to SCP (suggested: `tests/test_scp_refusals.py`, `tests/test_scp_server_turns.py`).
- `tests/test_mode_adapter_dead_llm.py`: the SCP row only (`:115`). The whole file is yours this wave (decided by the wave-3 checker, 2026-12-13), but change nothing else in it: DEP-5 deletes the Depths loop this wave, so the Depths row (`:116`) fails at DEP-5's head, and the wave's integration applies DEP-5's replacement line on the merged head. Leave that row as it is.
- `tests/server/snapshot_recorder.py`: the SCP wait of step 3.8 only.
- `tests/ai/scp/puzzle_setup.py`: the docstrings that name deleted code (`:9`, `:251`, `:358`). Change nothing else unless a puzzle test changes outcome (PLAN §4.2, "Puzzle files move with the change").

## Scope against the plan's row

- **`src/ai/scp_adapter.py` is wider than "the Foundation's rez call only".** The server can push the state after each bot action only if it can run the legacy bot one action at a time. It can ask a seat for its discard and its neutralize choice only if the adapter has an answer for them. So step 2 adds `act`, `rez_policy`, `neutralize` and `discard`. `take_turn` plays exactly the games it plays today. No other unit edits this file before SCP-8 deletes it (wave 6).
- **`scp.legal` in the client state (step 6) is not in the row.** PLAY-1 (wave 4) walks "the offered actions" of SCP through the server and owns no server file. SCP-5 (wave 5) draws its placements from the same list. This unit owns `modes/scp.py` this wave, and no unit owns it in wave 4.
- **Three test files the row does not name:**
  - `tests/test_mode_adapter_dead_llm.py`: its SCP row tests the `get_human_action` this unit deletes.
  - `tests/server/snapshot_recorder.py`: once End Turn answers at once, the recorder must wait for the bot's turn.
  - `tests/ai/scp/puzzle_setup.py`: its docstrings name `execute_action`.

  No wave-3 unit owns any of the three (PLAN §4.3).
- **The layer stopgap (step 3.2).** The row asks the engine to refuse a layer sent to no cell, and it does (step 1). The client sends no placement until SCP-5 (`SCPGameView.tsx:310-314`). If the server passed a place-less layer straight on, a person could not wall anything for two waves. So the server reads a layer request with no place as today's behavior: the newest cell, or a new cell when there is none. The rule sits in one function, with a dated comment naming SCP-5, which deletes it.

## Do not touch

- `src/server/session.py` (MTG-5 this wave). Call its methods (`finish_match`, `_drain_event_log`, `_player_difficulty`, `_record_frame`); edit nothing in it. The one per-session value this unit adds, the bot turn in flight, is set as an attribute of the session object from `modes/scp.py`, as today's `_scp_consecutive_timeouts` is.
- `src/engine/mode_adapter.py` (MC-3), `src/server/routes/match.py` and `routes/bot_game.py` (YGO-3), `src/server/modes/base.py` (no owner this wave; read it).
- `src/ai/core/*` (CORE-3), `src/ai/scp/*` (SCP-6 next wave), `scripts/play/scp_tournament.py`, `src/cards/scp/**` (SCP-10), `src/engine/types.py` (no unit; add no event type).
- The SCP frontend files: `SCPGameView.tsx`, `useSCPGame.ts`, `SCPBoard.tsx` and `rulesSheets/scp.md` (SCP-5). The client needs no change for this unit: it reads `your_turn` from each pushed state, and its header already reads OPPONENT'S TURN when that is false (`SCPGameView.tsx:331`).
- The other dead fields in `models.py` and `game.ts`: `chain_links`, `minecraft_exposed_targets`, `ActionType.CATS_KNOCK_OVER` with `'CATS_KNOCK_OVER'`, and `oxygen`. They are SRV-3's (wave 5).
- The behavior and signatures of `SCPTurnManager.run_turn`, `begin_turn` and `finish_turn`. These call `run_turn`:
  - the ladder (`registry.py:92-108`);
  - the tournament;
  - `/bot-game` (`bot_game.py:655-657`);
  - `tests/test_scp_selfplay.py`, `tests/test_scp_balance.py` and `tests/ai/core`.

  `finish_turn`'s `discard_to_max` stays the discard of a caller that asks no one.
- `tests/server/test_client_state_snapshots.py` and `tests/fixtures/client_state/*.json.gz`: never commit a recording.

## Change

Do the steps in this order, and commit each green step on its own.

### Step 0. Reproduce at the base

Before any edit, at your base:

1. Run `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_scp*.py tests/ai/scp tests/ai/core/test_bench.py tests/test_mode_adapter_dead_llm.py tests/server` and keep the output.
2. **The legacy digests.** Write `<scratch>/legacy_digests.py` as SCP-3's brief describes in its step 0: the 24 pairings with seeds 1 and 2, medium bots behind `DispatchSCPAIAdapter`, `run_turn` to a cap of 200, and a renumbered hash after each turn. It must not import `scp_actions`. Run it into `legacy.base.txt` (48 lines). Every later step runs it again, and `diff` must print nothing.
3. Record the ten client states to scratch: `python3 -m tests.server.snapshot_recorder <mode> --out <scratch>/<mode>.base.json`.
4. Run `ruff check --select F --output-format concise` on each Python file you will edit, and keep the counts.
5. Reproduce each open item. The brief writer probed `2851400b8` with two scratch scripts (`probe_items.py` and `probe_server.py`, in its scratch folder `hd/w3/_plan/scp4/`). Write your own. Expect:

   | Probe | At `2851400b8` |
   |---|---|
   | `scp.infiltrate(game, <Foundation>, ("cell", <its own cell>))`, with 50 AP | `(True, '')`; AP 49 → 48; the Foundation's `liberation_points` 0 → 1 |
   | `scp.infiltrate(game, <Insurgency>, ("cell", 999))` | `(True, '')`; AP spent |
   | an anomaly `play_card(..., cell_id=1)` with cell 1 occupied; then one with `cell_id=999` | `(True, '')` each; they land in new cells 2 and 3 |
   | a layer with no place; with `cell_id=999`; with `target=("central", "vault")` | `(True, '')` each; each guards the newest cell |
   | a copy of the identity card put in hand, then `play_card` | `(False, 'Cannot play card of kind CardType.SCP_IDENTITY')`; AP 4 → 3 |
   | two `SCP_CONTAIN` requests through `session.handle_action` | the second answers `(False, 'Anomaly is not in a cell')`; points 1 → 1. Already fixed by SCP-3's step 2 |
   | `SCP_END_TURN` through `session.handle_action` | `(True, 'Turn ended')` in 0.001 s, with `scp.your_turn` true and the person active: the bot's turn has already run. The one log line added is "TestHuman: ended turn" |
   | a person's End Turn one card over the limit, over 6 global `random` seeds | 3 different cards discarded. A server session has no `rng_seed`, so the discard reads the global stream |
   | `session.game.turn_manager.scp_ai_handler` | one `SCPAIAdapter` for both seats |
   | SCP-3's property test, under `cProfile` at load averages 11-19 | 72 s: 45 s in `scp_digest` (10,603 calls), 25 s in `fork` (4,311 calls), 2 s in `apply` |

### Step 1. The engine refuses what it does not offer (`scp.py`)

Write the regression tests first and show them failing at the base. Each refusal returns the reason `scp_actions` gives for the same action (`_why_not` and its helpers, `scp_actions.py:301-367`), so the verb and `apply` agree. A refusal changes nothing: no AP, no credits, no event, no card moved.

1. **`begin_run`** (`:817-837`). Before the AP spend (`:829-831`), refuse:
   - a runner that is not the Insurgency: "Only the Insurgency runs";
   - a target that is neither a cell nor a central: "Bad target" (today's check, `:825-826`);
   - a cell the Foundation does not have: "No such cell";
   - a central not in `CENTRALS`: "No such central".

   `infiltrate` gets these through `begin_run`.
2. **`play_card`** (`:488-525`). Check the card's kind and its place before the AP and credit checks and the spend (`:499-504`):
   - A kind `play_card` cannot play: "Cannot play this card". Today it is refused at `:518-519`, after the spend.
   - An anomaly takes a cell, by `cell_id` or by `target=("cell", id)`, or nothing. Nothing opens a new cell, as today and as the request field says (`models.py:213`). Refuse a cell the player does not have ("No such cell"), a cell that holds an anomaly ("Cell already holds an anomaly"), and a central `target` ("Anomalies go in cells").
   - A layer takes `target=("central", name)`, or a cell by `cell_id` or by `target=("cell", id)`. Refuse a layer with neither ("Choose where it goes"), a central not in `CENTRALS` ("No such central") and a missing cell ("No such cell").
   - Any other kind given a `cell_id` or a `target`: "This card takes no place".

   Then delete the fallbacks that `play_card` no longer reaches: `_install_anomaly`'s "an occupied or missing cell opens a new one" (`:560-562`) and `_install_layer`'s "no cell means the newest" (`:583-584`). Keep `recover_anomaly` (`:431-433`) working: it still installs into an empty walled cell or, given `None`, into a new one.
3. **Regression tests** (suggested file: `tests/test_scp_refusals.py`). Write one per refusal above. Each asserts the reason, the AP and credits unchanged, no event, and no card moved. Add one that the Foundation's refused run frees nothing onto its own record. Show them failing at the base by reversing only this step's commit: `git show <commit> -- src/engine/scp.py | git apply -R`, run them, then `git checkout -- src/engine/scp.py`. SCP-3 found that reversing a file's whole diff breaks the imports that a later step adds.
4. **The double contain** (§4.9 item 10) is already refused at the base (step 0). Step 3.9 adds one server-level guard test. List it as a guard that passes at the base, not as a regression test.
5. **Proof for this step.** The legacy digests are identical. The legacy bot never meets these refusals: it passes no place for an anomaly, a cell for every layer (`scp_adapter.py:206`, `:274`), and runs only as the Insurgency. `tests/test_scp*.py`, `tests/ai/scp` and `tests/ai/core/test_bench.py` pass. The puzzle loader calls these verbs on forks (`puzzle_setup.py:356-375`); a puzzle whose `legal_now` result changes is a defect to explain.

### Step 2. Seams in the legacy adapter (`scp_adapter.py`), with no game changed

The server must ask each seat for its own choices and push the state after each bot action. The legacy adapter decides a whole turn in `take_turn`, and it builds the Foundation's rez policy inside the Insurgency's turn. Add:

1. **`SCPAIAdapter.act(game, player_id, *, rez_policy=None) -> tuple[bool, list[Event]]`**: one action, the body of `take_turn`'s loop (`:150-159`). It returns `(False, [])` when the game is over or the seat has no AP, and otherwise runs the faction's chooser. `take_turn` becomes a loop of up to 24 `act` calls with the same stops.
2. **`_insurgency_action(..., rez_policy=None)`** uses the policy it is given, and otherwise `foundation_rez_policy(game, pid)` as today (`:386`). A caller that passes none plays as before: `take_turn`, the ladder, the tournament and `/bot-game`.
3. **`SCPAIAdapter.rez_policy(game, runner)`**: this seat's answer at a rez stop, as the Foundation. It returns `foundation_rez_policy(game, runner)`.
4. **`SCPAIAdapter.neutralize(game, runner) -> str`**: the breaker a firing sentry trashes when this seat chooses. It is the oldest, as `infiltrate` takes it (`scp.py:962`).
5. **`SCPAIAdapter.discard(game, player_id) -> str`**: the hand card this seat discards next at its hand limit. This is a stand-in, not tuned; SCP-6 and SCP-7 replace it. The rule: never a real anomaly (Value above 0) while the hand holds another card; among the rest, the highest credit cost; a tie goes to the card held longest (hand order). No randomness. If you have a reason for a better rule, use it and report it.

Proof: the legacy digests are identical, and `tests/ai/core/test_bench.py` passes. Add two unit tests: `discard`'s first three answers on a fixed hand; and 24 `act` calls play the same turn as `take_turn` (equal `scp_actions.state_facts`).

### Step 3. The server through `apply` (`modes/scp.py`)

The shape (the names are suggestions):

```python
def seat_bots(session) -> dict[str, SCPAIAdapter]       # one per seat: the handler's adapters
def bot_turn(session) -> Optional[asyncio.Task]          # the bot turn in flight, for tests and the recorder
def to_action(state, request) -> SCPAction | str          # the action a request names, or why it names none
def to_request(action: SCPAction) -> dict                 # the request fields that send an offered action
async def _answer_pending(session) -> None                # every pending decision that is not a `main`
async def _play_bot_turn(session, seat) -> None           # one whole bot turn, the state pushed after each action
```

1. **Seats** (`setup_game`, `:46-97`).
   - Make one `SCPAIAdapter` per seat at that seat's difficulty, read with `session._player_difficulty(pid)`. Map it as today (`:74-80`): easy, medium or hard as given, ultra to hard, anything else to medium.
   - A person's seat gets a stand-in at the session's difficulty. It is used only for that seat's rez and discard, until SCP-5 asks the person.
   - Install them as `tm.set_ai_handler(DispatchSCPAIAdapter(adapters))`, so that `run_turn` keeps working for `/bot-game`. Mark only the bot seats with `set_ai_player`.
   - In a match with a person, call `scp_actions.start(game)`. If the Foundation is a bot (the person sits in seat 1), play its first turn at once with `_play_bot_turn`.
   - A `bot_vs_bot` match starts in `run_game_loop` (item 6), so `/bot-game`'s `run_turn` loop still begins every turn itself.
2. **Requests to actions** (`to_action`):
   - `SCP_GAIN`, `SCP_DRAW` and `SCP_END_TURN` become `gain`, `draw` and `end_turn`.
   - `SCP_ADVANCE` and `SCP_CONTAIN` become that kind, with `card` set to `anomaly_id`, else `card_id`.
   - `SCP_ACTIVATE` becomes `activate` with `card_id`. No SCP ability reads a target (`src/cards/scp/foundation.py:84-93`, `insurgency.py:64-73`).
   - `SCP_INFILTRATE` becomes `infiltrate`, with `place` from `scp_target`. With none, refuse with "Choose what to run". Today the server runs HQ (`scp_turn.py:152`).
   - `SCP_PLAY` becomes `play`. Its `place` comes from `scp_target` (`["new"]` gives `("new",)`, `["cell", "3"]` gives `("cell", 3)`, `["central", name]` gives `("central", name)`) or from `cell_id` (`("cell", id)`). With neither: an anomaly goes to `("new",)`, the request field's documented meaning (`models.py:213`); a layer goes to **the newest cell, or `("new",)` when there is none**, as today (the stopgap of "Scope against the plan's row", with a dated comment naming SCP-5); any other kind gets no place.
3. **A person's action** (`handle_action`, `:164-250`). Keep the turn and game-over checks (`:176-179`). Then call `apply(game, to_action(...))`.
   - On a refusal, return `(False, reason)`, with nothing changed and nothing logged.
   - On success: run `_answer_pending` (only a person's run leaves a pending stop); when the game is over, call `session.finish_match()`, which replaces `_finish_if_over` (`:280-291`); record the frame (`:248`); push the state; return `(True, "Action accepted")`.
4. **Pending decisions** (`_answer_pending`). Answer each through `apply`, asked of the seat that `decision(game)` names:

   | Decision | Seat | Answer in this unit |
   |---|---|---|
   | `rez` | the Foundation | its adapter: `rez_policy(game, runner)(<Foundation record>, layer)`. For a person, the stand-in's, until SCP-5 |
   | `break` | the runner | Only a person's run stops here. Break, today's answer (`infiltrate`'s default, `scp.py:950`), until SCP-8 asks |
   | `neutralize` | `NEUTRALIZE_CHOOSER`, the Foundation | its adapter's `neutralize`: the oldest breaker, today's answer |
   | `discard` | the seat ending its turn | its adapter's `discard`. For a person, the stand-in's, until SCP-5 |

   A bot's own run resolves inside its legacy `infiltrate`, with the rez policy the server hands its `act` (item 5), so it leaves no pending stop.
5. **End Turn and the bot's turn.**
   - `SCP_END_TURN`: call `apply(end_turn)`, then `_answer_pending` for the person's discards. `apply` finishes the turn and begins the bot's (`scp_actions.py:289-298`). Push the state: the bot is active, so `your_turn` is false. Then, as the last thing before returning, start `_play_bot_turn(session, bot)` as an `asyncio` task kept on the session (`bot_turn(session)` returns it), and return `(True, "Turn ended")`. The task yields once (`await asyncio.sleep(0)`) before its first action, so the route's own `get_client_state` (`match.py:1264`) sees the bot's turn not yet played.
   - `_play_bot_turn` loops while the bot decides `main`, the game is not over, `session.is_finished` is false (a Concede ends the loop) and it has taken fewer than 24 actions. Each pass calls `acted, events = adapter.act(game, seat, rez_policy=...)`. When the seat is the Insurgency, `rez_policy` is the Foundation seat's adapter's `rez_policy(game, seat)`; otherwise it is None. The loop stops when `acted` is false, and it pushes the state after each action.
   - Then `_play_bot_turn` calls `apply(end_turn)`, answers the bot's discards with the bot's own adapter, finishes the match when the game is over, and pushes the state.
   - An exception in the bot's turn is logged with its traceback (`logger.exception`). The turn then passes back to the person, as today (`:195-199`, `:273-278`).
6. **Bot against bot** (`run_game_loop`, `:100-127`). Call `scp_actions.start(game)`, then `_play_bot_turn` for the active seat each turn. Keep the `SCP_TURN_COMPLETE` frame and the push after each turn, and the 200-turn cap. A match with a person keeps today's opening push (`:127`).
7. **Delete:**
   - `_open_turn` (`:253-271`), a copy of `begin_turn` without its events;
   - the End Turn branch's `discard_to_max` and `check_scp_win` (`:181-203`), a copy of `finish_turn`;
   - `_run_ai_turn` (`:273-278`) and the rez-policy injection (`:217-230`);
   - `_finish_if_over` (`:280-291`);
   - `get_human_action` and `_scp_consecutive_timeouts` (`:129-161`). SCP drives a person's seat in `handle_action`, and SRV-2 refuses SCP Ultra, so nothing calls them;
   - `_describe` and `_log` (`:300-315`), once step 5 writes the log.

   Update the module docstring (`:1-12`).
8. **Tests that wait for the bot.**
   - `tests/test_scp_server.py`: before it reads the next turn, each test that ends a turn (`:103-114` and any other) awaits `bot_turn(session)`. Fix the docstring at `:9`.
   - `tests/server/snapshot_recorder.py`: in `_play_transactional_mode`, after an SCP request (`:545`), await the SCP bot turn when one is in flight. Cats and Clankers are unchanged.
   - `tests/test_mode_adapter_dead_llm.py`: delete the SCP row (`:115`). It tests the deleted `get_human_action`, and a `run_game_loop` stubbed on `run_turn`. Its two loop checks (both seats get each push; one `SCP_TURN_COMPLETE` frame per turn) move to a real bot-against-bot SCP session in your new server test file.
9. **Regression tests** (suggested file: `tests/test_scp_server_turns.py`). Make each session through `create_match`, with `_spawn_ultra_subprocess` patched. Each fails at the base unless it says otherwise.
   - **End Turn returns before the bot's first action.** A spy on the bot's `act` has recorded nothing when `handle_action` returns. The state has the bot active and `scp.your_turn` false. After `await bot_turn(session)`, the person is active again with 4 AP, and `on_state_change` has received at least one push per bot action.
   - **The Foundation seat's adapter is asked its rez.** Set up a person's Foundation with an anomaly at heat 3 behind one unrezzed barrier it can afford to rez. The bot Insurgency (medium) has three breakers of two types in its rig and 10 Cells, so whatever it draws its chooser skips building the rig (`scp_adapter.py:410-420`) and its step 4 runs that cell (`:437-446`). No other Foundation cell holds a naked anomaly (step 1 would run that one first, `:403-408`). Replace the stand-in for the person's seat with one whose `rez_policy` records its calls and declines. After the bot's turn, the spy was asked about that layer, and the layer is unrezzed. At the base there is one adapter for both seats and the lookup fails; say so.
   - **A person's discard is the bot's choice for that seat.** The person ends a turn two cards over the limit. Over 6 global `random` seeds the same two cards go, and they are the stand-in's `discard` answers. At the base, 6 seeds gave 3 different discards.
   - **The Foundation cannot run.** An `SCP_INFILTRATE` from the Foundation is refused with "Only the Insurgency runs", and nothing changes.
   - **Two `SCP_CONTAIN` requests score once.** A guard: it passes at the base.
   - **Bot against bot.** The loop pushes to both seats and records one `SCP_TURN_COMPLETE` frame per turn. This replaces the deleted row's checks.

### Step 4. The dead human-turn path (`scp_turn.py`)

Delete these: `human_action_handler` (`:22`), the branch that uses it in `run_turn` (`:40-41`), `_run_human_turn` (`:112-128`), and `execute_action` (`:130-159`), whose last caller went in step 3. `run_turn` keeps its AI branch, its begin and its finish. Fix the docstrings of `tests/ai/scp/puzzle_setup.py` that name `execute_action` (`:9`, `:358`) and the stale `scp_turn.py:36-75` (`:251`). Proofs item 4 gives the grep.

### Step 5. The log (`modes/scp.py`, `scp.py`)

1. **`SCPModeAdapter.log_line(session, event)`** is SRV-2's hook (`base.py:368`). The session passes `state.event_log` through it before every state (`session.py:717-726`). It writes a line for:
   - `TURN_START`: the turn number and the seat (icon `turn`);
   - `SCP_INSTALL`: the seat, the card, and where it went. A card that went face-down (a Foundation anomaly, layer or asset) is "a card";
   - `SCP_ADVANCE` (the heat reached), `SCP_CONTAIN` (the card, now face-up, and its Value), `SCP_ACTIVATE`;
   - each step of a run:
     - `SCP_INFILTRATE`: the target;
     - each `SCP_LAYER_ENCOUNTER`: the layer by name when it is rezzed, else "a face-down layer"; and whether it was rezzed, broken or fired;
     - `SCP_FREE`: the anomaly and its Value;
     - a sprung trap;
     - `SCP_SABOTAGE`: its effect;
     - `SCP_DAMAGE` (the amount), `SCP_EXPOSE`, and `SCP_BREACH` (the new total);
   - each card moved into a discard, by name: trashed from a hand or a rig, milled from a deck, or discarded at the limit or by damage. A card in a discard is face-up;
   - `SCP_WIN`: the winner, and the cause in words.

   No line for a card moved into a hand (a draw: the drawer's own line covers it) or onto the board (`SCP_INSTALL` covers it). No line names a face-down card or a card in a hand. `scp.play.md:75` lists the lines a person wanted.
2. **Gain and Draw.** They emit no SCP event (`scp.py:473-485`; `draw_cards` returns its `DRAW` event without emitting it, `:290`). The server writes their lines. For a person, the line comes from the action it applied. For a bot, it comes from the seat's record around its `act`: credits up by `GAIN_AMOUNT` is a Gain; otherwise a hand one card larger is a Draw. Call `session._drain_event_log()` first, so the lines stay in order.
3. **Facts an event lacks.** Where a line needs a fact its event lacks, add a payload key to that event in `scp.py`. Never change an existing key. Add a key only when it has a value: `tests/test_scp_actions.py:217` compares one payload exactly. These are allowed:
   - the zone a card left, on `_relocate`'s `ZONE_CHANGE`, under the new key `scp_from`;
   - the breaker trashed, on `SCP_LAYER_ENCOUNTER`;
   - the anomaly accessed, on `SCP_ACCESS`.

   Do not add `from_zone`, `from_zone_type` or `from_zone_owner`: the pipeline's zone handler reads those keys and would then run its leave-the-battlefield path (`src/engine/pipeline/handlers/zone.py:359-430`).
4. **The setup is not logged.** `setup_scp_game` deals the opening hands as ten `ZONE_CHANGE`s. `setup_game` moves `session._event_log_cursor` past every event the setup made, before `scp_actions.start`, so the first line is turn 1.
5. **Rule 7.** Each line follows §3.2 rule 7: at most 8 words that contain a letter (`fits_log_line`), and its number in the text or in `amount`, never both. Fill `player` (the acting seat), `icon` and `card_ids` through `log_entry` (`base.py:36-56`). Use SRV-2's icon keys where one fits (`play`, `draw`, `discard`, `damage`, `turn`, `ability`, `set`). Where none fits, add an SCP key (for example `run`, `layer`, `free`, `contain`, `breach`) and list it for SCP-5: its board passes an `icons` map to the kit's `ActionLog` (`ActionLog.tsx:61-62`).
6. **Regression test.** Play one bot turn of a match in which the bot runs a walled cell; the rez test's position serves. A spy on `act` collects each action's events. Check that:
   - the log gains at least one line per bot action;
   - it gains exactly one line per `SCP_INFILTRATE`, `SCP_LAYER_ENCOUNTER` and `SCP_FREE`, and one per card that reached a discard;
   - no line names a card the other seat cannot see (check every line against the face-down cards and both hands);
   - every line fits rule 7.

   At the base, the bot's turn writes no line (step 0).

### Step 6. What a caller may do (`client_fields`)

Add `legal` to the `scp` payload (`modes/scp.py:422-440`). When `scp_actions.decision` names the viewer, it is `[{"id", "kind", "label", "disabled_reason", "request"}]` from `legal_actions`, where `request` is `to_request(action)`: the `action_type`, and the fields of step 3.2 that `to_action` reads back. Otherwise, and always for a spectator (`viewer_id` None), it is `[]`.

Test: at every one of the person's decisions in one seeded match (at least 30), each listed action's `request` maps back through `to_action` to that action's `id`. Sending one enabled action per decision through `handle_action` is accepted.

### Step 7. The retired SCP fields out of `models.py` and `game.ts`

Delete these, once the grep of Proofs item 4 finds no reader:

- **`PlayerActionRequest`:** `fast_track`, `sealed`, `staff_ids`, `contained_id`, `active_id`, `mood`, `protocol`, `index` and `amount` (`models.py:192-193` and `:195-201`). Keep `anomaly_id` (`:194`), `cell_id` and `scp_target` (`:213-214`). In `game.ts`, delete the same nine (`:576-577` and `:579-585`) and keep `anomaly_id` (`:578`). Move `cell_id` and `scp_target` (`:587-588`) under the SCP comment (`:575`), above the Clankers comment (`:586`).
- **`CardData`:** the 18 `scp_*` fields and their comments (`models.py:331-353`; `game.ts:189-215`). They belong to the retired engine: nothing sets them, and their comments cite `cards.scp.rules_text` and `cards.scp.activated`, which do not exist.
- **`GameStateResponse`:** `scp_sites` to `scp_assignment_slots`, and their comment (`models.py:584-592`). In `game.ts`, the same block of `GameState` (`:469-477`), and the `SCPSiteState` and `SCPIncident` interfaces (`:495-512`). Keep `scp` (`models.py:602`).

Every mode's state serializes these defaults: the committed MTG recording holds 1,939 `scp_red_tape` keys, and the SCP one 383. So every recording changes ("Recordings").

### Step 8. The property test under 30 s (`tests/test_scp_actions.py:460-512`)

Keep its 8 games, its at least 300 decision points, and its assertions that every action kind is met both enabled and refused. Cut the two costs the step-0 profile found:

1. Take one SCP digest before all the refusals of a decision point and one after them: two per point, not one per refusal. When the two differ, the failure names every refusal tried at that point.
2. At each point, apply to a fork every enabled action of a kind this game has applied fewer than 3 times, plus at most 2 more chosen by the test's seeded RNG. Do not fork for every enabled action.

The test prints its counts and its time as before, and asserts no time.

## Open items the planner gave this unit

Reproduce each in step 0 before you change it.

| # (§4.9) | Item | Found by | Step |
|---|---|---|---|
| 8 | `scp.infiltrate` and the server's `SCP_INFILTRATE` take a run from any seat | PUZ-scp | 1.1, 3.9 |
| 9 | `scp.play_card` moves a placement instead of refusing it | PUZ-scp | 1.2 (the engine); SCP-5 does the client's placement |
| 10 | The engine scores a double contain if two requests reach it | SCP-2 | Already refused at the base (SCP-3's step 2); a guard test in 3.9 |
| 11 | `play_card` spends AP and credits before it refuses an unplayable card kind | SCP-3 | 1.2 |
| 12 | The header never reads OPPONENT'S TURN | SCP-2 | 3.5 (the server); SCP-5 does the banner |
| 15 | The Insurgency's adapter makes the Foundation's rez choices | CORE-2 | 2.3, 3.4, 3.5; SCP-6 builds the new bot |
| 17 | SCP-3's property test takes 132 s, the suite's slowest | integration | 8; T3 if it is still slow |
| §3.1 | A card leaves the hand at random at the end of the turn | `scp.play.md` break 6 | 3.4, 3.5 |

## Proofs

Run each from your worktree root with `PYTHONPATH=.`.

1. **Each regression test fails at the base and passes at your head.** Use PLAN §4.2's form per step: reverse that step's source commit (`git show <commit> -- <its source files> | git apply -R`), run the tests, then `git checkout -- <those files>`. Paste both runs for steps 1, 3, 5 and 6. Name the guard test of step 3.9 as passing at both.
2. **The legacy games are unchanged.** `diff legacy.base.txt legacy.after.txt` prints nothing after step 1, after step 2 and at your head. Both files have 48 lines.
3. **The tests.** `python3 -m pytest -q -p no:cacheprovider tests/test_scp*.py tests/ai/scp tests/ai/core/test_bench.py tests/test_mode_adapter_dead_llm.py tests/server tests/test_non_mtg_mode_health.py tests/test_phase4_routes.py` passes. The only exceptions are the ten `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[<mode>]` ids, which fail on purpose ("Recordings"). No `tests/ai/scp/test_puzzles.py` outcome changes. While building, `scripts/ci_quick.sh --base <wave base> scp` is the quick check.
4. **Nothing deleted has a reader.** Each must print nothing:
   - `git grep -nE "_open_turn|_run_ai_turn|_finish_if_over|_run_human_turn|human_action_handler|execute_action" HEAD -- src/server/modes/scp.py src/engine/scp_turn.py src/engine/scp.py src/engine/scp_actions.py tests/test_scp*.py tests/ai/scp`. Scope it to SCP's files: other turn managers have methods of these names (`hearthstone_turn.py:272`, `:685`; `minecraft_turn.py:107`);
   - `git grep -n "_scp_consecutive_timeouts" HEAD -- .claude .codex scripts prompts src frontend/src tests`;
   - `git grep -nwE "fast_track|staff_ids|contained_id|scp_red_tape|scp_clearance|scp_containment|scp_curiosity|scp_hazard|scp_skills|scp_bonus|scp_abilities|scp_status|scp_paperwork|scp_exhausted|scp_researched|scp_suppressed|scp_mood|scp_bound_to|scp_protocols|scp_public_tags|scp_sites|scp_anomalies|scp_contained|scp_personnel|scp_facilities|scp_mandates|scp_incidents|scp_assignment_slots|SCPSiteState|SCPIncident" HEAD -- src/server frontend/src`. At `2851400b8` its only hits are in `models.py` and `game.ts`;
   - `git grep -nE "scp_rules|active_id|\bsealed\b|\bmood\b|\bprotocol\b" HEAD -- src/server/models.py frontend/src/types/game.ts`. These names are too common to grep wider: `active_id` is a local name in the Pokémon code, `scp_rules.md` is a design document, and "protocol" is in a comment of `modes/mtg.py`;
   - `git grep -nE "request\.(fast_track|sealed|staff_ids|contained_id|active_id|mood|protocol|index|amount)\b" HEAD -- src`. `index` and `amount` are also fields of other models in both files, so this grep and `tsc` (item 5) are their proof.

   Then run the names of the third grep over `.claude .codex scripts prompts src tests`, and read each hit. These are allowed: `obj.state.scp_status`, `scp_hazard` and `scp_suppressed` as engine attributes or in prose (`src/engine/scp.py`, `src/ai/scp_adapter.py`, the SCP tests, and `.claude/commands/test-interceptors.md:101`, `:118-121`, which records a retired engine's bug). Any other hit stops that deletion; report it.
5. **The server imports, and the client types check.** `python3 -c "import src.server.main"` exits 0. `cd frontend && npx tsc --noEmit` exits 0, with `node_modules` linked to hd-bots' packages; do not commit the link. A client file that set a deleted request field would fail here.
6. **The property test.** `python3 -m pytest -q -p no:cacheprovider tests/test_scp_actions.py -s -k property` prints its counts: forks and digests each at least 4 times fewer than SCP-3's 4,311 and 10,603, at least 300 decision points, and every kind met enabled and refused. Its junit time in your full-suite run is under 30 s. Give its time run alone too.
7. **No new lint.** `ruff check --select F --output-format concise` on each edited Python file shows no finding that step 0's counts did not.
8. **suite_diff** (PLAN §2.1), with the base files the run's prompt names. The only allowed differences:
   - your new test ids, all passed;
   - the four deleted SCP ids of `tests/test_mode_adapter_dead_llm.py` (`--deleted` does not cover them; list them);
   - the ten recording ids, failed on purpose.

   Rerun any other differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky. Anything else is a defect.

## What must not change

- How either legacy bot chooses its own moves; the 48 legacy digests; CORE-2's `tests/ai/core/test_bench.py`; `scp_tournament.py`; `tests/test_scp_selfplay.py`; `tests/test_scp_balance.py`.
- `run_turn`, `begin_turn` and `finish_turn`, and the public signatures of `play_card`, `infiltrate`, `begin_run`, `advance`, `contain`, `activate_ability`, `gain_credits`, `draw_action`, `discard_to_max`, `setup_scp_game` and the `scp_actions` functions. A new parameter is keyword-only and has a default.
- What every move the engine offered before does. Only the moves it never offered are now refused.
- `client_fields`' fog rules and its existing keys, `threshold` among them. `legal` is the one new key.
- The other nine modes' states, apart from the deleted dead fields.

## Recordings

`tests/server/test_client_state_snapshots.py` compares each mode's client state, at every decision point of one seeded game, with `tests/fixtures/client_state/<mode>.json.gz`. This unit changes all ten.

1. After step 3, record SCP to scratch: `python3 -m tests.server.snapshot_recorder scp --out <scratch>/scp.<step>.json`. Record it again after steps 5, 6 and 7. After step 7, record all ten modes. Compare each whole recording with the step-0 one, every differing path grouped, not only the first.
2. Name each difference with its cause and its step. Expected, as a guess to check:
   - **Every mode, step 7:** the 18 `scp_*` keys gone from every card, and the 8 SCP keys gone from every state.
   - **SCP, step 3:** the bot's and the person's end-of-turn discards are now chosen, not random. The recorder sets `rng_seed`, so the game may run differently from the first turn that ends over the limit. The person's first turn may also read a different `phase` and `step`: `begin_turn` sets the action phase, and `_open_turn` set none.
   - **SCP, step 5:** the log holds both seats' lines, the bot's turn included, and turn lines. The old "ended turn" lines are gone.
   - **SCP, step 6:** `scp.legal` for the person.
   - **SCP:** no change in the decision points themselves, because the recorder now waits for the bot's turn.
3. Do not commit a recording. List the ten recording ids as changed on purpose. The wave's integration re-records each mode once, on the merged head (PLAN §4.2).

## Rules every wave-3 unit follows

- **Base.** The wave-3 base commit the coordinator names. Work in your own git worktree. In a sparse checkout, include `src tests scripts docs prompts frontend/src .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a base run (PLAN §4.2).
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Delete or edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder and no long-lived process. The legacy-digest script plays 48 games at about 0.01 s each; that is not a tournament.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **Deleting a path or a name.** First grep for it in the HEAD tree, so the sparse checkout hides nothing: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests ARCHITECTURE.md README.md`. A hit in a file you do not own stops that deletion, unless this brief names it as allowed. Report it.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, XML and recordings in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- The files changed, with the lines added and removed.
- Each proof: the command and the last lines of its output, with the base run beside the head run for every regression test.
- The step-0 probe table, filled in again at your head.
- The legacy-digest `diff` (empty), and the line count of both files.
- These, as built:
  - the decision-answer table;
  - the adapter's new methods and their signatures;
  - `to_action`'s mapping, the layer stopgap among it;
  - the shape of a `legal` entry;
  - the stand-in discard rule.
- The log: each template with one example line, the payload keys you added, and the icon keys you added for SCP-5.
- The property test: its counts and its time before and after, alone and in the suite.
- Every recording difference, per mode, with its cause and its step.
- Every test id added, deleted or changed in outcome, with the reason.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include these:
  - `/bot-game` still plays SCP through `run_turn`. There, the Insurgency's adapter still makes the Foundation's rez, and the discard is still random (`bot_game.py:655-657`, YGO-3's file this wave).
  - The puzzle loader treats a layer placed `new_cell` as a place-less play, which the engine now refuses, while `scp_actions` opens a cell for it (`puzzle_setup.py:365-366` against `scp_actions.py:262-263`). This is for SCP-6, which consumes the puzzles.
  - Whether `NEUTRALIZE_CHOOSER` should stay with the Foundation (SCP-3's open question).
