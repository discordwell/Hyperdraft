# MTG-6b report: the cast path

Branch `hd-w4/MTG-6b`, base `360f486bf` (wave-4 base on `hd-bots`). Code head `a447bcb37`; the commit after it adds only this report.

## What a player or a caller sees now

- **Spree.** Three Steps Ahead and Insatiable Avarice are offered only when one of their modes can be chosen: its cost plus the spell's is payable and it has the legal targets it takes. The mode prompt lists only those modes. Each option is `{"id": "1", "index": 1, "label": "+ {2} — Draw three cards.", "mode_cost": "{2}"}`. Picking modes that cost more together than the player can pay is refused ("Not enough mana for those modes (<their total cost>)"), and the prompt stays. Each chosen mode's targets are asked after the modes and before any cost is paid (CR 601.2c). The modes resolve in printed order, each with its targets that are still legal. Before: the rows were blank, the client's answer dropped the spell, and Avarice was offered with no affordable mode and refused "nothing happened" (869 refusals in one base bot game, below).
- **Modal spells.** Abrade, Archenemy's Charm and Get Out are offered only when at least one of their modes has a legal target.
- **Warp.** A warped Nova Hellkite is exiled at the next end step, as before. On a later turn it is now offered as "Cast Nova Hellkite (from exile)" for {3}{R}{R}. Every copy can be warped. Before: the exiled card was never offered, and warp kept a "used" flag on the CardDefinition that all four copies share (and that outlives a game in one server process), so after one Hellkite was warped no other copy could be.
- **Land from exile.** A land Tersa Lightshatter exiles is offered as "Play Mountain (from exile)" that turn, while the turn's land play is left.
- **Hand-paid costs.** Gene Pollinator tapped by hand asks "Gene Pollinator: choose what to tap" when more than one permanent could pay, and taps the one chosen. "Tap an untapped creature" counts a land animated this turn. The source's own TAP carries `for_mana: True`.
- **Waterbend.** Aang's Iceberg's "Waterbend {3}" is offered when untapped artifacts and creatures make up what mana cannot pay. Before paying, the player is asked which ones help: any number up to the generic part, and none is an answer.
- **One reading.** Hand-tapped Cavern of Souls mana pays for a creature spell of the chosen type. Before, it paid for nothing. `_has_flash` reads `queries.printed_keywords`. `ActionValidator` is gone.
- **Found by proof 4.** An activated ability whose target cannot be chosen is not offered. Keen-Eyed Curator's "{1}: Exile target card from a graveyard." with every graveyard empty was offered, changed nothing and was refused.

## Commits (in order)

| Commit | Step |
|---|---|
| `88d7f6242` Delete ActionValidator: nothing calls it | 1 |
| `12facdda6` Read flash and a hand-tapped land's spend restriction once | 2 |
| `e50ae3ebd` Offer a modal spell only when enough of its modes can have their targets | 3 |
| `97ba74157` Cast Spree as printed: labelled modes, targets at cast, offered only when castable | 4 |
| `f00a04c28` Finish warp: castable from exile on a later turn, and every copy warpable | 5 |
| `4f1bb9b7b` Play a land from exile under a permission | 6 |
| `403a3a2e0` Name the guards among the cast-path tests | 3, 6 (docstrings) |
| `bd21bb7f3` Ask which permanent a hand-tapped mana ability taps; read current types | 7 |
| `c35b3345d` Let artifacts and creatures help pay a waterbend cost | 8 |
| `d3c828428` Name the waterbend guard test | 8 (docstring) |
| `a447bcb37` Offer no activated ability whose targets cannot be chosen | found by proof 4 |
| (this commit) MTG-6b report | report |

## Files changed (base to `a447bcb37`, added / removed)

| File | + | − |
|---|---|---|
| `src/engine/__init__.py` | 2 | 2 |
| `src/engine/bending.py` | 16 | 30 |
| `src/engine/cast_permission.py` | 7 | 1 |
| `src/engine/casting_costs.py` | 7 | 3 |
| `src/engine/priority.py` | 493 | 311 |
| `src/engine/spree.py` | 225 | 191 |
| `src/engine/warp.py` | 40 | 88 |
| `tests/test_mtg_cast_path_w4.py` (new) | 585 | 0 |
| `tests/test_mtg_deck_census.py` | 78 | 39 |
| `tests/test_phase5b_otj_spree_final.py` | 15 | 9 |
| `tests/test_spree.py` | 55 | 69 |
| `tests/test_warp_casting.py` | 11 | 13 |

`priority.py`'s count is large because the hand mana path moved from inside `_handle_activate_ability` into its own method (`_activate_mana_ability_sync`), so 100 lines changed their indentation. Every file is on the brief's list.

## Proofs

Scratch folder: `<run-scratch>/hd/w4/MTG-6b` (tools in `tools/`, outputs beside them).

