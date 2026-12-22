# FIN-1 report: the Finance bot blocks

Brief: `docs/draft-door/wave-1/FIN-1.md`. Base `7fdc571e67599f7c97b07503807635ac48429d84`, branch `hd-w1/FIN-1`.

## What a player sees differently

When anyone attacks a Finance bot (a human on the Draft door, or another bot), the bot now declares blocks. Its Traders take combat damage and can be Liquidated, and a blocked attacker no longer hits Capital. Before, the bot never blocked, so every game against it was a pure race.

## Cause

`FinanceTurnManager._run_combat` called `choose_blockers(state, opponent_id, attackers)`. The adapter takes `(state, attacker_ids, player_id)`.

- Medium raised `TypeError`. `_call_ai` swallowed it and returned `None`.
- Easy and hard looked for Traders controlled by a list, found none and returned `{}`.

The tournament and smoke wrappers already declared the adapter's signature. They forwarded the turn manager's swapped call unchanged, so they had no swap of their own to fix.

## Commits

1. `933ffe72eb7c1b1105836beebafcec028f8da94d` fix(finance): the bot blocks: call choose_blockers(state, attackers, defender)
2. The commit that adds this report (docs only). The suite ran at commit 1 (`after.head`).

## Files changed

| File | Added | Removed |
|---|---|---|
| `src/engine/finance_turn.py` | 1 | 1 |
| `scripts/play/finance_tournament.py` | 0 | 9 |
| `tests/test_finance_smoke.py` | 0 | 6 |
| `tests/test_finance_block_regression.py` (new) | 88 | 0 |
| `docs/draft-door/wave-1/reports/FIN-1.md` (new) | this file | 0 |

- `finance_turn.py`: the call is now `choose_blockers(state, attackers, opponent_id)`.
- The wrappers (`TrackingAI`, `DecisionTracker`): I deleted the pure pass-through methods: `choose_attackers` in the tournament, and `choose_blockers` and `choose_discard` in both wrappers. Each wrapper's `__getattr__` already forwards to the adapter, so the wrappers can no longer drift from the adapter's signature. `DecisionTracker.choose_attackers` (it counts) and both `mulligan_decision` methods (they turn `None` into `[]`) stay.

## Proofs

All runs are from the worktree with `PYTHONPATH=.`, unless a run says otherwise. The scratch scripts are in the unit's scratch folder (`.../scratchpad/hd/w1/FIN-1/`), not in the repository.

**1. The regression test passes at the head.** It drives `_run_combat` through the real turn manager, combat manager and pipeline. An easy, a medium and a hard defender each hold a 1/6 wall against a 3/3 attacker. The test asserts `BLOCK_DECLARED` for that pair, 3 damage on the wall, 1 damage on the attacker, and no change to Capital.

```
$ python3 -m pytest -p no:cacheprovider -q tests/test_finance_block_regression.py
3 passed in 0.84s
```

**2. The same test fails at the base.** The test file is the head's; the code is the base's.

```
$ cd hd-bots && PYTHONPATH=<hd-bots> python3 -m pytest -p no:cacheprovider -o pythonpath= -q <worktree>/tests/test_finance_block_regression.py
E       AssertionError: assert [] == [('27393c46', 'b7bdfef6')]
FAILED ...test_ai_defender_blocks_with_its_wall[easy]
FAILED ...test_ai_defender_blocks_with_its_wall[medium]
FAILED ...test_ai_defender_blocks_with_its_wall[hard]
3 failed in 0.91s
```

**3. The Finance tests pass.** Base: 365 passed. Head: 368, the 3 new ids included.

```
$ python3 -m pytest -q -p no:cacheprovider tests/test_finance*.py
368 passed in 10.91s
```

**4. The probe: AI-vs-AI games through `run_turn` (`probe_blocks.py <repo>`).** It runs 8 tournament games through the `TrackingAI` wrapper (`_run_game`, the 4 FINA starter decks, medium and hard, both seats) and 1 smoke game through the `DecisionTracker` wrapper. It counts events in `state.event_log`.

```
head (finance_turn from hd-w1/FIN-1): TOTAL attacks=137 blocks=66 combat_dmg_to_traders=132 liquidated=79
base (finance_turn from hd-bots):     TOTAL attacks=67  blocks=0  combat_dmg_to_traders=0   liquidated=0
```

Every one of the 9 head games had blocks (3 to 11 each). None of the 9 base games had any.

**5. The server path (`server_attack_demo.py <repo>`).** `SessionManager.create_session(game_mode="finance")` makes the session, and `FinanceModeAdapter.setup_game` wires the bot seat. The human sends `FIN_DECLARE_ATTACKERS` and then `FIN_END_TURN` through `GameSession.handle_action`, and the trading session runs `_run_combat`.

