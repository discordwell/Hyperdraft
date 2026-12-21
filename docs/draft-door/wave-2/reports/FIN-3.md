# FIN-3 report: Finance attacks with several Traders, and the scaffolding torn out

Branch `hd-w2/FIN-3`, base `8ced7db7964ceaa91b3ebd8fab49cd0511576ecd`. The suite ran at `c3018e48338dc162f0e01f00994ab24b89472014` (`after.head`). The commit after it adds only this report.

## What a player or caller sees now

- **A player attacks with several Traders.** In your Trading Session, clicking one of your Traders that can attack marks it ATK, using the tile's existing badge. Clicking it again takes it back. Each click sends the whole attack as `[{attacker_id}, ...]`, and CLOSE MARKET runs combat with every marked Trader. Before this change, each click sent only the Trader clicked. The engine keeps only the latest declaration, so only the Trader clicked last attacked.
- **Enemy Traders are not targets.** Their tiles are disabled and have no click handler. The "⚔ ATTACK DIRECT" button is gone.
- **The hint and the panel.** While an attack is marked, the hint reads "Combat runs when you press CLOSE MARKET" (7 words). The right-rail panel is now titled "ATTACK". It shows one line per marked Trader with its power/toughness, and a Clear button that sends an empty attack.
- **The marks last one Trading Session.** They clear when the phase leaves the Trading Session or the turn number changes. The server does not send the declared attackers back, so the board shows what it sent. FIN-4 can send them in `mode_state`.
- **The feed line stays.** Each click still makes the server write its "declared attackers." feed line (`_add_log`, `src/server/modes/finance.py:291`). That stays until SRV-2 and FIN-8 build the feed from engine events.
- **Engine.** A declaration that names one Trader twice, `[A, A]`, now attacks once: repeated ids are dropped, and the order is kept. A declaration still names the whole attack and **replaces** the previous one.
  - **Design call:** I kept replace rather than switching to the append that `finance.md §7` unit 4 proposes. With replace, a player can take an attacker back before combat. The board sends the whole set on every click, so nothing is lost.
- **Caller.** An error raised inside `choose_play_action`, `choose_attackers`, `choose_blockers`, `choose_discard`, `choose_response_action`, or inside a combat-manager call, now reaches the caller of `run_turn`. Before, `_call_ai`, `_invoke_combat` and the `except Exception` in `_poll_response` turned it into a pass.
- **Unchanged.** Bot games play the same, event for event (proof 1), and the server sends the same (proof 8).

## Commits

1. `f13d5803bfe30e6a3b90ed2c02d9510914804cf9` refactor(finance): drop the parallel-agent scaffolding from finance.py
2. `da5d8919c5b3caf4878cc90d3bb20f57f0a56887` refactor(finance-combat): drop the guarded imports and the unit-test-mode branches
3. `dc979cb75ba88a0c8d94f0f15d4e1c5339707944` refactor(finance-turn): drop the guarded imports, member guards and dead paths
4. `41e458fd179deabda27124ae4ee8d5095bdb6eca` fix(finance-turn): call the bot and the combat manager directly, so their errors surface
5. `7b8becc61e3d2312289827be4732f1a594dfe7b3` fix(finance-turn): a Trader named twice in an attack declaration attacks once
6. `c3018e48338dc162f0e01f00994ab24b89472014` fix(finance-board): attack with several Traders; enemy Traders are not targets
7. The commit that adds this report (docs only).

## Files changed

| File | Added | Removed | Lines, base → head |
|---|---:|---:|---|
| `src/engine/finance.py` | 7 | 64 | 690 → 633 |
| `src/engine/finance_combat.py` | 27 | 153 | 706 → 580 |
| `src/engine/finance_turn.py` | 50 | 268 | 1830 → 1612 |
| `scripts/play/finance_wet_test.py` | 4 | 19 | only its three `tm._invoke_combat` calls |
| `frontend/src/games/finance.tsx` | 77 | 97 | 1622 → 1602 |
| `tests/test_finance_bot_errors_surface.py` (new) | 145 | 0 | |
| `tests/test_finance_multi_attack.py` (new) | 124 | 0 | |
| `frontend/src/games/finance.test.tsx` (new) | 171 | 0 | |
| `docs/draft-door/wave-2/reports/FIN-3.md` (new) | this file | 0 | |

