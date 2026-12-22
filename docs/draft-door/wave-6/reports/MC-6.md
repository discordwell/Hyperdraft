# MC-6 report: Minecraft tokens and gear do what they print, Hex Parasite deals 2, and every "deal N" card names its target

Branch `hd-w6/MC-6`, base `8ea9e5a8192226df999ba28d4fe82279396f83cb` (the run's base; it differs from the brief's `910384974` only under `docs/`). Scratch paths below are relative to the run's scratch folder (`<scratch>/hd/w6/MC-6/`).

## What a player sees now

| | At the base (probe) | At the head (probe) |
|---|---|---|
| Hex Parasite at Villager Mason (1/3) | `(True, 'Card played')`, the Mason in the graveyard | `(True, 'Card played')`, the Mason on the battlefield with 2 damage |
| Phantom Flock, The Cave Calls, Evoker | Phantoms, Cave Crawler and Vex with no keyword | Phantoms and Vex `['aerial']`, Cave Crawler `['climb']` |
| Creeper Ambush's token killed in combat | 0 damage from it, the Wall 0 | 1 deathrattle hit, the Wall takes 3 (as the Creeper card) |
| The avatar with Elytra, Glistening Cloak, Wraith Cloak, Elytra Wings or Skin of the Mimicer hits column 0 (a Cobblestone Wall in front of a Crafting Table) | lands on the Wall | lands on the Crafting Table |
| Piston Hammer at a Cobblestone Wall (6) | the Wall stands with 5 damage | the Wall is destroyed (Siege) |
| Phyrexian Sword into an empty column | life 15, oil 0 | life 15, oil 5 (the defender loses: 5 oil) |
| Alex's Scout played, then sent to mine | `(False, 'Worker is not ready')` | `(True, 'Mined biome')` |
| Wardens Warning with an unwounded 1/2 enemy | lists `["Steve's Helper"]` | lists `[]` |
| A Ravager at Oak Planks (3) in front of a Cobblestone Wall (6) | both destroyed | the Planks die, the Wall stands with 0 damage |
| Sonic Boom and the twelve others | "Deal 5." or a placeholder | "Deal 5 to a target." or a text that says what the play does |

A person meets the Scout's change on the board only once MC-9's Worker offers read the engine's check; until then the board's `canUseMob` keeps a sick Scout's Worker button grey.

## Commits

| Commit | Step | Subject |
|---|---|---|
| `32ccf5e6073864e5712f4ca6984b4752edec6932` | 1 | fix(minecraft): Hex Parasite deals 2 to its target mob, as printed |
| `194d74885a459490d889e0393bcc0b8de7e19c15` | 2 | fix(minecraft): thirteen cards that may hit a mob, a front card or the avatar say "to a target" |
| `0fcbe19d4dbfefc56922307375f58e52de2cd65e` | 3 | fix(minecraft): Wardens Warning destroys only a wounded mob, as printed |
| `cbbc4b07fed8bfdb52d5e4e943365b28e4162c86` | 4 | fix(minecraft): Siege destroys the Block it hit; the avatar's attack has its gear's Siege, Infect, Aerial and Climb |
| `72fd599d4dc75906e6ab994a89dff4977992b191` | 5 | fix(minecraft): tokens keep their printed keywords, and Creeper Ambush's token its deathrattle |
| `d6674ac553a421a3b1554032b08a8d4e5214e4f5` | 6 | fix(minecraft): Alex's Scout mines the turn she is played, as her Haste prints |
| `26eb43b8be5cf5c003eca7503112e9d5a2b071dc` | 7 | docs(minecraft): drop the stale pending-choice words from the Ultra prompt and two tests |
| this report's commit | report | docs(draft-door): MC-6 report |

## Files changed (`git diff --numstat 8ea9e5a81..26eb43b8b`)

