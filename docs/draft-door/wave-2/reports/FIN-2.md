# FIN-2 report: one FINA card factory, one Dark Pool flag

Brief: `docs/draft-door/wave-2/FIN-2.md`. Base `8ced7db7964ceaa91b3ebd8fab49cd0511576ecd`, branch `hd-w2/FIN-2`. Scratch files (probes, records, logs) are in the unit's scratch folder `hd/w2/FIN-2/`, not in the repository.

## What a player sees differently

- The Draft door's human deck (FINA High Frequency) holds 4 Dark Pool Flash Orders. Each now stages face-down: it leaves the hand, does not reach the graveyard, and holds the Dark Pool slot. At the opponent's next Trading Session it fires and deals 2 damage to a Trader. Before, it cost 1 Liquidity, went to the graveyard and dealt nothing.
- Spoofed Bid and Regulatory Halt (HF, in no served deck) stage and fire the same way.
- In the Dark Arbitrage deck, Dark Flow Engine and Shadow Protocol Module make each Dark Pool Order cost 1 less, as printed. Before, they discounted nothing.
- An HF card's right-click type line loses its repeated type: the server now sends no subtype for any FINA card, so "TRADER — TRADER" reads "TRADER".

What a caller sees: `src/cards/finance/fina/factories.py` is the only place a FINA card is built. Every Order carries `_dark_pool` and `_dark_pool_consumer` (bools). No card carries `dark_pool`.

## Commits

1. `3fa453de3b85e9a2a2280ab6585ab3c1d924c101` refactor(finance): one FINA card factory module with one Dark Pool flag
2. `7b92267fa5b88448eb83cce34d2c0210c3836bea` test(finance): each Dark Pool Order stages and fires through run_turn
3. The commit that adds this report (docs only). The suite ran at commit 2 (`after.head`).

## Files changed

| File | Added | Removed |
|---|---|---|
| `src/cards/finance/fina/factories.py` (new) | 174 | 0 |
| `src/cards/finance/fina/high_frequency.py` | 28 | 254 |
| `src/cards/finance/fina/derivatives.py` | 8 | 160 |
| `src/cards/finance/fina/quant.py` | 13 | 132 |
| `src/cards/finance/fina/dark_arbitrage.py` | 29 | 213 |
| `tests/test_finance_card_bugs.py` | 40 | 20 |
| `tests/test_finance_dark_pool_orders.py` (new) | 391 | 0 |
| `docs/draft-door/wave-2/reports/FIN-2.md` (new) | this file | 0 |

- `factories.py`: `make_trader`, `make_order`, `make_strategy`, `make_asset`, `make_structure`, `make_derivative` and `dark_pool_setup`. Each takes only parameters some card passes. The domain is `"FINA"`. `text` and `rarity` are keyword-only and required. No factory adds a subtype. `dark_pool_setup(obj, state, effect)` is DA's helper with `duration="until_leaves"`, the one measured to fire from the staged slot in EXILE.
- The four card files import the factories. Deleted: the four factory copies, `_int_cost`, `_parse_cost`, `_cost_int`, HF's `_make_dark_pool_setup` (it used `while_on_battlefield`, never active in EXILE), DA's own `dark_pool_setup`, HF's guarded engine import with `_HAS_FINANCE` and the unused `ensure_finance_state`/`get_dark_pool`/`set_dark_pool`, HF's `getattr(EventType, ...)` guards (now `EventType.FIN_PLAY_CARD`), Low-Latency Strike's `cast_effect` adapter, its assignment and its comment, and the unused imports: `Characteristics` in all four files, plus HF's `make_end_step_trigger` and Quant's `make_upkeep_trigger`, which were already unused at the base.
- The three HF Dark Pool Orders each get a setup, `_dark_pool_flash_order_setup` and so on, that calls `dark_pool_setup` with the card's `(event, state, obj)` effect. The effect functions keep their names and signatures for `tests/test_finance_hf_pending_choice.py`.
- The four flag readers read `_dark_pool` only: Dark Flow Engine, Shadow Protocol Module, Phantom Pool Operator (DA) and Spoof Bot Flotilla (HF).
- Brief premises that were off, and what I did:
  - "Every card passes its rarity": 17 DA cards took DA's factory default, `"common"`. They now pass `rarity="common"`, so their rarity is unchanged.
  - Three Quant calls passed `text` positionally (Smart Beta Compounder, Pricing Model Oracle, Monte Carlo Simulator). They now pass `text=`.
