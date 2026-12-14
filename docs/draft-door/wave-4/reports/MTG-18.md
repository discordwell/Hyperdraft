# MTG-18 report: spells resolve as printed, and the card helpers live once

Branch `hd-w4/MTG-18`, base `360f486bf9d7b959676b83b138be66c6ae843623` (hd-bots, wave 4). Brief: `docs/draft-door/wave-4/MTG-18.md`. `<scratch>` below is the unit's scratch folder outside the repository. Code head: the last commit in "Commits"; this report is the commit after it.

## What a player or a caller sees now

- **A permanent spell resolves by entering.** Only an instant or a sorcery gets the stack's text resolver (`SpellBuilder.cast_spell`). At the base, Unholy Annex made a stray Demon token as it resolved, Sentinel of the Nameless City a second Map, Quantum Riddler and Doomsday Excruciator a `DRAW` event with no player (which draws nothing), and Nova Hellkite and Vivien Reid a damage and a destroy resolver with no targets (which do nothing). The nine `_permanent_spell_resolves_by_entering` copies are gone.
- **Vivien Reid works.** At the base she had no planeswalker setup, so she entered with no loyalty and died at once, and her setup gave your creatures +2/+2 (her emblem's text) while she was out. Now she enters with 5 loyalty and her +1, −3 and −8 are registered. This was found by the brief's own test ("enters with its loyalty").
- **A spell's resolve is handed its X** (`x_value`, by keyword). Nature's Rhythm reads it; its cast-time copy is deleted.
- **One helper per job**: ten helpers in `interceptor_helpers.py` replace their set-file copies (table below).
- **A modal spell keeps every pick** of a requirement that takes two. Archenemy's Charm and Get Out take their "one or two target" cards from one requirement.
- **An extra land play works the turn its permanent arrives**, and leaves with it. Icetill Explorer's own count is gone.
- **Ward and "counter unless its controller pays" ask the payer.** One helper, `counter_unless_paid`, asks when the cost can be paid, spends the mana or life when paid, and counters only an unpaid spell. `make_ward`, the ward an Equipment or Aura grants, Hexing Squelcher, The Unagi of Kyoshi Island, It'll Quench Ya!, Confounding Riddle, Phantom Interference and Dispelling Exhale use it. Dispelling Exhale did nothing at the base: its resolve raised (`<scratch>/exhale_probe.py` at the base checkout: `Error resolving ... (Dispelling Exhale ...): '_SyntheticChoice' object has no attribute 'callback_data'`, and the Bear Cub resolved).
- **Tersa Lightshatter's random card and Consult the Star Charts' random order** come from the game's RNG, so a seeded game repeats.
- **Three Steps Ahead** has its printed modes: counter target spell, a token copy of your artifact or creature, and draw two then discard one.
- **Burst Lightning** asks for its kicker {4} as it is cast. **Analyze the Pollen** and **Deadly Cover-Up** ask for their optional collect evidence and do their "if evidence was collected" part.
- **Badgermole Cub** adds {G} on a `TAP` with `for_mana`. **Sunspine Lynx** marks every `DAMAGE` event `cant_be_prevented`. These are the card halves of the MTG-19 contracts.

## Commits (in order)

| commit | step | subject |
|---|---|---|
| `5b0e3080badaebbd92f27ffdf873bc8848ac7a8a` | 1 | refactor(cards): the real-set card helpers live once, in interceptor_helpers |
| `9207eb3e4ed5461248a03bb9c610216e52f1db15` | 2 | fix(engine): a permanent spell resolves by entering, not by its text |
| `2d9396af08a877b5da350cbfbe8238e0e6d313e4` | 2 (Vivien Reid) | fix(cards): Vivien Reid enters with 5 loyalty and has her three loyalty abilities |
| `5d8d2a60f2a4e84eb2eecf1a547e6e97ecb3521d` | 3 | fix(engine): a spell's resolve is handed the X it was cast with |
| `8aaed4a9d2afb0dffc0568a1918adec691309e49` | 3 (Nature's Rhythm) | fix(cards): Nature's Rhythm reads its X from the stack, not from a cast-time copy |
| `511e920a1431d4e6fec465edb2291ca929431222` | 4 | fix(cards): a modal spell's mode keeps every target its requirement picks |
| `9a2ea24e7456783748fbc4eb026d3d13b791c346` | 5 | fix(cards): an extra land play works the turn its permanent arrives |
| `342dd085604621c8aaf4ee90f520fe99268f0c74` | 6 (helper, `make_ward`, granted ward, `tests/test_ward.py`) | fix(cards): ward and counter-unless-pay let the spell's controller pay |
| `9f2c08df5a49888af44a2f596fc6b5b747cd33db` | 6 (Confounding Riddle) | fix(cards): Confounding Riddle counters only a spell whose controller does not pay {4} |
| `c88ceb128cf4f898636ffd12df1c3e4e73c33c8c` | 6 (Phantom Interference) | fix(cards): Phantom Interference's counter mode lets its target's controller pay {2} |
| `c7dfdfecf9ea439ff7577d0b1a0749dcf8e4a7a8` | 6 (Dispelling Exhale) | fix(cards): Dispelling Exhale counters only a spell whose controller does not pay {2} |
| `aeefc6c646569d0e239dd0bbad69519b61db3791` | 6 (Hexing Squelcher) | fix(cards): Hexing Squelcher's 2-life ward goes through counter_unless_paid |
| `b0653de87696ef16dbb94fa65527bb9b20bd69c7` | 6 (The Unagi) | fix(cards): The Unagi of Kyoshi Island's ward is make_ward {4} |
| `76244c9391edf75cb458d7ba3b2334b786ec4d27` | 6 (It'll Quench Ya!) | refactor(cards): It'll Quench Ya! asks for its {2} through counter_unless_paid |
| `c74e4330f0af66343b6d4d8bd1fb783bbcfc0e28` | 7 (Tersa) | fix(cards): Tersa Lightshatter's random card comes from the game's RNG |
| `2dc85f74d6f9219f60ed67fe3ee94aa3cd6a331f` | 7 (Consult the Star Charts) | fix(cards): Consult the Star Charts' random order comes from the game's RNG |
| `6954ded0029b1d7c9c34438a5fae59f4b6f9bac1` | 8 | fix(cards): Three Steps Ahead does what the printed card says |
| `02c8236865c7fcbb6911b7a53003555179af86fa` | 9 (Burst Lightning) | fix(cards): Burst Lightning asks for its kicker {4} as it is cast |
| `e52e64e82677eae8e1d35382cd277ee01bce0b79` | 9 (Analyze the Pollen, `optional_evidence_on_cast`) | fix(cards): Analyze the Pollen offers its optional collect evidence 8 |
| `825f2ecc42bc40f6260f3667d25a5b21ad04aace` | 9 (Deadly Cover-Up) | fix(cards): Deadly Cover-Up offers collect evidence 6 and does its evidence half |
| `365f5b437ec2b2fd99c2e85ae8cfadb1439a045c` | 10 (Badgermole Cub) | feat(cards): Badgermole Cub adds {G} when you tap a creature for mana (card half) |
| `9e210af687d8602deeec18d4188a2f46b71bba7e` | 10 (Sunspine Lynx) | feat(cards): Sunspine Lynx marks every damage event as unpreventable (card half) |
| `257b9c5a6a119950f362927ef511c4bb1635c64c` | 2 (regression test) | test(mtg): Unholy Annex and Sentinel of the Nameless City make no token as they resolve |

## Files changed (base to code head)

| file | + | − |
|---|---:|---:|
| `src/cards/aetherdrift.py` | 5 | 29 |
| `src/cards/avatar_tla.py` | 50 | 237 |
| `src/cards/bloomburrow.py` | 38 | 72 |
| `src/cards/duskmourn.py` | 19 | 36 |
| `src/cards/edge_of_eternities.py` | 14 | 145 |
| `src/cards/foundations.py` | 118 | 46 |
| `src/cards/interceptor_helpers.py` | 389 | 102 |
| `src/cards/lorwyn_eclipsed.py` | 16 | 84 |
| `src/cards/lost_caverns_ixalan.py` | 6 | 7 |
| `src/cards/murders_karlov_manor.py` | 65 | 14 |
| `src/cards/outlaws_thunder_junction.py` | 73 | 185 |
| `src/cards/spider_man.py` | 4 | 11 |
| `src/cards/tarkir_dragonstorm.py` | 22 | 91 |
| `src/cards/the_big_score.py` | 0 | 8 |
| `src/engine/stack.py` | 13 | 4 |
| `tests/cards/mtg/test_mtg_cards_avatar_tla.py` | 31 | 2 |
| `tests/cards/mtg/test_mtg_cards_bloomburrow.py` | 16 | 1 |
| `tests/cards/mtg/test_mtg_cards_duskmourn.py` | 2 | 3 |
| `tests/cards/mtg/test_mtg_cards_edge_of_eternities.py` | 1 | 1 |
| `tests/cards/mtg/test_mtg_cards_foundations.py` | 79 | 0 |
| `tests/cards/mtg/test_mtg_cards_lorwyn_eclipsed.py` | 1 | 1 |
| `tests/cards/mtg/test_mtg_cards_murders_karlov_manor.py` (new) | 106 | 0 |
| `tests/cards/mtg/test_mtg_cards_outlaws_thunder_junction.py` | 50 | 0 |
| `tests/test_mtg_resolution_w4.py` (new) | 399 | 0 |
| `tests/test_phase5b_spell_copy.py` (its Three Steps Ahead tests) | 104 | 117 |
| `tests/test_ward.py` | 81 | 26 |

## The helpers as built

All are in `src/cards/interceptor_helpers.py`, section "CARD HELPERS SHARED BY THE REAL SETS", except the ward and evidence helpers (below). No name was taken there before.

| helper | signature | set files that import it | copies reconciled |
|---|---|---|---|
| `topmost_spell` | `(state) -> GameObject \| None` | foundations, bloomburrow, duskmourn, outlaws_thunder_junction | four identical `_resolving_spell_obj` / `_blb_` / `_dsk_` / `_otj_` copies, outside MTG-6's table: the step-1 grep `^def _resolving` matched foundations' copy, so it moved too |
| `resolving` | `(state, name) -> GameObject \| None` | aetherdrift, edge_of_eternities, lorwyn_eclipsed, spider_man, tarkir_dragonstorm | identical; aetherdrift's was named `_resolving_spell` |
| `mana_value` | `(obj) -> int` | aetherdrift, lorwyn_eclipsed, tarkir_dragonstorm (avatar_tla's and edge_of_eternities' only caller moved into the helpers) | one shape, an object: aetherdrift's one caller passes the object, not its cost string; lorwyn_eclipsed's `_mana_value_of` was a third copy |
| `target_ids` | `(targets) -> list[str]` | lorwyn_eclipsed, outlaws_thunder_junction | two clearly named functions: the flat list |
| `target_id_groups` | `(targets) -> list[list[str]]` | tarkir_dragonstorm | and the list per requirement (Jeskai Revelation) |
| `left_battlefield` | `(event, state, obj) -> bool` | edge_of_eternities | identical |
| `exile_until_this_leaves` | `(obj, prompt, requirement, *, optional) -> list[Interceptor]` | avatar_tla, edge_of_eternities | one shape, a `TargetRequirement`: Aang's Iceberg now asks the targeting rules (hexproof and shroud count; it took any nonland permanent before). The bot picks the opponent's costliest legal permanent, else none when optional |
| `discard_a_card` | `(player_id, state, source_id, prompt) -> list[Event]` | avatar_tla, tarkir_dragonstorm, outlaws_thunder_junction | identical |
| `may_discard_then` | `(player_id, state, source_id, prompt, then) -> list[Event]` | avatar_tla, bloomburrow | identical |
| `optional_cost_on_cast` | `(obj, cost_text, prompt, mark) -> Interceptor` | avatar_tla, edge_of_eternities, foundations | identical |
| `counter_unless_paid` | `(state, *, spell_id, payer, source_id, mana_cost=None, life_cost=None, reason="countered") -> list[Event]` | avatar_tla, lost_caverns_ixalan, outlaws_thunder_junction, tarkir_dragonstorm | new (step 6) |
| `make_granted_ward` | `(source_obj, protects, *, mana_cost=None, life_cost=None, custom_cost=None) -> Interceptor` | lorwyn_eclipsed | new: `make_ward` is this with itself protected; its signature is unchanged |
| `optional_evidence_on_cast` | `(obj, n, prompt, mark="evidence_collected") -> Interceptor` | murders_karlov_manor | new (step 9): a sibling of `optional_cost_on_cast` for a cost paid in graveyard cards, not an extension of it |

Step-1 grep at head: `grep -n "^def _resolving\|^def _mana_value\|^def _target_ids\|^def _optional_cost_on_cast\|^def _may_discard_then\|^def _left_battlefield\|^def _exile_until_this_leaves\|^def _discard_a_card" src/cards/*.py` prints nothing (exit 1).

## The text resolver census

`<scratch>/text_resolver_census.py`: every served permanent with no `resolve`, the resolver `SpellBuilder.cast_spell` gives it, and the events that resolver emits in a small game (both players with a Grizzly Bears and a Forest, Islands in the libraries).

Base (`text_resolver.base.txt`, 18 served permanents):

| card | base resolver | what it did as the spell resolved |
|---|---|---|
| Doomsday Excruciator | `draw_resolve` | a `DRAW {'count': 1}` with no player: the DRAW handler draws nothing |
| Quantum Riddler | `draw_resolve` | the same |
| Nova Hellkite | `damage_resolve` | nothing (no target is chosen for a permanent spell) |
| Vivien Reid | `destroy_resolve` | nothing (no target) |
| Sentinel of the Nameless City | `token_artifact_resolve` | a stray Map token, beside its enters trigger's Map |
| Unholy Annex | `token_creature_resolve` | a stray Demon creature token (its other door's text) |
| 12 lands: Agna Qel'a (`draw_resolve`), Demolition Field (`destroy_resolve`), Elegant Parlor, Meticulous Archive, Thundering Falls, Undercity Sewers (`surveil_resolve`), Escape Tunnel, Fabled Passage, Promising Vein (`basic_land_search_resolve`), Restless Anchorage (Map), Restless Cottage (Food) (`token_artifact_resolve`), Restless Reef (`mill_target_resolve`) | as named | nothing in play: a land is played, never cast, so its stack item never existed |

Head (`text_resolver.head.txt`): `# 0 served permanents get a resolver`.

The stray tokens on the play path (`<scratch>/stray_tokens_probe.py`, base checkout and head): base `Unholy Annex: tokens=['Demon Token']`, `Sentinel of the Nameless City: tokens=['Map Token', 'Map Token']`; head `tokens=[]` and `['Map Token']`.

## The X census

Served cards with `{X}` in their cost (`served_cards()`): only **Nature's Rhythm**. It now reads `x_value` from its resolve's signature. Craterhoof Behemoth's and Ouroboroid's X is a count, not a cost. The unserved X spells keep their workarounds, which read X from the resolving object (`foundations._spell_x_value`, `edge_of_eternities._phase2b_x_value`) and are listed for the unit that serves one.

## The ward helper

`counter_unless_paid(state, *, spell_id, payer, source_id, mana_cost=None, life_cost=None, reason="countered")`. When the payer can pay (`mana_system.can_cast` for mana, a life total at least `life_cost` for life), it asks with `create_choice_and_resolve` (choice type `counter_unless_paid`, options `pay` and `decline`, labelled "Pay {2}" and "Don't pay"). When paid, the mana is spent through `mana_system.pay_cost` and the life by a `LIFE_CHANGE`. When declined or unpayable, it emits `COUNTER_SPELL` (`game.py`'s glue counters it). A bot seat answers through `heuristic_pick`: it pays when it can, unless the life payment would leave it at 0 or less. A custom ward cost ("Ward—Discard a card", Duskmourn) is not offered and counters outright, as before.

Moved to it, each in its own commit: `make_ward` (26 real-set calls), the Equipment/Aura granted ward, Confounding Riddle, Phantom Interference, Dispelling Exhale, Hexing Squelcher (`make_granted_ward`, on itself and your other creatures; the granted ward hears only a target on the battlefield), The Unagi of Kyoshi Island (`make_ward(mana_cost="{4}")`; paid in mana only, said in its test's docstring), It'll Quench Ya!.

`git grep -n "COUNTER_SPELL_UNLESS_PAY" HEAD -- src/cards` prints four lines at head. Three are custom-set emitters (`custom/marvel_avengers.py:852`, `:1092`, `custom/star_wars.py:2597`; `src/cards/custom/**` is not this unit's). The fourth is Sphinx of the Final Word's reader (`foundations.py:8010`), kept because those emitters remain.

## Three Steps Ahead

The oracle text, as the wave-4 checker read it from Scryfall's public API on 2026-12-13 (`cards/named?exact=Three Steps Ahead`, Outlaws of Thunder Junction 75; quoted in the brief, no network call made here): `{U}` Instant. "Spree (Choose one or more additional costs.) / + {1}{U} — Counter target spell. / + {3} — Create a token that's a copy of target artifact or creature you control. / + {2} — Draw two cards, then discard a card."

The modes as built (`SpreeMode`, contract fields only):

1. `extra_cost="{1}{U}"`, `targets_required=1`, `legal_targets_filter`: spells on the stack other than this one. Effect: a `COUNTER_SPELL` event.
2. `extra_cost="{3}"`, `targets_required=1`, `legal_targets_filter`: artifacts and creatures the caster controls. Effect: `make_copy_token_event` (`OBJECT_CREATED` with `copy_of`, the path Duskmourn's Mirror Room uses).
3. `extra_cost="{2}"`. Effect: a `DRAW` of two through the pipeline, then `discard_a_card`.

At the base the cast path carried out every mode. It offers the cast with lands (`<scratch>/tsa_lands_probe.py`: `offered: ['Cast Three Steps Ahead']`, the Spree choice lists the three modes) and with floated mana. It takes each mode's targets as the spell resolves, not as it is cast (CR 601.2c); that is MTG-6b's. The census still computes its `untargeted` gap. The gap's reason in `KNOWN_GAPS` ("Its stored modes also differ from the printed card's") is now stale; the census file is MTG-6b's.

## Proofs

Run from the worktree root with `PYTHONPATH=.`.

1. **Each regression and card test fails at the base and passes at the head.** `<scratch>/proof1.sh`: `git diff 360f486bf..HEAD -- src | git apply -R`, the tests run, then `git checkout -- src`. This reverses every source step at once: the steps share files (`interceptor_helpers.py`, `avatar_tla.py`), so a per-step reversal would reverse the others in those files too. Base: `39 failed, 31 passed`. `status after restore: []`. Head: `70 passed`. The 31 that pass at the base are the unchanged ids of `tests/test_ward.py` and `tests/test_phase5b_spell_copy.py` (their subject holds at both: with no mana open, a ward counters), Icetill Explorer's card test (a guard: it passes with its workaround gone, as the brief asks), and `test_an_instant_with_no_resolve_still_resolves_by_its_text` (a guard, so said in its docstring). The stray-token test was added after this run. Run alone with only `stack.py` reversed, it fails with `AssertionError: assert ['Demon Token'] == []`, and it passes at head. Each base failure:

| test | base failure |
|---|---|
| `test_mtg_resolution_w4.py::test_quantum_riddler_enters_once_and_draws_only_on_entering` | `assert <function SpellBuilder._create_resolve_from_text.<locals>.draw_resolve ...> is None` |
| `...::test_vivien_reid_enters_with_her_loyalty_and_destroys_nothing` | `assert <function ...destroy_resolve ...> is None` |
| `...::test_a_resolve_that_takes_x_value_gets_the_x_it_was_cast_with` | `assert [None] == [3]` |
| `...::test_natures_rhythm_reads_its_x_from_the_stack` | `assert <function <lambda> ...> is None` (its cast-time copy) |
| `...::test_a_modal_mode_that_targets_two_creatures_gets_both` | `assert [['54183533']] == [['54183533', '708b93c5']]` |
| `...::test_an_extra_land_play_works_the_turn_its_permanent_enters` | `assert [] == ['Play Forest']` |
| `...::test_an_extra_land_play_leaves_with_its_permanent` | `assert [] != []` |
| `...::test_ward_asks_the_caster_and_a_paid_shock_resolves` | `answers left unused: [['pay']]` (nothing asked) |
| `...::test_ward_counters_a_shock_whose_caster_declines` | `answers left unused: [['decline']]` |
| `...::test_a_bot_caster_pays_ward_when_it_can` | `assert False` (lands untapped: countered) |
| `...::test_confounding_riddle_counters_only_an_unpaid_spell` | `answers left unused: [['pay']]` |
| `...::test_dispelling_exhale_counters_only_an_unpaid_spell` | `answers left unused: [['pay']]` |
| `...::test_phantom_interference_counter_mode_counters_only_an_unpaid_spell` | `assert ([Event(type=<...COUNTER_SPELL_UNLESS_PAY...)] == []` |
| `...::test_hexing_squelchers_2_life_ward_is_asked_through_the_helper` | `choice 'Ward: pay 2 life, ...' refused ['pay']: Invalid choice: pay` |
| `...::test_tersas_random_card_repeats_under_one_seed` | `assert ['Plains'] == ['Swamp']` |
| `...::test_consult_the_star_charts_random_order_repeats_under_one_seed` | `assert ['Mountain', ...es', 'Island'] == ['Mountain', ...and', 'Swamp']` |
| `test_ward.py::test_make_ward_fires_each_opponent_spell` | `Expected 3 ward COUNTER_SPELL events, got 0` |
| `test_ward.py::test_make_ward_spends_the_paid_mana_and_lets_the_spell_resolve` (new) | `the ward cost was not asked` |
| `test_ward.py::test_make_ward_counters_a_declined_spell` (new) | `the ward cost was not asked` |
| `test_ward.py::test_ward_resolves_before_spell_via_drain` | `Expected 1 COUNTER_SPELL event from Ward, got 0` |
| `test_ward.py::test_ward_resolves_on_still_legal_target_when_other_gains_hexproof` | `first Ward should emit 1 COUNTER_SPELL; got 0` |
| `test_phase5b_spell_copy.py::test_three_steps_ahead_registers_three_modes` | `assert [('{1}', 'Unt...r the copy.')] == [('{1}{U}', '...ard a card.')]` |
| `...::test_three_steps_ahead_counter_mode` (new) | `AssertionError: None` (no target prompt: the pump mode) |
| `...::test_three_steps_ahead_copy_mode_makes_a_token_copy` (new) | `AssertionError: None` |
| `...::test_three_steps_ahead_draw_mode` | `AssertionError: drew two` |
| `...::test_three_steps_ahead_all_modes` | `Invalid choice: afedaaf0` |
| `test_mtg_cards_foundations.py::test_vivien_reid_digs_for_a_creature_destroys_a_flyer_and_makes_her_emblem` | `assert (<ZoneType.GRAVEYARD>, None) == (<ZoneType.BATTLEFIELD>, 5)` |
| `test_mtg_cards_foundations.py::test_burst_lightning_deals_2_or_4_when_kicked` | `answers left unused: [<lambda>]` (no kicker asked) |
| `test_mtg_cards_murders_karlov_manor.py::test_analyze_the_pollen_finds_a_creature_when_evidence_was_collected` | `answers left unused: [<lambda>]` (no evidence asked) |
| `test_mtg_cards_murders_karlov_manor.py::test_deadly_cover_up_with_evidence_exiles_every_card_of_the_name` | `answers left unused: [['ac6ce97c']]` |
| `test_mtg_cards_outlaws_thunder_junction.py::test_three_steps_ahead_counters_copies_and_loots_as_printed` | `choice 'Pump your creature: choose your_creature' refused ['b9ce5038']` |
| `test_mtg_cards_avatar_tla.py::test_badgermole_cub_adds_g_when_you_tap_a_creature_for_mana` | `assert 0 == 1` |
| `test_mtg_cards_avatar_tla.py::test_the_unagi_wards_for_4_and_draws_two_off_their_second_draw` | `refused ['pay']: Invalid choice: pay` |
| `test_mtg_cards_avatar_tla.py::test_itll_quench_ya_counters_unless_its_controller_pays_2` | `refused ['decline']: Invalid choice: decline` |
| `test_mtg_cards_bloomburrow.py::test_sunspine_lynx_punishes_nonbasics_and_stops_life_gain` | `assert [None] == [True]` |
| `test_mtg_cards_lorwyn_eclipsed.py::test_hexing_squelcher_cannot_be_countered_and_wards_your_creatures_for_2_life` | `refused ['pay']: Invalid choice: pay` |
| `test_mtg_cards_edge_of_eternities.py::test_archenemys_charm_exiles_regrows_or_pumps` | `refused [two ids]: Cannot choose more than 1 option(s)` |
| `test_mtg_cards_duskmourn.py::test_get_out_counters_a_creature_spell_or_saves_two_of_yours` | `refused [two ids]: Cannot choose more than 1 option(s)` |
| `test_mtg_card_tests_match_their_text.py::test_each_card_test_matches_its_cards_text` | `assert ['tests/cards... Steps Ahead'] == []` (the old text) |

   **Passed.**
2. **The card tests match their text.** `python3 -m pytest -q -p no:cacheprovider tests/cards/mtg` gives `78 passed in 1.03s`, the text-match test included. Three Steps Ahead's `text_sha` is its new text's. **Passed.**
3. **The census.** `tests/test_mtg_deck_census.py` (unchanged) gives `17 passed in 7.05s`. No gap is newly computed. Badgermole Cub's and Sunspine Lynx's hand-listed `partial` entries stay valid: each has live code and its quoted sentence in its text. **Passed.**
4. **The text resolver census**: head `# 0 served permanents get a resolver`. Each base resolver is named in the table above. **Passed.**
5. **Nothing deleted has a caller.** `git grep -n "_permanent_spell_resolves_by_entering\|COUNTER_SPELL_UNLESS_PAY" HEAD -- .claude .codex scripts prompts src/cards frontend/src tests` prints six lines. None is `_permanent_spell_resolves_by_entering`. The six are the three custom-set emitters and Sphinx's reader named above, and two custom-set test lines (`tests/test_marvel_avengers_interceptors.py:96`, `tests/test_star_wars_interceptors.py:141`), which are not this unit's files. The step-1 grep prints nothing. **Passed, with the custom-set lines this unit may not touch.**
6. **The fire check.** MTG-6's script was not kept in its scratch folder (only `fire_table.md` remains), so it was rebuilt from its report as `<scratch>/fire_check.py`. It plays 48 games: each served deck against Mono-Red Aggro and against Azorius Control, seeds 1 to 3, a medium `AIEngine(MidrangeStrategy())` on both seats, and a 30-turn cap. Result: `48 games in 195 s`, 39 of them ended. The same 48 games were run four times at head to add instrumentation, with the same counts each time. Each changed card a game drew was cast and its events occurred, with two exceptions. **Burst Lightning was never kicked.** It was cast 18 times in 9 games, and `burst_casts` shows its caster had at most 2 untapped lands after paying {R}, never the {4} the kicker needs, so the kicker was never asked. The prompt is asked and the bot kicks when it can (Firebending Lesson's and Consult the Star Charts' kickers were asked and paid 5 times, and the Burst Lightning card test has a bot with five lands kick). Whether the bot holds mana to kick is MTG-11's and MTG-20's. **Vivien Reid** was drawn in 1 game and was still in hand at its end, so the bot never cast her; her card test casts her and runs all three abilities. Counts (games cast/played/activated, games with its events): Quantum Riddler 17/17, Doomsday Excruciator 5/5, Nova Hellkite 5/5, Sentinel of the Nameless City 5/5, Unholy Annex 6/6, Nature's Rhythm 6/6, Iroh's Demonstration 3/2, Icetill Explorer 4/4, Hexing Squelcher 16/13, The Unagi 2/2, It'll Quench Ya! 1/1, Tersa Lightshatter 6/6, Consult the Star Charts 5/5, Three Steps Ahead 15/15, Burst Lightning 9/9 (kicked 0), Analyze the Pollen 2/2, Deadly Cover-Up 2/2, Badgermole Cub 12/12, Sunspine Lynx 9/9, Aang's Iceberg 11/10, Seam Rip 11/8, Stock Up 12/12, Vivien Reid 0/0 (drawn in 1). **Failed in part: Burst Lightning was not kicked.**
7. `python3 -c "import src.cards; import src.server.main"` exits 0. It prints the 12 custom-set "Loaded" lines, as at the base, and no real-set line. **Passed.**
8. **Ruff** (`<scratch>/ruff_compare.sh`) runs `ruff check --isolated --select F401,F811,F821,F841 --output-format concise` over the 15 set files, `interceptor_helpers.py` and `stack.py`, with line numbers dropped. Base 320 findings, head 320 findings, and `comm -13` prints no finding new at head. **Passed.**
9. `scripts/ci_quick.sh --base 360f486bf9d7b959676b83b138be66c6ae843623 --plan mtg` prints `Shared code changed since 360f486bf... (src/cards/interceptor_helpers.py) — escalating from 'mtg' to 'full'`. The full run is the remote suite of proof 10, shown green by suite_diff as the brief asks. It was not run locally: the run's rules keep the whole suite on the remote box.
10. **suite_diff**: The suite was run on the Linux box at the code head `257b9c5a6a119950f362927ef511c4bb1635c64c` with `SUITE_TOOLS=<run>/hd/base4 <run>/hd/remote_suite.sh <worktree> <scratch> after` (`after.head`; the commit after it is this report). Result: `254 failed, 15637 passed, 216 skipped, 162 xfailed ... in 1040.96s`, against the base's `253 failed, 15612 passed ... in 470.46s`. `python3 <run>/hd/base4/suite_diff.py base.xml after.xml --deleted --direct base_direct.txt after_direct.txt` gives `16243 base ids, 16269 after, 31 differences`, and the direct-run files are identical. The 31:
    - **28 new ids, all passed**: the 18 of `tests/test_mtg_resolution_w4.py`, the 2 new ward tests, the 2 new Three Steps Ahead tests, and the 6 new card tests.
    - **2 missing**: `tests.test_phase5b_spell_copy::test_three_steps_ahead_pump_mode` and `::test_three_steps_ahead_copy_mode_emits_stack_copy`. They were deleted with the wrong modes; the counter and token-copy tests replace them.
    - **1 changed**: `tests.test_scp_actions::test_fork_is_independent_and_cheap`, passed to failure (`assert 17.11535779759288 <= 15`, the SCP fork's median ms on the box). It is a timing threshold in SCP code this unit does not touch, and it failed in both box runs at head (`9e210af` and `257b9c5`). The box was loaded while they ran: each took 17 to 18 minutes against the base's 8, and the whole test took 0.44 to 0.50 s against 0.175 s. On this machine it passes twice at the base checkout (`1 passed in 0.63s`, `0.66s`) and twice at head (`0.74s`, `0.62s`), and `-s` prints the same fork times at both (base `{4: 3.9, 8: 4.24, 12: 4.2}`, head `{4: 3.86, 8: 4.14, 12: 4.22}`). It does not change between the Mac runs, so it is listed as a box-load timing difference and not counted.

   The neighbours list (`<scratch>/neighbours.sh`) ran here after every step and failed the same 33 `tests/test_blb_interceptors.py` ids as at the base each time (last run, step 9: `33 failed, 687 passed, 74 skipped, 104 xfailed`). **Passed** (the one box difference is load timing, unchanged here).

## The recording tests and the Magic recording

- Magic was recorded after each step (`<scratch>/mtg.step{1..9}.json`). Every recording is byte-identical to the base's (`cmp` silent). The recorded game deals UB · Midrange to both seats. Quantum Riddler and Doomsday Excruciator lost only a `DRAW` event with no player, which drew nothing at the base. The client state does not carry the event log, so the brief's expected change at step 2 did not occur. No UB card uses the ward, the land-play, the modal-pick or the kicker paths in this game.
- `tests/server/test_client_state_snapshots.py` on this machine gives `14 passed in 30.06s` at head and `14 passed in 30.00s` at the base checkout. `[mtg]` is **not** changed. No recording was written. `tests/test_build_yard.py` reads nothing this unit touched and was not run.
- The puzzles (`tests/ai/mtg`): `200 passed, 2 xfailed`. No position moved.

## Test ids added, deleted or changed in outcome

- **New, all passed**: 18 in `tests/test_mtg_resolution_w4.py`; 2 in `tests/test_ward.py` (`test_make_ward_spends_the_paid_mana_and_lets_the_spell_resolve`, `test_make_ward_counters_a_declined_spell`); 2 in `tests/test_phase5b_spell_copy.py` (`test_three_steps_ahead_counter_mode`, `test_three_steps_ahead_copy_mode_makes_a_token_copy`); card tests `test_vivien_reid_digs_for_a_creature_destroys_a_flyer_and_makes_her_emblem`, `test_burst_lightning_deals_2_or_4_when_kicked`, `test_three_steps_ahead_counters_copies_and_loots_as_printed`, `test_badgermole_cub_adds_g_when_you_tap_a_creature_for_mana`, and the new file `tests/cards/mtg/test_mtg_cards_murders_karlov_manor.py` (2).
- **Deleted** (their subject is gone with the wrong modes; no test file deleted): `tests/test_phase5b_spell_copy.py::test_three_steps_ahead_pump_mode` and `::test_three_steps_ahead_copy_mode_emits_stack_copy`.
- **Rewritten, id kept** (pass at both before the change; now held to the new rule): `tests/test_ward.py::test_make_ward_does_not_fire_self_targeting`, `::test_make_ward_fires_each_opponent_spell`, `::test_ward_resolves_before_spell_via_drain`, `::test_ward_handler_fallback_when_flag_disabled`, `::test_ward_does_not_fire_when_target_was_hexproof_and_skipped`, `::test_ward_resolves_on_still_legal_target_when_other_gains_hexproof` (they count `COUNTER_SPELL`, the unpaid ward's event); `tests/test_phase5b_spell_copy.py::test_three_steps_ahead_registers_three_modes`, `::test_three_steps_ahead_draw_mode`, `::test_three_steps_ahead_all_modes` (the printed modes); card tests of Hexing Squelcher, The Unagi, It'll Quench Ya! (they answer `pay` or `decline`), Archenemy's Charm and Get Out (they give both picks at once), Sunspine Lynx (covers "Damage can't be prevented.").
- **Changed outcome in a file this unit does not own**: none. The only id outside the unit's files whose outcome differs is the SCP fork timing test above, a box-load timing, unchanged in the Mac reruns.

## What the brief asked that I did not do, or did differently

- **Proof 6: Burst Lightning was not kicked in the 48 games.** The bot never had {4} spare when it cast Burst Lightning (at most 2 untapped lands), so the kicker was never asked. The prompt works for a bot that has the mana (card test). A bot that holds mana to kick is the bot's (MTG-11) or a kicked cast as its own legal action (MTG-20).
- **Proof 5's grep is not empty**: the custom-set emitters and tests of `COUNTER_SPELL_UNLESS_PAY` (`src/cards/custom/**` and `tests/test_{marvel_avengers,star_wars}_interceptors.py`) are not this unit's files, and Sphinx of the Final Word keeps reading the event because those emitters remain.
- **Proof 1 reversed all source steps at once**, not one step at a time (shared files; said under proof 1).
- **Vivien Reid** was wired (her setup, loyalty and three abilities) beyond the brief's list: the brief's own Vivien test ("enters with its loyalty") cannot pass without it.
- **`topmost_spell`** (four copies outside MTG-6's table) moved with step 1: the brief's step-1 grep `^def _resolving` matches foundations' copy.
- **Deadly Cover-Up's "any number of cards with that name"** exiles all of them; no count is asked.
- **Analyze the Pollen's basic-land search** now carries `reveal: True` as well, as its text says.
- **Dispelling Exhale's "behold a Dragon"** is not offered, so its cost is {2}.
- The recording did not change, so there is nothing to re-record for this unit.

## Breaks for others

- **Integration (end-to-end checks):** Badgermole Cub with MTG-19's auto-pay `TAP` (`for_mana`) and MTG-6b's hand-path `TAP`, as a Llanowar Elves tapped for mana adding {G}{G}; Sunspine Lynx with MTG-19's PREVENT rule, as damage passing a prevention effect; Three Steps Ahead cast with MTG-6b's cast-time targets (its modes' `targets_required` and `legal_targets_filter` are the contract's fields).
- **Integration / MTG-6b (census, `tests/test_mtg_deck_census.py`):** delete the `KNOWN_GAPS` entries of Badgermole Cub and Sunspine Lynx once those checks pass. Three Steps Ahead's entry reason ("Its stored modes also differ from the printed card's ...") is stale: the modes are now the printed ones.
- **Coordinator / MTG-20:** the cast-path kicker and optional additional costs (scope item 1). Burst Lightning, Firebending Lesson and Consult the Star Charts ask on their own CAST (`optional_cost_on_cast`). Analyze the Pollen and Deadly Cover-Up ask with `optional_evidence_on_cast`.
- **Coordinator (scope item 4):** Hired Claw keeps its own life-loss count and Sapling Nursery its "Exile this card"; both were left as they are.
- **MTG-11:** the medium bot casts Burst Lightning without the mana to kick it (18 casts, at most 2 lands spare); it did not cast Vivien Reid when it drew her.
- **MTG-7 (client):** `counter_unless_paid`'s choice type is new (`counter_unless_paid`, options `pay`/`decline` with labels). Kicker prompts still use `shockland` with options `True`/`False`.
- **Not served, met in passing (`lost_caverns_ixalan.py`, this unit's file, left):** Sentinel of the Nameless City's enters/attack Map is created without `is_token` and with no ability.
- **Unserved X spells** read X by their own workarounds (`foundations._spell_x_value`, `edge_of_eternities._phase2b_x_value`); the unit that serves one should give its resolve an `x_value` parameter.
