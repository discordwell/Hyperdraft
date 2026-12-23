# MC-2 report: one Minecraft effects module, dead engine and card code out

Branch `hd-w2/MC-2`, base `8ced7db7964ceaa91b3ebd8fab49cd0511576ecd` (code = `hd-bots` `2ecfae5aa`).
`$S` below is this unit's scratch folder (`hd/w2/MC-2` in the run's scratch folder), and `<MC-2>` this worktree. The scratch scripts named here are not committed.

## What a player sees now

| Who plays a "deal N to a target" card with no column chosen | At the base | Now |
|---|---|---|
| A human plays TNT Blast, Disfigure, Voltage Surge or Wither Skull while the opponent has a grid card | The engine hit the first frontmost grid card | Asked "Deal N damage to which target?" among each column's frontmost card and the opponent's avatar, as the MCT cards already asked |
| A human plays one of the 19 MCT damage cards while the opponent has a grid card | Asked | Unchanged |
| A human plays any of these cards while the opponent's grid is empty | Alpha, Horror and Phyrexia hit the avatar; MCT showed a prompt with one choice, the avatar | The avatar is hit at once, with no prompt |
| A bot seat plays any of them | First frontmost card, else the avatar | Unchanged |

TNT Blast's "if it's a Block, also destroy it" now also works when the Block is picked through the prompt, and its DAMAGE event carries `is_combat: False` like every other card's. Every card's name, text, cost, stats and deck list, and every bot game, are as they were.

## Commits

1. `d1313204594d044e62b2d1e3655a5092a0abf4c9` refactor(minecraft): delete dead engine helpers and fix the grid docstring
2. `f8485deed807792538510f6eda98b8d07f748934` refactor(minecraft): delete dead card code and the ten omitted MCT cards
3. `cd2f73c21f4e863e3a03b9bbc819c5a8200c398e` fix(minecraft): one effects module, and ask the human for every damage target
4. `cd0e162d936f9c3e66bb0c1f3ab7ecb80aff7425` test(minecraft): play Enchanting Table, Fog Roll and Bloodmoon Ritual instead of skipping them
5. The commit that adds this report. It touches only this file.

## Files changed (lines added / removed, against the base)

| File | + | − |
|---|---|---|
| `src/cards/minecraft/effects.py` (new) | 218 | 0 |
| `src/cards/minecraft/alpha.py` | 42 | 192 |
| `src/cards/minecraft/horror.py` | 37 | 166 |
| `src/cards/minecraft/phyrexia.py` | 38 | 118 |
| `src/cards/minecraft/tricky_trials.py` | 108 | 291 |
| `src/engine/minecraft.py` | 1 | 24 |
| `tests/test_minecraft_effects.py` (new) | 144 | 0 |
| `tests/test_minecraft_interceptors.py` | 53 | 4 |
| `tests/test_minecraft_tcg.py` | 0 | 2 |
| `tests/test_minecraft_tricky_trials.py` | 6 | 6 |
| `docs/draft-door/wave-2/reports/MC-2.md` (this report) | new | 0 |

The four card files went from 3,066 lines to 2,524, plus 218 in `effects.py`.

## Step 1: the three skip reasons are false (probe at the base)

`$S/probe_skips.py` plays each card through `mc.play_card` at the base.

```
cd <MC-2> && PYTHONPATH=. python3 $S/probe_skips.py      # at 8ced7db79, before any edit
Enchanting Table: True Card played [('PT_MODIFICATION', {'object_id': '8202015e', 'power_mod': 1})] sword is target get_power(sword) = 1
Fog Roll: True Action resolved [('GRANT_KEYWORD', {'keyword': 'climb', 'duration': 'permanent'})] on zombie mc_keywords_of(zombie) = ['climb']
Bloodmoon Ritual: True Action resolved [('GRANT_KEYWORD', {'keyword': 'aerial', 'duration': 'permanent'})] on zombie mc_keywords_of(zombie) = ['aerial']
```

So "mutates in-place, returns [] by design" (`tests/test_minecraft_interceptors.py:36,56,57`) has been false since MC-1.

## The helper map as built

Every name is the table's. Each old copy is deleted; the card files import from `effects.py`.