- `tests/test_finance_card_bugs.py`:
  - `test_bug3_low_latency_strike_card_has_cast_effect_attribute` is replaced by `test_bug3_low_latency_strike_played_lets_sick_alpha_strike_trader_attack`. The new test plays Retail Flow Chaser ("Alpha Strike.") and then Low-Latency Strike through `_play_card_action`. It checks that Low-Latency Strike is cast onto the stack and resolves, and that the Trader is then in `get_legal_attackers`. It asserts only what the text says.
  - The bug-3 docstring now says what the test does.
  - `test_bug28_dark_flow_engine_reduces_cost` loses its check of the `dark_pool` attribute, and its docstring's point 2 now names the one flag.
  - One line outside the named ranges: the `_run_all` list at the end of the file names the replaced test. It now names the new one, so `python3 tests/test_finance_card_bugs.py` still runs (74 passed).

## Open items reproduced at the base, before any edit

1. **HF Dark Pool Orders never stage.** I ran `fin_dp_probe.py` (Order created in hand) and `fin_dp_probe_from_library.py` (Order drawn). Both gave the same result:
   ```
   Dark Pool Flash Order  in_zone_lists=['graveyard_…'] staged=False market_events=0 damage=[] …
   Spoofed Bid            in_zone_lists=['graveyard_…'] staged=False market_events=0 damage=[] …
   Regulatory Halt        in_zone_lists=['graveyard_…'] staged=False market_events=0 damage=[] …
   Internalization Order  in_zone_lists=[] staged=True market_events=1 damage=[3] …
   Off-Exchange Position  in_zone_lists=['hand_…'] staged=False market_events=0 …
   ```
   The other 7 DA Orders each staged and fired once.
2. **The discounts do nothing.** `discount_probe.py` stages Internalization Order ({3}):
   ```
   no discounter:          spent=3
   Dark Flow Engine:       spent=3
   Shadow Protocol Module: spent=3   (module attached_to trader: True)
   ```
   At the head: `spent=3`, `spent=2`, `spent=2`.
3. **The human path.** `human_dp_probe.py`, with a DA Order:
   ```
   Internalization Order: play=(True, 'Action accepted') staged=True bot_session_finished=True market_events=1 pending_choice_for=human client_sees_choice=True target_damage_before_answer=0
   ```
4. **A fired Order is in no zone.** In the same probes, after firing, each DA Order has `zone=EXILE` and `in_zone_lists=[]`.

## Proofs

All runs are from the worktree with `PYTHONPATH=.`.

**1. Card shapes** (`shapes_dump.py` at base and head, then `shapes_compare.py`). Cards: 173 and 173, same keys. Every difference, grouped:

| Field | Cards | Reason |
|---|---|---|
| `subtypes` `["Trader"]` → `[]` | 19 | HF Traders: factory subtype removed |
| `subtypes` `["Market Order"]` → `[]` | 13 | 8 HF Orders, 5 Derivatives Orders |
| `subtypes` `["Strategy"]` → `[]` | 6 | HF |
| `subtypes` `["Asset"]` → `[]` | 5 | HF |
| `subtypes` `["Dark Pool Order"]` → `[]` | 3 | HF Dark Pool Orders |
| `subtypes` `["Derivative"]` → `[]` | 2 | HF |
| `subtypes` `["Structure"]` → `[]` | 2 | HF |
| `_dark_pool` absent → `true` | 3 | the HF Dark Pool Orders |
| `_dark_pool` absent → `false` | 20 | the other HF, Derivatives and Quant Orders (8 + 5 + 7) |
| `_dark_pool_consumer` absent → `false` | 23 | the same 23 Orders |
| `dark_pool` `true` → absent | 3 | HF Dark Pool Orders |
| `dark_pool` `false` → absent | 8 | other HF Orders |
| `cast_effect` → absent | 1 | Low-Latency Strike |
| `setup_interceptors` qualname | 3 | `_make_dark_pool_setup.<locals>.setup` → `_dark_pool_flash_order_setup`, `_spoofed_bid_setup`, `_regulatory_halt_setup` |

The subtypes total 50: 45 HF cards and the 5 Derivatives Orders. Every other field is equal on all 173 cards: name, cost, domain, text, rarity, types, power, toughness, `cast_prerequisite`, `dynamic_cost`, `setup_in_graveyard`, the `resolve` qualname, the other setup qualnames, and every other attribute of the definition and its characteristics.

**2. Decks.** All 11 decks in `FINANCE_DECKS` give the same card names in the same order: `cmp decks_base.json decks_head.json` is equal, 40 cards each.

**3. Regression tests.**

```
$ python3 -m pytest -q -p no:cacheprovider tests/test_finance_dark_pool_orders.py tests/test_finance_card_bugs.py
152 passed, 3 xfailed in 0.99s
```

At the base, with everything committed, I reversed only the source change (`git diff 8ced7db79..HEAD -- src/cards/finance/fina/{factories,high_frequency,derivatives,quant,dark_arbitrage}.py | git apply -R`), ran the same command, then ran `git checkout --` on those five files. `git status` was clean afterwards.

```
FAILED tests/test_finance_dark_pool_orders.py::test_the_cases_are_every_dark_pool_order
FAILED tests/test_finance_dark_pool_orders.py::test_dark_pool_order_stages_then_fires_once[Dark Pool Flash Order]
FAILED tests/test_finance_dark_pool_orders.py::test_dark_pool_order_stages_then_fires_once[Spoofed Bid]
FAILED tests/test_finance_dark_pool_orders.py::test_dark_pool_order_stages_then_fires_once[Regulatory Halt]
FAILED tests/test_finance_dark_pool_orders.py::test_dark_pool_order_effect_as_printed[Dark Pool Flash Order]
FAILED tests/test_finance_dark_pool_orders.py::test_dark_pool_order_effect_as_printed[Spoofed Bid]
FAILED tests/test_finance_dark_pool_orders.py::test_dark_pool_order_effect_as_printed[Regulatory Halt]
FAILED tests/test_finance_dark_pool_orders.py::test_dark_flow_engine_makes_a_dark_pool_order_cost_one_less
FAILED tests/test_finance_dark_pool_orders.py::test_shadow_protocol_module_makes_a_dark_pool_order_cost_one_less
9 failed, 143 passed, 3 xfailed in 1.14s
```

- The 3 HF stage cases fail at the "after the stage" assertion. `tests/test_finance_dark_pool_orders.py:335` is `assert r.order.id not in r.after_stage["graveyard"]`: the card is in the graveyard.
- The two discount tests fail with `assert 3 == (3 - 1)`.
- The census `test_the_cases_are_every_dark_pool_order` fails because at the base only the 9 DA Orders carry `_dark_pool`.
- The 9 DA cases pass at both commits, in both tests. They are proofs, not regression tests. So do the bug-3 and bug-28 tests.
- I split "each case asserts" into two parametrized tests over the same 12 Orders: `stages_then_fires_once` and `effect_as_printed`. A strict xfail on a whole case would have hidden that Crossed Market and Payment for Order Flow do stage and fire.

**4. The Finance suite.**

