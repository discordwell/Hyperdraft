# SCP-3: SCP rules API: one list of legal actions, one apply, every choice a decision, the RNG on the state

Wave 2. Runs beside SCP-2, with no file in common. Needs SCP-1 (wave 1, merged). Later units that build on it:

- SCP-4 routes the server through `apply` and deletes the duplicate turn code.
- SCP-6 adds the port and the Foundation bot.
- SCP-5 adds the human's rez and discard prompts.
- SCP-7 adds the Insurgency bot.
- SCP-8 adds the human Insurgency and its break choices.

CORE-2 builds the ladder on SCP in this wave, beside you. Plan: `docs/draft-door/PLAN.md` §4.7 row SCP-3, §1.3, §1.7 row SCP. Brief written 2026-12-13. Line numbers are at `2ecfae5aa` (hd-bots with wave 1 merged). SCP-1 deleted about 20 lines of `scp.py`, so the line numbers in `games/scp.md` are stale. Use the ones here.

## Goal

The owner asked for a good non-LLM bot per game, built on how the game is played well. The bot core (PLAN §1) needs each game to answer three questions at every moment: who decides, what they may do, and why everything else is refused. It also needs one synchronous call that applies a choice. SCP has none of this today:

- Legality is found only by trying a verb.
- A whole run resolves inside one call, with its choices made by callbacks.
- The engine picks the end-of-turn discard and the breaker a sentry trashes.
- Every random choice reads the global `random`.

When this unit is done, a caller sees this:

- A caller can drive a whole SCP game with `scp_actions.start`, `decision`, `legal_actions` and `apply`, one decision at a time. A caller is a test, SCP-6's bot or SCP-4's server. It needs no turn-manager loop and no callback. There are five decision kinds:
  - `main`: the active seat's verbs.
  - `rez`: whether to rez a layer the run meets.
  - `break`: whether to break a rezzed layer.
  - `neutralize`: which breaker a sentry trashes.
  - `discard`: the end-of-turn hand limit.
- `legal_actions` lists every action of the seat that decides. It also lists the actions that seat cannot take now, each with the engine's reason. `apply` refuses anything else, gives a reason and changes nothing.
- A state with `rng_seed` set draws every random choice from `state._rng`. The same seed replays the same game, whatever the global `random`, the hash seed or the ids. A fork that `fork_for_seat` re-dealt draws from its own RNG.
- Contain can no longer score an anomaly twice, or score one the Insurgency freed into the discard. Advance can no longer add heat to a discarded anomaly. A player can meet the first of these: a double click on contain scores twice today.
- Nothing else a player meets changes in this wave. The server, the legacy bot and the tournament still call the old verbs. They get exactly the games they got before, and a digest proves it (Change step 0).

## Read first

- PLAN:
  - §1.3: the `GamePort`, the `Action` value, the decision kinds, and the fork and redeal tests.
  - §1.4 step 5: chance actions.
  - §1.7 row SCP.
  - §2.1: the proof rule, and why comparisons are id-free.
  - §4.2 and §4.3: the `src/ai/core` rows.
  - §4.6 row CORE-2.
  - §4.7 rows SCP-3 to SCP-8: who uses what you build.
  - §5: the row on id values and string hashing.
- `docs/draft-door/games/scp.md`:
  - §1.
  - §3.1: the reactive policies.
  - §3.2 item 10.
  - §4: "Information", "What the engine gives a bot" and "What it lacks".
  - §7 units 5 and 7.
- Wave-1 reports:
  - `wave-1/reports/CORE-1.md`: `fork`, `redeal_pools` (it reseeds `state._rng`), `renumber`, `game_ids`, `state_digest`.
  - `SCP-1.md`: the helpers it deleted from `scp.py`.
  - `SRV-1.md`: the recording.
  - `INTEGRATION.md`.
