# MTG-21 report: Magic rules and served cards a person met wrong

Branch `hd-w6/MTG-21`, cut from `hd-bots` at `8ea9e5a81` (the run's base; the brief's line numbers were read at `910384974`, two documentation commits earlier, and hold at `8ea9e5a81`). Scratch: `<scratch>/hd/w6/MTG-21/` (notes, probes and proof outputs named below).

## What a player sees now

- A planeswalker that combat damage takes to 0 loyalty dies once, at the state-based check after the damage step, and every hit declared at it in that step lands, with its lifelink.
- `CombatManager.check_blocks` refuses a creature declared on two attackers, a creature that can't block, and a creature with shadow blocking one without shadow, each with its reason.
- Lightning Helix, No More Lies, Get Lost, Bitter Triumph, The End and Disdainful Stroke ask their target once, as they are cast, and hit it; one whose target is gone when it resolves does nothing. No More Lies asks the targeted spell's controller to pay {3} and exiles the spell it counters.
- Doomsday Excruciator, cast, leaves each library its bottom six cards and exiles the rest face down.
- The End exiles the cards its caster picks among the target's namesakes in its controller's graveyard, hand and library, shuffles that library, draws one card per card taken from the hand, and costs {2} less at 5 life or less.
- Get Lost makes two Map tokens whose ability makes a creature explore.

## Commits, in order