### 1. Each regression test fails at the base and passes at the head

`tools/at_base.sh` reverses only the source change (`git diff 360f486bf..HEAD -- <source files> | git apply -R`), runs the tests, restores the files with `git checkout -- <files>` and checks that `git status` is clean. The run with every source file reversed at the code head:

```
tools/at_base.sh all "src/engine/priority.py src/engine/spree.py src/engine/warp.py src/engine/cast_permission.py src/engine/casting_costs.py src/engine/bending.py src/engine/__init__.py" -rA tests/test_mtg_cast_path_w4.py
base: 21 failed, 11 passed, 1 xfailed in 0.77s
head: 32 passed, 1 xfailed in 0.58s
```

The 11 that pass at the base are guards. Each one says so in its docstring:
- the flash pair;
- the three "offered once one mode has a target" tests (the base offered always);
- Iroh's Demonstration;
- the warped Hellkite exiled at the end step;
- the Hellkite cast for its mana cost;
- Tersa's land the next turn, and Tersa's land with the land play used;
- the Pollinator with one candidate;
- the waterbend with no helper.

The 21 that fail at the base, by step, with each base failure's assertion (`<step>.base.txt`, `<step>.head.txt`):

| Step | Test (in `tests/test_mtg_cast_path_w4.py`) | Base failure |
|---|---|---|
| 2 | `test_cavern_of_souls_tapped_by_hand_pays_for_a_creature_spell_of_its_chosen_type_only` | `AssertionError: ['Pass priority']` (the Elf is not offered) |
| 3 | `test_a_modal_spell_whose_every_mode_targets_is_not_offered_with_nothing_to_target[Abrade, Archenemy's Charm, Get Out]` | `assert [LegalAction(...)] == []` ×3 |
| 4 | `test_a_spree_spells_modes_carry_ids_and_labels_and_a_mode_with_no_target_is_not_offered` | `assert [{'index': 0,...t creature.'}] == [{'id': '0', ...}]` |
| 4 | `test_a_spree_modes_target_is_asked_before_mana_is_paid_and_takes_the_effect` | `choice ... refused ['0', '1']: Invalid choice: 0` (that is, the base's options have no id) |
| 4 | `test_a_spree_spell_whose_only_target_left_does_nothing`, `test_a_spree_target_that_left_takes_nothing_while_the_other_modes_happen` | `Invalid choice: 0` |
| 4 | `test_insatiable_avarice_search_mode_needs_no_target_and_searches_the_library`, `..._draw_mode_asks_a_target_player_who_draws_three_and_loses_3` | `Invalid choice: 1`/`0` |
| 4 | `test_insatiable_avarice_is_not_offered_when_no_mode_is_affordable` | `assert [LegalAction(...)] == []` |
| 4 | `test_three_steps_ahead_casts_a_mode_that_needs_no_target_and_resolves_it` | the options carry no `label`/`id` |
| 5 | `test_a_warped_hellkite_is_offered_from_exile_on_a_later_turn_for_its_mana_cost` (run alone, `step5b`) | `assert [] == [('Cast Nova Hellkite (from exile)', None, '{3}{R}{R}')]` |
| 5 | `test_every_copy_of_nova_hellkite_can_be_warped` | `assert [] == ['Cast Nova H...warp {2}{R})']` (the second copy) |
| 6 | `test_a_land_tersa_exiles_can_be_played_that_turn` | `assert [] == ['Play Mountain (from exile)']` |
| 7 | `test_gene_pollinator_tapped_by_hand_asks_which_permanent_and_taps_the_one_chosen` | `AttributeError: 'NoneType' object has no attribute 'choice_type'` (no choice) |
| 7 | `test_a_land_animated_this_turn_pays_springleaf_drums_tap_an_untapped_creature` | `no ability of Springleaf Drum with 'Add {G}': []` |
| 7 | `test_a_hand_tapped_mana_sources_tap_carries_for_mana_and_a_cost_tap_does_not` | `('Gene Pollinator', False) != ('Gene Pollinator', True)` |
| 8 | `test_aangs_icebergs_waterbend_lets_creatures_help_pay` | `assert []` (not offered) |
| 8 | `test_a_bot_waterbends_with_what_makes_no_mana_first` | `no ability of Aang's Iceberg with 'Waterbend {3}': []` |
| proof 4 | `test_an_ability_whose_target_cannot_be_chosen_is_not_offered` | the Curator's ability is offered with empty graveyards |

The per-step runs (`step2` … `step8`): base 1 failed / 1 passed → head 2 passed; base 3 failed / 4 passed → 7 passed; base 11 failed / 21 passed, 1 xfailed → 32 passed, 1 xfailed (step 4's run also selected the census and the modal ids); base 1 failed → 1 passed; base 1 failed / 2 passed → 3 passed; base 3 failed / 1 passed → 4 passed; base 2 failed / 1 passed → 3 passed.

`test_insatiable_avarice_search_mode_puts_the_card_searched_on_top` is a strict xfail at the head (see "Breaks for others"; it xfails at the base too).

### 2. The census

```
PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_mtg_deck_census.py
21 passed in 7.20s
```

`KNOWN_GAPS` at the head holds `('MTG::Badgermole Cub', 'partial')` and `('MTG::Sunspine Lynx', 'partial')` only. It has no entry for Three Steps Ahead, Insatiable Avarice or Tersa Lightshatter.

### 3. The probes at the head

`tools/step0_probe.py` (`PYTHONPATH=.:tests/cards/mtg PYTHONHASHSEED=0`), base beside head (`probes.base.txt`, `probes.head.txt`). MTG-6's `modal_probe.py` is no longer in the run's scratch folder, so the probe's last case does the same thing: the spell in hand and three of each basic land.

| Probe | Base | Head |
|---|---|---|
| Three Steps Ahead, 3 Islands | offered; options `{'index', 'text', 'mode_cost'}` (pump and draw); the client's answer `[None]` is accepted and the card stays in the hand | offered; one option `{'id': '1', 'index': 1, 'label': '+ {2} — Draw three cards.', 'mode_cost': '{2}'}` (the pump has no creature to target, the copy is unaffordable); answer `['1']` puts it on the stack, and it resolves: hand 0 → 3 |
| Insatiable Avarice, 3 Swamps | offered, both modes, options without id | offered, both modes, with id and label |
| Insatiable Avarice, 1 Swamp | offered; the cast changes nothing (refused "nothing happened") | not offered |
| Nova Hellkite warped, 3 Mountains | warp offered, on the stack, on the battlefield, exiled at the end step; a later turn: exiled one offered `[]`; second copy offered `[('Cast Nova Hellkite', None)]` (no warp) | the same up to the exile; a later turn: `[('Cast Nova Hellkite (from exile)', None)]`; second copy `[('Cast Nova Hellkite', None), ('Cast Nova Hellkite (warp {2}{R})', 'hand:warp')]` |
| Hellkite cast for its mana cost | on the battlefield after the end step | the same |
| Tersa attacks, 7 lands in the graveyard | exiles a Mountain; offered for it: `[]` | `[('PLAY_LAND', 'Play Mountain (from exile)')]` |
| Gene Pollinator `mana:0:U`, Forest and Grizzly Bears beside it | asked nobody; tapped Forest and Pollinator; TAP events `[('Gene Pollinator', None), ('Forest', None)]` | asked `('Gene Pollinator: choose what to tap', ['Forest', 'Grizzly Bears'])`; answered Bears; tapped Pollinator and Bears; `[('Gene Pollinator', True), ('Grizzly Bears', None)]` |
| Aang's Iceberg, 2 Plains, 2 Grizzly Bears | Waterbend not offered | offered |
| Cavern of Souls (`chosen_type = "Elf"`) tapped for G | pool `('G', 'creature spells of the chosen type (none chosen)')`; Llanowar Elves not offered | `('G', '... (Elf)')`; Llanowar Elves offered; Gene Pollinator (an Insect) not |
| `_has_flash` against `printed_keywords`, 110 served cards | they agree on every card; printed Flash: Aang's Iceberg, The Unagi of Kyoshi Island | the same; `_has_flash` now calls `printed_keywords` |
| modal probe | Abrade, Archenemy's Charm, Get Out each offered; Iroh's Demonstration offered | the first three `[]`; Iroh's Demonstration offered |

The step-0 brief guessed that three Swamps make one Avarice mode affordable. Both are affordable: {B}+{2} and {B}+{B}{B} each cost 3.

### 4. No AI seat is refused

`tools/bot_games.py`: eight games through a `GameSession`, built as the match route's bot_vs_bot branch builds one (two heuristic medium seats), with each seat dealt its own served deck. Seeds 1-4, `PYTHONHASHSEED=0`. MTG-5's `bot_games.py` is no longer in the scratch folder, so this one was written for this proof. A = the first deck, B = the second.

Head (`bot_games.head.txt`):

| Game | Ended | Refusals A/B | Spree casts | Warped casts | Lands from exile | Waterbends |
|---|---|---|---|---|---|---|
| Azorius Control vs Mono-Red, seed 1 | B wins, turn 16 | 0/0 | A 2 | B 1 | 0/0 | 0 |
| seed 2 | B wins, turn 8 | 0/0 | 0 | A 1 | 0/0 | 0 |
| seed 3 | B wins, turn 14 | 0/0 | A 1 | A 1 | 0/0 | 0 |
| seed 4 | B wins, turn 12 | 0/0 | 0 | A 1, B 1 | 0/0 | 0 |
| UB vs Simic Ouroboroid, seed 1 | A wins, turn 19 | 0/0 | 0 | A 3, B 1 | 0/0 | 0 |
| seed 2 | B wins, turn 14 | 0/0 | 0 | A 1 | 0/0 | 0 |
| seed 3 | B wins, turn 14 | 0/0 | A 1 | B 1 | 0/0 | 0 |
| seed 4 | A wins, turn 25 | 0/0 | 0 | A 3 | 0/0 | 0 |

The same eight games at the base (`bot_games.base.txt`): Azorius was refused 869 times in seed 1 and 153 times in seed 3, each time "Three Steps Ahead: nothing happened". Every other seat was refused 0 times. In the four UB/Simic games the base warped nothing: the definition's "used" flag was set during the earlier games of the same process. Before `a447bcb37`, the head's UB/Simic seed 3 had 4 refusals for Simic, each "Keen-Eyed Curator: nothing happened". That commit fixes it.

No bot played a land from exile or waterbended in these games. The base's Azorius seed 3 waterbended once. Tersa needs seven cards in the graveyard as she attacks, and the medium bot rarely waterbends; the test `test_a_bot_waterbends_with_what_makes_no_mana_first` drives the bot's waterbend.

### 5. The puzzles

```
PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/ai/mtg
base (hd-bots checkout): 200 passed, 2 xfailed in 2.85s
head:                    200 passed, 2 xfailed in 2.68s
```

No position changed, and `puzzles.yaml` and `puzzle_setup.py` are untouched. Three Steps Ahead's position at `puzzles.yaml:95` holds the card in a hand, and nothing in it casts the card.

### 6. Nothing deleted has a caller

```
git grep -n "ActionValidator" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests ARCHITECTURE.md README.md
(no output, exit 1)
```

Deleted from `warp.py`: `has_warp_been_used`, `mark_warp_used`, `reset_warp_used`. At the base their only callers were `priority.py` and `tests/test_warp_casting.py`, and both are changed here. Searched with `git grep -n "has_warp_been_used\|mark_warp_used\|reset_warp_used" -- src tests scripts .claude prompts` (no output at the head).

### 7. Import

```
PYTHONPATH=. python3 -c "import src.engine; import src.server.main"   # exit 0
```

### 8. `ci_quick.sh`

```
scripts/ci_quick.sh --base 360f486bf9d7b959676b83b138be66c6ae843623 --plan mtg
==> Shared code changed since 360f486bf... (src/engine/cast_permission.py) — escalating from 'mtg' to 'full'.
domain: full
pytest: -q
frontend: skip
```

The script escalates to the full suite. The full run is suite_diff (proof 9), made on the suite box. It is not run a second time on this machine.

### 9. suite_diff

Made on the suite box by `remote_suite.sh` at `a447bcb377da9f2d44e04fb0bc9b7edd826d2153` (`after.head`), compared with the wave's base files:

```
python3 <run-scratch>/hd/base4/suite_diff.py <run-scratch>/hd/base4/base.xml <scratch>/after.xml --direct <run-scratch>/hd/base4/base_direct.txt <scratch>/after_direct.txt
16243 base ids, 16280 after, 62 differences          (exit 1; the full list is <scratch>/suite_diff.out)
pytest, base:  253 failed, 15612 passed, 216 skipped, 162 xfailed
pytest, after: 266 failed, 15635 passed, 216 skipped, 163 xfailed
direct runs: the same 17 files and exit codes at base and after (`diff` prints nothing)
```

No test file was deleted, so no `--deleted` was passed. Each difference:

- **NEW, 43 ids, all passed except one.** The 33 ids of `tests/test_mtg_cast_path_w4.py`, all passed, except `test_insatiable_avarice_search_mode_puts_the_card_searched_on_top`: a strict xfail, which the XML records as "skipped". The eight census ids listed under "Added". The two rewritten warp ids.
- **MISSING, 6 ids, renamed in this unit's files.** `tests.test_mtg_deck_census::test_a_modal_spell_whose_every_mode_targets_is_untargeted[...]` ×4 became `test_a_modal_spell_that_declares_each_modes_targets_has_no_target_gap[...]`. `tests.test_warp_casting::test_one_warp_per_card_definition` became `test_another_copy_of_a_warped_card_can_be_warped`, and `::test_warp_cast_marks_card_def_used` became `test_warp_cast_marks_the_spell_warped`.
- **CHANGED, passed → failure, 13 ids.** Twelve are flipped on purpose; their causes and expectations are under "Flipped in files this unit does not own":
  - `tests.test_phase5b_spell_copy::test_three_steps_ahead_{pump_mode,draw_mode,copy_mode_emits_stack_copy,all_modes}`
  - `tests.test_phase5b_altcost::test_spree_{opens_mode_prompt_on_cast,single_mode_pay_and_targets,multi_mode_pay}`
  - `tests.test_phase5b_opponent_choice::test_rush_of_dread_{sac_mode_opens_opponent_prompt,sac_destroys_half_rounded_up,sac_no_creatures_noop,discard_mode}`
  - `tests.test_fae_but_mid_interceptors::test_card_springleaf_drum`

  The thirteenth, `tests.test_scp_actions::test_fork_is_independent_and_cheap`, is **flaky**. It is a wall-time limit (`assert times[8] <= 15`), and on the box it measured 16.7 ms while other units' suites ran beside it. This unit touches no SCP code.

Reruns on this machine (`tools/rerun.sh`, the 13 changed ids, twice at the base checkout `hd-bots` and twice at the head):

```
base 1: 13 passed        base 2: 13 passed
head 1: 12 failed, 1 passed (test_fork_is_independent_and_cheap passed)
head 2: 12 failed, 1 passed (test_fork_is_independent_and_cheap passed)
```

The twelve fail the same way in every head run. The fork test passes in every local run and failed once on the box at the same commit, so it is listed as flaky and not counted.

## Spree as built

- **Options.** `{"id": "<index>", "index": <index>, "label": "+ {cost} — <mode text>", "mode_cost": "{cost}"}`, only for the modes that can be chosen now (`spree.castable_spree_modes`). The prompt reads "<card>: choose one or more modes". A validator refuses answers whose modes cost more together than the caster can pay, and the prompt stays.
- **Offered.** `get_legal_actions` keeps a Spree cast only when `spree.spree_is_castable` holds: at least `min_modes` modes can be chosen, and the spell's cost plus the cheapest of them is payable (`ManaSystem.can_cast(..., for_card=spell)`). A mode with `targets_required` > 0 needs that many ids from `legal_targets_filter`, or from `_enumerate_legal_targets(target_kind)`.
- **Targets at cast.** The chosen indices ride on the cast action, `action.data["spree_modes"]`, as MTG-5's `cost_picks` do. In printed order, each chosen targeted mode asks a `target` choice (options `{id, label, name, type, life}`, as a spell's target prompt; min = max = `targets_required`). The answers ride in `action.data["spree_targets"]` (`{index: [ids]}`). After the last answer the cost is checked and paid, and the spell goes on the stack. Each mode's targets also go to the cast's `action.targets`, so ward's TARGET_CHOSEN and the OTJ crime check see them.
- **Where they are recorded.** In `state.turn_data`, under `spree_choice:<card id>` (the indices) and `spree_targets:<card id>` (the targets). They are written once, as the spell goes on the stack. An aborted cast leaves no record, and a fresh cast always asks again.
- **The resolve.** `make_spree_resolve` finds its spell as the last object in the stack zone whose card has this resolve. It runs each chosen mode in printed order. Each targeted mode gets its recorded targets that are still in `spree_mode_targets` now; with none left, the mode does nothing. When every recorded target is illegal, the spell does nothing (CR 608.2b). The record is cleared.
- **The resolve-time prompt** stays only for a Spree spell with no record: a copy that resolves after its original (Three Steps Ahead's current "Create a copy of this spell" mode pushes one), or a spell put on the stack without the cast path. That spell does its cheapest mode and asks that mode's targets as it resolves, as at the base.
- **Contract with MTG-18.** `SpreeMode`'s fields and the signatures of `make_spree_setup`, `make_spree_resolve` and `open_spree_choice` are unchanged. `open_spree_choice` no longer records the choice in its handler: the cast records it as the spell goes on the stack.
- **The brief's step-4 test, read against CR 608.2b.** The brief asked that "a target that leaves before resolution takes nothing and the draw mode still happens". With draw plus "2 damage to target creature" chosen, the creature is the spell's only target. If it leaves, every target is illegal and the spell does not resolve, so the draw does not happen. I built the rule and test both halves. `test_a_spree_spell_whose_only_target_left_does_nothing` checks that no card is drawn. `test_a_spree_target_that_left_takes_nothing_while_the_other_modes_happen` uses a third mode, "Target player loses 1 life": that target stays legal, so the spell resolves, a card is drawn, the player loses 1, and the creature that left takes nothing.

## The modal check as built

- `priority.modal_spell_modes(resolve)` reads `inspect.getclosurevars(resolve).nonlocals["mode_specs"]` and `["min_modes"]` (lru-cached per resolve). The census's reader of the same names is `modal_declares_its_targets` in `tests/test_mtg_deck_census.py`.
- `_required_targets_exist` keeps a spell's own `target_requirements` as before. For a modal spell, it counts the modes with no requirement, plus the modes whose requirements each have `min_targets()` legal targets. Those are walked as a spell's own requirements are walked (`_targets_can_be_chosen`, split out of the old function). The spell is offered when the count reaches `min_modes`.
- **Census.** `modal_with_an_untargeted_mode` became `modal_declares_its_targets`, and the rule no longer needs "some mode needs no target", the clause that stood in for this engine gap. The census case `test_a_modal_spell_that_declares_each_modes_targets_has_no_target_gap` holds Abrade, Archenemy's Charm, Get Out and Iroh's Demonstration clear of `untargeted`. `test_a_modal_spell_whose_targeted_mode_declares_no_target_is_untargeted` builds a modal spell whose "Destroy target artifact" mode declares nothing, and checks that it has the gap. Served cards are unaffected: no served modal spell had the gap.
- **Spree in the census.** `spree_declares_its_targets` reads `make_spree_resolve`'s closure (`mode_list`). A Spree spell is not `untargeted` when every mode whose text says "target" has `targets_required` > 0. Cases: `test_a_spree_spell_whose_targeted_modes_take_targets_has_no_target_gap[Three Steps Ahead, Insatiable Avarice]` and `test_a_spree_spell_whose_targeted_mode_takes_no_target_is_untargeted` (a built card). `REAL_SET_OWNERS` is now `{"engine"}`, because no entry is owned by MTG-6b any more.

## Waterbend as built

- **Marked.** `make_waterbend_activated_ability` sets `ability.waterbend = True` on the `ActivatedAbility` it registers. `activated.py` is untouched.
- **Offer.** `_waterbend_offer_cost` lowers the effective cost by one generic for each helper that makes no mana now. A helper is an untapped artifact or creature its controller controls, by current types; the source counts unless its own cost taps it. A helper that can be tapped for mana now is not counted twice: `can_cast` already counts it as mana. The lowered cost goes to `can_pay_activation` as `effective_mana_cost`, and it is the offer's `mana_cost`.
- **Pay.** After the targets and the chosen cost steps, `_ask_waterbend_help` asks a `tap` choice: "<card>: tap artifacts and creatures to help (each pays {1})", min 0, max = the generic part (or fewer helpers). A validator refuses an answer that leaves more than mana can pay ("Not enough mana for the rest: tap more to help"). The answer rides in `action.data["waterbend_help"]`. The helpers are tapped with `TAP` events that carry no `for_mana`, and the rest is paid through `pay_activation_cost(..., effective_mana_cost=<the rest>)`. With no helper, nothing is asked.
- **The bot's pick** (`heuristic_pick`) orders the helpers as `_bot_cost_pick` orders a tap cost, takes those that make no mana first (up to the generic part), then adds helpers that make mana only while mana cannot pay the rest.
- **The marker** `BENDING_WATERBEND` keeps `amount` = the generic part of the waterbend cost. That is the total paid, in mana and in helpers.
- **The Unagi of Kyoshi Island's "Ward—Waterbend {4}"** is not an activated ability. Its ward is MTG-18's helper, and it stays mana-only this wave.

## The callers of `eligible_battlefield_permanents` that now read current types

`eligible_battlefield_permanents` (`casting_costs.py`) reads `queries.get_types(obj, state)`. Its callers:
- `PrioritySystem._can_pay_cost_plan`: the sacrifice, tap, return-to-hand and exile-you-control steps of a spell's additional costs, and the payability of a text mana ability's cost (`_mana_ability_payable`).
- `PrioritySystem._continue_cast_spell_with_additional_costs`: the sacrifice, tap, return-to-hand and exile-you-control prompts.
- `PrioritySystem._pay_text_mana_cost` and `PrioritySystem._ask_mana_tap`: the hand mana path's tap.
- `casting_costs.total_counters_on_creatures_you_control`: the remove-counters step.

## Tests added, changed or flipped

**Added, all passing at the head.** In `tests/test_mtg_cast_path_w4.py`: 32 passing and 1 strict xfail. They are the ids in proof 1 and the guards listed there. In `tests/test_mtg_deck_census.py`:
- `test_a_modal_spell_that_declares_each_modes_targets_has_no_target_gap[FDN-Abrade, EOE-Archenemy's Charm, DSK-Get Out, TLA-Iroh's Demonstration]` replaces `test_a_modal_spell_whose_every_mode_targets_is_untargeted[...]` (same four cards, the relaxed rule);
- `test_a_modal_spell_whose_targeted_mode_declares_no_target_is_untargeted`;
- `test_a_spree_spell_whose_targeted_modes_take_targets_has_no_target_gap[Three Steps Ahead, Insatiable Avarice]`;
- `test_a_spree_spell_whose_targeted_mode_takes_no_target_is_untargeted`.

**Deleted.** The four ids `tests/test_mtg_deck_census.py::test_a_modal_spell_whose_every_mode_targets_is_untargeted[...]` are renamed and reworded (above). No test file was deleted.

**Rewritten to the rule, in the files the brief gives this unit.** Each one failed at the head before its rewrite.
- `tests/test_spree.py`. The `submit_spree` helper sends each option's id (what the client sends). `submit_target` expects a `target` choice at cast.
  - `test_spree_cast_multi_mode_order_independent_of_submit_order` now expects printed order, `["M1", "M2"]`.
  - `test_requisition_raid_artifact_destroy`, `test_rustler_rampage_double_strike_mode`, `test_explosive_derailment_damage_mode`, `test_spree_single_targeted_mode_opens_prompt`, `test_spree_two_targeted_modes_chain_in_order`, `test_spree_legal_targets_filter_override` and `test_spree_mixed_targeted_and_inline_modes_chain_correctly`: the target is asked at cast before the cost, then the spell resolves.
  - `test_spree_targeted_mode_with_no_legal_targets_skipped`: the targeted mode is not offered (options `["1"]`).
  - The other four tests that the id change flipped (`test_caught_in_the_crossfire_outlaws_only`, `test_caught_in_the_crossfire_both_modes`, `test_final_showdown_lose_abilities_only`, `test_final_showdown_destroy_all_costs_more`) pass with the new helper.
- `tests/test_phase5b_otj_spree_final.py`. The `submit_spree` helper sends ids. `test_getaway_glamer_flicker_mode_fires`, `test_trash_the_town_counters_mode_targeted` and `test_insatiable_avarice_draw_loss_mode` ask the target at cast. The other four tests that the id change flipped (`test_phantom_interference_token_mode`, `test_dance_of_the_tumbleweeds_elemental_mode`, `test_great_train_heist_anthem_only_emits_pump_and_first_strike`, `test_smugglers_surprise_mill_mode`) pass with the new helper.
- `tests/test_warp_casting.py`. `test_warp_cast_marks_card_def_used` became `test_warp_cast_marks_the_spell_warped`. `test_one_warp_per_card_definition` became `test_another_copy_of_a_warped_card_can_be_warped`: the rule has no per-game limit.

**Flipped in files this unit does not own. Not edited; for the integration.** Cause: commit `97ba74157`. A Spree answer is an option's id, the test-only shape `{"index": i}` is refused ("Invalid choice"), and a chosen mode's target is asked at cast.
- `tests/test_phase5b_spell_copy.py` (MTG-18):
  - `test_three_steps_ahead_pump_mode`: answer `["0"]`, then a `target` choice opens at cast (options are dicts with `id`). Answer the bear; `stack.resolve_top()` then returns the pump's events.
  - `test_three_steps_ahead_draw_mode`: answer `["1"]`.
  - `test_three_steps_ahead_copy_mode_emits_stack_copy`: answer `["2"]`.
  - `test_three_steps_ahead_all_modes`: answer `["0", "1", "2"]` and the pump's target at cast.
  - MTG-18 corrects the card's modes this wave, so these tests follow its new modes.
- `tests/test_phase5b_opponent_choice.py` (no wave-4 owner). Rush of Dread is an OTJ Spree card that is not served, and each of its modes targets an opponent.
  - `test_rush_of_dread_sac_mode_opens_opponent_prompt`, `test_rush_of_dread_sac_destroys_half_rounded_up`, `test_rush_of_dread_sac_no_creatures_noop`, `test_rush_of_dread_discard_mode`: answer the mode prompt with the option id (`["0"]` or `["1"]`). The `target` choice for the opponent then opens at cast, before the cost is paid. After the answer `[p2.id]`, `stack.resolve_top()` opens the opponent's sacrifice or discard prompt as before.
- `tests/test_fae_but_mid_interceptors.py::test_card_springleaf_drum` (no wave-4 owner). Cause: commit `bd21bb7f3`, a hand-tapped "Tap an untapped creature you control" asks which creature when more than one could pay. The test leaves five untapped creatures, so each `mana:0:<colour>` activation now asks "Springleaf Drum: choose what to tap" and adds its colour once answered. Expectation: answer each `tap` choice, or leave exactly one untapped creature per activation.
- `tests/test_phase5b_altcost.py` (no wave-4 owner):
  - `test_spree_opens_mode_prompt_on_cast`: mode 0, "Untap target creature", has no creature to target, and mode 1 is unaffordable, so no prompt opens. It should put a creature on the battlefield first, as the next test does.
  - `test_spree_single_mode_pay_and_targets`: answer `["0"]`, then the `target` choice opens at cast before the cost is paid; after the answer the spell is on the stack and its resolution untaps the bait.
  - `test_spree_multi_mode_pay`: answer `["0", "1"]`, then the targets of both targeted modes (untap, then 2 damage) are asked at cast, and after them the pool is spent.

Any other id that changed in the whole suite is under proof 9.

## The recordings and the puzzles

- **Magic.** `python3 -m tests.server.snapshot_recorder mtg --out <scratch>/mtg.<step>.json` at the base, after steps 3 and 4, and at the head. Each is byte-identical to the base (`cmp mtg.base.json mtg.head.json`: identical; `rec_diff.py`: 160 snapshots, 0 differing). The recorded game deals UB to both seats, and the scripted human never casts Insatiable Avarice in it at this base: the names in the recording are Deadly Cover-Up, Doomsday Excruciator, Harvester of Misery, Quantum Riddler, Requiting Hex, Shoot the Sheriff, Stock Up, Winternight Stories and lands. No Spree, modal, land-from-exile, hand-tapped-cost or waterbend moment occurs, and Quantum Riddler is cast for its mana cost. So `test_client_state_matches_recording[mtg]` does not change, and no recording needs re-recording for this unit.
- **All ten recording tests on this machine** (`tests/server/test_client_state_snapshots.py`): at the base checkout (`hd-bots` at `360f486bf`), 14 passed. At the head, 14 passed: the ten modes and the four renumber and recorder tests.
- **`tests/test_build_yard.py`** reads the YARD shelf build. This unit touched nothing it reads, and it was not run.
- **Puzzles.** None changed (proof 5).

## What the brief asked that I did not do, or did otherwise

- **The CR 608.2b case** (Spree, above): built to the rule the brief cites, not to its sentence "the draw mode still happens".
- **Insatiable Avarice "puts the card searched on top"** fails at the head. `library_search._execute_library_search` moves the chosen card to the top and then shuffles, so the card is lost. That file has no wave-4 owner and is not this unit's. It is a strict xfail naming the fault (`test_insatiable_avarice_search_mode_puts_the_card_searched_on_top`, seeded so it fails the same way every run). The cast half, "casts with no target and searches", passes.
- **MTG-6's `modal_probe.py` and MTG-5's `bot_games.py`** are no longer in the run's scratch folder. I wrote `tools/step0_probe.py` (its last case is the modal probe) and `tools/bot_games.py`.
- **Beyond the brief, each in a file I own:**
  - warp's per-definition "used" flag is deleted (step 5);
  - Spree modes resolve in printed order (one test rewritten);
  - the census's modal rule is relaxed, because the engine now reads the modes;
  - an activated ability with no legal target is not offered, found by proof 4;
  - the Spree prompt reads "<card>: choose one or more modes";
  - the stale comment on the hand path's colourless fallback is replaced;
  - unused imports in `spree.py`, `warp.py`, `casting_costs.py` and `priority.py` are removed, and so are a local `lower` and three local `import dataclasses`.
- **A restricted mana ability whose restriction the engine cannot read** (for example "Spend this mana only to activate abilities") gives unrestricted mana when tapped by hand, as at the base: `ability.restriction` is None for it. No served card has one.
- **Step 7's ask covers the "Tap an untapped <type>" parts.** An "Exile a card from your graveyard" part of a hand-tapped mana cost still takes the first cards, as at the base.

## Breaks for others

- **MTG-18:** the four `tests/test_phase5b_spell_copy.py` flips above.
- **The integration (MTG-18 with this unit):**
  - check end to end Three Steps Ahead's corrected modes (MTG-18) cast with this unit's cast-time targets: the census reads `targets_required` for each mode whose text says "target";
  - check Badgermole Cub hand-tapped: this unit's hand path taps the source with `TAP {object_id, for_mana: True}` through the pipeline, and MTG-18's card half must hear it.
- **The integration (no owner):** the flips above in `tests/test_phase5b_altcost.py` (3), `tests/test_phase5b_opponent_choice.py` (4) and `tests/test_fae_but_mid_interceptors.py::test_card_springleaf_drum`.
- **Flaky, for the coordinator:** `tests/test_scp_actions.py::test_fork_is_independent_and_cheap` has a 15 ms wall-time limit, and a loaded box missed it at 16.7 ms.
- **No wave-4 owner, `src/engine/library_search.py`:** "Search your library for a card, then shuffle and put that card on top" loses the card, because `_execute_library_search` puts it on top and then shuffles. With `destination == "library_top"` it should shuffle first. This is the strict xfail above.
- **MTG-7 (client):**
  - Spree options now carry `id` and `label`;
  - a Spree mode's target is a `target` choice with no `interaction_mode`/`target_metadata`, unlike a spell's own target prompt;
  - the waterbend help and the hand-tapped Pollinator ask `tap` choices; waterbend's has `min_choices` 0;
  - two new offers: `PLAY_LAND` for a card in exile ("Play Mountain (from exile)"), and `CAST_SPELL` with no `ability_id` for a warped card in exile ("Cast Nova Hellkite (from exile)").
- **MTG-9 (the port):** the cast path can now ask `spree`, `target` (a Spree mode's targets) and `tap` (waterbend help, a hand mana tap) choices mid-action. The port's `apply` must answer them.
- **MTG-11 (the bot):**
  - an AI seat answers the Spree mode prompt through the loop's `_auto_choice_fallback`, which picks the first castable mode, and takes a mode's first legal targets;
  - in the eight games no bot played a land from exile or waterbended.
- **Coordinator:** the cast-path kicker and optional additional costs (scope item 1) wait for MTG-20.