## What was deleted or changed, by file

- **`finance.py`**
  - Deleted:
    - the "Parallel agents are writing" docstring;
    - the `find_spec` probes `_HAS_FINANCE_COMBAT` and `_HAS_FINANCE_TURN`;
    - the `ImportError` fallbacks of `create_combat_manager` and `create_turn_manager`. Their imports stay local, because `finance_turn` imports `finance` when it loads;
    - `on_game_start` and `on_turn_start`.
  - The docstring of `setup_finance_player` now names its real caller, `Game.setup_finance_player`.
  - `register_ai_player` is now `game.turn_manager.set_ai_player(player_id)`. It used to build a medium `FinanceAIAdapter` and never use it: no `game.finance_turn_manager` exists, and the server mode registers the real adapter.
- **`finance_combat.py`**
  - Deleted:
    - the guarded `FIN_TRADER` and the subtype fallback in `_is_fin_trader`;
    - `_has_trample` and its exception fallback. The call site is now one `has_ability(attacker, "trample", self.state)`. It ran 10 times in the recorded games and never raised (`trample_probe.py`);
    - the guarded `queries` import and its printed-stat fallbacks;
    - `clear_summoning_sickness`, the ownership note, and unused imports.
  - The "unit-test mode" branches are gone:
    - in `_apply_damage`, the branch and the `resolved_amount` that only it read;
    - in `_adjust_capital_reserve`, the branch. The method is renamed `_check_bankruptcy`, and its unused `delta` is dropped;
    - in `_emit`, everything except one `self.pipeline.emit(event)`.
  - The docstring now says that blocked damage overflows only with trample.
- **`finance_turn.py`**
  - Deleted:
    - the guarded-imports note and block, including an `ensure_finance_state(state)` fallback with the wrong signature;
    - the `getattr`/`hasattr` guards on `CardType.FIN_*`, `EventType.FIN_PLAY_CARD`, `FIN_BANKRUPTCY`, `FATIGUE_DAMAGE` and `ZoneType.STACK`;
    - the two `ImportError` guards around the Derivatives Desk helpers of `finance`;
    - the "not yet available" check in `_run_combat`;
    - the legacy `spell_effect`/`cast_effect`/`effect` branch;
    - `_activate_ability`, its branch in the action loop, and `ACTION_ACTIVATE`. A forwarded `FIN_ACTIVATE_ABILITY` now falls through the loop, which is what it did in effect before;
    - `ACTION_DISCARD`;
    - the MTG no-op phase overrides;
    - the belt-and-braces `clear_summoning_sickness` call;
    - `_call_ai` and `_invoke_combat`, and the try/except around the bot call in `_poll_response`.
  - Kept: the `ai is not None` checks and `hasattr(ai, "choose_response_action")`.
- **`finance_wet_test.py`:** its three combat calls now go straight to `tm.finance_combat_manager`.

## Proofs

Every run is from the worktree with `PYTHONPATH=.` unless it says otherwise. The scratch scripts are in the run's scratch folder, under `hd/w2/FIN-3/`.

**1. Event logs: identical to the base.**
- The recorder is `record_fin.py <repo> <out>`. Each game runs in its own interpreter with `PYTHONHASHSEED=0`. `random.seed(seed)` and a seeded `uuid.uuid4` are set before `src` is imported, and `state.rng_seed = seed`.
- The game is wired like `finance_tournament._run_game`: two raw `FinanceAIAdapter` seats, a `FinanceTurnManager`, `FinanceCombatManager(game.state, game.pipeline)`, and `run_turn` alternating seats until the game ends or 80 turns pass.
- Ids are renumbered with `src.ai.core.fork.renumber`, over the union of `game_ids(game)` after setup and after every turn, plus every id the seeded `uuid4` produced.
- Base run 1 and base run 2 were byte-identical (`cmp`). The run after step 4 (`41e458fd1`) and the run at the final head (`c3018e483`) are each byte-identical to both base runs.

