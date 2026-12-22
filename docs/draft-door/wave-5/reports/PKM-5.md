# PKM-5 report: Pokémon evolutions keep their cards, the SV pool does what it prints, every Pokémon event reaches the log

Branch `hd-w5/PKM-5`, base `876b2401914e0e6478f44cd9dac55ba9a194e253` (wave 4 merged plus the wave-5 briefs; the code is `ce560a848`'s). Every step of the brief is done. Scratch files named below are in the run's scratch folder, `hd/w5/PKM-5/`.

## Commits, in order

| Commit | Step | What |
|---|---|---|
| `10150859d` | 2 | Every Pokémon event reaches `state.event_log` once; the opening's and three answers' events |
| `bc079692d` | 3 | Evolutions keep their cards (`pokemon_stack.py`); knockouts discard the stack; the loader builds stacks |
| `59ba564de` | 4 | Ember, Twin Cannons, Burning Dark, Heat Tackle, Icy Wind; the card-test rig |
| `03e4d7eeb` | 5.1 | A card's draw past the deck no longer loses |
| `615f0bd26` | 5.2 | Judge |
| `1212e3faf` | 6 | The loader answers a several-card pick with the card's own pick |
| `d6ee7d5e9` | 8.1 | Giant Bloom |
| `70a97a245` | 8.2 | Thunder Shock |
| `17545d02b` | 8.3 | Thunderbolt |
| `d2c46c508` | 8.4 | Aura Sphere (`AURA_SPHERE`) |
| `e73269ef8` | 8.5 | Refinement (`REFINEMENT`), the Ability keys, `discard_order` shared with Ultra Ball |
| `0098d4ff4` | 8.6 | Psychic Embrace (`PSYCHIC_EMBRACE`); a knockout check after a person's answers |
| `754d902c6` | 8.7 | Choice Belt |
| `9ce56e592` | 8.8 | A Stadium's interceptors registered in play, dropped on replacement |
| `e25330dc0` | 8.8 | Artazon and `PKM_USE_STADIUM` (`ARTAZON`) |
| `73e022a67` | 8.9 | Pidgeot ex dropped |
| `3cccb6989` | 8.9 | `test_pokemon_gatherer.py`: the SVS set holds 40 cards |
| `9b83c5d28` | Proofs 4 | A behaviour test for every SV card left (the Trainers the engine already made, the eight Energy) |
| `703d38b65` | Proofs 6 | Two test comments reworded so the deletion grep prints nothing |

Step 7 (measure) has no commit. The report is the commit after `703d38b65`.

## Files (lines added, removed)

```
src/cards/pokemon/sv_starter.py                               299  74
src/engine/pokemon_choices.py                                   4   0
src/engine/pokemon_combat.py                                   59  28
src/engine/pokemon_legal_actions.py                            29   2
src/engine/pokemon_stack.py (new)                              97   0
src/engine/pokemon_turn.py                                     97  61
tests/ai/pokemon/puzzle_setup.py                               49  25
tests/ai/pokemon/test_puzzles.py                               77   0
tests/cards/pokemon/pokemon_card_rig.py (new)                 143   0
tests/cards/pokemon/test_pokemon_card_energy.py (new)          31   0
tests/cards/pokemon/test_pokemon_card_fighting_colorless.py    98   0
tests/cards/pokemon/test_pokemon_card_fire.py (new)            97   0
tests/cards/pokemon/test_pokemon_card_grass.py (new)           49   0
tests/cards/pokemon/test_pokemon_card_lightning.py (new)       57   0
tests/cards/pokemon/test_pokemon_card_pool.py (new)            12   0
tests/cards/pokemon/test_pokemon_card_psychic.py (new)        145   0
tests/cards/pokemon/test_pokemon_card_trainers.py (new)       283   0
tests/cards/pokemon/test_pokemon_card_water.py (new)           57   0
tests/cards/pokemon/test_pokemon_stadium_rules.py (new)        56   0
tests/test_pokemon_event_log.py (new)                         276   0
tests/test_pokemon_gatherer.py                                  3   3
tests/test_pokemon_stacks.py (new)                            229   0
```

## The data shape as built

`src/engine/pokemon_stack.py` (imports only `types`):

```python
def put_on_top(state, pokemon, card, *, stages: int) -> None
def cards_beneath(state, pokemon) -> list[GameObject]      # top down
def leave_play_for_discard(state, pokemon) -> list[str]    # ids moved: the Pokémon's card, then beneath top down
```

As written, with these marked:

- **Interceptors (built otherwise).** `put_on_top` always drops the Pokémon's interceptors and registers those of its new definition (the base did both only when the new definition had `setup_interceptors`), and drops the covered card's, so a card beneath has no rules (its zone is `BATTLEFIELD`, where a `while_on_battlefield` interceptor would be live). No SV or Beyond Ravnica Pokémon has `setup_interceptors`, so no game changes.
- `put_on_top` takes `card` out of whatever zone list holds it (the hand); `leave_play_for_discard` also clears `evolved_this_turn`. It does not move Energy or a Tool: `handle_knockout` moves them first, as before.

Attack keys (`declare_attack`): `damage_bonus(attacker, defender, state) -> int` and `after_damage(attacker, defender_id, state) -> list[Event]`, as written. `calculate_damage(attacker_id, defender_id, base_damage, attack=None)` adds the attack's bonus and the attacker's Tool's (`card_def.damage_bonus`, set on `CHOICE_BELT` as `play_condition` is on Ultra Ball) **only when the printed damage is above 0** (an attack that prints no damage does none, belt or not; added). Order in `declare_attack`: `effect_fn`, damage, `discard_cost`, `after_damage`, knockout check.

Ability keys: `once_per_turn` (default true) and `condition(pokemon, state) -> str | None`, as written.

A Stadium's use: an `ability` dict on the Stadium card with `ability_type: "Stadium"`, **`effect_fn(state, player_id)` and `condition(state, player_id)`** (the brief named no signature; a Stadium's user is not its controller, so both take the player, as a Trainer's `play_condition` does). The move `{"action_type": "PKM_USE_STADIUM"}` is in `_REFUSALS`, `legal_pokemon_actions` ("Use Artazon") and `apply_pokemon_action` (through `PokemonTurnManager._use_stadium`); **not in `_TRAINER_KIND`**, which maps a play to `_play_trainer`'s kind, and a use is no play. The flag is `player.stadium_used_this_turn`, cleared in `_reset_turn_flags`. Refusals: "No Stadium in play can be used.", "You already used Artazon this turn.", "Your Bench is full." (Artazon's condition).

Four kinds: `AURA_SPHERE`, `REFINEMENT`, `PSYCHIC_EMBRACE`, `ARTAZON`. Defaults: Aura Sphere, one that 30 knocks out (most Prizes first), else the least HP left; Refinement, `discard_order(state, player_id, held)[0]` (Ultra Ball's keep score lifted to module level and shared; 40 seeded games identical after the lift); Psychic Embrace, **the Psychic Pokémon with the most HP left (the brief named none)**; Artazon, Nest Ball's own pick (`_basic_pick`, shared).

**Added (not in the brief): a knockout check after a person's answers.** `_run_human_turn` checks knockouts after `_await_human_choices` and before the next move (then awaits any promotion it opens). Without it a person's Psychic Embrace answer left a Pokémon with lethal damage in play through their next move (it could attack); `test_gardevoir_ex_psychic_embrace_knockout_is_checked_before_the_next_move` fails without it. So a person's Aura Sphere knockout is found right after the answer, before the checkup, not at the turn's check after the checkup. No served answer places damage: the recording does not change.

The loader forks `use_ability` and `use_stadium` too (`CHOOSING`), so their choices are answered as an Item's are.

## The event contract as built

Every "After PKM-5" cell is true at the head. Emit sites at `703d38b65`:

| Event | Emitted at | Payload as the table |
|---|---|---|
| `TURN_START`, `TURN_END` | `pokemon_turn.py:999`, `:1014` (unchanged) | yes |
| `PKM_SETUP` | `setup_game`, `pokemon_turn.py:141`, before `GAME_START` (`:155`) | yes |
| `PKM_MULLIGAN` | `_check_mulligan`, `pokemon_turn.py:826` | yes |
| `PKM_PROMOTE_ACTIVE` opening, `PKM_PLAY_BASIC` opening | `_place_opening`, `pokemon_turn.py:946`, called for both seats after both chose | yes |
| `PKM_PLAY_BASIC` | `_play_basic`, `pokemon_turn.py:349`; Nest Ball and Artazon return it, emitted by `_play_trainer` (`:493`) or `_use_stadium` (`:708`) or `game.submit_choice` | yes |
| `PKM_EVOLVE` | `evolve_pokemon`, `pokemon_turn.py:410`; Rare Candy returns it (`_play_trainer`/`submit_choice`) | yes |
| `PKM_ATTACH_ENERGY` | `_attach_energy`, `pokemon_turn.py:425`; Psychic Embrace returns it (`_use_ability` `:688` / `submit_choice`) | yes |
| `PKM_PLAY_ITEM`/`SUPPORTER`/`STADIUM` | `_play_trainer`, `pokemon_turn.py:471` (unchanged) | yes |
| `PKM_ATTACH_TOOL`, `PKM_DETACH_TOOL` | unchanged (`_play_trainer` `:533`; `handle_knockout` `pokemon_combat.py:393`) | yes |
| `PKM_RETREAT`, its `PKM_DISCARD_ENERGY` | `_retreat`, `pokemon_turn.py:623` (cost, returned now) then `:643` | yes |
| `PKM_DISCARD_ENERGY` (attack) | `declare_attack`, `pokemon_combat.py:187` (`discard_cost`); Thunderbolt's via `after_damage` `:192` | yes |
| `PKM_SWITCH` | Switch, Boss's Orders return it (unchanged) | yes |
| `PKM_PROMOTE_ACTIVE` knockout | `handle_knockout` emits what `_promote` returns, `pokemon_combat.py:412`; `open_owed_promotion` (public) `:464`; a person's answer: `submit_choice` | yes |
| `PKM_USE_ABILITY` | `_use_ability`, `pokemon_turn.py:680`; a Stadium's use `{player, stadium_id, ability_name}`, `:708` | yes |
| `PKM_ATTACK_DECLARE`, `PKM_COIN_FLIP` confusion | unchanged, `pokemon_combat.py:151`, `:130` | yes |
| `PKM_COIN_FLIP` Thunder Shock | `after_damage`, emitted at `pokemon_combat.py:192` | yes |
| `PKM_PLACE_DAMAGE_COUNTERS` | `place_damage_counters` `pokemon_combat.py:268`; Heat Tackle `:192`; Aura Sphere and Psychic Embrace via their answers | yes |
| `PKM_HEAL` | `heal` `:292` (`hp_healed`); Potion and Giant Bloom (`amount`) | yes |
| `PKM_APPLY_STATUS` | Icy Wind, Thunder Shock via `after_damage`, `:192` | yes |
| `PKM_CHECKUP_*` | `run_checkup` (unchanged) | yes |
| `PKM_KNOCKOUT` | `handle_knockout`, `pokemon_combat.py:354` (unchanged) | yes |
| `PKM_TAKE_PRIZE`, `PKM_PRIZE_TAX` | `_take_prizes`, `pokemon_combat.py:522`, `:492` | yes |
| `PKM_REVEAL` (whiffs, partial draw) | unchanged | yes |
| `PKM_REVEAL` `ultra_ball_discard` `{player, result, card_ids}`, `ultra_ball_search` `{player, result}`, `super_rod` `{player, result, card_ids}` | returned by `_ultra_ball_discard`, `_ultra_ball_search` (only when a card moves), `_super_rod_resolve` (only when one or more cards move) | yes |
| `DRAW` | the turn's draw; Professor's Research, Judge `{player, count: 4}` | yes |
| `GAME_START` | unchanged | yes |

Differences from the table for PKM-6: two more sources of contract kinds, with the contract's payloads: Kirlia's Refinement returns `DRAW {player, count: 2}`, and Raichu's Thunderbolt makes one `PKM_DISCARD_ENERGY` per Energy. Left out as the contract says: a deck-out's `PLAYER_LOSES` (one of the 40 seeded games now reaches it, after a Judge), the checkup's Burn flip and status removals. The log test leaves out exactly these.

## Proofs

Base runs reverse the unit's source files (`git diff 876b2401..HEAD -- src/engine/pokemon_{turn,combat,stack,legal_actions,choices}.py src/cards/pokemon/sv_starter.py tests/ai/pokemon/puzzle_setup.py | git apply -R`), run, then restore; `git status` was clean after (scratch `baserun.txt`).

**1-5, the regression tests, base beside head.** `PYTHONPATH=. python3 -m pytest -q --tb=line tests/test_pokemon_event_log.py tests/test_pokemon_stacks.py tests/cards/pokemon/ tests/ai/pokemon/test_puzzles.py`: base `51 failed, 140 passed`, every failure an `AssertionError` (none on an import or another exception); head `191 passed`. Each failing test with its base assertion:

| Test (`tests/`, `tests/cards/pokemon/`, `tests/ai/pokemon/`) | At the base |
|---|---|
| `test_pokemon_event_log.py::test_every_event_a_bot_game_returns_is_logged_once[ultra]` | returned but never logged: {'PKM_ATTACH_ENERGY': 333, 'PKM_TAKE_PRIZE': 121, 'PKM_PLAY_BASIC': 93, 'PKM_PROMOTE_ACTIVE': 90, 'PKM_EVOLVE': 82, 'PKM_RETREAT': 41, 'PKM_SETUP': 20, 'PKM_MULLIGAN': 18} |
| `…[hard]` | same kinds: 277, 112, 97, 81, 75, 40, 20, 18 |
| `test_a_promotion_owed_behind_a_persons_choice_is_logged_once` | `assert [] == [{… 'knockout'}]` |
| `test_a_persons_opening_is_logged_once_per_pokemon` | `assert [] == [{… 'opening'}]` |
| `test_ultra_balls_two_answers_are_logged_once_and_the_search_names_no_card` | `assert [] == [{'card_ids': … 'ultra_ball_discard'}]` |
| `test_super_rods_answer_is_logged_once` | `assert [] == [{'card_ids': … 'super_rod'}]` |
| `test_pokemon_stacks.py::test_an_evolution_keeps_every_card_and_the_pokemons_id` | `assert 14 == 15` (objects) |
| `…::test_a_knocked_out_stage_2_puts_its_three_cards_in_the_discard_with_no_counters` | `assert ['Blastoise ex'] == ['Blastoise ex', 'Wartortle', 'Squirtle']` |
| `…::test_a_rare_candy_stage_2_knocked_out_puts_its_two_cards_in_the_discard` | `assert [] == [(…, 'Squirtle')]` |
| `…::test_super_rod_offers_the_basic_and_the_stage_1_of_a_knocked_out_stage_2` | labels `['Blastoise ex']` |
| `…::test_a_retreat_and_a_switch_carry_the_stack_with_the_pokemon` | `assert 0 == 1` |
| `test_puzzles.py::test_an_evolved_pokemon_is_built_as_the_engines_stack[stage_by_stage]`, `[rare_candy]` | beneath `[]` |
| `test_puzzles.py::test_ultra_ball_is_listed_once_per_search_option_after_its_own_discard_pick` | `assert [()] == [(…,), … 6 options]` |
| `test_puzzles.py::test_super_rod_is_listed_once_and_leaves_no_choice_open` | `PendingChoice(choice_type='pkm_select', … super_rod) is None` |
| `test_pokemon_card_fire.py`: Ember; Burning Dark ×2; Heat Tackle ×2 | Energy left `[…] == []`; `18 == 30`; `36 == 42`; Arcanine `0 == 3`; Arcanine in `ACTIVE_SPOT` |
| `test_pokemon_card_water.py`: Twin Cannons; Icy Wind | `3 == 1` Energy; `set() == {'asleep'}` |
| `test_pokemon_card_trainers.py`: Professor's Research with 3 left; Judge; Choice Belt; Artazon ×2 | `has_lost` True; `(2, 6) == (4, 4)`; counters; "That is not a move in this game." |
| `test_pokemon_card_grass.py`: Giant Bloom | `5 == 2` |
| `test_pokemon_card_lightning.py`: Thunder Shock heads, tails, paralysis; Thunderbolt | no `PKM_COIN_FLIP`; no paralysis refusal; Energy left |
| `test_pokemon_card_fighting_colorless.py`: Aura Sphere ×3 | no `aura_sphere` choice; Pidgey still on the Bench |
| `test_pokemon_card_psychic.py`: Refinement ×4; Psychic Embrace ×2 | "Kirlia's Refinement can't be used."; not listed; Ralts still on the Bench before the next move |
| `test_pokemon_card_energy.py`: the 8 basic Energy | `assert [] == ['R']` (the attach was never logged) |
| `test_pokemon_card_pool.py::test_every_evolution_names_a_card_of_the_pool` | `{'Pidgeot ex': 'Pidgeotto'} == {}` |
| `test_pokemon_stadium_rules.py::test_a_stadiums_rules_are_live_in_play_and_gone_once_replaced` | `assert not True` (the replaced Stadium's interceptor still registered) |

The full id-to-assertion list is scratch `baserun.table.md`.

**3. Parity** (scratch `parity.py`; 40 transcripts as `play_transcript` builds them, seeds 1-20, ultra and hard, `PYTHONHASHSEED=0`):

- Step 2: with the step's new events left out (the opening's two kinds, the three `PKM_REVEAL` results, and also the retreat's `PKM_DISCARD_ENERGY`, which `_retreat` now returns), **40 of 40 identical** to the base (`parity.base.json` vs `parity.step2.json`).
- Step 3: 38 differ (all but ultra-15, ultra-17). In every one the first difference is the discard pile growing by the lower stages at the first knockout of an evolved Pokémon (`Charmander`, `Growlithe`, `Squirtle`, or `Charmeleon, Charmander`), and the events never differ (`parity.step3.why.txt`).
- Step 4 (Energy discards kept in the transcript from here): 38 differ (all but ultra-8, ultra-10); each first differs at the new effect: 21 at Icy Wind's `PKM_APPLY_STATUS`, 13 at an Ember or Twin Cannons `PKM_DISCARD_ENERGY`, 2 at Heat Tackle's counters (hard-7, ultra-19), 2 at Burning Dark's 21 counters for 18 (ultra-1, ultra-6) (`parity.step4.first.txt`).
- Step 5.1: **no seed changes**: none of the 40 games drew past its deck (no partial-draw marker in any).
- Step 5.2: 25 differ, each first at the `DRAW` of 4 after a Judge (`parity.step52.first.txt`).
- Steps 6 to 8: 40 of 40 identical after 8.5 (`discard_order`'s lift) and after 8.8 (Artazon).

**6. Nothing deleted has a caller.** `git grep -n -E "PIDGEOT_EX|Pidgeot ex|Pidgeotto|Quick Search|Blustery Wind" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests` prints nothing (exit 1). `git grep -n "del state.objects\|del self.state.objects" HEAD -- src/engine/pokemon_turn.py src/cards/pokemon/sv_starter.py` prints nothing. `PokemonCombatManager._remove_from_zone` went with step 3: `git grep -n "_remove_from_zone" HEAD -- .claude .codex scripts prompts src frontend/src tests` finds only `clankers_core.py`'s own function.

**7. Fire counts** (`probe_fire.py 50`, 100 games, hard and medium; scratch `base_probe_fire.txt`, `head_probe_fire_effects.txt`):

| | Base | Head | The effect at the head |
|---|---|---|---|
| Ember | 52 | 26 | 26 Energy discarded |
| Twin Cannons | 105 | 52 | 104 Energy discarded |
| Burning Dark | 74 | 42 | 29 for more than 180 before Weakness |
| Heat Tackle | 20 | 18 | 18 recoil placements on Arcanine |
| Icy Wind | 155 | 152 | 152 Asleep applied |
| Judge played | 166 | 154 | 154 of 154 left each hand at 4 (or the deck's rest) |

Every effect count is above 0. The attack counts change because the games change; why Ember and Twin Cannons fall by half is a guess, not measured: a Pokémon that discards Energy to attack needs turns to attach it again.

**8. Lint.** `ruff check --isolated --select F` over the 22 Python files changed or added: "All checks passed!" (base: the same on the 7 files that existed).

**9. Pokémon tests, three runs at `703d38b65`.** Set A plus `tests/cards/pokemon`: `454 passed, 7 xfailed` three times (base Set A `371 passed, 7 xfailed`; +83 new tests). Set B: `152 passed, 7 xfailed` three times (base the same). Outcomes per id identical across the three runs. `scripts/ci_quick.sh --base 876b2401… pokemon`: `537 passed, 14 xfailed`, "ci_quick: pokemon passed.", exit 0 (base `454 passed, 14 xfailed`). Puzzles `-rxX` twice: `112 passed` (108 plus 4 loader tests), no xfail.

**10. Imports.** `python3 -c "import src.server.main"` exit 0; `python3 -m scripts.play.pokemon_codex_match --help` exit 0.

**11. The recording.** See below.

**12. suite_diff.** See "The whole suite".

Head probes (scratch `head_probe_cards.txt`, `head_probe_event_log.txt`): Twin Cannons leaves 1 Energy; Ember 0; Heat Tackle 3 counters on Arcanine; Icy Wind `['asleep']`; Squirtle into Wartortle `objects 3 -> 3`, the Wartortle card object still exists; the knocked-out Wartortle puts `['Wartortle', 'Squirtle']` in the discard with 0 counters; Judge `(3, 3) -> (4, 4)`; no Ability without an `effect_fn`, no attack text without code, no Trainer without an effect. `probe_research_empty.py`: `empty_library_draw_loses: False`, `hand 3 | has_lost False | game over: False`. `probe_event_log.py`: returned but never logged: only `PLAYER_LOSES: 1` (left out by the contract).

## Open items

| Item | Base | Head |
|---|---|---|
| Evolution stacks and `_deal_seat` (§4.9 item 25) | `pokemon-free-ko`: the Charmeleon is one object, `evolved_from_id` None, 3 of the deck's 4 Charmander in the game (scratch `base_probe_loader.txt`) | the Charmander is beneath (zone `BATTLEFIELD`, linked), all 4 in the game; `test_an_evolved_pokemon_is_built_as_the_engines_stack[*]` pass |
| The loader leaves a several-card pick open (§4.10 item 27) | Ultra Ball listed once, `pkm_select ultra_ball_discard` left open; Super Rod `pkm_select super_rod` left open | Ultra Ball listed 6 times (once per search option), no choice open; Super Rod listed once, no choice open; the two loader tests pass |
| `rare_candy_pairs` | reads the Stage 1 from the card table | unchanged; a Stage 1 beneath a Beyond Ravnica Pokémon is now an object its fallback can find |

## The recording

`tests/fixtures/client_state/pokemon.json.gz`: base 116 snapshots (my base recording equals the fixture), head 100. Recorded after each step (scratch `pokemon.<step>.json`), the head twice, byte-identical (sha `3225f7a208bfd793…`); compared with my own whole-recording diff (`recdiff.py`):

- Step 2: none.
- Step 3: 338 leaves, every one `graveyard[].damage_counters` 20 → 0 on knocked-out cards in the discard (snapshots 26-115). The recorded game knocks out no evolved Pokémon, so no pile grows. Counterfactual (step 3's source reversed) equals step 2's recording.
- Step 4: from snapshot 8, where the bot's Charmander uses Ember: its Energy 1 → 0 and a Fire Energy in its discard pile (the only two differences in snapshot 8); the game differs after. Counterfactual equals step 3's.
- Step 5.1: none.
- Step 5.2: from snapshot 14, the person's Judge: the person's hand reshuffled and redrawn to 4, the bot's hand 3 → 4; 116 → 100 snapshots. Counterfactual equals step 5.1's.
- Steps 6 to 8: none (recorded after 6, after 8.6 and after 8.8; the head equals 8.8's).

`tests/server/test_client_state_snapshots.py` here: `1 failed, 14 passed`, the failure `[pokemon]`, changed on purpose. The wave's integration re-records it.

## Test ids whose outcome changed, and tests edited

- `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[pokemon]`: passed → failed, on purpose (steps 3, 4, 5.2).
- `tests/test_pokemon_gatherer.py::test_set_detail_svs_breakdown`: edited (`3cccb6989`, `703d38b65`): 41 cards and 21 Pokémon become 40 and 20 once Pidgeot ex is dropped (the registry counts `SV_STARTER_CARDS`).
- The new ids in the eight new test files and the four new tests in `tests/ai/pokemon/test_puzzles.py`: new, passed.
- No Beyond Ravnica test flipped in Sets A and B or `ci_quick` (Set B and the BRV files in `ci_quick` pass at the head as at the base).

## The whole suite

`remote_suite.sh` (the base's tools, `hd/base5`) at `703d38b65da948ce7354d701616d1914e0810ce5` (`after.head`), the last code commit; the report commit after it adds only this file. The box: `250 failed, 16775 passed, 216 skipped, 158 xfailed` in 18 min 29 s (base `249 failed, 16693 passed, 216 skipped, 158 xfailed`).

`suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt`: `17316 base ids, 17399 after, 84 differences`:

- 83 `NEW … passed`: the unit's new tests (`tests/test_pokemon_event_log.py` 7, `tests/test_pokemon_stacks.py` 6, `tests/ai/pokemon/test_puzzles.py` 4, `tests/cards/pokemon/` 66).
- 1 `CHANGED tests.server.test_client_state_snapshots::test_client_state_matches_recording[pokemon]: passed -> failure`, on purpose (the recording above). Rerun here twice at the base checkout (`876b2401…`): `1 passed`, `1 passed`; twice at the head: `1 failed`, `1 failed`. Not flaky.
- The direct-run files are identical (`diff base_direct.txt after_direct.txt`: no output).

No other test changed outcome; no test was deleted.

## Not done

Nothing in the brief is left undone.

## Breaks for others

- PKM-7: a person's request for a Stadium's use (`PKM_USE_STADIUM`) has no mapping in `src/server/modes/pkm.py`; Artazon is in no deck yet.
- PKM-7: the engine picks which Energy Ember, Twin Cannons and a retreat discard (`select_energy_for_cost`); it matters once a deck mixes Energy types.
- PKM-7: the discard view now holds the lower stages of a knocked-out Pokémon, with no damage badges; `serialize_card` sends Artazon's `ability_text`, which repeats its card text.
- PKM-6: Refinement's `DRAW {player, count: 2}` and Thunderbolt's `PKM_DISCARD_ENERGY` are two more sources of contract kinds; a deck-out's `PLAYER_LOSES` now happens in seeded play (1 of 40 games) and stays out of the log, as the contract says.
- No owner: the checkup's Burn flip and status removals stay out of the log (`pokemon_status.py`).
- PKM-8: the fork and redeal must keep the cards beneath a Pokémon public and in place (zone `BATTLEFIELD`, in no zone list, reached by `evolved_from_id`), and `Player.stadium_used_this_turn` is set as an attribute (not a declared field).
- PKM-8 or the referee's owner: `scripts/play/pokemon_codex_match.py`'s `answer_open_choices` checks no knockouts after its answers, so a Psychic Embrace answer's knockout waits for the next move there (the person's turn now checks; Gardevoir ex is in no deck).
- PKM-9: the legacy bot never uses an Ability or a Stadium's use (0 in 100 seeded games); the new moves are listed but not chosen.
- PKM-10: Venusaur ex, Pikachu, Raichu, Lucario, Kirlia, Gardevoir ex, Artazon and Choice Belt now do what they print, so Grass and Psychic lines can be served.
- PKM-11: register the card tests in `tests/cards/pokemon/` by `text_sha` (each names its card and quotes its sentence in the docstring).
- Ask 6 (no owner): Beyond Ravnica's `pkm_skip_evolution_stage` (`src/cards/pokemon/_helpers.py:439`) still rewrites a Basic in place, with no card beneath; a Beyond Ravnica effect that takes a Pokémon in play out by another path than a knockout (`pkm_move_to_lost_zone`) leaves its beneath cards at zone `BATTLEFIELD` with no holder.
- The wave's integration: re-record `pokemon` (116 → 100 snapshots at this head, before PKM-6's lines join).