| Commit | Step |
|---|---|
| `5dfbae203` | 1: a planeswalker combat takes to 0 dies once, at the state-based check |
| `6102e9dd3` | 2: `check_blocks` refuses a double block, a can't-block creature and a shadow blocker on a creature without shadow |
| `279270189` | 3: six served spells act on the targets chosen as they were cast; the census's `target_at_resolution` kind |
| `e0c745259` | 4: Doomsday Excruciator's face-down exile |
| `3fa6f9ac2` | 5: The End's namesake search, draw and cost |
| `27369cc55` | 6: Get Lost's Map tokens and explore |
| `4d1f9eaba` | 3, amended: the six spells check their cast targets themselves (the stack does not; see "As built") |
| `8f2dbf375` | 3: a test docstring (Get Lost's target-gone test is a guard) |
| `b967a2c64` | 3: the census casts with `Target` objects and fails on a resolve that raises |
| `efd3a3793` | the report (the suite box ran here) |
| the next commit | the report's suite result |

## Files changed (lines added, removed; base `8ea9e5a81` to `b967a2c64`)

| File | + | − |
|---|---|---|
| `src/engine/planeswalker.py` | 34 | 23 |
| `src/engine/combat.py` (`check_blocks`, `_block_refusal`) | 16 | 0 |
| `src/cards/murders_karlov_manor.py` (Lightning Helix, No More Lies; Deadly Cover-Up's search moved to the shared helper) | 35 | 128 |
| `src/cards/lost_caverns_ixalan.py` (Get Lost, Bitter Triumph) | 24 | 152 |
| `src/cards/wilds_of_eldraine.py` (The End, Disdainful Stroke) | 38 | 80 |
| `src/cards/duskmourn.py` (Doomsday Excruciator) | 31 | 2 |
| `src/cards/interceptor_helpers.py` (`counter_unless_paid`'s `exile`, `exile_cards_named`, `explore`, `map_token`, `legal_target_ids`) | 169 | 7 |
| `tests/test_mtg_engine_rules_w6.py` (new) | 295 | 0 |
| `tests/test_mtg_deck_census.py` | 172 | 5 |
| `tests/cards/mtg/test_mtg_cards_murders_karlov_manor.py` | 70 | 0 |
| `tests/cards/mtg/test_mtg_cards_lost_caverns_ixalan.py` | 79 | 0 |
| `tests/cards/mtg/test_mtg_cards_wilds_of_eldraine.py` (new) | 100 | 0 |
| `tests/cards/mtg/test_mtg_cards_duskmourn.py` | 54 | 0 |
| `docs/draft-door/wave-6/reports/MTG-21.md` (new) | this file | 0 |

`mtg_card_kit.py`'s `_REGISTRIES` already held `src.cards.wilds_of_eldraine`; unchanged.

## Step 0's probes, at the base and at the head

Probes: `<scratch>/hd/w6/MTG-21/probes/step0.py` (outputs `step0.base.txt`, `step0.head.txt`), `loyalty_cost.py`, `legacy_blocks.py` (36 legacy-against-legacy games, one per served pairing, seed 1 + pairing index, through `src/ai/mtg/registry.py`). Each spell probe answers every choice with its first option.

| Probe | Base `8ea9e5a81` | Head |
|---|---|---|
| A 3/3, then a 2/2 lifelink, attack Vivien Reid at 3 (`run_combat`, sync handlers) | `COUNTER_REMOVED 3`, `OBJECT_DESTROYED zero_loyalty` twice; the 2/2's `DAMAGE 2` is logged and lost (no counter removed, no life); attacker's life 20 | `COUNTER_REMOVED 3`, `PLANESWALKER_DAMAGED 3`, `COUNTER_REMOVED 2`, `PLANESWALKER_DAMAGED 2`, `LIFE_CHANGE +2`, then one `OBJECT_DESTROYED zero_loyalty` (the check after the step); life 22 |
| A 7/7 attacks Ugin, Eye of the Storms at 7 | `OBJECT_DESTROYED` twice | once |
| `check_blocks`, one 2/2 on two attacking 2/2s, then combat | accepted 2, refused 0; both attackers died, the blocker took 4 | accepted 1, refused 1 (`Wall 2/2 can block only one attacker`); the first attacker and the blocker died, the defender took 2 |
| `check_blocks`, a creature with `cant_block` | `_get_legal_blockers` `[]`; accepted 1 | accepted 0, refused 1 (`… can't block`) |
| `_block_refusal`, shadow blocker, attacker without | `None` | `… has shadow: it can block only a creature with shadow` |
| `_block_refusal`, shadow on shadow (guard) | `None` | `None` |
| A served seat declaring an illegal block | The person cannot (read: `session.py` offers only `_get_legal_blockers` pairs that `_block_refusal` takes; its validator refuses a blocker twice). Legacy bot: 186 block calls, 60 declarations, 0 illegal (no blocker twice, none with "can't block", none with shadow, none outside the legal list) | Legacy bot: 179 block calls, 50 declarations, 0 illegal. The person: shadow blockers on attackers without shadow are no longer offered (no served card has shadow) |
| Lightning Helix at an opposing Bear Cub | `target_with_callback` asked at resolution over 4 (both players, both bears); first option (a player) answered: the bear took 0, its caster took 3 and gained 3 | nothing asked at resolution; the bear took 3 and died; caster 23 |
| Lightning Helix, its target bounced before it resolves | **not countered** (the brief expected the stack to counter it): asked over the 2 players; first answered | nothing asked; nothing happens; caster 20 |
| No More Lies at a Bear Cub whose caster cannot pay {3} | `target_with_callback` over 1; the bear went to the graveyard (no pay question, no exile) | nothing asked; the bear is exiled |
| Get Lost at a Bear Cub | `target_with_callback` over 2; two "Map Token" objects, `is_token` False, no ability | nothing asked; two "Map" tokens, `is_token` True (their ability: the card test) |
| Bitter Triumph | `additional_cost_or`, `discard`, then `target_with_callback` | `additional_cost_or`, `discard` |
| The End at a Grizzly Bears, one more in hand, graveyard, library | `target_with_callback` over 1; only the target exiled; nothing drawn | the namesake choice (`target`, min 0) over the 3 copies; the probe takes the first (the graveyard copy): target and it exiled |
| The End with two Swamps at 5 life, at 6 | not offered at either | offered at 5, not at 6 |
| Disdainful Stroke at a Serra Angel | `target_with_callback` over 1 | nothing asked |
| Doomsday Excruciator cast, 20 cards a library | libraries 20/20, nothing exiled | libraries 6/6, 28 exiled, all face down |
| Doomsday Excruciator put onto the battlefield, not cast | 20/20 | 20/20 |
| A −3 that takes a planeswalker at 3 to 0 | in the graveyard as the cost is paid; the ability resolves; one destroy | the same (kept: see "As built") |

`ruff check --select F` at the base, kept in `<scratch>/hd/w6/MTG-21/lint/`: planeswalker 0, combat 0, murders_karlov_manor 0, lost_caverns_ixalan 14, wilds_of_eldraine 13, duskmourn 35, interceptor_helpers 67, the test files 0. Magic recorded at the base to `<scratch>/hd/w6/MTG-21/mtg.base.json`.

## As built

**How a planeswalker dies.** The zero-loyalty interceptor heard both the `COUNTER_REMOVED` and the `PLANESWALKER_DAMAGED` of a hit and destroyed on each, at once. Damage now destroys nothing there: the state-based check (`turn.check_planeswalker_zero_loyalty_sbas`, run by the priority loop after each damage step and by `Game.check_state_based_actions`) puts it in the graveyard, once. A hit on a planeswalker at 0 in the same step is still dealt: the counter handler floors at 0 (`counters.py:49`, kept) and the damage marker gains the full lifelink. The interceptor stays for one case only, a loyalty cost (`COUNTER_REMOVED` marked `paid_as_cost`) that removes the last counter: it destroys then, as at the base. Evidence for that decision: with the interceptor gone, `tests/test_planeswalker_deep.py::test_ral_emblem_interactive_opens_target_choice` and `::test_ral_emblem_interactive_excludes_hexproof_creature_from_options` failed (their helper activates Ral's −10 and plays on with no state-based check; Ral stayed on the battlefield at 0 and its own cast trigger put a second item on the stack), and the brief holds that file unchanged; in a game no player gets priority between the cost and the check, so destroying at the cost is the check's result, early. The ability resolves all the same (probe above; test `test_a_loyalty_cost_that_takes_a_planeswalker_to_zero_resolves_and_it_dies_at_the_check`). Module and `make_planeswalker_setup` docstrings say so.

**The three block refusals** (`_block_refusal`, then `check_blocks`; order kept: each pair, then the one-blocker rule, then menace, so a refused pair never counts toward menace):

- `"{name} can't block"` (a blocker with `cant_block`, as `_get_legal_blockers` reads it);
- `"{name} has shadow: it can block only a creature with shadow"` (CR 702.28b; the attacker's rule is unchanged);
- `"{name} can block only one attacker"` (CR 509.1a; the first legal declaration of a blocker stands, a later one is refused; the session validator's words).

No served card can block more than one attacker: a grep of the 110 served cards' text finds no "block an additional", "block any number", "shadow", "can't block" or "can block".

**The six spells' resolves.** Each reads its target through `interceptor_helpers.legal_target_ids` and opens no target choice; its caster is the resolving spell's controller (`topmost_spell`). The brief expected the stack to check a cast spell's targets (`stack.py:445-470`); it does not: `StackManager.cast_spell` puts no `target_requirements` on a cast spell's item, so the stack hands the chosen ids to the resolve unchecked (probe: Helix's stack item has `target_requirements []`). `legal_target_ids` re-checks each chosen id against the card's own requirements (`TargetingSystem.is_target_legal`, CR 608.2b); with none legal the resolve does nothing.

- Lightning Helix: 3 damage to the target, 3 life to its caster; nothing if the target is gone.
- No More Lies: `counter_unless_paid(spell, payer=its controller, mana_cost="{3}", exile=True)`: the controller is asked to pay (a bot pays when it can); unpaid or unpayable, the spell is countered and, through `exile=True` (new), its stack item marked `exile_on_leave_stack`, so it goes to exile. At the base No More Lies countered outright, into the graveyard ("simplified - no pay 3 choice").
- Get Lost: destroys the target; its controller (as it last was) gets two Map tokens; nothing if the target is gone.
- Bitter Triumph: destroys the target; the additional cost stays on the cast.
- The End: exiles the target (a `ZONE_CHANGE` to exile, so leaves-the-battlefield triggers hear it; the base used `EXILE`), then the namesake search (below).
- Disdainful Stroke: counters the target; its requirement is `target_spell(mana_value_min=4)`, so the cast offers only spells of mana value 4 or more (card test: a Shock beside a Serra Angel is not offered).

Deleted: `_handle_lightning_helix_target`, `_handle_no_more_lies_target`, `_get_lost_execute`, `_bitter_triumph_execute`, `_the_end_execute`, `_disdainful_stroke_execute` (proof 6).

**The census's new kind, `target_at_resolution`** (`tests/test_mtg_deck_census.py`, in `GAP_KINDS` and the docstring's list). `resolution_choice` builds a table: the caster's precombat main phase, six untapped lands of each basic type for the caster and three Islands for the opponent, a Grizzly Bears on each side and an Island in each hand and library, and, for a spell that targets a spell, the opponent's Serra Angel and Negate on the stack. It casts the served spell through `PrioritySystem._execute_action` with a legal target for each requirement (the opponent's object, or the opponent, first), as `Target` objects as the port and the cast's own choice hand them; answers the cast's own choices with their first options; resolves the top of the stack with `HYPERDRAFT_STRICT_STACK` set (a resolve that raises fails the census instead of hiding its ask). The gap: a pending `target` or `target_with_callback` choice one of whose options the spell's requirements accept. It asserts that every requirement finds a target on the table and that the spell reaches the stack. `computed_gaps` is cached (it now casts 21 spells). Planted faults: a test card with Lightning Helix's base resolve has the gap; a test card whose resolve asks only "pay {3}?" (`counter_unless_paid`) opens a `counter_unless_paid` choice and has none. At the base the kind finds exactly the six. Cast with raw string ids, four served resolves raised on a `str` target (Burst Lightning, Maelstrom Pulse, Shoot the Sheriff, Negate); the census casts with `Target`s, as real casts do (see "Breaks for others").

**Doomsday's exile.** A library's top is `objects[0]` (`pipeline/handlers/draw.py:72` pops index 0), so the bottom six are the last six. An enters trigger moves every other card of each library to exile with a `ZONE_CHANGE` (library to exile), setting `obj.state.face_down` on each card as the trigger resolves, before its move (a move to exile keeps the flag; `zone.py` untouched). "If it was cast" is read as entering from the stack: the brief's check found that a cast creature's entry carries no `was_cast` (`stack.py`'s resolution `ZONE_CHANGE` names only `from_zone`/`to_zone`), so Geological Appraiser's reading would never fire here; put onto the battlefield another way it exiles nothing. The upkeep draw stays.

**The End's search, draw and cost.** Deadly Cover-Up's search (MTG-20) is now one helper, `interceptor_helpers.exile_cards_named(state, chooser, player, name, source_id, label)`: the cards named `name` in `player`'s graveyard, hand and library are offered to `chooser` (min 0, max all, labelled with their zone; a bot takes all); the chosen are exiled, the library shuffled, and the player draws one per card taken from the hand. Deadly Cover-Up calls it with the same prompt and labels; its two card tests pass unchanged. The cost: `the_end_setup` registers `make_cost_reduction(..., amount=2, self_only=True)` reading the caster's life (`<= 5`), live from the hand (a self reduction's duration is `forever`).

**The Map token and explore.** `interceptor_helpers.map_token(controller, source_id)`, beside `treasure_token`, makes a `CREATE_TOKEN` whose token data runs `_map_rules`: the token gets a `CardDefinition` with "{1}, {T}, Sacrifice this token: Target creature you control explores. Activate only as a sorcery." and a registered ability with that cost, sorcery timing and the target requirement "creature you control". Its effect calls `interceptor_helpers.explore` (CR 701.44): the top card of the library is revealed; a land goes to the hand; otherwise the creature gets a +1/+1 counter and its controller chooses (an `explore` choice, options "Leave X on top" / "Put X into your graveyard"; a bot leaves it) whether the card goes to the graveyard; with an empty library the creature gets the counter. An `EXPLORE` event follows, naming the creature and the card revealed, for what triggers on an explore (no handler moves anything on it). Only Get Lost calls `map_token`.

## Tests added, changed in body, deleted

Added (all pass at the head; "regression" = fails at the base, shown in proof 1):

- `tests/test_mtg_engine_rules_w6.py`: `test_a_planeswalker_two_attackers_take_to_zero_dies_once_and_the_second_hit_lands` (regression), `test_a_served_planeswalker_one_attacker_takes_to_zero_is_destroyed_once` (regression), `test_a_loyalty_cost_that_takes_a_planeswalker_to_zero_resolves_and_it_dies_at_the_check` (guard), `test_one_creature_declared_on_two_attackers_blocks_the_first_only`, `test_a_creature_that_cant_block_is_refused`, `test_a_creature_with_shadow_cannot_block_one_without_shadow` (regressions), `test_a_creature_with_shadow_blocks_one_with_shadow` (guard), `test_lightning_helix_at_a_creature_that_leaves_does_nothing` (regression: the brief called it a guard, but at the base the spell was not countered), `test_get_lost_at_a_creature_that_leaves_makes_no_maps` (guard), `test_a_fork_after_doomsday_keeps_each_seats_exile_face_down` (regression), `test_a_fork_redealt_for_one_seat_keeps_the_other_seats_exile_face_down` (a strict xfail naming MTG-11: see "Not done").
- `tests/test_mtg_deck_census.py`: `test_no_served_spell_asks_its_target_again_as_it_resolves` (regression: lists the six at the base), `test_a_spell_that_asks_its_target_again_as_it_resolves_has_the_gap`, `test_a_spell_whose_resolution_asks_only_to_pay_has_no_target_gap` (the census's own checks). `test_every_gap_of_a_served_card_is_named` (unchanged body) also fails at the base now, on the six.
- Card tests (`@card_test`, `text_sha`, `@covers`; every sentence of each card covered): `test_lightning_helix_hits_the_target_it_was_cast_at_and_asks_no_other`, `test_no_more_lies_counters_its_target_unless_paid_and_exiles_it`, `test_get_lost_destroys_the_target_it_was_cast_at_and_asks_no_other`, `test_bitter_triumph_pays_its_cost_as_it_is_cast_and_destroys_its_target`, `test_get_losts_maps_are_tokens_whose_ability_makes_a_creature_explore`, `test_the_end_exiles_the_target_it_was_cast_at_and_asks_no_other`, `test_disdainful_stroke_counters_the_spell_it_was_cast_at_and_only_one_of_mana_value_four_or_more`, `test_the_end_exiles_the_namesakes_its_caster_chooses_and_their_controller_draws_for_those_from_hand`, `test_the_end_costs_two_less_at_five_life_or_less`, `test_doomsday_excruciator_cast_leaves_each_library_its_bottom_six_and_exiles_the_rest_face_down` (all regressions), `test_doomsday_excruciator_put_onto_the_battlefield_exiles_nothing_flies_and_draws_at_upkeep` (guard).

Changed in body: none (the census's `computed_gaps` returns a cached `frozenset`; its callers are unchanged). Deleted: none.

## Proofs

Each from the worktree root with `PYTHONPATH=.`, under `nice -n 10`, on this machine unless named. Outputs in `<scratch>/hd/w6/MTG-21/`.

**1. Each regression test fails at the base and passes at the head** (`proof1.sh`, output `proof1.txt`): for each step, `git diff 8ea9e5a81..HEAD -- <that step's source files> | git apply -R`, the tests, `git checkout -- <those files>`, `git status --short` (clean each time), then the head. Steps 3, 5 and 6 share their four files and are reversed together (reversing `interceptor_helpers.py` alone would break the card files' imports, not the behaviour).

```
=== step 1: base (… -- src/engine/planeswalker.py | git apply -R)
test_mtg_engine_rules_w6.py:97: AssertionError: assert ['zero_loyalt...zero_loyalty'] == ['zero_loyalty']
test_mtg_engine_rules_w6.py:113: AssertionError: assert ['zero_loyalt...zero_loyalty'] == ['zero_loyalty']
2 failed, 1 passed            (the third is the loyalty-cost guard)
=== step 1: head      3 passed
=== step 2: base (… -- src/engine/combat.py | git apply -R)
3 failed, 1 passed            (the fourth is the shadow-on-shadow guard)
=== step 2: head      4 passed
=== step 4: base (… -- src/cards/duskmourn.py | git apply -R)
test_mtg_cards_duskmourn.py:57: assert ['d1dba0bc', ...] == ['0f697d96', ...]   (nothing exiled)
test_mtg_engine_rules_w6.py:270: assert (0 == 14)
2 failed, 2 passed, 1 xfailed (the passing two: Get Out, and the not-cast/flying/upkeep guard)
=== step 4: head      4 passed, 1 xfailed
=== steps 3, 5, 6: base (… -- murders_karlov_manor.py lost_caverns_ixalan.py wilds_of_eldraine.py interceptor_helpers.py | git apply -R)
unexpected choice: 'No More Lies: Choose a spell to counter (unless controller pays {3})'
unexpected choice: 'Choose a creature, enchantment, or planeswalker to destroy'
unexpected choice: 'Choose a creature or planeswalker to exile'
unexpected choice: 'Choose a spell with mana value 4 or greater to counter'
unexpected choice: 'Lightning Helix: Choose a target to deal 3 damage (and gain 3 life)'
test_mtg_deck_census.py: assert ['MTG::Bitter...MTG::The End'] == []
12 failed, 7 passed           (the seven: Analyze the Pollen, Deadly Cover-Up x2, Promising Vein, the census's two planted checks, Get Lost's target-gone guard)
=== steps 3, 5, 6: head   19 passed
```

At the base, `test_no_served_spell_asks_its_target_again_as_it_resolves` lists exactly `MTG::Bitter Triumph, MTG::Disdainful Stroke, MTG::Get Lost, MTG::Lightning Helix, MTG::No More Lies, MTG::The End`.

**2. The tests:** `python3 -m pytest -q -p no:cacheprovider tests/test_mtg_engine_rules_w6.py tests/cards/mtg tests/test_mtg_deck_census.py tests/test_planeswalker.py tests/test_planeswalker_deep.py tests/test_mtg_combat_rules.py tests/test_keywords_from_text.py tests/test_mtg_engine_rules_w5.py tests/test_mtg_end_to_end_w5.py` → `223 passed, 1 xfailed in 94.27s` (`proof2.txt`; the xfail is the redeal test, "Not done").

**3. The census:** `KNOWN_GAPS` holds no new entry (it is still empty). The planted fault on a scratch copy (`proof3/planted.py`: the served Lightning Helix definition given its base resolve, read from the base's file): `head: {}`; `planted base resolve: {'target_at_resolution': 'its resolution asks a target_with_callback choice of the targets it was cast with: "Lightning Helix: Choose a target to deal 3 damage (and gain 3 life)"'}`; `unnamed gaps: [('MTG::Lightning Helix', 'target_at_resolution')]`. In the file: `test_a_spell_that_asks_its_target_again_as_it_resolves_has_the_gap` (a test card with that resolve has the gap) and `test_a_spell_whose_resolution_asks_only_to_pay_has_no_target_gap` (its choice is `counter_unless_paid`, no gap).

**4. Step 0's probe table:** above, base beside head.

**5.** `python3 -c "import src.engine; import src.cards; import src.server.main"` → exit 0 (`proof5.txt`).

**6. Nothing deleted has a caller** (`proof6.txt`): `git grep -n "<name>" HEAD -- src tests scripts .claude .codex prompts` prints nothing for each of `_handle_lightning_helix_target`, `_handle_no_more_lies_target`, `_get_lost_execute`, `_bitter_triumph_execute`, `_the_end_execute`, `_disdainful_stroke_execute`; at `8ea9e5a81` each prints its definition and its one `callback_data['handler'] = …` line in its own card file (e.g. `src/cards/murders_karlov_manor.py:2952:def _handle_lightning_helix_target(…)` and `:3010:    choice.callback_data['handler'] = _handle_lightning_helix_target`).

**7. No new lint** (`proof7.txt`, `ruff check --select F --output-format concise`, base count against head count, and the finding lists compared line by line): duskmourn 35/35, interceptor_helpers 67/67, lost_caverns_ixalan 14/14, murders_karlov_manor 0/0, wilds_of_eldraine 13/13, combat 0/0, planeswalker 0/0, every test file 0/0.

**8. suite_diff** (whole suite on the suite box through `remote_suite.sh`, against `<scratch>/hd/base6/base.xml` and `base_direct.txt`):

`SUITE_TOOLS=<scratch>/hd/base6 <scratch>/hd/remote_suite.sh <worktrees>/hd-w6/MTG-21 <scratch>/hd/w6/MTG-21 after-MTG-21` at `efd3a3793` (this report's first commit; the code is `b967a2c64`'s), the three files copied to `after.xml`, `after.pytest.log`, `after_direct.txt`, `after.head` holding `efd3a37933db2f07251000642b7825166f8b63fc`; then `python3 <scratch>/hd/base6/suite_diff.py <scratch>/hd/base6/base.xml <scratch>/hd/w6/MTG-21/after.xml --direct <scratch>/hd/base6/base_direct.txt <scratch>/hd/w6/MTG-21/after_direct.txt` (no test file deleted, so no `--deleted`). Output `suite_diff.txt`:

```
pytest: 338 failed, 19829 passed, 223 skipped, 157 xfailed in 2951.23s   (base: 249 failed, 19894 passed, 223 skipped, 156 xfailed)
20522 base ids, 20547 after, 114 differences      (exit 1: differences exist; each is named below)
direct-run files: identical to base_direct.txt
```

- 25 NEW ids, all this unit's new tests: 24 passed, and `test_a_fork_redealt_for_one_seat_keeps_the_other_seats_exile_face_down` "skipped" (junit's word for its strict xfail).
- 86 CHANGED in `tests/ai/mtg/test_combat_differential.py`, passed to failure: "Tests this unit flips" (84 the shadow rule, 2 the planeswalker rule).
- `tests.ai.mtg.test_port::test_chance_cards_are_the_served_cards_whose_play_draws_searches_reveals_or_uses_the_rng`, passed to failure: "Tests this unit flips" (Doomsday Excruciator is a chance card now).
- `tests.server.test_client_state_snapshots::test_client_state_matches_recording[mtg]`, passed to failure: the recording, on purpose.
- `tests.test_auto_repair::test_verify_fix_runs_pytest_when_test_exists`, passed to failure: the box, not this unit. It fails in 0.02 s on the box in every wave-6 unit's after run (CORE-4, CORE-5, HS-7b, HS-8, MC-6, PKM-7, YGO-14, YGO-6, read from their scratch folders) and passed in the base run; here it passes twice at the head and twice at the base (`run1/auto_repair_reruns.txt`). Its code (`src/server/auto_repair.py`, which runs `python3 -m pytest` in a subprocess) is untouched by this unit.

An earlier box run at `8f2dbf375` (`run1/`) also failed the three census tests that cast: the whole suite runs with `HYPERDRAFT_STRICT_STACK=1` (`tests/test_fae_but_mid_interceptors.py` sets it at import), so Burst Lightning's resolve raised on a raw string target; `b967a2c64` fixed the census (Target objects, and the strict flag set by the census itself), and the run above has them passing. Every other test's outcome is the base's.

## Tests this unit flips (for MTG-11; not edited here)

From the suite box's run at `8f2dbf375` (`<scratch>/hd/w6/MTG-21/run1/`, `differential_categories.txt`), and here.

- `tests/ai/mtg/test_combat_differential.py`, 84 ids, commit `6102e9dd3` (step 2, the shadow rule): `test_resolve_equals_the_engine_on_a_random_attack_and_random_blocks[i]` for i in 0, 5, 6, 11, 13, 21, 23, 27, 30, 53, 54, 58, 65, 68, 77, 78, 80, 94, 115, 159, 172, 188, 189, 195, 209, 216, 223, 233; `test_the_engine_takes_best_blocks_and_resolve_equals_it[i]` and `test_the_engine_takes_best_attack_and_its_reply_and_resolve_equals_it[i]` for i in 0, 5, 6, 11, 13, 21, 23, 27, 30, 53, 54, 58, 65, 68, 77, 78, 80, 94, 115, 159, 172, 188, 189, 195, 209, 216, 223, 233. Each message is a blocker with shadow on an attacker without it: "model True, engine False" (the legality check at `:196-210`). Expectation: the model's `may_block` refuses a creature with shadow blocking one without shadow (CR 702.28b), as `_block_refusal` now does.
- `tests/ai/mtg/test_combat_differential.py::test_step_zero_case_resolves_as_the_engine_does[a planeswalker a hit takes to 0 dies at once: the next attacker's lifelink hit on it is lost]` and `::test_resolve_equals_the_engine_on_a_random_attack_and_random_blocks[128]`, commit `5dfbae203` (step 1): the engine now gives the lifelink attacker's controller the later hit's life (the step-zero case: engine A 22, model A 20; seed 128: engine A 10, model A 6). Expectation: the model deals every hit of a damage step to a planeswalker the step takes to 0, each with its lifelink, and kills it once after the step; the case is re-posed with that answer.
- `src/ai/mtg/combat.py:59-72`, departures 3 (planeswalker at once), 4 (shadow blocker) and 5 (`check_blocks` takes a double block and a "can't block" creature) are false now; 5 flips no test (the model already refused both).
- `tests/ai/mtg/test_port.py::test_chance_cards_are_the_served_cards_whose_play_draws_searches_reveals_or_uses_the_rng`, commits `e0c745259` (step 4) and `3fa6f9ac2`: the census finds Doomsday Excruciator (its cast moves cards out of a library) and The End (its namesake search shuffles a library through `_get_rng`): "Extra items in the left set: 'The End', 'Doomsday Excruciator'". Expectation: `CHANCE_CARDS` names both (26 cards); MTG-9's "Limits" note on Doomsday no longer holds. (Corrected by the wave's closing after the verifier; the first wording named Doomsday Excruciator only. MTG-11 added both.)
- `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[mtg]`, commit `279270189` (step 3): see "The Magic recording".
- `tests/test_mtg_engine_rules_w6.py::test_a_fork_redealt_for_one_seat_keeps_the_other_seats_exile_face_down` is a strict xfail (junit "skipped"): when MTG-11 makes `redeal` carry the face-down state, it passes and the strict mark fails; MTG-11 deletes the mark.

## The Magic recording

Recorded at the head to `<scratch>/hd/w6/MTG-21/mtg.head.json` and compared with the base's (`recording.diff.txt`). Snapshots 0 to 71 are identical. At decision point 36 the recorded person casts Bitter Triumph at Quantum Riddler; at the base its resolution then asked a `target_with_callback` "Choose a creature or planeswalker to destroy" (point 36, two snapshots); at the head it asks nothing and Riddler dies. Every later snapshot of the head equals the base's two snapshots later, except object ids renumbered one lower (the base's extra choice took a number first); the head's last point is one the base's 80-point cap cut. Cause: step 3 (a target asked once). `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[mtg]` fails on purpose (run here: `snapshot 36 (decision, human viewer) differs at .state.battlefield: length 5 != 4`; the other 14 cases pass). Not committed; the wave's integration re-records.

## Not done

- **The fork test's redeal half** (step 4.4): a fork redealt for one seat with `PORT.redeal` does not keep the other seat's Doomsday exile face down. `src/ai/mtg/port.py`'s `redeal` pools the opponent's face-down exiled cards with their hand and library, and `redeal_pools` moves the cards between those slots but no `face_down` flag with them: over 5 seeds, 7 to 10 of the opponent's 14 exiled cards are face down and the other face-down cards sit in their hand and library (`<scratch>/hd/w6/MTG-21/probes/redeal_probe.py`, output `redeal_probe.out`). The fix there: after `redeal_pools`, the cards dealt into the hidden exile slots get `face_down` and those dealt to hand and library lose it. The port is MTG-11's (`src/ai/**` is not this unit's). The test is in the file as a strict xfail naming it; the fork without a redeal keeps the exile face down (passes).
- **The suite command's label.** The prompt's command names the label `after`; this unit ran it with the label `after-MTG-21` and copied the three files to `after.xml`, `after.pytest.log`, `after_direct.txt`, because the box's worktree and output folder are named by the label (`<box>/hd/wt/<label>`, `<box>/hd/out/<label>`), so two units of one batch running `after` at once would test each other's commits.

## Breaks for others

- **MTG-11 (`src/ai/mtg/port.py`):** `redeal` deals the opponent's face-down exiled cards with their hand and library but moves no `face_down` flag with them (Doomsday Excruciator's exile; strict xfail above). Also the flips above.
- **The stack, `src/engine/stack.py` (the Magic track; no wave-6 unit holds it):** `StackManager.cast_spell` puts no `target_requirements` on a cast spell's item, so the stack never checks a cast spell's targets as it resolves and never counters one for want of a legal target (CR 608.2b): probe `<scratch>/hd/w6/MTG-21/probes/unchecked_target.py`, Shock's item has `target_requirements []` and resolves after its target left. These six spells check their own (`legal_target_ids`); every other targeted spell depends on its resolve.
- **The stack again:** a permanent spell's resolution `ZONE_CHANGE` names no `was_cast`, so Geological Appraiser's "if you cast it" (unserved, PLAN §7) never holds; Doomsday Excruciator reads a cast as entering from the stack.
- **The cast path, `src/engine/priority.py` (MTG-13, W8), or the card files' next owner:** targets a caller supplies with the action stay raw id strings on the stack item (the cast's own target choice and the port hand `Target` objects); Burst Lightning, Maelstrom Pulse, Shoot the Sheriff and Negate (served) read `.id`/`.is_player` and raise on a string (the stack catches it and prints "Error resolving", or raises under `HYPERDRAFT_STRICT_STACK`, as the suite box runs). The kit's `Table.cast` passes strings.
- **Unserved LCI explore cards (PLAN §7):** they emit an `EXPLORE` event that no handler carries out; `interceptor_helpers.explore` now does an explore for any caller.
- **For the coordinator:** `remote_suite.sh` names the box's worktree and output folder by the label, so units that run `after` at once share them (this unit used `after-MTG-21`).
- **For the coordinator:** `tests/test_auto_repair.py::test_verify_fix_runs_pytest_when_test_exists` fails on the suite box in every wave-6 unit's after run (in 0.02 s) and passed in the base run; it passes here at base and head. The test runs `python3 -m pytest` in a subprocess, so the box's environment changed after the base run; the integration should not count it against a unit.