| Game | Seed | Events | Turns | End |
|---|---:|---:|---:|---|
| FINA_high_frequency vs FINA_quant, medium | 20261213 | 662 | 32 | HF bankrupt (0), Quant at 6 |
| FINA_high_frequency vs FINA_quant, hard | 20261214 | 1327 | 80 | turn cap; HF 14, Quant 30 |
| FINA_derivatives vs FINA_dark_arbitrage, medium | 20261215 | 304 | 15 | Derivatives at −3, DA at 28 |
| FINM_risk_hedge vs FINX_voltron_premium, medium | 20261216 | 380 | 20 | Risk Hedge at 0, Voltron at 13 |

The games cover blocks (BLOCK_DECLARED 10/18/3/1), a counter (FIN_CARD_COUNTERED), 43 hand-limit discards (the hard game), Dark Pool triggers (FIN_MARKET_EVENT) and Leverage ticks.

Mutation check: a bot that names its first attacker twice (`FIN3_MUTATE=dedupe_off_ai_attack_twice`) gives different logs: 662→508, 1327→1274, 304→352 and 380→611 events. So the comparison catches a change in play.

```
$ python3 record_fin.py <worktree> head_final.json && cmp base_run1.json head_final.json && cmp base_run2.json head_final.json && cmp base_run1.json head_c4.json
FINA_high_frequency vs FINA_quant @ medium seed 20261213: events=662 turns=32 over=True winner=#1 seats=[['#2', 0, True], ['#1', 6, False]]
FINA_high_frequency vs FINA_quant @ hard seed 20261214: events=1327 turns=80 over=False winner=None seats=[['#1', 14, False], ['#2', 30, False]]
FINA_derivatives vs FINA_dark_arbitrage @ medium seed 20261215: events=304 turns=15 over=True winner=#1 seats=[['#2', -3, True], ['#1', 28, False]]
FINM_risk_hedge vs FINX_voltron_premium @ medium seed 20261216: events=380 turns=20 over=True winner=#1 seats=[['#2', 0, True], ['#1', 13, False]]
IDENTICAL final vs base run1
IDENTICAL final vs base run2
IDENTICAL after-step-4 (41e458fd1) vs base
```

A note on order dependence: `FinanceAIAdapter` seeds its own RNG from the OS (`self.rng = random.Random()`, used by the counter eagerness roll at `finance_adapter.py:1087`). None of the four games draws from it, which is why the two base runs are identical.

**2. No scaffolding left.**
```
$ grep -nE "_HAS_|except ImportError|Agent [0-9]|unit-test mode|not yet available|in flight|Parallel agents|getattr\(CardType|getattr\(EventType|hasattr\(ZoneType" src/engine/finance.py src/engine/finance_turn.py src/engine/finance_combat.py
(no output, exit 1)
```

**3. No caller left.**

Command: `git grep -n -w <name> HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`. The output is saved in `deleted_names_search.txt`.

