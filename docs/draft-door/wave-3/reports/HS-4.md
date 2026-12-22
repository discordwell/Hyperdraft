# HS-4 report: one cost rule on every Hearthstone path, and cost auras that act only from the board

Branch `hd-w3/HS-4`, base `7851c1f6f986837a3fc74d52d7ca87354c597205` (code equal to hd-bots at `2851400b8`). Written 2026-12-13. `<scratch>` below is this unit's scratch folder `hd/w3/HS-4/`, outside the repository.

## What changed for a player or a caller

- **A human Mage with a Sorcerer's Apprentice in play pays 1 less for a spell**, and a minion costs what it prints: Mana Wyrm (1) is cast with 1 mana. At the base the human paid 1 more for every card.
- **Preparation makes the next spell this turn cost 3 less, for a human and for the bot.** A Yeti still costs 4, and once one spell is cast the next Fireball costs 4. At the base it made every human card cost 3 more for the turn, and the legal list and the bot spent its discount on Preparation itself.
- **The Riftclash Throne makes each turn's first spell cost 2 less**, for the seat whose turn it is, on every path. At the base it made every human card cost 2 less all turn and gave the bot and the legal list nothing.
- **Void Matrix makes its owner's spells cost 1 less while it is in play**, on every path; after a return to the hand the discount is gone and after a replay it is 1, not 2.
- **Void Anchor (served, Stormrift Cryomancer), Mana Wraith and Pint-Sized Summoner change costs only while on the battlefield.** With the bot's Void Anchor in its library, a human's Yeti and Fireball cost 4, not 3.
- **Pint-Sized Summoner no longer discounts the turn it enters** (it is itself the first minion played that turn); its discount starts at its controller's next turn start.
- **Void Anchor keeps its Rift Storm armor after a return to the hand and a replay.** At the base its `permanent` leave cleanup kept its setup from running again, so the armor trigger was lost (`<scratch>/probe_replay.py`).
- **A caller** prices a card with `effective_cost(card, player_id, state)` in `src/engine/hearthstone_cost.py`. The human path, `apply_hearthstone_action` (through `_execute_card_play`) and the legacy bot all call it, and all write `player.cost_modifiers` in one convention.
- Unchanged: hero-power costs on every path (printed, until HS-6), the human path's missing secret branch and dropped spell targets (HS-6, HS-7), every card's text, stats and deck list, and every served card's price with no modifier (`<scratch>/probe_unmodified_prices.py`: 290 deck-card prices, identical at the base and the head on the legal list, the bot with a state and the bot without one).

## Commits