```
$ python3 -m pytest -q -p no:cacheprovider tests/test_finance*.py tests/test_fina.py tests/test_fin_*.py
43 failed, 512 passed, 3 xfailed in 8.68s
```

All 43 failures are in `tests/test_fin_interceptors.py`, a Final Fantasy (MTG) card file. All 43 fail at the base too (matched id by id against `base.xml`). None is a Finance test.

**5. No caller left** (`git grep -P` at HEAD over `.claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`; full output in `proof5_grep.txt`):

- `_int_cost`, `_parse_cost`, `_cost_int`, `_HAS_FINANCE`, `_low_latency_strike_cast_effect`: no hit.
- The `dark_pool` attribute (`["']dark_pool["']` or `.dark_pool`): no hit. `dark_pool=` appears only as `make_order`'s parameter (13 cards), plus two comments that name that parameter.
- `_make_dark_pool_setup`: one hit, the known docstring `tests/test_finance_hf_pending_choice.py:125`. I did not edit it (not my file).
- `dark_pool_setup` (the name is kept): `factories.py`, its 12 callers in HF and DA, and a comment at `src/engine/finance_turn.py:826`, which is still true.
- `cast_effect`:
  - the engine branch FIN-3 deletes (`finance_turn.py:1200`) and its comment at `:1163`;
  - prose in `.claude/commands/new-set.md:253` (a past bug in which the engine "only checked `cast_effect`") and the docstring of `scripts/new_set/wire_set.py:25`. Neither file is mine, so I left both;
  - local closures named `cast_effect` in MTG and custom card files. They are not this attribute.

**6. Imports.** `python3 -c "import src.server.main"` exit 0. `python3 -c "from src.cards.finance import FINANCE_DECKS"` exit 0 (11 decks).

**7. The recording** (`python3 -m tests.server.snapshot_recorder finance --out finance_head.json`, diffed leaf by leaf with `finance_base.json`). 1,233 leaf differences in 3 groups:

```
  990 len   .snapshots[*].state.battlefield[*].subtypes   1 -> 0
   34 len   .snapshots[*].state.graveyard.#2[*].subtypes  1 -> 0
  209 len   .snapshots[*].state.hand[*].subtypes          1 -> 0
```

Each one is an HF card losing its factory subtype:

| Card | Subtype removed | Count |
|---|---|---|
| Front-Running Algo | Trader | 287 |
| Retail Flow Chaser | Trader | 201 |
| Flash Crash Bot | Trader | 137 |
| Ticker Tape Derivative | Derivative | 135 |
| Bandwidth Predator | Trader | 126 |
| Latency Arbitrageur | Trader | 123 |
| Spoofing Algo | Trader | 115 |
| Fill-or-Kill Executor | Trader | 74 |
| Momentum Ignition | Strategy | 35 |

The total is 1,233. Every card in the list is HF, and no card keeps a subtype. Nothing else differs, so play did not change. I did not commit the recording.

**8. suite_diff** (`run_suite.py` at `7b92267fa`, then `suite_diff.py`):

```
$ python3 .../hd/base2/run_suite.py <worktree> .../hd/w2/FIN-2 after
pytest exit 1
direct files 17
(after.pytest.log: 254 failed, 12731 passed, 205 skipped, 152 xfailed, 53 warnings in 184.93s)
$ python3 .../hd/base2/suite_diff.py base.xml after.xml --deleted --direct base_direct.txt after_direct.txt
CHANGED  tests.server.test_client_state_snapshots::test_client_state_matches_recording[finance]: passed -> failure
MISSING  tests.test_finance_card_bugs::test_bug3_low_latency_strike_card_has_cast_effect_attribute (was passed)
NEW      tests.test_finance_card_bugs::test_bug3_low_latency_strike_played_lets_sick_alpha_strike_trader_attack: passed
NEW      tests.test_finance_dark_pool_orders::… (28 ids: 25 passed, 3 strict xfails reported as skipped)
13314 base ids, 13342 after, 31 differences
```