| Name | Hits left, and why |
|---|---|
| `_call_ai` | `depths_turn.py` `_call_ai` (Depths' own, 6 lines). Docstrings that tell the history: `tests/test_finance_block_regression.py:6` (FIN-1's test) and `tests/test_finance_bot_errors_surface.py:4` |
| `_invoke_combat` | the docstring at `tests/test_finance_bot_errors_surface.py:6` |
| `clear_summoning_sickness` | none |
| `on_game_start` | `tests/test_finance_card_bugs.py:2577`, a docstring ("bare Game without firing FinanceModeAdapter.on_game_start"). It is prose, not a caller, and the file is FIN-2's this wave. See "Breaks" |
| `on_turn_start` | other games only: `hearthstone_mana.py`/`hearthstone_turn.py`, `pokemon_energy.py`, the SCP card field (`scp.py`, `cards/scp/foundation.py`), and the Hearthstone and Pokémon tests that call `mana_system`/`energy_sys.on_turn_start` |
| `_activate_ability`, `ACTION_ACTIVATE`, `ACTION_DISCARD`, `_HAS_FINANCE_MODULE`, `_HAS_COMBAT_MODULE`, `_HAS_FINANCE_COMBAT`, `_HAS_FINANCE_TURN` | none |
| `_run_beginning_phase`, `_run_main_phase`, `_run_combat_phase`, `_run_ending_phase` | callers: `turn.py:178-197` only. Definitions: other games' managers (`cats_turn`, `clankers_turn`, `pokemon_turn`, `yugioh_turn`). Also `tests/test_game_design_rules.py:22`, which calls it on a default MTG `Game()`, and a comment in `RulesDiff.tsx:59` |

**4. The legacy-branch census** (`legacy_census.py`). A Dark Pool Order is a card with either flag: DA sets `_dark_pool`, which the engine reads, and HF sets `dark_pool`. Base run (`hd-bots` at `8ced7db79`) and head run print the same:
```
cards 353, orders+strategies 123, dark pool orders 12
cards holding a legacy attr: ['Low-Latency Strike']
dark pool orders the engine does not stage (name, legacy attrs): [('Dark Pool Flash Order', ()), ('Regulatory Halt', ()), ('Spoofed Bid', ())]
not a dark pool order and no callable resolve: none
```
- The three HF Dark Pool Orders carry `dark_pool`, not `_dark_pool`, so the engine puts them on the stack. They have no `resolve` and no legacy attribute, so the legacy branch did nothing for them at the base either. FIN-2 merges the flags.
- Low-Latency Strike's `cast_effect` was always shadowed by its `resolve`.

**5. Regression tests: fail at the base, pass at the head.**

Base run: everything committed, then `git diff 8ced7db79..HEAD -- src/engine/finance.py src/engine/finance_combat.py src/engine/finance_turn.py scripts/play/finance_wet_test.py frontend/src/games/finance.tsx | git apply -R`, the tests, then `git checkout --` of those files. `git status` was clean before and after.
```
$ python3 -m pytest -p no:cacheprovider -q tests/test_finance_bot_errors_surface.py tests/test_finance_multi_attack.py      # base code
E         Left contains one more item: 'be22899f'
FAILED tests/test_finance_bot_errors_surface.py::test_type_error_reaches_the_caller_of_run_turn[choose_play_action]
FAILED ...[choose_attackers]  FAILED ...[choose_blockers]  FAILED ...[choose_discard]
FAILED ...[choose_response_action]  FAILED ...[declare_blockers]     (each: Failed: DID NOT RAISE <class 'TypeError'>)
FAILED tests/test_finance_multi_attack.py::test_a_trader_named_twice_attacks_once
7 failed, 3 passed in 0.34s
$ (same, head)
10 passed in 0.24s
$ npx vitest run --config <scratch>/vitest.fin3.config.mts src/games/finance.test.tsx      # base finance.tsx
   × FinanceGameBoard attack selection > toggles each of your Traders into and out of one attack
     → expected last "spy" call to have been called with [ [ { attacker_id: 'a' } ] ]
   × ... > lists the attack in the right rail, and Clear sends an empty attack
     TestingLibraryElementError: Unable to find an element with the text: ATTACK.
      Tests  2 failed (2)
$ (same, head)
 ✓ src/games/finance.test.tsx (2 tests)
```
- `test_finance_bot_errors_surface.py` plays one real `run_turn` per case, with a stub bot or a stub combat manager raising `TypeError` at one call site. The `none` case checks that every site is reached in that turn (FIN_CARD_RESOLVED, BLOCK_DECLARED and DISCARD all happen).
- The open item reproduced at the base before any edit (`swallow_repro.py`): `_run_combat returned 2 events: ['ATTACK_DECLARED', 'LIFE_CHANGE']`, `BLOCK_DECLARED: 0`, defender 30 → 27. At the head the same script prints `TypeError reached the caller: boom`.
- `attack_probe.py` at the base gave `[[0, 0]] -> ATTACK_DECLARED=2, bot life 30->26`. At the head it gives `ATTACK_DECLARED=1, 30->28`.