```
head: easy/medium/hard  blocks(attacker ok, blocker ok)=[(True, True)] wall_damage=3 raider_damage=1 bot_capital 30->30
base: easy/medium/hard  blocks(attacker ok, blocker ok)=[]             wall_damage=0 raider_damage=0 bot_capital 30->27
```

**6. suite_diff, run at `933ffe72e` with the coordinator's `run_suite.py`:**

```
$ python3 .../hd/base/suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt
NEW      tests.test_finance_block_regression::test_ai_defender_blocks_with_its_wall[easy]: passed
NEW      tests.test_finance_block_regression::test_ai_defender_blocks_with_its_wall[hard]: passed
NEW      tests.test_finance_block_regression::test_ai_defender_blocks_with_its_wall[medium]: passed
12418 base ids, 12421 after, 3 differences
```

- pytest at the head: 253 failed, 12144 passed, 24 skipped. Base: 253 failed, 12141 passed, 24 skipped.
- The 26 direct-run files exit with the same codes as at the base (`diff` is empty).
- The only differences are the 3 new ids.
- I reran the new ids twice at the head (3 passed, 3 passed) and twice on the base code (3 failed, 3 failed). They are not flaky.

**7. The deleted pass-throughs have no direct caller, and forwarding still reaches the adapter.**

- `grep -rn "TrackingAI\|DecisionTracker"` over `src scripts tests frontend/src prompts .claude` finds these Finance uses:
  - the two classes;
  - their constructors in `finance_tournament.py:206-207` and `test_finance_smoke.py:143-144`;
  - `tests/test_finance_constructed_decks.py:115`, which calls only `choose_play_action`.
- The other hits are the separate Depths classes of the same name.
- The turn manager reaches these methods only through `getattr` in `_call_ai`.

```
TrackingAI choose_attackers -> FinanceAIAdapter.choose_attackers bound to FinanceAIAdapter
TrackingAI choose_blockers -> FinanceAIAdapter.choose_blockers bound to FinanceAIAdapter
TrackingAI choose_discard -> FinanceAIAdapter.choose_discard bound to FinanceAIAdapter
DecisionTracker choose_attackers -> DecisionTracker.choose_attackers bound to DecisionTracker
DecisionTracker choose_blockers -> FinanceAIAdapter.choose_blockers bound to FinanceAIAdapter
DecisionTracker choose_discard -> FinanceAIAdapter.choose_discard bound to FinanceAIAdapter
```

## `_call_ai` swallows the error (for FIN-3)

`src/engine/finance_turn.py:1733-1747` (`_call_ai`): on `TypeError` it retries `method(args[0], args[1])`, and that `except Exception: return None` swallowed the medium tier's error. `_invoke_combat` at `:1754-1776` does the same for combat-manager calls. I left both in place, as the brief asks. FIN-3 removes the scaffolding.

## Tests deleted

None.

## Outcomes changed

No test id present at the base changed outcome. The three new ids, all passing:

- `tests.test_finance_block_regression::test_ai_defender_blocks_with_its_wall[easy]`
- `tests.test_finance_block_regression::test_ai_defender_blocks_with_its_wall[medium]`
- `tests.test_finance_block_regression::test_ai_defender_blocks_with_its_wall[hard]`

No existing Finance test changed outcome now that the bot blocks. That includes the smoke, bot-game and two-pilot block-window tests.

## Not done

None of the brief.

- The brief asked me to make the two wrappers match the adapter's signature. They already did. The swap came only from the turn manager, so fixing the turn manager was the whole fix. I deleted the wrappers' pass-throughs so the problem cannot come back.
- The prompt's base-run form (`PYTHONPATH=<hd-bots> python3 -m pytest -p no:cacheprovider <worktree test file>`) imports the worktree's code, not the base's. `pytest.ini` has `pythonpath = .`, and the rootdir is the worktree, so pytest puts the worktree first on `sys.path`. With the head code in place, that form passes 3/3. I added `-o pythonpath=` to show the failure at the base. `server_attack_demo.py` and `probe_blocks.py` print the `finance_turn.py` path they loaded.
- In `server_attack_demo.py`, the human's `FIN_END_TURN` returns `(False, 'action timed out (>30s)')`. The action is delivered and combat runs. The demo drives only `_run_trading_session`, so no later prompt sets the session's processed event. In the live loop, Settlement asks the human next and sets it. This comes from how the demo is built, not from the game.

## Breaks met that belong to another unit

- When the bot attacks a human, the engine waits 300 s for a block, and the client never shows a block prompt. This unit fixes only the bot's own blocks (FIN-4).
- All three tiers choose blocks from printed P/T (`_power`/`_toughness` in `finance_adapter.py`), not effective P/T. The combat solver is FIN-9's job, and FIN-10 swaps the adapter out.
- Hard Dark Arbitrage vs Quant is slow at both commits: 55 turns at the base and the 60-turn cap at the head (one unseeded probe game each). Bot and deck strength belong to FIN-9 and FIN-12.
