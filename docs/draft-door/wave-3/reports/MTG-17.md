# MTG-17 report: mana read exactly, planeswalkers that count once, and the reads wave 2 left

Branch `hd-w3/MTG-17`, base `7851c1f6f986837a3fc74d52d7ca87354c597205`. The suite ran at `92e9508011fd0bf8006e86566a3ef9fe6f3e6d56`; this report is the one commit after it. `<scratch>` below is `scratchpad/hd/w3/MTG-17` in the run's scratch folder. Commands run from the worktree root with `PYTHONPATH=.`.

## What a player or a caller sees now

- **"One mana of any color" tapped by hand adds the colour chosen.** Such an ability is offered once per colour: Starting Town's `mana:1:G` reads "{T}, Pay 1 life: Add {G}.", adds G and costs 1 life. Gene Pollinator beside a Forest is offered five actions; `mana:0:U` adds U and taps the Forest. Cavern of Souls' green adds one G carrying its restriction. A plain `mana:N` on such a line adds nothing (MTG-8's rule for a choice line).
- **Auto-pay spends what a source can make.** It spends "Spend this mana only to cast ..." mana on a spell the restriction admits and on nothing else. It taps a source whose cost also asks for life (Starting Town) or for tapping another permanent you control (Gene Pollinator, Springleaf Drum), and pays that part too.
- **Restrictions read as printed.** Cavern of Souls and Secluded Courtyard read "creature spells of the chosen type". Eclipsed Realms reads "spells of the chosen type". Interdimensional Web Watch reads "spells from exile". The chosen type is `source.state.chosen_type`.
- **Two mana in any combination** (Flamebraider, Web Watch) is 15 exact options, labelled "{T}: Add {R}{G}.", and auto-pay counts it. **Pit of Offerings** offers the colours of the cards in its `exiled_with_source`, and no coloured mana when none.
- **A land animated the turn it entered is summoning sick**, so it cannot tap for mana that turn.
- **Lifelink damage to a planeswalker gains life**: a 2-damage lifelink hit takes loyalty 4 to 2 and its controller 20 to 22, by a `DAMAGE` event and in combat. The double-decrement workaround is deleted.
- **Zone gating**: a cast permission from a card in a library no longer lets another card be cast, and a copy no longer takes a keyword granted by a card in a library.
- **Printed keywords**: the legal-action packet's `abilities` lists Leonin Skyhunter's printed `flying`. The legacy bot scores it the same as a body carrying Flying as a keyword ability. `get_station_charge` is imported once.

## Commits

1. `d9cd8e1d6` step 1: one mana of any color tapped by hand adds the colour chosen
2. `b57f84ca3` step 2: read spend restrictions as printed, with the source's chosen type
3. `baf48cf7b` step 3: auto-pay spends restricted mana and pays life and taps beyond {T}
4. `70d1d0309` step 4: read two mana in any combination and the exiled cards' colours exactly
5. `00431b773` step 5: a land animated the turn it entered is summoning sick
6. `731bf697e` step 6: lifelink damage to a planeswalker gains life; delete the double-decrement workaround
7. `4983c636b` step 7: cast permissions and a copy's keywords apply from where their card is
8. `eab80c970` step 8: legal-action packet and legacy bot see printed keywords; one get_station_charge
9. `fbca870d8` tests: the zero-life and no-other-permanent auto-pay tests also show the paying case (so they fail at the base)
10. `92e950801` tests: name the guards among MTG-17's tests
11. this report

## Files changed (base to `92e950801`)

| File | Added | Removed |
|---|---|---|
| `src/engine/mana.py` | 449 | 172 |
| `src/engine/planeswalker.py` | 21 | 67 |
| `src/engine/cast_permission.py` | 5 | 2 |
| `src/engine/mtg_legal_actions.py` | 12 | 2 |
| `src/cards/interceptor_helpers.py` (the import and `becomes_copy_of`'s chain only) | 4 | 3 |
| `src/ai/engine.py` (the two keyword reads only) | 12 | 12 |
| `tests/test_mtg_engine_rules_w3.py` (new, 38 tests) | 674 | 0 |
| `tests/test_mtg_mana_rules.py` (one test updated as step 3 asks) | 15 | 6 |
| `docs/draft-door/wave-3/reports/MTG-17.md` (new) | this file | 0 |

## The mana reader as built

- `_read_mana_text(text, name)` returns `_ManaText(cost, kind, options, restricted)`. Its kinds:
  - `'symbols'`: "Add {U} or {B}".
  - `'any colour'`: five one-unit options.
  - `'combination'`: "Add N mana in any combination of colors", every multiset of N colours.
  - `'each colour'`: Bloom Tender.
  - `'exiled colours'`: Pit of Offerings.
  - `None`: the amount is not read.
- **Exact abilities.** `mana_abilities` marks an ability exact when its kind is read. Bloom Tender's options are the colours among the player's permanents. Pit's are the colours of its exiled cards still in exile. An exact ability with no option now is left out.
- **Not read.** These keep the old hand reading and are never auto-paid: "Add one mana of the chosen color" (9 cards), "two/three/X mana of any one color" (7), "Add {G} for each Elf you control" and other per-count amounts, and Stoic Grove-Guide's "any color that a creature you control is".
- **Labels.** `ManaAbility.choices()` puts "Add " and the option's symbols in place of the whole first sentence of the effect. It keeps the cost and the sentences after it, for example "{T}, Tap an untapped permanent you control: Add {U}." and "{T}: Add {R}{G}. Spend this mana only to cast Elemental spells or activate abilities of Elemental sources." A line with one option keeps its text.
- **Restrictions.** `ManaAbility` gains `restriction` and `restriction_text`, the defaults `None` and `""`. Each restricted ability carries `parse_spend_restriction(<its text, or the card text when the restriction is printed apart from the card's only mana ability>, source=obj)`. The fields that were there are unchanged.
- **Auto-pay sources.** `ManaSystem._auto_pay_abilities(obj, player_id)` gives a source's ways to be tapped, each an `AutoPayAbility(options, life, taps, restriction, restriction_text)`. Abilities that cost the same and spend alike merge into one way, and the cheapest way comes first.
  - An ability counts when its cost besides {T} holds only `pay_life` and `tap` steps.
  - Each of those steps must be payable with the source alone: enough life, and enough other untapped permanents of the step's types.
  - A restricted ability counts only with a predicate.
  - MTG-8's "untapped" clause rule stays.
  - `LandManaSource` holds `abilities`. Its `options` and `produces` are now properties over the unrestricted ways, so `get_available_mana` counts what any cost can use.
  - `_auto_pay_options` stays, flattened from the ways; `taps_when_paying` reads it.
- **`_plan_payment(player_id, pool, sources, cost, x, for_card=)`** works as follows:
  - Each source contributes its ways that `for_card` may spend. A restricted way needs `for_card` to be a spell its predicate admits.
  - A way whose options are all one unit is one unit of any of its colours. A multi-unit way is tried option by option.
  - A source with several ways is tried with each, at most `_MOST_SOURCE_CHOICES` (256) combinations.
  - After the slots fill, `_beyond_tap` pays the tapped sources' extra costs. The total life must be at most the player's life (CR 119.4). Each tap step takes untapped permanents of its types that are neither a tapped source nor already taken, preferring one that auto-pay cannot tap for mana. A combination whose extra costs cannot be paid is not a plan.
- **What `pay_cost` changes on the state.** It removes the spent floating units and taps the sources and the cost-tapped permanents. It lowers `player.life` by the life paid. Units made beyond the cost go to the pool with their way's restriction. No TAP or LIFE_CHANGE event is emitted for any of it, as for auto-tapped lands before.
- **One rule for restricted mana.** `_may_spend(restriction, for_card)` is the one rule for the pool (`ManaPool._unit_is_spendable`) and the planner. Unrestricted mana pays anything. Restricted mana pays only a spell its predicate admits: never a cost with no card, and never a permanent on the battlefield. This last part is beyond the brief. Without it, `_mana_ability_payable` (`priority.py:2469`), which passes the mana source itself as `for_card`, could count a restricted source that `_pay_text_mana_cost` then does not spend. The guard test is `test_restricted_mana_pays_no_cost_of_a_permanent_on_the_battlefield`.
- **`summoning_sick`** asks `queries.is_creature`. Its name and signature are unchanged.

## `parse_spend_restriction(text, *, source=None)` as built, card by card

| Card | Reading (summary with no source) | Admits |
|---|---|---|
| Cavern of Souls | `creature spells of the chosen type (none chosen)` | a creature spell whose subtypes hold `source.state.chosen_type`; nothing with no source or no choice |
| Secluded Courtyard | the same | the same |
| Eclipsed Realms | `spells of the chosen type (none chosen)` | a spell of any type whose subtypes hold the chosen type (an Elf kindred instant too) |
| Interdimensional Web Watch | `spells from exile` | a card in exile while its cost is paid (the cast path pays before the card moves to the stack, `priority.py:3139`, and legality reads the card in its zone) |
| Maelstrom of the Spirit Dragon | `Dragon or Omen spells` | as at the base |
| Rockface Village | `creature spells` | as at the base |
| Flamebraider | `Elemental spells` | as at the base |
| Starting Town, Pit of Offerings, Gene Pollinator | `None` | no restriction printed |
| the mana-value and {X} clauses | as at the base | as at the base |

Still unread:
- The activated-ability halves: Eclipsed Realms' "or activate an ability of a source of the chosen type", Secluded Courtyard's "... of a creature source of the chosen type", and Flamebraider's "or activate abilities of Elemental sources". Restricted mana pays no activated ability.
- Cavern of Souls' "..., and that spell can't be countered". It is removed before reading. It is what the spell gains, not a spending rule, and nothing gives it to the spell.
- "Spend this mana only to activate abilities" alone returns `None`.

## Proofs

**1. Regression tests, base beside head.** `git diff 7851c1f6f..HEAD -- src/engine/mana.py src/engine/planeswalker.py src/engine/cast_permission.py src/engine/mtg_legal_actions.py src/cards/interceptor_helpers.py src/ai/engine.py | git apply -R`, then `python3 -m pytest -p no:cacheprovider -q -rA tests/test_mtg_engine_rules_w3.py tests/test_mtg_mana_rules.py`, then `git checkout --` on those six files (`git status` clean).

```
base: 30 failed, 26 passed in 0.92s
head: 56 passed in 0.66s
```

These 30 fail at the base and pass at the head (`<scratch>/proof1.base.txt`, `proof1.head.txt`):

| Step | Test |
|---|---|
| 1 | `test_starting_town_tapped_by_hand_for_green_adds_green_and_costs_a_life` |
| 1 | `test_gene_pollinator_is_offered_each_colour_and_taps_another_permanent_for_it` |
| 1 | `test_cavern_of_souls_tapped_by_hand_for_green_adds_restricted_green` (the plan's first proof; at the base it added C) |
| 1 | `test_a_plain_mana_action_on_an_any_colour_line_adds_nothing` |
| 2 | `test_each_restriction_reads_as_printed` |
| 2 | `test_a_chosen_type_restriction_with_no_choice_admits_no_spell` |
| 2 | `test_cavern_of_souls_any_colour_ability_carries_the_restriction_of_its_chosen_type` |
| 2/3 | `test_cavern_of_souls_pays_for_a_creature_spell_of_its_chosen_type` (through `get_legal_actions` and the cast) |
| 3 | `test_starting_town_pays_a_green_spell_and_its_controller_pays_a_life` |
| 3 | `test_starting_town_pays_for_coloured_mana_only_while_its_controller_has_the_life` |
| 3 | `test_gene_pollinator_pays_blue_and_taps_another_permanent_for_its_cost` |
| 3 | `test_gene_pollinator_is_counted_only_while_another_permanent_can_be_tapped` |
| 3 | `test_a_permanent_tapped_for_mana_is_not_also_tapped_for_gene_pollinators_cost` |
| 3 | `test_maelstrom_of_the_spirit_dragon_pays_for_a_dragon_and_not_a_goblin` |
| 3 | `test_rockface_villages_red_pays_for_a_creature_and_its_colourless_for_an_instants_generic` |
| 3 | `tests/test_mtg_mana_rules.py::test_auto_pay_spends_restricted_mana_from_a_land_only_on_what_its_clause_admits` (the updated test) |
| 4 | `test_flamebraider_is_offered_each_pair_of_colours_by_hand` |
| 4 | `test_flamebraider_tapped_by_hand_adds_the_pair_chosen` |
| 4 | `test_flamebraider_pays_red_and_green_for_an_elemental_spell_and_not_another` |
| 4 | `test_flamebraiders_second_mana_goes_to_the_pool_with_its_restriction` |
| 4 | `test_pit_of_offerings_offers_the_exiled_cards_colours` |
| 4 | `test_pit_of_offerings_with_nothing_exiled_offers_no_coloured_mana` |
| 5 | `test_a_land_animated_the_turn_it_entered_is_summoning_sick` |
| 6 | `test_lifelink_damage_to_a_planeswalker_gains_its_controller_that_much` |
| 6 | `test_lifelink_from_a_source_in_the_graveyard_still_gains` |
| 6 | `test_an_unblocked_lifelink_attacker_hitting_a_planeswalker_gains_in_combat` (`run_combat`) |
| 7 | `test_a_cast_permission_from_a_card_in_the_library_lets_no_other_card_be_cast` |
| 7 | `test_a_copy_does_not_take_a_keyword_granted_by_a_card_in_the_library` |
| 8 | `test_the_legal_action_packet_lists_a_printed_flying` |
| 8 | `test_the_legacy_bot_scores_a_printed_flyer_as_a_flyer` |

The 9 new tests that pass at the base are guards, each named in its docstring: Cavern with no chosen type, Starting Town's free {C} for generic, restricted mana and a battlefield permanent, the land animated an earlier turn, no lifelink, Ral's registered −3, a battlefield permission, a card's own permission, and a copy's battlefield grant. The other 17 base passes are MTG-8's mana rules tests, unchanged.

The step 8 score test asserts that a printed flyer scores the same as a keyword flyer and above a body without Flying. Plain "above the body without Flying" already held at the base: 13 against 10, from the evaluator's own `has_ability` read. The base scored the printed flyer at 13 and the keyword flyer at 15. The test fails at the base on that difference, and on `_score_damage_target`, where the printed flyer scored the same as the plain body.

**Step 0's reproductions at the head** (`<scratch>/step0_probe.py`, base then head):
```
1 castable from graveyard by a library card's permission: True -> False
2 copy carries a keyword granted from the library: True -> False
3 _public_card abilities of Leonin Skyhunter: [] -> ['flying']
4 _score_target flyer vs same body without Flying: 13.0 10.0 -> 15.0 10.0
5 animated land that entered this turn: summoning_sick = False -> True
```

**2. The probes at the head.**
- `served_mana_gaps.py` prints no card line. At the base it printed `Gene Pollinator (1 decks) | ... exact=False ... auto_counts=False`. Both runs also print the custom sets' "Loaded ..." lines.
- `mana_texts.py` prints the readings in the table above. At the base Cavern read `"Type or Can'T or Be or Countered spells"`, and Eclipsed Realms and Web Watch read `None`.
- `breaks_probe.py` case 1: `1 lifelink 2 damage to a planeswalker: loyalty 4 -> 2 | controller life 22`. At the base the life was 20.
- `pw_workaround_redundant.py`: `-3 takes loyalty 4 -> 1` both times. At the head there is no workaround interceptor left to drop ("dropped 0").

**3. Ruff.** `ruff check --isolated --select F811 --output-format concise src/cards/interceptor_helpers.py` prints `All checks passed!`. At the base it printed `:6098:5: F811 Redefinition of unused get_station_charge from line 5956`. Every importer resolves the same function. `src.cards.interceptor_helpers.get_station_charge`, `src.cards.edge_of_eternities.get_station_charge` and `src.engine.eoe_mechanics.get_station_charge` are each `src.engine.station.get_station_charge` (True, True, True). `tests/test_eoe_mechanics.py`: `13 passed`.

**4. Nothing deleted has a caller.** `git grep -n "_suppress_double_decrement\|suppress_interceptor\|_loyalty_eager_paid" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests` prints nothing (exit 1).

**5. Auto-pay in a served game.** `PYTHONHASHSEED=0 python3 <scratch>/bot_games.py` ran MTG-8's harness: two `AIEngine('medium')` seats through `run_turn`, Simic Ouroboroid (P1) against Mono-Red (`mono_red_netdeck`), seeds 1 and 2, a 30-turn cap. It spies on `ManaSystem.pay_cost`.
```
simic_ouroboroid_netdeck (P1) vs mono_red_netdeck (P2) seed 1: win P2 turns=14 time=0.9s decisions=271 raises=0 hand_mana_actions={} turns_ending_with_a_pollinator_in_play=0
   auto-pay never tapped Gene Pollinator
simic_ouroboroid_netdeck (P1) vs mono_red_netdeck (P2) seed 2: win P2 turns=18 time=2.3s decisions=385 raises=0 hand_mana_actions={} turns_ending_with_a_pollinator_in_play=9
   auto-pay tapped Gene Pollinator: game turn 13, cost {X}{G}{G}{G}{G} for Nature's Rhythm, tapped ['Breeding Pool', 'Forest', 'Gene Pollinator', 'Mockingbird', 'Spider Manifestation'], of them for a cost beyond {T}: ['Mockingbird'], life paid 0
```
Both games end with a winner, and no `get_action` raised. In seed 1, Gene Pollinator never reached the battlefield. In seed 2, auto-pay tapped it on game turn 13 and tapped Mockingbird for its cost. Only the head was run, as the brief allows two games.

**6. The neighbours.** This is the step 0 test list. Base: `751 passed, 4 xfailed in 36.06s`. Head: `8 failed, 743 passed, 4 xfailed in 33.63s`. The 8 are the flips listed under "Tests whose outcome changed", each one the brief expected or the same class.

**7.** `python3 -c "import src.server.main"` exits 0.

**8.** `scripts/ci_quick.sh --base 7851c1f6f986837a3fc74d52d7ca87354c597205 mtg` prints `Shared code changed since 7851c1f6f... (src/cards/interceptor_helpers.py) — escalating from 'mtg' to 'full'`, then the untracked-imports check `OK`, then `259 failed, 14485 passed, 205 skipped, 163 xfailed in 323.69s`, and exits 1. The base suite has `249 failed, 14457 passed, 205 skipped, 163 xfailed` (`base.pytest.log`). The 10 more failures are the 10 ids under "Tests whose outcome changed".

**9. suite_diff.** `run_suite.py` ran at `92e950801` (`after.head`): `259 failed, 14485 passed, 205 skipped, 163 xfailed`. Then `suite_diff.py base.xml after.xml --deleted --direct base_direct.txt after_direct.txt` gave `15074 base ids, 15112 after, 50 differences` (`<scratch>/suite_diff.txt`).
- 38 NEW in `tests/test_mtg_engine_rules_w3.py`, all passed. Rerun twice at the head: `38 passed`, `38 passed`.
- `tests.test_mtg_mana_rules::test_auto_pay_does_not_spend_restricted_mana_from_a_land` is MISSING, renamed on purpose as step 3 asks. It is NEW as `test_auto_pay_spends_restricted_mana_from_a_land_only_on_what_its_clause_admits`, passed.
- 10 CHANGED from passed to failure, each below. Each was rerun twice at the base checkout (`hd-bots`, `7851c1f6f`), passing both times, and twice at the head, failing both times (`<scratch>/rerun.{base,head}.{1,2}.txt`). None is flaky.
- The 17 direct-run files give the same exit codes as the base.

## Tests whose outcome changed

No test was deleted. None of these files is mine (`tests/test_any_color_mana.py` is named by no unit). The integration applies the expectations (PLAN §4.2).

| Test id | Commit | Cause | Expectation it should now hold |
|---|---|---|---|
| `tests/test_mtg_priority_rules.py::test_paying_life_is_part_of_the_cost` | `d9cd8e1d6` | Starting Town's any-colour line is five actions, so the line it looks for is not offered (StopIteration). | `_produce(game, a, town, "{T}, Pay 1 life: Add {G}.") == ["G"]` and `a.life == 19`. |
| `tests/test_mtg_priority_rules.py::test_the_source_leaving_is_part_of_the_cost[Buried Treasure-...]` | `d9cd8e1d6` | The same, for Buried Treasure. | The parameter becomes `("Buried Treasure", "{T}, Sacrifice this artifact: Add {G}.", ["G"], ZoneType.GRAVEYARD)`. |
| `tests/test_mtg_priority_rules.py::test_tapping_another_creature_is_part_of_the_cost` | `d9cd8e1d6` | Springleaf Drum is offered five lines. | `_mana_lines(game, a, drum) == [f"{{T}}, Tap an untapped creature you control: Add {{{c}}}." for c in "WUBRG"]` once the Bear is there (`[]` before); `_produce(... "...: Add {G}.") == ["G"]`; Bear and Drum tapped. |
| `tests/test_mtg_priority_rules.py::test_a_quoted_ability_is_the_cards_own_only_when_it_is_a_grantee` | `d9cd8e1d6` | The granted any-colour ability is five lines. | `_mana_lines(game, a, druid) == [f"{{T}}: Add {{{c}}}." for c in "WUBRG"]`; the artifact still `[]`. |
| `tests/test_fae_but_mid_interceptors.py::test_card_firdoch_core` | `d9cd8e1d6` | Each colour action adds its colour, not C. | `_assert_land_produces(game, p1, "Firdoch Core", ["W", "U", "B", "R", "G"])`. |
| `tests/test_fae_but_mid_interceptors.py::test_card_springleaf_drum` | `d9cd8e1d6` | The first action taps the Tap Fodder for its cost, and the helper untaps only the Drum, so the second action has no creature to tap and adds nothing. | One action per colour, each adding its colour while an untapped creature can be tapped. Untap the fodder between actions (or spawn five), expected `["W", "U", "B", "R", "G"]`. |
| `tests/test_fae_but_mid_interceptors.py::test_card_great_forest_druid` (`:2977`) | `d9cd8e1d6` | `_assert_creature_mana_produces` activates the first action only, now `mana:N:W`, which adds W. | Offered five actions `mana:N:<letter>`, each adding its colour. For example `_assert_creature_mana_produces(..., ["W"])`, or a helper that runs each action and expects WUBRG. |
| `tests/test_fae_but_mid_interceptors.py::test_card_flamebraider` (`:2983`) | `70d1d0309` | 15 pair actions; the first is `mana:0:WW` and adds W, W. | Offered 15 actions, one per pair of colours (a colour twice included). `mana:0:RG` adds R and G, restricted to Elemental spells. |
| `tests/test_any_color_mana.py::test_add_one_mana_of_any_color_produces_colorless` | `d9cd8e1d6` | The file's premise ("engine gap ... produce colorless") is gone: the first action is `mana:0:W` and adds W. | Five actions `mana:0:W` ... `mana:0:G`; each adds its colour, and the pool holds it. Rename the test to say so. |
| `tests/test_any_color_mana.py::test_add_two_in_any_combination_produces_two_colorless` | `70d1d0309` | The first of 15 actions, `mana:0:WW`, adds two MANA_PRODUCED events of amount 1 (W, W), not one of amount 2. | 15 actions; `mana:0:RG` makes two MANA_PRODUCED events, R and G, of amount 1 each. |

The brief expected the two priority-rules flips and the two FBM flips (`great_forest_druid`, `flamebraider`). The other six are the same class: an any-colour or combination line read exactly.

## Recordings

- **Magic.** `python3 -m tests.server.snapshot_recorder mtg --out <scratch>/mtg.after.json` at the head is byte-identical to step 0's `mtg.base.json` (`cmp` prints nothing; both 4,964,740 bytes). The UB Midrange mirror meets none of the changed rules: no any-colour or restricted mana, no lifelink hit on a planeswalker, no printed keyword read by the changed readers. Not re-recorded.
- **All ten recording tests** pass at the head (`test_client_state_matches_recording[mtg|hearthstone|pokemon|yugioh|minecraft|finance|depths|cats|clankers|scp]`: `14 passed` with the file's other tests).

## Scope against the plan's row (from the brief, for the coordinator)

1. `combat.py` moved to MTG-5, with `_can_attack`'s turn-start rule. `summoning_sick` keeps its name and signature for MTG-5's calls.
2. `summoning_sick` reads `is_creature` (added by the brief).
3. None of the plan's six lands is served at the base. Gene Pollinator (Simic Ouroboroid) is the served card whose mana auto-pay did not count, and it is the served proof (proof 5).

## Not done

- **Proof 8 as a pass.** `ci_quick.sh` escalates to the full suite, which has 249 failures at the base, so it exits 1 at the base and at the head. The 10 extra failures are the named flips.
- **Two runs of the full suite.** The suite ran twice at the head, once inside `ci_quick` (proof 8) and once by `run_suite.py` (proof 9), not once. MTG-5 did the same. The `run_suite.py` run is the one diffed.
- Everything else the brief asked was done.

## Breaks for others

- **MTG-6b (`priority.py`, W4)**:
  - In the mana execution (`priority.py:4255-4275`), use the `ManaAbility`'s own `ability.restriction` and `ability.restriction_text`, already read with the permanent as the source, in place of `parse_spend_restriction(ability_line)` and its card-text fallback. The smallest change is `parse_spend_restriction(ability_line, source=source)` at `:4261` and `parse_spend_restriction(full_text, source=source)` at `:4273`.
  - Until then, Cavern of Souls, Secluded Courtyard and Eclipsed Realms mana tapped by hand admits no spell, because with no source there is no chosen type.
  - The per-colour offer (`:2428-2450`) and its execution (`:4244-4252`, `:4277`) needed no change: five `mana:N:<letter>` actions, each adding the named colour.
- **MTG-5 (merge note).** At this head alone, a text loyalty `−N` counts twice on a planeswalker with `make_planeswalker_setup`, because the workaround that zeroed priority's unmarked self-sourced `COUNTER_REMOVED` is gone. `<scratch>/text_loyalty_probe.py` shows Ral, Crackling Wit's text `loyalty:1:-3` taking loyalty 4 to 0, and Ral dies. At the base it took 4 to 1. MTG-5's `20dab87d5` marks that event `paid_as_cost` and stops offering text loyalty lines on a planeswalker that registers its abilities, so on the merged head it counts once.
- **MTG-6 (real-set card files)** has cards that must record their choice for their mana to pay anything:
  - Cavern of Souls (`lost_caverns_ixalan.py:4946`, a stub setup), Secluded Courtyard (`foundations.py:11649`) and Eclipsed Realms (`lorwyn_eclipsed.py:6823`) must set `obj.state.chosen_type` as they enter.
  - Pit of Offerings (`lost_caverns_ixalan.py:2137`, a placeholder enters trigger) must exile its targets and append them to `obj.state.exiled_with_source`.
  - None of these is served. The Fae but Mid cards that already set `chosen_type` (`fae_but_mid.py:349-391`) are left for the owner.
- **MTG-6 / whoever next owns `becomes_copy_of`.** A copy does not take keywords its source prints only in rules text: copying Leonin Skyhunter gives no flying. A copy also keeps its own printed keywords: a Skyhunter that becomes a copy of Llanowar Elves still has flying (`<scratch>/copy_printed_probe.head.out`). The abilities chain reads keyword dicts and grants, not `printed_keywords`, and appends to `granted` instead of replacing it. Its three unserved callers are `outlaws_thunder_junction.py:3633`, `:6616` and `wilds_of_eldraine.py:5950`. Not fixed, as the brief says.
- **MTG-7 and MTG-9.** An auto-paid cost beyond {T} emits no event. The life Starting Town costs and the permanent Gene Pollinator taps change the state directly (`ManaSystem.pay_cost`), as auto-tapped lands always have. The log and any "whenever you lose life" or "whenever ... becomes tapped" trigger do not see them. MTG-7's log should read them from the payment if it needs them.
- **MTG-7.** With mana actions off the client list, auto-pay now spends every served source's colours, Gene Pollinator's included.
- **Whoever next owns `casting_costs.py` and the hand path.**
  - A hand-tapped "Tap an untapped permanent you control" (`priority._pay_text_mana_cost`) taps the first eligible permanent, a land included. Auto-pay prefers one that makes no mana. MTG-5's cost-choice request may want to cover it.
  - Both read printed types for "Tap an untapped creature", so a land animated this turn is not one.
- **The integration.** `tests/test_any_color_mana.py` has no owner. Its two flipped tests and its module docstring describe the deleted {C} fallback, so rewrite them to the expectations above or delete them.
- **No unit named (pre-existing).** `src/ai/engine.py` carries 12 ruff F findings at the base and at the head. None is in the two reads this unit owns.