1. `9f39d5bf1` feat(hearthstone): one cost module with effective_cost and a battlefield-only cost aura (step 2; the module and its unit tests)
2. `54eb6d0fa` fix(hearthstone): price every card play through effective_cost on all three paths (step 3; regression tests 1, 6, 9 and guard 7; `test_zone_gating.py`'s import)
3. `a03a1d3b2` fix(hearthstone): cost auras act only from the battlefield, in the one convention (step 4; regression tests 2, 3, 4, 5, 8; the four edited tests; the module's modifier ids name their card)
4. This report (docs only), then the suite_diff section (docs only).

Steps 0, 1, 5 and 6 changed no file. The tests of step 1 were written first (the whole file, `<scratch>/test_hearthstone_cost.full.py`) and run against the base paths and cards with only the module added: all 27 regression ids failed and the 10 module and guard ids passed. Each was then committed with the step that makes it pass.

## Files changed (added / removed)

| File | + | - |
|---|---|---|
| `src/engine/hearthstone_cost.py` (new) | 220 | 0 |
| `src/engine/hearthstone_turn.py` | 6 | 16 |
| `src/engine/hearthstone_legal_actions.py` | 8 | 44 |
| `src/ai/hearthstone_adapter.py` | 13 | 57 |
| `src/cards/hearthstone/riftclash.py` | 11 | 104 |
| `src/cards/hearthstone/classic.py` | 3 | 94 |
| `src/cards/hearthstone/stormrift.py` | 2 | 24 |
| `tests/test_hearthstone_cost.py` (new) | 591 | 0 |
| `tests/test_riftclash_legendaries.py` | 6 | 6 |
| `tests/hearthstone/unhappy/test_hs_unhappy14.py` | 2 | 0 |
| `tests/hearthstone/unhappy/test_hs_unhappy28.py` | 2 | 0 |
| `tests/test_zone_gating.py` | 2 | 2 |
| `docs/draft-door/wave-3/reports/HS-4.md` (new) | this file | 0 |

## The one function as built

`src/engine/hearthstone_cost.py` imports only `src.engine.types`.

```python
printed_cost(card) -> int
pricing_modifiers(card, player_id, state) -> list[dict]
effective_cost(card, player_id, state) -> int
spend_modifiers(player, modifiers: list[dict]) -> None
cost_aura(obj, card_type, amount, *, seats: Literal["you", "enemies", "all"], state,
          floor=0, first_each_turn=False) -> list[Interceptor]
```

The convention, as the module docstring states it: a cost modifier is a dict on `player.cost_modifiers` with `card_type` (a `CardType`; it prices that player's cards of the type), `amount` (positive lowers the cost, negative raises it), and optionally `floor` (default 0: the discounts stop at this cost, and a card whose own cost is below it keeps its own cost), `uses_remaining` (how many more plays it prices; each play it prices spends one, and at 0 it is removed), `duration` (`this_turn` modifiers are dropped at the end of their player's turn, `HearthstoneTurnManager._run_end_phase`), `id` and `source`.

- `effective_cost`: the printed cost, or `card_def.dynamic_cost(card, state)` when the definition has one (no `except`), minus each pricing modifier's `amount`; never below `min(base, highest pricing floor)`, never below 0. Summoning Portal leaves a 0-cost minion at 0 and a 2-cost minion at 1.
- Each path takes `pricing_modifiers` before the card resolves and calls `spend_modifiers` once it is paid for (the human path right after each payment; `_execute_card_play` and the bot at their old spending sites). A modifier the card's own effect writes is not in that list, so Preparation does not spend its own discount.
- `cost_aura` writes one modifier per named seat, with id `<card name>_<object id>_<TYPE>_<seat>` (for example `mana_wraith_<id>_MINION_<seat>`), so it is never written twice. Without `first_each_turn` it writes at setup when the card is on the battlefield and on each `ZONE_CHANGE` into it. With `first_each_turn` it writes `uses_remaining` 1 and `duration` `this_turn` for a named seat at that seat's `TURN_START`. A `ZONE_CHANGE` off the battlefield or an `OBJECT_DESTROYED` removes it. Its writer interceptor is `while_on_battlefield` and its remover `until_leaves`, so a card that leaves loses both, and when it enters again its setup runs anew with its other interceptors. That is why Void Matrix and the Throne do not use `make_cost_reduction_aura`, whose `permanent` interceptors would stop setup from rerunning and drop the Frost Wraith token and the Throne's draws after a return to the hand.

## Step 0's table, at the base and at the head

Rebuilt path-neutral as `<scratch>/probe_table.py` (the planning probes import `_mana_cost`, which this unit deletes). "human N (spent N)" is the least mana with which `_execute_human_card_play` plays a fresh copy; "legal N" is the least mana with which `legal_hearthstone_actions` offers it; "bot N" is `HearthstoneAIAdapter(difficulty="hard")._get_mana_cost`. The planning probes (`probe_cost.py`, `probe_prep.py`, `probe_anchor.py`) were also run at the base and reproduced every row of the brief (`<scratch>/step0_probes_base.txt`).

| Case | Base (`<scratch>/table_base.txt`) | Head (`<scratch>/table_head.txt`) |
|---|---|---|
| Apprentice in play; Mana Wyrm (1) | legal 1, bot 1, human 2 (spent 2) | legal 1, bot 1, human 1 (spent 1) |
| Preparation by the human; Fireball, Yeti, second Fireball | Fireball legal 1 bot 1, Yeti 4; human Fireball 7 (spent 7), second 7 | Fireball legal 1 bot 1, Yeti 4; human Fireball 1, second 4 |
| Preparation by the legal path | modifier gone; Fireball 4 | modifier kept; Fireball 1; after one Fireball, 4 |
| Preparation by the bot | modifier gone; Fireball 4 | modifier kept; Fireball 1; after one Fireball, 4 |
| Throne, `TURN_START` | modifier `('spell', -2)`; legal/bot Fireball 4; human Yeti 2 then 2, Fireball 2 then 2, never spent | modifier `(SPELL, 2, uses 1)`; legal/bot Fireball 2, Yeti 4; human Yeti 4 then 4, Fireball 2 then 4, spent |
| Void Matrix in play / returned / replayed / destroyed | `('spell', -1)`; legal/bot Fireball 4; stays after return; two after replay; legal/bot 4 throughout | `(SPELL, 1)`; Fireball 3, Yeti 4; none after return (4); one after replay (3); none after destroy (4) |
| Mana Wraith in A's library or hand | both seats `(MINION, -1)`; both Yetis 5 | no modifier; both Yetis 4 |
| Pint-Sized in A's library or hand | A `(MINION, 1, uses 1)`; A Yeti 3 | no modifier; A Yeti 4 |
| Void Anchor in A's library or hand | B `(MINION, -1)`; B Yeti 5 | no modifier; B Yeti 4 |
| Void Anchor in the bot's library; human Yeti, Fireball with 3 mana | both played, spent 3 | both refused, spent 0 |
| Rift Conflagration; hero power | `('hero_power', -2, 1)`; legal offers at 2 and 3; bot won't with 1, spends 2; `use_hero_power` with 1: False | `(HERO_POWER, 99, 1)`; the same three answers |

## Proofs

All run from the worktree root with `PYTHONPATH=.`.

1. **Regression tests fail at the base and pass at the head.** With everything committed (`git status --short` empty):
   ```
   git diff 7851c1f6f986837a3fc74d52d7ca87354c597205..HEAD -- src/engine/hearthstone_turn.py src/engine/hearthstone_legal_actions.py src/ai/hearthstone_adapter.py src/cards/hearthstone | git apply -R
   python3 -m pytest -q -p no:cacheprovider tests/test_hearthstone_cost.py -rA
   git checkout -- src/engine/hearthstone_turn.py src/engine/hearthstone_legal_actions.py src/ai/hearthstone_adapter.py src/cards/hearthstone
   git status --short    # empty
   ```
   Base run (`<scratch>/proof1_base.log`): `27 failed, 10 passed in 1.58s`. Failed: test 1 ×3 paths, test 2 ×3, test 3 ×3, test 4 ×12, test 5 ×3, test 6, test 8 (it lists `riftclash.py:1054 card_type 'hero_power'` and the two `'spell'` writers), test 9. Passed: the 9 module tests and guard 7. Test 9 state by state at the base (`<scratch>/test9_by_state.py`):
   ```
   no modifier                            failing cards by path none
   Sorcerer's Apprentice                  failing cards by path {'human': 175} | first: Mage: Mana Wyrm: effective_cost 1, the human could not play it with 1
   after Preparation                      failing cards by path {'human': 175} | first: Mage: Mana Wyrm: effective_cost 1, the human could not play it with 1
   the Throne at a turn start             failing cards by path {'human': 279} | first: Mage: Mirror Image: effective_cost 1, the human played it with 0
   Void Matrix                            failing cards by path {'human': 279} | first: Mage: Mirror Image: effective_cost 1, the human played it with 0
   an enemy Void Anchor                   failing cards by path {'human': 279} | first: Mage: Mirror Image: effective_cost 1, the human played it with 0
   an enemy Mana Wraith                   failing cards by path {'human': 279} | first: Mage: Mirror Image: effective_cost 1, the human played it with 0
   Pint-Sized Summoner at a turn start    failing cards by path {'human': 175} | first: Mage: Mana Wyrm: effective_cost 0, the human could not play it with 0
   ```
   Head run: `37 passed` (`<scratch>/proof1_head.log`); every state `none` (`<scratch>/test9_by_state_head.txt`).
2. **The Hearthstone tests.** `python3 -m pytest -q -p no:cacheprovider <the 160 domain files> tests/test_zone_gating.py tests/test_mtg_engine_rules.py --junitxml=...`: base `5517 passed, 3 xfailed`; head `5517 passed, 3 xfailed` on the rerun that counts, compared id by id (`<scratch>/junit_diff.py`). One head run had `1 failed`: `tests/hearthstone/unhappy/test_hs_unhappy96.py::TestNatPagle::test_nat_pagle_50_percent_draw`, which then passed 3 of 3 reruns; it is flaky (below). Four tests flipped on the first head run and were edited (below); after the edits they pass.
3. **The domain.** `scripts/ci_quick.sh --base 7851c1f6f986837a3fc74d52d7ca87354c597205 hearthstone`: `domain: hearthstone` (161 files with the new one; no escalation to `full`), `5494 passed, 3 xfailed, 2 warnings in 25.39s`, `ci_quick: hearthstone passed.`
4. **Nothing deleted has a caller.** `git grep -n -w -e _mana_cost -e _consume_cost_modifiers HEAD -- .claude .codex scripts prompts src frontend/src tests` lists only `src/ai/finance_adapter.py` (15 lines, its own `_mana_cost`). At the base it also lists `hearthstone_legal_actions.py:187, :245, :259, :353, :428, :446, :470, :579` and `tests/test_zone_gating.py:133, :138`. `git grep -n "cost_modifiers" -- src/engine/hearthstone_turn.py src/engine/hearthstone_legal_actions.py src/ai/hearthstone_adapter.py` lists only `hearthstone_turn.py:477-478`, the end-of-turn `this_turn` filter.
5. **The puzzles.** `python3 -m pytest -q -p no:cacheprovider tests/ai/hearthstone/test_puzzles.py`: `82 passed, 3 xfailed` at the head, the same as at the base. No position moved.
6. **Imports.** `python3 -c "import src.cards.hearthstone"` exit 0; `python3 -c "import src.server.main"` exit 0.
7. **The recording.** `python3 -m tests.server.snapshot_recorder hearthstone --out <scratch>/hearthstone.head.json` (exit 0, `[recorder] end point 24`), then `first_difference(load_fixture('hearthstone'), <that file>)`: `None`. Unchanged.
8. **suite_diff**: only the 37 new ids differ, all passed (last section).

## Test 9

`test_the_three_paths_agree_on_every_served_card` covers the 15 served decks (290 distinct card entries per deck, summed) under 8 states: 2,320 card checks, 1,400 human-path minion and weapon plays, and 282 checks the legal list never offers with 10 mana (Frierenrift cards without affinity cost 99; spells with no target). It took 3.7 s to 6.5 s on this machine (the test fails past 30 s). It uses one game per deck and state for the checks that change nothing, and builds that game again after each human play (0.5 ms a game), so every card is checked in the named state. The spent mana is read as the card's zone change arrives, before a battlecry (Aurelia's sets the mana to 10).

## Tests added, edited, flipped

Added: the 37 ids of `tests/test_hearthstone_cost.py`: `test_printed_cost_sums_the_numbers_in_braces`, `test_a_floor_limits_only_how_far_the_discounts_go`, `test_effective_cost_starts_from_a_dynamic_cost_and_never_goes_below_zero`, `test_only_modifiers_of_the_cards_types_and_its_players_price_it`, `test_spending_spends_only_the_modifiers_that_priced_the_card`, `test_a_cost_aura_writes_once_for_each_named_seat_while_on_the_battlefield[you|enemies|all]`, `test_a_first_each_turn_aura_writes_at_each_named_seats_turn_start`, `test_preparation_makes_the_next_spell_cost_3_less_on_every_path[human|legal|bot]`, `test_the_throne_discounts_each_turns_first_spell_only[human|legal|bot]`, `test_void_matrix_discounts_its_owners_spells_while_in_play[human|legal|bot]`, `test_a_cost_aura_in_a_hand_or_library_changes_no_cost[{A,B}-{hand,library}-{Void Anchor,Mana Wraith,Pint-Sized Summoner}]` (12), `test_cost_auras_on_the_battlefield[human|legal|bot]`, `test_a_human_mage_with_an_apprentice_in_play_casts_mana_wyrm_with_one_mana`, `test_hero_powers_stay_at_their_printed_cost_on_every_path`, `test_every_cost_modifier_writer_uses_the_one_convention`, `test_the_three_paths_agree_on_every_served_card`. All pass at the head.

Deleted: none.

Edited (each passed at the base with its old body and passes at the head with its new one; the id is kept):

- `tests/test_riftclash_legendaries.py::test_void_matrix_discount_and_wraith_token`: asserted the old convention (`card_type == "spell"`, `amount == -1`, key `source_id`); now `CardType.SPELL`, `amount == 1`, key `source`. Its death check read `source_id`, which no longer exists and would pass vacuously, so it reads `source` too.
- `tests/test_riftclash_legendaries.py::test_rift_conflagration_discounts_next_hero_power`: asserted `"hero_power"` and `amount == -2`; the card says "costs (0)", so it now asserts `CardType.HERO_POWER` and `amount == 99`.
- `tests/hearthstone/unhappy/test_hs_unhappy14.py::test_pint_sized_summoner_first_minion_cheaper` and `tests/hearthstone/unhappy/test_hs_unhappy28.py::TestPintSizedSummoner::test_pint_sized_adds_modifier`: asserted a discount right after the card is created on the battlefield, with no turn start. The text gives the first minion played each turn 1 less, and Pint-Sized is itself that minion the turn it enters; each test now emits its controller's `TURN_START` first.
- `tests/test_zone_gating.py::test_bot_fireball_cost_follows_an_apprentice_in_and_out_of_play`: its local import of the deleted `_mana_cost` became `effective_cost` (the brief's allowed line).

Not flipped because the aura ids name their card: six Mana Wraith tests (two each in `test_hs_unhappy14.py`, `test_hs_unhappy28.py` and `test_hs_unhappy40.py`) find the modifier by `'mana_wraith' in id`, and `test_hs_unhappy28.py::TestPintSizedSummoner::test_pint_sized_refreshes_each_turn` by `'pint_sized' in id`. With ids of the form `aura_<id>_...` the first head run failed all seven; `cost_aura` names its modifier `<card name>_<object id>_<TYPE>_<seat>`, and they pass unedited.

Flipped in a file this unit does not own: none.

Flaky: `tests/hearthstone/unhappy/test_hs_unhappy96.py::TestNatPagle::test_nat_pagle_50_percent_draw` failed once in the step-5 run and passed 3 of 3 reruns at the head. It seeds the global `random`, but since HS-3 Nat Pagle draws from the state's RNG, which is unseeded there, so its 10 coin flips fall outside 2..8 about 2% of the time. Not this unit's change.

## The Hearthstone recording

Unchanged (`first_difference` is `None`). The recorded game is a human Warlock against a bot Rogue; no card in it writes a cost modifier.

## For HS-6

- Hero-power cost reads left at the printed cost (`printed_cost(hp_obj) or 2`): `src/engine/hearthstone_legal_actions.py:259` (`_legal_hero_power_actions`) and `src/ai/hearthstone_adapter.py:1089`, `:1188`, `:1451`, `:1495`, `:1608`. `Game.use_hero_power` (`src/engine/game.py:1097-1105`) pays the printed cost, and `HearthstoneModeAdapter.get_hero_power_cost` (`src/server/modes/hs.py`) reads it.
- Rift Conflagration (`src/cards/hearthstone/riftclash.py:1053-1062`) writes `{CardType.HERO_POWER, amount 99, floor 0, uses_remaining 1, duration this_turn}`. It does nothing until `Game.use_hero_power` and the reads above price through `effective_cost` and spend through `spend_modifiers`. `test_hero_powers_stay_at_their_printed_cost_on_every_path` guards that the three paths agree until then; HS-6 should turn it into "the next hero power after Rift Conflagration costs 0 on every path".
- `HearthstoneAIAdapter._get_mana_cost(hp_obj, state, pid)` now returns `effective_cost`, so it already says 0 after Rift Conflagration; no caller asks it for a hero power.

## Not done

- The brief's planning probes import `_mana_cost`, which this unit deletes, so the head table comes from `<scratch>/probe_table.py`, which measures each path by behaviour and runs at both commits.
- Test 9 builds a game again after each human play rather than one game per deck and state, so later cards are checked in the named state; the brief's time limit holds (under 7 s).
- The suite_diff run was made at the report commit; the commit after it adds only the suite_diff section to this file.

## Breaks met that belong to another unit

- No unit named (HS track). Silence removes a minion's interceptors (`pipeline/handlers/misc.py:81-85`) but not the cost modifier its aura wrote: a silenced Mana Wraith or Sorcerer's Apprentice keeps its modifier, and as its remover is gone, keeps it after it dies (`<scratch>/probe_silence.py`: before 1, after 1, interceptors left 0). The same at the base for every aura.
- HS-6 (a returned minion resets). A card that registers a `permanent` interceptor never reruns its setup when it enters the battlefield again (`pipeline/handlers/zone.py:531`, `not obj.interceptor_ids`), so its `while_on_battlefield` interceptors are gone after a return to the hand. Ignis Ascendant, the one other user of `_register_leave_cleanup` (`stormrift.py:738`), keeps only `['permanent']` after a return and a replay, at the base and the head: its spell damage and its spark trigger are gone (`<scratch>/probe_replay.py`). Void Anchor no longer uses that helper, so its Rift Storm armor now comes back after a replay (base `['permanent']`, head `['until_leaves', 'while_on_battlefield', 'while_on_battlefield']`). Sorcerer's Apprentice, Summoning Portal and Venture Co. (`make_cost_reduction_aura`) have nothing but their aura, so they are not hurt.
- HS-8. The client still marks a hand card playable by its printed cost (`useHSGame.ts:120-135`, `parseMana`), as the brief says.
- HS-14 or HS-3's owner. `test_hs_unhappy96.py::TestNatPagle::test_nat_pagle_50_percent_draw` is flaky (above).

## suite_diff

Run at `62877218af141939fb20c27633eabe771b132127` (the report commit; the commit after it adds only this section):

```
python3 <scratch root>/hd/base3/run_suite.py <worktree> <scratch> after   # pytest exit 1, direct files 17
python3 <scratch root>/hd/base3/suite_diff.py <base3>/base.xml <scratch>/after.xml --deleted --direct <base3>/base_direct.txt <scratch>/after_direct.txt
```

- Base: `249 failed, 14457 passed, 205 skipped, 163 xfailed in 258.64s`. Head: `249 failed, 14494 passed, 205 skipped, 163 xfailed in 583.12s` (the machine was loaded).
- suite_diff: `15074 base ids, 15111 after, 37 differences`, exit 1. The 37 are the new ids of `tests/test_hearthstone_cost.py`, each `NEW ...: passed`. No id present at the base changed its outcome, so no rerun at the base was needed; the 249 failures are the base's own.
- The 17 direct-run files exit with the same codes as at the base (`diff base_direct.txt after_direct.txt`: identical).
- Flaky: `test_hs_unhappy96.py::TestNatPagle::test_nat_pagle_50_percent_draw` passed in this run (it failed once in step 5; see above).