- Code at `2ecfae5aa`:
  - `src/engine/scp.py`:
    - `_player_defaults` `:70-88`.
    - `play_card` `:471-508`, `_install_anomaly` `:527-538` (an occupied or missing cell opens a new one at `:530-531`), `_install_layer` `:541-556` (no cell given means the last cell, `:553`).
    - `activate_ability` `:572-599`, `advance` `:605-623`, `contain` `:626-655`.
    - `_can_break` `:669-688`, `deal_damage` `:691-712` (global draw at `:707`).
    - `_resolve_subroutine` `:715-746`: neutralize at `:724-734` takes `operatives[0]` at `:730`; the sensor discard's global draw is at `:743`.
    - `infiltrate` `:749-806`: the AP spend at `:767-769`, the default rezzer and breaker at `:771-772`, the layer loop at `:778-801`, access at `:803-804`, the win check at `:805`.
    - `_access_central` `:833-862` (the HQ global draw at `:850`), `check_scp_win` `:935-965`.
    - `discard_to_max` `:1062-1073` (global draw at `:1069`), `setup_scp_game` `:1076-1113` (`rng = rng or random` at `:1084`).
  - `src/engine/scp_turn.py`: `run_turn` `:33-97` (start `:36-75`, handler `:77-81`, end `:83-96`), `_run_human_turn` `:99-115`, `execute_action` `:117-146`.
  - `src/engine/turn_state.py:125-132`: `_get_rng`. Read it, then do not call it (step 1).
  - `src/ai/core/fork.py`: `fork` `:87-88`, `fork_for_seat` `:91-94`, `redeal_pools` `:97-124` (it reseeds `state._rng` at `:124`), `game_ids` `:127`, `renumber` `:133`, `state_digest` `:182-199`.
  - `src/ai/core/port.py:20`: the decision kinds.
  - `src/ai/scp_adapter.py`: the legacy bot, its policies `:73-136`, and where it passes them into runs (about `:384-390`).
  - `scripts/play/scp_tournament.py:35-63`: how seeded games are played today.

## Files you own

`src/engine/scp.py`, `src/engine/scp_turn.py`, new `src/engine/scp_actions.py`, new `tests/test_scp_actions.py`.

This brief widens the plan's row. The row names discard and neutralize as decisions. This brief adds rez and break, the two choices inside a run, for four reasons:

- The core's decision kinds hold `rez` and `break` for SCP (`src/ai/core/port.py:20`, PLAN §1.7).
- SCP-5 must give the human a rez prompt during a bot's run, and SCP-8 must give break choices during the human's run.
- None of SCP-4, SCP-5, SCP-6 or SCP-8 owns `src/engine/scp.py`. The next unit that does is SCP-10, and it changes cards.
- A run that stops at a layer is the same machinery as a run that stops for a sentry's target.

## Do not touch

- `src/server/**`. `modes/scp.py` is SCP-2's this wave and SCP-4's next.
- `src/ai/**`. `scp_adapter.py` is the legacy bot. `src/ai/core/*` belongs to CORE-2 and T2. `src/ai/scp/registry.py` is CORE-2's.
- `src/cards/scp/**` (SCP-10) and `scripts/play/scp_tournament.py`.
- The existing `tests/test_scp*.py` files and `tests/server/*`.
- `src/engine/{types,game,turn,turn_state,mode_adapter}.py`. Other units own them, or no unit edits them.
- The frontend.

If an existing SCP test changes outcome, that is a parity defect in your change. Fix it in your files. Do not edit the test.

## Data shapes

Write these first.

```python
# src/engine/scp_actions.py: imports only from src.engine (no src.ai, no src.server)
MAIN, REZ, BREAK, NEUTRALIZE, DISCARD = "main", "rez", "break", "neutralize", "discard"

@dataclass(frozen=True)
class SCPDecision:
    seat: str                   # player id
    kind: str                   # one of the five kinds above

@dataclass(frozen=True)
class SCPAction:
    seat: str
    kind: str                   # main: gain draw play advance contain activate infiltrate end_turn
                                # rez: rez decline · break: break decline · neutralize: neutralize · discard: discard
    card: Optional[str] = None  # object id: the hand card, anomaly, installed card, layer, operative or card to discard
    place: Optional[tuple] = None   # ("new",) | ("cell", <int>) | ("central", "hq" | "research" | "archives")
    disabled_reason: Optional[str] = None
    # properties: id, a stable string built from kind, card and place; label, at most 6 words and no ids
```

`place` uses the tuples `infiltrate` and `_install_layer` already take (`("cell", id)`, `("central", name)`). SCP-6 maps these values onto the core's `Action`, `Decision` and `Result`:

- The kinds `main`, `rez` and `break` map to themselves.
- `neutralize` maps to `target`, and `discard` maps to `choice`.