| In `effects.py` | Replaces |
|---|---|
| `opponent` | `_opponent` in alpha, horror, phyrexia, tricky_trials |
| `gain` | alpha `_gain`; tricky_trials `_gain`, `_on_attack_gain`; phyrexia `_gain_material(m, n)` (calls are now `gain({m: n})`); horror `_on_attack_gain_redstone` (now `gain({"redstone": 1})`) |
| `draw` | `_draw` in all four |
| `heal` | alpha `_heal_avatar`; `_heal` in horror, phyrexia, tricky_trials |
| `damage_opponent` | alpha and phyrexia `_on_attack_burn`; horror `_damage_avatar`, `_on_attack_chip_avatar`; tricky_trials `_damage_avatar` |
| `damage_attacker` | alpha `_on_block_chip`; horror `_on_block_sleep` |
| `damage_target(amount, *, destroy_block=False)` | alpha `_damage_target` and `_damage_then_destroy_block` (TNT Blast is `damage_target(4, destroy_block=True)`); horror and phyrexia `_damage_target`; tricky_trials `_damage_target` and `_damage_resolve` |
| `aoe_enemy_grid` | horror, phyrexia `_aoe_enemy_grid` |
| `aoe_enemy_mobs` | horror, phyrexia `_aoe_enemy_mobs`; alpha `_warden_smash` (Warden is `aoe_enemy_mobs(4)`) |
| `summon_token(name, attack, health, subtypes, count=1)` | alpha `_summon_token`, `_on_block_token`, `_on_death_summon`; horror `_on_death_summon`; tricky_trials `_summon_token` |
| `grant_keyword` | alpha `_grant_keyword` (MC-1's; horror and phyrexia imported it from alpha) |
| `explore_free` | alpha `_explore_any` (Explore Map) |
| `explore_with_avatar_action` | tricky_trials `_explore_any` (Scout New Biome) |

Three details beyond the table:
- `summon_token`'s hook takes `attacker_id` as well as `target_id`, because `tests/test_minecraft_interceptors.py::test_card_shulker_sentry_on_block` calls the block hook as `fn(card, state, attacker_id=...)`. The engine passes both positionally.
- MCT's `_destroy_target(kind)` had one call, with `"block"`, so it is now `_destroy_block` and the `"mob"` branch is gone (it stays in tricky_trials; it is card-specific).
- A module-level loop variable `draw` in tricky_trials' End Voyage structures loop would have rebound the imported `draw` to an int; it is now `turn_draw` (ruff F402 found it).

## Proofs

### 1. Regression tests fail at the base and pass at the head

`tests/test_minecraft_effects.py`, 13 tests through `turn_manager.execute_action`, `game.submit_choice` and `GameSession.get_client_state`.

Base, by PLAN §4.2's form (all committed, then):

```
git diff 8ced7db7964ceaa91b3ebd8fab49cd0511576ecd..HEAD -- src/engine/minecraft.py src/cards/minecraft | git apply -R
PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_minecraft_effects.py --tb=line
tests/test_minecraft_effects.py:71: assert (None is not None)      # x4: no prompt for TNT Blast, Disfigure, Voltage Surge, Wither Skull
tests/test_minecraft_effects.py:89: AttributeError: 'NoneType' object has no attribute 'id'      # TNT Blast: no prompt to choose the Wall
tests/test_minecraft_effects.py:105: AssertionError: assert PendingChoice(choice_type='target', ..., prompt='Deal 2 damage to which target?', ...) is None      # Breeze Charge, empty grid: a one-choice prompt
tests/test_minecraft_effects.py:142: assert None is not None      # session: the human's client gets no prompt
FAILED ...::test_human_is_asked_and_the_wall_waits_for_the_answer[TNT Blast-4]
FAILED ...::test_human_is_asked_and_the_wall_waits_for_the_answer[Disfigure-3]
FAILED ...::test_human_is_asked_and_the_wall_waits_for_the_answer[Voltage Surge-2]
FAILED ...::test_human_is_asked_and_the_wall_waits_for_the_answer[Wither Skull-3]
FAILED ...::test_tnt_blast_on_the_chosen_wall_destroys_it
FAILED ...::test_human_hits_the_avatar_at_once_when_the_grid_is_empty[Breeze Charge-2]
FAILED ...::test_the_prompt_reaches_only_the_human_client
7 failed, 6 passed in 1.00s
git checkout -- src/engine/minecraft.py src/cards/minecraft && git status --short      # prints nothing
```

The 6 that pass at the base are the 5 bot-seat tests (unchanged behavior, said in the test's docstring) and Disfigure with an empty grid (Phyrexia already hit the avatar there).

Head:

```
PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_minecraft_effects.py
13 passed in 1.08s
```

### 2. The three skip reasons

The entries for Enchanting Table, Fog Roll and Bloodmoon Ritual are deleted from `SKIPPED_CARDS`. Three new tests play each card through `mc.play_card`: `test_card_enchanting_table_play_raises_equipped_weapon` (a `PT_MODIFICATION` +1 on the sword, `get_power(sword) == 1`, the avatar hits for 5), `test_card_fog_roll_play_grants_climb` and `test_card_bloodmoon_ritual_play_grants_aerial` (a `GRANT_KEYWORD` on the own Zombie, and `mc.mc_keywords_of(zombie)` holds the keyword). They pass at the base too: MC-1 made these cards return events; this unit only corrects the file.

```
PYTHONPATH=. python3 tests/test_minecraft_interceptors.py
=== Interceptor verification: minecraft ===
  passed:  88
  failed:  0
  errors:  0
  skipped: 46 (see SKIPPED_CARDS dict at top of file)
```

### 3. Card pool unchanged

`$S/pool_dump.py` writes, per card of `MINECRAFT_CARDS`, the name, types, subtypes, power, toughness, text, the engine abilities, every non-callable `mc_*` attribute and the names of the hook slots holding a callable, plus the dict's key order.

```
PYTHONPATH=. python3 $S/pool_dump.py $S/pool.base.jsonl      # at the base
414 cards
PYTHONPATH=. python3 $S/pool_dump.py $S/pool.head.jsonl      # at the head
414 cards
cmp $S/pool.base.jsonl $S/pool.head.jsonl && echo POOL-IDENTICAL
POOL-IDENTICAL
```

It was also byte-identical after steps 4 and 5 separately.

### 4. Bot play unchanged

`$S/bot_digest.py`: 24 bot-against-bot games (each of the 12 starter decks against the next, both seat orders), 60-turn cap, no wall clock, both seats `MinecraftAIAdapter(difficulty="medium")`, `PYTHONHASHSEED=0`, `random.seed(1000 + i)` per game, `uuid.uuid4` patched before `src` is imported and reseeded per game. Every `event_log` event is written as `[type, source object name, payload]` with ids renumbered by `src/ai/core/fork.py`.

```
PYTHONHASHSEED=0 PYTHONPATH=. python3 $S/bot_digest.py $S/digest.base.run1.jsonl      # base; run2 the same
24 games, 606 turns, 9729 events in 1.1s
cmp $S/digest.base.run1.jsonl $S/digest.base.run2.jsonl && echo IDENTICAL
IDENTICAL
PYTHONHASHSEED=0 PYTHONPATH=. python3 $S/bot_digest.py $S/digest.head.jsonl      # head
24 games, 606 turns, 9729 events in 0.9s
cmp $S/digest.base.run1.jsonl $S/digest.head.jsonl && echo DIGEST-IDENTICAL
DIGEST-IDENTICAL
```

No difference at all, so no `is_combat` difference either: TNT Blast is never played in these 24 games (0 events have it as source). The bots play 25 damage cards (Disfigure 3, Ominous Bottle 6, Echo Warden 4, Ominous Captain 3, Redstone Spark 3, Sonic Boom 3, Chamber Champion 2, Breeze 1), and every time the bot names a target: `MinecraftAIAdapter._play_affordable_cards` passes `_preferred_target` (the Bed, else the first exposed grid card, else the opponent) to every `play_card` (`src/ai/minecraft_adapter.py:338-389`). A count of `create_choice_and_resolve` calls from `effects.py` during the 24 games (`$S/digest_choices.py`) prints `{}`.

### 5. Tests

```
PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_minecraft*.py
188 passed in 1.96s      # base: 172; +13 in test_minecraft_effects.py, +3 in test_minecraft_interceptors.py
PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider "tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[minecraft]"
1 passed in 4.88s
```

The recording is unchanged, so the recording rule did not apply: the recorder's scripted human never plays a damage card with no column against a grid card.

### 6. Searches

```
grep -rnw "column_for_object\|is_exposed_grid_object\|legal_blockers_for\|_wither_aoe\|_LIMITED_RELEASE_OMITS\|_damage_resolve\|_damage_then_destroy_block" src scripts tests frontend/src .claude prompts
(no output, exit 1)
git grep -n -w -e column_for_object -e is_exposed_grid_object -e legal_blockers_for -e _wither_aoe -e _LIMITED_RELEASE_OMITS -e _damage_resolve -e _damage_then_destroy_block HEAD -- .codex
(no output, exit 1)
grep -n "^def _\(opponent\|gain\|gain_material\|on_attack_gain\|on_attack_gain_redstone\|draw\|heal\|heal_avatar\|damage_target\|damage_avatar\|on_attack_burn\|on_attack_chip_avatar\|on_block_chip\|on_block_sleep\|aoe_enemy_grid\|aoe_enemy_mobs\|warden_smash\|summon_token\|on_block_token\|on_death_summon\|grant_keyword\|explore_any\)\b" src/cards/minecraft/*.py
(no output, exit 1)
grep -rn "minecraft\.\(alpha\|horror\|phyrexia\|tricky_trials\) import\|from \.\(alpha\|horror\|phyrexia\|tricky_trials\) import" src scripts tests
src/cards/minecraft/horror.py:35:from .alpha import (
src/cards/minecraft/phyrexia.py:29:from .alpha import (
src/cards/minecraft/tricky_trials.py:37:from .alpha import make_mob, make_structure, make_tool, make_action, _attach, _cost
src/cards/minecraft/__init__.py:5:from .alpha import (
src/cards/minecraft/__init__.py:11:from .phyrexia import PHYREXIA_CARDS
src/cards/minecraft/__init__.py:12:from .horror import HORROR_CARDS
src/cards/minecraft/__init__.py:13:from .tricky_trials import MCT_CARDS
scripts/play/minecraft_capability_test.py:80:    from src.cards.minecraft.alpha import BUILDER_NAMES
tests/test_new_set_helpers.py:436:    from .alpha import ALPHA_CARDS
tests/test_new_set_helpers.py:445:    from .alpha import ALPHA_CARDS
```

The names those imports bind: horror takes `make_mob, make_structure, make_tool, make_action, _cost` from alpha; phyrexia also `_attach` and `_on_death_column_blast`; `__init__` takes `MINECRAFT_CARDS` and the three deck makers; the capability script `BUILDER_NAMES`. The two `test_new_set_helpers.py` lines are inside a fake-engine string, not Minecraft code.

Every imported name exists (one `python3 -c` import of all of them succeeds). Before each deletion the names were searched in `.claude`, `.codex` (`git grep HEAD`), `scripts`, `prompts`, `src`, `tests` and `frontend/src`; outside the files this unit edits, the only hits were "Factory Reset" at `src/ai/minecraft_adapter.py:827` (a string; it stays, as the brief says) and "Gold Rush" in `src/cards/outlaws_thunder_junction.py` (an MTG card of the same name). Every public function of `effects.py` has a caller in the card files:

```
aoe_enemy_grid  horror, phyrexia          damage_target   all four        gain           all four
aoe_enemy_mobs  alpha, horror, phyrexia   draw            all four        grant_keyword  horror, phyrexia
damage_attacker alpha, horror             explore_free    alpha           heal           all four
damage_opponent all four                  explore_with_avatar_action  tricky_trials   opponent  all four
summon_token    alpha, horror, tricky_trials
```

### 7. Lint

```
ruff check --select F src/engine/minecraft.py src/cards/minecraft/{alpha,horror,phyrexia,tricky_trials,effects}.py
All checks passed!
```

At the base (in `hd-bots`, whose Minecraft files equal the base): `Found 11 errors.` (alpha:35; horror:27,28,32,43; phyrexia:23,24,28; minecraft.py:11,17 and the unused `grid` at :728).

### 8. Imports

```
PYTHONPATH=. python3 -c "import src.server.main" > /dev/null 2>&1; echo "import exit=$?"
import exit=0
```

### 9. suite_diff

At `cd0e162d936f9c3e66bb0c1f3ab7ecb80aff7425` (the last code commit; the report commit adds only this file), with the coordinator's runner:

```
python3 $B/run_suite.py <MC-2> $S after && git -C <MC-2> rev-parse HEAD > $S/after.head
pytest exit 1
direct files 17
253 failed, 12723 passed, 205 skipped, 149 xfailed, 53 warnings in 175.89s   # base: 253 failed, 12707 passed, 205 skipped, 149 xfailed
python3 $B/suite_diff.py $B/base.xml $S/after.xml --deleted --direct $B/base_direct.txt $S/after_direct.txt
NEW      tests.test_minecraft_effects::test_bot_seat_hits_the_first_frontmost_card[Breeze Charge-2]: passed
NEW      tests.test_minecraft_effects::test_bot_seat_hits_the_first_frontmost_card[Disfigure-3]: passed
NEW      tests.test_minecraft_effects::test_bot_seat_hits_the_first_frontmost_card[TNT Blast-4]: passed
NEW      tests.test_minecraft_effects::test_bot_seat_hits_the_first_frontmost_card[Voltage Surge-2]: passed
NEW      tests.test_minecraft_effects::test_bot_seat_hits_the_first_frontmost_card[Wither Skull-3]: passed
NEW      tests.test_minecraft_effects::test_human_hits_the_avatar_at_once_when_the_grid_is_empty[Breeze Charge-2]: passed
NEW      tests.test_minecraft_effects::test_human_hits_the_avatar_at_once_when_the_grid_is_empty[Disfigure-3]: passed
NEW      tests.test_minecraft_effects::test_human_is_asked_and_the_wall_waits_for_the_answer[Disfigure-3]: passed
NEW      tests.test_minecraft_effects::test_human_is_asked_and_the_wall_waits_for_the_answer[TNT Blast-4]: passed
NEW      tests.test_minecraft_effects::test_human_is_asked_and_the_wall_waits_for_the_answer[Voltage Surge-2]: passed
NEW      tests.test_minecraft_effects::test_human_is_asked_and_the_wall_waits_for_the_answer[Wither Skull-3]: passed
NEW      tests.test_minecraft_effects::test_the_prompt_reaches_only_the_human_client: passed
NEW      tests.test_minecraft_effects::test_tnt_blast_on_the_chosen_wall_destroys_it: passed
NEW      tests.test_minecraft_interceptors::test_card_bloodmoon_ritual_play_grants_aerial: passed
NEW      tests.test_minecraft_interceptors::test_card_enchanting_table_play_raises_equipped_weapon: passed
NEW      tests.test_minecraft_interceptors::test_card_fog_roll_play_grants_climb: passed
13314 base ids, 13330 after, 16 differences
```

`$B` is the wave's `hd/base2` scratch folder. The 16 differences are the 16 new ids, all passing. No existing id changed, and no direct-run file's exit code changed, so no id needed the flaky reruns. The 253 failures are the base's own.

## Tests deleted

None. Two assert lines in `tests/test_minecraft_tcg.py` (the `is_exposed_grid_object` calls) are deleted; the `column_target` asserts above them check the same thing, and the test keeps its id.

## Test outcomes changed

None beyond the 16 new ids above, all passing. The Minecraft recording test (`tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[minecraft]`) passes unchanged; the recording was not re-recorded.

## Not done

- Nothing the brief asked is left out.
- Not done by choice, so the unit stays the table: duplicates the table does not list stay in their files. Alpha `_on_block_gain` is `gain` as a block hook; alpha `_on_death_avatar_blast` is `damage_opponent` as a death hook; horror `_on_death_draw_one` is `draw(1)` as a death hook; the token lambdas of Evoker, Skinwalker Trick, Phantom Flock and The Cave Calls are `summon_token`; Eldritch Altar's lambda is `draw(1)`; phyrexia `_sangromancer_on_play` is `heal(4)`, `_elesh_norn_play` is `aoe_enemy_mobs(2)`, `_herobrine_play` is `_destroy_mob`, and `_vorinclex_play` and `_gain_all_materials(1)` are one gain of every material. MC-8 turns effects into data and can fold them.
- The comment at `tests/test_minecraft_tricky_trials.py:138` and the docstring at `:142` still say "MCT `_damage_target`". The brief gives this unit only the three import lines of that file (and the three calls they bind).

## Breaks for others

- `explore_with_avatar_action` (Scout New Biome) returns the `MC_EXPLORE_BIOME` event that `mc.explore_biome` already emitted (`src/engine/minecraft.py`, `explore_biome`), so `play_card` emits it a second time. Nothing listens to that event today. The docstring says so. Owner: MC-8 (effects as data).
- The bot names a target for every card it plays (`src/ai/minecraft_adapter.py:338-389`, `_preferred_target`), so bot games never reach `damage_target`'s prompt, and a bot's Fog Roll or Bloodmoon Ritual targets an enemy grid card or the opponent. Owner: MC-5 (the card-target model) and MC-11 (the new bot).
- Disfigure says "a target mob" but can hit only a frontmost grid card or the avatar, and the prompt labels every grid card "Mob". Owner: MC-5 (`minecraft.md` §6 break 1).
- Yawgmoth's Will replays an action with `on_play(target, state)` and no target (`phyrexia.py`, `_yawgmoths_will`). A human who replays TNT Blast or Disfigure through it now gets the target prompt, sourced from the graveyard card. Not in any starter deck. Owner: MC-7 (the Phyrexia honesty pass).