**6. Behaviour proofs, which pass at the base too** (`tests/test_finance_multi_attack.py`, through `run_turn` with a scripted `human_action_handler` and a bot defender with no Trader). One declaration of three Traders gives three `ATTACK_DECLARED`, and the defender loses the sum of their `get_power` values, read when the Trading Session ends. A later declaration of two leaves only those two attacking, and the third stays untapped.

The same click sequence through the real server handler (`server_multi_attack_demo.py`: a `human_vs_bot` session with `FinanceModeAdapter.setup_game` and `GameSession.handle_action`):
```
declared ['A'] -> (True, 'Action accepted')
declared ['A', 'B'] -> (True, 'Action accepted')
declared ['A', 'B', 'C'] -> (True, 'Action accepted')
declared ['A', 'C'] -> (True, 'Action accepted')
CLOSE MARKET -> (False, 'action timed out (>30s)')
ATTACK_DECLARED: ['A', 'C'] | powers {'A': 2, 'B': 3, 'C': 4} | bot Capital 30 -> 24 | tapped {'A': True, 'B': False, 'C': True}
```
The timeout on CLOSE MARKET comes from the demo, not the change. The demo runs only `_run_trading_session`, so no later human prompt answers the session's wait for the next action. In a full game, Settlement prompts next. This is the same mechanism as `finance.play.md` break 3, which belongs to SRV-2.

**7. The Finance suite.**
```
$ python3 -m pytest -q -p no:cacheprovider tests/test_finance*.py tests/test_fina.py tests/test_fin_*.py
head: 43 failed, 497 passed in 8.77s
base (hd-bots, 8ced7db79): 43 failed, 487 passed in 8.97s
```
The 43 failures are the same ids at the base and the head (`diff` of the sorted FAILED lists is empty). All 43 are in `tests/test_fin_interceptors.py`, which tests the MTG Final Fantasy set, not Finance.

**8. The recording is unchanged.**
```
$ python3 -m pytest -q tests/server/test_client_state_snapshots.py -k finance
1 passed, 10 deselected in 5.07s
```
It passed at the base before any edit too.

**9. The client** (from `frontend/`, with `node_modules` linked to hd-bots).
- Every vitest run used a config in the scratch folder that spreads `frontend/vitest.config.ts` and sets `cacheDir` to the scratch folder. The mtime of hd-bots' `node_modules/.vite` stayed the same across all runs and the build.
```
$ npx vitest run --config <scratch>/vitest.fin3.config.mts src/games/finance.test.tsx src/pages/SpectatorView.test.tsx src/pages/ReplayView.test.tsx
 ✓ src/pages/ReplayView.test.tsx (6 tests)
 ✓ src/pages/SpectatorView.test.tsx (5 tests)
 ✓ src/games/finance.test.tsx (2 tests)
      Tests  13 passed (13)
$ npx tsc --noEmit; echo tsc_exit=$?
tsc_exit=0
$ npm run build; echo build_exit=$?
✓ built in 1.61s
build_exit=0
```
- The test mocks `useFinanceSounds` and installs an in-memory `localStorage`: happy-dom's has no methods, and the board's response-window timer reads it.

**10. Imports.** `python3 -c "import src.server.main"` exits 0.