The engine never imports the core.

Pending state lives in the per-player records of `state.scp_state`. It is plain JSON values, so forks, `renumber` and the digest see it. It is never kept in module globals or closures:

- **The run.** While a run is in progress, the runner's record holds `"run"`:

  ```python
  {
      "target": [...],
      "layers": [<the layer ids, a snapshot taken at the start of the run>],
      "at": <index>,
      "pending": "rez" | "break" | "neutralize" | None,
      "rezzed": bool,
      "broken": bool,
      "ended": bool,
  }
  ```

- **The discard.** While the active seat discards down to its limit, its record holds `"ending_turn": True`.

Both keys are removed (`pop`) when they are done. Neither key goes in `_player_defaults`, because `ensure_scp_state` copies every default into every record (`:98-99`). So a game that never uses the new path holds exactly the records it holds today.

## Change

Do the steps in this order, and commit after each one.

0. **Before any edit, record the legacy digest.** Write `<scratch>/legacy_digests.py`. Do not commit it, and do not let it import `scp_actions`.
   1. For each of the 24 deck pairings (`SCP_FOUNDATION_DECKS` × `SCP_INSURGENCY_DECKS`) and seeds 1 and 2, play a game the way `scp_tournament.py:35-63` does: the global `random.seed(seed)`, `rng=random.Random(seed)`, medium bots behind `DispatchSCPAIAdapter`, and a turn cap of 200.
   2. After every `run_turn`, hash these values, all passed through `src.ai.core.fork.renumber(value, game_ids(game))`:
      - every zone, by its key with player ids replaced by the seat index, as its card names in order;
      - each player's `scp_state` record;
      - every object's `scp_*` attributes, sorted by name;
      - the event type names that `run_turn` returned.
   3. Print one line per game: the pairing, the seed, the turn count, the win reason and a sha256 of that game's per-turn hashes.

   Run the script at the base into `legacy.base.txt`. Every later step ends by running it again into `legacy.after.txt`. `diff` must print nothing.
1. **The RNG on the state** (`scp.py`). Add `game_rng(state)`. It returns:
   1. `state._rng` when it is set: a seeded state, or a fork that `redeal_pools` re-dealt (`src/ai/core/fork.py:124`);
   2. otherwise, when `state.rng_seed` is not None, a new `random.Random(state.rng_seed)`, stored as `state._rng`;
   3. otherwise the `random` module itself, stored nowhere.

   Route the five global draws through it:
   - `deal_damage` (`:707`);
   - the sensor discard in `_resolve_subroutine` (`:743`);
   - the HQ trash in `_access_central` (`:850`);
   - `discard_to_max` (`:1069`);
   - the deck shuffle in `setup_scp_game` (`:1084`), as `rng = rng or game_rng(game.state)`. A caller's `rng` still wins.

   Why the third branch: every caller today seeds only the global `random` and sets no `rng_seed`. That covers the server, `scp_tournament.py`, `test_scp_selfplay.py`, `test_scp_balance.py` and `test_scp_server.py`. With the third branch, their games stay exactly as they are, which step 0 proves. `turn_state._get_rng` makes a fresh unseeded `Random` instead. That would turn every one of those seeded tests into an unseeded one, so do not call it.

   Probed at `2ecfae5aa`: two medium-bot games from one seed (Site-19 Containment against Black Queen Cell, seed 4), with the global `random` reseeded before one of them, ended differently: Containment 6 and Liberation 6 at turn 19, against Containment 8 and Liberation 0 at turn 21. In-game choices read the global stream. Reproduce it the same way before the edit. Legacy digests identical.