- In the junit files: base 12707 passed, 253 failed, 354 skipped. After: 12731 passed, 254 failed, 357 skipped.
- The 17 direct-run files exit as at the base (`diff base_direct.txt after_direct.txt` is empty).
- Every difference is one the brief allows: the Finance recording (on purpose, proof 7), the replaced bug-3 id, and the new ids.
- Reruns, twice each: at the base checkout (`hd-bots`, `8ced7db79`), the recording test and the old bug-3 test gave `2 passed`, `2 passed`. At the head, the recording test, the new bug-3 test and `tests/test_finance_dark_pool_orders.py` gave `1 failed, 26 passed, 3 xfailed` twice, and the one failure is the recording. No id is flaky.

## Each Dark Pool Order at the head

Each Order is played between two bot seats on `run_turn` and drawn from its owner's library.

| Order | Staged (cost) | Fired once at the opponent's session | Effect seen |
|---|---|---|---|
| Dark Pool Flash Order | yes ({1}) | yes | Order Router took 2 |
| Spoofed Bid | yes ({2}) | yes | Speed Advantage Desk 3 → 0 power |
| Regulatory Halt | yes ({2}) | yes | Speed Advantage Desk tapped |
| Iceberg Order | yes ({1}) | yes | Order Router took 1, owner drew 1 |
| Off-Exchange Position | yes ({2}, after Iceberg Order filled the slot) | yes | Speed Advantage Desk 3 → 0 power |
| Block Trade Sweep | yes ({2}) | yes | Tick Sniper destroyed |
| Crossed Market | yes ({2}) | yes; re-stages, fires again on the owner's session | strict xfail: "FIN-6: Crossed Market writes fin_cant_block_<id> and fin_cant_attack_<id>, and nothing reads them". The target is still a legal blocker. |
| Hidden Aggression | yes ({2}) | yes | owner's Speed Advantage Desk 3 → 5 power, during the opponent's turn |
| Internalization Order | yes ({3}) | yes | Order Router took 3 |
| Payment for Order Flow | yes ({2}) | yes; re-stages, fires again on the owner's session | strict xfail: "FIN-6: Payment for Order Flow adds 1 Liquidity capped at the turn's maximum, which the refill already reached; its text says gain 3". Measured: available 6 with maximum 6. |
| Pre-Positioned Strike | yes ({3}) | yes | opponent's Capital 30 → 28 |
| Coordinated Block Strategy | yes ({2}) | yes | both Order Routers took 1, owner drew 1 |

`test_fired_dark_pool_order_goes_to_its_owners_graveyard` is a strict xfail ("FIN-6: a fired Dark Pool Order is in no zone"). The fired Dark Pool Flash Order is in EXILE, and the owner's graveyard is `[]`.

## The human path at the head (open item 3)

`human_dp_probe.py` at the head, with Dark Pool Flash Order:

```
Dark Pool Flash Order: play=(True, 'Action accepted') staged=True bot_session_finished=True market_events=1 pending_choice_for=human client_sees_choice=True target_damage_before_answer=0
   client pending_choice: {'choice_type': 'target', 'prompt': 'Choose an opposing Trader to deal 2 damage', 'min_choices': 1, 'max_choices': 1, …} options: [('Risk Manager', 'P/T 1/4')]
   bot session events after the fire: ['FIN_MARKET_EVENT', 'PHASE_END']
   answered: True  target_damage_after_answer= 2
```

- The human stages the card through `GameSession.handle_action`.
- When the bot's Trading Session starts, the Dark Pool fires. The client state then carries a pending `target` choice for the human, with each opposing Trader at its printed P/T.
- The bot's Trading Session, combat included, runs to its end without waiting.
- No damage is dealt until the human answers. The answer deals 2.
- So the damage lands after the bot's attack, or never if the human does not answer. I did not fix this: it is FIN-4's.

