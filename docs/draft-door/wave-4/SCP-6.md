# SCP-6: The SCP port, the Foundation bot on the planner, and a digest that tells the seats apart

Wave 4. Needs SCP-3 (wave 2, the rules API), PUZ-scp (wave 2, the puzzle file), CORE-3 (wave 3, the planner, the evaluation and `GamePort.facts`) and SCP-4 (wave 3, the engine refuses what it does not offer, and the legacy bot's seams), all merged. Later units that build on it: SCP-7 (wave 5: the Insurgency bot, the Insurgency's redeal and the bar for both seats, on this unit's port, evaluation and registry), SCP-5 (wave 5, the client) and SCP-8 (wave 6: the swap, which seats this bot in the server). Every later port on the shared `Game` inherits step 1's digest. Plan: `docs/draft-door/PLAN.md` §4.7 row SCP-6, and §4.10 items 1, 14, 15, 17 and 18. Brief written 2026-12-13. Every line number below was read at `aeefe21f6` (wave 3 merged on `hd-bots`).

## Goal

The owner asked for a good non-LLM bot per game, built on how the game is played well. SCP's bot today is a list of rules with no lookahead (`scp.md` §3.1). As the Foundation it puts every anomaly into a new naked cell, keeps no Funding for rezzes, plays Containment Sweep at Total Breach 3 and fires Enhanced Interrogation at exposure 0 (`scp.md` §3.2 items 1-5). Its hard tier fails 3 of the puzzle file's 9 Foundation positions: the walled cell, Recovery with no anomaly in the discard, and walling HQ (`wave-2/reports/PUZ-scp.md:186-199`). This unit gives SCP its `GamePort` and builds the Foundation bot on CORE-3's planner. It puts the new bot, random-legal play and the legacy bot on one ladder. It also fixes four faults wave 3 found in the files it owns.

What a caller sees when it is done:

- **`src/ai/scp/port.py`: SCP's `GamePort`.** It covers `decision`, `legal`, `apply`, `view`, `outcome`, `known_lists`, `redeal` and `facts`, over `scp_actions`. Its `apply` is `scp_actions.apply`: the same rules the server calls. `redeal` deals everything hidden from the Foundation. For the Insurgency seat it refuses with a message that names SCP-7.
- **`src/ai/scp/bot.py`: the Foundation bot.** Its turn is a CORE-3 plan over the whole turn, scored by an SCP evaluation minus the Insurgency's best reply. That reply is computed exactly from the public rig, Cells and walls (PLAN §1.7). The bot decides its own rez and its own neutralize target, with an exact solver over the rest of the run. Its end-of-turn discard is `planner.choose`. At Hard it passes all 9 Foundation positions of `tests/ai/scp/puzzles.yaml`. No player meets it yet: the server seats it in SCP-8.
- **The ladder has SCP's first new rungs.** `random` is random-legal on both seats. `regular` and `hard` play the new Foundation bot and, until SCP-7, legacy hard as the Insurgency. A game in which every seat is legacy plays exactly as today.
- **`state_digest` tells the seats apart.** Today a card of seat 0 and the same card of seat 1 on the shared battlefield give one digest, and so do positions that differ only in who controls a card (§4.10 item 1). The digest now reads each card's owner and controller. The planner merges positions by this digest, so every port inherits the fix.
- **SCP's digest names the active seat.** `tests/test_scp_actions.py`'s `scp_digest` renumbers SCP's facts in a walk of its own, so `active_player` reads `#1` for either seat. It becomes `state_digest(game, port.facts(game))`.
- **SCP's random steps never follow the global `random` once the game's RNG exists.** Today, on a state with neither `_rng` nor `rng_seed`, `scp.game_rng` returns the global module (§4.10 item 17). It now returns `turn_state._get_rng(state)`, as the shared engine does.
- **The puzzle loader can open a new cell with a layer again.** Since SCP-4 the engine refuses a layer played with no place, and the loader still sends `new_cell` that way (§4.10 item 14). Five Foundation positions lose a legal action this way (step 0).
- **`ARCHITECTURE.md` says what is true.** Two of its SCP sentences are stale (§4.10 item 18).

What does not change:

- How either legacy bot chooses.
- Every game whose state has `rng_seed` set. That covers the ladder's games, the recorder's, PLAY-1's walk, and the API's property and replay tests.
- The server and the client.
- The puzzle file's positions and expectations.
- The `scp_actions` API.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md` (lines 97-103, the SCP section).
- PLAN:
  - §1.2 (the package layout);
  - §1.3 (the port, `facts`, `redeal`, and the fork and redeal tests every port adds);
  - §1.4 (the search and the budgets);
  - §1.5 (the evaluation);
  - §1.7 row SCP;
  - §1.10 (the bar; this unit meets its item 4 for the Foundation positions);
  - §2.1 (the proof rule);
  - §4.2 ("Machine", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "Puzzle files move with the change", "New test files");
  - §4.3 rows `src/ai/core/*`, `src/ai/scp/*`, `ARCHITECTURE.md` and `src/engine/turn.py, turn_state.py`;
  - §4.7 rows SCP-6 to SCP-8;
  - §4.10 items 1-3 and 14-18;
  - §5, the rows on fork cost, search worlds and redeal cost.
- `docs/draft-door/games/scp.md`:
  - §2, how the game is played well (lines 21-80). The bot's evaluation and its threat come from §2.1 and §2.2.
  - §3.1 and §3.2, the legacy bot and its mistakes (lines 84-122);
  - §4, a bot for this game (lines 131-152);
  - §7 units 9 and 10 (lines 221-222).

  Its line numbers into the code are stale; use this brief's.
- `docs/draft-door/games/scp.play.md`: the bot's blunders (lines 103-114).
- `docs/draft-door/wave-2/PUZ-schema.md`:
  - "The normalized action" (lines 121-123);
  - "How a bot passes a position" (lines 125-127);
  - "How a consuming bot unit uses the file" (lines 211-215).
- `docs/draft-door/wave-2/reports/PUZ-scp.md`:
  - "How the loader reads SCP" (lines 28-45);
  - "Today's legacy bot on these positions" (lines 186-199);
  - the AP cuts (lines 201-213).
- Wave-3 reports:
  - `reports/SCP-4.md`, whole: the refusals, the seams `act`, `rez_policy`, `neutralize` and `discard`, and the server's decision-answer table, which your ladder driver copies.
  - `reports/CORE-3.md`, whole: "The shapes as built", the Duel fixture as the model of a port and a registry, "Breaks met", and "Choices the brief left open". It records that replays match by `Action.id` and that the Duel cannot separate Hard from Regular.
  - `reports/ENG-RNG.md:210`.
  - `reports/INTEGRATION.md`: lines 160-163, 402-406, 412-414 and 476.
- Wave-2 reports: `reports/SCP-3.md`, "The API as built" (lines 244-314) and "Questions" (lines 327-329); `reports/CORE-2.md`, "The registry contract as built" (lines 48-70).
- The code at `aeefe21f6`:
  - `src/ai/core/fork.py`, whole (320 lines): `state_digest` `:228-262`, `_card` `:269-273`, `redeal_pools` `:114-143`.
  - `src/ai/core/port.py`, whole (140 lines).
  - `src/ai/core/planner.py`: the docstring `:1-63` and `PlannerBot` `:324-383`.
  - `src/ai/core/bench.py`: the docstring `:1-72`, `RandomLegal` `:133-146`, `play_port` `:153-179` and `_play_one` `:235-258`.
  - `src/ai/core/budget.py`, `evaluate.py` and `seeds.py`, whole.
  - `tests/ai/core/duel.py`: `DuelPort` `:212-294`, `planner` `:320`, `Match` and `DuelRegistry` `:325-` to the end. It is the model of a port, a planner factory and a registry.
  - `tests/ai/core/conftest.py` (the `table` fixture) and `tests/ai/core/test_digest_facts.py`.
  - `src/ai/scp/registry.py`, whole (157 lines).
  - `src/engine/scp_actions.py`, whole (353 lines): `SCPAction` `:47-67`, `decision` `:109-120`, `legal_actions` `:123-134`, `start` `:225-230`, `apply` `:233-247`, `state_facts` `:331-345`.
  - `src/engine/scp.py`:
    - `game_rng` `:300-314`, and its callers `:771`, `:823`, `:1060`, `:1290` and `:1305`;
    - `_layer_stack` `:725-730`, `_can_break` `:733-752`, `_operatives` `:779-783`, `_rez_cost` `:791-792`;
    - `NEUTRALIZE_CHOOSER` `:838`, `begin_run` `:864-885`, `_advance_run` `:888-914`, `run_decision` `:941-949`, `answer_run` `:952-986`;
    - `infiltrate` `:989-1016` (its neutralize takes the oldest breaker, `:1014`);
    - `_foundation_reachable_containment` `:1126`, `card_hidden_from` `:1181`, `public_board` `:1189`;
    - `discard_to_max` `:1284-1294`.
  - `src/engine/turn_state.py:125-138` (`_get_rng`).
  - `src/ai/scp_adapter.py`: `foundation_rez_policy` `:79-114`, `insurgency_break_policy` `:117-142`, and `SCPAIAdapter` `:145-199` (`take_turn`, `act`, `rez_policy`, `neutralize`, `discard`).
  - `src/server/modes/scp.py`: `_answer` `:151-164`, `_answer_pending` `:167-175`, `_bot_actions` `:208-222` and `_end_turn` `:225-233`. They are how the server answers each seat's decisions. Your ladder driver does the same without asyncio.
  - `tests/ai/scp/puzzle_setup.py`: `build` `:80-118`, `_call` `:357-378`, `_landed` `:381-392`, `legal_now` `:410-412`, `matches` `:450-478` and `seat_view` `:489-520`.
  - `tests/ai/scp/puzzles.yaml`: the 9 Foundation (`seat: p1`) positions, `:174-432`.
  - `tests/test_scp_actions.py`: `new_game` `:39-53`, `run_position` `:99-129`, `scp_digest` `:138-140`, the property test `:460-522`, and the RNG tests `:620-660`.
  - `tests/test_scp_server_turns.py`: `new_session` `:39-50`, the log test `:296-368` (its hidden-name check `:357-365`) and the `legal` walk `:371-399`.
  - `tests/server/snapshot_recorder.py:180-190`: the recorder sets `rng_seed` before setup.

## Files you own

- `src/ai/scp/*`: `registry.py`, `__init__.py`, and new `port.py`, `features.py`, `weights.json` and `bot.py`. Add `plans.py` only if a scripted line earns its place (step 5).
- `src/ai/core/fork.py`: `state_digest` and `_card` only (step 1).
- New `tests/ai/core/test_digest_seats.py`.
- `src/engine/scp.py`: `game_rng` only (step 2).
- `tests/test_scp_actions.py`: `scp_digest` (`:138-140`), the two RNG tests at `:645-660`, and new tests in the same file.
- `tests/test_scp_server_turns.py`: `new_session` (`:39-50`) and the hidden-name check (`:357-365`) only (step 2).
- `tests/ai/scp/puzzle_setup.py` (step 3).
- New test files under `tests/ai/scp/`. Suggested: `test_loader.py`, `test_port.py`, `test_fork.py`, `test_redeal.py`, `test_bot.py`, `test_bot_puzzles.py` and `test_registry.py`. The folder has an `__init__.py`, so these names do not clash with `tests/ai/core/`'s.
- `ARCHITECTURE.md`: the two stale SCP sentences, now at lines 101 and 103 (the plan says 103 and 105; see "Scope against the plan's row"), and the stale Hearthstone sentence at line 79, which the wave-4 checker added (step 8): this unit is the file's one owner this wave.
- Your report: `docs/draft-door/wave-4/reports/SCP-6.md`.

## Scope against the plan's row

- **`ARCHITECTURE.md` lines 101 and 103, not 103 and 105.** The plan's numbers are SCP-4's, read before the wave-3 merge. At `aeefe21f6` the rez-policy sentence ("the server supplies the bot Foundation's rez policy on a human-Insurgency run") is on line 101. `_serialize_scp_state` is on line 103. The content is the same.
- **`tests/test_scp_server_turns.py`, which the row does not name.** Step 2's `game_rng` change flips two of its tests: `test_the_bots_turn_is_logged_a_line_per_action_and_per_run_step` and `test_legal_lists_the_persons_offered_actions_and_each_request_sends_its_action`. Both play a server session that has no `rng_seed`, so their deal reads the global stream. The brief writer probed it: with `game_rng` drawing from `_get_rng`, both fail. With `new_session` setting `rng_seed = seed` before `setup_game`, as the recorder does, all 10 tests in the file pass, both before and after the change. The log test also fails on a false positive in a new deal. A hidden Saboteur's name is found inside "Insurgency installed Veteran Saboteur". Both are real cards (`src/cards/scp/insurgency.py:120`, `:123`). No other wave-4 unit owns this file.
- **`tests/test_scp_actions.py` beyond `scp_digest`.** `test_without_rng_seed_one_global_seed_still_replays` asserts the old fallback (`:648`: `scp.game_rng(g.state) is random`). The row's own change makes that assertion false.
- **New test files under `tests/ai/scp/`.** The row names only `puzzle_setup.py`. A port needs its fork and redeal tests (PLAN §1.3), and a bot needs its puzzle run. These are new files of the SCP track, and no other wave-4 unit writes there.
- **The registry plays mixed matches.** The row says "registry". A ladder game between the new Foundation bot and the legacy Insurgency needs a driver that asks each seat through its own interface: a port bot through `decide`, a legacy bot through SCP-4's seams. Without it, the bot's only opponent on the ladder is random-legal. SCP-7 then needs the driver for the bar in both seats. It is about 60 lines and mirrors the server's (`modes/scp.py:151-233`).
- **The owner and the controller are written as seat indexes, not renumbered ids.** The plan says "renumbered by the id rule". On a state where a lone card on the battlefield is the only owned card, ids renumbered by first appearance number that card's owner `#1` whichever seat it is. That is the same fault `scp_digest` has with `active_player`. The brief writer probed it on the Duel fixture with nothing else owned. The base digest is equal. With raw owner ids renumbered by first appearance it is still equal. With seat indexes it differs. Zone keys already use the seat index (`fork.py:250-255`), so this is the id rule `state_digest` already follows for players.
- **The Insurgency's redeal is SCP-7's** (confirmed by the wave-4 checker; PLAN's SCP-7 row now names it). Re-dealing what is hidden from the Insurgency means the Foundation's hand and library, and its face-down anomalies, layers and assets. Those face-down cards sit in the Foundation's record (`cells`, `centrals`, `assets`), not only in zones. A redeal must swap a face-down card for a hidden one of the same kind and keep the slot's public heat. That belongs with SCP-7's deck belief (PLAN §1.7: "Bayes over the 10 decklists"). Here `redeal` for the Insurgency raises `NotImplementedError` naming SCP-7. No planner can then search an undealt Insurgency world by accident.
- **The plan's proof "draws nothing from the global `random`" is stated precisely.** `_get_rng` seeds a state that has no `rng_seed` with one draw from the global stream (`turn_state.py:128-136`). The regression test therefore checks that, once the game's RNG exists, no later random step follows the global stream (step 2).

## Do not touch

- `src/ai/core/*` beyond `state_digest` and `_card`. `tests/ai/core/*` beyond your new file: `duel.py`, `conftest.py` and the rest are CORE's, and `test_bench.py` and `bench.py` are T4's this wave. If the planner or bench needs a change, report it; the coordinator assigns it (PLAN §4.3).
- `src/engine/turn_state.py` (MTG-19's this wave). Import `_get_rng` from it; edit nothing.
- `src/engine/scp.py` beyond `game_rng`; `src/engine/scp_actions.py` and `scp_turn.py`. A change the bot needs in the rules goes in your report.
- `src/ai/scp_adapter.py` (SCP-8 deletes it), `scripts/play/scp_tournament.py`, `src/cards/scp/**` (SCP-10).
- `src/server/**` and every frontend file (SCP-5, SCP-8).
- `tests/ai/scp/puzzles.yaml` and `tests/ai/scp/test_puzzles.py`. A position you believe wrong is changed only with a reason from the notes or the rules, named in your report (PUZ-schema line 215). Your bot may not pass by changing what a position expects.
- `tests/server/test_client_state_snapshots.py` and `tests/fixtures/client_state/*.json.gz`: never commit a recording.
- `CLAUDE.md`.

## Change

Do the steps in this order. Commit each green step on its own. Steps 1 to 3 are the wave's open items and come first, so the port and the bot build on a fixed base.

### Step 0. Reproduce at the base

Before any edit:

1. Run `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/ai/core tests/ai/scp tests/test_scp*.py tests/test_mode_adapter_dead_llm.py "tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[scp]"` and keep the output.
2. Record the SCP client state to scratch: `python3 -m tests.server.snapshot_recorder scp --out <scratch>/scp.base.json`.
3. Write `<scratch>/legacy_digests.py` as SCP-3's report describes (`wave-2/reports/SCP-3.md:35-47`). It plays the 24 pairings with seeds 1 and 2, medium bots behind `DispatchSCPAIAdapter`, through `run_turn`, to a cap of 200 turns, with a renumbered hash after each turn. It seeds only the global `random` and sets no `rng_seed`, as `scp_tournament.py:37-46` does. Run it into `legacy.base.txt` (48 lines).
4. Write `<scratch>/ladder_legacy.py`: `bench.run(bench.load("scp"), "legacy", "legacy-medium", 20)`, written as JSON without `timing` and `caps`. Run it into `ladder.base.json`. These are seeded games (`registry.py:64`).
5. Run `PYTHONPATH=. python3 -c "from scripts.play.scp_tournament import run_tournament, summarize; s = summarize(run_tournament(games=12)); print(s['foundation_winrate'], s['stalls'], s['reasons'])"`, the balance guard's 288 games, and keep the line.
6. Run `ruff check --select F --output-format concise` on each Python file you will edit, and keep the counts.
7. Reproduce each open item. The brief writer probed `aeefe21f6` with scratch scripts under `hd/w4/_plan/scp6/` in the run's scratch folder. Write your own. Expect:

   | Probe | At `aeefe21f6` |
   |---|---|
   | Duel `build(hands=[[], []], libraries=[[], []], boards=(("Grunt",), ()))` against the same with the Grunt on seat 1's board: `state_digest` | equal |
   | the same two, with each card's owner appended as its raw id before the renumbering | still equal: the lone owner is `#1` in both |
   | the same two, with the owner appended as its seat index | different |
   | `new_game(rng_seed=3)` and `start`; a `fork` with `state.active_player` set to the Insurgency: `scp_digest` | equal; `state_digest(g, A.state_facts(g))` differs |
   | `new_game()` (no `rng_seed`): `scp.game_rng(g.state) is random` | True |
   | `new_game()`, `scp.game_rng(g.state)` called once, then 3 forks, each reseeding the global `random` (1, 2, 3) before `scp.deal_damage(fork, <Insurgency>, 2)` | 2 different pairs of discarded cards over the 3 forks |
   | for each puzzle position, the loader's `legal_now` against `scp_actions.legal_actions`' enabled actions | 5 Foundation positions list one fewer: `scp-lock-staged-anomaly`, `scp-contain-at-threshold` and `scp-wall-hq-vs-hand-lock` lack Containment Field to `new_cell`; `scp-hold-sweep-low-breach` and `scp-hold-interrogation-low-exposure` lack Sniper Nest to `new_cell`. The other 13 agree |
   | the loader with `new_cell` sent as `target=("new",)` | all 18 positions agree with the API |
   | `scp.game_rng` patched to `turn_state._get_rng`, then `tests/test_scp*.py tests/ai/scp tests/ai/core/test_bench.py` | 3 failed, 321 passed: `test_without_rng_seed_one_global_seed_still_replays`, and the two `test_scp_server_turns.py` tests of "Scope against the plan's row" |
   | the same patch, with `new_session` also setting `rng_seed = seed` before `setup_game` | all 10 of `tests/test_scp_server_turns.py` pass, and they pass with that seed unpatched too |
   | the same patch: the balance guard's 288 games (item 5) | Foundation 50.7% at the base and 49.0% patched; 0 stalls both ways; every axis live |
   | the same patch: the `[scp]` recording test and `tests/server/test_match_config.py`, `test_mode_adapter_dead_llm.py`, `test_phase4_routes.py`, `test_deckbuilder_multigame.py` and `test_non_mtg_mode_health.py` | 68 passed. The recorder seeds the state before setup, so the SCP recording does not move |
   | step 1's owner-and-controller patch: `tests/ai/core`, `tests/ai/scp`, `tests/test_scp_actions.py` and every `tests/ai/*/test_puzzles.py` | 1516 passed, 9 xfailed (the brief writer did not run this set at the base) |

### Step 1. `state_digest` reads each card's owner and controller (`src/ai/core/fork.py`)

1. In `_card` (`:269-273`), add the card's owner and its controller to the row it returns, each as its seat's index: the same `seat_index` map `state_digest` builds at `:250` for zone keys. Pass that map in. A card on a state shape with no `controller` field, such as the Duel fixture's `Card` (`tests/ai/core/duel.py:85-90`), is controlled by its owner. An owner or controller that is not a player id is written as it is, and the renumbering walk then handles it.
2. Fix the docstring (`:229-244`): "(name, damage, counters, tapped, owner's seat, controller's seat)".
3. **Regression tests**, in `tests/ai/core/test_digest_seats.py`. Each fails at the base.
   - A lone card. Build two Duel positions with no card in any hand or library and one Grunt on the battlefield, owned by seat 0 in one and by seat 1 in the other. Their digests differ, with no facts and with facts `{"x": 1}`. The docstring names why the seat index is used and not a first-appearance number.
   - A change of control. On each `table` (MTG and Hearthstone, `tests/ai/core/conftest.py`), take a `fork` and set one battlefield object's controller to the other seat, keeping its owner. The digests of the fork and the table differ.
   - A guard that passes at the base too: a table played again with other uuids gives the same digest (as `test_fork.py::test_digest_is_blind_to_ids` checks, now with owners and controllers read).
4. **Proof for this step.** `tests/ai/core` passes, with CORE-3's planner tests among it; its plan counts depend on merging by digest. Every `tests/ai/*/test_puzzles.py` passes: their "deterministic" check compares two builds by `state_digest`.

### Step 2. `scp.game_rng` draws from the game's own RNG (`src/engine/scp.py`)

1. `game_rng` (`:300-314`) returns `_get_rng(state)` (`turn_state.py:125-138`). Keep the name, because its five callers and the tests read it. Rewrite its docstring to say what is now true. With `state._rng` set, it is that. With `rng_seed` set, it is `random.Random(rng_seed)`, built once and kept. With neither, it is a `random.Random` seeded by one draw from the global stream at the first random step, and kept. Check that `import src.engine.scp` makes no import cycle.
2. **What changes, named.** A game with no `rng_seed` now takes one global draw at its first random step and nothing from the global stream after. That covers the tournament, `tests/test_scp_balance.py`, `tests/test_scp_selfplay.py`, a server session and `/bot-game`. Such a game still replays from one global seed, but from its first damage discard, HQ trash or random end-of-turn discard it plays a different game than before. A game with `rng_seed` set plays as before.
3. **`tests/test_scp_actions.py`.**
   - In `test_without_rng_seed_one_global_seed_still_replays` (`:645-648`), keep the replay assertion. Replace the last line with: `scp.game_rng(g.state)` is a `random.Random`, it is `g.state._rng`, and a second call returns the same object.
   - **Regression test** `test_without_rng_seed_the_games_random_steps_ignore_the_global_stream`. On `new_game()` (no `rng_seed`), call `scp.game_rng(g.state)` once. This is the game's first random step, and it makes the RNG. Then make 6 forks. Before each one's `scp.deal_damage(fork, <Insurgency>, 2)`, reseed the global `random` with a different value. Assert that all 6 forks discard the same two cards. At the base this gave 2 different pairs over 3 reseeds.
4. **`tests/test_scp_server_turns.py`.**
   - `new_session` (`:39-50`) sets `session.game.state.rng_seed = seed` before `setup_game`, as `tests/server/snapshot_recorder.py:189` does. Keep the `random.seed(seed)`. Its docstring says the match no longer rides on the global stream.
   - The hidden-name check (`:357-365`) must not count a hidden card's name found inside a longer public name. For example, a hidden Saboteur and "Insurgency installed Veteran Saboteur". Remove the public names from the line's text before searching it for hidden names.
   - Show that all 10 tests pass at the base with this edit, and at your head.
5. **Proof for this step.**
   - `tests/test_scp*.py`, `tests/ai/scp` and `tests/ai/core/test_bench.py` pass.
   - The `[scp]` recording test passes.
   - The balance guard's line (step 0.5), rerun: report it beside the base's. Expect a few points of movement, 0 stalls and every axis live.
   - The legacy-digest script: after step 1, identical to the base. After step 2 it changes, because those games have no `rng_seed`. Run it again at every later commit, and it must equal step 2's output (`legacy.step2.txt`).
   - `ladder_legacy.py`: identical to the base after this step and at your head.

### Step 3. The puzzle loader opens a new cell with a layer (`tests/ai/scp/puzzle_setup.py`)

1. In `_call` (`:357-378`), send `placement == "new_cell"` as `scp.play_card(game, pid, source, target=("new",))`. `play_card` takes `target=("new",)` since SCP-4 (`reports/SCP-4.md:378`). A play with no placement (`None`) stays `scp.play_card(game, pid, source)`. `_landed` (`:381-392`) already checks a `new_cell` play against the next cell id.
2. Fix the module docstring (`:1-11`) if a line is false after the change.
3. **Regression test**, in `tests/ai/scp/test_loader.py`. For each of the five positions in step 0's table, `legal_now(build(p))` holds the layer's `new_cell` play. Each fails at the base. It imports no port.
4. **Proof for this step.** `tests/ai/scp/test_puzzles.py` passes with no outcome changed. Its check 7 ("avoided actions are real") still holds, since the fix only adds legal actions. Name in your report the five positions whose `legal_now` grew (PLAN §4.2, "Puzzle files move with the change").

### Step 4. The port (`src/ai/scp/port.py`)

The shape. The names are suggestions; the protocol is `src/ai/core/port.py:104-140`.

```python
class SCPPort:                                              # a GamePort over src.engine.scp_actions
    def decision(self, game) -> Optional[Decision]          # main -> "main", rez -> "rez", break -> "break",
                                                            # neutralize -> "target", discard -> "choice"
    def legal(self, game, d: Decision) -> list[Action]      # scp_actions.legal_actions(game, d.seat), mapped
    def apply(self, game, a: Action) -> Result              # scp_actions.apply on the SCPAction a names
    def view(self, game, seat: str) -> View                 # what seat sees: no object id in it
    def outcome(self, game) -> Optional[Outcome]            # from the SCP_WIN event: winner, reason, turn number
    def known_lists(self, game) -> dict[str, list[str]]     # each seat's 40 card names, sorted, identity left out
    def redeal(self, fork, seat: str, rng) -> None          # the Foundation's: redeal_pools; the Insurgency's: raises
    def facts(self, game) -> dict                           # scp_actions.state_facts(game)
PORT = SCPPort()
```

1. **Decision kinds.** SCP's five kinds map onto `DecisionKind` (`port.py:20`). A neutralize choice is a `target`, a breaker of the runner's. A discard is a `choice` (PLAN §1.3).
2. **Actions.** Map each `SCPAction` to an `Action`:
   - `id` is `SCPAction.id`, and `label`, `kind` and `disabled_reason` are as given;
   - `source` is `SCPAction.card`;
   - `placement` is the place joined by "/", as the id writes it (`"new"`, `"cell/2"`, `"central/hq"`), or None.

   `apply` maps an `Action` back to its `SCPAction` (the seat is the decision's) and returns `Result(ok, reason, <event type names>)`. A placement string parses back to the tuple: `("new",)`, `("cell", 2)` or `("central", "hq")`.
3. **Chance.** An action is `chance` (PLAN §1.4 step 5) when what follows it depends on a card or a draw the seat cannot see:
   - every `draw`;
   - every `infiltrate`: access reveals, HQ trashes at random, Research mills and Archives draws;
   - every `play` or `activate` of a card whose effect draws, mills, deals damage (a random discard) or recovers. Hold those names in one frozenset, `CHANCE_CARDS`.

   A census test builds it from behavior, not from text. It plays and activates each playable card of the 10 decks once on a fork of a fixed position, with a spy on `scp.game_rng` and on `ZONE_CHANGE` events whose `scp_from` is `library`. The set of cards that drew or called the RNG must equal `CHANCE_CARDS`. Use a position where each conditional draw happens: Containment Recovery draws only when the discard holds no anomaly (`src/cards/scp/foundation.py:151-152`).
4. **View.** Model it on the loader's `seat_view` (`puzzle_setup.py:489-520`), which is a test file you may not import from `src`. It is built on `scp.public_board(state, seat)`. It holds the seat's own hand by name, the other hand and both libraries as counts, both discards by name, the records' public numbers, the identities, the cells and centrals with face-down cards redacted, and the rig. It holds no object id.
5. **Redeal, the Foundation's seat.** Call `redeal_pools(fork, seat, rng, [[f"library_{seat}"], [f"hand_{ins}", f"library_{ins}"]])`. The Foundation sees its own face-down cards, the rig is face-up, and both discards are public, so nothing else is hidden from it. `redeal_pools` reseeds `state._rng`, which `game_rng` then reads. **The Insurgency's seat** raises `NotImplementedError("SCP-7 deals what the Insurgency cannot see: the Foundation's hand, library and face-down installs")`.
6. **`scp_digest`.** In `tests/test_scp_actions.py:138-140`, `scp_digest(g)` becomes `state_digest(g, PORT.facts(g))`. Keep its name and signature, because `tests/test_scp_server_turns.py:27` imports it. **Regression test** `test_scp_digest_tells_which_seat_is_active`: a started game and a `fork` of it with `state.active_player` set to the other seat have different `scp_digest`s. It fails at the base (step 0). The property test (`:460-522`) and the replay test (`:556-563`) must pass unchanged. Give the property test's time before and after.
7. **Tests:**
   - `tests/ai/scp/test_port.py`:
     - over one seeded game played through the port by `RandomLegal` on both seats, every `legal` action's id maps back through `apply`'s mapping to the same `SCPAction` id, and every enabled action applies;
     - a disabled or unlisted action is refused with the engine's reason and changes no `state_digest(game, PORT.facts(game))`;
     - `outcome` names the `SCP_WIN` winner and cause;
     - the chance census of item 3;
     - the `view` of a seat names no card the seat cannot see (check it against `scp.card_hidden_from`) and holds no object id;
     - for every puzzle position of both seats, the loader's `legal_now` equals the port's enabled actions, normalized as the bot puzzle test of step 6 normalizes them. The two are independent readings of one rule.
   - `tests/ai/scp/test_fork.py` (PLAN §1.3), on a seeded game played by `RandomLegal` through the port:
     - after 8 turns, `closure_census(fork, game)` is `(0, n)`;
     - stepping the fork 2 turns leaves the original's `state_digest(game, PORT.facts(game))` unchanged;
     - a fork of a live SCP server session, at the person's pending main decision, holds no `GameSession`, future or event (copy `tests/ai/core/test_fork.py:86-117`'s method);
     - the fork's round trip is recorded at turns 4, 8 and 12. SCP-3 measured 3.5 ms at turn 8 (`reports/SCP-3.md:336`). Fail above 15 ms at turn 8.
   - `tests/ai/scp/test_redeal.py`, for the Foundation seat:
     - over 50 redeals, each library's top 5 cards and the next 3 draws of `state._rng` match the true game's no more often than chance;
     - two true states with one view, made by rotating the Foundation's library and swapping an Insurgency hand card with a library card of another name, deal the same `state_digest(world, PORT.facts(world))` from the same `rng`;
     - the Insurgency seat raises;
     - the redeal's cost is recorded.

### Step 5. The Foundation bot (`features.py`, `weights.json`, `bot.py`)

The bot is CORE-3's `PlannerBot` (`planner.py:324-383`) with SCP's evaluation, threat, prior and solvers. Build it the way `tests/ai/core/duel.py:320` builds the Duel's.

```python
class Bot:                                                  # PLAN §1.2: Bot(seat, difficulty, rng)
    def __init__(self, seat: str, difficulty: str, rng: random.Random)   # "regular" -> REGULAR, "hard" -> HARD
    def decide(self, game, decision: Decision, port) -> Action           # the PlannerBot's; refuses an Insurgency seat (SCP-7)
```

1. **Evaluation** (`features.py`, `weights.json`; PLAN §1.5). The features are the race clocks of `scp.md` §4 (lines 138-141), read from the Foundation's side, in the world being scored. Each is `f(game, seat) -> float`. Start from these:
   - **points:** the Foundation's Containment points, and the Insurgency's Liberation points (negative weight);
   - **staged value:** the Value of the Foundation's real anomalies it can lock next turn. That is heat at or above the threshold minus 3, with the Funding the advances need (`scp.md:27`);
   - **margins:** the breach margin (24 minus Total Breach, steep near 0), the collapse margin (`scp._foundation_reachable_containment` minus 6) and the burnout margin (the Insurgency's hand against next turn's damage: exposure, plus 1 under Overseer, when Interrogation is in hand);
   - **money:** Funding, and the rez shortfall. That is how much Funding falls short of the rez costs of the unrezzed layers guarding staged anomalies (`scp.md:30`, `:38`);
   - **cards:** the hand's size, and per-card worth for the cards whose timing matters: Containment Recovery while the discard holds a real anomaly, Enhanced Interrogation and Containment Sweep (`scp.md` §2.2 items 4-6).

   Set the weights by hand from the note, and write in `weights.json` under `"fit"` that they are hand-set and on what evidence. Fitting them (§1.5's logistic regression) is a later unit's. Start with one plan, `default`. Add a `burnout` plan for the Overseer decks with Mobile Task Force only if a burnout position needs it, and say why.
2. **Threat** (`features.py`, a pure function; PLAN §1.7: "exact reply over public rig and Cells"). The evaluation's loss from the Insurgency's best next turn, from the numbers both seats see.
   - Enumerate the Insurgency's sequences of at most its AP from {Gain, a run on each Foundation cell that holds an anomaly, HQ, Research, Archives}.
   - A run meets the target's stack (`scp._layer_stack`) in install order:
     - a rezzed layer costs its break cost (`scp._can_break`), or, if unbreakable, fires its subroutine (`scp_sub`, else `scp._DEFAULT_SUB`): a barrier ends the run, a sentry trashes a breaker or deals damage (Kill-on-Sight Order 2), a sensor exposes;
     - an unrezzed layer is rezzed when the Foundation's Funding at that moment covers `scp._rez_cost`, and passes otherwise. Funding falls as rezzes are paid within that turn.
   - Gain adds `scp.GAIN_AMOUNT` Cells per AP. Read Black Budget's gain from the card, not from the note.
   - A freed anomaly gives its Value, plus the identity's `free_bonus_lib` on the Insurgency's record (Black Queen Cell's +1, `src/cards/scp/insurgency.py:82-85`), and its breach. A trap is skipped: the reply is the runner's best one. HQ costs the Foundation one random hand card, Research mills, and Archives draws the runner a card.
   - Score each sequence with the evaluation's own weights, and take the best.
   - Ignore the events in the Insurgency's hand in this unit, and name it as a limit. If a puzzle position needs them, report it.
   - Give the threat its own unit tests:
     - a naked staged anomaly against a rig that breaks nothing gives a threat above 0;
     - the same anomaly behind a barrier the rig cannot break, with Funding to rez it, gives 0 from that cell;
     - HQ unwalled against a rig with no barrier breaker counts the hand cards it can trash.
3. **Prior.** A cheap order with no copy (`Prior`, `planner.py`): contain, advance, an anomaly into a walled empty cell, a layer onto a staged cell, activate, other plays, gain, draw, end turn. It ranks children; the evaluation chooses.
4. **The run solver** (`solvers={"rez": ..., "target": ...}`). `choose` hands a solver one dealt world (`planner.py:51-53`). Play the rest of the run out on `fork_world` copies of it, as an exact minimax over its stops:
   - the Foundation's rez and neutralize stops take the best option for the Foundation;
   - the runner's break stops take the worst option for the Foundation;
   - each leaf, where the run is over, is scored by evaluation minus threat.

   A stack holds at most a handful of layers, so this is a few dozen copies.
   - **Item 15.** `NEUTRALIZE_CHOOSER` stays the Foundation (`scp.py:838`), decided by the planner. The Foundation bot answers it with this solver, no longer by "the oldest breaker".
   - Tests in `tests/ai/scp/test_bot.py`, built with `tests/test_scp_actions.py`'s `run_position` (`:99-129`), each with the decision reached through the port:
     - the bot rezzes a barrier the runner cannot break with its rig and Cells, and the anomaly stays;
     - the rig holds Ghost (installed first) and Master Infiltrator; a rezzed MTF Response Team that neither breaks fires; and the Foundation's other cells are walled by barriers. The bot trashes Master Infiltrator, the only barrier breaker. The legacy `neutralize` gives Ghost, the oldest.
5. **Discard.** No solver: `choose` scores each card in each world (`planner.py:48-53`).
6. **Scripted lines (`plans.py`).** PLAN §1.7 lists stage-and-lock, wall reuse, rez reserve and the Task Force burnout line. The first three should come out of the plan, the evaluation and the threat. The burnout line spans three turns, so the evaluation's burnout margin must carry it. Write `plans.py` only for a line the search provably misses, and name the position.
7. **The Insurgency seat.** `Bot` raises `NotImplementedError` naming SCP-7 at its first decision as the Insurgency.
8. **Tests** (`tests/ai/scp/test_bot.py`, beside item 4's):
   - the same position built twice, with different uuids, gets the same action from the same bot seed, compared as step 6 normalizes it with the card named;
   - a seeded game of the Hard bot against `RandomLegal`, through `bench.play_port` with `PORT`, finishes with no error and no `PortError`;
   - the Insurgency seat raises.

### Step 6. The Foundation positions (`tests/ai/scp/test_bot_puzzles.py`)

1. For each `seat: p1` position:
   - `build` it;
   - ask a Hard `Bot` for the Foundation seat with a fixed seed (`seed_for(1, <position id>, 0)`) through `PORT`;
   - normalize its `Action` to the loader's dict: `kind`; `source` as the card id; `placement` as `new_cell`, `cell:<engine id>` or `central:<name>`; or None;
   - check PUZ-schema's rule (line 127). It matches one `expect` pattern when there is one, and matches no `avoid` pattern.
2. All 9 must pass. The bar's item 4 asks every blunder position and 90% of the reader's-note positions. The file has no Foundation blunder position. It has 13 play-well positions, 9 of them the Foundation's, and 90% of 13 leaves room for one miss in the whole file. That room is SCP-7's, so this unit misses none. A position the bot fails is reported with its choice, its best line and that line's score beside the expected line's. Then the bot is fixed, and the position is not.
3. Report, without a gate:
   - Regular's result on the 9;
   - Hard's result over bot seeds 0 to 4;
   - legacy hard's first action on each, a fork of the position given to `SCPAIAdapter("hard").act`. PUZ-scp found it fails 3.
4. Time the test. Each Hard decision is one plan: about 300 copies at a few ms each (a guess, from SCP-3's fork cost).

### Step 7. The registry (`src/ai/scp/registry.py`)

1. **Rungs**, added to `BOTS` (`:42`). Legacy labels and factories stay as they are: `tests/ai/core/test_bench.py` uses them, and plants a legacy-shaped `_Idle` bot with only `take_turn` (`test_bench.py:190-205`).
   - `random`: `lambda seed, deck: lambda seat: RandomLegal(seat, bot_rng(seed))`.
   - `regular` and `hard`: a Foundation deck gets `lambda seat: Bot(seat, <tier>, bot_rng(seed))`. An Insurgency deck gets `SCPAIAdapter("hard")` until SCP-7. Say so in the docstring.
2. **`build_match`** returns a `Match(game, bots)` with one bot per seat id, kept off the game so no fork copies a bot (as `duel.py:325-331`). A port factory is called with its seat. The deal stays exactly as today (`:60-68`). For a match whose bots are all legacy, also install `DispatchSCPAIAdapter` and mark both seats AI, as today (`:69-72`). `play`, `casts`, `in_play` and `digest` take the `Match`.
3. **`play`**:
   - **All legacy:** today's `_play` (`:92-108`), unchanged. The bench's legacy-against-legacy numbers, CORE-2's and CORE-3's runs, and `test_bench.py` stay as they are.
   - **Any port bot:** a decision loop, like `bench.play_port` (`bench.py:153-179`), from `scp_actions.start`. Each decision is asked of its seat:

     | Seat's bot | Decision | Answer |
     |---|---|---|
     | port bot (has `decide`) | any | `bot.decide(game, decision, PORT)`, then `PORT.apply` |
     | legacy | `main` | `bot.act(game, seat, rez_policy=...)` until it returns `(False, [])`, then `end_turn`. When the seat is the Insurgency and the Foundation is a port bot, `rez_policy` asks that bot: `policy(f_rec, layer)` is `foundation_bot.decide(game, PORT.decision(game), PORT).kind == "rez"`. The run is at a real rez stop then (`scp.py:1004-1009`). When the Foundation is legacy, pass its `rez_policy(game, seat)` |
     | legacy | `rez` | `bot.rez_policy(game, runner)(f_rec, layer)` |
     | legacy | `neutralize` | `bot.neutralize(game, runner)` |
     | legacy | `discard` | the card `scp.game_rng(state).choice(scp.hand_ids(state, seat))`, the draw `discard_to_max` makes (`scp.py:1290`). A legacy seat then discards as it does under `run_turn`, so the two games of a pair differ only in the bot |

     Meter and count each port decision and each legacy `act`. A legacy-shaped bot with no `act` in a mixed match raises, naming the bot.
   - **The limit, to report** (accepted by the wave-4 checker until SCP-8 deletes the legacy bot; `scp.infiltrate` is not changed). A sentry that fires inside the legacy Insurgency's own run still trashes the oldest breaker. `infiltrate` takes no neutralize policy (`scp.py:1014`), and `scp.py`'s run and `scp_adapter.py` are not this unit's. The Foundation bot answers neutralize wherever a run stops through the port: against `random` now, and against SCP-7's bot later.
4. **Caps.** `CAPS.turns` stays 66 (CORE-2's measurement, `:3-10`). `CAPS.decisions` (`:35`) counts one call per half-turn for legacy, so it would stop a port game early. Measure the most decisions in step 9's runs and in 20 random-legal games, and set `decisions` to 1.5 times that. Write how in the docstring, and update the docstring's last line (`:13-14`). Legacy games are unaffected: their calls never pass their turns.
5. **Tests** (`tests/ai/scp/test_registry.py`):
   - one pair of each rung against `legacy` finishes with no error. A mixed game's record names its bots by seat;
   - a `hard` game against the legacy Insurgency asks the Foundation bot at every rez stop (a spy on `decide`);
   - a pair of `random` against `random` replays identically under two `PYTHONHASHSEED`s, ids renumbered;
   - `tests/ai/core/test_bench.py` passes unchanged.

### Step 8. `ARCHITECTURE.md` (lines 79, 101 and 103)

- Line 101: replace "the server supplies the bot Foundation's rez policy on a human-Insurgency run" with what SCP-4 made true. The server asks the Foundation seat's own bot for each rez during a run, and a person's seat answers through a stand-in bot until SCP-5.
- Line 103: replace "the server's `_serialize_scp_state` reuses it" with the SCP server mode's `client_fields` (`src/server/modes/scp.py`). After the sentence on `SCPAIAdapter`, add one clause: the new Foundation bot (`src/ai/scp/bot.py`, on the shared planner) plays on the ladder, and SCP-8 seats it.
- Line 79 (added by the wave-4 checker; HS-6's brief writer found it stale since HS-4): replace "Dynamic costs (Sea Giant, Molten Giant) are computed by assigning `card_def.dynamic_cost` to a function that runs before cost modifiers in `_get_mana_cost`." with "Dynamic costs (Sea Giant, Molten Giant) are computed by assigning `card_def.dynamic_cost` to a function; `effective_cost` in `src/engine/hearthstone_cost.py` uses it in place of the printed cost before the cost modifiers apply." (`hearthstone_cost.py:65-77` at `aeefe21f6`; HS-6 changes no part of that function this wave).
- Change nothing else in the file.

Proof: `grep -nE "_serialize_scp_state|supplies the bot Foundation|_get_mana_cost" ARCHITECTURE.md` prints nothing, and every path the three lines name exists.

### Step 9. Measured runs (reported, not gated)

These measure the new bot for SCP-7's bar and the plan's §5 budget row. They gate nothing: SCP-7 holds the bar for both seats. An error in any game is a defect: fix it and rerun. Run each with `nice -n 19`, one at a time. The Hard ones may pass 10 CPU-minutes, a guess from the fork cost. Decided by the wave-4 checker (the brief writer asked): the owner allowed the Linux suite box for HYPERDRAFT jobs on 2026-12-13 (PLAN §6 ask 9). Time the first Hard run's first 4 pairs on this Mac; if the whole run would pass 10 CPU-minutes, run it on the box through a copy of the coordinator's `hd/remote_suite.sh` (in the run's scratch folder) with its remote run line changed to the ladder command, one run at a time, at its low priority; leave everything else on the box alone, and write no host name into the repository.

1. `python3 scripts/ladder.py run --game scp --a hard --b random --pairs 24 --out <scratch>/hard_vs_random.json`. Report the Foundation's games (`game` 0 of each pair: the new Hard Foundation against a random-legal Insurgency) as a win share. PLAN §1.10's item 3 asks 95% of both seats in SCP-7.
2. `... --a regular --b legacy --pairs 24` and `... --a hard --b legacy --pairs 24`. The paired share is the new Foundation against the legacy Foundation, both facing legacy hard. Report it with its interval. Report the per-deck table, and the Foundation's causes of win and loss beside the legacy's.
3. Timing, from the bot's own record or a wrapper: ms per Foundation decision at p50 and p95, and ms per whole Foundation turn at p50 and p95, at Regular and Hard. Report the machine's load average. The bench's `timing` mixes the two seats of a label, so measure apart. PLAN §1.4's target is under 3 s per Hard turn at p95 on the reference machine. Do not change `budget.py`: report the numbers.
4. The fork and redeal costs from step 4's tests, for the §5 budget row.

## Open items the planner gave this unit

Reproduce each in step 0 before you change it.

| # (§4.10) | Item | Found by | Step |
|---|---|---|---|
| 1 | `state_digest` reads no card's owner or controller; SCP's `scp_digest` renumbers its facts in a walk of its own | CORE-3 | 1 (the core), 4.6 (`scp_digest`) |
| 14 | The SCP puzzle loader's `new_cell` layer play is refused | SCP-4 | 3 |
| 15 | `NEUTRALIZE_CHOOSER` stays with the Foundation, and the Foundation bot chooses | SCP-4 (decided by the planner) | 5.4; the limit in 7.3 |
| 17 | `scp.game_rng` falls back to the global `random` | ENG-RNG | 2 |
| 18 | `ARCHITECTURE.md:103` and `:105` are stale (now `:101` and `:103`) | SCP-4 | 8 |

Also placed here by the plan's row: the Foundation bot decides its own rez (§4.9 item 15's second half: SCP-4 made the Foundation seat's adapter answer, and this unit builds the new bot). Steps 5.4 and 7.3 cover it.

## Proofs

Run each from your worktree root with `PYTHONPATH=.`.

1. **Each regression test fails at the base and passes at your head.** Use PLAN §4.2's form per step: reverse only that step's source commit, run the tests, then restore. For example, `git show <step-1 commit> -- src/ai/core/fork.py | git apply -R`, run `tests/ai/core/test_digest_seats.py`, then `git checkout -- src/ai/core/fork.py`. Paste both runs for:
   - `test_digest_seats.py`, except its id-blind guard, which passes at both;
   - `test_without_rng_seed_the_games_random_steps_ignore_the_global_stream`;
   - `tests/ai/scp/test_loader.py`;
   - `test_scp_digest_tells_which_seat_is_active`. For its base run, reverse only `scp_digest`'s lines, because the port is new.
2. **Legacy games are unchanged.**
   - `ladder_legacy.py`'s JSON at your head equals `ladder.base.json`.
   - The legacy-digest script equals the base after step 1, and equals `legacy.step2.txt` from step 2's commit to your head. 48 lines each.
3. **The tests.** `python3 -m pytest -q -p no:cacheprovider tests/ai/core tests/ai/scp tests/test_scp*.py tests/test_mode_adapter_dead_llm.py tests/server tests/test_phase4_routes.py tests/test_non_mtg_mode_health.py` passes, and so does every `tests/ai/*/test_puzzles.py`. While building, `scripts/ci_quick.sh --base <wave base> scp` is the quick check. Your change to `src/ai/core/fork.py` makes `ci_quick.sh` escalate to the full suite, so use pytest on the files above until the end.
4. **The Foundation positions.** `python3 -m pytest -q -p no:cacheprovider tests/ai/scp/test_bot_puzzles.py -rA` shows all 9 passed at Hard. Give its time.
5. **Fork and redeal.** `tests/ai/scp/test_fork.py` and `test_redeal.py` pass. Give the round-trip times at turns 4, 8 and 12, and the redeal's cost.
6. **The server imports.** `python3 -c "import src.server.main"` exits 0.
7. **No new lint.** `ruff check --select F --output-format concise` on each edited and new Python file shows no finding that step 0's counts did not.
8. **The recording.** `python3 -m tests.server.snapshot_recorder scp --out <scratch>/scp.head.json` equals step 0's `scp.base.json`, compared whole. Any difference is a defect to explain; this unit changes nothing the server sends.
9. **suite_diff** (PLAN §2.1), with the base files the run's prompt names. The only allowed differences are your new test ids, all passed. The tests you edited keep their ids and their passed outcomes. Rerun any other differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky. Anything else is a defect.

## What must not change

- How either legacy bot chooses; `scp_adapter.py`; `scp_tournament.py`; the outcome of every test in `tests/test_scp*.py` and `tests/ai/core/test_bench.py`. The two server-turn tests and the RNG test are edited to keep passing, as step 2 says.
- Every game with `rng_seed` set, and therefore the ladder's legacy games (proof 2), the SCP recording (proof 8), PLAY-1's walk, and the API's property and replay tests.
- The `scp_actions` API, every engine verb, and `scp.py` apart from `game_rng`.
- The puzzle file's positions, `expect`s and `avoid`s, and every `tests/ai/*/test_puzzles.py` outcome.
- `state_digest(g) == state_digest(g, {}) == state_digest(g, None)` (`test_digest_facts.py::test_no_facts_is_todays_digest`), and its blindness to id values.
- The server, the client and every other mode.

## Recordings

This unit changes no recording. The SCP recorder seeds the state before setup, and `state_digest` is no part of a recording. Record SCP to scratch at the base and at your head (step 0.2, proof 8). If anything differs, find the cause before you go on: it is a defect or an unnamed change. Do not commit a recording (PLAN §4.2).

## Rules every wave-4 unit follows

- **Base.** The wave-4 base commit the coordinator names: wave 3 merged on `hd-bots`, `aeefe21f6`. Work in your own git worktree. In a sparse checkout, include `src tests scripts docs prompts frontend/src .claude`. Cone mode keeps root files such as `ARCHITECTURE.md`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <files>` only to restore files after a base run. Never work in the coordinator's checkout: two servers run from it.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Delete or edit the real source.
- **Machine.** This Mac is shared and loaded.
  - While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff.
  - Run step 9's runs one at a time under `nice -n 19`. Start no other ladder, no tournament beyond step 0.5's guard, and no long-lived process.
  - Never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs. `PYTHONPATH=<another checkout>` does not run the base, because `pytest.ini`'s `pythonpath = .` imports your worktree's code.
- **suite_diff on one machine** (decided by the wave-4 checker). The wave's base files, `hd/base4/base.xml` and `hd/base4/base_direct.txt` in the run's scratch folder, were made at `aeefe21f6` on the Linux suite box by the coordinator's `hd/remote_suite.sh` (pytest's last line: `253 failed, 15612 passed, 216 skipped, 162 xfailed`). Make your head's files the same way, after your last commit: `SUITE_TOOLS=<scratch>/hd/base4 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after` writes `after.xml` and `after_direct.txt` from your committed HEAD at low priority on the box, off this Mac. Then run `python3 scripts/safety/suite_diff.py` on the two. Compare a Linux run only with a Linux run, and a Mac run only with a Mac run (a rerun of a differing id at the base and at your head is two Mac runs). Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, XML, JSON runs and recordings in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- The files changed, with the lines added and removed.
- Each proof: the command and the last lines of its output. Put the base run beside the head run for every regression test.
- Step 0's probe table, filled in again at your head.
- The legacy-digest and `ladder_legacy.py` comparisons, and the balance guard's line before and after step 2.
- As built:
  - the port's signatures, the decision-kind map, the `Action` mapping and the placement strings;
  - `CHANCE_CARDS` and how the census found it;
  - the `view`'s keys;
  - the features with their weights and the reason for each weight;
  - the threat's model, its limits included;
  - the prior;
  - the run solver;
  - `Bot`'s signature;
  - the registry's rungs, its driver's answer table, and `CAPS` with how it was set.
- The Foundation positions: per position, Hard's action and whether it passed; Regular's results; Hard's over seeds 0 to 4; legacy hard's first action on each.
- Step 9's numbers: the shares with intervals, the per-deck tables, the Foundation's causes of win and loss, the timings with the load average, and the fork and redeal costs.
- Every test id added or changed in body, with the reason.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include these:
  - a sentry inside the legacy Insurgency's own run still trashes the oldest breaker (`scp.py:1014`), until SCP-8 deletes the legacy bot;
  - the threat ignores the events in the Insurgency's hand, for SCP-7 to judge;
  - any planner or bench change the bot needed, for the coordinator (PLAN §4.3).