2. **Advance and contain only an anomaly that sits in a cell.** `advance` (`:605-623`) and `contain` (`:626-655`) refuse an anomaly that is not the occupant of one of the player's cells, with "Anomaly is not in a cell". Today `contain` checks only the role, the controller and the heat (`:631-636`). `advance` checks the role, the controller and the status `advancing` (`:610-613`), and a freed anomaly keeps that status in the discard (`_free_anomaly`, `:872-894`, never changes it). Probed at `2ecfae5aa`, each from a fresh game set up as `scp_tournament.py` does, with the Foundation given 50 AP and 50 Funding and the Insurgency 5 AP:
   - Play a real anomaly from hand, advance it to its threshold, contain it, contain it again. The second contain is accepted and scores its Value again: points 2 → 4.
   - Play a real anomaly, advance it to its threshold, run its cell with `infiltrate` (the anomaly is freed into the discard), contain it. The contain is accepted: points 0 → 1.
   - Play a real anomaly, run its cell at heat 0, advance it. The advance is accepted, spends 1 Funding and puts heat 1 on a card in the discard.

   Write the regression tests (Proofs 2a) first, and show them failing at the base. The legacy bot advances and contains only cell occupants (`scp_adapter.py:166-178`), so the legacy digests stay identical. The server calls these same verbs (`scp_turn.py:131-134`), so the double contain is fixed for players at once.
3. **Take the choices out of the engine** (`scp.py`). The run becomes resumable, and the legacy `infiltrate` becomes one driver of it.
   - `begin_run(game, runner, target) -> (ok, reason, events)` does what `infiltrate` does before its loop (`:759-776`): the checks, the AP spend and the `SCP_INFILTRATE` event. It then writes the `run` record and calls `_advance_run`.
   - `_advance_run(game) -> events` walks the layers in the order of `infiltrate`'s loop (`:778-801`) and stops at the first point that needs a decision:
     - An unrezzed layer the Foundation can pay for stops at `rez`, decided by the Foundation.
     - An unrezzed layer the Foundation cannot pay for passes unrezzed. Today the rezzer is asked even then and its answer is dropped (`:785-787`).
     - A rezzed layer that `_can_break` (`:669-688`) says the runner can break stops at `break`, decided by the runner.
     - A rezzed layer the runner cannot break fires.
     - A firing `neutralize` subroutine with 2 or more operatives in the rig stops at `neutralize`, decided by the seat `NEUTRALIZE_CHOOSER`. That is a module constant, by default `FOUNDATION` (see Questions in the report). With 1 operative the subroutine trashes it. With none it deals 1 damage (`:724-734`).
     - After each layer, the walk emits `SCP_LAYER_ENCOUNTER` (`:800-801`).
     - After the last layer: access, unless the run ended (`:803-804`); then `check_scp_win` (`:805`); then the `run` key is removed.
   - `run_decision(state) -> (seat, kind, layer_id) | None` names the pending stop.
   - `answer_run(game, choice) -> events` answers the stop and calls `_advance_run`. `choice` is `True` or `False` at `rez` and `break`, and an operative id at `neutralize`.
   - `infiltrate(game, runner, target, *, rez_policy=None, break_policy=None)` keeps its signature and its defaults (`:749-772`). Its body becomes `begin_run`, then an answer to each stop from the policies, with the events concatenated in order:
     - rez: `rez_policy(fr, layer)`;
     - break: `break_policy(ir, layer, True, cost)`;
     - neutralize: the oldest operative, `operatives[0]`, as at `:730`.

     The events, their order and the state come out the same as today.
   - `discard_card(game, player, card_id) -> events` is public and moves one card from hand to the discard. `discard_to_max(game, player)` keeps its random behavior for its two callers (`scp_turn.py:85`, `modes/scp.py:182`).

   Legacy digests identical. `pytest -q tests/test_scp*.py` green.
4. **Turn start and end as synchronous steps** (`scp_turn.py`). Split `run_turn` (`:33-97`) into two methods:
   - `begin_turn(player_id=None) -> list[Event]` holds `:36-75`: the active player, the turn number, the phases, the AP reset, the turn-start assets, `TURN_START`, the draw and `PHASE_START`.
   - `finish_turn(player_id) -> list[Event]` holds `:83-96`: `discard_to_max`, `check_scp_win`, `TURN_END`, the priority and the next index.

   `run_turn` becomes `begin_turn`, then the AI or human handler (`:77-81`, unchanged), then `finish_turn`. Leave `human_action_handler`, `_run_human_turn` and `execute_action` (`:99-146`) as they are. SCP-4 deletes the dead human path and routes the server. Legacy digests identical. The `[scp]` recording test unchanged.