**11. suite_diff** (`run_suite.py <worktree> <scratch> after` at `c3018e483`, then `suite_diff.py base.xml after.xml --deleted --direct base_direct.txt after_direct.txt`):
```
NEW      tests.test_finance_bot_errors_surface::test_none_case_reaches_every_call_site: passed
NEW      tests.test_finance_bot_errors_surface::test_type_error_reaches_the_caller_of_run_turn[choose_attackers]: passed
NEW      tests.test_finance_bot_errors_surface::test_type_error_reaches_the_caller_of_run_turn[choose_blockers]: passed
NEW      tests.test_finance_bot_errors_surface::test_type_error_reaches_the_caller_of_run_turn[choose_discard]: passed
NEW      tests.test_finance_bot_errors_surface::test_type_error_reaches_the_caller_of_run_turn[choose_play_action]: passed
NEW      tests.test_finance_bot_errors_surface::test_type_error_reaches_the_caller_of_run_turn[choose_response_action]: passed
NEW      tests.test_finance_bot_errors_surface::test_type_error_reaches_the_caller_of_run_turn[declare_blockers]: passed
NEW      tests.test_finance_multi_attack::test_a_later_declaration_replaces_the_earlier_one: passed
NEW      tests.test_finance_multi_attack::test_a_trader_named_twice_attacks_once: passed
NEW      tests.test_finance_multi_attack::test_one_declaration_of_three_traders_attacks_with_all_three: passed
13314 base ids, 13324 after, 10 differences
```
- pytest gave `253 failed, 12717 passed, 205 skipped, 149 xfailed` at the head, against `253 failed, 12707 passed` at the base. No id present at the base changed outcome.
- The direct-run files match the base line for line (`diff base_direct.txt after_direct.txt` is empty), so there were no flaky reruns to make.
- No test runs a Trading Session without a combat manager, so the removed "not yet available" check needed no reason line.

## Tests deleted

None.

## Outcomes changed

None of the ids present at the base. The ten new ids all pass; they are listed under proof 11.

## Not done, and why

The brief is done as written. Two choices to flag:
- `_adjust_capital_reserve` lost its `delta` parameter once the branch that read it was gone, and it is renamed `_check_bankruptcy`, because the old name no longer said what it does. It has no caller outside `finance_combat.py`.
- I also removed the unused imports in `finance_combat.py` and the unused `TYPE_CHECKING` import in `finance_turn.py`. The unused `GameObject` import in `finance.py` is left as it was.

## Breaks met that belong to another unit

- **FIN-2:**
  - `tests/test_finance_card_bugs.py:2574-2582`: the docstring of `_wire_system_interceptors` says the test game is "a bare Game without firing FinanceModeAdapter.on_game_start". `on_game_start` no longer exists. Also, `Game(mode="finance")` already registers the system interceptors at init (`game.py:869`), so this helper registers them a second time.
  - The three HF Dark Pool Orders (Dark Pool Flash Order, Spoofed Bid, Regulatory Halt) set `dark_pool`, not `_dark_pool`, and have no `resolve`, so they go onto the stack and do nothing. This is known.
- **FIN-7 / FIN-9:** `_run_combat` passes the bot's `choose_attackers` list through as it is. A bot that names a Trader twice would deal that Trader's damage twice (the mutation check above). No bot does this today. The dedupe covers only the human declaration, as the brief asks.
- **ENG-RNG / FIN-7:** `FinanceAIAdapter` seeds `self.rng` from the OS (`finance_adapter.py:935`), so the counter eagerness roll is not reproducible from a game seed.
- **FIN-4:** `_poll_response` still turns an exception from the human's handler into a pass (`finance_turn.py`, the human branch). The brief leaves this to FIN-4.
- **No owner named in the PLAN:** `finance_turn.py` still has broad `except Exception: pass` around a card's `resolve` (`_resolve_stack_item`), `dynamic_cost`, the cost query, `cast_prerequisite`, `action_log_handler` and the Dark Pool `setup_interceptors` call (`dead-code.md §I`). A card that raises still resolves as if it did nothing.
- **SRV-2:** an action after which the engine asks the human for nothing more waits 30 s and returns "action timed out (>30s)" (seen in the server demo; `finance.play.md` break 3).