## Tests deleted

None. One test id is replaced (see Outcomes changed).

## Outcomes changed

- `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[finance]`: passed → failed, on purpose. HF cards no longer carry a subtype (proof 7). The wave's integration re-records Finance.
- `tests/test_finance_card_bugs.py::test_bug3_low_latency_strike_card_has_cast_effect_attribute`: replaced by `test_bug3_low_latency_strike_played_lets_sick_alpha_strike_trader_attack` (passes). The attribute it asserted is deleted.
- New, all passing: `tests/test_finance_dark_pool_orders.py`, 28 ids. They are `test_the_cases_are_every_dark_pool_order`, 12 `test_dark_pool_order_stages_then_fires_once[...]`, 12 `test_dark_pool_order_effect_as_printed[...]` and the two discount tests. Of these, 3 are strict xfails: `effect_as_printed[Crossed Market]`, `effect_as_printed[Payment for Order Flow]` and `test_fired_dark_pool_order_goes_to_its_owners_graveyard`.

## Not done

- Nothing in the brief is left undone.
- The brief's step 9 asks for "one parametrized test" whose cases assert the stage, the fire and the effect. I wrote two parametrized tests over the same 12 Orders, so that the two strict xfails cover only the effect (see proof 3).
- I ran a read-only `git stash list` by mistake while checking the lint. It changed nothing.

## Breaks for other units

- FIN-6: Low-Latency Strike's text says "Each of your Traders with Alpha Strike". `_low_latency_strike_apply` clears summoning sickness on every Trader its controller controls.
- FIN-6: a fired Dark Pool Order is in no zone (open item 4). Staging (`finance_turn.py:817-822`) sets `zone=EXILE` without adding the card to any zone list, and the system trigger (`finance.py:202-211`) only empties the slot. Strict xfail `test_fired_dark_pool_order_goes_to_its_owners_graveyard`.
- FIN-6: Crossed Market's `fin_cant_block_*` and `fin_cant_attack_*` are written and never read. Strict xfail.
- FIN-6: Payment for Order Flow gives 1 Liquidity capped at the turn's maximum, which is 0 after the Pre-Market refill. Its text says 3. Strict xfail.
- FIN-6 (with §3.6's Order timing): Hidden Aggression fires on the opponent's Trading Session, so its +2/+0 lands on the owner's Trader during the opponent's turn, when it cannot attack.
- FIN-3 / FIN-6 (`finance_turn.py:826-845`): staging re-runs `setup_interceptors` but registers nothing. The turn manager has no `game`, and the pipeline has neither `register_interceptor` nor `interceptors`. The new ids are appended to `obj.interceptor_ids` but registered nowhere (`staging_registration_probe.py`: one live `until_leaves` trigger before and after staging, two ids on the object). The trigger that fires is the one `create_object` registered when the card was made. A drawn card keeps it, because DRAW emits no ZONE_CHANGE. A Dark Pool Order whose trigger a ZONE_CHANGE removed (for example, discarded and later returned to hand) would stage and fire nothing. This is a guess from reading the code, not probed.
- FIN-4: the human's Dark Pool choice does not pause the bot's turn (open item 3, above).
- FIN-5: the choice options for a Dark Pool target show printed P/T ("P/T 1/4"), not the board's numbers (`finance.play.md` break 9). FINM cards still carry a subtype that repeats their type next to their family tag (for example `('Activist', 'Asset')`), so the type-line fix is still needed for FINM.
- FIN track, whoever next edits it: `tests/test_finance_hf_pending_choice.py:125` names the deleted `_make_dark_pool_setup` in a docstring.
- FIN-6 (dead code in a card file): `derivatives.py:1510` assigns `discount_key` and never reads it (ruff F841, present at the base).
- Wave integration: `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[finance]` changes on purpose (proof 7). Re-record Finance on the merged head.