5. **The API** (`scp_actions.py`, new).
   - **`start(game)`** begins the first seat's turn (`tm.begin_turn(tm.turn_order[0])`) on a game that `setup_scp_game` built. It refuses a game that has already started.
   - **`decision(game) -> SCPDecision | None`** returns, in this order:
     1. None when the game is over;
     2. a pending run's stop;
     3. `discard` while the active seat holds `ending_turn` and its hand is over its limit (`max_hand` or `MAX_HAND`, read as `discard_to_max` reads it at `:1067`);
     4. otherwise `main` for the active seat.
   - **`legal_actions(game, seat) -> list[SCPAction]`** is empty for a seat that is not deciding. It lists the following actions. Every disabled reason is the exact string the engine's verb returns for that case (`scp.py:459, 466, 483, 485, 590, 592, 615, 617, 636, 638, 768`).
     - At `main`:
       - gain and draw: always listed; disabled with "No actions left" at 0 AP.
       - play, for each hand card. An anomaly gets one action per `place`: `("new",)` and every cell with no anomaly. A layer gets one per `place`: `("new",)`, every cell and every central. Other kinds get no `place`. Disabled with "No actions left" or "Insufficient credits".
       - advance and contain, for each anomaly in the player's cells. Advance is disabled at 0 AP or 0 credits. Contain is disabled with "Not enough advancement to contain" below threshold and with "No actions left" at 0 AP.
       - activate, for each own installed card with an ability (`:584-592`).
       - infiltrate (the Insurgency), for every existing cell and the three centrals. Disabled at 0 AP.
       - end_turn.
     - At `rez`: rez and decline.
     - At `break`: break, with its Cell cost in the label, and decline.
     - At `neutralize`: one action per operative in the rig.
     - At `discard`: one action per card in hand.
   - **`apply(game, action) -> (ok, reason, events)`**
     - It refuses, and changes nothing, any action that is not an enabled member of `legal_actions(game, action.seat)`. A listed disabled action is refused with its `disabled_reason`. Anything else is refused with a short reason, such as "Not your decision", "Card not in hand" or "No such cell".
     - It sends an enabled action to the engine:
       - the verbs of `scp.py`. `play_card` gets `cell_id` for a cell. A layer placed `("new",)` opens a new cell first. A central goes as `target=("central", name)`.
       - `begin_run` and `answer_run`.
       - `discard_card`.
     - `end_turn` sets `ending_turn`. Once the hand is within the limit, either at once or after the last `discard`, `apply` runs `tm.finish_turn(seat)`. Then, unless the game is over, it runs `tm.begin_turn(<the other seat>)`.
   - **`state_facts(game) -> dict`** returns everything SCP keeps that `src.ai.core.fork.state_digest` does not read: each player's `scp_state` record in seat order, and every object's `scp_*` attributes by zone, as plain JSON values (tuples as lists). An SCP digest is the sha256 of `[state_digest(game), renumber(state_facts(game), game_ids(game))]` in canonical JSON. The tests use it, and SCP-6 can too (see Open items).
6. **Tests** in `tests/test_scp_actions.py`: see Proofs.

## Open items the planner gave this unit

Reproduce each one before you change anything.

- **PLAN §3.1, row SCP: "a card leaves the hand at random at end of turn → SCP-3, SCP-5".** Reproduce: in a seeded game, a seat ends its turn with 6 cards and a limit of 5, and `discard_to_max` (`scp.py:1062-1073`) removes one at random. This unit makes it the `discard` decision of the API. The server keeps calling `discard_to_max` until SCP-4 and SCP-5 give the human the choice.
- **Found while writing this brief: contain scores twice, contain scores a freed anomaly, advance accepts a discarded anomaly.** Reproduce with the probes named in step 2, then fix as step 2 says.
- **Found while writing this brief: `src.ai.core.fork.state_digest` reads no SCP state.** Probed: a Gain, which takes credits 5 → 7, leaves the digest equal. The digest also misses AP, heat, cells, rez state and the win counters. The fix in `src/ai/core` is not this unit's: CORE-2 and T2 own those files this wave. `state_facts` is the SCP side of it. Name the finding in your report, so the coordinator can pass it to CORE-2 (its SCP replay check) and SCP-6.
- **The fork cost.** Probed at `2ecfae5aa`: `fork` of a medium-bot SCP game at turn 8 costs 4.1 ms (median of 5; 82 objects, 30 interceptors). PLAN §1.3 allows 15 ms.

## Proofs