| File | + | − |
|---|---|---|
| `src/engine/minecraft.py` | 75 | 35 |
| `src/engine/pipeline/handlers/zone.py` (`_handle_create_token` only) | 3 | 0 |
| `src/cards/minecraft/alpha.py` | 9 | 5 |
| `src/cards/minecraft/effects.py` | 19 | 5 |
| `src/cards/minecraft/horror.py` | 6 | 6 |
| `src/cards/minecraft/phyrexia.py` | 3 | 3 |
| `src/cards/minecraft/tricky_trials.py` | 35 | 16 |
| `prompts/ultra_ai/minecraft.md` | 1 | 10 |
| `tests/test_minecraft_tokens_and_gear.py` (new) | 289 | 0 |
| `tests/test_minecraft_targets.py` | 3 | 1 |
| `tests/test_minecraft_interceptors.py` | 6 | 8 |
| `tests/test_minecraft_tricky_trials.py` | 2 | 3 |
| total, 12 files | 451 | 92 |

Nothing outside "Files you own" was touched. `tests/test_minecraft_tcg.py` needed no change.

## Step 0 at the base (no commit)

- Tests (step 0.1's command): `426 passed in 473.93s` (`step0_tests.base.txt`).
- The probe (`probe_mc6.base.txt`): identical to the brief writer's `probe_mc6.base.txt` (`diff` printed nothing). `probe_siege.base.txt`: `after: front GRAVEYARD back GRAVEYARD back damage 0`.
- Skinwalker Trick prints "Summon a 3/3 Horror token (Stalker)."; its token's subtypes are `Horror, Hostile, Mob, Stalker`. "Stalker" is a subtype the token has, so it is unchanged.
- Starter decks that hold each card (`decks_holding.py`, `decks_holding.base.txt`): Creeper Ambush, Ravager, Creeper: raider; Netherite Axe, Lava Bucket, Wither Raider, Raid the Bed: bastion_raid; Alex's Scout: builder, miner, raider; Wardens Warning, Sonic Boom, Echo Warden: deep_dark_echo; Redstone Spark: copper_pulse; Dragon Breath: end_voyage; Breeze, Ominous Captain, Chamber Champion, Ominous Bottle: trial_chambers. No starter deck holds Copper Oxidation, Chain Reaction, Ender Pearl Toss, Ancient City Warden, Hex Parasite, Evoker, Phantom Flock, The Cave Calls, Skinwalker Trick, Piston Hammer, Phyrexian Sword or any armor named here. This matches the brief's list.
- The digest (`bot_digest.py`, written to the brief's spec), twice: `24 games, 552 turns, 8758 events`; run 1 and run 2 `cmp`-identical (`digest.base.jsonl`). Every later digest was run from a `git archive` of the step's commit (`digest_at.sh`), so a step's digest is that commit's code.
- The recording: `minecraft.base.json` (66 decision points).
- ruff (`ruff.base.txt`), 6 findings: `src/engine/pipeline/handlers/zone.py:9:54: F401 ...types.Color`; `tests/test_minecraft_interceptors.py:25:40` and `:25:58` F401; `:771:5` F841; `:1330:12` F401; `:1343:11` F541.

## As built

- **Siege, one helper.** `_siege(game, source_id, hit_id)` (`src/engine/minecraft.py`, after `avatar_attack`): after an attack's damage, it destroys the Block the attack hit if that Block is still on the battlefield (`OBJECT_DESTROYED`, reason `siege`). A Block the damage killed is not followed by a destroy of the card behind it. `resolve_combat`'s unblocked branch calls it with the target it resolved before the damage (`target_id`), and `avatar_attack` calls it with the card it hit. The old branch, which looked up the column's front card again after the damage, is gone; `resolve_combat`'s docstring says the new rule. A blocked attacker's overflow still has no Siege, as before (the brief limits Siege to the unblocked branch). Ravager's "Whenever a Block is destroyed" counter now counts one Block a swing (the regression test checks `+1/+1 == 1`).
- **The avatar's attack** reads `mc_keywords_of(weapon) | mc_keywords_of(armor)`: Aerial skips Blocks and Climb skips Walls when `column_target` finds the front card, Siege calls `_siege`, and `_apply_infect(state, weapon, hit, amount, defender)` puts oil counters on the defender for a hit on the avatar, counted before armor. Ranged changes nothing. The docstring says so.
- **`TargetRule.wounded: bool = False`**: with it, `_reached` lists a mob only when `obj.state.damage > 0`, read from the object's state with no query, before the `max_hp` check. The class docstring says it beside `max_hp`. `_wounded_destroy(threshold)` carries `TargetRule(("mob",), side="either", max_hp=threshold, wounded=True)` and its effect does nothing for an unwounded mob.
- **`make_minecraft_token(name, controller, power, toughness, subtypes=None, *, keywords=None, card_def=None) -> Event`**: `keywords` go into the token spec's `keywords` (sorted), which `_handle_create_token` turns into abilities (`_created_abilities`) and `mc_keywords_of` reads; `card_def` goes into the spec.
- **`effects.summon_token(name, attack, health, subtypes, count=1, *, keywords=None, card_def=None)`** passes both on.
- **The token spec's `card_def`**: `_handle_create_token` gives the token object `card_def=token_data.get('card_def')`; with none, the token is built as before (MTG and Hearthstone tokens included). Its docstring lists the key.
- **Tokens given a keyword or a definition**: Creeper Ambush's Creeper is a copy of the Creeper card (`alpha.CREEPER`, built once at import; the token's name, stats and subtypes are read from it), so it has the Creeper's deathrattle. Evoker's Vex: aerial. Phantom Flock's two Phantoms: aerial. The Cave Calls' Cave Crawler: climb. A search of every card text with "summon", "token" or "create" found no other token whose card prints a keyword for it: Endermite Cluster, Magma Cube Heart, Silverfish Swarm and Soul Sand Trap print "Deathrattle" for their own death, not their token's; the rest print no keyword.
- **Hex Parasite**: its play hook is `damage_target(2, rule=mc.ANY_MOB)`; `_destroy_mob` keeps Putrefy and Herobrine (its docstring now names those two).
- **Alex's Scout**: `mine_biome`'s sick check reads `if actor.state.summoning_sickness and not has_ability(actor, "haste", state)`; `has_ability` runs only for a sick Worker, so no query is added for a ready one.

## Every text changed

| Card | Old | New |
|---|---|---|
| Redstone Spark | Deal 2. | Deal 2 to a target. |
| Copper Oxidation | Deal 3. | Deal 3 to a target. |
| Chain Reaction | Deal 5. | Deal 5 to a target. |
| Sonic Boom | Deal 5. | Deal 5 to a target. |
| Lava Bucket | Deal 4. | Deal 4 to a target. |
| Ender Pearl Toss | Deal 3. | Deal 3 to a target. |
| Dragon Breath | Deal 6. | Deal 6 to a target. |
| Breeze | Trial payoff. | When played, gain 1 Redstone and deal 2 to a target. |
| Ominous Captain | Trial payoff. | When played, draw a card and deal 2 to a target. |
| Chamber Champion | Trial payoff. | When played, draw a card and deal 3 to a target. |
| Echo Warden | Echo payoff. | When played, deal 5 to a target. Whenever a mob dies, draw a card. |
| Ancient City Warden | Echo payoff. | When played, deal 5 to a target. Whenever a mob dies, draw a card. |
| Wither Raider | Raid pressure. | When played, deal 2 to a target. |
| Piston Hammer | Copper/Redstone gear. | Avatar attack deals 5. Siege. |
| Netherite Axe | Raid gear. | Avatar attack deals 6. Siege. |
| Elytra | Avatar takes 1 less damage. Aerial. | Avatar takes 1 less damage. Avatar attack has Aerial. |
| Glistening Cloak | Avatar takes 2 less damage. Aerial. | Avatar takes 2 less damage. Avatar attack has Aerial. |
| Wraith Cloak | Avatar takes 1 less damage. Aerial. | Avatar takes 1 less damage. Avatar attack has Aerial. |
| Skin of the Mimicer | Avatar takes 2 less damage. Climb. | Avatar takes 2 less damage. Avatar attack has Climb. |
| Elytra Wings | Voyage gear. | Avatar takes 2 less damage. Avatar attack has Aerial. |

Each number was read from the card's definition (`mc_attack`, `mc_armor`; the test checks the text against them). The table rows get their text from one map, `tricky_trials._OWN_TEXT`; the other rows of those tables keep their placeholder (MC-8). Unchanged on purpose: Ominous Bottle ("Gain Redstone. Trial: deal 2.", MC-8), Raid the Bed ("Deal 5 to target."), Phyrexian Sword ("Avatar attack deals 5. Infect."), Creeper Ambush ("Summon a 4/1 Creeper token (deathrattle: deal 3 to its column).", now true), Wardens Warning ("Destroy wounded mob with 3 or less remaining HP.", now true), Hex Parasite.

## Design calls as built

All five as the brief makes them; none changed.

1. Siege destroys the Block the attack hit, never a second card.
2. Armor's Aerial and Climb belong to the avatar's attack.
3. A wound is damage marked (`obj.state.damage > 0`).
4. Phyrexian Sword's Infect works: one hit into an open column is 5 oil counters, a loss (the test checks `has_lost`). It is in no starter deck.
5. Creeper Ambush's token uses the Creeper card's own definition.

## Proofs

### 1. Each regression test fails at the base and passes at the head

`git diff 8ea9e5a81..HEAD -- src/engine/minecraft.py src/engine/pipeline/handlers/zone.py src/cards/minecraft | git apply -R`, then `PYTHONPATH=. python3 -m pytest -p no:cacheprovider -q -rA --tb=line tests/test_minecraft_tokens_and_gear.py tests/test_minecraft_targets.py::test_each_card_that_reads_a_target_declares_its_rule_and_no_other_card_does tests/test_minecraft_targets.py::test_what_each_rule_lists_and_in_what_order`, then `git checkout --` those paths; `git status --short` printed nothing after (`proof1.base.txt`, `proof1.head.txt`).

| Test | Base | Head |
|---|---|---|
| `test_hex_parasite_deals_2_to_a_3_toughness_mob_which_lives` | `assert GRAVEYARD == BATTLEFIELD` (the Mason destroyed) | PASSED |
| `test_each_enemy_target_card_names_its_target` | `AssertionError: Redstone Spark` (the text) | PASSED |
| `test_every_card_that_may_hit_an_enemy_target_says_so` | `assert ['Breeze', 'O...idation', ...] == ['Ominous Bottle']` (the texts) | PASSED |
| `test_wardens_warning_lists_only_a_wounded_mob` | `assert ['19ba0a17', 'b72af0f4'] == ['b72af0f4']` (the Helper listed) | PASSED |
| `test_a_ravagers_siege_destroys_only_the_block_it_hit` | `assert GRAVEYARD == BATTLEFIELD` (the Wall behind destroyed) | PASSED |
| `test_the_avatars_siege_destroys_the_block_it_hit_and_only_that_one` | `AssertionError: Piston Hammer` (the Wall stands) | PASSED |
| `test_the_avatars_infect_puts_oil_counters_on_the_defender_before_armor` | `AssertionError: None` (0 oil) | PASSED |
| `test_armor_gives_the_avatars_attack_aerial_or_climb` | `AssertionError: Elytra` (the hit lands on the Wall) | PASSED |
| `test_each_gear_card_states_its_keyword_and_its_number` | `AssertionError: Piston Hammer` (the text) | PASSED |
| `test_creeper_ambushs_token_deals_3_to_its_column_when_it_dies` | `assert 0 == 3` | PASSED |
| `test_evokers_vex_and_phantom_flocks_phantoms_are_aerial_and_the_cave_crawler_climbs` | `AssertionError: Evoker` (no keyword) | PASSED |
| `test_an_aerial_token_is_blocked_only_by_aerial_or_reach` | `assert (True, 'Combat resolved') == (False, 'Only...lock Phantom')` | PASSED |
| `test_alexs_scout_played_this_turn_mines` | `assert (False, 'Worker is not ready') == (True, 'Mined biome')` | PASSED |
| `test_minecraft_targets.py::test_each_card_that_reads_a_target_declares_its_rule_and_no_other_card_does` (changed on purpose) | `TypeError: TargetRule.__init__() got an unexpected keyword argument 'wounded'` (a new field) | PASSED |
| `test_minecraft_targets.py::test_what_each_rule_lists_and_in_what_order` (changed on purpose) | `assert ['z_enemy', 'golem', 'z_mine'] == ['golem']` (Wardens Warning's list) | PASSED |
| totals | `15 failed in 4.22s` | `15 passed in 8.06s` |

### 2. Tests (step 0.1's command at the head)

`PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider -rf tests/test_minecraft_*.py tests/ai/minecraft tests/server/test_client_state_snapshots.py tests/server/test_mode_loop.py tests/test_tool_paths.py` (`step0_tests.head.txt`):

```
FAILED tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[minecraft]
1 failed, 438 passed in 501.51s (0:08:21)
```

426 base ids + 13 new = 439. The one failure is the recording, changed on purpose (`snapshot 65 (decision, human viewer) differs at .state.battlefield[7].domain: 'TOKEN' != 'MC'`; see Recordings). The two `test_minecraft_targets.py` ids changed on purpose pass.

### 3. Bot play (`digest_at.sh <commit> <step>`, then `cmp` or `first_diff.py` against the step before)

| After | Totals | Against the step before |
|---|---|---|
| base (twice) | `24 games, 552 turns, 8758 events` | run 1 = run 2 (`cmp`) |
| step 1 | `24 games, 552 turns, 8758 events` | `cmp` identical |
| step 2 | `24 games, 552 turns, 8758 events` | `cmp` identical |
| step 3 | `24 games, 552 turns, 8758 events` | 23 of 24 identical; game 1016 (deep_dark_echo v bastion_raid) |
| step 4 | `24 games, 552 turns, 8758 events` | 24 of 24 identical |
| step 5 | `24 games, 552 turns, 8760 events` | 23 of 24 identical; game 1005 (compleated_dominion v raider) |
| step 6 | `24 games, 552 turns, 8760 events` | `cmp` identical |
| step 7 | `24 games, 552 turns, 8760 events` | `cmp` identical (and `src` is the same tree, `bdae11144`) |

Step 3, `python3 first_diff.py digest.step2.jsonl digest.step3.jsonl`:

```
game 1016 (deep_dark_echo v bastion_raid): first difference at event 447 (turns 31 -> 31, winner P1 -> P1)
   a: ["MC_MATERIAL_SPEND", "Wardens Warning", {"player": "#1", "materials": {"redstone": 1}}]
   b: ["MC_DECLARE_ATTACKERS", null, {"phase": "declare_blockers", "attacking_player": "#1", ...}]
23 of 24 games identical
```

At step 2 the bot's Wardens Warning destroyed `#33`, a Piglin Scout token that no event had damaged (every DAMAGE naming `#33` before event 448 has it as the source). At step 3 that Scout is not listed, so the bot keeps the card and attacks; it plays Wardens Warning later (event 470) at `#61`, a Piglin Scout that took 1 damage at event 452. The winner and the turn count are the same.

Step 4: no game changed. The digest's games play no Ravager and no Netherite Axe (`unit_card_events.step3.txt` counts every event whose source is Ravager, Netherite Axe, Creeper Ambush, Creeper, Alex's Scout or Wardens Warning: none for the first two), so there was no Siege swing to change. The rule is shown by the regression tests and the probes instead.

Step 5, `python3 first_diff.py digest.step4.jsonl digest.step5.jsonl`:

```
game 1005 (compleated_dominion v raider): first difference at event 91 (turns 47 -> 47, winner P1 -> P1)
   a: ["CREATE_TOKEN", null, {"controller": "#8", "token": {"name": "Creeper", ..., "toughness": 1}, ...}]
   b: ["CREATE_TOKEN", null, {"controller": "#8", "token": {"name": "Creeper", ..., "toughness": 1, "card_def": "<CardDefinition Creeper>"}, ...}]
23 of 24 games identical
```

That first difference is the token spec carrying the Creeper's definition. With that key left out (`first_diff.step5.play.txt`), the first difference in play is event 520: the opponent's Putrefy destroys the Creeper token `#29`, which had attacked, and its deathrattle now deals 3 to the front of the column it attacked, here empty, so to the avatar (`["DAMAGE", "Creeper", {"target": "#1", "amount": 3, ...}]`). The game keeps its winner, turn count and final life (`[20, -4]`); it has 802 events in place of 800.

### 4. The probes at the head (`probe_mc6.head.txt`, `probe_siege.head.txt`)

```
1. Hex Parasite at Villager Mason (toughness 3 ): (True, 'Card played') | mason: BATTLEFIELD damage 2
2. Phantom Flock -> [('Phantom', ['aerial'], ...), ('Phantom', ['aerial'], ...)]
2. The Cave Calls -> [('Cave Crawler', ['climb'], ...)]
2. Skinwalker Trick -> [('Skinwalker Husk', [], ['Horror', 'Hostile', 'Mob', 'Stalker'], False)]
2. Creeper Ambush -> [('Creeper', [], ['Hostile', 'Mob'], True)]
2. Evoker -> [('Vex', ['aerial'])]
3. Creeper token killed in combat: zone GRAVEYARD | non-combat damage from it: 1 | wall damage 3
4. Elytra / Glistening Cloak / Wraith Cloak / Skin of the Mimicer / Elytra Wings | avatar hit lands on: Crafting Table
5. Piston Hammer ['siege'] | Wall after the hit: GRAVEYARD damage 5 toughness 6
5. Netherite Axe ['siege'] | Wall after the hit: GRAVEYARD damage 6 toughness 6
5. Phyrexian Sword into an empty column: life 15 oil 5
6. Alex's Scout played, then mines: (True, 'Mined biome')
7. Wardens Warning's list with an unwounded 1/2 enemy: [] damage 0
8. (the fifteen texts of the table above; every rule unchanged)
Ravager ATK 4 ['siege'] | front Oak Planks toughness 3 | back Cobblestone Wall toughness 6
  after: front GRAVEYARD back BATTLEFIELD back damage 0
```

The base's lines are in the table at the top.

### 5. Searches (`proof5_greps.txt`), each at the base and at the head

- `git grep -n '"Deal [0-9]\."' <ref> -- src/cards/minecraft/tricky_trials.py`: base lines 476, 478, 480, 523, 593, 650, 653; head no output (exit 1).
- `git grep -n "Pending choice" <ref> -- prompts/ultra_ai/minecraft.md`: base line 69; head no output.
- `git grep -n "frontmost or avatar\|frontmost or target" <ref> -- tests/test_minecraft_interceptors.py`: base lines 96, 98, 100, 102; head no output.
- `git grep -n "resolved ..target_id.. from" <ref> -- tests/test_minecraft_tricky_trials.py`: base line 153; head no output.
- `git grep -n "create_choice_and_resolve\|pending_choice" HEAD -- src/cards/minecraft src/engine/minecraft.py src/engine/minecraft_turn.py`: no output.
- `python3 -m pytest -q -p no:cacheprovider tests/test_tool_paths.py`: passed (with the interceptor and tricky-trials files, `100 passed in 9.58s`).

No name was deleted (`_destroy_mob` keeps two callers; `_PLAY_TEXT` was born and renamed `_OWN_TEXT` inside this unit).

### 6. Lint

Step 0.6's command plus `tests/test_minecraft_tokens_and_gear.py` (`ruff.head.txt`): the same 6 findings as the base; three in `tests/test_minecraft_interceptors.py` moved up two lines (`:769`, `:1328`, `:1341`) because step 7 shortened its comment by two lines. No new finding.

### 7. Imports and the puzzles

`PYTHONPATH=. python3 -c "import src.server.main"`: exit 0. `tests/ai/minecraft` passed whole inside proof 2. No position holds Alex's Scout in play or a token or gear card this unit changed; the two positions with a Ravager in play (`puzzles.yaml:298`, `:545`) keep their answers.

### 8. suite_diff

Made with the run's remote script for the head's code commit (`after.head`: `26eb43b8be5cf5c003eca7503112e9d5a2b071dc`; this report's commit after it adds only this file), base files from `hd/base6`:

```
SUITE_TOOLS=<scratch>/hd/base6 <scratch>/hd/remote_suite.sh <worktrees>/hd-w6/MC-6 <scratch>/hd/w6/MC-6 after
python3 <scratch>/hd/base6/suite_diff.py <scratch>/hd/base6/base.xml <scratch>/hd/w6/MC-6/after.xml --deleted --direct <scratch>/hd/base6/base_direct.txt <scratch>/hd/w6/MC-6/after_direct.txt
```

The first two tries (04:04 and 04:05 local time) ended in 3 seconds with `pytest exit 2`: the box's checkout of the commit had no `tests/` folder ("No files were found in testpaths", 10 collection errors under `art-runs/`, `docs/yard/` and `yard/`, every direct-run file "missing"; `try1/`, `try2/`). The first try used the label `MC-6-after` to keep its folders on the box apart from other units', and left a worktree and a ref of that name there; the second used `after`, as the run says. I ran nothing else on the box and told the coordinator. The third try, run alone with the label `after`, completed in 1 h 7 min (`remote_suite.after.out`).

pytest's last line on the box: base `249 failed, 19894 passed, 223 skipped, 156 xfailed`; head `251 failed, 19905 passed, 223 skipped, 156 xfailed`. suite_diff (`suite_diff.txt`), exit 1, `20522 base ids, 20535 after, 15 differences`:

- `CHANGED tests.server.test_client_state_snapshots::test_client_state_matches_recording[minecraft]: passed -> failure`: the recording, changed on purpose (step 5). Rerun here twice at `hd-bots` (`8ea9e5a81`, the base) and twice at the head (`reruns.txt`): base `1 passed in 13.52s`, `1 passed in 11.55s`; head `1 failed in 14.21s`, `1 failed in 16.44s`. Not flaky.
- `CHANGED tests.test_auto_repair::test_verify_fix_runs_pytest_when_test_exists: passed -> failure`: flaky, does not count. On the box `_verify_fix`'s pytest subprocess reported a failure for an always-passing file (`assert False is True` at its first check). Rerun here: base `1 passed in 23.32s`, `1 passed in 26.22s`; head `1 passed in 18.01s`, `1 passed in 19.06s`. It changes between runs of the head commit. This unit touches nothing it reads (`src/server/auto_repair.py`).
- 13 `NEW`, the 13 tests of `tests/test_minecraft_tokens_and_gear.py`, all `passed`.
- No `MISSING`, no `DIRECT` line: every direct-run file exits as at the base. No test file was deleted (`--deleted` lists none).

The two `tests/test_minecraft_targets.py` ids changed on purpose pass at both ends of the box's run (base test on base code, head test on head code), so suite_diff does not list them.

## Tests added, changed on purpose or deleted

- Added, all in `tests/test_minecraft_tokens_and_gear.py` (13): the thirteen ids of proof 1's table.
- Changed on purpose: `tests/test_minecraft_targets.py::test_each_card_that_reads_a_target_declares_its_rule_and_no_other_card_does` (Wardens Warning's own rule, `wounded=True`; `MOB_HP3` keeps only Drag to the Dark) and `tests/test_minecraft_targets.py::test_what_each_rule_lists_and_in_what_order` (Wardens Warning lists only the damaged Iron Golem). Both pass at the head; the base code fails them (proof 1).
- Words only, no assertion changed: `tests/test_minecraft_interceptors.py`'s skip reasons for Disfigure, Voltage Surge, Wither Skull and TNT Blast; the docstring of `tests/test_minecraft_tricky_trials.py::test_mct_damage_target_uses_preresolved_target_id_without_choice`.
- Deleted: none.
- Outcome changed: `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[minecraft]`, passed to failed, on purpose (step 5).

## Recordings

`python3 -m tests.server.snapshot_recorder minecraft --out <scratch>/hd/w6/MC-6/minecraft.head.json`, diffed with `minecraft.base.json` path by path (`json_diff.py`, `recording_diff.txt`): 12 differences, all in snapshots 130 to 133 at `state/battlefield/7`, the bot's Creeper Ambush token: `domain` `"TOKEN"` to `"MC"`, `mc_cost/stone` added as 2, and `text` `""` to `"Hostile. Deathrattle: deal 3 to the frontmost in the column it attacked."`. Cause: step 5, the token is the Creeper card's copy, and the server reads these fields from `card_def`. The game itself is identical: the recorded token never dies, no Ravager swings, and no changed card text is in a recorded view. Not re-recorded; the wave's integration re-records on the merged head.

## Not done

Nothing the brief asks is left undone. Choices worth naming:

- Step 4 changed no game of the 24-game digest: none of those games plays a Ravager or a Netherite Axe, so the brief's expected differences (raider and bastion_raid games) did not occur. The regression tests and the probes show the rule.
- The tokens named after a printed card (listed under Breaks) keep their stats-only tokens: the brief scopes step 5 to tokens whose card prints a keyword for them.
- The recording is not re-recorded (the brief says not to; the wave's integration does).

## Breaks for other units

- (MC-9) A Worker with Haste may mine the turn it is played (`mine_biome`); the board offers it once MC-9's Worker offers come from the engine's check. Until then `canUseMob` keeps a sick Scout's Worker button grey.
- (MC-9) No puzzle position's legal list or answer moved that the puzzle tests see.
- (MC-7, MC-15) Phyrexian Sword's Infect is 5 oil counters from one avatar hit into an open column, a loss; unserved.
- (MC-10) Siege destroys only the Block the attack hit, and only on an unblocked attack; the avatar's attack has Siege, Infect, Aerial and Climb from its weapon and armor. The combat model follows both.
- (MC-8) The gear texts this unit wrote ("Avatar attack deals N. Siege.", "Avatar takes N less damage. Avatar attack has Aerial.") are the form MC-8 renders; every other placeholder is MC-8's.
- (MC-8) Tokens named after a printed card whose maker prints no keyword: Skulk the Dead's Sculk Crawler (the card has Climb), Open End Gateway's Enderling (Climb), Shulker Shells' Shulker Guard (Reach), Ominous Trial's Breeze (Ranged), Bastion Ambush's Piglin Scout and Bastion Reinforcements' Bastion Brute (attack hooks), Sculk Bloom's, Echo Shrieker's and Shrieker Disciple's Sculk Wisp, Piston Engine's Piston Drone (their cards' hooks). Each is a plain token with the stats only. Design call 5 (a printed card's copy uses its definition) would give them the card's keywords and hooks; it changes play in deep_dark_echo, bastion_raid, end_voyage, trial_chambers and copper_pulse games, so this unit left them.
- (MC-13) A Creeper Ambush token now carries the Creeper's text and `mc_cost` in the client state (the recording above).
- (no owner named) `tests/test_minecraft_interceptors.py`'s comment on Creeper Ambush (two lines after the ones this unit corrected) still speaks of "an opponent requirement in targeting fallback", which no longer exists.