1. **Legacy digests.** `diff legacy.base.txt legacy.after.txt` prints nothing. Both files have 48 lines.
2. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_scp_actions.py` passes, with at least these tests:
   1. **Regressions.** A second contain is refused. A contain of a freed anomaly in the discard is refused. An advance of that anomaly is refused. Each one fails at the base: use PLAN §4.2's form on `src/engine/scp.py` and keep the test file.
   2. **Each decision, on a built position.**
      - rez: accepted (the layer is rezzed and the Funding paid), declined (the layer passes) and unaffordable (no `rez` stop; the layer passes).
      - break: accepted (Cells paid, the run goes on), declined (the subroutine fires) and unbreakable (no stop; it fires).
      - neutralize with 2 operatives: the chosen one goes to the discard and the other stays. With 1 operative there is no stop. With none, 1 damage.
      - discard: 7 cards with a limit of 5 give two `discard` decisions, and each chosen card goes. Then the other seat's `main` follows, with 4 AP and one more card in hand. Site-19 Command's limit is 6.
      - `end_turn` is refused while a run is pending.
   3. **Parity of the legacy driver.** On three fixed positions, `infiltrate` with given policies gives the same events and the same `state_facts` as `begin_run` answered by hand with the same answers.
   4. **Property.** At least 300 decision points across at least 8 seeded games, rotating through the 24 pairings, played by a seeded random-legal policy. At every decision point:
      - exactly one seat has a non-empty list, and it holds at least one enabled action, so the game cannot lock;
      - each enabled action applied to `fork(game)` returns ok;
      - each listed disabled action applied to the game returns exactly its reason and leaves the SCP digest unchanged;
      - 20 sampled actions that are not listed are each refused with a non-empty reason, and the digest stays unchanged. Draw them from these near misses:
        - the wrong seat;
        - a card not in hand, or an opponent's card;
        - an anomaly placed into an occupied cell;
        - a cell id that does not exist;
        - a central with a bad name;
        - advance or contain on a contained, discarded or opponent's object;
        - rez, break or neutralize with no pending stop, or naming the wrong card;
        - discard with no pending discard;
        - end_turn during a pending stop.

      Over the whole run, every action kind is met at least once enabled and at least once refused. The test prints its counts, and it runs in under 60 s here.
   5. **Replay.** Run two subprocesses with `PYTHONHASHSEED` 1 and 2, the global `random` seeded differently in each, the same `rng_seed` and the same policy seed. Each plays 10 games through `apply`, to the end or to 400 decisions. The two lists of per-decision SCP digests are equal. A different `rng_seed` gives a different list, so the test can fail.
   6. **Fork.** Take a seeded game (with `rng_seed` set) and `fork` it at turns 4, 8 and 12.
      - Stepping the fork two turns through `apply` leaves the original's SCP digest unchanged and changes the fork's.
      - No object, zone, player record or `run` dict of the fork is the original's (an identity check).
      - A fork taken while a `rez` stop is pending is answered without touching the original.
      - The fork times are printed: at most 15 ms at turn 8 (PLAN §1.3).

      A live server session is SCP-6's case (`tests/ai/scp/test_fork.py`), not this unit's.
   7. **RNG.**
      - With `rng_seed` set, reseeding the global `random` between two games of one seed changes nothing.
      - With no `rng_seed` and no `_rng`, two games under one global seed match, as they do today.
      - `src.ai.core.fork.redeal_pools` on a fork sets `state._rng`, and `game_rng` returns it.
   8. **Imports.** An `ast` check finds that `src/engine/scp_actions.py` imports nothing under `src.ai` or `src.server`.
3. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_scp.py tests/test_scp_cards.py tests/test_scp_selfplay.py tests/test_scp_balance.py tests/test_scp_server.py tests/server/test_client_state_snapshots.py` passes, and no test changes outcome. The `[scp]` recording passes. If it differs, record into scratch (see Recordings). A difference is allowed only when it comes from the seeded SCP RNG replacing the global stream: the recorder sets `state.rng_seed` (`tests/server/snapshot_recorder.py:256`). Name it. Any other difference is a parity defect to fix.
4. `git grep -nE "random\.(choice|shuffle|randint|random|sample|randrange)\(" -- src/engine/scp.py src/engine/scp_turn.py src/engine/scp_actions.py` prints nothing. Every draw goes through `game_rng(...)`.
5. `python3 -c "import src.server.main"` exits 0.
6. suite_diff: the only new ids come from `tests/test_scp_actions.py`, and no id changes outcome.

## What must not change

- Every game of every caller that does not use the new API: the legacy digests, every existing SCP test, the server, the payload (`public_board` and `client_fields`) and the legacy bot.
- The public signatures:
  - in `scp.py`: `setup_scp_game`, `infiltrate`, `discard_to_max`, `deal_damage`, `play_card`, `advance`, `contain`, `activate_ability`, `gain_credits` and `draw_action`;
  - on `SCPTurnManager`: `run_turn`, `execute_action`, `set_ai_handler` and `set_ai_player`.

  In this wave they are called by:
  - CORE-2's new `src/ai/scp/registry.py`, built beside you;
  - PUZ-scp's new `tests/ai/scp/puzzle_setup.py`, which calls the verbs directly on a fork to list legal actions;
  - the legacy bot and the cards (`src/cards/scp/foundation.py:62, 73, 125, 135` call `deal_damage`);
  - the server and the tournament.

  A new parameter is keyword-only and has a default.
- The record keys today's code writes. The two new keys exist only while they are in use.

## Recordings

A deliberate change to how SCP plays or to what the server sends changes `tests/fixtures/client_state/scp.json.gz`. This unit means to change neither. If `[scp]` differs at your head:

1. Record into your scratch folder (`python3 -m tests.server.snapshot_recorder scp --out <file>`), and diff against a recording made at the base.
2. Name each difference with its cause, as Proof 3 says.
3. List `tests.server.test_client_state_snapshots::test_client_state_matches_recording[scp]` as changed on purpose.

Never run `--write`, and never commit a fixture. The wave's integration re-records once, on the merged head (PLAN §4.2). SCP-2 changes this recording in the same wave, on purpose, by adding a key.

Seeded SCP games draw from `state._rng` after this unit. Say so in your report: a result that CORE-2 records at its own head from a seeded SCP game can differ after the merge.

## Rules every wave-2 unit follows

- **Base.** The wave-2 base commit the coordinator names. Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md`. This unit needs `src`, `tests` and `scripts`, all in that list.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-2 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once, because parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <files>` only to restore files after a base run (PLAN §4.2).
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Delete or edit the real source.
- **Machine.** This Mac is shared and loaded.
  - While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff.
  - Start no tournament, no ladder and no long-lived process. Step 0's 48 games take a few seconds (SCP costs about 0.01 s a game, `tests.md §3`). That is not a tournament.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs with PLAN §4.2's form:
  1. Reverse only your source change: `git diff <base>..HEAD -- <source files> | git apply -R`.
  2. Run the test.
  3. Restore with `git checkout -- <those files>`.

  `PYTHONPATH=<hd-bots>` does not run the base, because `pytest.ini`'s `pythonpath = .` imports your worktree's code.
- **Deleting a path or a name.** First grep for the path, its basename and the names it defines, in the HEAD tree, so the sparse checkout hides nothing: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`. A hit in a file you do not own stops that deletion. Report it. This unit deletes no path.
- **suite_diff** (PLAN §2.1). The run's prompt gives you the wave base's `base.xml` and `base_direct.txt`.
  1. At your head, run the two commands at the top of `scripts/safety/suite_diff.py` into `after.xml` and `after_direct.txt`, outside the repository.
  2. Run `python3 scripts/safety/suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt`.
  3. Rerun each differing test id twice at the base and twice at your head. One whose outcome changes between runs of one commit is flaky: list it, and it does not count.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, XML and recordings in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each.
- The files changed, with the lines added and removed.
- Each proof: the command and the last lines of its output.
- The legacy-digest `diff`, which is empty, and the 48 lines of `legacy.base.txt`.
- The base failure of each regression test: the command and its failing lines.
- The property test's counts: decision points, actions applied, refusals and each kind met. Also its run time.
- The fork times at turns 4, 8 and 12.
- The API as built: each signature in `scp_actions.py`, and the new functions in `scp.py` and `scp_turn.py`. SCP-4, SCP-5 and SCP-6 build on it.
- The `[scp]` recording result, and any named difference.
- Every test id added or changed in outcome, with its reason.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include the `state_digest` finding, for CORE-2 and SCP-6.
